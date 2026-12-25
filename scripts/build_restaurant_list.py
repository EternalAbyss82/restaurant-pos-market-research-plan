#!/usr/bin/env python3
"""Rebuild data/denver-sushi-japanese-restaurants.csv from the raw map records.

Run from anywhere:  python3 scripts/build_restaurant_list.py

The raw records are Overture Maps places in the categories japanese_restaurant
and sushi_restaurant, for a box around Denver and Boulder. This script

1. drops records with a confidence under 0.5,
2. sorts each place into a group by words in its name (the lists below),
3. merges duplicate listings of one place, and
4. flags different names that share one street address.

The name lists are judgment calls. Edit them if you know a place better than
the map does, then run the script again.
"""
import collections
import csv
import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw" / "overture-places-denver-sushi-japanese.json"
OUT = ROOT / "data" / "denver-sushi-japanese-restaurants.csv"

MIN_CONFIDENCE = 0.5

# Sushi counters inside grocery stores.
KIOSK = ['snowfox', 'zenshi', 'jfe sushi', 'hissho', 'afc sushi', 'kikka', 'genji', "lucky's market", 'whole foods']
# National chains and groups based outside Colorado.
CHAIN = ["tokyo joe", 'teriyaki madness', 'benihana', 'sarku japan', 'kura revolving', 'blue sushi sake grill', 'gyu-kaku', 'jinya', 'hibachi-san',
         'uchi denver', 'uchiko', 'matsuhisa', 'bamboo sushi', 'sushi by scratch']
# Places the map labels Japanese that look like something else.
NOTJP = ['malee thai', 'discount commodity', 'ichigo matcha', 'green rush cafe', 'yummy hot pot', 'chi lin asian', 'aplebes', "a'plebes", 'hangang ramen']
# Counter service: teriyaki, hibachi express, poke and bowls.
QUICK_PAT = [r'teri+y?aki', r'teryaki', r'\bexpress\b', r'\btokyo bowl\b', r'\btokyo san bowl\b', r'^bibi poke', r'^poke 303', r'^poke concept', r'rice n roll',
             r'grab & go', r'roll & go', r'sushi burrito', r'motomaki', r'^5280 hibachi', r'^sizzling hibachi', r'^hibachi ko', r'kokoro restaurant', r'sip n slurp']
RAMEN_PAT = [r'ramen', r'noodle', r'^menya (aurora|on havana)', r'^uncle$']
SUSHI_WORD = r'sushi|temaki|maki\b|nori\b|omakase'

# Words too common to prove that two listings are the same place.
STOP = {'sushi', 'japanese', 'restaurant', 'ramen', 'and', 'the', 'bar', 'grill', 'cuisine', 'hibachi', 'izakaya', 'poke', 'of', 'at', 'denver', 'aurora', 'co',
        'asian', 'bistro', 'express', 'steakhouse', 'lounge', 'downtown', 'house', 'kitchen'}

ORDER = {'sushi_japanese': 0, 'ramen': 1, 'counter': 2, 'chain': 3, 'kiosk': 4, 'not_japanese': 5}
LABEL = {'sushi_japanese': '1 Sushi or Japanese restaurant (target)', 'ramen': '2 Ramen or noodle shop',
         'counter': '3 Counter service (teriyaki, hibachi express, poke, bowls)', 'chain': '4 Chain or out-of-state group',
         'kiosk': '5 Grocery-store sushi counter', 'not_japanese': '6 Probably not Japanese (map label looks wrong)'}
BOULDER_SIDE = {'boulder', 'longmont', 'lafayette', 'louisville', 'superior', 'erie', 'niwot', 'lyons', 'firestone', 'frederick', 'dacono'}


def low(s):
    return re.sub(r'\s+', ' ', (s or '').strip().lower())


def segment(r):
    n = low(r['name'])
    if any(k in n for k in KIOSK):
        return 'kiosk'
    if any(k in n for k in CHAIN):
        return 'chain'
    if any(k in n for k in NOTJP):
        return 'not_japanese'
    if any(re.search(p, n) for p in QUICK_PAT):
        return 'counter'
    if any(re.search(p, n) for p in RAMEN_PAT) and not re.search(SUSHI_WORD, n):
        return 'ramen'
    return 'sushi_japanese'


def addr_key(r):
    """Street number plus the first word of the street name."""
    m = re.match(r'(\d+)\s+(.*)', low(r['address']))
    if not m:
        return None
    rest = re.sub(r'\b(north|south|east|west|n|s|e|w)\b\.?', '', m.group(2))
    toks = re.findall(r'[a-z0-9]+', rest)
    return m.group(1) + ' ' + (toks[0] if toks else '')


