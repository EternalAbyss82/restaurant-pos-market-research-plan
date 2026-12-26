// Checks the demo's rules: money, tickets, all-you-can-eat limits and card costs.
//
//     node --test demo/logic.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const POS = require('./logic.js');
const data = require('./data.js');

const NOW = new Date(2027, 0, 8, 18, 42, 0).getTime();
const MIN = POS.MINUTE;

// A restaurant with nobody in it, for tests that build their own check.
function empty() {
  return { orders: [], tickets: [], payments: [], soldOut: {}, online: true, seq: { order: 0, line: 0, ticket: 0, payment: 0 }, problems: [] };
}
function table(state, extra, at) {
  return POS.openOrder(state, data, Object.assign({ placeId: 'T7', guests: 2 }, extra), at === undefined ? NOW : at);
}
function add(state, order, id, times, at) {
  let last;
  for (let i = 0; i < (times || 1); i++) last = POS.addItem(state, data, order.id, id, at === undefined ? NOW : at);
  return last;
}

test('money is written in dollars and cents', () => {
  assert.equal(POS.money(0), '$0.00');
  assert.equal(POS.money(5), '$0.05');
  assert.equal(POS.money(6966), '$69.66');
  assert.equal(POS.money(123456), '$1,234.56');
  assert.equal(POS.money(-250), '-$2.50');
});

test('a share of an amount rounds half a cent up', () => {
  assert.equal(POS.bp(625, 800), 50);      // 8% of $6.25 is exactly 50 cents
  assert.equal(POS.bp(6450, 800), 516);
  assert.equal(POS.bp(6966, 190), 132);    // 132.354
  assert.equal(POS.bp(6966, 30), 21);      // 20.898
  assert.equal(POS.bp(50, 100), 1);        // half a cent goes up
  assert.equal(POS.bp(49, 100), 0);
});

test('typed amounts are read as cents', () => {
  assert.equal(POS.parseMoney('12'), 1200);
  assert.equal(POS.parseMoney('12.5'), 1250);
  assert.equal(POS.parseMoney(' $9.07 '), 907);
  assert.equal(POS.parseMoney('0'), 0);
  assert.equal(POS.parseMoney(''), null);
  assert.equal(POS.parseMoney('abc'), null);
  assert.equal(POS.parseMoney('-3'), null);
  assert.equal(POS.parseMoney('1.234'), null);
});

test('the opening scene loads and breaks none of its own rules', () => {
  const state = POS.createState(data, NOW);
  assert.deepEqual(state.problems, []);
  const busy = data.floor.filter(p => POS.orderAt(state, p.id)).map(p => p.id);
  assert.deepEqual(busy, ['S2', 'S5', 'T2', 'T4', 'T7']);
  assert.equal(state.orders.filter(o => o.kind === 'takeout' && !o.closedAt).length, 1);
  assert.equal(state.orders.filter(o => o.closedAt).length, 6);
  assert.equal(POS.status(POS.orderAt(state, 'T7')), 'seated');
  assert.equal(POS.status(POS.orderAt(state, 'S5')), 'unsent');
  assert.equal(POS.status(POS.orderAt(state, 'T2')), 'sent');
  // Open tickets: the sushi bar seat, both lines for table 4, both lines for the takeout order.
  assert.equal(state.tickets.filter(t => !t.doneAt).length, 5);
});

