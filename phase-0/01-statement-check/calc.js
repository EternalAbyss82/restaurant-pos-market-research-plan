/*
 * Statement check arithmetic.
 *
 * Turns a few numbers from a restaurant's monthly card statements into the
 * figures on the one-page check: the real card rate, the all-in rate, a yearly
 * total and a comparison with our planned price.
 *
 * It runs in a browser (window.StatementCheck) and in Node (require).
 * It has no dependencies and sends nothing anywhere.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.StatementCheck = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // The offer in plan.md ("The offer"), plus the plan's estimate of what card
  // payments cost at wholesale for a full-service restaurant.
  var DEFAULT_OFFER = {
    softwareMonthly: 150,   // dollars a month, everything included
    otherMonthly: 0,        // other monthly charges of ours, such as hardware payments
    markupPct: 0.30,        // our markup, percent of card sales
    markupPerPayment: 0.10, // our markup, dollars per card payment
    wholesalePct: 1.90      // interchange and network fees, percent of card sales (an estimate)
  };

  // Read a number that a person typed: "$68,000.50", "2,040", " 1510 " or "".
  // Returns null for blank or unreadable text, so a missing number is never
  // mistaken for zero.
  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : null;
    if (v === null || v === undefined) return null;
    var s = String(v).replace(/[$,\s]/g, '');
    if (s === '' || !/^-?\d*\.?\d+$/.test(s)) return null;
    return parseFloat(s);
  }

  function orZero(v) { var n = num(v); return n === null ? 0 : n; }

  function check(input) {
    input = input || {};
    var offer = {};
    Object.keys(DEFAULT_OFFER).forEach(function (k) {
      var given = input.offer ? num(input.offer[k]) : null;
      offer[k] = given === null ? DEFAULT_OFFER[k] : given;
    });
    var fallbackPayment = num(input.averagePayment);

    var rows = [];
    var warnings = [];
    var t = { months: 0, cardSales: 0, payments: 0, processingFees: 0, softwareFees: 0, otherFees: 0, wholesaleFees: 0 };
    var wholesaleOnEveryMonth = true;
    var paymentsEstimated = false;

    (input.months || []).forEach(function (m, i) {
      var label = (m.label || '').trim() || 'Month ' + (i + 1);
      var sales = num(m.cardSales);
      var fees = num(m.processingFees);
      if (sales === null && fees === null) return;            // an empty month: skip it quietly
      if (sales === null || sales <= 0 || fees === null) {
        warnings.push(label + ' is left out: it needs both card sales and processing fees.');
        return;
      }
      var payments = num(m.payments);
      var estimated = false;
      if ((payments === null || payments <= 0) && fallbackPayment && fallbackPayment > 0) {
        payments = sales / fallbackPayment;
        estimated = true;
        paymentsEstimated = true;
      }
      if (payments === null || payments <= 0) {
        warnings.push(label + ' is left out: it needs the number of card payments, or an average payment below.');
        return;
      }
      var software = orZero(m.softwareFees);
      var other = orZero(m.otherFees);
      var wholesale = num(m.wholesaleFees);
      if (wholesale === null) wholesaleOnEveryMonth = false;

      rows.push({
        label: label, cardSales: sales, payments: payments, paymentsEstimated: estimated,
        processingFees: fees, rate: fees / sales,
        softwareFees: software, otherFees: other,
        allIn: fees + software + other, allInRate: (fees + software + other) / sales
      });
      t.months += 1;
      t.cardSales += sales;
      t.payments += payments;
      t.processingFees += fees;
      t.softwareFees += software;
      t.otherFees += other;
      t.wholesaleFees += wholesale === null ? 0 : wholesale;
    });

    if (t.months === 0) return { ok: false, rows: rows, warnings: warnings, offer: offer };

    var allIn = t.processingFees + t.softwareFees + t.otherFees;
    var scale = 12 / t.months;

    // What the banks and card networks take. Use the statement's own figure
    // when every month has one; otherwise fall back on the estimate.
    var wholesale = wholesaleOnEveryMonth
      ? { fromStatement: true, cost: t.wholesaleFees, pct: 100 * t.wholesaleFees / t.cardSales }
      : { fromStatement: false, cost: t.cardSales * offer.wholesalePct / 100, pct: offer.wholesalePct };
    var providerKeeps = t.processingFees - wholesale.cost;

    var oursMarkup = t.cardSales * offer.markupPct / 100 + t.payments * offer.markupPerPayment;
    var oursProcessing = wholesale.cost + oursMarkup;
    var oursSoftware = offer.softwareMonthly * t.months;
    var oursOther = offer.otherMonthly * t.months;
    var oursAllIn = oursProcessing + oursSoftware + oursOther;
    var saving = allIn - oursAllIn;

    if (t.months < 3) warnings.push('Fewer than three months: a slow or busy month can mislead.');
    if (paymentsEstimated) warnings.push('Some payment counts are estimated from the average payment.');
    if (!wholesale.fromStatement) warnings.push('Bank and network fees are an estimate of ' + offer.wholesalePct.toFixed(2) + '% of card sales, not a figure from the statement.');
    if (providerKeeps < 0) warnings.push('The fees are lower than the estimated bank and network cost. Check the numbers, or lower the estimate.');
    var rate = t.processingFees / t.cardSales;
    if (rate < 0.015 || rate > 0.06) warnings.push('A card rate of ' + (100 * rate).toFixed(2) + '% is unusual. Check for a typing slip or a missing fee.');

    return {
      ok: true,
      rows: rows,
      warnings: warnings,
      offer: offer,
      period: {
        months: t.months, cardSales: t.cardSales, payments: t.payments,
        averagePayment: t.cardSales / t.payments,
        processingFees: t.processingFees, softwareFees: t.softwareFees, otherFees: t.otherFees,
        allIn: allIn, rate: rate, allInRate: allIn / t.cardSales
      },
      year: {
        cardSales: t.cardSales * scale, payments: t.payments * scale,
        processingFees: t.processingFees * scale, softwareFees: t.softwareFees * scale, otherFees: t.otherFees * scale,
        allIn: allIn * scale
      },
      wholesale: {
        fromStatement: wholesale.fromStatement, pct: wholesale.pct,
        costYear: wholesale.cost * scale,
        providerKeepsYear: providerKeeps * scale,
        providerKeepsPct: 100 * providerKeeps / t.cardSales
      },
      ours: {
        processingYear: oursProcessing * scale, softwareYear: oursSoftware * scale, otherYear: oursOther * scale,
        allInYear: oursAllIn * scale,
        rate: oursProcessing / t.cardSales, allInRate: oursAllIn / t.cardSales,
        savingYear: saving * scale, savingPct: 100 * saving / allIn,
        processingSavingYear: (t.processingFees - oursProcessing) * scale,
        saves: saving > 0
      },
      // What this restaurant would bring us, before the payment partner takes its share.
      income: {
        markupYear: oursMarkup * scale, markupPct: 100 * oursMarkup / t.cardSales,
        softwareYear: oursSoftware * scale,
        totalYear: (oursMarkup + oursSoftware) * scale
      }
    };
  }

  return { check: check, num: num, DEFAULT_OFFER: DEFAULT_OFFER };
});
