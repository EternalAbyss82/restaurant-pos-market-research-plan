#!/usr/bin/env python3
"""What a payment partner's quote would leave us.

Gate 1 asks for a payment partner that leaves a margin of 0.30% of card sales
or more. This script turns each quote into that one figure, for one restaurant
and for 3, 8 and 25 restaurants.

    python3 scripts/payment_margin.py
        The quotes in phase-0/07-payment-quotes.csv, for the plan's benchmark
        restaurant ($800,000 of card sales a year, $45 average payment), with
        owners charged the planned price (cost plus 0.30% and 10 cents).

    python3 scripts/payment_margin.py --volume 766000 --ticket 43.37
        The same quotes for a restaurant from one of your statement checks.

    python3 scripts/payment_margin.py --owner-flat 2.49 0.15
        Owners charged a flat rate instead (here Toast's list rate).

    python3 scripts/payment_margin.py --quotes private/quotes.csv
        Your own file of quotes.

A quote is one row of the CSV file. The "model" column says how the partner
charges:

    cost_plus   bank and network fees at cost, plus pct % and per_payment $
    flat        pct % and per_payment $ all-in; the partner pays the banks
    share       the partner pays us share_pct % of what is left after banks
                and networks

Every model can also carry: payout_pct (% of each payout), per_payout ($),
per_restaurant_monthly ($) and platform_monthly ($ for the whole platform).

Python 3.8 or later, no other packages. Every number it prints is an estimate
from the figures you give it.
"""
import argparse
import csv
import sys
from dataclasses import dataclass
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
DEFAULT_QUOTES = REPO / 'phase-0' / '07-payment-quotes.csv'
GATE_PCT = 0.30               # Gate 1: the margin a partner must leave, % of card sales
SCALES = (3, 8, 25)           # restaurants at Gate 3, at Gate 4 and at full-time


@dataclass
class Restaurant:
    volume: float = 800_000.0   # card sales a year, $
    ticket: float = 45.0        # average card payment, $
    wholesale_pct: float = 1.90 # bank and network fees, % of card sales (an estimate)
    payouts: int = 365          # bank deposits a year

    @property
    def payments(self):
        return self.volume / self.ticket

    @property
    def wholesale(self):
        return self.volume * self.wholesale_pct / 100


@dataclass
class OwnerPrice:
    kind: str = 'cost_plus'     # 'cost_plus' or 'flat'
    pct: float = 0.30
    per_payment: float = 0.10

    def describe(self, r):
        cents = f'{round(100 * self.per_payment)}¢'
        if self.kind == 'cost_plus':
            return f'bank and network fees at cost ({r.wholesale_pct:.2f}%) plus {self.pct:.2f}% and {cents} a payment'
        return f'a flat {self.pct:.2f}% and {cents} a payment'


@dataclass
class Quote:
    partner: str
    model: str
    pct: float = 0.0
    per_payment: float = 0.0
    share_pct: float = 0.0
    payout_pct: float = 0.0
    per_payout: float = 0.0
    per_restaurant_monthly: float = 0.0
    platform_monthly: float = 0.0
    quoted_on: str = ''
    source: str = ''
    notes: str = ''


MODELS = ('cost_plus', 'flat', 'share')
NUMBER_COLUMNS = ('pct', 'per_payment', 'share_pct', 'payout_pct', 'per_payout',
                  'per_restaurant_monthly', 'platform_monthly')


def owner_pays(r, price):
    """What the owner pays for card processing in a year."""
    extra = r.volume * price.pct / 100 + r.payments * price.per_payment
    return r.wholesale + extra if price.kind == 'cost_plus' else extra


def one_restaurant(r, price, q):
    """What one restaurant leaves us in a year, before platform-wide fixed fees."""
    if q.model not in MODELS:
        raise ValueError(f'{q.partner}: model must be one of {", ".join(MODELS)}, not "{q.model}"')
    paid = owner_pays(r, price)
    markup = paid - r.wholesale                       # left after banks and card networks
    if q.model == 'share':
        partner = markup * (1 - q.share_pct / 100)
    elif q.model == 'cost_plus':
        partner = r.volume * q.pct / 100 + r.payments * q.per_payment
    else:                                             # flat: the partner pays the banks out of its rate
        partner = r.volume * q.pct / 100 + r.payments * q.per_payment - r.wholesale
    extras = (q.per_restaurant_monthly * 12 + q.per_payout * r.payouts
              + (r.volume - paid) * q.payout_pct / 100)
    kept = markup - partner - extras
    return {
        'owner_pays': paid, 'markup': markup, 'partner': partner + extras, 'kept': kept,
        'kept_pct': 100 * kept / r.volume,
        'partner_cost_pct': 100 * (r.wholesale + partner + extras) / r.volume,
    }


def at_scale(r, price, q, restaurants):
    """Yearly total and margin with this many restaurants like r, after platform fees."""
    total = restaurants * one_restaurant(r, price, q)['kept'] - q.platform_monthly * 12
    return {'restaurants': restaurants, 'total': total, 'pct': 100 * total / (restaurants * r.volume)}


