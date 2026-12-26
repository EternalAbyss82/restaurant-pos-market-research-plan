// Opens the demo in a real browser and clicks through it the way a person would:
// take an order, read the tickets, split and pay a check, run an all-you-can-eat table,
// work with the internet off, and look at it on a phone. Every number on the screen is
// compared with what logic.js works out for the same state.
//
//     node demo/page.check.js [folder for the screenshots]
//
// Needs Node.js with Playwright and its Chromium browser. Only someone changing the demo needs it.
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const D = require('./data.js');
const P = require('./logic.js');

const out = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'pos-demo-'));
fs.mkdirSync(out, { recursive: true });
const url = 'file://' + path.join(__dirname, 'index.html');
const money = P.money;

// The contrast of two colours, as the accessibility guidelines measure it.
function contrast(a, b) {
  const lum = hex => {
    const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

(async () => {
  const browser = await chromium.launch();
  const problems = [];

  async function open(viewport, extra) {
    const ctx = await browser.newContext(Object.assign({ viewport }, extra || {}));
    // The typefaces come from the web as a nicety. The check must not depend on them.
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, route => route.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error') problems.push('console: ' + m.text()); });
    page.on('pageerror', e => problems.push('page error: ' + e.message));
    return page;
  }

  const page = await open({ width: 1180, height: 820 });
  await page.goto(url);

  const pos = () => page.evaluate(() => window.DEMO.state().pos);
  const view = () => page.evaluate(() => window.DEMO.state().view);
  // The browser's own back and forward buttons change the screen a moment later.
  const arrives = name => page.waitForFunction(v => window.DEMO.state().view === v, name);
  const now = () => page.evaluate(() => window.DEMO.now());
  const main = () => page.innerText('#main');
  const sheet = () => page.innerText('#sheet');
  const toast = () => page.innerText('#toast');
  const orderAt = async place => P.orderAt(await pos(), place);
  const has = (text, part, what) => assert.ok(text.includes(part), `${what || 'the screen'} should show "${part}"`);
  const hasNot = (text, part, what) => assert.ok(!text.includes(part), `${what || 'the screen'} should not show "${part}"`);
  const clicks = async (selector, times) => { for (let i = 0; i < times; i++) await page.click(selector); };
  const shot = name => page.screenshot({ path: path.join(out, name + '.png') });
  // A greyed-out button can still be tapped, and then says why it will not act. The test tool
  // waits for such a button to wake up unless it is told to tap anyway.
  const greyed = { force: true };
  async function startOver() {
    await page.click('#demo-reset');
    await page.click('#reset-go');
    has(await toast(), 'Back to the opening scene');
  }
  // Tap the sample card and wait for the pretend reader to finish.
  async function tap() {
    await page.click('#tap');
    await page.waitForSelector('#pay-done, #pay-next, #tip-amount');
  }

  // 1. The opening scene: a busy evening, built by the same rules as everything else.
  {
    const s = await pos();
    assert.deepEqual(s.problems, [], 'the opening scene should break no rule');
    assert.equal(await page.innerText('#clock'), '6:42 PM');
    assert.equal(await view(), 'tables');
    const t2 = P.orderAt(s, 'T2'), t4 = P.orderAt(s, 'T4'), t7 = P.orderAt(s, 'T7'), s5 = P.orderAt(s, 'S5');
    has(await page.innerText('#open-' + t2.id), 'Sent');
    has(await page.innerText('#open-' + t2.id), '$69.66');
    has(await page.innerText('#open-' + t4.id), 'Round 3');
    has(await page.innerText('#open-' + t4.id), money(P.totals(D, s, t4).due));
    has(await page.innerText('#open-' + t7.id), 'Seated');
    has(await page.innerText('#open-' + t7.id), 'Nothing ordered yet');
    has(await page.innerText('#open-' + s5.id), 'Not sent');
    has(await page.innerText('#place-T8'), 'Free');
    assert.equal(await page.innerText('#ticket-count'), String(s.tickets.filter(k => !k.doneAt).length));
    await shot('1-tables');
  }

  // 2. Take an order at table 7: two prep lines, a change, a seat, a note and an allergy.
  let table7;
  {
    await page.click('#try-order');
    assert.equal(await page.innerText('h1'), 'Table 7');
    await clicks('#dish-salmon-nigiri', 2);
    await page.click('#cat-rolls');
    await page.click('#dish-shrimp-tempura-roll');
    await page.click('#cat-kitchen');
    await page.click('#dish-gyoza');
    await page.click('#cat-drinks');
    await page.click('#dish-lager');
    table7 = await orderAt('T7');
    assert.deepEqual(table7.lines.map(l => [l.itemId, l.qty]), [['salmon-nigiri', 2], ['shrimp-tempura-roll', 1], ['gyoza', 1], ['lager', 1]]);

    // Options for the salmon: no wasabi, for seat 2, with a note.
    await page.click('#line-' + table7.lines[0].id);
    has(await sheet(), 'Salmon nigiri');
    await page.click('#mod-no-wasabi');
    await page.click('#line-seat-2');
    await page.fill('#line-note', 'Birthday');
    await page.press('#line-note', 'Enter');
    assert.equal(await page.isVisible('#sheet'), false, 'Enter in the note should close the options');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'line-' + table7.lines[0].id, 'the focus should return to the line that was changed');
    const check = await page.innerText('.check');
    has(check, 'No wasabi, Birthday, seat 2', 'the check');

    // An allergy, and the focus goes back to the button that opened the sheet.
    await page.click('#allergy');
    await page.keyboard.press('Escape');
    assert.equal(await page.isVisible('#sheet'), false, 'Escape should close a sheet');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'allergy', 'the focus should return to the button that opened the sheet');
    await page.click('#allergy');
    await page.click('#allergy-go');
    has(await sheet(), 'Choose what the guest is allergic to');
    await page.click('#allergen-sesame');
    await page.click('#allergy-go');
    has(await page.innerText('.check'), 'Sesame', 'the check');

    // The totals on the screen are the ones the rules work out.
    const s = await pos();
    table7 = P.orderAt(s, 'T7');
    const t = P.totals(D, s, table7);
    assert.equal(t.subtotal, 2 * 700 + 1100 + 750 + 700);
    const totals = await page.innerText('.totals');
    for (const amount of [t.subtotal, t.tax, t.due]) has(totals, money(amount), 'the check');
    has(await page.innerText('#send'), 'Send 5 items');

    // Nothing can be paid for until it has gone to the kitchen.
    assert.equal(await page.getAttribute('#pay', 'aria-disabled'), 'true');
    await page.click('#pay', greyed);
    has(await toast(), 'Send or remove the 5 new items first');
    await shot('2-order');

    // Send: one ticket number, a ticket for each line that has something to make.
    await page.click('#send');
    const text = await sheet();
    has(text, 'Sent to the kitchen');
    has(text, 'went to the sushi bar and the hot kitchen. 1 drink needs no ticket.');
    const papers = await page.locator('#sheet .paper').allInnerTexts();
    assert.equal(papers.length, 2);
    const [sushi, kitchen] = papers;
    for (const part of ['SUSHI BAR', '寿司場', 'Table 7', '3 guests', 'Salmon nigiri', 'サーモン握り', 'No wasabi', 'わさび抜き', 'Birthday', 'Seat 2', '2番席',
      'Shrimp tempura roll', 'ALLERGY: SESAME', 'アレルギー：ごま', 'Hot kitchen has 1 item for this table', '厨房にも1品']) has(sushi, part, 'the sushi bar ticket');
    for (const part of ['HOT KITCHEN', '厨房', 'Gyoza', '餃子', 'Fry shrimp for a roll, pass to sushi bar', 'ALLERGY: SESAME',
      'Sushi bar has 3 items for this table', '寿司場にも3品']) has(kitchen, part, 'the hot kitchen ticket');
    hasNot(sushi + kitchen, 'lager', 'a kitchen ticket');
    hasNot(kitchen, 'Salmon', 'the hot kitchen ticket');
    await shot('3-sent');

    // The second language on a ticket is a setting.
    await page.click('#lang-zh');
    has(await sheet(), '三文鱼握寿司');
    hasNot(await sheet(), 'サーモン握り');
    await page.click('#lang-none');
    hasNot(await sheet(), '三文鱼握寿司');
    await page.click('#lang-ja');
    await page.click('#sent-more');
    assert.equal(await page.getAttribute('#pay', 'aria-disabled'), 'false');
  }

  // 3. The tickets screen: the new ticket is last in each rail, and a made ticket leaves the rail.
  {
    await page.click('#tab-tickets');
    assert.equal(await view(), 'tickets');
    const s = await pos();
    const waiting = s.tickets.filter(k => !k.doneAt);
    const mine = waiting.filter(k => k.orderId === table7.id);
    assert.deepEqual(mine.map(k => k.station).sort(), ['kitchen', 'sushi']);
    assert.equal(await page.locator('#main .paper').count(), waiting.length);
    const numbers = s.tickets.slice().sort((a, b) => a.at - b.at || a.no - b.no).map(k => k.no);
    assert.deepEqual(numbers, numbers.slice().sort((a, b) => a - b), 'ticket numbers should rise with the clock');
    await shot('4-tickets');
    await page.click('#done-' + mine.find(k => k.station === 'sushi').id);
    assert.equal(await page.locator('#main .paper').count(), waiting.length - 1);
    assert.equal(await page.innerText('#ticket-count'), String(waiting.length - 1));
    await page.click('#show-done');
    has(await page.locator('#main .slip').first().innerText(), 'Made in');
    await page.click('#show-open');
  }

  // 4. Pay table 7 two ways: a tip on the card reader, then a tip written on the paper receipt.
  {
    await page.click('#tab-tables');
    await page.click('#open-' + table7.id);
    await page.click('#pay');
    let s = await pos();
    const due = P.totals(D, s, P.orderOf(s, table7.id)).due;
    const shares = P.split(due, 2);
    has(await sheet(), money(due));
    assert.equal(await page.getAttribute('#tip-on-receipt', 'aria-pressed'), 'true', 'a table should start with the tip on the paper receipt');
    await page.click('#ways-2');
    has(await sheet(), 'Payment 1 of 2: ' + money(shares[0]));
    await shot('5-bill');

    await page.click('#tip-on-reader');
    await page.click('#pay-card');
    const base = P.beforeTax(D, s, P.orderOf(s, table7.id), shares[0]);
    const tip = P.tipChoices(D, base)[1];
    has(await sheet(), '20%\n' + money(tip.amount));
    await shot('6-reader');
    await page.click('#tip-20');
    has(await sheet(), money(shares[0] + tip.amount));
    await tap();
    let text = await sheet();
    const cost = P.cardCost(D, shares[0] + tip.amount);
    has(text, 'Approved: ' + money(shares[0] + tip.amount));
    has(text, 'What this payment costs the restaurant');
    for (const amount of [cost.network, cost.ours, cost.total]) has(text, money(amount), 'the cost of the payment');
    has(text, (cost.share * 100).toFixed(2) + '% of ' + money(shares[0] + tip.amount));

    await page.click('#pay-next');
    has(await sheet(), 'Payment 2 of 2: ' + money(shares[1]));
    assert.equal(await page.locator('#ways-2').count(), 0, 'the split cannot change after the first payment');
    await page.click('#tip-on-receipt');
    await page.click('#pay-card');
    await tap();
    text = await sheet();
    has(text, 'Approved: ' + money(shares[1]));
    for (const part of ['Tip', 'Total', 'Signature', 'Tip the guest wrote on the receipt']) has(text, part, 'the receipt step');
    await shot('7-receipt');
    await page.click('#tip-later');
    has(await sheet(), 'Table 7 is paid.');
    await page.click('#pay-done');
    assert.equal(await view(), 'tables');
    has(await toast(), 'Table 7 is paid');
    has(await page.innerText('#place-T7'), 'Free');

    // Today: the tip from the receipt is still to type in.
    await page.click('#tab-today');
    s = await pos();
    let day = P.today(s, D);
    assert.equal(day.tipsToEnter, 2);
    has(await main(), '2 tips still to type in');
    const mine = s.payments.filter(p => p.orderId === table7.id);
    assert.equal(mine.length, 2);
    await page.click('#enter-' + mine[1].id);
    await page.fill('#tip-amount', 'six');
    await page.click('#tip-save');
    has(await sheet(), 'Type the tip as an amount');
    await page.fill('#tip-amount', '25');
    await page.click('#tip-save');
    has(await sheet(), 'more than half the payment');
    await page.fill('#tip-amount', '6.00');
    await page.press('#tip-amount', 'Enter');
    has(await toast(), 'Tip saved: $6.00');
    s = await pos();
    day = P.today(s, D);
    assert.equal(day.tipsToEnter, 1);
    assert.equal(P.byId(s.payments, mine[1].id).tip, 600);

    // Every figure on the Today screen is the one the rules work out.
    text = await main();
    for (const part of [money(day.sales), money(day.tax), money(day.openTotal), money(day.tips), money(day.cost.total), money(day.cost.network), money(day.cost.ours),
      money(day.card.amount), (day.cost.share * 100).toFixed(2) + '%', day.checksPaid + ' paid checks', day.checksOpen + ' open checks', '1 tip still to type in',
      money(day.lines.sushi), money(day.lines.kitchen), money(day.lines.none), money(day.lines.covers)]) has(text, part, 'the Today screen');
    for (const g of day.pool) has(text, `${g.who}, ${g.share}%\n${money(g.amount)}`, 'the tip pool');
    assert.equal(day.pool.reduce((sum, g) => sum + g.amount, 0), day.tips, 'the tip pool should add up to the tips');
    assert.equal(await page.locator('.pay-table tbody tr').count(), s.payments.length);
    await shot('8-today');
  }

  // 5. Cash closes a check in one step and frees the table.
  {
    await page.click('#tab-tables');
    await page.click('#try-pay');
    assert.equal(await page.innerText('h1'), 'Table 2');
    await page.click('#pay');
    has(await sheet(), '$69.66');
    await page.click('#pay-cash');
    has(await sheet(), 'Paid in cash: $69.66');
    hasNot(await sheet(), 'What this payment costs');
    await page.click('#pay-done');
    has(await page.innerText('#place-T2'), 'Free');
  }

  // 6. An all-you-can-eat table: a limit a guest, a limit a round, a wait between rounds, a clock.
  {
    await startOver();
    await page.click('#try-ayce');
    assert.equal(await page.innerText('h1'), 'Table 4');
    let text = await main();
    for (const part of ['3 adults and 1 child, all you can eat, dinner', 'ROUND 3', '0 of 16 dishes', 'Shellfish, seat 3', 'Included', 'Limit 1 a guest']) has(text, part);
    let s = await pos();
    let table4 = P.orderAt(s, 'T4');
    assert.equal(P.totals(D, s, table4).covers, 3 * 3699 + 1899);
    has(await page.innerText('.totals'), money(3 * 3699 + 1899));

    // Sea urchin is limited to one a guest: the table had two and may have two more.
    await clicks('#dish-uni-nigiri', 2);
    await page.click('#dish-uni-nigiri');
    has(await toast(), 'Sea urchin nigiri is limited to 1 a guest, so 4 for this table');
    // A round holds four dishes a guest.
    await clicks('#dish-salmon-nigiri', 14);
    has(await main(), '16 of 16 dishes');
    await page.click('#dish-salmon-nigiri');
    has(await toast(), 'This round is full at 16 items');
    // Drinks are outside the rounds, and are charged.
    await page.click('#cat-drinks');
    await page.click('#dish-lager');
    s = await pos();
    table4 = P.orderAt(s, 'T4');
    assert.equal(P.totals(D, s, table4).fresh, 17);
    await shot('9-all-you-can-eat');
    await page.click('#send');
    has(await sheet(), 'All you can eat, round 3');
    await page.click('#sent-more');

    // The kitchen takes the next round ten minutes after the last one.
    await page.click('#cat-nigiri');
    await page.click('#dish-salmon-nigiri');
    has(await main(), 'ROUND 4');
    has(await page.innerText('.check-actions'), 'The kitchen takes the next round in');
    assert.equal(await page.getAttribute('#send', 'aria-disabled'), 'true');
    await page.click('#send', greyed);
    has(await toast(), 'The next round opens in');
    await page.click('#demo-jump');
    assert.equal(await page.getAttribute('#send', 'aria-disabled'), 'false');
    await page.click('#send');
    has(await sheet(), 'All you can eat, round 4');
    await page.click('#sent-more');

    // The table's clock: last call, then time is up, then more time.
    await clicks('#demo-jump', 3);
    has(await main(), 'Last call');
    await clicks('#demo-jump', 2);
    has(await main(), 'Time is up');
    await page.click('#dish-salmon-nigiri');
    has(await toast(), 'Dining time is over. Add time to keep ordering.');
    await page.click('#add-time');
    hasNot(await main(), 'Time is up');
    await page.click('#dish-salmon-nigiri');
    s = await pos();
    assert.equal(P.totals(D, s, P.orderAt(s, 'T4')).fresh, 1);
  }

  // 7. Sold out: one tap takes a dish off the menu for every table.
  {
    await startOver();
    await page.click('#open-' + (await orderAt('S5')).id);
    await page.click('#marking');
    await page.click('#dish-tuna-nigiri');
    has(await page.innerText('#dish-tuna-nigiri'), 'Sold out');
    await page.click('#marking');
    await page.click('#dish-tuna-nigiri');
    has(await toast(), 'Tuna nigiri is sold out');
    await page.click('#back');
    await page.click('#try-order');
    has(await page.innerText('#dish-tuna-nigiri'), 'Sold out');
    await page.click('#back');
  }

  // 8. With the internet off: orders and tickets carry on, and a card payment is held.
  {
    await startOver();
    await page.click('#demo-net');
    has(await page.innerText('#notice'), 'No internet.');
    assert.equal(await page.innerText('#net'), 'Offline');
    // The message about it sits under the banner, not on top of it: on a tablet either way up and on a phone.
    const under = () => page.evaluate(() => {
      const note = document.querySelector('#toast').getBoundingClientRect(), banner = document.querySelector('.notice').getBoundingClientRect(), bar = document.querySelector('.bar').getBoundingClientRect();
      return { shown: note.height > 0 && banner.height > 0, clear: note.top >= banner.bottom && note.top >= bar.bottom, onScreen: note.top >= 0 && note.bottom <= innerHeight && note.left >= 0 && note.right <= innerWidth };
    });
    has(await toast(), 'The internet is off.');
    assert.deepEqual(await under(), { shown: true, clear: true, onScreen: true }, 'the message should sit under the no-internet banner');
    for (const [width, height] of [[768, 1024], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await page.click('#notice-net');
      has(await toast(), 'The internet is back.');
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.click('#try-net');                 // off again, from the top of the page: a fresh message at this size
      has(await toast(), 'The internet is off.');
      assert.deepEqual(await under(), { shown: true, clear: true, onScreen: true }, `the message should sit under the no-internet banner at ${width} by ${height}`);
    }
    await page.setViewportSize({ width: 1180, height: 820 });
    await page.click('#place-S1');
    assert.equal(await page.innerText('h1'), 'Sushi bar seat 1');
    await page.click('#dish-eel-nigiri');
    await page.click('#send');
    has(await sheet(), 'went to the sushi bar.');
    has(await sheet(), 'Sushi bar seat 1');
    await page.click('#sent-more');
    await page.click('#pay');
    has(await sheet(), 'With no internet, the demo takes the tip on the card reader');
    await page.click('#pay-card');
    await page.fill('#tip-other', '2');
    await page.press('#tip-other', 'Enter');
    await tap();
    const charged = 800 + P.bp(800, D.restaurant.taxBp) + 200;
    has(await sheet(), 'Held on the reader: ' + money(charged));
    has(await sheet(), 'The bank can still decline it then');
    await page.click('#pay-done');
    has(await page.innerText('#notice'), '1 payment held: ' + money(charged));
    await page.click('#tab-today');
    has(await main(), 'Held');
    has(await main(), '1 card payment is held on the reader until the internet is back: ' + money(charged));
    await shot('10-offline');
    await page.click('#notice-net');
    has(await toast(), 'The internet is back. 1 held payment sent: ' + money(charged));
    assert.equal(await page.innerText('#net'), 'Online');
    assert.equal((await pos()).payments.filter(p => p.status === 'held').length, 0);
  }

  // 9. Takeout, a new table, an all-you-can-eat table from the seat sheet, and a check opened by mistake.
  {
    await page.click('#tab-tables');
    await page.click('#new-takeout');
    await page.fill('#takeout-name', 'Sam');
    await page.click('#takeout-pickup-30');
    const before = await now();
    await page.click('#takeout-go');
    assert.equal(await page.innerText('h1'), 'Takeout for Sam');
    const sam = (await pos()).orders.slice(-1)[0];
    const wait = sam.takeout.pickupAt - before;
    assert.ok(wait >= 30 * P.MINUTE && wait < 31 * P.MINUTE, 'pickup should be 30 minutes away');
    const pickup = P.clock(sam.takeout.pickupAt);
    has(await main(), 'Pickup ' + pickup);
    await page.click('#cat-rolls');
    await page.click('#dish-california-roll');
    await page.click('#send');
    const paper = await page.locator('#sheet .paper').first().innerText();
    for (const part of ['TAKEOUT', 'Sam, pickup ' + pickup, 'California roll']) has(paper, part, 'the takeout ticket');
    await page.click('#sent-more');
    await page.click('#pay');
    assert.equal(await page.getAttribute('#tip-on-reader', 'aria-pressed'), 'true', 'takeout should start with the tip on the card reader');
    await page.keyboard.press('Escape');
    await page.click('#back');
    has(await main(), 'Sam, pickup ' + pickup);

    // Whatever is typed shows as the text it is, never as part of the page.
    await page.click('#new-takeout');
    await page.fill('#takeout-name', '<b id="typed">Kim</b>');
    await page.click('#takeout-go');
    assert.equal(await page.innerText('h1'), 'Takeout for <b id="typed">Kim</b>');
    await page.click('#dish-salmon-nigiri');
    await page.click('.line-name[data-act="line"]');
    await page.fill('#line-note', '<img src=x onerror=document.title=1>');
    await page.click('#line-done');
    await page.click('#send');
    has(await page.locator('#sheet .paper').first().innerText(), '<img src=x onerror=document.title=1>', 'the ticket');
    assert.equal(await page.locator('#typed, #main img, #sheet img').count(), 0, 'typed text should never become part of the page');
    assert.equal(await page.title(), 'Sushi POS concept demo');
    await page.click('#sent-back');
    has(await main(), '<b id="typed">Kim</b>, pickup');

    await page.click('#place-T8');
    has(await sheet(), 'Seat table 8');
    await page.click('#seat-go');
    assert.equal(await page.innerText('h1'), 'Table 8');
    has(await main(), '2 guests, à la carte');
    await page.click('#clear');
    assert.equal(await view(), 'tables');
    has(await page.innerText('#place-T8'), 'Free');

    await page.click('#place-T1');
    await page.click('#seat-service-ayce');
    await page.click('#seat-guests-more');
    await page.click('#seat-children-more');
    has(await sheet(), 'Seat 3 guests');
    await page.click('#seat-go');
    assert.equal(await page.innerText('h1'), 'Table 1');
    for (const part of ['2 adults and 1 child, all you can eat, dinner', 'ROUND 1', '0 of 12 dishes']) has(await main(), part);
    const s = await pos();
    assert.equal(P.totals(D, s, P.orderAt(s, 'T1')).subtotal, 2 * 3699 + 1899);
    assert.equal(await page.locator('#clear').count(), 0, 'an all-you-can-eat table has a charge, so it cannot be cleared');
  }

  // 10. Names, ids and the keyboard. Every control says what it is, on every screen.
  {
    async function audit(where) {
      const found = await page.evaluate(() => {
        const shown = el => !el.closest('[hidden]') && el.getClientRects().length > 0;
        const unnamed = [...document.querySelectorAll('button, a[href], input')].filter(shown).filter(el => {
          if (el.tagName === 'INPUT') return !(el.labels && el.labels.length) && !el.getAttribute('aria-label');
          return !(el.getAttribute('aria-label') || el.innerText || '').trim();
        }).map(el => el.outerHTML.slice(0, 90));
        const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
        const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
        const small = [...document.querySelectorAll('button, a[href]')].filter(shown).filter(el => {
          const r = el.getBoundingClientRect();
          return r.height < 36 || r.width < 36;
        }).map(el => el.outerHTML.slice(0, 90));
        return { unnamed, twice, small, headings: document.querySelectorAll('main h1').length };
      });
      assert.deepEqual(found.unnamed, [], where + ': a control without a name');
      assert.deepEqual(found.twice, [], where + ': an id used twice');
      assert.deepEqual(found.small, [], where + ': a control too small to tap');
      assert.equal(found.headings, 1, where + ': one main heading');
    }
    await page.click('#back');
    await audit('tables');
    await page.click('#try-order');
    await audit('order');
    await page.click('#dish-salmon-nigiri');
    await page.click('#allergy');
    await audit('allergy sheet');
    await page.keyboard.press('Escape');
    await page.click('.line-name[data-act="line"]');
    await audit('options sheet');
    await page.click('#line-remove');
    await page.click('#tab-tickets');
    await audit('tickets');
    await page.click('#tab-today');
    await audit('today');

    // The keyboard alone opens a table, and the browser's back button goes back.
    await page.click('#tab-tables');
    await page.focus('#open-' + (await orderAt('T2')).id);
    await page.keyboard.press('Enter');
    assert.equal(await page.innerText('h1'), 'Table 2');
    await page.goBack();
    await arrives('tables');
    await page.goForward();
    await arrives('order');
    assert.equal(await page.innerText('h1'), 'Table 2');
    await page.goto(url + '#today');
    await arrives('today');
  }

  // 11. Light and dark: every pair of text colour and background has enough contrast.
  {
    const names = ['ground', 'surface', 'sunken', 'ink', 'soft', 'edge', 'accent', 'accent-ink', 'accent-wash', 'accent-text', 'bar', 'bar-ink', 'bar-soft', 'bar-on',
      'ok', 'ok-wash', 'warn', 'warn-wash', 'crit', 'crit-wash', 'info', 'info-wash', 'focus', 'paper', 'paper-ink', 'reader', 'reader-ink', 'reader-soft', 'reader-key'];
    const pairs = [['ink', 'ground'], ['ink', 'surface'], ['ink', 'sunken'], ['soft', 'ground'], ['soft', 'surface'], ['soft', 'sunken'], ['soft', 'accent-wash'], ['ink', 'accent-wash'],
      ['bar-ink', 'bar'], ['bar-soft', 'bar'], ['bar-ink', 'bar-on'], ['accent-ink', 'accent'], ['accent-text', 'surface'],
      ['ok', 'ok-wash'], ['ok', 'surface'], ['warn', 'warn-wash'], ['warn', 'surface'], ['warn', 'accent-wash'], ['crit', 'crit-wash'], ['crit', 'surface'], ['info', 'info-wash'],
      ['ink', 'warn-wash'], ['surface', 'ink'], ['paper-ink', 'paper'], ['paper', 'paper-ink'], ['reader-ink', 'reader'], ['reader-soft', 'reader'], ['reader-ink', 'reader-key'], ['reader-soft', 'reader-key'],
      ['edge', 'surface', 3], ['edge', 'ground', 3], ['focus', 'surface', 3], ['focus', 'ground', 3], ['accent', 'ground', 3]];
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme });
      const t = await page.evaluate(list => {
        const css = getComputedStyle(document.documentElement), o = {};
        list.forEach(n => { o[n] = css.getPropertyValue('--' + n).trim(); });
        return o;
      }, names);
      for (const [fg, bg, need = 4.5] of pairs) {
        const r = contrast(t[fg], t[bg]);
        assert.ok(r >= need, `${scheme}: ${fg} on ${bg} is ${r.toFixed(2)} to 1 and needs ${need}`);
      }
      await page.goto(url + '#tables');
      await page.reload();
      await shot('11-' + scheme);
    }
    await page.emulateMedia({ colorScheme: 'light' });
  }

  // 12. Every shape of screen: Send and Pay stay on the screen however long the check is,
  //     and a message never sits on top of them.
  {
    await page.goto(url + '#tables');
    await page.reload();
    await page.click('#try-ayce');                 // table 4, with thirty dishes already on its check
    await clicks('#dish-salmon-nigiri', 3);
    const onScreen = async (id, width, height) => {
      const box = await page.locator(id).boundingBox();
      assert.ok(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height, `${id} should be on the screen at ${width} by ${height}`);
    };
    const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    // Like an app: a tablet either way up, a laptop, a panel beside a chat. Nothing scrolls but the lists.
    for (const [width, height] of [[1180, 820], [1180, 700], [1180, 620], [1024, 768], [834, 1194], [768, 1024], [820, 640], [761, 600]]) {
      await page.setViewportSize({ width, height });
      assert.equal(await page.locator('#pane-check').isVisible(), false, `the menu and the check should be side by side at ${width} by ${height}`);
      for (const id of ['#send', '#pay', '#demo-reset', '#back']) await onScreen(id, width, height);
      assert.equal(await page.evaluate(() => document.documentElement.scrollHeight - document.documentElement.clientHeight), 0, `the page should not scroll at ${width} by ${height}`);
      assert.ok((await sideways()) <= 1, `nothing should be wider than the screen at ${width} by ${height}`);
    }
    // Like a page: a phone, or a small tablet held upright. The check is a pane of its own,
    // and Send and Pay follow the bottom of the screen.
    for (const [width, height] of [[390, 844], [360, 640], [744, 1133], [760, 560]]) {
      await page.setViewportSize({ width, height });
      assert.equal(await page.locator('#pane-check').isVisible(), true, `the check should be its own pane at ${width} by ${height}`);
      await page.click('#pane-check');
      await page.evaluate(() => window.scrollTo(0, 0));
      for (const id of ['#send', '#pay']) await onScreen(id, width, height);
      assert.ok((await sideways()) <= 1, `nothing should be wider than the screen at ${width} by ${height}`);
      await page.click('#pane-menu');
    }
    // A message tells the server to press Send, so it must not lie on top of Send.
    await page.setViewportSize({ width: 1180, height: 820 });
    await clicks('#dish-salmon-nigiri', 14);
    has(await toast(), 'This round is full');
    const covered = () => page.evaluate(() => ['#send', '#pay'].filter(id => {
      const el = document.querySelector(id), box = el.getBoundingClientRect(), note = document.querySelector('#toast').getBoundingClientRect();
      const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      const overlap = !(note.right <= box.left || note.left >= box.right || note.bottom <= box.top || note.top >= box.bottom);
      return overlap || !(top === el || el.contains(top));
    }));
    for (const [width, height] of [[1180, 820], [768, 1024], [820, 640]]) {
      await page.setViewportSize({ width, height });
      assert.equal(await page.isVisible('#toast'), true);
      assert.deepEqual(await covered(), [], `the message should not cover Send or Pay at ${width} by ${height}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click('#pane-check');
    assert.equal(await page.isVisible('#toast'), true);
    assert.deepEqual(await covered(), [], 'the message should not cover Send or Pay on a phone');
    await page.click('#pane-menu');
    await page.setViewportSize({ width: 1180, height: 820 });
  }

  // 13. A phone: nothing wider than the screen, and the same order can be taken and paid.
  {
    const phone = await open({ width: 390, height: 844 });
    await phone.goto(url);
    const wide = () => phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const fits = async where => assert.ok((await wide()) <= 1, `${where}: the phone layout is ${await wide()}px wider than the screen`);
    await fits('tables');
    await phone.screenshot({ path: path.join(out, '12-phone-tables.png'), fullPage: true });
    await phone.click('#try-order');
    await phone.click('#dish-salmon-nigiri');
    await phone.click('#cat-ramen');
    await phone.click('#dish-tonkotsu-ramen');
    await fits('menu');
    assert.ok((await phone.innerText('.order-foot')).includes('2 new'));
    await phone.click('#foot-check');
    await fits('check');
    await phone.screenshot({ path: path.join(out, '13-phone-check.png'), fullPage: true });
    await phone.click('#send');
    await fits('sent sheet');
    const box = await phone.locator('#sheet').boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 390, 'a sheet should fit on the phone');
    await phone.screenshot({ path: path.join(out, '14-phone-sent.png') });
    await phone.click('#sent-more');
    await phone.click('#pay');
    await phone.click('#tip-on-reader');
    await phone.click('#pay-card');
    await fits('card reader');
    await phone.click('#tip-none');
    await phone.click('#tap');
    await phone.waitForSelector('#pay-done');
    await phone.click('#pay-done');
    await phone.click('#tab-tickets');
    await fits('tickets');
    await phone.click('#tab-today');
    await fits('today');
    assert.ok((await phone.innerText('.pay-table tbody tr >> nth=0')).includes('Table 7'));
    await phone.screenshot({ path: path.join(out, '15-phone-today.png'), fullPage: true });
    await phone.close();
  }

  // 14. A browser too old to know dialogs still opens and closes every sheet.
  {
    const old = await open({ width: 1024, height: 768 });
    await old.addInitScript(() => {
      delete HTMLDialogElement.prototype.showModal;
      delete HTMLDialogElement.prototype.close;
      Object.defineProperty(HTMLDialogElement.prototype, 'open', { get() { return undefined; }, configurable: true });
    });
    await old.goto(url);
    assert.equal(await old.isVisible('#sheet'), false);
    await old.click('#try-order');
    await old.click('#dish-salmon-nigiri');
    await old.click('#allergy');
    assert.equal(await old.isVisible('#allergy-go'), true);
    await old.click('#allergen-fish');
    await old.click('#allergy-go');
    assert.equal(await old.isVisible('#sheet'), false);
    assert.ok((await old.innerText('.check')).includes('Fish'));
    await old.click('#send');
    assert.equal(await old.locator('#sheet .paper').count(), 1);
    await old.click('#sent-more');
    await old.click('#pay');
    await old.click('#pay-cash');
    await old.click('#pay-done');
    assert.equal(await old.isVisible('#sheet'), false);
    assert.ok((await old.innerText('#place-T7')).includes('Free'));
    await old.close();
  }

  // 15. When the page is published again while someone has it open, it comes back as they left it.
  {
    await page.click('#back');
    await page.click('#tab-today');
    const before = await page.evaluate(() => window.DEMO.state());
    assert.deepEqual(JSON.parse(JSON.stringify(before)), before, 'the state should be plain data');
    for (const how of ['data', 'ready']) {
      const again = await open({ width: 1180, height: 820 });
      await again.addInitScript(([saved, way]) => {
        const hot = { snapshot: fn => { window.takeSnapshot = fn; } };
        if (way === 'ready') hot.ready = start => start(saved);
        else hot.data = saved;
        window.claude = { hot };
      }, [before, how]);
      await again.goto(url);
      const after = await again.evaluate(() => window.takeSnapshot());
      assert.deepEqual(after.pos, before.pos, 'the orders should come back (' + how + ')');
      assert.equal(after.offset, before.offset, 'the demo clock should carry on (' + how + ')');
      await again.close();
    }
  }

  // 16. What is really drawn. The colour of every word on every button and link is measured against
  //     the colour actually behind it, at rest and under the pointer, in light and in dark.
  {
    const faults = [];
    const ratio = (a, b) => {
      const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    // Runs in the page. One control: its words, each with its own colour and the colour behind it.
    const install = () => page.evaluate(() => {
      const rgb = text => { const m = text.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2], m.length > 3 ? m[3] : 1]; };
      function behind(node) {
        const layers = [];
        for (let n = node; n; n = n.parentElement) {
          const c = rgb(getComputedStyle(n).backgroundColor);
          if (c[3] > 0) layers.push(c);
          if (c[3] === 1) break;
        }
        let under = layers.length && layers[layers.length - 1][3] === 1 ? layers.pop() : [255, 255, 255, 1];
        while (layers.length) { const c = layers.pop(); under = [0, 1, 2].map(i => c[i] * c[3] + under[i] * (1 - c[3])).concat(1); }
        return under.slice(0, 3);
      }
      window.controls = () => [...(document.querySelector('#sheet[open]') || document).querySelectorAll('button, a')];
      window.measure = el => {
        const words = [];
        const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          const node = walk.currentNode, box = node.parentElement;
          if (!node.nodeValue.trim() || box.closest('.vh, [hidden]')) continue;
          const css = getComputedStyle(box);
          words.push({ text: node.nodeValue.trim().slice(0, 28), ink: rgb(css.color).slice(0, 3), on: behind(box), big: parseFloat(css.fontSize) >= 24 || (parseFloat(css.fontSize) >= 18.66 && Number(css.fontWeight) >= 700) });
        }
        const css = getComputedStyle(el);
        return { name: el.id || el.getAttribute('aria-label') || el.textContent.trim().slice(0, 28), words, ink: rgb(css.color).slice(0, 3), on: behind(el), ground: css.backgroundColor,
          off: el.disabled || el.getAttribute('aria-disabled') === 'true' };
      };
    });
    function judge(where, state, m) {
      if (m.off) return;                 // a greyed-out control is faint on purpose
      for (const w of m.words) {
        const r = ratio(w.ink, w.on), need = w.big ? 3 : 4.5;
        if (r < need) faults.push(`${where}, ${state}: "${w.text}" on ${m.name} is ${r.toFixed(2)} to 1 and needs ${need}`);
      }
      if (!m.words.length && ratio(m.ink, m.on) < 3) faults.push(`${where}, ${state}: the icon on ${m.name} is ${ratio(m.ink, m.on).toFixed(2)} to 1 and needs 3`);
    }
    async function drawn(where) {
      await install();
      await page.mouse.move(1, 1);
      const list = await page.evaluate(() => window.controls().map((el, index) => {
        const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        const top = r.width && r.height && x >= 0 && y >= 0 && x < innerWidth && y < innerHeight ? document.elementFromPoint(x, y) : null;
        return top && (top === el || el.contains(top)) ? { index, x, y, rest: window.measure(el) } : null;
      }).filter(Boolean));
      assert.ok(list.length >= 2, where + ': there should be controls to measure');
      for (const item of list) {
        judge(where, 'at rest', item.rest);
        await page.mouse.move(item.x, item.y);
        const hot = await page.evaluate(i => { const el = window.controls()[i]; return el && el.matches(':hover') ? window.measure(el) : null; }, item.index);
        if (!hot || hot.name !== item.rest.name) continue;      // the screen moved on by itself, as a countdown does
        judge(where, 'under the pointer', hot);
        if (hot.off && hot.ground !== item.rest.ground) faults.push(`${where}: greyed-out ${hot.name} changes colour under the pointer`);
      }
      await page.mouse.move(1, 1);
      return list.length;
    }

    let measured = 0;
    for (const scheme of ['light', 'dark']) {
      const at = name => scheme + ' ' + name;
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 1180, height: 820 });
      await page.goto(url + '#tables');
      await page.reload();
      assert.equal(await page.evaluate(() => matchMedia('(hover: hover)').matches), true, 'this browser should have a pointer that hovers');
      measured += await drawn(at('tables'));

      await page.click('#try-ayce');                       // table 4, all you can eat
      await page.click('#dish-salmon-nigiri');             // something waits to be sent, so Pay is greyed out
      assert.equal(await page.getAttribute('#pay', 'aria-disabled'), 'true');
      measured += await drawn(at('order'));
      await page.click('#marking');
      await page.click('#dish-eel-nigiri');
      measured += await drawn(at('order while marking sold out'));
      await page.click('#dish-eel-nigiri');
      await page.click('#marking');
      await page.click('.line-name[data-act="line"]');
      await page.click('#mod-no-wasabi');
      measured += await drawn(at('options sheet'));
      await page.click('#line-done');
      await page.click('#allergy');
      await page.click('#allergen-fish');
      measured += await drawn(at('allergy sheet'));
      await page.click('#allergy-go');
      await page.click('#send');
      measured += await drawn(at('sent sheet'));
      await page.click('#sent-more');
      await page.click('#dish-tuna-nigiri');               // the next round has to wait, so Send is greyed out
      assert.equal(await page.getAttribute('#send', 'aria-disabled'), 'true');
      measured += await drawn(at('order waiting for the next round'));
      await page.click('#back');

      await page.click('#try-pay');                        // table 2
      await page.click('#pay');
      await page.click('#ways-2');
      measured += await drawn(at('bill'));
      await page.click('#tip-on-reader');
      await page.click('#pay-card');
      measured += await drawn(at('card reader, choosing a tip'));
      await page.click('#tip-20');
      measured += await drawn(at('card reader, waiting for a card'));
      await tap();
      measured += await drawn(at('payment approved'));
      await page.click('#pay-next');
      await page.click('#tip-on-receipt');
      await page.click('#pay-card');
      await tap();
      measured += await drawn(at('receipt'));
      await page.click('#tip-later');
      await page.click('#pay-done');

      await page.click('#tab-tickets');
      measured += await drawn(at('tickets'));
      await page.click('#show-done');
      measured += await drawn(at('tickets already made'));
      await page.click('#tab-today');
      measured += await drawn(at('today'));
      await page.click('#demo-net');
      measured += await drawn(at('today with the internet off'));
      await page.click('#demo-net');
      await page.click('#tab-tables');
      await page.click('#place-T8');
      await page.click('#seat-service-ayce');
      measured += await drawn(at('seating sheet'));
      await page.click('#seat-cancel');
      await page.click('#new-takeout');
      measured += await drawn(at('takeout sheet'));
      await page.click('#sheet-close');
      await page.click('#demo-reset');
      measured += await drawn(at('start-over sheet'));
      await page.click('#reset-cancel');
    }
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
    assert.deepEqual(faults, [], 'every word on a control should be readable');
    assert.ok(measured > 400, 'the colour check should have measured the controls, and measured ' + measured);
  }

  // 17. A curious owner: thousands of taps at random, on a tablet either way up and on a phone. Nothing may break,
  //     every check must still add up, and the screen must never show a programmer's word.
  {
    const wander = ({ seed, steps }) => (async () => {
      let s = seed >>> 0;
      const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
      const pick = list => list[Math.floor(rnd() * list.length)];
      const typed = ['', '5', '5.00', 'abc', '-3', '9999999', '0', '1e3', '<b>x</b>', '12.345', ' 7 ', '.5', '5.', '$4', '4,50', 'Sam', '   '];
      // Lean towards sending and paying, where the money is, and away from closing a sheet half-way.
      const heavy = { send: 5, pay: 5, 'pay-card': 6, 'pay-cash': 3, tap: 12, 'pay-next': 8, 'pay-done': 6, 'tip-save': 6, 'tip-other-go': 4, 'sheet-close': 0.3 };
      const trail = [], found = [], seen = {};
      for (let i = 0; i < steps && !found.length; i++) {
        const sheet = document.querySelector('#sheet[open]'), scope = sheet || document;
        const fields = [...scope.querySelectorAll('input, textarea')].filter(el => el.getClientRects().length);
        fields.forEach(field => {
          if (rnd() >= 0.6) return;
          field.value = pick(typed);
          field.dispatchEvent(new Event('input', { bubbles: true }));
          trail.push('type ' + field.id + '=' + JSON.stringify(field.value));
        });
        if (fields.length && rnd() < 0.15) {
          const field = pick(fields);
          field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
          trail.push('enter ' + field.id);
        } else if (sheet && rnd() < 0.02) {
          // Escape. The browser tells the page that the sheet closed a moment later.
          await new Promise(done => { sheet.addEventListener('close', () => setTimeout(done, 0), { once: true }); setTimeout(done, 300); sheet.close(); });
          trail.push('escape');
        } else {
          let all = [...scope.querySelectorAll('[data-act]')].filter(el => el.getClientRects().length && !el.disabled);
          // Start over and jump ahead less often, so that an evening grows long enough to reach odd corners.
          if (rnd() < 0.9) all = all.filter(el => el.id !== 'demo-reset' && el.id !== 'reset-go');
          if (rnd() < 0.7) all = all.filter(el => el.id !== 'demo-jump');
          const weights = all.map(el => (heavy[el.id] === undefined ? 1 : heavy[el.id]));
          let at = rnd() * weights.reduce((a, b) => a + b, 0), k = 0;
          while (k < all.length - 1 && (at -= weights[k]) > 0) k++;
          trail.push(all[k].id || all[k].dataset.act);
          seen[all[k].dataset.act] = true;
          all[k].click();
        }
        const modal = window.DEMO.state().modal;
        if (modal && modal.step === 'working' && rnd() < 0.8) await new Promise(done => setTimeout(done, 640));   // the pretend reader

        const state = window.DEMO.state(), text = document.body.innerText;
        // "Paid so far -$30.06" is the one place where a minus belongs.
        const word = text.replace(/Paid so far\s*-\$/g, 'Paid so far $').match(/undefined|NaN|\[object|Infinity|-\$|\$-|null/);
        if (word) found.push('the screen shows "' + word[0] + '"');
        if (state.pos.problems.length) found.push('a rule was broken: ' + state.pos.problems.join('; '));
        if (document.documentElement.scrollWidth > innerWidth + 1) found.push('the page scrolls sideways');
        if (document.querySelectorAll('main h1').length !== 1) found.push('the screen has ' + document.querySelectorAll('main h1').length + ' main headings');
        const ids = {};
        document.querySelectorAll('[id]').forEach(el => { ids[el.id] = (ids[el.id] || 0) + 1; });
        const twice = Object.keys(ids).filter(id => ids[id] > 1);
        if (twice.length) found.push('an id is used twice: ' + twice.join(' '));
        if (!!state.modal !== !!document.querySelector('#sheet[open]')) found.push('a sheet is open and the page does not know, or the other way round');
        try {
          state.pos.orders.forEach(o => {
            const t = window.POS.totals(window.DEMO_DATA, state.pos, o);
            if (!(t.due >= 0) || t.due > t.total) found.push('check ' + o.no + ' owes ' + t.due + ' of ' + t.total);
            if (o.closedAt && t.due !== 0) found.push('closed check ' + o.no + ' still owes ' + t.due);
          });
          const day = window.POS.today(state.pos, window.DEMO_DATA);
          if (day.pool.reduce((sum, g) => sum + g.amount, 0) !== day.tips) found.push('the tip pool does not add up to the tips');
        } catch (e) { found.push('the rules stopped: ' + e.message); }
      }
      return { found, trail: trail.slice(-20), kinds: Object.keys(seen).length };
    })();
    for (const [seed, steps, width, height] of [[41, 2000, 1180, 820], [61, 2000, 768, 1024], [52, 2000, 390, 844]]) {
      await page.setViewportSize({ width, height });
      await page.goto(url + '#tables');
      await page.reload();
      const report = await page.evaluate(wander, { seed, steps });
      assert.deepEqual(report.found, [], `random taps, seed ${seed} at ${width} wide, after: ${report.trail.join(' > ')}`);
      assert.ok(report.kinds >= 45, `random taps, seed ${seed}: only ${report.kinds} kinds of button were reached`);
    }
    await page.setViewportSize({ width: 1180, height: 820 });
  }

  await browser.close();
  assert.deepEqual(problems, []);
  console.log('All page checks passed. Screenshots are in ' + out);
})().catch(e => { console.error(e); process.exit(1); });