test('in the opening scene, check, ticket and payment numbers rise with the clock', () => {
  const state = POS.createState(data, NOW);
  const rising = list => list.every((n, i) => i === 0 || n >= list[i - 1]);
  assert.ok(rising(state.orders.map(o => o.openedAt)), 'checks are numbered in the order they were opened');
  assert.ok(rising(state.orders.map(o => o.no)));
  assert.ok(rising(state.tickets.map(t => t.at)), 'tickets are numbered in the order they were sent');
  assert.ok(rising(state.tickets.map(t => t.no)));
  assert.ok(rising(state.payments.map(p => p.at)), 'payments are in the order they were taken');
  // Nothing in the scene happens after the moment the demo opens.
  const times = state.orders.map(o => o.openedAt).concat(state.tickets.map(t => t.at), state.payments.map(p => p.at));
  assert.ok(Math.max.apply(null, times) <= NOW);
  // The next check and the next ticket carry on from the scene's numbers.
  const next = POS.openOrder(state, data, { placeId: 'T8', guests: 2 }, NOW);
  assert.equal(next.no, 2053);
  POS.addItem(state, data, next.id, 'gyoza', NOW);
  assert.equal(POS.send(state, data, next.id, NOW).no, Math.max.apply(null, state.tickets.map(t => t.no)));
});

test('table 2 in the opening scene owes $69.66', () => {
  const state = POS.createState(data, NOW);
  const t = POS.totals(data, state, POS.orderAt(state, 'T2'));
  assert.equal(t.subtotal, 6450);
  assert.equal(t.tax, 516);
  assert.equal(t.total, 6966);
  assert.equal(t.due, 6966);
});

test('every menu item has a category, both second names and a sensible price', () => {
  const seen = new Set();
  for (const item of data.items) {
    assert.ok(!seen.has(item.id), item.id + ' appears twice');
    seen.add(item.id);
    assert.ok(POS.categoryOf(data, item), item.id + ' has no category');
    assert.ok(item.ja && item.zh, item.id + ' lacks a second name');
    assert.ok(Number.isInteger(item.price) && item.price > 0, item.id + ' has no price');
    assert.ok(['in', 'cap', 'out'].includes(item.ayce), item.id + ' has no all-you-can-eat rule');
    if (item.ayce === 'cap') assert.ok(item.cap >= 1, item.id + ' has no cap');
  }
  for (const c of data.categories) for (const m of c.mods) assert.ok(POS.byId(data.mods, m), 'unknown modifier ' + m);
  assert.equal(data.restaurant.tipPool.reduce((s, g) => s + g.share, 0), 100);
});

test('tapping the same dish twice makes one line of two', () => {
  const state = empty(), order = table(state);
  add(state, order, 'salmon-nigiri', 2);
  assert.equal(order.lines.length, 1);
  assert.equal(order.lines[0].qty, 2);
  // A line with a change on it stays apart.
  POS.updateLine(state, data, order.id, order.lines[0].id, { mods: ['no-wasabi'] });
  add(state, order, 'salmon-nigiri');
  assert.equal(order.lines.length, 2);
});

test('a check adds up, with paid extras and tax', () => {
  const state = empty(), order = table(state);
  add(state, order, 'dragon-roll');                       // 15.00
  add(state, order, 'tonkotsu-ramen');                    // 15.50
  add(state, order, 'lager', 2);                          // 14.00
  const roll = order.lines[0], ramen = order.lines[1];
  POS.updateLine(state, data, order.id, roll.id, { mods: ['soy-paper', 'firm-noodles'] });   // +1.00; the ramen option is not for rolls
  POS.updateLine(state, data, order.id, ramen.id, { mods: ['extra-chashu', 'no-egg'], seat: 2, note: 'x'.repeat(80) });
  assert.deepEqual(roll.mods, ['soy-paper']);
  assert.equal(ramen.note.length, 60);
  assert.equal(POS.linePrice(data, order, roll), 1600);
  assert.equal(POS.linePrice(data, order, ramen), 1850);
  const t = POS.totals(data, state, order);
  assert.equal(t.subtotal, 4850);
  assert.equal(t.tax, 388);
  assert.equal(t.total, 5238);
  assert.equal(t.fresh, 4);
});

