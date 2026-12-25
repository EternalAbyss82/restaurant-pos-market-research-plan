"""Tests for owner_tracker.py.

    python3 -m unittest discover -s scripts -p "test_*.py"
"""
import io
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import owner_tracker as ot  # noqa: E402


class Tracker(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.path = os.path.join(self.dir.name, 'private', 'owner-tracker.csv')

    def tearDown(self):
        self.dir.cleanup()

    def test_it_writes_the_target_group(self):
        self.assertEqual(ot.create(['1'], self.path), 277)
        rows = ot.read_tracker(self.path)
        self.assertEqual(len(rows), 277)
        self.assertEqual(list(rows[0].keys()), list(ot.COLUMNS))
        self.assertTrue(all(r['group'] == '1' for r in rows))
        self.assertTrue(all(r['known'] == '' and r['owner'] == '' for r in rows))

    def test_other_groups_can_be_added(self):
        self.assertEqual(ot.create(['1', '2'], self.path), 277 + 41)

    def test_it_never_overwrites(self):
        ot.create(['1'], self.path)
        with self.assertRaises(FileExistsError):
            ot.create(['1'], self.path)

    def test_update_keeps_what_was_typed(self):
        ot.create(['1'], self.path)
        rows = ot.read_tracker(self.path)
        rows[0].update(known='yes', owner='An owner', notes='Met at the fish market')
        rows[0]['my_own_column'] = 'kept'
        ot.write_tracker(rows[:-3], self.path, list(ot.COLUMNS) + ['my_own_column'])   # as if three were missing
        self.assertEqual(ot.update(['1'], self.path), 3)
        after = ot.read_tracker(self.path)
        self.assertEqual(len(after), 277)
        self.assertEqual((after[0]['known'], after[0]['owner'], after[0]['notes'], after[0]['my_own_column']),
                         ('yes', 'An owner', 'Met at the fish market', 'kept'))
        self.assertEqual(ot.update(['1'], self.path), 0)

    def test_summary_counts(self):
        ot.create(['1'], self.path)
        rows = ot.read_tracker(self.path)
        typed = [
            dict(known='yes', closeness='1', current_system='Chowbus', contract_ends='none', statement_check='2027-01-09',
                 talked='2027-01-09', letter_and_deposit='2027-03-02'),
            dict(known='Yes', closeness='1', current_system='Chowbus', contract_ends='2027-09', statement_check='2027-01-16', talked='2027-01-16'),
            dict(known='y', closeness='2', current_system='Toast', contract_ends='2028-02-01', talked='2027-02-01'),
            dict(known='x', closeness='3'),
            dict(known='no', current_system='Clover'),
        ]
        for row, values in zip(rows, typed):
            row.update(values)
        s = ot.summary(rows)
        self.assertEqual((s['restaurants'], s['known'], s['statement_checks'], s['talked'], s['letters']), (277, 4, 2, 3, 1))
        self.assertEqual(dict(s['systems']), {'Chowbus': 2, 'Toast': 1, 'not known yet': 1})
        self.assertEqual(dict(s['contract_ends']), {'none': 1, '2027 Q3': 1, '2028 Q1': 1, 'not known yet': 1})
        out = io.StringIO()
        ot.print_summary(s, out)
        text = out.getvalue()
        self.assertIn('Owners the family knows: 4 (close: 2, friendly: 1, met once: 1)', text)
        self.assertIn('Warm names beyond your two owners: 2.', text)
        self.assertIn('Statement checks done: 2 of the 10', text)

    def test_the_command_runs(self):
        out = io.StringIO()
        ot.main(['--out', self.path], out)
        self.assertIn('Wrote 277 restaurants', out.getvalue())
        out = io.StringIO()
        ot.main(['--out', self.path, '--summary'], out)
        self.assertIn('Owners the family knows: 0', out.getvalue())


if __name__ == '__main__':
    unittest.main()
