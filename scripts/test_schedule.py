"""Tests for schedule.py. They hold the script to the hours table and roadmap dates in plan.md.

    python3 -m unittest discover -s scripts -p "test_*.py"
"""
import datetime as dt
import io
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import schedule  # noqa: E402


def weekly(first, weeks, hours):
    return [(first + dt.timedelta(weeks=i), hours) for i in range(weeks)]


class PlanTable(unittest.TestCase):
    def test_the_hours_table_in_the_plan(self):
        table = {15: (8, 22, 40, 46), 20: (6, 16, 30, 35), 30: (4, 11, 20, 23), 40: (3, 8, 15, 17)}
        for per_week, expected in table.items():
            got = tuple(schedule.months_for(hours, per_week) for _, hours in schedule.MILESTONES)
            self.assertEqual(got, expected, f'{per_week} hours a week')

    def test_roadmap_dates_at_20_hours(self):
        when = {name: date for name, _, _, date in schedule.plan_dates(20)}
        self.assertEqual(when['First live slice (takeout counter)'], (2027, 10))      # October 2027 milestone
        self.assertEqual(when['Gate 2: 30 straight days without Chowbus'], (2028, 12))  # December 2028
        self.assertEqual(when['Gate 3: three restaurants, 90 clean days each'], (2030, 9))  # September 2030

    def test_what_the_plan_says_about_other_paces(self):
        at30 = {name: date for name, _, _, date in schedule.plan_dates(30)}
        at15 = {name: date for name, _, _, date in schedule.plan_dates(15)}
        self.assertEqual(at30['Gate 2: 30 straight days without Chowbus'], (2028, 7))    # "mid-2028"
        self.assertEqual(at30['Gate 3: three restaurants, 90 clean days each'][0], 2029)  # "late 2029"
        self.assertEqual(at15['Gate 2: 30 straight days without Chowbus'], (2029, 6))    # "mid-2029"

    def test_add_months_crosses_years(self):
        self.assertEqual(schedule.add_months(2027, 4, 9), (2028, 1))
        self.assertEqual(schedule.add_months(2027, 12, 1), (2028, 1))
        self.assertEqual(schedule.add_months(2027, 4, 0), (2027, 4))


class HoursLog(unittest.TestCase):
    def test_pace_and_total(self):
        s = schedule.log_summary(weekly(dt.date(2027, 4, 4), 10, 18), pledged=20)
        self.assertEqual(s['total'], 180)
        self.assertAlmostEqual(s['pace'], 18, places=6)
        self.assertIsNone(s['stop_rule'])                 # ten weeks is not yet three months

    def test_a_short_log_uses_what_it_has(self):
        s = schedule.log_summary(weekly(dt.date(2027, 4, 4), 2, 10), pledged=20)
        self.assertAlmostEqual(s['pace'], 20 / (8 / 7), places=6)   # 20 hours over 8 days

    def test_the_stop_rule_trips_under_half_the_pledge(self):
        slow = schedule.log_summary(weekly(dt.date(2027, 4, 4), 16, 9), pledged=20)
        self.assertTrue(slow['stop_rule']['tripped'])     # 9 a week against a floor of 10
        steady = schedule.log_summary(weekly(dt.date(2027, 4, 4), 16, 11), pledged=20)
        self.assertFalse(steady['stop_rule']['tripped'])
        self.assertEqual(steady['stop_rule']['needed'], 130)

    def test_projection_from_the_log(self):
        s = schedule.log_summary(weekly(dt.date(2027, 4, 4), 25, 20), pledged=20)   # 500 hours by late September
        rows = {name: (left, when) for name, _, left, when in schedule.projected(s)}
        self.assertEqual(rows['First live slice (takeout counter)'], (0.0, None))
        left, when = rows['Whole restaurant']
        self.assertEqual(left, 900)
        self.assertEqual(when, schedule.add_months(2027, 9, schedule.months_for(900, 20)))

    def test_reading_a_log_file(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, 'hours.csv')
            with open(path, 'w', encoding='utf-8') as f:
                f.write('date,person,hours,what\n2027-04-11,A,6.5,printer tests\n2027-04-04,B,4,menu model\n,,,\n')
            self.assertEqual(schedule.read_log(path), [(dt.date(2027, 4, 4), 4.0), (dt.date(2027, 4, 11), 6.5)])
            with open(path, 'w', encoding='utf-8') as f:
                f.write('date,person,hours,what\n4/11/2027,A,6.5,printer tests\n')
            with self.assertRaisesRegex(ValueError, 'write the date like'):
                schedule.read_log(path)

    def test_the_command_runs(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, 'hours.csv')
            with open(path, 'w', encoding='utf-8') as f:
                f.write('date,person,hours,what\n')
                for day, hours in weekly(dt.date(2027, 4, 4), 16, 9):
                    f.write(f'{day},A,{hours},building\n')
            out = io.StringIO()
            schedule.main(['--log', path, '--pledged', '20', '--as-of', '2027-07-18'], out)
            text = out.getvalue()
            self.assertIn('October 2027', text)
            self.assertIn('From the hours log (2027-04-04 to 2027-07-18)', text)
            self.assertIn('Logged so far: 144 hours. Recent pace: 9.0 hours a week over the last 8 weeks.', text)
            self.assertIn('STOP RULE', text)


