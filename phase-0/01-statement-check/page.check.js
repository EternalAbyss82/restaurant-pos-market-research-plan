// Opens the statement check in a real browser and checks that the page agrees with calc.js,
// that the printed check fits on one page, and that a saved file opens again.
//
//     node phase-0/01-statement-check/page.check.js [folder for the screenshots and the PDF]
//
// Needs Node.js with Playwright and its Chromium browser. Only someone changing index.html needs it.
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { check } = require('./calc.js');

const out = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'statement-check-'));
fs.mkdirSync(out, { recursive: true });
const url = 'file://' + path.join(__dirname, 'index.html');
const money = n => (n < 0 ? '-' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');

(async () => {
  const browser = await chromium.launch();
  const problems = [];

  // 1. Desktop: the example, checked against the arithmetic.
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('console', m => { if (m.type() === 'error') problems.push('console: ' + m.text()); });
  page.on('pageerror', e => problems.push('page error: ' + e.message));
  await page.goto(url);
  assert.match(await page.textContent('#report'), /Enter card sales/);
  await page.click('#example');
  const state = JSON.parse(await page.evaluate(() => sessionStorage.getItem('statement-check-draft')));
  const r = check(state);
  const text = await page.textContent('#report');
  for (const expected of [
    (100 * r.period.rate).toFixed(2) + '%',
    (100 * r.period.allInRate).toFixed(2) + '%',
    money(r.year.allIn),
    money(r.wholesale.costYear) + ' a year',
    money(r.wholesale.providerKeepsYear) + ' a year',
    money(r.ours.allInYear),
    money(r.ours.savingYear) + ' less a year',
    'Example Sushi (made-up numbers)',
    'No fixed term'
  ]) assert.ok(text.includes(expected), `the page should show ${expected}`);
  assert.match(await page.textContent('#internal'), /counts toward Gate 1/);
  await page.screenshot({ path: path.join(out, 'desktop.png'), fullPage: true });

  // 2. Typing changes the page at once; an unfinished month is reported.
  const first = page.locator('.month').first();
  await first.getByLabel('Processing fees').fill('');
  assert.match(await page.textContent('#warnings'), /Sep 2026 is left out/);
  await first.getByLabel('Processing fees').fill('1,838');
  assert.ok(!(await page.textContent('#warnings')).includes('left out'));

  // 3. The comparison can be left off the printed page.
  await page.locator('details summary').click();
  await page.getByLabel(/Show the comparison/).uncheck();
  assert.ok(!(await page.textContent('#report')).includes('planned price'));
  await page.getByLabel(/Show the comparison/).check();

  // 4. Save to a file, clear, open the file again.
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#save')]);
  const saved = path.join(out, download.suggestedFilename());
  await download.saveAs(saved);
  assert.equal(download.suggestedFilename(), 'statement-check-example-sushi-made-up-numbers.json');
  page.once('dialog', d => d.accept());
  await page.click('#clear');
  assert.match(await page.textContent('#report'), /Enter card sales/);
  await page.setInputFiles('#file', saved);
  await page.waitForFunction(() => document.querySelector('#report').textContent.includes('Example Sushi'));
  assert.ok((await page.textContent('#report')).includes(money(r.year.allIn)));

  // 5. Print: one Letter page, with six statements to make it harder.
  for (let i = 0; i < 3; i++) await page.click('.add');
  const extra = [['Dec 2026', '71,300', '1,640', '2,140'], ['Jan 2027', '58,800', '1,370', '1,766'], ['Feb 2027', '60,100', '1,395', '1,803']];
  for (let i = 0; i < 3; i++) {
    const m = page.locator('.month').nth(3 + i);
    await m.getByLabel('Month', { exact: true }).fill(extra[i][0]);
    await m.getByLabel('Card sales').fill(extra[i][1]);
    await m.getByLabel('Card payments').fill(extra[i][2]);
    await m.getByLabel('Processing fees').fill(extra[i][3]);
    await m.getByLabel('Software fees').fill('199');
    await m.getByLabel('Other fees').fill('45');
  }
  await page.getByLabel('Notes').fill('Renews each month. The rate can change with 30 days of notice on the statement.');
  await page.emulateMedia({ media: 'print' });
  const pdf = path.join(out, 'one-page-check.pdf');
  await page.pdf({ path: pdf, format: 'Letter', printBackground: true, preferCSSPageSize: true });
  const pages = (fs.readFileSync(pdf, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  assert.equal(pages, 1, `the printed check should be one page, not ${pages}`);
  await page.screenshot({ path: path.join(out, 'print.png'), fullPage: true });
  await page.emulateMedia({ media: 'screen' });

  // 6. A phone: nothing wider than the screen.
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  phone.on('pageerror', e => problems.push('phone page error: ' + e.message));
  await phone.goto(url);
  await phone.click('#example');
  const overflow = await phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(overflow <= 1, `the phone layout is ${overflow}px wider than the screen`);
  await phone.screenshot({ path: path.join(out, 'phone.png'), fullPage: true });

  await browser.close();
  assert.deepEqual(problems, []);
  console.log('All page checks passed. Screenshots and the PDF are in ' + out);
})().catch(e => { console.error(e); process.exit(1); });
