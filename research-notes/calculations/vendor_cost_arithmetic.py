# Working arithmetic behind research-notes/pricing_contracts_pain_points.md.
# Kept as it was written during the research, so every derived figure in the note can be traced.
# It only prints numbers: run it with `python3 research-notes/calculations/vendor_cost_arithmetic.py`. The inputs are sourced in the note.
# For the tidy, tested version of the payment-margin sums, see scripts/payment_margin.py.

# All-in cost model for a ~$1M/yr independent restaurant (illustrative arithmetic only)
card_month = 75000.0   # $900K/yr card volume (90% of $1M)
ticket = 40.0
tx = card_month / ticket
print("transactions/mo", tx)

def proc(pct, cents):
    return card_month * pct / 100 + tx * cents / 100

rows = []
def add(name, pct, cents, monthly_fees, hw_upfront, note=""):
    p = proc(pct, cents)
    hw = hw_upfront / 36.0
    tot = p + monthly_fees + hw
    rows.append((name, pct, cents, p, monthly_fees, hw_upfront, hw, tot, tot * 12, tot * 12 / 1_000_000 * 100, p / tot * 100, note))

add("Toast POS plan ($69) + add-ons $200 + device fees $135; HMS hardware set $4,329", 2.49, 15, 69 + 200 + 135, 4329)
add("Toast POS plan, no add-on stack (69 + 135 device fees)", 2.49, 15, 69 + 135, 4329)
add("Toast pay-as-you-go rate 3.09% (processing only; $0 upfront hw)", 3.09, 15, 0, 0)
add("Toast pay-as-you-go 3.69% (with gift/loyalty/marketing modules)", 3.69, 15, 0, 0)
add("Square Plus ($49 + 1 KDS $30); 2 Register + 2 Handheld", 2.5, 15, 49 + 30, 2 * 899 + 2 * 399)
add("Square Premium ($149 + 1 KDS $20); same hw", 2.4, 15, 149 + 20, 2 * 899 + 2 * 399)
add("Square Free ($0); same hw", 2.6, 15, 0, 2 * 899 + 2 * 399)
add("Clover direct Standard 36-mo bundle $239 (hw incl.)", 2.3, 10, 239, 0)
add("Clover direct Advanced 36-mo bundle $354 (hw incl.)", 2.3, 10, 354, 0)
add("SpotOn Essentials 3 stations $165 + Core Bundle $200; promo hw 2xStation14 + 2 handheld", 2.45, 15, 165 + 200, 2 * 750 + 2 * 297)
add("SpotOn Essentials 3 stations $165, no Core Bundle; promo hw", 2.45, 15, 165, 2 * 750 + 2 * 297)
add("SpotOn All-In ($0 software, hw incl., 2-yr term)", 2.79, 20, 0, 0)
add("Lightspeed Essential $189 (hw not included, unsourced)", 2.6, 10, 189, 0)
add("Lightspeed Starter $69 (hw not included, unsourced)", 2.6, 10, 69, 0)
add("Shift4 Dine 4 terminals x $29.99 + $20 portal + 0.05% month-end + ($99+$189.99)/12; Sonary rate", 2.49, 15, 4 * 29.99 + 20 + card_month * 0.0005 + (99 + 189.99) / 12, 0)
add("Global Payments Genius $0 + 2.6% + 10c", 2.6, 10, 0, 0)

for r in rows:
    print(f"{r[0]}\n   rate {r[1]}% + {r[2]}c | processing/mo {r[3]:,.2f} | fees/mo {r[4]:,.2f} | hw upfront {r[5]:,.0f} (amort {r[6]:,.2f}/mo) | total/mo {r[7]:,.2f} | total/yr {r[8]:,.0f} | % of $1M sales {r[9]:.2f}% | processing share {r[10]:.0f}%")

print()
print("Effective rate at $40 / $12 / $25 / $60 ticket")
for name, pct, c in [("Toast 2.49+15", 2.49, 15), ("Toast PAYG 3.09+15", 3.09, 15), ("Square Free 2.6+15", 2.6, 15), ("Square Plus 2.5+15", 2.5, 15), ("Square Premium 2.4+15", 2.4, 15), ("Clover 2.3+10", 2.3, 10), ("SpotOn Ess 2.45+15", 2.45, 15), ("SpotOn All-In 2.79+20", 2.79, 20), ("Lightspeed 2.6+10", 2.6, 10)]:
    print(name, [round(pct + c / t, 3) for t in (40, 12, 25, 60)])

