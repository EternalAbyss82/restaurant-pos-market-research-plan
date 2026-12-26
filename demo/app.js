// The screens of the demo. The rules live in logic.js and the made-up restaurant in data.js.
//
// One object, "state", holds everything the demo remembers. Each tap changes it through
// logic.js and then draws the screen again. Nothing is sent anywhere.
(function () {
  'use strict';

  const D = window.DEMO_DATA, P = window.POS;
  const R = D.restaurant, RULES = D.allYouCanEat, MIN = P.MINUTE, money = P.money;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const count = (n, one, many) => n + ' ' + (n === 1 ? one : many);
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const pad = n => ('000' + n).slice(-4);

  const ICONS = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    send: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    dot: '<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/>',
    ring: '<circle cx="12" cy="12" r="7"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17.2v.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
    cash: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><circle cx="12" cy="12" r="2.5"/>',
    wifi: '<path d="M5 12.5a10 10 0 0114 0M8 15.5a6 6 0 018 0"/><circle cx="12" cy="18.5" r="1" fill="currentColor" stroke="none"/>',
    offline: '<path d="M5 12.5a10 10 0 0114 0M8 15.5a6 6 0 018 0M4 4l16 17"/><circle cx="12" cy="18.5" r="1" fill="currentColor" stroke="none"/>',
    tap: '<path d="M8.5 8.5a5 5 0 010 7M12 6a8.5 8.5 0 010 12M15.5 3.5a12 12 0 010 17"/>',
    bag: '<path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 016 0v2"/>'
  };
  const icon = name => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>';
  const pill = (kind, ico, text) => `<span class="pill pill-${kind}">${icon(ico)}${esc(text)}</span>`;

  let state;                // everything the demo remembers, as plain data
  let toastTimer = null;
  let lastPhase = '';
  let sheetShown = false;   // is the box over the screen open?
  let returnTo = '';        // the id of the button that opened it, to give the focus back

  function fresh() {
    const real = Date.now(), start = new Date(real);
    start.setHours(R.clock.hour, R.clock.minute, 0, 0);
    return {
      v: 1,
      offset: start.getTime() - real,       // the demo clock, as a distance from the real one
      pos: P.createState(D, start.getTime()),
      view: 'tables', orderId: null, pane: 'menu', cat: D.categories[0].id,
      lang: 'ja', show: 'open', marking: false, tips: true, modal: null
    };
  }

  const now = () => Date.now() + state.offset;
  const order = () => (state.orderId ? P.orderOf(state.pos, state.orderId) : null);
  const langTag = () => { const l = P.byId(D.languages, state.lang); return l && l.tag ? l.tag : ''; };
  const second = (thing, cls) => (langTag() && thing[state.lang] ? `<span class="${cls}" lang="${langTag()}">${esc(thing[state.lang])}</span>` : '');
  const seatChoices = o => (o.kind === 'table' && o.guests > 1
    ? [[0, 'Whole table']].concat(Array.from({ length: o.guests }, (_, i) => [i + 1, 'Seat ' + (i + 1)]))
    : null);

  // A row of buttons where one is chosen.
  function seg(act, label, options, value, showLabel) {
    return `<div class="seg" role="group" aria-label="${esc(label)}">${showLabel ? `<span class="seg-label">${esc(label)}</span>` : ''}` +
      options.map(o => `<button type="button" id="${act}-${o[0]}" data-act="${act}" data-value="${o[0]}" aria-pressed="${String(o[0]) === String(value)}">${esc(o[1])}${o[2] ? `<small>${esc(o[2])}</small>` : ''}</button>`).join('') +
      '</div>';
  }

  function stepper(act, value, noun) {
    return `<div class="stepper">
      <button type="button" data-act="${act}" data-value="-1" id="${act}-less" aria-label="One ${noun} fewer">${icon('minus')}</button>
      <output id="${act}-value">${value}</output>
      <button type="button" data-act="${act}" data-value="1" id="${act}-more" aria-label="One ${noun} more">${icon('plus')}</button>
    </div>`;
  }

  // ---------- the tables screen ----------

  function tryCard() {
    const things = [['order', 'Take an order at table 7'], ['pay', 'Pay table 2'], ['ayce', 'All-you-can-eat table'], ['tickets', 'Kitchen tickets'], ['net', 'Turn the internet off']];
    return `<section class="try" aria-labelledby="try-h">
      <h2 id="try-h">New here? Try these</h2>
      <ol>${things.map(t => `<li><button class="btn" type="button" data-act="try" data-value="${t[0]}" id="try-${t[0]}">${t[1]}</button></li>`).join('')}</ol>
      <button class="x" type="button" data-act="hide-try" id="hide-try" aria-label="Hide these tips">${icon('close')}</button>
    </section>`;
  }

  function area(title, note, tiles) {
    return `<section class="area"><div class="area-head"><h2>${title}</h2>${note ? `<p>${note}</p>` : ''}</div><div class="tiles">${tiles}</div></section>`;
  }

  function clockChip(a) {
    const kind = a.over ? ' chip-crit' : a.lastCall ? ' chip-warn' : '';
    const left = a.over ? 'time is up' : `<span data-left="${a.endsAt}">${P.timeLeft(a.leftMs)}</span> left${a.lastCall ? ', last call' : ''}`;
    return `<span class="chip${kind}">${icon('clock')}<span>Round ${a.round}, ${left}</span></span>`;
  }

  function statePill(o) {
    const s = P.status(o);
    if (s === 'unsent') return pill('unsent', 'send', 'Not sent');
    if (s === 'seated') return pill('seated', 'dot', 'Seated');
    return pill('sent', 'check', 'Sent');
  }

  function tile(place, t) {
    const o = P.orderAt(state.pos, place.id);
    const word = place.area === 'bar' ? 'Sushi bar seat ' : 'Table ';
    const label = `<span class="tile-no"><span class="vh">${word}</span>${esc(place.short.replace('S', ''))}</span>`;
    if (!o) {
      return `<button class="tile tile-free" type="button" id="place-${place.id}" data-act="seat" data-place="${place.id}">
        <span class="tile-top">${label}${pill('free', 'ring', 'Free')}</span>
        <span class="tile-sub">${place.area === 'bar' ? 'Open a tab' : 'Seats ' + place.seats}</span>
      </button>`;
    }
    return busyTile(o, label, t);
  }

  function busyTile(o, label, t) {
    const tot = P.totals(D, state.pos, o), a = P.allYouCanEat(D, o, t);
    let sub;
    if (o.kind === 'takeout') sub = `${esc(o.takeout.name || 'Walk-in')}, pickup ${P.clock(o.takeout.pickupAt)}`;
    else sub = `${count(o.guests, 'guest', 'guests')}, ${a ? 'all you can eat' : `<span data-since="${o.openedAt}">${P.minutesSince(o.openedAt, t)} min</span>`}`;
    return `<button class="tile tile-${P.status(o)}" type="button" id="open-${o.id}" data-act="open-order" data-order="${o.id}">
      <span class="tile-top">${label}${statePill(o)}</span>
      <span class="tile-sub">${sub}</span>
      ${a ? clockChip(a) : ''}
      <span class="tile-foot">${tot.due || o.lines.length ? `<span class="tile-due">${money(tot.due)}</span>` : '<span class="tile-none">Nothing ordered yet</span>'}${tot.fresh ? `<span>${tot.fresh} new</span>` : ''}</span>
    </button>`;
  }

  function viewTables() {
    const t = now();
    const bar = D.floor.filter(p => p.area === 'bar'), room = D.floor.filter(p => p.area === 'room');
    const out = state.pos.orders.filter(o => o.kind === 'takeout' && !o.closedAt);
    const bag = `<span class="tile-no">${icon('bag')}<span class="vh">Takeout</span></span>`;
    return '<h1 class="vh">Tables</h1>' + (state.tips ? tryCard() : '') +
      area('Sushi bar', 'A tab for each seat', bar.map(p => tile(p, t)).join('')) +
      area('Dining room', '', room.map(p => tile(p, t)).join('')) +
      area('Takeout', '', out.map(o => busyTile(o, bag, t)).join('') +
        `<button class="tile tile-new" type="button" data-act="new-takeout" id="new-takeout">${icon('plus')}<span>New takeout order</span></button>`);
  }

  // ---------- one order ----------

  function ayceStrip(o, a, t) {
    const full = a.inRound >= a.perRound;
    const next = a.waitMs > 0
      ? `<span>In <span data-left="${t + a.waitMs}" data-fmt="countdown">${P.countdown(a.waitMs)}</span></span>`
      : '<span>Now</span>';
    const left = a.over
      ? '<span class="is-crit">Time is up</span>'
      : `<span class="${a.lastCall ? 'is-warn' : ''}" data-left="${a.endsAt}">${P.timeLeft(a.leftMs)}</span>${a.lastCall ? pill('warn', 'clock', 'Last call') : ''}`;
    return `<dl class="ayce">
      <div><dt>Round ${a.round}</dt><dd><span>${a.inRound} of ${a.perRound} dishes</span><span class="meter${full ? ' meter-full' : ''}" aria-hidden="true"><span style="width:${Math.min(100, Math.round(a.inRound / a.perRound * 100))}%"></span></span></dd></div>
      <div><dt>Kitchen takes it</dt><dd>${next}</dd></div>
      <div class="ayce-end"><dt>Time left at the table</dt><dd>${left}<button class="btn" type="button" data-act="add-time" id="add-time">Add ${RULES.extraMinutes} min</button></dd></div>
    </dl>`;
  }

  function dish(item, o) {
    const out = !!state.pos.soldOut[item.id];
    const included = o.service === 'ayce' && item.ayce !== 'out';
    const price = included ? (item.ayce === 'cap' ? 'Limit ' + item.cap + ' a guest' : 'Included') : money(item.price);
    let fresh = 0;
    o.lines.forEach(l => { if (l.itemId === item.id && !l.sentAt) fresh += l.qty; });
    return `<button class="dish${out ? ' dish-out' : ''}${included ? ' dish-in' : ''}" type="button" id="dish-${item.id}" data-act="${state.marking ? 'sold-out' : 'add'}" data-item="${item.id}">
      <span class="dish-name">${esc(item.name)}</span>
      ${second(item, 'dish-alt')}
      <span class="dish-foot"><span>${out ? '<span class="sold">Sold out</span>' : esc(item.unit)}</span><span class="dish-price">${price}</span></span>
      ${fresh ? `<span class="dish-count"><span class="vh">On the check, not sent: </span>${fresh}</span>` : ''}
    </button>`;
  }

  function lineNotes(o, l) {
    const item = P.itemOf(D, l.itemId), parts = [];
    l.mods.forEach(m => parts.push(P.byId(D.mods, m).name));
    if (l.note) parts.push(l.note);
    if (l.seat) parts.push('seat ' + l.seat);
    return { item: item, text: parts.join(', '), station: D.stations[P.stationOf(D, item)].name };
  }

  function linePrice(o, l) {
    const cents = P.linePrice(D, o, l);
    return !cents && P.counted(D, o, l) ? '<span class="line-price line-in">Included</span>' : `<span class="line-price">${money(cents)}</span>`;
  }

  function freshLine(o, l) {
    const n = lineNotes(o, l), name = esc(n.item.name);
    return `<div class="line">
      <div class="stepper">
        <button type="button" data-act="less" data-line="${l.id}" id="less-${l.id}" aria-label="One fewer ${name}">${icon('minus')}</button>
        <output>${l.qty}</output>
        <button type="button" data-act="more" data-line="${l.id}" id="more-${l.id}" aria-label="One more ${name}">${icon('plus')}</button>
      </div>
      <button class="line-name" type="button" data-act="line" data-line="${l.id}" id="line-${l.id}"><b>${name}</b>${n.text ? `<small>${esc(n.text)}</small>` : ''}<small>${esc(n.station)} · <u>Change</u></small></button>
      ${linePrice(o, l)}
    </div>`;
  }

  function sentLine(o, l) {
    const n = lineNotes(o, l);
    return `<div class="line line-sent"><span class="line-qty">${l.qty}</span><span class="line-name"><b>${esc(n.item.name)}</b>${n.text ? `<small>${esc(n.text)}</small>` : ''}</span>${linePrice(o, l)}</div>`;
  }

  function check(o, a, t) {
    const tot = P.totals(D, state.pos, o);
    const fresh = o.lines.filter(l => !l.sentAt), groups = [];
    o.lines.forEach(l => {
      if (!l.sentAt) return;
      let g = groups.filter(x => x.no === l.ticketNo)[0];
      if (!g) groups.push(g = { no: l.ticketNo, at: l.sentAt, round: l.round, lines: [] });
      g.lines.push(l);
    });
    const flags = o.allergies.map((x, i) => {
      const name = P.byId(D.allergens, x.allergen).name;
      return `<span class="flag">${icon('alert')}${esc(name)}${x.seat ? ', seat ' + x.seat : ''}<button class="x" type="button" data-act="del-allergy" data-index="${i}" id="del-allergy-${i}" aria-label="Remove the ${esc(name.toLowerCase())} allergy">${icon('close')}</button></span>`;
    }).join('');
    const canSend = P.canSend(D, o, t), canPay = P.canPay(D, state.pos, o);
    let wait = '';
    if (fresh.length && !canSend.ok) {
      wait = a && a.waitMs > 0
        ? `<p class="hint">The kitchen takes the next round in <span data-left="${t + a.waitMs}" data-fmt="countdown">${P.countdown(a.waitMs)}</span>.</p>`
        : `<p class="hint">${esc(canSend.reason)}</p>`;
    }
    return `<div class="check-head">
        <h2>Check ${o.no}</h2>
        <div class="flags">${flags}<button class="btn" type="button" data-act="allergy" id="allergy">${icon('alert')}Add allergy</button></div>
      </div>
      <div class="check-body">
        ${o.lines.length ? '' : '<p class="empty">Nothing ordered yet. Tap a dish to add it.</p>'}
        ${fresh.length ? `<h3 class="group group-new">Not sent yet</h3>${fresh.map(l => freshLine(o, l)).join('')}` : ''}
        ${groups.map(g => `<h3 class="group"><span>Sent ${P.clock(g.at)}${g.round ? ', round ' + g.round : ''}</span><span>#${pad(g.no)}</span></h3>${g.lines.map(l => sentLine(o, l)).join('')}`).join('')}
      </div>
      <dl class="sums totals">
        ${tot.covers ? `<div><dt>All you can eat, ${count(o.guests, 'guest', 'guests')}</dt><dd>${money(tot.covers)}</dd></div><div><dt>Extras</dt><dd>${money(tot.items)}</dd></div>` : ''}
        <div><dt>Subtotal</dt><dd>${money(tot.subtotal)}</dd></div>
        <div><dt>Tax ${P.percent(R.taxBp)}</dt><dd>${money(tot.tax)}</dd></div>
        ${tot.paid ? `<div><dt>Paid so far</dt><dd>-${money(tot.paid)}</dd></div>` : ''}
        <div class="strong"><dt>To pay</dt><dd>${money(tot.due)}</dd></div>
      </dl>
      <div class="check-actions">
        ${fresh.length ? `<button class="btn btn-primary btn-big" type="button" data-act="send" id="send" aria-disabled="${!canSend.ok}">${icon('send')}Send ${count(tot.fresh, 'item', 'items')}</button>` : ''}
        <button class="btn ${fresh.length ? '' : 'btn-primary wide '}btn-big" type="button" data-act="pay" id="pay" aria-disabled="${!canPay.ok}">Pay ${money(tot.due)}</button>
        ${wait}
      </div>`;
  }

  function viewOrder() {
    const o = order(), t = now();
    const a = P.allYouCanEat(D, o, t), tot = P.totals(D, state.pos, o);
    let facts = count(o.guests, 'guest', 'guests') + ', à la carte';
    if (o.kind === 'takeout') facts = 'Pickup ' + P.clock(o.takeout.pickupAt);
    if (a) facts = count(a.adults, 'adult', 'adults') + (a.children ? ' and ' + count(a.children, 'child', 'children') : '') + ', all you can eat, ' + a.tier.name.toLowerCase();
    const cats = D.categories.map(c => `<button type="button" data-act="cat" data-value="${c.id}" id="cat-${c.id}" aria-pressed="${c.id === state.cat}">${esc(c.name)}</button>`).join('');
    const dishes = D.items.filter(i => i.cat === state.cat).map(i => dish(i, o)).join('');
    const checkCount = o.lines.reduce((n, l) => n + l.qty, 0);
    const canClear = !o.lines.length && o.service !== 'ayce';
    return `<div class="order-head">
        <button class="btn" type="button" data-act="back" id="back">${icon('back')}Tables</button>
        <div class="order-title"><h1>${esc(P.placeName(D, o))}</h1><p>${facts}</p></div>
        <div class="order-tools">
          <button class="btn" type="button" data-act="marking" id="marking" aria-pressed="${state.marking}">Mark sold out</button>
          ${canClear ? '<button class="btn" type="button" data-act="clear" id="clear">Clear this check</button>' : ''}
        </div>
      </div>
      ${a ? ayceStrip(o, a, t) : ''}
      <div class="panes" role="group" aria-label="Show">
        <button class="btn" type="button" data-act="pane" data-value="menu" id="pane-menu" aria-pressed="${state.pane === 'menu'}">Menu</button>
        <button class="btn" type="button" data-act="pane" data-value="check" id="pane-check" aria-pressed="${state.pane === 'check'}">Check (${checkCount})</button>
      </div>
      <div class="order" data-pane="${state.pane}">
        <section class="menu-col" aria-label="Menu">
          <div class="cats" role="group" aria-label="Part of the menu">${cats}</div>
          ${state.marking ? '<p class="marking"><strong>Marking sold out.</strong> Tap a dish to take it off the menu, or to bring it back. Then press Mark sold out again.</p>' : ''}
          <div class="menu">${dishes}</div>
        </section>
        <aside class="check" aria-label="Check">${check(o, a, t)}</aside>
      </div>
      ${state.pane === 'menu' ? `<div class="order-foot"><p>${tot.fresh ? tot.fresh + ' new, ' : ''}${money(tot.due)} to pay</p><button class="btn btn-primary" type="button" data-act="pane" data-value="check" id="foot-check">See the check</button></div>` : ''}`;
  }

  // ---------- paper ----------

  function paper(v) {
    const tag = langTag();
    const alt = text => (text && tag ? `<span class="paper-alt" lang="${tag}">${esc(text)}</span>` : '');
    const inline = text => (text && tag ? ` <span lang="${tag}">${esc(text)}</span>` : '');
    const lines = v.lines.map(l => `<li${l.help ? ' class="paper-help"' : ''}>
        <span class="paper-qty">${l.qty}</span>
        <span>
          <span class="paper-name">${esc(l.name)}</span>${alt(l.alt)}
          ${l.mods.map(m => `<span class="paper-mod">- ${esc(m.name)}${inline(m.alt)}</span>`).join('')}
          ${l.note ? `<span class="paper-mod">- ${esc(l.note)}</span>` : ''}
          ${l.seat ? `<span class="paper-mod">- Seat ${l.seat}${inline(l.seatAlt)}</span>` : ''}
        </span>
      </li>`).join('');
    return `<article class="paper" aria-label="${esc(v.title)} ticket ${esc(v.number)}, ${esc(v.where)}">
      <p class="paper-title">${esc(v.title)}${alt(v.titleAlt)}</p>
      <p class="paper-no">${esc(v.number)}</p>
      <p class="paper-where">${esc(v.where)}</p>
      <p>${esc(v.detail)}</p>
      <p>${esc(v.time)}</p>
      <hr class="paper-rule">
      <ul class="paper-lines">${lines}</ul>
      ${v.allergies.map(x => `<p class="paper-allergy">${esc(x.text)}${alt(x.alt)}</p>`).join('')}
      ${v.other ? `<hr class="paper-rule"><p class="paper-other">${esc(v.other)}${alt(v.otherAlt)}</p>` : ''}
    </article>`;
  }

  function receipt(o, p) {
    const base = P.beforeTax(D, state.pos, o, p.amount);
    return `<article class="paper" aria-label="Card receipt">
      <p class="paper-title">${esc(R.name)}</p>
      <p>${esc(p.place)}, check ${p.check}</p>
      <p>${P.clock(p.at)}</p>
      <hr class="paper-rule">
      <dl class="paper-sums">
        <div><dt>Food and drink</dt><dd>${money(base)}</dd></div>
        <div><dt>Tax</dt><dd>${money(p.amount - base)}</dd></div>
        <div class="strong"><dt>Card</dt><dd>${money(p.amount)}</dd></div>
      </dl>
      <p>${esc(R.card.brand)} ending ${esc(R.card.last4)}, a sample card</p>
      <dl class="paper-sums paper-blank">
        <div><dt>Tip</dt><dd>${p.tipEntered ? money(p.tip) : ''}</dd></div>
        <div><dt>Total</dt><dd>${p.tipEntered ? money(p.amount + p.tip) : ''}</dd></div>
      </dl>
      <p class="paper-sign">Signature</p>
      <hr class="paper-rule">
      <p class="paper-other">${P.tipChoices(D, base).map(c => c.percent + '% is ' + money(c.amount)).join(', ')}</p>
    </article>`;
  }

  // ---------- the tickets screen ----------

  function slip(k, t) {
    const mins = P.minutesSince(k.at, k.doneAt || t), late = !k.doneAt && mins >= 12;
    const bar = k.doneAt
      ? pill('sent', 'check', 'Made in ' + mins + ' min')
      : `<span class="pill pill-${late ? 'warn' : 'seated'}">${icon('clock')}<span data-since="${k.at}">${mins} min</span></span>
         <button class="btn" type="button" data-act="done" data-ticket="${k.id}" id="done-${k.id}">${icon('check')}Mark made</button>`;
    return `<div class="slip">${paper(P.ticketView(state.pos, D, k, state.lang))}<div class="slip-bar">${bar}</div></div>`;
  }

  function viewTickets() {
    const t = now(), open = state.show === 'open';
    let list = state.pos.tickets.filter(k => (open ? !k.doneAt : k.doneAt));
    list.sort((a, b) => (open ? a.at - b.at : b.doneAt - a.doneAt));
    const column = id => {
      const mine = list.filter(k => k.station === id).slice(0, 12);
      return `<section class="rail-col" aria-labelledby="rail-${id}">
        <h2 id="rail-${id}">${esc(D.stations[id].name)} <span class="badge">${mine.length}</span></h2>
        <div class="rail-list">${mine.map(k => slip(k, t)).join('') || `<p class="empty">${open ? 'Nothing waiting.' : 'Nothing made yet.'}</p>`}</div>
      </section>`;
    };
    return `<h1 class="vh">Kitchen tickets</h1>
      <div class="rail-tools">
        ${seg('lang', 'Second language', D.languages.map(l => [l.id, l.name]), state.lang, true)}
        ${seg('show', 'Show', [['open', 'Waiting'], ['done', 'Made']], state.show, true)}
      </div>
      <p class="lede">What each line would print. ${open ? 'The oldest ticket comes first.' : 'The newest comes first.'}</p>
      <div class="rail">${column('sushi')}${column('kitchen')}</div>`;
  }

  // ---------- the today screen ----------

  function viewToday() {
    const d = P.today(state.pos, D), f = R.fees;
    const share = v => (d.sales ? Math.round(v / d.sales * 100) : 0) + '%';
    const rows = d.payments.map(x => {
      const p = x.payment;
      let last;
      if (!p.tipEntered) last = `<button class="btn" type="button" data-act="enter-tip" data-payment="${p.id}" id="enter-${p.id}">Type in the tip</button>`;
      else if (p.status === 'held') last = pill('warn', 'clock', 'Held');
      else last = pill('sent', 'check', p.method === 'card' ? 'Approved' : 'Taken');
      return `<tr role="row">
        <td role="cell" class="c-time">${P.clock(p.at)}</td>
        <td role="cell" class="c-check">${esc(p.place)}</td>
        <td role="cell" class="c-by">${p.method === 'card' ? 'Card' : 'Cash'}</td>
        <td role="cell" class="n c-amount">${money(p.amount)}</td>
        <td role="cell" class="n c-tip">${p.tipEntered && p.method === 'card' ? money(p.tip) : ''}</td>
        <td role="cell" class="n c-cost">${p.method === 'card' ? money(x.cost.total) : ''}</td>
        <td role="cell" class="c-status">${last}</td>
      </tr>`;
    }).join('');
    const lines = [['Sushi bar', d.lines.sushi], ['Hot kitchen', d.lines.kitchen], ['Drinks', d.lines.none], ['All-you-can-eat guests', d.lines.covers]];
    return `<h1 class="vh">Today so far</h1>
      <dl class="stats">
        <div class="stat"><dt>Sales before tax</dt><dd>${money(d.sales)}</dd><p>${count(d.checksPaid, 'paid check', 'paid checks')}, and ${money(d.tax)} of tax</p></div>
        <div class="stat"><dt>Still to pay</dt><dd>${money(d.openTotal)}</dd><p>${count(d.checksOpen, 'open check', 'open checks')}</p></div>
        <div class="stat"><dt>Tips</dt><dd>${money(d.tips)}</dd><p class="${d.tipsToEnter ? 'is-warn' : ''}">${d.tipsToEnter ? count(d.tipsToEnter, 'tip', 'tips') + ' still to type in' : 'Every tip is typed in'}</p></div>
        <div class="stat"><dt>Cost of taking cards</dt><dd>${money(d.cost.total)}</dd><p>${(d.cost.share * 100).toFixed(2)}% of ${money(d.card.amount)} paid by card</p></div>
      </dl>
      <div class="panels">
        <section class="panel" aria-labelledby="payments-h">
          <h2 id="payments-h">Payments</h2>
          <div class="scroll"><table class="pay-table" role="table" aria-labelledby="payments-h">
            <thead role="rowgroup"><tr role="row">${['Time', 'Check', 'Paid by'].map(h => `<th role="columnheader" scope="col">${h}</th>`).join('')}${['Amount', 'Tip', 'Card cost'].map(h => `<th role="columnheader" scope="col" class="n">${h}</th>`).join('')}<th role="columnheader" scope="col">Status</th></tr></thead>
            <tbody role="rowgroup">${rows}</tbody>
          </table></div>
          ${d.held.count ? `<p class="hint">${count(d.held.count, 'card payment is', 'card payments are')} held on the reader until the internet is back: ${money(d.held.amount)}.</p>` : ''}
        </section>
        <div class="stack">
          <section class="panel" aria-labelledby="lines-h">
            <h2 id="lines-h">Sales by line</h2>
            <dl class="rows">${lines.map(l => `<div><dt>${l[0]}</dt><dd>${money(l[1])}<small>${share(l[1])}</small></dd></div>`).join('')}</dl>
          </section>
          <section class="panel" aria-labelledby="cost-h">
            <h2 id="cost-h">Cost of taking cards</h2>
            <dl class="rows">
              <div><dt>Banks and card networks, about ${P.percent(f.networkBp, 2)}</dt><dd>${money(d.cost.network)}</dd></div>
              <div><dt>Our fee, ${P.percent(f.ourBp, 2)} and ${f.ourFixed}¢ a payment</dt><dd>${money(d.cost.ours)}</dd></div>
              <div class="strong"><dt>Total</dt><dd>${money(d.cost.total)}</dd></div>
            </dl>
            <p class="hint">Planned pricing. The banks' part is an estimate, and the real figure depends on each card.</p>
          </section>
          <section class="panel" aria-labelledby="pool-h">
            <h2 id="pool-h">Tip pool</h2>
            <dl class="rows">${d.pool.map(g => `<div><dt>${esc(g.who)}, ${g.share}%</dt><dd>${money(g.amount)}</dd></div>`).join('')}</dl>
            <p class="hint">An example split. Each restaurant writes its own.</p>
          </section>
        </div>
      </div>`;
  }

  // ---------- sheets: the boxes that open over a screen ----------

  function resultBlock(p) {
    if (p.method === 'cash') return `<div class="result result-ok">${icon('check')}<div><h3>Paid in cash: ${money(p.amount)}</h3><p>Cash costs nothing to take.</p></div></div>`;
    if (p.status === 'held') {
      return `<div class="result result-held">${icon('clock')}<div><h3>Held on the reader: ${money(p.amount + p.tip)}</h3>
        <p>There is no internet, so the reader keeps this payment and sends it when the internet is back. The bank can still decline it then.</p></div></div>`;
    }
    return `<div class="result result-ok">${icon('check')}<div><h3>Approved: ${money(p.amount + p.tip)}</h3>
      <p>${esc(R.card.brand)} ending ${esc(R.card.last4)}, a sample card.${p.tip ? ' That includes a tip of ' + money(p.tip) + '.' : ''}</p></div></div>`;
  }

  function costBox(p) {
    const charged = p.amount + p.tip, c = P.cardCost(D, charged), f = R.fees;
    return `<section class="cost" aria-labelledby="cost-box-h">
      <h3 id="cost-box-h">What this payment costs the restaurant</h3>
      <dl class="sums">
        <div><dt>Banks and card networks, about ${P.percent(f.networkBp, 2)}</dt><dd>${money(c.network)}</dd></div>
        <div><dt>Our fee, ${P.percent(f.ourBp, 2)} and ${f.ourFixed}¢</dt><dd>${money(c.ours)}</dd></div>
        <div class="strong"><dt>Total, ${(c.share * 100).toFixed(2)}% of ${money(charged)}</dt><dd>${money(c.total)}</dd></div>
      </dl>
      <p class="hint">Planned pricing, shown after every payment. The banks' part is an estimate, and the real figure depends on the card.${p.tipEntered ? '' : ' The tip adds a little once it is typed in.'}</p>
    </section>`;
  }

  function tipEntry(m, o, p) {
    const base = P.beforeTax(D, state.pos, o, p.amount);
    return `<div class="two">
      ${receipt(o, p)}
      <div class="field">
        <label for="tip-amount">Tip the guest wrote on the receipt</label>
        <div class="inline"><span class="money">$</span><input type="text" inputmode="decimal" id="tip-amount" data-field="draft" value="${esc(m.draft)}" placeholder="0.00" autocomplete="off"><button class="btn btn-primary" type="button" data-act="tip-save" id="tip-save">Save the tip</button></div>
        <div class="seg" role="group" aria-label="Fill in a common tip">${P.tipChoices(D, base).map(c => `<button type="button" data-act="tip-fill" data-value="${(c.amount / 100).toFixed(2)}" id="fill-${c.percent}">${c.percent}%<small>${money(c.amount)}</small></button>`).join('')}</div>
        ${m.error ? `<p class="error" role="alert">${esc(m.error)}</p>` : ''}
      </div>
    </div>`;
  }

  function billLines(o) {
    const rows = [], a = P.allYouCanEat(D, o, now());
    let included = 0;
    if (a) {
      rows.push([count(a.adults, 'adult', 'adults') + ', all you can eat, ' + a.tier.name.toLowerCase(), a.adults * a.tier.adult]);
      if (a.children) rows.push([count(a.children, 'child', 'children'), a.children * a.tier.child]);
    }
    o.lines.forEach(l => {
      const cents = P.linePrice(D, o, l);
      if (!cents && P.counted(D, o, l)) { included += l.qty; return; }
      rows.push([l.qty + ' ' + P.itemOf(D, l.itemId).name, cents]);
    });
    return rows.map(r => `<div><dt>${esc(r[0])}</dt><dd>${money(r[1])}</dd></div>`).join('') +
      (included ? `<div><dt>${count(included, 'dish', 'dishes')} in ${count(o.rounds.length, 'round', 'rounds')}</dt><dd>Included</dd></div>` : '');
  }

  const tipOnFor = m => (state.pos.online ? m.tipOn : 'reader');

  function paySheet(m) {
    const o = P.orderOf(state.pos, m.orderId);
    if (!o) return null;
    const tot = P.totals(D, state.pos, o), amount = m.shares[m.index];
    const p = m.paymentId ? P.byId(state.pos.payments, m.paymentId) : null;
    const title = 'Take payment: ' + P.placeName(D, o);
    const share = m.ways > 1 ? `<p><strong>Payment ${m.index + 1} of ${m.ways}</strong></p>` : '';
    const label = '<p class="reader-label">Card reader, as the guest sees it</p>';

    if (m.step === 'bill') {
      const tipWhere = state.pos.online
        ? seg('tip-on', 'Where the guest adds a tip', [['receipt', 'On the paper receipt', 'Usual at a table'], ['reader', 'On the card reader', 'Usual at the counter']], m.tipOn)
        : '<p class="hint">With no internet, the demo takes the tip on the card reader.</p>';
      return {
        title: title, focus: 'pay-card',
        body: `<div class="bill">
            <dl class="bill-lines">${billLines(o)}</dl>
            <dl class="sums">
              <div><dt>Subtotal</dt><dd>${money(tot.subtotal)}</dd></div>
              <div><dt>Tax ${P.percent(R.taxBp)}</dt><dd>${money(tot.tax)}</dd></div>
              ${tot.paid ? `<div><dt>Paid so far</dt><dd>-${money(tot.paid)}</dd></div>` : ''}
              <div class="strong"><dt>To pay</dt><dd>${money(tot.due)}</dd></div>
            </dl>
          </div>
          ${m.index === 0 ? `<div class="field"><h3>Split the check</h3>${seg('ways', 'Split the check', [[1, 'One payment'], [2, '2 ways'], [3, '3 ways'], [4, '4 ways']], m.ways)}</div>` : ''}
          ${m.ways > 1 ? `<p><strong>Payment ${m.index + 1} of ${m.ways}:</strong> <span class="money">${money(amount)}</span></p>` : ''}
          <div class="field"><h3>Where the guest adds a tip</h3>${tipWhere}</div>
          ${m.error ? `<p class="error" role="alert">${esc(m.error)}</p>` : ''}`,
        foot: `<button class="btn" type="button" data-act="pay-cash" id="pay-cash">${icon('cash')}Cash ${money(amount)}</button>
          <button class="btn btn-primary" type="button" data-act="pay-card" id="pay-card">${icon('card')}Card ${money(amount)}</button>`
      };
    }

    if (m.step === 'tip') {
      const base = P.beforeTax(D, state.pos, o, amount);
      return {
        title: title, focus: 'tip-20',
        body: `${share}<div class="reader">${label}
            <p class="reader-sum">${money(amount)}</p>
            <p>Add a tip?</p>
            <div class="reader-keys">
              ${P.tipChoices(D, base).map(c => `<button type="button" data-act="tip-pick" data-value="${c.amount}" id="tip-${c.percent}">${c.percent}%<small>${money(c.amount)}</small></button>`).join('')}
              <button type="button" class="reader-wide" data-act="tip-pick" data-value="0" id="tip-none">No tip</button>
            </div>
            <div class="inline"><label for="tip-other">Other</label><input type="text" inputmode="decimal" id="tip-other" data-field="draft" value="${esc(m.draft)}" placeholder="0.00" autocomplete="off"><button type="button" data-act="tip-other" id="tip-other-go">Add</button></div>
            ${m.error ? `<p class="reader-held" role="alert">${esc(m.error)}</p>` : ''}
          </div>`
      };
    }

    if (m.step === 'tap' || m.step === 'working') {
      return {
        title: title, focus: 'tap',
        body: `${share}<div class="reader">${label}
            <p class="reader-sum">${money(amount + m.tip)}</p>
            ${m.tip ? `<p>${money(amount)} and a tip of ${money(m.tip)}</p>` : ''}
            <div class="reader-tap">${icon('tap')}<p>${m.step === 'working' ? 'Reading the card' : 'Tap, insert or swipe'}</p></div>
            ${m.step === 'tap' ? '<button type="button" class="reader-wide" data-act="tap" id="tap">Tap a sample card</button>' : ''}
          </div>`
      };
    }

    if (m.step === 'receipt') {
      return {
        title: title, focus: 'tip-amount',
        body: `${resultBlock(p)}${tipEntry(m, o, p)}`,
        foot: '<button class="btn" type="button" data-act="tip-later" id="tip-later">Type it in later</button>'
      };
    }

    // done
    const more = m.index < m.ways - 1 && !o.closedAt;
    return {
      title: title, focus: more ? 'pay-next' : 'pay-done',
      body: `${share}${resultBlock(p)}${p.method === 'card' ? costBox(p) : ''}
        ${o.closedAt ? `<p><strong>${esc(P.placeName(D, o))} is paid.</strong>${o.kind === 'takeout' ? '' : ' The seat is free again.'}</p>` : ''}`,
      foot: more
        ? `<button class="btn btn-primary" type="button" data-act="pay-next" id="pay-next">Next payment: ${money(m.shares[m.index + 1])}</button>`
        : '<button class="btn btn-primary" type="button" data-act="pay-done" id="pay-done">Done</button>'
    };
  }

  const SHEETS = {
    seat(m) {
      const place = P.byId(D.floor, m.placeId), ayce = m.service === 'ayce';
      return {
        title: 'Seat ' + place.name.toLowerCase(), focus: 'seat-go',
        body: `<div class="field"><h3>How they order</h3>${seg('seat-service', 'How they order', [['alacarte', 'À la carte'], ['ayce', 'All you can eat']], m.service)}</div>
          <div class="field"><h3>Guests</h3>${stepper('seat-guests', m.guests, 'guest')}</div>
          ${ayce ? `<div class="field"><h3>Of them, children (${esc(RULES.childAges)})</h3>${stepper('seat-children', m.children, 'child')}</div>
          <div class="field"><h3>Price for each guest</h3>${seg('seat-tier', 'Price for each guest', RULES.tiers.map(t => [t.id, t.name, money(t.adult) + ', child ' + money(t.child)]), m.tier)}</div>
          <p class="hint">${RULES.itemsPerGuestPerRound} dishes a guest in each round, ${RULES.minutesBetweenRounds} minutes between rounds and ${RULES.minutesAtTable} minutes at the table.</p>` : ''}`,
        foot: `<button class="btn" type="button" data-act="close" id="seat-cancel">Cancel</button>
          <button class="btn btn-primary" type="button" data-act="seat-go" id="seat-go">Seat ${count(m.guests, 'guest', 'guests')}</button>`
      };
    },

    takeout(m) {
      const t = now();
      return {
        title: 'New takeout order', focus: 'takeout-name',
        body: `<div class="field"><label for="takeout-name">Name for the order</label><input type="text" id="takeout-name" data-field="name" maxlength="24" value="${esc(m.name)}" placeholder="Walk-in" autocomplete="off"></div>
          <div class="field"><h3>Ready for pickup in</h3>${seg('takeout-pickup', 'Ready for pickup in', [10, 20, 30, 45].map(n => [n, n + ' min', P.clock(t + n * MIN)]), m.pickup)}</div>`,
        foot: `<button class="btn" type="button" data-act="close" id="takeout-cancel">Cancel</button>
          <button class="btn btn-primary" type="button" data-act="takeout-go" id="takeout-go">Start the order</button>`
      };
    },

    line(m) {
      const o = order(), l = o && P.lineOf(o, m.lineId);
      if (!l || l.sentAt) return null;
      const item = P.itemOf(D, l.itemId), cat = P.categoryOf(D, item), seats = seatChoices(o);
      return {
        title: item.name, focus: 'line-done',
        body: `${second(item, 'hint')}
          <div class="field"><h3>How many</h3><div class="stepper">
            <button type="button" data-act="less" data-line="${l.id}" id="sheet-less" aria-label="One fewer">${icon('minus')}</button>
            <output>${l.qty}</output>
            <button type="button" data-act="more" data-line="${l.id}" id="sheet-more" aria-label="One more">${icon('plus')}</button>
          </div></div>
          ${seats ? `<div class="field"><h3>Who it is for</h3>${seg('line-seat', 'Who it is for', seats, l.seat)}</div>` : ''}
          <div class="field"><h3>Changes</h3><div class="seg" role="group" aria-label="Changes">${cat.mods.map(id => {
            const mod = P.byId(D.mods, id);
            return `<button type="button" data-act="line-mod" data-value="${id}" id="mod-${id}" aria-pressed="${l.mods.indexOf(id) !== -1}">${esc(mod.name)}${mod.price ? `<small>+${money(mod.price)}</small>` : ''}</button>`;
          }).join('')}</div></div>
          <div class="field"><label for="line-note">Note for the kitchen</label><input type="text" id="line-note" data-field="note" maxlength="60" value="${esc(l.note)}" autocomplete="off" aria-describedby="line-note-hint">
            <p class="hint" id="line-note-hint">Up to 60 characters, printed as typed. For an allergy, use Add allergy on the check: it prints in bold on every ticket.</p></div>
          ${m.error ? `<p class="error" role="alert">${esc(m.error)}</p>` : ''}`,
        foot: `<button class="btn push" type="button" data-act="line-remove" id="line-remove">Remove from the check</button>
          <button class="btn btn-primary" type="button" data-act="close" id="line-done">Done</button>`
      };
    },

    allergy(m) {
      const o = order();
      if (!o) return null;
      const seats = seatChoices(o);
      return {
        title: 'Add an allergy',
        body: `<p class="hint">It prints in bold on every ticket for this ${o.kind === 'table' ? 'table' : 'order'}, at the sushi bar and in the hot kitchen.</p>
          <div class="field"><h3>Allergic to</h3><div class="seg" role="group" aria-label="Allergic to">${D.allergens.map(a => `<button type="button" data-act="allergen" data-value="${a.id}" id="allergen-${a.id}" aria-pressed="${m.allergen === a.id}">${esc(a.name)}</button>`).join('')}</div></div>
          ${seats ? `<div class="field"><h3>Who</h3>${seg('allergy-seat', 'Who', seats, m.seat)}</div>` : ''}
          ${m.error ? `<p class="error" role="alert">${esc(m.error)}</p>` : ''}`,
        foot: `<button class="btn" type="button" data-act="close" id="allergy-cancel">Cancel</button>
          <button class="btn btn-primary" type="button" data-act="allergy-go" id="allergy-go">Add to the check</button>`
      };
    },

    sent(m) {
      const tickets = state.pos.tickets.filter(k => k.no === m.no);
      const where = tickets.map(k => (k.station === 'sushi' ? 'the sushi bar' : 'the hot kitchen'));
      const quiet = m.quiet ? ' ' + count(m.quiet, 'drink needs', 'drinks need') + ' no ticket.' : '';
      return {
        title: tickets.length ? 'Sent to the kitchen' : 'Added to the check', focus: 'sent-more',
        body: tickets.length
          ? `<p>Ticket #${pad(m.no)} went to ${where.join(' and ')}.${quiet}</p>
             ${seg('lang', 'Second language', D.languages.map(l => [l.id, l.name]), state.lang, true)}
             <div class="papers">${tickets.map(k => paper(P.ticketView(state.pos, D, k, state.lang))).join('')}</div>`
          : '<p>No ticket this time. The server pours drinks, so they need none.</p>',
        foot: `<button class="btn push" type="button" data-act="go" data-value="tickets" id="sent-tickets">See all tickets</button>
          <button class="btn" type="button" data-act="back" id="sent-back">Back to tables</button>
          <button class="btn btn-primary" type="button" data-act="close" id="sent-more">Keep ordering</button>`
      };
    },

    pay: paySheet,

    tip(m) {
      const p = P.byId(state.pos.payments, m.paymentId), o = p && P.orderOf(state.pos, p.orderId);
      if (!o) return null;
      return {
        title: 'Type in the tip: ' + p.place, focus: 'tip-amount',
        body: tipEntry(m, o, p),
        foot: '<button class="btn" type="button" data-act="close" id="tip-cancel">Not now</button>'
      };
    },

    reset() {
      return {
        title: 'Start the demo over?', focus: 'reset-go',
        body: '<p>This clears every order and payment you made, and brings back the opening scene.</p>',
        foot: `<button class="btn" type="button" data-act="close" id="reset-cancel">Keep going</button>
          <button class="btn btn-primary" type="button" data-act="reset-go" id="reset-go">Start over</button>`
      };
    }
  };

  // ---------- drawing ----------

  const VIEWS = { tables: viewTables, order: viewOrder, tickets: viewTickets, today: viewToday };

  function notice() {
    if (state.pos.online) return '';
    const held = P.today(state.pos, D).held;
    return `<div class="notice">${icon('offline')}
      <p><strong>No internet.</strong> Orders and kitchen tickets still work on the restaurant's own network. Card payments are held on the reader and sent when the internet is back.${held.count ? ` <strong>${count(held.count, 'payment', 'payments')} held: ${money(held.amount)}.</strong>` : ''}</p>
      <button class="btn" type="button" data-act="net" id="notice-net">Turn the internet on</button>
    </div>`;
  }

  function drawBar() {
    const tab = state.view === 'order' ? 'tables' : state.view;
    ['tables', 'tickets', 'today'].forEach(v => {
      if (v === tab) $('tab-' + v).setAttribute('aria-current', 'page');
      else $('tab-' + v).removeAttribute('aria-current');
    });
    const waiting = state.pos.tickets.filter(k => !k.doneAt).length;
    $('ticket-count').textContent = waiting;
    $('ticket-count').hidden = !waiting;
    $('ticket-count').setAttribute('aria-label', waiting + ' waiting');
    $('net').className = 'net' + (state.pos.online ? '' : ' net-off');
    $('net').innerHTML = state.pos.online ? icon('wifi') + 'Online' : icon('offline') + 'Offline';
    $('clock').textContent = P.clock(now());
    $('demo-net').textContent = state.pos.online ? 'Turn the internet off' : 'Turn the internet on';
  }

  function drawMain() {
    const main = $('main'), active = document.activeElement;
    const id = active && main.contains(active) ? active.id : null;
    main.dataset.view = state.view;
    main.innerHTML = VIEWS[state.view]();
    if (id === null) return;
    const again = id && $(id);
    (again || main).focus({ preventScroll: true });
  }

  function drawSheet() {
    const dlg = $('sheet'), m = state.modal;
    const s = m ? SHEETS[m.type](m) : null;
    if (!s) {
      state.modal = null;
      if (dlg.hasAttribute('open')) {
        if (dlg.close && !dlg.classList.contains('no-modal')) dlg.close();
        else dlg.removeAttribute('open');
      }
      dlg.innerHTML = '';
      if (sheetShown) {
        sheetShown = false;
        ((returnTo && $(returnTo)) || $('main')).focus({ preventScroll: true });
        returnTo = '';
      }
      return;
    }
    const active = document.activeElement;
    const id = active && dlg.contains(active) ? active.id : '';
    dlg.innerHTML = `<div class="sheet-head"><h2 id="sheet-title">${esc(s.title)}</h2><button class="x" type="button" data-act="close" id="sheet-close" aria-label="Close">${icon('close')}</button></div>
      <div class="sheet-body">${s.body}</div>${s.foot ? `<div class="sheet-foot">${s.foot}</div>` : ''}`;
    if (!dlg.hasAttribute('open')) {
      if (dlg.showModal) dlg.showModal();
      else { dlg.classList.add('no-modal'); dlg.setAttribute('open', ''); }   // a browser too old to know dialogs
    }
    sheetShown = true;
    const target = (id && $(id)) || (s.focus && $(s.focus)) || $('sheet-close');
    if (target) target.focus({ preventScroll: true });
  }

  // Anything that changes what is allowed, so the screen is drawn again when the clock crosses it.
  function phase(t) {
    const tables = state.pos.orders.filter(o => !o.closedAt && o.service === 'ayce').map(o => {
      const a = P.allYouCanEat(D, o, t);
      return o.id + (a.over ? 'x' : a.lastCall ? 'l' : '') + (a.waitMs > 0 ? 'w' : '');
    });
    const late = state.pos.tickets.filter(k => !k.doneAt && P.minutesSince(k.at, t) >= 12).length;
    return tables.join(' ') + '/' + late;
  }

  // The part of the address after the # names the screen, so the browser's back button works.
  function syncAddress() {
    if (location.hash === '#' + state.view) return;
    try { history.replaceState(null, '', '#' + state.view); } catch (e) { location.hash = state.view; }
  }

  function draw() {
    if (state.view === 'order') {
      const o = order();
      if (!o || o.closedAt) { state.view = 'tables'; state.orderId = null; }
    }
    if (state.view !== 'order') state.marking = false;
    syncAddress();
    drawBar();
    $('notice').innerHTML = notice();
    drawMain();
    drawSheet();
    lastPhase = phase(now());
  }

  function tick() {
    const t = now();
    $('clock').textContent = P.clock(t);
    document.querySelectorAll('[data-left]').forEach(el => {
      const ms = Number(el.dataset.left) - t;
      el.textContent = el.dataset.fmt === 'countdown' ? P.countdown(ms) : P.timeLeft(ms);
    });
    document.querySelectorAll('[data-since]').forEach(el => { el.textContent = P.minutesSince(Number(el.dataset.since), t) + ' min'; });
    if (phase(t) !== lastPhase) {
      lastPhase = phase(t);
      drawMain();
    }
  }

  function toast(text) {
    const el = $('toast');
    el.textContent = text;
    // Just under the top bar, or under the no-internet banner when that shows, so the message covers neither.
    const under = [document.querySelector('.bar'), $('notice')].reduce((y, part) => {
      const box = part ? part.getBoundingClientRect() : null;
      return box && box.height ? Math.max(y, box.bottom) : y;
    }, 0);
    el.style.top = Math.max(10, Math.round(under) + 10) + 'px';
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 5000);
  }

  // A rule said no. Say why, in the open sheet if there is one.
  function refuse(reason) {
    if (state.modal) { state.modal.error = reason; drawSheet(); } else toast(reason);
  }

  function go(view) {
    state.view = view;
    if (location.hash !== '#' + view) location.hash = view;
    draw();
    window.scrollTo(0, 0);
  }

  function openSheet(m) {
    const from = document.activeElement;
    if (!sheetShown) returnTo = from && from.id ? from.id : '';
    state.modal = m;
    draw();
  }
  function closeSheet() { state.modal = null; draw(); }

  function openOrder(id) {
    state.orderId = id;
    state.pane = 'menu';
    state.cat = D.categories[0].id;
    state.marking = false;
    state.modal = null;
    go('order');
  }

  function saveTip(m) {
    const cents = P.parseMoney(m.draft);
    const p = P.byId(state.pos.payments, m.paymentId);
    if (cents === null) return refuse('Type the tip as an amount, such as 9.00.');
    if (cents > p.amount / 2 && m.sure !== cents) {
      m.sure = cents;
      return refuse('That is more than half the payment. Press Save again if the receipt really says ' + money(cents) + '.');
    }
    P.enterTip(state.pos, p.id, cents);
    m.error = '';
    if (m.type === 'pay') { m.step = 'done'; draw(); } else { closeSheet(); toast('Tip saved: ' + money(cents) + '.'); }
  }

  // ---------- what each tap does ----------

  const ACT = {
    go(d) { state.modal = null; go(d.value); },
    back() { state.modal = null; state.orderId = null; state.marking = false; go('tables'); },
    close() { closeSheet(); },
    'hide-try'() { state.tips = false; draw(); },

    try(d) {
      const pos = state.pos;
      if (d.value === 'tickets') return go('tickets');
      if (d.value === 'net') return ACT.net();
      const placeId = { order: 'T7', pay: 'T2', ayce: 'T4' }[d.value], o = P.orderAt(pos, placeId);
      if (!o && d.value === 'order') return ACT.seat({ place: placeId });
      if (!o) return toast(P.byId(D.floor, placeId).name + ' has paid. Press Start over to bring it back.');
      openOrder(o.id);
      if (d.value === 'pay') { state.pane = 'check'; draw(); }
    },

    seat(d) {
      const place = P.byId(D.floor, d.place);
      if (place.area === 'bar') return openOrder(P.openOrder(state.pos, D, { placeId: place.id, guests: 1 }, now()).id);
      openSheet({ type: 'seat', placeId: place.id, service: 'alacarte', guests: Math.min(2, place.seats), children: 0, tier: new Date(now()).getHours() < 15 ? 'lunch' : 'dinner' });
    },
    'seat-service'(d) { const m = state.modal; m.service = d.value; if (d.value !== 'ayce') m.children = 0; drawSheet(); },
    'seat-guests'(d) { const m = state.modal; m.guests = clamp(m.guests + Number(d.value), 1, 12); m.children = Math.min(m.children, m.guests - 1); drawSheet(); },
    'seat-children'(d) { const m = state.modal; m.children = clamp(m.children + Number(d.value), 0, m.guests - 1); drawSheet(); },
    'seat-tier'(d) { state.modal.tier = d.value; drawSheet(); },
    'seat-go'() {
      const m = state.modal;
      openOrder(P.openOrder(state.pos, D, { placeId: m.placeId, guests: m.guests, children: m.children, service: m.service, tier: m.tier }, now()).id);
    },

    'new-takeout'() { openSheet({ type: 'takeout', name: '', pickup: 20 }); },
    'takeout-pickup'(d) { state.modal.pickup = Number(d.value); drawSheet(); },
    'takeout-go'() {
      const m = state.modal, t = now();
      openOrder(P.openOrder(state.pos, D, { takeout: { name: m.name.trim(), pickupAt: t + m.pickup * MIN } }, t).id);
    },

    'open-order'(d) { openOrder(d.order); },
    cat(d) { state.cat = d.value; draw(); },
    pane(d) { state.pane = d.value; draw(); window.scrollTo(0, 0); },
    marking() { state.marking = !state.marking; draw(); },
    'sold-out'(d) { P.toggleSoldOut(state.pos, d.item); draw(); },
    add(d) {
      const r = P.addItem(state.pos, D, state.orderId, d.item, now());
      if (!r.ok) return refuse(r.reason);
      draw();
    },
    more(d) {
      const o = order(), l = P.lineOf(o, d.line);
      const r = P.setQty(state.pos, D, o.id, l.id, l.qty + 1, now());
      if (!r.ok) return refuse(r.reason);
      if (state.modal) state.modal.error = '';
      draw();
    },
    less(d) {
      const o = order(), l = P.lineOf(o, d.line);
      P.setQty(state.pos, D, o.id, l.id, l.qty - 1, now());
      if (state.modal) state.modal.error = '';
      draw();
    },
    line(d) { openSheet({ type: 'line', lineId: d.line, note: '', error: '' }); },
    'line-seat'(d) { P.updateLine(state.pos, D, state.orderId, state.modal.lineId, { seat: Number(d.value) }); draw(); },
    'line-mod'(d) {
      const l = P.lineOf(order(), state.modal.lineId), on = l.mods.indexOf(d.value) !== -1;
      P.updateLine(state.pos, D, state.orderId, l.id, { mods: on ? l.mods.filter(x => x !== d.value) : l.mods.concat(d.value) });
      draw();
    },
    'line-remove'() { P.setQty(state.pos, D, state.orderId, state.modal.lineId, 0, now()); closeSheet(); },

    allergy() { openSheet({ type: 'allergy', allergen: null, seat: 0, error: '' }); },
    allergen(d) { state.modal.allergen = d.value; state.modal.error = ''; drawSheet(); },
    'allergy-seat'(d) { state.modal.seat = Number(d.value); drawSheet(); },
    'allergy-go'() {
      const m = state.modal;
      if (!m.allergen) return refuse('Choose what the guest is allergic to.');
      P.addAllergy(state.pos, D, state.orderId, m.allergen, m.seat);
      closeSheet();
    },
    'del-allergy'(d) { P.removeAllergy(state.pos, state.orderId, Number(d.index)); draw(); },

    'add-time'() { P.addTime(state.pos, D, state.orderId); draw(); toast(RULES.extraMinutes + ' minutes added to the table.'); },
    clear() {
      const r = P.clearOrder(state.pos, D, state.orderId);
      if (!r.ok) return refuse(r.reason);
      ACT.back();
    },

    send() {
      const r = P.send(state.pos, D, state.orderId, now());
      if (!r.ok) return refuse(r.reason);
      openSheet({ type: 'sent', no: r.no, quiet: r.quiet });
    },

    pay() {
      const o = order(), can = P.canPay(D, state.pos, o);
      if (!can.ok) return refuse(can.reason);
      const due = P.totals(D, state.pos, o).due;
      openSheet({ type: 'pay', orderId: o.id, step: 'bill', ways: 1, shares: [due], index: 0, tipOn: o.kind === 'takeout' ? 'reader' : 'receipt', tip: 0, paymentId: null, draft: '', error: '' });
    },
    ways(d) {
      const m = state.modal, o = P.orderOf(state.pos, m.orderId);
      m.ways = Number(d.value);
      m.shares = P.split(P.totals(D, state.pos, o).due, m.ways);
      drawSheet();
    },
    'tip-on'(d) { state.modal.tipOn = d.value; drawSheet(); },
    'pay-cash'() {
      const m = state.modal;
      const r = P.pay(state.pos, D, m.orderId, { method: 'cash', amount: m.shares[m.index] }, now());
      if (!r.ok) return refuse(r.reason);
      m.paymentId = r.payment.id; m.error = ''; m.step = 'done';
      draw();
    },
    'pay-card'() {
      const m = state.modal;
      m.tip = 0; m.draft = ''; m.error = '';
      m.step = tipOnFor(m) === 'reader' ? 'tip' : 'tap';
      drawSheet();
    },
    'tip-pick'(d) { const m = state.modal; m.tip = Number(d.value); m.error = ''; m.step = 'tap'; drawSheet(); },
    'tip-other'() {
      const m = state.modal, cents = P.parseMoney(m.draft);
      if (cents === null) return refuse('Type an amount, such as 5.00.');
      m.tip = cents; m.draft = ''; m.error = ''; m.step = 'tap';
      drawSheet();
    },
    tap() {
      const m = state.modal;
      m.step = 'working';
      drawSheet();
      setTimeout(() => {
        if (state.modal !== m || m.step !== 'working') return;
        const r = P.pay(state.pos, D, m.orderId, { method: 'card', amount: m.shares[m.index], tip: m.tip, tipOn: tipOnFor(m) }, now());
        if (!r.ok) { m.step = 'bill'; m.error = r.reason; return draw(); }
        m.paymentId = r.payment.id; m.draft = ''; m.error = ''; m.sure = null;
        m.step = r.payment.tipEntered ? 'done' : 'receipt';
        draw();
      }, 600);
    },
    'tip-fill'(d) { state.modal.draft = d.value; state.modal.error = ''; drawSheet(); $('tip-amount').focus(); },
    'tip-save'() { saveTip(state.modal); },
    'tip-later'() { state.modal.step = 'done'; state.modal.error = ''; draw(); },
    'pay-next'() { const m = state.modal; m.index += 1; m.step = 'bill'; m.tip = 0; m.paymentId = null; m.error = ''; drawSheet(); },
    'pay-done'() {
      const o = P.orderOf(state.pos, state.modal.orderId);
      state.modal = null;
      if (!o.closedAt) return draw();
      state.orderId = null;
      go('tables');
      toast(P.placeName(D, o) + ' is paid.');
    },
    'enter-tip'(d) { openSheet({ type: 'tip', paymentId: d.payment, draft: '', error: '' }); },

    lang(d) { state.lang = d.value; draw(); },
    show(d) { state.show = d.value; draw(); },
    done(d) { P.markDone(state.pos, d.ticket, now()); draw(); },

    net() {
      const on = !state.pos.online, r = P.setOnline(state.pos, on);
      draw();
      if (!on) return toast('The internet is off. Keep working: take an order, send it, take a card.');
      toast(r.sent ? 'The internet is back. ' + count(r.sent, 'held payment', 'held payments') + ' sent: ' + money(r.amount) + '.' : 'The internet is back.');
    },
    jump() { state.offset += 10 * MIN; draw(); toast('The demo clock moved on 10 minutes, to ' + P.clock(now()) + '.'); },
    reset() { openSheet({ type: 'reset' }); },
    'reset-go'() { state = fresh(); go('tables'); toast('Back to the opening scene.'); }
  };

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || !ACT[el.dataset.act]) return;
    // A link opened in a new tab or window is left to the browser.
    if (el.tagName === 'A' && (e.metaKey || e.ctrlKey || e.shiftKey || e.button)) return;
    e.preventDefault();
    ACT[el.dataset.act](el.dataset, el);
  });

  // What is typed is kept in the state as it is typed, so a redraw never loses it.
  document.addEventListener('input', e => {
    const field = e.target.dataset && e.target.dataset.field, m = state.modal;
    if (!field || !m) return;
    m[field] = e.target.value;
    if (m.type === 'line' && field === 'note') {
      P.updateLine(state.pos, D, state.orderId, m.lineId, { note: e.target.value });
      drawMain();
    }
  });

  const sheet = $('sheet');
  sheet.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    const act = { 'tip-amount': 'tip-save', 'tip-other': 'tip-other', 'takeout-name': 'takeout-go', 'line-note': 'close' }[e.target.id];
    if (act) { e.preventDefault(); ACT[act]({}); }
  });
  // Escape, or a tap outside the sheet, closes it.
  sheet.addEventListener('close', () => { if (state.modal && !sheet.hasAttribute('open')) closeSheet(); });
  sheet.addEventListener('click', e => {
    if (e.target !== sheet) return;
    const box = sheet.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) closeSheet();
  });

  window.addEventListener('hashchange', () => {
    const name = location.hash.replace('#', '');
    if (!VIEWS[name] || name === state.view) return;
    state.modal = null;
    state.view = name;
    draw();
    window.scrollTo(0, 0);
  });

  // The typefaces are a nicety. The page never waits for them, and works without them.
  function loadFonts() {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono:wght@400;700&family=Atkinson+Hyperlegible+Next:wght@400;600;700&display=swap';
    document.head.appendChild(link);
  }

  function start(saved) {
    state = saved && saved.v === 1 && saved.pos ? saved : fresh();
    if (state.modal && state.modal.step === 'working') state.modal.step = 'tap';
    const name = location.hash.replace('#', '');
    if (VIEWS[name]) state.view = name;
    $('brand-name').textContent = R.name;
    draw();
    setInterval(tick, 1000);
    loadFonts();
  }

  // For the page check, and for anyone curious in the browser's console.
  window.DEMO = { state: () => state, now: now };

  // If the page is republished while someone has it open, it comes back as they left it.
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => state);
  if (hot && hot.ready) hot.ready(start);
  else start((hot && hot.data) || {});
})();
