"""Draw the roadmap diagram from the words in assets/roadmap.json.

    python3 scripts/roadmap.py                  writes assets/roadmap.svg
    python3 scripts/roadmap.py --widget out.jsx  also writes the code for the diagram in the Claude doc

Edit assets/roadmap.json to change a date or a label, then run this again.
Keep each line short: a phase box has room for about 20 characters.
The script needs Python 3 and no other packages.
"""
import argparse, html, json, pathlib

def esc_jsx(s):
    return s.replace('{', '&#123;').replace('}', '&#125;').replace('<', '&lt;').replace('>', '&gt;')

def widget_code(d):
    parts = []
    parts.append("export default () => { const left = 24, bw = 136, gap = 8, y0 = 76, bh = 152, gy = y0 + bh; const edge = 'var(--cds-chart-axis)', grid = 'var(--cds-chart-grid)', accent = 'var(--cds-chart-categorical-1)', ink = 'var(--cds-text-primary)', quiet = 'var(--cds-text-secondary)'; const bx = k => left + k * (bw + gap), tx = k => bx(k) + 12, gx = k => bx(k) - gap / 2; const band = (k, main) => <g><rect x={bx(k)} y={y0} width={bw} height={bh} rx='8' fill={main ? accent : 'none'} fillOpacity={main ? 0.12 : 1} stroke={main ? accent : edge} strokeWidth={main ? 2 : 1.25}/><line x1={tx(k)} x2={bx(k) + bw - 12} y1={y0 + 54} y2={y0 + 54} stroke={grid}/></g>; const gate = k => <path d={`M${gx(k)} ${gy - 9}l9 9l-9 9l-9 -9z`} fill='var(--cds-surface-1)' stroke={edge} strokeWidth='1.25'/>; ")
    parts.append(f"return <svg viewBox='0 0 760 316' role='img' aria-label='{d['title']}' fontSize='11.5'>")
    parts.append(f"<text data-claude-text-id='title' x='24' y='34' fontSize='15' fontWeight='600' fill={{ink}}>{esc_jsx(d['title'])}</text>")
    parts.append(f"<text data-claude-text-id='subtitle' x='24' y='54' fill={{quiet}}>{esc_jsx(d['subtitle'])}</text>")
    for k, p in enumerate(d['phases']):
        main = 'true' if k == d.get('current', 0) else 'false'
        parts.append(f"<g data-claude-anchor='{p['anchor']}'>{{band({k}, {main})}}")
        parts.append(f"<text data-claude-text-id='p{k}-name' x={{tx({k})}} y={{y0 + 26}} fontSize='13' fontWeight='600' fill={{ink}}>{esc_jsx(p['name'])}</text>")
        parts.append(f"<text data-claude-text-id='p{k}-dates' x={{tx({k})}} y={{y0 + 44}} fill={{quiet}}>{esc_jsx(p['dates'])}</text>")
        for j, (letter, line) in enumerate(zip('abc', p['lines'])):
            parts.append(f"<text data-claude-text-id='p{k}-{letter}' x={{tx({k})}} y={{y0 + {76 + 16 * j}}} fill={{ink}}>{esc_jsx(line)}</text>")
        parts.append(f"<text data-claude-text-id='p{k}-count' x={{tx({k})}} y={{y0 + 136}} fontWeight='600' fill={{ink}}>{esc_jsx(p['count'])}</text></g>")
    for i, g in enumerate(d['gates'], 1):
        parts.append(f"<g data-claude-anchor='gate-{i}'>{{gate({i})}}")
        parts.append(f"<text data-claude-text-id='g{i}-name' x={{gx({i})}} y={{gy + 30}} textAnchor='middle' fontWeight='600' fill={{ink}}>{esc_jsx(g['name'])}</text>")
        parts.append(f"<text data-claude-text-id='g{i}-a' x={{gx({i})}} y={{gy + 46}} textAnchor='middle' fill={{quiet}}>{esc_jsx(g['lines'][0])}</text>")
        parts.append(f"<text data-claude-text-id='g{i}-b' x={{gx({i})}} y={{gy + 62}} textAnchor='middle' fill={{quiet}}>{esc_jsx(g['lines'][1])}</text></g>")
    parts.append("</svg>; };")
    return ''.join(parts)

