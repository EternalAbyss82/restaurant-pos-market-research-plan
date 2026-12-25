#!/usr/bin/env python3
"""Print a kitchen ticket on a receipt printer over the network.

Half of the weekend prototype: prove that your kitchen printer prints the
ticket you need, in the languages your kitchen reads. It speaks ESC/POS, the
command set most receipt printers understand, to the printer's port 9100.

    python3 print_ticket.py --dry-run ticket.bin
        Build the ticket and write the bytes to a file. No printer needed.

    python3 print_ticket.py --host 192.168.1.87
        Print the sample ticket in text mode, in English only.

    python3 print_ticket.py --host 192.168.1.87 --kitchen ja --mode image
        Add Japanese names and print the ticket as a picture. This works on
        any printer in any language, and needs the Pillow package.

    python3 print_ticket.py --host 192.168.1.87 --kitchen zh --mode text --encoding gb18030
        Add Chinese names and print in text mode. This works only on a printer
        that has a Chinese font built in.

    python3 print_ticket.py --kitchen ja --mode image --preview ticket.png
        Save the picture that image mode would print, to look at on screen.

Other options: --width 58 for narrow paper, --port, --ticket FILE.json for
your own ticket, --font FILE for image mode, --no-cut.

Text mode needs Python 3.8 or later and nothing else. Image mode also needs
Pillow (python3 -m pip install pillow) and a font that has your characters.
"""
import argparse
import codecs
import json
import socket
import sys
import unicodedata

ESC, GS, FS = b'\x1b', b'\x1d', b'\x1c'
INIT = ESC + b'@'
LEFT, CENTER = ESC + b'a\x00', ESC + b'a\x01'
BOLD_ON, BOLD_OFF = ESC + b'E\x01', ESC + b'E\x00'
NORMAL, TALL, BIG = GS + b'!\x00', GS + b'!\x01', GS + b'!\x11'
INVERT_ON, INVERT_OFF = GS + b'B\x01', GS + b'B\x00'
CJK_ON, CJK_OFF = FS + b'&', FS + b'.'
SHIFT_JIS = FS + b'C\x01'
FEED_AND_CUT = ESC + b'd\x04' + GS + b'V\x42\x00'
FEED_ONLY = ESC + b'd\x06'

DOTS = {80: 576, 58: 384}       # printable dots across, at 203 dots an inch
COLUMNS = {80: 48, 58: 32}      # characters across at normal size
TWO_BYTE = ('gb18030', 'gbk', 'gb2312', 'big5', 'shift_jis', 'cp932', 'euc_kr', 'cp949')   # Chinese, Japanese, Korean

# A made-up ticket. The second-language names are samples: replace them with
# what your own kitchen writes.
SAMPLE = {
    'station': 'SUSHI BAR',
    'order': '#0147',
    'table': 'Table 12',
    'server': 'Server: A',
    'time': 'Fri 7:42 PM',
    'items': [
        {'qty': 2, 'name': 'Salmon nigiri', 'ja': 'サーモン握り', 'zh': '三文鱼握寿司', 'mods': ['no wasabi']},
        {'qty': 1, 'name': 'Spicy tuna roll', 'ja': 'スパイシーツナロール', 'zh': '辣金枪鱼卷', 'mods': []},
        {'qty': 1, 'name': 'Sashimi, 12 pieces', 'ja': '刺身盛り合わせ 12切れ', 'zh': '刺身拼盘 12片',
         'mods': ['yellowtail in place of mackerel']},
    ],
    'allergy': 'ALLERGY: SHELLFISH (seat 3)',
    'note': 'Hot kitchen has 2 items for this table',
}


def width_of(text):
    """Columns a string takes on paper. Chinese, Japanese and Korean characters take two."""
    return sum(2 if unicodedata.east_asian_width(c) in ('W', 'F') else 1 for c in text)


def wrap(text, columns):
    """Break text into lines no wider than the paper, at spaces where it can. Indented text stays indented."""
    indent = text[:len(text) - len(text.lstrip(' '))]
    room = max(4, columns - len(indent))
    lines, line = [], ''
    for word in text[len(indent):].split(' '):
        candidate = word if not line else line + ' ' + word
        if width_of(candidate) <= room:
            line = candidate
            continue
        if line:
            lines.append(line)
        line = ''
        for ch in word:                      # a single word wider than the paper, or text with no spaces
            if width_of(line + ch) > room:
                lines.append(line)
                line = ''
            line += ch
    lines.append(line)
    return [indent + part for part in lines]


def to_bytes(text, encoding):
    """Text as the printer expects it. A character the encoding cannot send in one or two bytes becomes '?'."""
    out = bytearray()
    for ch in text:
        try:
            sent = ch.encode(encoding)
        except UnicodeEncodeError:
            sent = b'?'
        out += sent if len(sent) <= 2 else b'?'
    return bytes(out)


