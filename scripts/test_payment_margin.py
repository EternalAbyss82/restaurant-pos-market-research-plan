"""Tests for payment_margin.py. They hold the script to the figures in plan.md.

    python3 -m unittest discover -s scripts -p "test_*.py"
"""
import io
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import payment_margin as pm  # noqa: E402

BENCH = pm.Restaurant()                       # $800,000 a year, $45 average payment
OURS = pm.OwnerPrice('cost_plus', 0.30, 0.10)
TOAST_LIST = pm.OwnerPrice('flat', 2.49, 0.15)
QUOTES = {q.partner: q for q in pm.read_quotes(pm.DEFAULT_QUOTES)}
STRIPE = QUOTES['Stripe, public prices']
FINIX = QUOTES['Finix, public prices']
TILLED = QUOTES['Tilled, public 70% share']
TARGET = QUOTES['Target: cost + 0.10% + 5¢']


class Benchmark(unittest.TestCase):
    def test_the_benchmark_restaurant(self):
        self.assertAlmostEqual(BENCH.payments, 17_778, delta=1)
        self.assertAlmostEqual(BENCH.wholesale, 15_200, delta=0.5)
        self.assertAlmostEqual(pm.owner_pays(BENCH, TOAST_LIST), 22_587, delta=1)
        self.assertAlmostEqual(pm.owner_pays(BENCH, OURS), 19_378, delta=1)

    def test_our_price_saves_the_owner_about_3200(self):
        saving = pm.owner_pays(BENCH, TOAST_LIST) - pm.owner_pays(BENCH, OURS)
        self.assertAlmostEqual(saving, 3_209, delta=1)


class PlanTable(unittest.TestCase):
    """The rows of "Where the margin comes from" in plan.md."""

    def test_stripe_public_costs_a_platform_about_3_07_percent(self):
        one = pm.one_restaurant(BENCH, TOAST_LIST, STRIPE)
        self.assertAlmostEqual(one['partner_cost_pct'], 3.07, delta=0.01)
        self.assertLess(one['kept'], 0)                       # "Nothing, or a loss"

    def test_finix_public_leaves_about_2100_at_toast_list(self):
        self.assertAlmostEqual(pm.one_restaurant(BENCH, TOAST_LIST, FINIX)['kept'], 2_107, delta=2)

    def test_tilled_share_leaves_about_5200_at_toast_list(self):
        self.assertAlmostEqual(pm.one_restaurant(BENCH, TOAST_LIST, TILLED)['kept'], 5_171, delta=2)

    def test_tilled_share_leaves_about_2900_at_our_price(self):
        one = pm.one_restaurant(BENCH, OURS, TILLED)
        self.assertAlmostEqual(one['kept'], 2_924, delta=2)
        self.assertAlmostEqual(one['kept_pct'], 0.366, delta=0.001)


class OurPrice(unittest.TestCase):
    def test_finix_public_loses_money_at_our_price(self):
        # Our markup is 0.30% + 10 cents. Finix's public fee is 0.30% + 15 cents, so each payment loses 5 cents.
        one = pm.one_restaurant(BENCH, OURS, FINIX)
        self.assertAlmostEqual(one['kept'], -1_101, delta=2)
        self.assertIsNone(pm.passes_from(BENCH, OURS, FINIX))

    def test_stripe_public_loses_money_at_our_price(self):
        self.assertLess(pm.one_restaurant(BENCH, OURS, STRIPE)['kept'], -5_000)

    def test_fixed_fees_decide_the_margin_at_small_scale(self):
        got = [round(pm.at_scale(BENCH, OURS, TILLED, n)['pct'], 3) for n in (3, 8, 25)]
        self.assertEqual(got, [0.116, 0.272, 0.336])
        self.assertEqual(pm.passes_from(BENCH, OURS, TILLED), 12)

    def test_the_target_buy_rate_clears_the_gate(self):
        one = pm.one_restaurant(BENCH, OURS, TARGET)
        self.assertAlmostEqual(one['kept_pct'], 0.311, delta=0.001)
        self.assertEqual(pm.passes_from(BENCH, OURS, TARGET), 1)

    def test_small_tickets_are_worse(self):
        # A counter restaurant: $15 payments, which also cost more at wholesale (about 2.3% in the notes).
        counter = pm.Restaurant(volume=400_000, ticket=15, wholesale_pct=2.32)
        self.assertAlmostEqual(pm.one_restaurant(counter, TOAST_LIST, FINIX)['kept'], -732, delta=2)


class Files(unittest.TestCase):
    def test_the_report_runs(self):
        out = io.StringIO()
        pm.report(BENCH, OURS, list(QUOTES.values()), out)
        text = out.getvalue()
        self.assertIn('Tilled, public 70% share', text)
        self.assertIn('from 12 restaurants', text)
        self.assertIn('never', text)

    def test_a_bad_file_is_explained(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, 'q.csv')
            with open(path, 'w', encoding='utf-8') as f:
                f.write('partner,model,pct\nSomeone,cost_plus,about 0.2\n')
            with self.assertRaisesRegex(ValueError, 'line 2.*not a number'):
                pm.read_quotes(path)
            with open(path, 'w', encoding='utf-8') as f:
                f.write('partner,model,pct\nSomeone,blended,0.2\n')
            with self.assertRaisesRegex(ValueError, 'model must be one of'):
                pm.read_quotes(path)

    def test_typed_symbols_and_blank_rows_are_accepted(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, 'q.csv')
            with open(path, 'w', encoding='utf-8') as f:
                f.write('partner,model,pct,per_payment,platform_monthly\n"A, Inc.",Cost_Plus,0.12%,$0.06,"$1,000"\n,,,,\n')
            (q,) = pm.read_quotes(path)
            self.assertEqual((q.model, q.pct, q.per_payment, q.platform_monthly), ('cost_plus', 0.12, 0.06, 1000.0))


if __name__ == '__main__':
    unittest.main()
