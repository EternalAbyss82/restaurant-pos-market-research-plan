// Tests for the statement check arithmetic.
//
//     node --test phase-0/01-statement-check/calc.test.js
//
// Needs Node.js 18 or later and nothing else.
const test = require('node:test');
const assert = require('node:assert/strict');
const { check, num } = require('./calc.js');

const near = (actual, expected, tolerance = 0.51) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected about ${expected}, got ${actual}`);

// The benchmark restaurant in plan.md: $800,000 of card sales a year, a $45
// average payment, charged Toast's list rate of 2.49% + 15 cents.
function benchmarkMonths() {
  const months = [];
  for (let i = 0; i < 12; i++) {
    const cardSales = 800000 / 12;
    const payments = cardSales / 45;
    months.push({ label: `M${i + 1}`, cardSales, payments, processingFees: cardSales * 0.0249 + payments * 0.15, softwareFees: 69 });
  }
  return months;
}

test('reads numbers the way people type them', () => {
  assert.equal(num('$68,000.50'), 68000.5);
  assert.equal(num(' 1510 '), 1510);
  assert.equal(num(''), null);
  assert.equal(num('n/a'), null);
  assert.equal(num(0), 0);
  assert.equal(num('.5'), 0.5);
});

test('matches the plan: about $3,200 a year saved on processing against Toast list', () => {
  const r = check({ months: benchmarkMonths() });
  assert.equal(r.ok, true);
  near(r.year.cardSales, 800000);
  near(r.year.payments, 17778);
  near(r.year.processingFees, 22587, 1);
  near(100 * r.period.rate, 2.82, 0.01);
  near(r.wholesale.costYear, 15200);            // 1.90% of $800,000
  near(r.income.markupYear, 4178, 1);           // 0.30% + 10 cents a payment
  near(r.ours.processingYear, 19378, 1);
  near(r.ours.processingSavingYear, 3209, 1);   // the plan says "about $3,200"
});

test('the all-in comparison counts software too', () => {
  const r = check({ months: benchmarkMonths() });
  near(r.year.allIn, 22587 + 828, 1);           // $69 a month of software
  near(r.ours.allInYear, 19378 + 1800, 1);      // $150 a month of software
  near(r.ours.savingYear, 2237, 1);
  assert.equal(r.ours.saves, true);
  near(r.income.totalYear, 4178 + 1800, 1);
  near(r.income.markupPct, 0.52, 0.005);
});

test('three months are scaled to a year', () => {
  const r = check({ months: [
    { label: 'Sep', cardSales: 60000, payments: 1400, processingFees: 1800, softwareFees: 199, otherFees: 30 },
    { label: 'Oct', cardSales: 70000, payments: 1600, processingFees: 2100, softwareFees: 199, otherFees: 30 },
    { label: 'Nov', cardSales: 65000, payments: 1500, processingFees: 1950, softwareFees: 199, otherFees: 30 }
  ] });
  assert.equal(r.period.months, 3);
  near(r.period.cardSales, 195000);
  near(100 * r.period.rate, 3.0, 0.001);
  near(r.year.cardSales, 780000);
  near(r.year.allIn, 4 * (5850 + 597 + 90));
  near(r.period.averagePayment, 43.33, 0.01);
  near(100 * r.period.allInRate, 100 * 6537 / 195000, 0.001);
});

test('uses the statement\'s own bank and network fees when every month has them', () => {
  const months = [
    { cardSales: 50000, payments: 1000, processingFees: 1500, wholesaleFees: 900 },
    { cardSales: 50000, payments: 1000, processingFees: 1500, wholesaleFees: 1000 }
  ];
  const r = check({ months });
  assert.equal(r.wholesale.fromStatement, true);
  near(r.wholesale.pct, 1.9, 0.0001);
  near(r.wholesale.providerKeepsYear, 6 * (3000 - 1900));
  months[1].wholesaleFees = '';
  const r2 = check({ months, offer: { wholesalePct: 2.0 } });
  assert.equal(r2.wholesale.fromStatement, false);
  near(r2.wholesale.costYear, 6 * 2000);
});

test('estimates the payment count from an average payment when it is missing', () => {
  const r = check({ averagePayment: 40, months: [{ cardSales: 40000, processingFees: 1200 }] });
  assert.equal(r.ok, true);
  near(r.period.payments, 1000);
  assert.ok(r.rows[0].paymentsEstimated);
  assert.ok(r.warnings.some(w => /estimated/.test(w)));
});

test('leaves out incomplete months and says so', () => {
  const r = check({ months: [
    { label: 'Sep', cardSales: 60000, payments: 1400, processingFees: 1800 },
    { label: 'Oct', cardSales: 70000, payments: 1600 },   // no fees
    { label: 'Nov' }                                        // empty
  ] });
  assert.equal(r.period.months, 1);
  assert.ok(r.warnings.some(w => /^Oct is left out/.test(w)));
  assert.ok(!r.warnings.some(w => /^Nov/.test(w)));
});

test('says when there is nothing to work with', () => {
  assert.equal(check({}).ok, false);
  assert.equal(check({ months: [{}, {}] }).ok, false);
});

test('reports a price that costs the owner more', () => {
  // An owner already on a keen rate: 2.2% all-in and $50 of software.
  const r = check({ months: [{ cardSales: 60000, payments: 1300, processingFees: 1320, softwareFees: 50 }] });
  assert.equal(r.ours.saves, false);
  assert.ok(r.ours.savingYear < 0);
});

test('our own price can be changed', () => {
  const base = check({ months: benchmarkMonths() });
  const r = check({ months: benchmarkMonths(), offer: { softwareMonthly: 99, markupPct: 0.25, markupPerPayment: 0.05, otherMonthly: 40 } });
  near(r.income.markupYear, 800000 * 0.0025 + 17778 * 0.05, 1);
  near(r.ours.softwareYear, 99 * 12);
  near(r.ours.otherYear, 40 * 12);
  assert.ok(r.ours.savingYear > base.ours.savingYear);
});

test('flags a rate that looks like a typing slip', () => {
  const r = check({ months: [{ cardSales: 60000, payments: 1300, processingFees: 18000 }] });
  assert.ok(r.warnings.some(w => /unusual/.test(w)));
});

test('the example file opens and gives a complete check', () => {
  const r = check(require('./example.json'));
  assert.equal(r.ok, true);
  assert.equal(r.period.months, 3);
  near(100 * r.period.rate, 3.0, 0.01);
  near(r.year.allIn, 25916, 1);
  near(r.ours.savingYear, 5498, 1);
});