def name_toks(r):
    return {t for t in re.findall(r'[a-z0-9]+', low(r['name'])) if t not in STOP and len(t) > 1}


def phone_key(r):
    p = re.sub(r'\D', '', r['phone'] or '')
    return p[-10:] if len(p) >= 10 else None


def dist_m(a, b):
    dy = (a['lat'] - b['lat']) * 111320
    dx = (a['lon'] - b['lon']) * 111320 * math.cos(math.radians(39.75))
    return math.hypot(dx, dy)


def format_phone(ph):
    m = re.sub(r'\D', '', ph or '')
    if len(m) == 11 and m.startswith('1'):
        return f'({m[1:4]}) {m[4:7]}-{m[7:]}'
    if len(m) == 10:
        return f'({m[0:3]}) {m[3:6]}-{m[6:]}'
    return ph or ''


def main():
    recs = json.loads(RAW.read_text(encoding='utf-8'))['records']
    for r in recs:
        r['segment'] = segment(r)
        r['conf'] = r['conf'] or 0
    kept = [r for r in recs if r['conf'] >= MIN_CONFIDENCE]

    # Merge duplicate listings, keeping the one the map is most confident about.
    # Grocery counters merge within 120 m. Other places merge on the same phone
    # number within 150 m, or a shared distinctive name word within 60 m.
    kept.sort(key=lambda r: -r['conf'])
    uniq = []
    for r in kept:
        hit = None
        for u in uniq:
            d = dist_m(u, r)
            if u['segment'] == 'kiosk' or r['segment'] == 'kiosk':
                if u['segment'] == r['segment'] == 'kiosk' and d < 120:
                    hit = u
                    break
                continue
            if phone_key(r) and phone_key(r) == phone_key(u) and d < 150:
                hit = u
                break
            if d < 60 and (name_toks(r) & name_toks(u)):
                hit = u
                break
        if hit:
            hit.setdefault('aka', []).append(r['name'])
        else:
            uniq.append(r)

    # Flag different names at one street address. One of them is often a
    # renamed or closed listing, so these are kept and marked, not merged.
    nk = [r for r in uniq if r['segment'] != 'kiosk']
    for i, r in enumerate(nk):
        for u in nk[:i]:
            if addr_key(r) and addr_key(r) == addr_key(u) and low(r['postcode'])[:5] == low(u['postcode'])[:5] and dist_m(u, r) < 150:
                r.setdefault('shares', []).append(u['name'])
                u.setdefault('shares_lower', []).append(r['name'])

    rows = sorted(uniq, key=lambda r: (ORDER[r['segment']], low(r['locality']), low(r['name'])))
    with open(OUT, 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.writer(f)
        w.writerow(['group', 'name', 'also_listed_as', 'address', 'city', 'zip', 'phone', 'website', 'map_category', 'map_confidence', 'check_first',
                    'latitude', 'longitude'])
        for r in rows:
            note = ''
            if r.get('shares'):
                note = 'Same address as ' + '; '.join(sorted(set(r['shares']))) + ' (may be a renamed or closed listing)'
            elif r.get('shares_lower'):
                note = 'Same address as ' + '; '.join(sorted(set(r['shares_lower'])))
            aka = '; '.join(sorted(set(a.strip() for a in r.get('aka', []) if low(a) != low(r['name']))))
            w.writerow([LABEL[r['segment']], r['name'].strip(), aka, r['address'] or '', r['locality'] or '', (r['postcode'] or '')[:5],
                        format_phone(r['phone']), r['website'] or '', r['category'], f"{r['conf']:.2f}", note, f"{r['lat']:.5f}", f"{r['lon']:.5f}"])

    seg = collections.Counter(r['segment'] for r in uniq)
    core = [r for r in uniq if r['segment'] == 'sushi_japanese']
    strict = [r for r in core if not r.get('shares')]
    boulder = sum(1 for r in core if low(r['locality']) in BOULDER_SIDE)
    print(f'{len(recs)} raw records, {len(kept)} with confidence of {MIN_CONFIDENCE} or more, {len(uniq)} unique places')
    for key in sorted(ORDER, key=ORDER.get):
        print(f'  {seg[key]:4d}  {LABEL[key]}')
    print(f'Target group: {len(core)} places, or {len(strict)} if later listings at a shared address are dropped')
    print(f'Target group by side: {len(core) - boulder} Denver side, {boulder} Boulder side')
    print(f'Wrote {len(rows)} rows to {OUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
