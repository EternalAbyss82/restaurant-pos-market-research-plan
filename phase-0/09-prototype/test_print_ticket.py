"""Tests for print_ticket.py. A small server on this computer stands in for the printer.

    python3 -m unittest discover -s phase-0/09-prototype -p "test_*.py"

The picture tests are skipped when Pillow or a suitable font is missing.
"""
import contextlib
import io
import os
import socket
import sys
import tempfile
import threading
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import print_ticket as pt  # noqa: E402

try:
    from PIL import Image
    pt.find_font()
    CAN_DRAW = True
except Exception:                      # no Pillow, or no font with the characters
    CAN_DRAW = False


def run_main(argv):
    """Run the command and return what it printed."""
    printed = io.StringIO()
    with contextlib.redirect_stdout(printed), contextlib.redirect_stderr(printed):
        pt.main(argv)
    return printed.getvalue()


def decode_raster(data):
    """Turn raster commands back into rows of bytes, to compare with the picture sent."""
    assert data.startswith(pt.INIT)
    pos, rows, row_bytes = len(pt.INIT), [], None
    while data[pos:pos + 4] == pt.GS + b'v0\x00':
        row_bytes = data[pos + 4] + 256 * data[pos + 5]
        count = data[pos + 6] + 256 * data[pos + 7]
        pos += 8
        for _ in range(count):
            rows.append(data[pos:pos + row_bytes])
            pos += row_bytes
    return row_bytes, rows, data[pos:]


class Text(unittest.TestCase):
    def test_plain_english_ticket(self):
        data = pt.text_ticket(pt.SAMPLE)
        self.assertTrue(data.startswith(pt.INIT))
        self.assertTrue(data.endswith(pt.FEED_AND_CUT))
        for words in (b'SUSHI BAR', b'#0147  Table 12', b'2 x Salmon nigiri', b'    - no wasabi', b'Hot kitchen has 2 items'):
            self.assertIn(words, data)
        self.assertNotIn(pt.CJK_ON, data)

    def test_the_allergy_line_is_tall_bold_inverted_and_on_one_line(self):
        data = pt.text_ticket(pt.SAMPLE)
        flagged = data[data.index(pt.INVERT_ON):data.index(pt.INVERT_OFF)]
        self.assertIn(pt.TALL + pt.BOLD_ON + b' ALLERGY: SHELLFISH (seat 3) \n', flagged)
        self.assertEqual(flagged.count(b'\n'), 1)

    def test_a_short_allergy_line_is_printed_big(self):
        ticket = dict(pt.SAMPLE, allergy='ALLERGY: NUTS')
        data = pt.text_ticket(ticket)
        flagged = data[data.index(pt.INVERT_ON):data.index(pt.INVERT_OFF)]
        self.assertIn(pt.BIG + pt.BOLD_ON + b' ALLERGY: NUTS \n', flagged)

    def test_long_changes_stay_indented_when_they_wrap(self):
        ticket = dict(pt.SAMPLE, items=[{'qty': 1, 'name': 'Roll', 'mods': ['yellowtail in place of mackerel, sauce on the side']}])
        data = pt.text_ticket(ticket, paper=58)
        self.assertIn(b'    - yellowtail in place of\n', data)
        self.assertIn(b'    mackerel, sauce on the side\n', data)

    def test_chinese_names_in_text_mode(self):
        data = pt.text_ticket(pt.SAMPLE, kitchen='zh', encoding='gb18030')
        self.assertTrue(data.startswith(pt.INIT + pt.CJK_ON))
        self.assertIn('三文鱼握寿司'.encode('gb18030'), data)
        self.assertTrue(data.endswith(pt.CJK_OFF + pt.FEED_AND_CUT))

    def test_japanese_names_in_text_mode(self):
        data = pt.text_ticket(pt.SAMPLE, kitchen='ja', encoding='shift_jis')
        self.assertTrue(data.startswith(pt.INIT + pt.CJK_ON + pt.SHIFT_JIS))
        self.assertIn('サーモン握り'.encode('shift_jis'), data)

    def test_japanese_names_also_fit_the_chinese_encoding(self):
        data = pt.text_ticket(pt.SAMPLE, kitchen='ja', encoding='gb18030')
        self.assertIn('刺身盛り合わせ'.encode('gb18030'), data)
        self.assertNotIn(b'?', data)

    def test_a_printer_without_the_characters_gets_question_marks_not_a_crash(self):
        data = pt.text_ticket(pt.SAMPLE, kitchen='ja', encoding='cp437')
        self.assertIn(b'    ??????', data)

    def test_spellings_of_an_encoding_are_treated_alike(self):
        for name in ('shift_jis', 'Shift-JIS', 'sjis'):
            self.assertTrue(pt.text_ticket(pt.SAMPLE, kitchen='ja', encoding=name).startswith(pt.INIT + pt.CJK_ON + pt.SHIFT_JIS), name)
        self.assertTrue(pt.text_ticket(pt.SAMPLE, encoding='EUC-KR').startswith(pt.INIT + pt.CJK_ON + pt.CENTER))

    def test_a_character_that_needs_four_bytes_is_not_sent(self):
        # A printer in two-byte mode would print four bytes as two wrong characters.
        self.assertEqual(len('𠮷'.encode('gb18030')), 4)
        self.assertEqual(pt.to_bytes('𠮷野家', 'gb18030'), b'?' + '野家'.encode('gb18030'))

    def test_the_characters_that_cannot_be_sent_are_listed(self):
        self.assertEqual(pt.cannot_send(pt.SAMPLE, None, 'cp437'), [])
        self.assertEqual(pt.cannot_send(pt.SAMPLE, 'ja', 'gb18030'), [])
        self.assertEqual(pt.cannot_send(pt.SAMPLE, 'ja', 'shift_jis'), [])
        self.assertEqual(pt.cannot_send(pt.SAMPLE, 'zh', 'gb2312'), [])
        self.assertEqual(pt.cannot_send(pt.SAMPLE, 'ja', 'gb2312'), ['ー'])          # the long-vowel mark came later, in GBK
        self.assertEqual(''.join(pt.cannot_send(pt.SAMPLE, 'zh', 'big5')), '鱼寿枪盘')  # simplified characters
        self.assertEqual(''.join(pt.cannot_send(pt.SAMPLE, 'zh', 'cp437')), '三文鱼握寿司辣金枪卷刺身拼盘片')

    def test_no_cut(self):
        self.assertTrue(pt.text_ticket(pt.SAMPLE, cut=False).endswith(pt.FEED_ONLY))