test('one send prints a ticket at each line, with one number', () => {
  const state = empty(), order = table(state, { guests: 3 });
  add(state, order, 'salmon-nigiri', 2);
  add(state, order, 'gyoza');
  add(state, order, 'green-tea', 3);
  const sent = POS.send(state, data, order.id, NOW);
  assert.equal(sent.ok, true);
  assert.equal(sent.quiet, 3);                                        // tea prints no ticket
  assert.deepEqual(sent.tickets.map(t => t.station), ['sushi', 'kitchen']);
  assert.equal(sent.tickets[0].no, sent.tickets[1].no);
  const sushi = POS.ticketView(state, data, sent.tickets[0], 'none');
  const kitchen = POS.ticketView(state, data, sent.tickets[1], 'none');
  assert.equal(sushi.title, 'SUSHI BAR');
  assert.equal(sushi.number, '#0001');
  assert.equal(sushi.where, 'Table 7');
  assert.equal(sushi.detail, '3 guests');
  assert.deepEqual(sushi.lines.map(l => [l.qty, l.name]), [[2, 'Salmon nigiri']]);
  assert.equal(sushi.other, 'Hot kitchen has 1 item for this table');
  assert.equal(kitchen.other, 'Sushi bar has 2 items for this table');
  assert.equal(POS.status(order), 'sent');
  assert.equal(POS.send(state, data, order.id, NOW).reason, 'Nothing new to send.');
});

test('a dish two lines make together shows on both tickets', () => {
  const state = empty(), order = table(state);
  add(state, order, 'shrimp-tempura-roll');
  const sent = POS.send(state, data, order.id, NOW);
  assert.deepEqual(sent.tickets.map(t => t.station), ['sushi', 'kitchen']);
  const kitchen = POS.ticketView(state, data, sent.tickets[1], 'ja');
  assert.equal(kitchen.lines.length, 1);
  assert.equal(kitchen.lines[0].help, true);
  assert.equal(kitchen.lines[0].name, 'Fry shrimp for a roll, pass to sushi bar');
  assert.equal(kitchen.lines[0].alt, 'ロール用えび天（寿司場へ）');
  // The helper line is not a dish of its own, so the sushi bar is not told the kitchen has an item.
  assert.equal(POS.ticketView(state, data, sent.tickets[0], 'none').other, '');
  assert.equal(kitchen.other, 'Sushi bar has 1 item for this table');
});

test('drinks alone print nothing', () => {
  const state = empty(), order = table(state);
  add(state, order, 'lager', 2);
  const sent = POS.send(state, data, order.id, NOW);
  assert.equal(sent.ok, true);
  assert.equal(sent.tickets.length, 0);
  assert.equal(sent.quiet, 2);
});

test('an allergy prints on both tickets, in both languages', () => {
  const state = empty(), order = table(state, { guests: 4 });
  POS.addAllergy(state, data, order.id, 'shellfish', 3);
  POS.addAllergy(state, data, order.id, 'shellfish', 3);             // the same flag twice is one flag
  POS.addAllergy(state, data, order.id, 'sesame', 0);
  assert.equal(order.allergies.length, 2);
  add(state, order, 'tuna-nigiri');
  add(state, order, 'edamame');
  const sent = POS.send(state, data, order.id, NOW);
  for (const ticket of sent.tickets) {
    const v = POS.ticketView(state, data, ticket, 'zh');
    assert.deepEqual(v.allergies.map(a => a.text), ['ALLERGY: SHELLFISH (seat 3)', 'ALLERGY: SESAME']);
    assert.deepEqual(v.allergies.map(a => a.alt), ['过敏：甲壳类（3号位）', '过敏：芝麻']);
  }
  POS.removeAllergy(state, order.id, 0);
  assert.equal(order.allergies.length, 1);
});