print()
# Fiserv increases (reported by third parties) applied to this volume
print("Fiserv Mar-2025 +0.30%:", card_month * 0.003, "/mo", card_month * 0.003 * 12, "/yr")
print("Fiserv Sep-2025 +0.10% + $0.10/tx:", card_month * 0.001 + tx * 0.10, "/mo", (card_month * 0.001 + tx * 0.10) * 12, "/yr")
print("Both:", card_month * 0.004 + tx * 0.10, "/mo", (card_month * 0.004 + tx * 0.10) * 12, "/yr")
print("Fiserv Jul-2026 IC+ +0.05% + $0.03:", card_month * 0.0005 + tx * 0.03, "/mo", (card_month * 0.0005 + tx * 0.03) * 12, "/yr")
print("Fiserv Jul-2026 tiered +0.10/0.20/0.40%:", [card_month * x * 12 for x in (0.001, 0.002, 0.004)])
print("Toast Sep-2024 +0.23%:", card_month * 0.0023, "/mo", card_month * 0.0023 * 12, "/yr")
print("Toast Feb-2026 (blog) +10bps on 80% + 21bps on 20%:", (card_month * 0.8 * 0.001 + card_month * 0.2 * 0.0021) * 12, "/yr")
print("SpotOn May-2026 +0.15% V/MC/D (80%) +0.35% Amex (20%):", (card_month * 0.8 * 0.0015 + card_month * 0.2 * 0.0035) * 12, "/yr")
print("Shift4 Sep-2025 +0.07% + $0.05/tx:", (card_month * 0.0007 + tx * 0.05) * 12, "/yr")
print("each +0.10% =", card_month * 0.001, "/mo", card_month * 0.001 * 12, "/yr")
print()
# Toast unit economics from Q3 2026 press release
loc = 189000
sub_arr, pay_arr = 1279e6, 1224e6
gpv_q = 61.8e9
print("Toast sub ARR/location/yr", sub_arr / loc, "per mo", sub_arr / loc / 12)
print("Toast payments ARR(net)/location/yr", pay_arr / loc, "per mo", pay_arr / loc / 12)
print("Toast total ARR/location/yr", (sub_arr + pay_arr) / loc, "per mo", (sub_arr + pay_arr) / loc / 12)
print("Toast net payments take rate % of annualized GPV", pay_arr / (gpv_q * 4) * 100)
print("Toast annualized GPV per location", gpv_q * 4 / loc)
print("Toast sub ARR as % of annualized GPV", sub_arr / (gpv_q * 4) * 100)
print("Toast total ARR as % GPV", (sub_arr + pay_arr) / (gpv_q * 4) * 100)
# Chowbus
print("Chowbus ARR/volume %", 120e6 / 4e9 * 100, "ARR per location (10,000)", 120e6 / 10000, "volume per location", 4e9 / 10000)
# Toast ETF examples
print("Toast PAYG ETF 12 months left", 150 * 12, "18 months", 150 * 18, "23 months", 150 * 23)
print("FTC example 5318.87/150 =", 5318.87 / 150)
# HMS example cross-check at $50K, $50 ticket
cm = 50000; t = cm / 50
print("HMS check: processing", cm * 0.0249 + t * 0.15, "total", cm * 0.0249 + t * 0.15 + 69 + 200 + 135, "annual", (cm * 0.0249 + t * 0.15 + 69 + 200 + 135) * 12)
print("HMS starter", cm * 0.0309 + t * 0.15, "breakeven sales for $69:", 69 / 0.006)
print("HMS IC+ implied wholesale %:", (1155.99 - cm * 0.002 - t * 0.09) / cm * 100)
# flat-rate margin over wholesale at 1.93% for $900K
for name, eff in [("Clover 2.55", 2.55), ("Square Plus 2.875", 2.875), ("Toast 2.865", 2.865), ("SpotOn Ess 2.825", 2.825), ("Toast PAYG 3.465", 3.465)]:
    print(name, "margin over ~1.93% wholesale on $900K:", round((eff - 1.93) / 100 * 900000))
# Clover lease example
print("Clover lease $40x48 =", 40 * 48, " $35x48 =", 35 * 48, " $43.93x48 =", round(43.93 * 48, 2))
print("Clover bundles 36-mo totals:", 179 * 36, 239 * 36, 354 * 36, "| buy-upfront 36-mo totals:", 1799 + 89.95 * 36, 2548 + 109.90 * 36, 4447 + 129.85 * 36)
print("Shift4 ETF example: avg monthly fees $1,500 x 30 months =", 1500 * 30)