class Wrapping(unittest.TestCase):
    def test_wide_characters_count_double(self):
        self.assertEqual(pt.width_of('abc'), 3)
        self.assertEqual(pt.width_of('刺身'), 4)
        self.assertEqual(pt.width_of('サーモン握り x2'), 15)

    def test_lines_fit_the_paper(self):
        text = 'yellowtail in place of mackerel, sauce on the side, cut in eight'
        for columns in (48, 32, 24, 16):
            lines = pt.wrap(text, columns)
            self.assertTrue(all(pt.width_of(line) <= columns for line in lines), (columns, lines))
            self.assertEqual(' '.join(lines), text)

    def test_text_with_no_spaces_is_still_broken(self):
        lines = pt.wrap('刺身盛り合わせ' * 4, 16)
        self.assertTrue(all(pt.width_of(line) <= 16 for line in lines))
        self.assertEqual(''.join(lines), '刺身盛り合わせ' * 4)

    def test_narrow_paper_keeps_every_line_inside_32_columns(self):
        data = pt.text_ticket(pt.SAMPLE, paper=58)
        self.assertIn(b'-' * 32 + b'\n', data)
        self.assertNotIn(b'-' * 33, data)


@unittest.skipUnless(CAN_DRAW, 'needs Pillow and a font with Chinese and Japanese characters')
class Picture(unittest.TestCase):
    def test_the_picture_is_as_wide_as_the_paper(self):
        self.assertEqual(pt.ticket_image(pt.SAMPLE, 80, 'ja').size[0], 576)
        self.assertEqual(pt.ticket_image(pt.SAMPLE, 58, 'zh').size[0], 384)

    def test_adding_kitchen_names_makes_the_ticket_longer(self):
        plain = pt.ticket_image(pt.SAMPLE, 80, None).size[1]
        with_names = pt.ticket_image(pt.SAMPLE, 80, 'ja').size[1]
        self.assertGreater(with_names, plain)
        self.assertGreater(plain, 300)

    def test_the_printer_receives_exactly_the_picture(self):
        image = pt.ticket_image(pt.SAMPLE, 80, 'ja')
        row_bytes, rows, rest = decode_raster(pt.raster(image))
        self.assertEqual(row_bytes, 72)
        self.assertEqual(len(rows), image.size[1])
        self.assertEqual(rest, pt.FEED_AND_CUT)
        back = Image.frombytes('1', image.size, bytes(b ^ 0xFF for b in b''.join(rows)))
        self.assertEqual(back.tobytes(), image.tobytes())

    def test_the_picture_has_ink_and_an_inverted_bar(self):
        image = pt.ticket_image(pt.SAMPLE, 80, 'zh')
        width, height = image.size
        grey = image.convert('L').tobytes()                      # one byte a dot: 0 is black
        dark = grey.count(0) / (width * height)
        self.assertGreater(dark, 0.05)
        self.assertLess(dark, 0.5)
        # Some row is almost all black: the allergy bar.
        self.assertTrue(any(grey[y * width:(y + 1) * width].count(0) > 0.6 * width for y in range(height)))


