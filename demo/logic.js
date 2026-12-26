// The rules of the demo, with no screen attached: what an order costs, where each item prints,
// what an all-you-can-eat table may order, and what a card payment costs the restaurant.
//
// Money is whole cents. Time is milliseconds, passed in as "now", so every rule can be tested.
// The state is plain data that can be saved and loaded as JSON.
//
//     node --test demo/logic.test.js
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.POS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MINUTE = 60000;

  // ---------- words for money and time ----------

  function money(cents) {
    var c = Math.abs(Math.round(cents));
    var dollars = String(Math.floor(c / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (cents < 0 ? '-' : '') + '$' + dollars + '.' + ('0' + (c % 100)).slice(-2);
  }

  // A share of an amount, in hundredths of a percent, rounded half up to a whole cent.
  function bp(cents, basisPoints) {
    return Math.floor((cents * basisPoints + 5000) / 10000);
  }

  function percent(basisPoints, digits) {
    return (basisPoints / 100).toFixed(digits === undefined ? 1 : digits) + '%';
  }

  function clock(ms) {
    var d = new Date(ms);
    var h = d.getHours();
    return (h % 12 || 12) + ':' + ('0' + d.getMinutes()).slice(-2) + (h < 12 ? ' AM' : ' PM');
  }

  function countdown(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }

  // "52 min" while there is plenty of time, then minutes and seconds for the last ten minutes.
  function timeLeft(ms) {
    if (ms <= 0) return '0:00';
    return ms >= 10 * MINUTE ? Math.ceil(ms / MINUTE) + ' min' : countdown(ms);
  }

  function minutesSince(from, now) {
    return Math.max(0, Math.floor((now - from) / MINUTE));
  }

  // ---------- looking things up ----------

  function byId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function itemOf(data, id) { return byId(data.items, id); }
  function categoryOf(data, item) { return byId(data.categories, item.cat); }
  function stationOf(data, item) { return categoryOf(data, item).station; }
  function orderOf(state, id) { return byId(state.orders, id); }
  function lineOf(order, id) { return byId(order.lines, id); }

  function orderAt(state, placeId) {
    for (var i = 0; i < state.orders.length; i++) {
      var o = state.orders[i];
      if (o.placeId === placeId && !o.closedAt) return o;
    }
    return null;
  }

  function placeName(data, order) {
    if (order.kind === 'takeout') return 'Takeout' + (order.takeout && order.takeout.name ? ' for ' + order.takeout.name : '');
    var place = byId(data.floor, order.placeId);
    return place ? place.name : 'Table';
  }

  function no(reason) { return { ok: false, reason: reason }; }

  // ---------- orders ----------

  function openOrder(state, data, o, now) {
    var place = o.placeId ? byId(data.floor, o.placeId) : null;
    var guests = Math.max(1, o.guests || 1);
    var order = {
      id: 'o' + (++state.seq.order),
      no: state.seq.order,
      placeId: o.placeId || null,
      kind: o.takeout ? 'takeout' : place && place.area === 'bar' ? 'bar' : 'table',
      service: o.service === 'ayce' ? 'ayce' : 'alacarte',
      guests: guests,
      children: o.service === 'ayce' ? Math.min(guests - 1, Math.max(0, o.children || 0)) : 0,
      tier: o.service === 'ayce' ? o.tier || data.allYouCanEat.tiers[0].id : null,
      takeout: o.takeout ? { name: String(o.takeout.name || '').slice(0, 24), pickupAt: o.takeout.pickupAt } : null,
      openedAt: now,
      extraMs: 0,
      lines: [],
      allergies: [],
      rounds: [],
      closedAt: null
    };
    state.orders.push(order);
    return order;
  }

  // An empty check that was opened by mistake can simply be taken away.
  function clearOrder(state, data, orderId) {
    var order = orderOf(state, orderId);
    if (!order) return no('No such check.');
    if (order.lines.length || order.service === 'ayce') return no('This check has charges on it. Take payment to close it.');
    state.orders.splice(state.orders.indexOf(order), 1);
    return { ok: true };
  }

  // Does this line count towards an all-you-can-eat round?
  function counted(data, order, line) {
    return order.service === 'ayce' && itemOf(data, line.itemId).ayce !== 'out';
  }

  // Where an all-you-can-eat table stands: its round, its limits and its clock.
  function allYouCanEat(data, order, now) {
    if (order.service !== 'ayce') return null;
    var rules = data.allYouCanEat;
    var inRound = 0;
    order.lines.forEach(function (l) { if (!l.sentAt && counted(data, order, l)) inRound += l.qty; });
    var last = order.rounds.length ? order.rounds[order.rounds.length - 1] : null;
    var endsAt = order.openedAt + rules.minutesAtTable * MINUTE + order.extraMs;
    return {
      tier: byId(rules.tiers, order.tier),
      adults: order.guests - order.children,
      children: order.children,
      round: order.rounds.length + 1,
      perRound: order.guests * rules.itemsPerGuestPerRound,
      inRound: inRound,
      waitMs: last === null ? 0 : Math.max(0, last + rules.minutesBetweenRounds * MINUTE - now),
      endsAt: endsAt,
      leftMs: endsAt - now,
      over: now >= endsAt,
      lastCall: now < endsAt && endsAt - now <= rules.lastCallMinutes * MINUTE
    };
  }

  function canAdd(state, data, order, item, now) {
    if (order.closedAt) return no('This check is closed.');
    if (state.soldOut[item.id]) return no(item.name + ' is sold out.');
    if (order.service === 'ayce' && item.ayce !== 'out') {
      var a = allYouCanEat(data, order, now);
      if (a.over) return no('Dining time is over. Add time to keep ordering.');
      if (a.inRound + 1 > a.perRound) return no('This round is full at ' + a.perRound + ' items. Send it, then start the next round.');
      if (item.ayce === 'cap') {
        var had = 0;
        order.lines.forEach(function (l) { if (l.itemId === item.id) had += l.qty; });
        var limit = item.cap * order.guests;
        if (had + 1 > limit) return no(item.name + ' is limited to ' + item.cap + ' a guest, so ' + limit + ' for this table.');
      }
    }
    return { ok: true };
  }

  function isPlain(line) {
    return !line.sentAt && !line.seat && !line.mods.length && !line.note;
  }

  function addItem(state, data, orderId, itemId, now) {
    var order = orderOf(state, orderId), item = itemOf(data, itemId);
    if (!order || !item) return no('No such item.');
    var ok = canAdd(state, data, order, item, now);
    if (!ok.ok) return ok;
    for (var i = 0; i < order.lines.length; i++) {
      if (order.lines[i].itemId === itemId && isPlain(order.lines[i])) {
        order.lines[i].qty += 1;
        return { ok: true, line: order.lines[i] };
      }
    }
    var line = { id: 'l' + (++state.seq.line), itemId: itemId, qty: 1, seat: 0, mods: [], note: '', sentAt: null, ticketNo: null, round: null };
    order.lines.push(line);
    return { ok: true, line: line };
  }

  // Change how many of a line there are. Zero takes the line off. Sent lines do not change.
  function setQty(state, data, orderId, lineId, qty, now) {
    var order = orderOf(state, orderId), line = order && lineOf(order, lineId);
    if (!line || line.sentAt) return no('That line has gone to the kitchen.');
    if (qty <= 0) {
      order.lines.splice(order.lines.indexOf(line), 1);
      return { ok: true };
    }
    while (line.qty < qty) {
      var ok = canAdd(state, data, order, itemOf(data, line.itemId), now);
      if (!ok.ok) return ok;
      line.qty += 1;
    }
    line.qty = qty;
    return { ok: true };
  }

  function updateLine(state, data, orderId, lineId, change) {
    var order = orderOf(state, orderId), line = order && lineOf(order, lineId);
    if (!line || line.sentAt) return no('That line has gone to the kitchen.');
    if ('seat' in change) line.seat = Math.min(order.guests, Math.max(0, Number(change.seat) || 0));
    if ('note' in change) line.note = String(change.note || '').slice(0, 60);
    if ('mods' in change) {
      var allowed = categoryOf(data, itemOf(data, line.itemId)).mods;
      line.mods = allowed.filter(function (m) { return change.mods.indexOf(m) !== -1; });
    }
    return { ok: true };
  }

  function addAllergy(state, data, orderId, allergenId, seat) {
    var order = orderOf(state, orderId);
    if (!order || !byId(data.allergens, allergenId)) return no('No such allergen.');
    seat = Math.min(order.guests, Math.max(0, Number(seat) || 0));
    var same = order.allergies.some(function (a) { return a.allergen === allergenId && a.seat === seat; });
    if (!same) order.allergies.push({ allergen: allergenId, seat: seat });
    return { ok: true };
  }

  function removeAllergy(state, orderId, index) {
    var order = orderOf(state, orderId);
    if (order) order.allergies.splice(index, 1);
    return { ok: true };
  }

  function addTime(state, data, orderId) {
    var order = orderOf(state, orderId);
    if (!order || order.service !== 'ayce') return no('Only an all-you-can-eat table has a clock.');
    order.extraMs += data.allYouCanEat.extraMinutes * MINUTE;
    return { ok: true };
  }

  function toggleSoldOut(state, itemId) {
    if (state.soldOut[itemId]) delete state.soldOut[itemId];
    else state.soldOut[itemId] = true;
    return !!state.soldOut[itemId];
  }

  // ---------- what a check costs ----------

  // The charge for one line. At an all-you-can-eat table an included dish is free, and paid extras still cost.
  function linePrice(data, order, line) {
    var item = itemOf(data, line.itemId);
    var each = counted(data, order, line) ? 0 : item.price;
    line.mods.forEach(function (m) { each += byId(data.mods, m).price; });
    return each * line.qty;
  }

  function coverCharge(data, order) {
    if (order.service !== 'ayce') return 0;
    var tier = byId(data.allYouCanEat.tiers, order.tier);
    return (order.guests - order.children) * tier.adult + order.children * tier.child;
  }

  function totals(data, state, order) {
    var items = 0, fresh = 0;
    order.lines.forEach(function (l) {
      items += linePrice(data, order, l);
      if (!l.sentAt) fresh += l.qty;
    });
    var covers = coverCharge(data, order);
    var subtotal = covers + items;
    var tax = bp(subtotal, data.restaurant.taxBp);
    var paid = 0;
    state.payments.forEach(function (p) { if (p.orderId === order.id) paid += p.amount; });
    return { covers: covers, items: items, subtotal: subtotal, tax: tax, total: subtotal + tax, paid: paid, due: subtotal + tax - paid, fresh: fresh };
  }

  // seated: nothing ordered. unsent: something has not gone to the kitchen. sent: all of it has.
  function status(order) {
    if (order.closedAt) return 'paid';
    if (!order.lines.length) return 'seated';
    return order.lines.some(function (l) { return !l.sentAt; }) ? 'unsent' : 'sent';
  }

  // ---------- sending to the kitchen ----------

  function canSend(data, order, now) {
    var fresh = order.lines.filter(function (l) { return !l.sentAt; });
    if (!fresh.length) return no('Nothing new to send.');
    if (fresh.some(function (l) { return counted(data, order, l); })) {
      var a = allYouCanEat(data, order, now);
      if (a.waitMs > 0) return no('The next round opens in ' + countdown(a.waitMs) + '.');
    }
    return { ok: true };
  }

  // Sends every new line. Each station that has something to make gets one ticket, with the same number.
  function send(state, data, orderId, now) {
    var order = orderOf(state, orderId);
    if (!order) return no('No such check.');
    var ok = canSend(data, order, now);
    if (!ok.ok) return ok;
    var fresh = order.lines.filter(function (l) { return !l.sentAt; });
    var round = null;
    if (fresh.some(function (l) { return counted(data, order, l); })) {
      order.rounds.push(now);
      round = order.rounds.length;
    }
    var number = ++state.seq.ticket;
    var made = { sushi: [], kitchen: [] }, helped = { sushi: [], kitchen: [] }, quiet = 0;
    fresh.forEach(function (l) {
      var item = itemOf(data, l.itemId), station = stationOf(data, item);
      l.sentAt = now;
      l.ticketNo = number;
      l.round = round;
      if (made[station]) made[station].push(l.id);
      else quiet += l.qty;
      if (item.alsoAt && helped[item.alsoAt.station]) helped[item.alsoAt.station].push(l.id);
    });
    var tickets = [];
    ['sushi', 'kitchen'].forEach(function (station) {
      if (!made[station].length && !helped[station].length) return;
      var ticket = { id: 't' + number + station, no: number, station: station, orderId: order.id, at: now, round: round, lineIds: made[station], helpIds: helped[station], doneAt: null };
      state.tickets.push(ticket);
      tickets.push(ticket);
    });
    return { ok: true, no: number, round: round, tickets: tickets, quiet: quiet };
  }

  function markDone(state, ticketId, now) {
    var ticket = byId(state.tickets, ticketId);
    if (ticket && !ticket.doneAt) ticket.doneAt = now;
    return { ok: !!ticket };
  }

  function fill(words, n) { return words.replace('{n}', n); }

  // A ticket as the words a printer would get. lang is "none", "ja" or "zh".
  function ticketView(state, data, ticket, lang) {
    var order = orderOf(state, ticket.orderId);
    var second = lang === 'ja' || lang === 'zh' ? lang : null;
    var station = data.stations[ticket.station];
    function line(id) { return lineOf(order, id); }

    var lines = ticket.lineIds.map(function (id) {
      var l = line(id), item = itemOf(data, l.itemId);
      return {
        qty: l.qty,
        name: item.name,
        alt: second ? item[second] : '',
        mods: l.mods.map(function (m) { var mod = byId(data.mods, m); return { name: mod.name, alt: second ? mod[second] : '' }; }),
        note: l.note,
        seat: l.seat,
        seatAlt: second && l.seat ? fill(data.words.seat[second], l.seat) : '',
        help: false
      };
    });
    ticket.helpIds.forEach(function (id) {
      var l = line(id), item = itemOf(data, l.itemId);
      lines.push({ qty: l.qty, name: item.alsoAt.name, alt: second ? item.alsoAt[second] : '', mods: [], note: '', seat: 0, seatAlt: '', help: true });
    });

    var otherId = ticket.station === 'sushi' ? 'kitchen' : 'sushi';
    var other = byId(state.tickets, 't' + ticket.no + otherId), otherCount = 0;
    if (other) other.lineIds.forEach(function (id) { otherCount += line(id).qty; });
    var otherWords = otherId === 'sushi' ? data.words.otherSushi : data.words.otherKitchen;
    var where = order.kind === 'table' ? 'this table' : order.kind === 'bar' ? 'this seat' : 'this order';

    return {
      id: ticket.id,
      station: ticket.station,
      title: station.ticket,
      titleAlt: second ? station[second] : '',
      number: '#' + ('000' + ticket.no).slice(-4),
      where: order.kind === 'takeout' ? 'TAKEOUT' : placeName(data, order),
      detail: order.kind === 'takeout'
        ? (order.takeout.name ? order.takeout.name + ', ' : '') + 'pickup ' + clock(order.takeout.pickupAt)
        : ticket.round ? 'All you can eat, round ' + ticket.round : order.guests + (order.guests === 1 ? ' guest' : ' guests'),
      time: clock(ticket.at),
      at: ticket.at,
      doneAt: ticket.doneAt,
      lines: lines,
      allergies: order.allergies.map(function (a) {
        var allergen = byId(data.allergens, a.allergen);
        return {
          text: 'ALLERGY: ' + allergen.name.toUpperCase() + (a.seat ? ' (seat ' + a.seat + ')' : ''),
          alt: second ? data.words.allergy[second] + '：' + allergen[second] + (a.seat ? '（' + fill(data.words.seat[second], a.seat) + '）' : '') : ''
        };
      }),
      other: otherCount ? data.stations[otherId].name + ' has ' + otherCount + (otherCount === 1 ? ' item' : ' items') + ' for ' + where : '',
      otherAlt: otherCount && second ? fill(otherWords[second], otherCount) : ''
    };
  }

  // ---------- taking payment ----------

  // Equal shares of a total. Any odd cents go on the first shares.
  function split(total, ways) {
    ways = Math.max(1, Math.floor(ways));
    var each = Math.floor(total / ways), extra = total - each * ways, shares = [];
    for (var i = 0; i < ways; i++) shares.push(each + (i < extra ? 1 : 0));
    return shares;
  }

  // The food and drink inside a payment, before tax. Tips are suggested on this.
  function beforeTax(data, state, order, amount) {
    var t = totals(data, state, order);
    return t.total ? Math.round(amount * t.subtotal / t.total) : 0;
  }

  function tipChoices(data, base) {
    return data.restaurant.tipPercents.map(function (p) { return { percent: p, amount: bp(base, p * 100) }; });
  }

  // What one card payment costs the restaurant, on the plan's terms.
  function cardCost(data, cents) {
    var f = data.restaurant.fees;
    var network = bp(cents, f.networkBp), ours = bp(cents, f.ourBp) + f.ourFixed;
    return { network: network, ours: ours, total: network + ours, share: cents ? (network + ours) / cents : 0 };
  }

  function canPay(data, state, order) {
    var t = totals(data, state, order);
    if (order.closedAt) return no('This check is already paid.');
    if (t.fresh) return no('Send or remove the ' + t.fresh + (t.fresh === 1 ? ' new item' : ' new items') + ' first.');
    if (t.due <= 0) return no('Nothing to pay yet.');
    return { ok: true };
  }

  // p is { method: "card" or "cash", amount, tip, tipOn: "reader" or "receipt" }.
  // With no internet a card payment is held on the reader and sent later.
  function pay(state, data, orderId, p, now) {
    var order = orderOf(state, orderId);
    if (!order) return no('No such check.');
    var ok = canPay(data, state, order);
    if (!ok.ok) return ok;
    var t = totals(data, state, order);
    var amount = Math.round(p.amount);
    if (!(amount > 0) || amount > t.due) return no('The payment must be between one cent and ' + money(t.due) + '.');
    var card = p.method === 'card', onReceipt = card && p.tipOn === 'receipt';
    var payment = {
      id: 'p' + (++state.seq.payment),
      orderId: order.id,
      check: order.no,
      place: placeName(data, order),
      method: card ? 'card' : 'cash',
      amount: amount,
      tip: onReceipt ? 0 : Math.max(0, Math.round(p.tip || 0)),
      tipOn: card ? (onReceipt ? 'receipt' : 'reader') : null,
      tipEntered: !onReceipt,
      status: card && !state.online ? 'held' : 'approved',
      at: now
    };
    state.payments.push(payment);
    if (t.due - amount === 0) order.closedAt = now;
    return { ok: true, payment: payment, closed: !!order.closedAt };
  }

  // The tip a guest wrote on the paper receipt, typed in afterwards.
  function enterTip(state, paymentId, cents) {
    var payment = byId(state.payments, paymentId);
    if (!payment) return no('No such payment.');
    if (!(cents >= 0)) return no('Enter the tip as an amount, such as 9.00.');
    payment.tip = Math.round(cents);
    payment.tipEntered = true;
    return { ok: true, payment: payment };
  }

  // Turning the internet back on sends every held payment.
  function setOnline(state, online) {
    state.online = !!online;
    var sent = 0, amount = 0;
    if (state.online) {
      state.payments.forEach(function (p) {
        if (p.status === 'held') { p.status = 'approved'; p.wasHeld = true; sent += 1; amount += p.amount + p.tip; }
      });
    }
    return { sent: sent, amount: amount };
  }

  // Reads "12", "12.5" or "$12.50" as cents. Returns null for anything else.
  function parseMoney(text) {
    var m = /^\s*\$?\s*(\d{1,5})(?:\.(\d{1,2}))?\s*$/.exec(String(text));
    if (!m) return null;
    return Number(m[1]) * 100 + (m[2] ? Number((m[2] + '0').slice(0, 2)) : 0);
  }

  // ---------- the day so far ----------

  function today(state, data) {
    var r = {
      checksPaid: 0, sales: 0, tax: 0,
      checksOpen: 0, openTotal: 0,
      lines: { sushi: 0, kitchen: 0, none: 0, covers: 0 },
      tips: 0, tipsToEnter: 0,
      card: { count: 0, amount: 0 }, cash: { count: 0, amount: 0 }, held: { count: 0, amount: 0 },
      cost: { network: 0, ours: 0, total: 0 },
      payments: [], pool: []
    };
    state.orders.forEach(function (o) {
      var t = totals(data, state, o);
      if (!o.closedAt) {
        r.checksOpen += 1;
        r.openTotal += t.due;
        return;
      }
      r.checksPaid += 1;
      r.sales += t.subtotal;
      r.tax += t.tax;
      r.lines.covers += t.covers;
      o.lines.forEach(function (l) { r.lines[stationOf(data, itemOf(data, l.itemId))] += linePrice(data, o, l); });
    });
    state.payments.forEach(function (p) {
      var charged = p.amount + p.tip;
      var cost = p.method === 'card' ? cardCost(data, charged) : { network: 0, ours: 0, total: 0, share: 0 };
      r.tips += p.tip;
      if (!p.tipEntered) r.tipsToEnter += 1;
      r[p.method].count += 1;
      r[p.method].amount += charged;
      if (p.status === 'held') { r.held.count += 1; r.held.amount += charged; }
      r.cost.network += cost.network;
      r.cost.ours += cost.ours;
      r.cost.total += cost.total;
      r.payments.push({ payment: p, charged: charged, cost: cost });
    });
    r.payments.sort(function (a, b) { return b.payment.at - a.payment.at; });
    r.cost.share = r.card.amount ? r.cost.total / r.card.amount : 0;
    // The example tip pool. Odd cents go to the first group.
    var given = 0;
    r.pool = data.restaurant.tipPool.map(function (g) {
      var amount = Math.floor(r.tips * g.share / 100);
      given += amount;
      return { who: g.who, share: g.share, amount: amount };
    });
    if (r.pool.length) r.pool[0].amount += r.tips - given;
    return r;
  }

  // ---------- the opening scene ----------

  function createState(data, now) {
    var state = {
      orders: [], tickets: [], payments: [], soldOut: {}, online: true,
      seq: { order: 2040, line: 0, ticket: 100, payment: 0 },
      problems: []
    };
    function at(minutes) { return now + minutes * MINUTE; }
    function add(order, items, when) {
      items.forEach(function (pair) {
        for (var i = 0; i < pair[1]; i++) {
          var r = addItem(state, data, order.id, pair[0], when);
          if (!r.ok) state.problems.push(pair[0] + ': ' + r.reason);
        }
      });
    }
    // Every step of every check is collected first and then played oldest first,
    // so that check numbers and ticket numbers rise with the clock.
    var steps = [];
    function step(minutes, run) { steps.push({ at: minutes, i: steps.length, run: run }); }
    function scene(s, paid) {
      var order = null;
      step(s.at, function () {
        order = openOrder(state, data, {
          placeId: s.place, guests: s.guests, children: s.children, service: s.service, tier: s.tier,
          takeout: s.takeout ? { name: s.takeout.name, pickupAt: at(s.takeout.pickup) } : null
        }, at(s.at));
        (s.allergies || []).forEach(function (a) { addAllergy(state, data, order.id, a.allergen, a.seat); });
      });
      (s.sends || []).forEach(function (batch) {
        step(batch.at, function () {
          add(order, batch.items, at(batch.at));
          var r = send(state, data, order.id, at(batch.at));
          if (!r.ok) state.problems.push('send: ' + r.reason);
          else if (paid || batch.done) r.tickets.forEach(function (t) { markDone(state, t.id, at(batch.at + 8)); });
        });
      });
      if (s.unsent) step(s.at + 1, function () { add(order, s.unsent, at(s.at + 1)); });
      if (paid) {
        step(s.paidAt, function () {
          var t = totals(data, state, order);
          var tip = s.pay.tipPercent ? bp(t.subtotal, s.pay.tipPercent * 100) : 0;
          var r = pay(state, data, order.id, { method: s.pay.method, amount: t.due, tip: tip, tipOn: s.pay.tipOn }, at(s.paidAt));
          if (!r.ok) state.problems.push('pay: ' + r.reason);
          else if (s.pay.tipOn === 'receipt' && s.pay.tipPercent) enterTip(state, r.payment.id, tip);
        });
      }
    }
    (data.opening.paid || []).forEach(function (s) { scene(s, true); });
    (data.opening.open || []).forEach(function (s) { scene(s, false); });
    steps.sort(function (a, b) { return a.at - b.at || a.i - b.i; });
    steps.forEach(function (e) { e.run(); });
    return state;
  }

  return {
    MINUTE: MINUTE,
    money: money, bp: bp, percent: percent, clock: clock, countdown: countdown, timeLeft: timeLeft, minutesSince: minutesSince,
    byId: byId, itemOf: itemOf, categoryOf: categoryOf, stationOf: stationOf, orderOf: orderOf, lineOf: lineOf, orderAt: orderAt, placeName: placeName,
    openOrder: openOrder, clearOrder: clearOrder, addItem: addItem, setQty: setQty, updateLine: updateLine, canAdd: canAdd,
    addAllergy: addAllergy, removeAllergy: removeAllergy, addTime: addTime, toggleSoldOut: toggleSoldOut,
    counted: counted, allYouCanEat: allYouCanEat, linePrice: linePrice, coverCharge: coverCharge, totals: totals, status: status,
    canSend: canSend, send: send, markDone: markDone, ticketView: ticketView,
    split: split, beforeTax: beforeTax, tipChoices: tipChoices, cardCost: cardCost, canPay: canPay, pay: pay, enterTip: enterTip,
    setOnline: setOnline, parseMoney: parseMoney, today: today, createState: createState
  };
});