def passes_from(r, price, q, limit=500):
    """The smallest number of restaurants at which the margin reaches the gate, or None."""
    for n in range(1, limit + 1):
        if at_scale(r, price, q, n)['pct'] >= GATE_PCT - 1e-9:
            return n
    return None


def read_quotes(path):
    quotes = []
    with open(path, newline='', encoding='utf-8-sig') as f:
        for line, row in enumerate(csv.DictReader(f), start=2):
            if not (row.get('partner') or '').strip():
                continue
            fields = {'partner': row['partner'].strip(), 'model': (row.get('model') or '').strip().lower()}
            for col in NUMBER_COLUMNS:
                text = (row.get(col) or '').replace('$', '').replace('%', '').replace(',', '').strip()
                try:
                    fields[col] = float(text) if text else 0.0
                except ValueError:
                    raise ValueError(f'{path}, line {line}: "{row.get(col)}" in column {col} is not a number')
            for col in ('quoted_on', 'source', 'notes'):
                fields[col] = (row.get(col) or '').strip()
            if fields['model'] not in MODELS:
                raise ValueError(f'{path}, line {line}: model must be one of {", ".join(MODELS)}, not "{fields["model"]}"')
            quotes.append(Quote(**fields))
    return quotes


def money(n):
    return ('-' if n < 0 else '') + f'${abs(n):,.0f}'


def pct(n):
    return f'{n:.2f}%'


def report(r, price, quotes, out=sys.stdout):
    paid = owner_pays(r, price)
    w = out.write
    w(f'One restaurant: {money(r.volume)} of card sales a year, ${r.ticket:.2f} average payment, {r.payments:,.0f} payments.\n')
    w(f'Owners pay {price.describe(r)}: {money(paid)} a year, {pct(100 * paid / r.volume)} of card sales.\n')
    w(f'Left after banks and card networks: {money(paid - r.wholesale)} a year, {pct(100 * (paid - r.wholesale) / r.volume)}.\n')
    w(f'Gate 1 needs {pct(GATE_PCT)} or more left for us.\n\n')
    width = max([len(q.partner) for q in quotes] + [7])
    head = f'{"Partner":<{width}}  {"We keep, one":>12}  {"Margin":>7}' + ''.join(f'  {"At " + str(n):>7}' for n in SCALES) + '  Reaches the gate'
    w(head + '\n' + '-' * len(head) + '\n')
    for q in quotes:
        one = one_restaurant(r, price, q)
        cells = ''.join(f'  {pct(at_scale(r, price, q, n)["pct"]):>7}' for n in SCALES)
        n = passes_from(r, price, q)
        gate = 'never' if n is None else ('from the first restaurant' if n == 1 else f'from {n} restaurants')
        w(f'{q.partner:<{width}}  {money(one["kept"]):>12}  {pct(one["kept_pct"]):>7}{cells}  {gate}\n')
    w('\n"We keep, one" and "Margin" are for one restaurant before platform-wide monthly fees.\n')
    w('The "At" columns take those fees off and show the margin with that many restaurants.\n')
    w('One-off fees, such as onboarding and disputes, are left out. They are in the notes column of the file.\n')


def main(argv=None):
    p = argparse.ArgumentParser(description='What a payment partner\'s quote would leave us.')
    p.add_argument('--quotes', default=str(DEFAULT_QUOTES), help='CSV file of quotes (default: phase-0/07-payment-quotes.csv)')
    p.add_argument('--volume', type=float, default=800_000.0, help='card sales a year, $ (default 800000)')
    p.add_argument('--ticket', type=float, default=45.0, help='average card payment, $ (default 45)')
    p.add_argument('--wholesale', type=float, default=1.90, help='bank and network fees, %% of card sales (default 1.90)')
    p.add_argument('--payouts', type=int, default=365, help='bank deposits a year (default 365)')
    p.add_argument('--owner-plus', nargs=2, type=float, metavar=('PCT', 'PER_PAYMENT'), default=[0.30, 0.10],
                   help='owners pay cost plus PCT %% and PER_PAYMENT $ (default 0.30 0.10)')
    p.add_argument('--owner-flat', nargs=2, type=float, metavar=('PCT', 'PER_PAYMENT'),
                   help='owners pay a flat PCT %% and PER_PAYMENT $ instead')
    a = p.parse_args(argv)
    if a.volume <= 0 or a.ticket <= 0:
        p.error('--volume and --ticket must be more than zero')
    r = Restaurant(a.volume, a.ticket, a.wholesale, a.payouts)
    price = OwnerPrice('flat', *a.owner_flat) if a.owner_flat else OwnerPrice('cost_plus', *a.owner_plus)
    try:
        quotes = read_quotes(a.quotes)
    except (OSError, ValueError) as e:
        sys.exit(f'Could not read the quotes: {e}')
    if not quotes:
        sys.exit(f'No quotes in {a.quotes}.')
    report(r, price, quotes)


if __name__ == '__main__':
    main()
