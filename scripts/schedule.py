#!/usr/bin/env python3
"""Turn building hours into dates.

The plan counts progress in hours worked, not months passed. This script gives
the month each milestone falls in for a weekly number of hours, and, once you
keep an hours log, re-projects the dates from the pace you have really kept.

    python3 scripts/schedule.py
        20 hours a week from April 2027, as the roadmap assumes.

    python3 scripts/schedule.py --hours 30
    python3 scripts/schedule.py --hours 15 --start 2027-06

    python3 scripts/schedule.py --log hours-log.csv --pledged 20
        Use the hours you have logged. Also checks the plan's stop rule: under
        half the pledged hours for three months means stop building.

The hours log is a CSV file with the columns date, person, hours, what.
Dates are written 2027-04-18. Count building hours only: design, code, testing
and hardware. Python 3.8 or later, no other packages.

Hours dated before the start month are shown apart. They test the pledge, and
they do not count towards the milestones: log the January prototype that way.
The log is judged as of today, so weeks with nothing logged count against the
pace. Use --as-of 2027-06-30 to judge it as of another day.

The hour totals are the plan's estimates, not measurements. Reset them after
the first two months of real work.
"""
import argparse
import csv
import datetime as dt
import sys

WEEKS_PER_MONTH = 4.33
MILESTONES = (                      # building hours from the start, from plan.md
    ('First live slice (takeout counter)', 500),
    ('Whole restaurant', 1400),
    ('Ready for other owners', 2600),
    ('With all-you-can-eat', 3000),
)
# The roadmap leaves time to prove each stage on real shifts before its gate.
GATES = (
    ('Gate 2: 30 straight days without Chowbus', 1400, 4),
    ('Gate 3: three restaurants, 90 clean days each', 3000, 6),
)
MONTH_NAMES = ('January', 'February', 'March', 'April', 'May', 'June', 'July',
               'August', 'September', 'October', 'November', 'December')


def months_for(hours, per_week):
    """Months to work this many hours, rounded to the nearest month as in the plan's table."""
    if per_week <= 0:
        raise ValueError('hours a week must be more than zero')
    return int(hours / (per_week * WEEKS_PER_MONTH) + 0.5)


def add_months(year, month, n):
    index = year * 12 + (month - 1) + n
    return index // 12, index % 12 + 1


def month_name(year, month):
    return f'{MONTH_NAMES[month - 1]} {year}'


def plan_dates(per_week, start=(2027, 4)):
    """Each milestone and gate, with months from the start and the month it falls in."""
    rows = []
    for name, hours in MILESTONES:
        m = months_for(hours, per_week)
        rows.append((name, hours, m, add_months(*start, m)))
    for name, hours, proving in GATES:
        m = months_for(hours, per_week) + proving
        rows.append((name, hours, m, add_months(*start, m)))
    return rows


def read_log(path):
    """Rows of (date, hours) from an hours log. Blank lines are skipped."""
    entries = []
    with open(path, newline='', encoding='utf-8-sig') as f:
        for line, row in enumerate(csv.DictReader(f), start=2):
            date_text = (row.get('date') or '').strip()
            hours_text = (row.get('hours') or '').strip()
            if not date_text and not hours_text:
                continue
            try:
                day = dt.date.fromisoformat(date_text)
            except ValueError:
                raise ValueError(f'{path}, line {line}: write the date like 2027-04-18, not "{date_text}"')
            try:
                hours = float(hours_text)
            except ValueError:
                raise ValueError(f'{path}, line {line}: "{hours_text}" is not a number of hours')
            if hours < 0:
                raise ValueError(f'{path}, line {line}: hours cannot be negative')
            entries.append((day, hours))
    return sorted(entries)


def log_summary(entries, pledged, as_of=None):
    """Total hours, recent pace and the stop-rule check for an hours log."""
    first = entries[0][0]
    as_of = as_of or entries[-1][0]
    total = sum(h for d, h in entries if d <= as_of)
    span_days = (as_of - first).days + 1
    weeks = max(1.0, min(8.0, span_days / 7))            # pace over the last eight weeks, or all of a short log
    window = dt.timedelta(days=round(weeks * 7))
    recent = sum(h for d, h in entries if as_of - window < d <= as_of)
    pace = recent / weeks
    summary = {'first': first, 'as_of': as_of, 'total': total, 'pace': pace, 'weeks_used': weeks,
               'stop_rule': None}
    if span_days >= 91:                                   # three months of log: the stop rule can be judged
        last13 = sum(h for d, h in entries if as_of - dt.timedelta(days=91) < d <= as_of)
        summary['stop_rule'] = {'hours': last13, 'needed': 0.5 * pledged * 13, 'tripped': last13 < 0.5 * pledged * 13}
    return summary