test('a ticket carries the kitchen name, the changes and the seat', () => {
  const state = empty(), order = table(state, { guests: 2 });
  add(state, order, 'salmon-nigiri');
  POS.updateLine(state, data, order.id, order.lines[0].id, { mods: ['no-wasabi'], seat: 2, note: 'birthday' });
  const sent = POS.send(state, data, order.id, NOW);
  const ja = POS.ticketView(state, data, sent.tickets[0], 'ja');
  assert.equal(ja.titleAlt, '寿司場');
  assert.equal(ja.lines[0].alt, 'サーモン握り');
  assert.deepEqual(ja.lines[0].mods, [{ name: 'No wasabi', alt: 'わさび抜き' }]);
  assert.equal(ja.lines[0].seat, 2);
  assert.equal(ja.lines[0].seatAlt, '2番席');
  assert.equal(ja.lines[0].note, 'birthday');
  const plain = POS.ticketView(state, data, sent.tickets[0], 'none');
  assert.equal(plain.titleAlt, '');
  assert.equal(plain.lines[0].alt, '');
  // A line that has gone to the kitchen can no longer change.
  assert.equal(POS.setQty(state, data, order.id, order.lines[0].id, 3, NOW).ok, false);
  assert.equal(POS.updateLine(state, data, order.id, order.lines[0].id, { seat: 1 }).ok, false);
});

test('a takeout ticket names the pickup time, and a bar seat its seat', () => {
  const state = empty();
  const out = POS.openOrder(state, data, { takeout: { name: 'Alex', pickupAt: NOW + 18 * MIN } }, NOW);
  add(state, out, 'rainbow-roll');
  const v = POS.ticketView(state, data, POS.send(state, data, out.id, NOW).tickets[0], 'none');
  assert.equal(v.where, 'TAKEOUT');
  assert.equal(v.detail, 'Alex, pickup 7:00 PM');
  assert.equal(POS.placeName(data, out), 'Takeout for Alex');
  const bar = POS.openOrder(state, data, { placeId: 'S2', guests: 1 }, NOW);
  assert.equal(bar.kind, 'bar');
  add(state, bar, 'eel-nigiri');
  const b = POS.ticketView(state, data, POS.send(state, data, bar.id, NOW).tickets[0], 'none');
  assert.equal(b.where, 'Sushi bar seat 2');
  assert.equal(b.detail, '1 guest');
});

test('all you can eat charges by the person, and extras by the item', () => {
  const state = empty(), order = table(state, { service: 'ayce', tier: 'dinner', guests: 4, children: 1 });
  assert.equal(POS.coverCharge(data, order), 3 * 3699 + 1899);
  add(state, order, 'salmon-nigiri', 3);                              // included
  add(state, order, 'sashimi-platter');                               // not included: 32.00
  add(state, order, 'lager');                                         // not included: 7.00
  add(state, order, 'dragon-roll');
  POS.updateLine(state, data, order.id, order.lines[3].id, { mods: ['soy-paper'] });   // a paid change still costs 1.00
  const t = POS.totals(data, state, order);
  assert.equal(t.covers, 12996);
  assert.equal(t.items, 3200 + 700 + 100);
  assert.equal(t.subtotal, 16996);
  assert.equal(t.tax, 1360);                                          // 1359.68
  const a = POS.allYouCanEat(data, order, NOW);
  assert.equal(a.perRound, 16);
  assert.equal(a.inRound, 4);                                         // the platter and the beer do not count
  assert.equal(a.round, 1);
  assert.equal(a.adults, 3);
});

test('a round fills up, and the next one has to wait', () => {
  const state = empty(), order = table(state, { service: 'ayce', tier: 'lunch', guests: 2 });
  assert.equal(add(state, order, 'california-roll', 8).ok, true);    // 2 guests x 4 items
  const full = add(state, order, 'edamame');
  assert.equal(full.ok, false);
  assert.match(full.reason, /round is full at 8 items/);
  assert.equal(add(state, order, 'green-tea').ok, true);              // a drink is not part of the round
  assert.equal(POS.setQty(state, data, order.id, order.lines[0].id, 9, NOW).ok, false);
  assert.equal(order.lines[0].qty, 8);

  const first = POS.send(state, data, order.id, NOW);
  assert.equal(first.round, 1);
  assert.equal(POS.ticketView(state, data, first.tickets[0], 'none').detail, 'All you can eat, round 1');

  add(state, order, 'edamame', 1, NOW + 4 * MIN);
  const early = POS.send(state, data, order.id, NOW + 4 * MIN);
  assert.equal(early.ok, false);
  assert.equal(early.reason, 'The next round opens in 6:00.');
  assert.equal(POS.allYouCanEat(data, order, NOW + 4 * MIN).waitMs, 6 * MIN);
  const second = POS.send(state, data, order.id, NOW + 10 * MIN);
  assert.equal(second.ok, true);
  assert.equal(second.round, 2);
  assert.equal(POS.allYouCanEat(data, order, NOW + 10 * MIN).round, 3);
});