def cannot_send(ticket, kitchen, encoding):
    """The characters on the ticket that text mode would have to print as '?'."""
    text = ''.join(str(ticket.get(key) or '') for key in ('station', 'order', 'table', 'server', 'time', 'allergy', 'note'))
    text += ''.join(line for item in ticket['items'] for _, line in item_lines(item, kitchen))
    missing = []
    for ch in text:
        if ch != '?' and to_bytes(ch, encoding) == b'?' and ch not in missing:
            missing.append(ch)
    return missing


def item_lines(item, kitchen):
    """The lines for one item: its name, its kitchen-language name and its changes."""
    lines = [('item', f"{item['qty']} x {item['name']}")]
    if kitchen and item.get(kitchen):
        lines.append(('item', f"    {item[kitchen]}"))
    lines += [('mod', f"    - {m}") for m in item.get('mods', [])]
    return lines


def text_ticket(ticket, paper=80, kitchen=None, encoding='cp437', cut=True):
    """The ticket as ESC/POS text commands. The printer's own fonts draw the letters."""
    columns = COLUMNS[paper]
    encoding = codecs.lookup(encoding).name               # one spelling for each: 'shift_jis', 'gb18030', ...
    cjk = encoding in TWO_BYTE
    out = bytearray(INIT)
    if cjk:
        out += CJK_ON
        if encoding in ('shift_jis', 'cp932'):
            out += SHIFT_JIS

    def line(text, style=NORMAL, bold=False, per_line=columns):
        for part in wrap(text, per_line):
            out.extend(style + (BOLD_ON if bold else BOLD_OFF) + to_bytes(part, encoding) + b'\n')

    out += CENTER
    line(ticket['station'], BIG, bold=True, per_line=columns // 2)
    line(f"{ticket.get('order', '')}  {ticket.get('table', '')}".strip(), BIG, bold=True, per_line=columns // 2)
    out += LEFT
    line(f"{ticket.get('time', '')}   {ticket.get('server', '')}".strip())
    line('-' * columns)
    for item in ticket['items']:
        for kind, text in item_lines(item, kitchen):
            line(text, TALL if kind == 'item' else NORMAL, bold=kind == 'item')
    line('-' * columns)
    if ticket.get('allergy'):
        flag = ' ' + ticket['allergy'] + ' '
        fits_big = width_of(flag) <= columns // 2          # big letters take two columns each
        out += CENTER + INVERT_ON
        line(flag, BIG if fits_big else TALL, bold=True, per_line=columns // 2 if fits_big else columns)
        out += INVERT_OFF + LEFT
    if ticket.get('note'):
        line(ticket['note'])
    out += NORMAL + BOLD_OFF
    if cjk:
        out += CJK_OFF
    out += FEED_AND_CUT if cut else FEED_ONLY
    return bytes(out)


FONT_PLACES = (
    # macOS
    '/System/Library/Fonts/PingFang.ttc', '/System/Library/Fonts/Hiragino Sans GB.ttc',
    '/System/Library/Fonts/ヒラギノ角ゴシック W6.ttc', '/Library/Fonts/Arial Unicode.ttf',
    # Windows
    'C:/Windows/Fonts/msyhbd.ttc', 'C:/Windows/Fonts/msyh.ttc', 'C:/Windows/Fonts/YuGothB.ttc', 'C:/Windows/Fonts/msgothic.ttc',
    # Linux
    '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
    '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', '/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf',
)


def find_font(path=None):
    import os
    if path:
        if not os.path.exists(path):
            raise FileNotFoundError(f'The font file {path} was not found.')
        return path
    for place in FONT_PLACES:
        if os.path.exists(place):
            return place
    raise FileNotFoundError('No font with Chinese and Japanese characters was found. Give one with --font FILE.')


def ticket_image(ticket, paper=80, kitchen=None, font_path=None):
    """The ticket drawn as a black-and-white picture, as wide as the paper."""
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        raise SystemExit('Image mode needs the Pillow package. Install it with: python3 -m pip install pillow')
    dots = DOTS[paper]
    path = find_font(font_path)
    scale = dots / 576
    big, mid, small = (ImageFont.truetype(path, round(s * scale)) for s in (52, 38, 26))
    margin = 8
    measure = ImageDraw.Draw(Image.new('L', (dots, 10)))

    def fit(text, font):
        """Break text so that each line fits the paper in this font."""
        lines, line = [], ''
        for ch in text:
            if line and measure.textlength(line + ch, font=font) > dots - 2 * margin:
                space = line.rfind(' ')
                if space > 0 and ch != ' ':
                    lines.append(line[:space])
                    line = line[space + 1:]
                else:
                    lines.append(line)
                    line = ''
            line += ch
        return lines + [line]

    rows = []                                             # (text, font, centered, inverted)
    rows.append((ticket['station'], big, True, False))
    rows.append((f"{ticket.get('order', '')}  {ticket.get('table', '')}".strip(), big, True, False))
    rows.append((f"{ticket.get('time', '')}   {ticket.get('server', '')}".strip(), small, False, False))
    rows.append(None)
    for item in ticket['items']:
        for kind, text in item_lines(item, kitchen):
            rows.append((text, mid if kind == 'item' else small, False, False))
    rows.append(None)
    if ticket.get('allergy'):
        rows.append((ticket['allergy'], mid, True, True))
    if ticket.get('note'):
        rows.append((ticket['note'], small, False, False))

    laid = []                                             # (y, height, text, font, centered, inverted)
    y = margin
    for row in rows:
        if row is None:
            laid.append((y + 6, 3, None, None, False, False))
            y += 16
            continue
        text, font, centered, inverted = row
        for part in fit(text, font):
            height = round(font.size * 1.3)
            laid.append((y, height, part, font, centered, inverted))
            y += height
    image = Image.new('L', (dots, y + margin), 255)
    draw = ImageDraw.Draw(image)
    for top, height, text, font, centered, inverted in laid:
        if text is None:
            draw.rectangle([margin, top, dots - margin, top + height - 1], fill=0)
            continue
        if inverted:
            draw.rectangle([0, top, dots, top + height], fill=0)
        x = (dots - measure.textlength(text, font=font)) / 2 if centered else margin
        draw.text((x, top + round(font.size * 0.08)), text, font=font, fill=255 if inverted else 0)
    return image.point(lambda p: 0 if p < 128 else 255).convert('1')


def raster(image, cut=True, band=255):
    """A black-and-white picture as ESC/POS raster commands, sent in bands of rows."""
    width, height = image.size
    if width % 8:
        raise ValueError('The picture must be a multiple of 8 dots wide.')
    row_bytes = width // 8
    pixels = image.convert('1').tobytes()                 # one bit a dot, a set bit is white
    data = bytes(b ^ 0xFF for b in pixels)                # the printer wants a set bit to be black
    out = bytearray(INIT)
    for top in range(0, height, band):
        rows = min(band, height - top)
        out += GS + b'v0\x00' + bytes([row_bytes % 256, row_bytes // 256, rows % 256, rows // 256])
        out += data[top * row_bytes:(top + rows) * row_bytes]
    out += FEED_AND_CUT if cut else FEED_ONLY
    return bytes(out)


def send(data, host, port=9100, timeout=5.0):
    """Send bytes to a network printer."""
    with socket.create_connection((host, port), timeout=timeout) as s:
        s.sendall(data)


def main(argv=None):
    p = argparse.ArgumentParser(description='Print a kitchen ticket on a receipt printer over the network.')
    p.add_argument('--host', help="the printer's address on your network, such as 192.168.1.87")
    p.add_argument('--port', type=int, default=9100, help='the printer port (default 9100)')
    p.add_argument('--mode', choices=('text', 'image'), default='text', help="text uses the printer's fonts; image prints a picture")
    p.add_argument('--kitchen', choices=('ja', 'zh'), help='add Japanese or Chinese names to each item')
    p.add_argument('--encoding', default='cp437', help='text mode: how characters are sent (cp437, gb18030, big5, shift_jis, euc_kr)')
    p.add_argument('--width', type=int, choices=(80, 58), default=80, help='paper width in millimetres (default 80)')
    p.add_argument('--ticket', help='a JSON file with your own ticket, shaped like the sample in this script')
    p.add_argument('--font', help='image mode: a font file that has your characters')
    p.add_argument('--no-cut', action='store_true', help='feed the paper but do not cut it')
    p.add_argument('--dry-run', metavar='FILE', help='write the bytes to FILE and do not print')
    p.add_argument('--preview', metavar='FILE.png', help='image mode: save the picture and do not print')
    a = p.parse_args(argv)

    ticket = SAMPLE
    if a.ticket:
        with open(a.ticket, encoding='utf-8') as f:
            ticket = json.load(f)
    if a.preview and a.mode != 'image':
        p.error('--preview goes with --mode image')
    try:
        codecs.lookup(a.encoding)
    except LookupError:
        p.error(f'Python does not know the encoding "{a.encoding}". Try cp437, gb18030, big5, shift_jis or euc_kr.')
    if a.mode == 'image':
        image = ticket_image(ticket, a.width, a.kitchen, a.font)
        if a.preview:
            image.save(a.preview)
            print(f'Saved the picture to {a.preview}: {image.size[0]} dots wide, {image.size[1]} tall.')
            return
        data = raster(image, cut=not a.no_cut)
    else:
        missing = cannot_send(ticket, a.kitchen, a.encoding)
        if missing:
            print(f'Note: {a.encoding} cannot send {len(missing)} of the characters on this ticket, so they will print as question marks: '
                  f'{"".join(missing)}\n      Try another --encoding if the printer has the font, or use --mode image.', file=sys.stderr)
        data = text_ticket(ticket, a.width, a.kitchen, a.encoding, cut=not a.no_cut)

    if a.dry_run:
        with open(a.dry_run, 'wb') as f:
            f.write(data)
        print(f'Wrote {len(data):,} bytes to {a.dry_run}. Nothing was printed.')
        return
    if not a.host:
        p.error('give the printer address with --host, or use --dry-run FILE')
    try:
        send(data, a.host, a.port)
    except OSError as e:
        sys.exit(f'Could not reach the printer at {a.host}:{a.port}: {e}')
    print(f'Sent {len(data):,} bytes to {a.host}:{a.port}.')


if __name__ == '__main__':
    main()