def projected(summary):
    """Milestones and gates re-dated from the logged total and the recent pace."""
    rows = []
    start = (summary['as_of'].year, summary['as_of'].month)
    items = [(n, h, 0) for n, h in MILESTONES] + list(GATES)
    for name, hours, proving in items:
        left = max(0.0, hours - summary['total'])
        if left == 0 and proving == 0:
            rows.append((name, hours, 0.0, None))
        elif summary['pace'] <= 0:
            rows.append((name, hours, left, 'no hours logged lately'))
        else:
            rows.append((name, hours, left, add_months(*start, months_for(left, summary['pace']) + proving)))
    return rows


def parse_day(text):
    try:
        return dt.date.fromisoformat(text)
    except ValueError:
        raise argparse.ArgumentTypeError('write the day like 2027-04-18')


def parse_start(text):
    try:
        year, month = text.split('-')[:2]
        year, month = int(year), int(month)
        if not 1 <= month <= 12:
            raise ValueError
        return year, month
    except ValueError:
        raise argparse.ArgumentTypeError('write the start month like 2027-04')


def main(argv=None, out=sys.stdout):
    p = argparse.ArgumentParser(description='Turn building hours into dates.')
    p.add_argument('--hours', type=float, default=20.0, help='building hours a week, between you (default 20)')
    p.add_argument('--start', type=parse_start, default=(2027, 4), help='month the building starts (default 2027-04)')
    p.add_argument('--log', help='hours log to project from, such as hours-log.csv')
    p.add_argument('--pledged', type=float, default=20.0, help='hours a week you pledged, for the stop rule (default 20)')
    p.add_argument('--as-of', type=parse_day, help='judge the log as of this day, such as 2027-06-30 (default today)')
    a = p.parse_args(argv)
    if a.hours <= 0:
        p.error('--hours must be more than zero')
    w = out.write

    w(f'At {a.hours:g} building hours a week from {month_name(*a.start)}:\n\n')
    for name, hours, months, when in plan_dates(a.hours, a.start):
        w(f'  {name:<46} {hours:>5,} hours  {months:>3} months  {month_name(*when)}\n')
    w('\nThe gates include time to prove each stage on real shifts: 4 months before Gate 2, 6 before Gate 3.\n')

    if a.log:
        try:
            entries = read_log(a.log)
        except (OSError, ValueError) as e:
            sys.exit(f'Could not read the hours log: {e}')
        if not entries:
            w(f'\n{a.log} has no hours yet.\n')
            return
        today = a.as_of or dt.date.today()
        build_from = dt.date(a.start[0], a.start[1], 1)
        early = [e for e in entries if e[0] < build_from]
        build = entries[len(early):]                     # the entries are in date order
        if early:
            first = early[0][0]
            last = min(max(today, early[-1][0]), build_from - dt.timedelta(days=1))
            total = sum(h for _, h in early)
            weeks = max(1.0, ((last - first).days + 1) / 7)
            w(f'\nBefore the building starts ({first} to {last}): {total:,.0f} hours logged, '
              f'{total / weeks:.1f} a week against {a.pledged:g} pledged.\n'
              'These hours test the pledge. They do not count towards the milestones.\n')
        if not build:
            w(f'\nNo building hours logged yet. Building is set to start in {month_name(*a.start)}; change that with --start.\n')
            return
        s = log_summary(build, a.pledged, as_of=max(today, build[-1][0]))
        w(f'\nFrom the hours log ({s["first"]} to {s["as_of"]}):\n\n')
        w(f'  Logged so far: {s["total"]:,.0f} hours. Recent pace: {s["pace"]:.1f} hours a week over the last {s["weeks_used"]:.0f} weeks.\n\n')
        for name, hours, left, when in projected(s):
            if when is None:
                w(f'  {name:<46} done\n')
            elif isinstance(when, str):
                w(f'  {name:<46} {left:>5,.0f} hours left  {when}\n')
            else:
                w(f'  {name:<46} {left:>5,.0f} hours left  {month_name(*when)}\n')
        rule = s['stop_rule']
        if rule is None:
            w('\nThe stop rule needs three months of log before it can be judged.\n')
        elif rule['tripped']:
            w(f'\nSTOP RULE: {rule["hours"]:,.0f} hours in the last three months is under half the pledge '
              f'({rule["needed"]:,.0f}). The plan says to stop building and refer or resell instead.\n')
        else:
            w(f'\nStop rule: {rule["hours"]:,.0f} hours in the last three months, against a floor of {rule["needed"]:,.0f}. Keep going.\n')


if __name__ == '__main__':
    main()