def standalone_svg(d):
    left, bw, gap, y0, bh = 24, 136, 8, 76, 152
    gy = y0 + bh
    ink, quiet, edge, grid, accent, surface = '#1f2328', '#59636e', '#8c959f', '#d1d9e0', '#0969da', '#ffffff'
    bx = lambda k: left + k * (bw + gap)
    tx = lambda k: bx(k) + 12
    gx = lambda k: bx(k) - gap / 2
    e = html.escape
    o = []
    o.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 316" width="760" height="316" role="img" aria-label="{e(d["title"])}" font-family="-apple-system, BlinkMacSystemFont, \'Segoe UI\', Helvetica, Arial, sans-serif" font-size="11.5">')
    o.append(f'  <title>{e(d["title"])}</title>')
    o.append(f'  <rect width="760" height="316" rx="10" fill="{surface}"/>')
    o.append(f'  <text x="24" y="34" font-size="15" font-weight="600" fill="{ink}">{e(d["title"])}</text>')
    o.append(f'  <text x="24" y="54" fill="{quiet}">{e(d["subtitle"])}</text>')
    for k, p in enumerate(d['phases']):
        main = k == d.get('current', 0)
        o.append(f'  <g id="{p["anchor"]}">')
        if main:
            o.append(f'    <rect x="{bx(k)}" y="{y0}" width="{bw}" height="{bh}" rx="8" fill="{accent}" fill-opacity="0.12" stroke="{accent}" stroke-width="2"/>')
        else:
            o.append(f'    <rect x="{bx(k)}" y="{y0}" width="{bw}" height="{bh}" rx="8" fill="none" stroke="{edge}" stroke-width="1.25"/>')
        o.append(f'    <line x1="{tx(k)}" x2="{bx(k) + bw - 12}" y1="{y0 + 54}" y2="{y0 + 54}" stroke="{grid}"/>')
        o.append(f'    <text x="{tx(k)}" y="{y0 + 26}" font-size="13" font-weight="600" fill="{ink}">{e(p["name"])}</text>')
        o.append(f'    <text x="{tx(k)}" y="{y0 + 44}" fill="{quiet}">{e(p["dates"])}</text>')
        for j, line in enumerate(p['lines']):
            o.append(f'    <text x="{tx(k)}" y="{y0 + 76 + 16 * j}" fill="{ink}">{e(line)}</text>')
        o.append(f'    <text x="{tx(k)}" y="{y0 + 136}" font-weight="600" fill="{ink}">{e(p["count"])}</text>')
        o.append('  </g>')
    for i, g in enumerate(d['gates'], 1):
        x = gx(i)
        xs = f'{x:g}'
        o.append(f'  <g id="gate-{i}">')
        o.append(f'    <path d="M{xs} {gy - 9}l9 9l-9 9l-9 -9z" fill="{surface}" stroke="{edge}" stroke-width="1.25"/>')
        o.append(f'    <text x="{xs}" y="{gy + 30}" text-anchor="middle" font-weight="600" fill="{ink}">{e(g["name"])}</text>')
        o.append(f'    <text x="{xs}" y="{gy + 46}" text-anchor="middle" fill="{quiet}">{e(g["lines"][0])}</text>')
        o.append(f'    <text x="{xs}" y="{gy + 62}" text-anchor="middle" fill="{quiet}">{e(g["lines"][1])}</text>')
        o.append('  </g>')
    o.append('</svg>')
    return '\n'.join(o) + '\n'

if __name__ == '__main__':
    root = pathlib.Path(__file__).resolve().parent.parent
    ap = argparse.ArgumentParser(description='Draw the roadmap diagram.')
    ap.add_argument('--data', default=str(root / 'assets' / 'roadmap.json'), help='the words and dates (default: assets/roadmap.json)')
    ap.add_argument('--svg', default=str(root / 'assets' / 'roadmap.svg'), help='where to write the image (default: assets/roadmap.svg)')
    ap.add_argument('--widget', help='also write the doc widget code to this file')
    args = ap.parse_args()
    d = json.loads(pathlib.Path(args.data).read_text(encoding='utf-8'))
    pathlib.Path(args.svg).write_text(standalone_svg(d), encoding='utf-8')
    print('wrote', args.svg)
    if args.widget:
        pathlib.Path(args.widget).write_text(widget_code(d), encoding='utf-8')
        print('wrote', args.widget)