test('drinks can go at any time, and do not start a round', () => {
  const state = empty(), order = table(state, { service: 'ayce', tier: 'lunch', guests: 2 });
  add(state, order, 'tuna-nigiri');
  POS.send(state, data, order.id, NOW);
  add(state, order, 'soda', 1, NOW + MIN);
  const sent = POS.send(state, data, order.id, NOW + MIN);
  assert.equal(sent.ok, true);
  assert.equal(sent.round, null);
  assert.equal(order.rounds.length, 1);
});

test('a capped dish stops at its limit for the whole meal', () => {
  const state = empty(), order = table(state, { service: 'ayce', tier: 'dinner', guests: 2 });
  assert.equal(add(state, order, 'uni-nigiri', 2).ok, true);         // 1 a guest
  POS.send(state, data, order.id, NOW);
  const more = add(state, order, 'uni-nigiri', 1, NOW + 20 * MIN);
  assert.equal(more.ok, false);
  assert.match(more.reason, /limited to 1 a guest, so 2 for this table/);
  // The same dish has no limit when the table orders from the menu.
  const menu = table(state, { placeId: 'T8', guests: 2 });
  assert.equal(add(state, menu, 'uni-nigiri', 5).ok, true);
});

test('the table clock runs out, warns first, and a manager can add time', () => {
  const state = empty(), order = table(state, { service: 'ayce', tier: 'dinner', guests: 2 });
  assert.equal(POS.allYouCanEat(data, order, NOW + 74 * MIN).lastCall, false);
  assert.equal(POS.allYouCanEat(data, order, NOW + 75 * MIN).lastCall, true);
  assert.equal(POS.allYouCanEat(data, order, NOW + 89 * MIN).over, false);
  const late = NOW + 90 * MIN;
  assert.equal(POS.allYouCanEat(data, order, late).over, true);
  assert.equal(add(state, order, 'edamame', 1, late).reason, 'Dining time is over. Add time to keep ordering.');
  assert.equal(add(state, order, 'lager', 1, late).ok, true);         // the bar stays open
  POS.addTime(state, data, order.id);
  assert.equal(POS.allYouCanEat(data, order, late).leftMs, 15 * MIN);
  assert.equal(add(state, order, 'edamame', 1, late).ok, true);
  assert.equal(POS.addTime(state, data, table(state, { placeId: 'T8' }).id).ok, false);
});

test('a sold-out dish cannot be ordered until it is back', () => {
  const state = empty(), order = table(state);
  assert.equal(POS.toggleSoldOut(state, 'uni-nigiri'), true);
  assert.equal(add(state, order, 'uni-nigiri').reason, 'Sea urchin nigiri is sold out.');
  assert.equal(POS.toggleSoldOut(state, 'uni-nigiri'), false);
  assert.equal(add(state, order, 'uni-nigiri').ok, true);
});

test('time is written the way a server reads it', () => {
  assert.equal(POS.clock(NOW), '6:42 PM');
  assert.equal(POS.clock(new Date(2027, 0, 8, 0, 5).getTime()), '12:05 AM');
  assert.equal(POS.clock(new Date(2027, 0, 8, 12, 0).getTime()), '12:00 PM');
  assert.equal(POS.timeLeft(52 * MIN), '52 min');
  assert.equal(POS.timeLeft(51 * MIN + 1000), '52 min');
  assert.equal(POS.timeLeft(9 * MIN + 59000), '9:59');
  assert.equal(POS.timeLeft(-5), '0:00');
  assert.equal(POS.countdown(134000), '2:14');
  assert.equal(POS.minutesSince(NOW - 12.9 * MIN, NOW), 12);
  assert.equal(POS.percent(800), '8.0%');
  assert.equal(POS.percent(30, 2), '0.30%');
});