class JudgingTheLog(unittest.TestCase):
    def report(self, rows, *more):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, 'hours.csv')
            with open(path, 'w', encoding='utf-8') as f:
                f.write('date,person,hours,what\n')
                for day, hours in rows:
                    f.write(f'{day},A,{hours},work\n')
            out = io.StringIO()
            schedule.main(['--log', path, *more], out)
            return out.getvalue()

    def test_hours_before_the_start_month_are_kept_apart(self):
        january = weekly(dt.date(2027, 1, 9), 3, 12)                  # the prototype: 36 hours in three weekends
        april = weekly(dt.date(2027, 4, 4), 4, 20)
        text = self.report(january + april, '--as-of', '2027-04-25')
        self.assertIn('Before the building starts (2027-01-09 to 2027-03-31): 36 hours logged, 3.1 a week against 20 pledged.', text)
        self.assertIn('They do not count towards the milestones.', text)
        self.assertIn('From the hours log (2027-04-04 to 2027-04-25)', text)
        self.assertIn('Logged so far: 80 hours.', text)
        self.assertIn('420 hours left', text)                          # 500 less April's 80, not less January's 36

    def test_a_january_log_shows_the_pace_kept_so_far(self):
        text = self.report(weekly(dt.date(2027, 1, 9), 3, 12), '--as-of', '2027-01-29')
        self.assertIn('Before the building starts (2027-01-09 to 2027-01-29): 36 hours logged, 12.0 a week against 20 pledged.', text)
        self.assertIn('No building hours logged yet. Building is set to start in April 2027', text)
        self.assertNotIn('hours left', text)

    def test_the_start_month_can_be_moved(self):
        text = self.report(weekly(dt.date(2027, 1, 9), 3, 12), '--start', '2027-01', '--as-of', '2027-01-23')
        self.assertNotIn('Before the building starts', text)
        self.assertIn('Logged so far: 36 hours.', text)

    def test_weeks_with_nothing_logged_count_against_the_pace(self):
        rows = weekly(dt.date(2027, 4, 4), 12, 20)                      # steady until late June, then nothing
        while_working = self.report(rows, '--as-of', '2027-06-20')
        self.assertIn('Recent pace: 20.0 hours a week', while_working)
        self.assertNotIn('STOP RULE', while_working)
        after_a_quiet_summer = self.report(rows, '--as-of', '2027-10-15')
        self.assertIn('Recent pace: 0.0 hours a week', after_a_quiet_summer)
        self.assertIn('no hours logged lately', after_a_quiet_summer)
        self.assertIn('STOP RULE: 0 hours in the last three months', after_a_quiet_summer)

    def test_a_day_before_the_last_entry_is_not_used(self):
        text = self.report(weekly(dt.date(2027, 4, 4), 4, 20), '--as-of', '2027-04-05')
        self.assertIn('From the hours log (2027-04-04 to 2027-04-25)', text)


if __name__ == '__main__':
    unittest.main()
