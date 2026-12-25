#!/usr/bin/env python3
"""A private tracker of restaurant owners, built from the restaurant list.

Step 5 of the first month is to go through the list of local sushi and
Japanese restaurants and mark every owner the family knows. This script makes
the sheet to do that in, and keeps score afterwards.

    python3 scripts/owner_tracker.py
        Write private/owner-tracker.csv: the 277 target restaurants, with empty
        columns to fill in. It never overwrites a tracker that exists.

    python3 scripts/owner_tracker.py --groups 1 2
        Include another group from the list (2 is ramen and noodle shops).

    python3 scripts/owner_tracker.py --update
        Add restaurants that are new in the list. Everything you typed is kept.

    python3 scripts/owner_tracker.py --summary
        Count what the tracker holds against what the plan asks for.

The tracker holds people's names, so it lives in private/, which Git ignores.
Open it in Excel, Numbers or Google Sheets. Python 3.8 or later, no other
packages.
"""
import argparse
import collections
import csv
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
LIST = REPO / 'data' / 'denver-sushi-japanese-restaurants.csv'
TRACKER = REPO / 'private' / 'owner-tracker.csv'

FROM_LIST = ('name', 'address', 'city', 'zip', 'phone', 'website')
TO_FILL = (
    'known',              # yes, if the family knows the owner
    'owner',              # the owner's name
    'how_we_know_them',   # former staff, supplier, relative, friend of a friend ...
    'closeness',          # 1 close, 2 friendly, 3 met once
    'current_system',     # Chowbus, Toast, Clover, Square, other
    'contract_ends',      # 2027-09, or "none" if month to month
    'style',              # a la carte, all you can eat, or both
    'statement_check',    # the date you did one
    'talked',             # the date of the conversation
    'would_switch',       # 1 never, 5 tomorrow
    'letter_and_deposit', # the date both were in hand
    'next_step',
    'notes',
)
COLUMNS = FROM_LIST + ('group',) + TO_FILL
YES = {'yes', 'y', 'true', '1', 'x'}

# What the plan asks for by the end of March 2027.
WARM_NAMES_NEEDED = 15
STATEMENT_CHECKS_AIM = 10
MORE_CONVERSATIONS = 10
FIRST_OWNERS = 2


def key(row):
    """Restaurants are matched by name, address and zip, ignoring case and spaces."""
    return tuple(' '.join((row.get(c) or '').lower().split()) for c in ('name', 'address', 'zip'))


def read_list(groups, path=LIST):
    wanted = {str(g) for g in groups}
    rows = []
    with open(path, newline='', encoding='utf-8-sig') as f:
        for row in csv.DictReader(f):
            number = (row.get('group') or '').split(' ', 1)[0]
            if number in wanted:
                out = {c: (row.get(c) or '').strip() for c in FROM_LIST}
                out['group'] = number
                rows.append(out)
    return rows


def read_tracker(path):
    with open(path, newline='', encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))


def write_tracker(rows, path, columns=COLUMNS):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, 'w', newline='', encoding='utf-8-sig') as f:   # the mark lets Excel read accents
        writer = csv.DictWriter(f, fieldnames=list(columns), extrasaction='ignore')
        writer.writeheader()
        for row in rows:
            writer.writerow({c: row.get(c, '') for c in columns})


def create(groups, path=TRACKER, list_path=LIST):
    if Path(path).exists():
        raise FileExistsError(f'{path} already exists. Use --update to add new restaurants to it.')
    rows = read_list(groups, list_path)
    write_tracker(rows, path)
    return len(rows)


def update(groups, path=TRACKER, list_path=LIST):
    """Add restaurants that are in the list but not in the tracker. Nothing typed is changed."""
    existing = read_tracker(path)
    columns = list(COLUMNS) + [c for c in (existing[0].keys() if existing else []) if c not in COLUMNS]
    have = {key(r) for r in existing}
    new = [r for r in read_list(groups, list_path) if key(r) not in have]
    write_tracker(existing + new, path, columns)
    return len(new)


def filled(row, column):
    return bool((row.get(column) or '').strip())


def summary(rows):
    known = [r for r in rows if (r.get('known') or '').strip().lower() in YES]
    quarters = collections.Counter()
    for r in known:
        text = (r.get('contract_ends') or '').strip().lower()
        if not text:
            quarters['not known yet'] += 1
        elif text[:4].isdigit() and len(text) >= 7 and text[5:7].isdigit():
            quarters[f'{text[:4]} Q{(int(text[5:7]) - 1) // 3 + 1}'] += 1
        else:
            quarters[text] += 1
    return {
        'restaurants': len(rows),
        'known': len(known),
        'closeness': collections.Counter((r.get('closeness') or '').strip() or 'not rated' for r in known),
        'systems': collections.Counter((r.get('current_system') or '').strip() or 'not known yet' for r in known),
        'contract_ends': quarters,
        'statement_checks': sum(filled(r, 'statement_check') for r in rows),
        'talked': sum(filled(r, 'talked') for r in rows),
        'letters': sum(filled(r, 'letter_and_deposit') for r in rows),
    }


def print_summary(s, out=sys.stdout):
    w = out.write
    w(f'{s["restaurants"]} restaurants in the tracker.\n\n')
    labels = {'1': 'close', '2': 'friendly', '3': 'met once'}
    detail = ', '.join(f'{labels.get(k, k)}: {v}' for k, v in sorted(s['closeness'].items()))
    w(f'Owners the family knows: {s["known"]}' + (f' ({detail})' if s['known'] else '') + '\n')
    warm = max(0, s['known'] - FIRST_OWNERS)
    w(f'Warm names beyond your two owners: {warm}. The plan needs about {WARM_NAMES_NEEDED} to reach eight restaurants.\n')
    w(f'Statement checks done: {s["statement_checks"]} of the {STATEMENT_CHECKS_AIM} the plan aims for by the end of March.\n')
    w(f'Conversations held: {s["talked"]}. The plan asks for the two owners and up to {MORE_CONVERSATIONS} more.\n')
    w(f'Letters of intent with a deposit: {s["letters"]} of {FIRST_OWNERS}.\n')
    if s['known']:
        w('\nCurrent system, among owners you know: '
          + ', '.join(f'{k} {v}' for k, v in s['systems'].most_common()) + '\n')
        w('Contracts ending, among owners you know: '
          + ', '.join(f'{k}: {v}' for k, v in sorted(s['contract_ends'].items())) + '\n')


def main(argv=None, out=sys.stdout):
    p = argparse.ArgumentParser(description='A private tracker of restaurant owners, built from the restaurant list.')
    p.add_argument('--groups', nargs='+', default=['1'], help='groups of the restaurant list to include (default: 1, the target group)')
    p.add_argument('--out', default=str(TRACKER), help='where the tracker lives (default: private/owner-tracker.csv)')
    p.add_argument('--update', action='store_true', help='add restaurants that are new in the list, keeping what you typed')
    p.add_argument('--summary', action='store_true', help='count what the tracker holds against the plan')
    a = p.parse_args(argv)
    try:
        if a.summary:
            print_summary(summary(read_tracker(a.out)), out)
        elif a.update:
            out.write(f'Added {update(a.groups, a.out)} new restaurants to {a.out}.\n')
        else:
            out.write(f'Wrote {create(a.groups, a.out)} restaurants to {a.out}.\n')
    except FileNotFoundError as e:
        sys.exit(f'{e.filename} was not found. Run the script with no options first to make the tracker.')
    except FileExistsError as e:
        sys.exit(str(e))


if __name__ == '__main__':
    main()