test('a check splits into equal shares that add up', () => {
  assert.deepEqual(POS.split(6966, 1), [6966]);
  assert.deepEqual(POS.split(6966, 2), [3483, 3483]);
  assert.deepEqual(POS.split(1000, 3), [334, 333, 333]);
  for (const ways of [1, 2, 3, 4, 5, 6]) assert.equal(POS.split(6967, ways).reduce((a, b) => a + b, 0), 6967);
});

test('tips are suggested on the food and drink, before tax', () => {
  const state = POS.createState(data, NOW), order = POS.orderAt(state, 'T2');
  assert.equal(POS.beforeTax(data, state, order, 6966), 6450);
  assert.equal(POS.beforeTax(data, state, order, 3483), 3225);
  assert.deepEqual(POS.tipChoices(data, 6450), [
    { percent: 18, amount: 1161 }, { percent: 20, amount: 1290 }, { percent: 22, amount: 1419 }
  ]);
});

test('a card payment costs what the plan says: cost plus 0.30% and 10 cents', () => {
  const c = POS.cardCost(data, 6966);
  assert.equal(c.network, 132);
  assert.equal(c.ours, 31);
  assert.equal(c.total, 163);
  assert.ok(Math.abs(c.share - 0.0234) < 0.0001);
  assert.equal(POS.cardCost(data, 0).share, 0);
});

test('a check cannot be paid while something waits to be sent', () => {
  const state = empty(), order = table(state);
  assert.equal(POS.canPay(data, state, order).reason, 'Nothing to pay yet.');
  add(state, order, 'gyoza');
  assert.equal(POS.canPay(data, state, order).reason, 'Send or remove the 1 new item first.');
  POS.send(state, data, order.id, NOW);
  assert.equal(POS.canPay(data, state, order).ok, true);
  assert.equal(POS.pay(state, data, order.id, { method: 'card', amount: 9999 }, NOW).ok, false);
  assert.equal(POS.pay(state, data, order.id, { method: 'card', amount: 0 }, NOW).ok, false);
});

test('a split check closes when the last share is paid', () => {
  const state = POS.createState(data, NOW), order = POS.orderAt(state, 'T2');
  const shares = POS.split(POS.totals(data, state, order).due, 2);
  const one = POS.pay(state, data, order.id, { method: 'card', amount: shares[0], tipOn: 'reader', tip: 600 }, NOW);
  assert.equal(one.ok, true);
  assert.equal(one.closed, false);
  assert.equal(one.payment.tip, 600);
  assert.equal(one.payment.tipEntered, true);
  assert.equal(one.payment.place, 'Table 2');
  assert.equal(POS.totals(data, state, order).due, shares[1]);
  const two = POS.pay(state, data, order.id, { method: 'cash', amount: shares[1] }, NOW + MIN);
  assert.equal(two.closed, true);
  assert.equal(two.payment.tipOn, null);
  assert.equal(POS.orderAt(state, 'T2'), null);                       // the table is free again
  assert.equal(POS.canPay(data, state, order).reason, 'This check is already paid.');
  assert.equal(add(state, order, 'edamame').reason, 'This check is closed.');
});