class Raster(unittest.TestCase):
    @unittest.skipUnless(CAN_DRAW, 'needs Pillow')
    def test_bits_and_bands(self):
        image = Image.new('1', (16, 5), 1)                       # white
        image.putpixel((0, 0), 0)                                # one black dot, top left
        image.putpixel((15, 4), 0)                               # one black dot, bottom right
        data = pt.raster(image, band=2)
        row_bytes, rows, rest = decode_raster(data)
        self.assertEqual((row_bytes, len(rows)), (2, 5))
        self.assertEqual(rows[0], b'\x80\x00')
        self.assertEqual(rows[4], b'\x00\x01')
        self.assertEqual(data.count(pt.GS + b'v0\x00'), 3)       # rows 2 + 2 + 1


class Network(unittest.TestCase):
    def test_bytes_reach_the_printer_unchanged(self):
        received = bytearray()
        server = socket.socket()
        server.bind(('127.0.0.1', 0))
        server.listen(1)

        def printer():
            conn, _ = server.accept()
            with conn:
                while True:
                    chunk = conn.recv(65536)
                    if not chunk:
                        break
                    received.extend(chunk)

        thread = threading.Thread(target=printer)
        thread.start()
        data = pt.text_ticket(pt.SAMPLE, kitchen='zh', encoding='gb18030')
        pt.send(data, '127.0.0.1', server.getsockname()[1])
        thread.join(timeout=5)
        server.close()
        self.assertEqual(bytes(received), data)

    def test_an_unreachable_printer_is_reported(self):
        closed = socket.socket()
        closed.bind(('127.0.0.1', 0))
        port = closed.getsockname()[1]
        closed.close()
        with self.assertRaises(SystemExit) as stop:
            run_main(['--host', '127.0.0.1', '--port', str(port)])
        self.assertIn('Could not reach the printer', str(stop.exception))


class Command(unittest.TestCase):
    def test_dry_run_writes_a_file(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, 'ticket.bin')
            printed = run_main(['--dry-run', path, '--width', '58'])
            self.assertIn('Nothing was printed.', printed)
            with open(path, 'rb') as f:
                self.assertEqual(f.read(), pt.text_ticket(pt.SAMPLE, paper=58))

    def test_your_own_ticket_file(self):
        with tempfile.TemporaryDirectory() as d:
            ticket = os.path.join(d, 'mine.json')
            with open(ticket, 'w', encoding='utf-8') as f:
                f.write('{"station": "HOT KITCHEN", "items": [{"qty": 3, "name": "Miso soup"}]}')
            out = os.path.join(d, 'ticket.bin')
            run_main(['--ticket', ticket, '--dry-run', out])
            with open(out, 'rb') as f:
                data = f.read()
            self.assertIn(b'HOT KITCHEN', data)
            self.assertIn(b'3 x Miso soup', data)

    def test_it_warns_when_the_names_cannot_print(self):
        with tempfile.TemporaryDirectory() as d:
            out = os.path.join(d, 'ticket.bin')
            self.assertIn('will print as question marks', run_main(['--kitchen', 'ja', '--dry-run', out]))
            self.assertIn('cannot send 1 of the characters', run_main(['--kitchen', 'ja', '--encoding', 'gb2312', '--dry-run', out]))
            self.assertNotIn('Note:', run_main(['--kitchen', 'ja', '--encoding', 'gb18030', '--dry-run', out]))
            self.assertNotIn('Note:', run_main(['--dry-run', out]))

    def test_an_unknown_encoding_is_refused(self):
        with self.assertRaises(SystemExit) as stop:
            run_main(['--encoding', 'klingon', '--dry-run', 'unused.bin'])
        self.assertEqual(stop.exception.code, 2)
        self.assertFalse(os.path.exists('unused.bin'))

    def test_the_second_sample_ticket(self):
        ticket = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hot-kitchen-ticket.json')
        with tempfile.TemporaryDirectory() as d:
            out = os.path.join(d, 'ticket.bin')
            for kitchen, encoding in (('ja', 'shift_jis'), ('ja', 'gb18030'), ('zh', 'gb18030')):
                self.assertNotIn('Note:', run_main(['--ticket', ticket, '--kitchen', kitchen, '--encoding', encoding, '--dry-run', out]))
            with open(out, 'rb') as f:
                data = f.read()
        self.assertIn(b'HOT KITCHEN', data)
        self.assertIn('炸鸡排咖喱饭'.encode('gb18030'), data)
        self.assertIn(b'    - extra rice', data)

    def test_it_asks_for_a_printer_address(self):
        with self.assertRaises(SystemExit) as stop:
            run_main([])
        self.assertEqual(stop.exception.code, 2)

    @unittest.skipUnless(CAN_DRAW, 'needs Pillow and a font')
    def test_preview_saves_a_picture(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, 'ticket.png')
            run_main(['--mode', 'image', '--kitchen', 'ja', '--preview', path])
            with Image.open(path) as saved:
                self.assertEqual(saved.size[0], 576)


if __name__ == '__main__':
    unittest.main()
