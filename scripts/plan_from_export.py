"""Turn a Markdown export of the plan doc into plan.md.

    python3 scripts/plan_from_export.py EXPORT.md            writes plan.md in the repository root
    python3 scripts/plan_from_export.py EXPORT.md OUT.md      writes somewhere else

The plan is written in a Claude doc and exported as Markdown. The export
cannot carry the doc's chart or diagram, so this script:
  - removes the author's name from the byline, because the repository is public
  - replaces the chart placeholder with a table of the same numbers
  - replaces the diagram placeholder with the image assets/roadmap.svg
  - turns links into this repository into relative links, so they work in any copy
The script needs Python 3 and no other packages.
"""
import pathlib, re, sys
if len(sys.argv) < 2:
    sys.exit(__doc__)
src = sys.argv[1]
dst = sys.argv[2] if len(sys.argv) > 2 else str(pathlib.Path(__file__).resolve().parent.parent / 'plan.md')
CHART_ROWS = [('Clover (Fiserv)', 20), ('Toast', 17), ('Square (Block)', 13), ('Global Payments', 11), ('All other systems', 39)]
lines = open(src, encoding='utf-8').read().split('\n')
notes = []
for i, l in enumerate(lines[:6]):
    if '·' in l and '@' in l:
        lines[i] = re.sub(r'\s*·\s*@.*$', '', l); notes.append('byline name removed')
def drop_dump(i):
    """Delete the text dump that follows a placeholder at line i (blank line, then one paragraph)."""
    j = i + 1
    while j < len(lines) and not lines[j].strip(): j += 1
    k = j
    while k < len(lines) and lines[k].strip(): k += 1
    dumped = lines[j:k]
    del lines[i + 1:k]
    return dumped
i = 0
while i < len(lines):
    m = re.match(r'^\*(Chart|Diagram): (.*) \((.*)\)\*$', lines[i])
    if m:
        kind, title, cap = m.groups()
        dumped = drop_dump(i)
        if kind == 'Chart':
            sub = dumped[0].rstrip('\\') if dumped else ''
            src_note = cap.split(' · ')[0]
            new = [f'**{title}**', '', '| Vendor | Share of POS card processing |', '| --- | --- |'] + [f'| {v} | {s}% |' for v, s in CHART_ROWS] + ['', f'*{sub}. {src_note}.*']
            notes.append('chart replaced by a table')
        else:
            parts = cap.split(' · ')
            caption = parts[0][0].upper() + parts[0][1:] + ': ' + '. '.join(p[0].upper() + p[1:] for p in parts[1:]) + '.'
            new = [f'![{title}](assets/roadmap.svg)', '', f'*{caption}*']
            notes.append('diagram replaced by an image; dumped lines: %d' % len(dumped))
        lines[i:i + 1] = new
        i += len(new)
    else:
        i += 1
text = '\n'.join(lines)
if not text.endswith('\n'): text += '\n'
HERE = r'\]\(https://github\.com/[^/\s)]+/restaurant-pos-market-research-plan/'
text, folders = re.subn(HERE + r'tree/main/([^)\s]*?)/?\)', r'](\1/)', text)
text, files = re.subn(HERE + r'blob/main/([^)\s]*)\)', r'](\1)', text)
if folders + files:
    notes.append('%d links into this repository made relative' % (folders + files))
open(dst, 'w', encoding='utf-8').write(text)
print('; '.join(notes))
print('lines', len(lines), 'bytes', len(text.encode()))