test('a tip written on the receipt is typed in afterwards', () => {
  const state = POS.createState(data, NOW), order = POS.orderAt(state, 'T2');
  const r = POS.pay(state, data, order.id, { method: 'card', amount: 6966, tipOn: 'receipt', tip: 999 }, NOW);
  assert.equal(r.payment.tip, 0);                                     // nothing is known until the receipt comes back
  assert.equal(r.payment.tipEntered, false);
  assert.equal(POS.today(state, data).tipsToEnter, 2);                // this one, and table 5 from the opening scene
  assert.equal(POS.enterTip(state, r.payment.id, -1).ok, false);
  assert.equal(POS.enterTip(state, r.payment.id, 1290).ok, true);
  assert.equal(r.payment.tip, 1290);
  assert.equal(POS.today(state, data).tipsToEnter, 1);
});

test('with no internet a card payment is held, then sent', () => {
  const state = POS.createState(data, NOW), order = POS.orderAt(state, 'T2');
  POS.setOnline(state, false);
  const card = POS.pay(state, data, order.id, { method: 'card', amount: 3483, tipOn: 'reader', tip: 500 }, NOW);
  assert.equal(card.payment.status, 'held');
  const cash = POS.pay(state, data, order.id, { method: 'cash', amount: 3483 }, NOW);
  assert.equal(cash.payment.status, 'approved');                      // cash needs no internet
  assert.deepEqual(POS.today(state, data).held, { count: 1, amount: 3983 });
  assert.deepEqual(POS.setOnline(state, true), { sent: 1, amount: 3983 });
  assert.equal(card.payment.status, 'approved');
  assert.equal(POS.today(state, data).held.count, 0);
  assert.deepEqual(POS.setOnline(state, true), { sent: 0, amount: 0 });
});

test('the day adds up', () => {
  const state = POS.createState(data, NOW), day = POS.today(state, data);
  const paid = state.orders.filter(o => o.closedAt);
  assert.equal(day.checksPaid, 6);
  assert.equal(day.checksOpen, 6);
  assert.equal(day.sales, paid.reduce((s, o) => s + POS.totals(data, state, o).subtotal, 0));
  assert.equal(day.sales, 5150 + 3500 + 5598 + 4100 + 19200 + 5350);
  assert.equal(day.lines.sushi + day.lines.kitchen + day.lines.none + day.lines.covers, day.sales);
  assert.equal(day.lines.covers, 2 * 2499);
  assert.equal(day.card.count + day.cash.count, 6);
  assert.equal(day.cash.amount, 4100 + POS.bp(4100, 800));
  assert.equal(day.card.amount + day.cash.amount, day.sales + day.tax + day.tips);
  assert.equal(day.tipsToEnter, 1);
  assert.equal(day.pool.reduce((s, g) => s + g.amount, 0), day.tips);
  assert.equal(day.cost.total, day.cost.network + day.cost.ours);
  assert.equal(day.cost.total, day.payments.reduce((s, p) => s + p.cost.total, 0));
  assert.ok(day.cost.share > 0.02 && day.cost.share < 0.03);
  assert.ok(day.payments[0].payment.at >= day.payments[1].payment.at);  // newest first
  // What the open tables owe is counted apart.
  assert.equal(day.openTotal, state.orders.filter(o => !o.closedAt).reduce((s, o) => s + POS.totals(data, state, o).due, 0));
});

test('an empty check can be taken away, and a check with charges cannot', () => {
  const state = POS.createState(data, NOW);
  assert.equal(POS.clearOrder(state, data, POS.orderAt(state, 'T7').id).ok, true);
  assert.equal(POS.orderAt(state, 'T7'), null);
  assert.equal(POS.clearOrder(state, data, POS.orderAt(state, 'T2').id).ok, false);
  assert.equal(POS.clearOrder(state, data, POS.orderAt(state, 'T4').id).ok, false);
});

test('the whole state is plain data that survives saving and loading', () => {
  const state = POS.createState(data, NOW);
  const copy = JSON.parse(JSON.stringify(state));
  assert.deepEqual(copy, state);
  const order = POS.orderAt(copy, 'S5');
  assert.equal(POS.send(copy, data, order.id, NOW).ok, true);
  assert.deepEqual(POS.today(copy, data).sales, POS.today(state, data).sales);
});
