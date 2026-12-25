# Business model, unit economics and payments infrastructure for a new US restaurant POS company (as of 23 December 2026)

## Key findings

1. Toast's revenue is 82% payments, 16% subscription, 2% hardware, but its gross profit is subscription $250M, payments and lending $380M, hardware and services minus $85M (quarter ended 30 Sep 2026). [Source](https://www.morningstar.com/news/business-wire/20261103632656/toast-announces-third-quarter-2026-financial-results)
2. Toast keeps about 50 basis points (bps, hundredths of a percent) of card volume as net payments margin: $311M payments gross profit on $61.8B of volume in Q3 2026 (my arithmetic). [Source](https://www.morningstar.com/news/business-wire/20261103632656/toast-announces-third-quarter-2026-financial-results)
3. Per location Toast earns about $13,200 of annual recurring revenue (about $6,800 subscription plus $6,500 net payments) on about $1.31M of yearly card volume (my arithmetic from Q3 2026: $2,503M ARR, 189,000 locations). [Source](https://www.morningstar.com/news/business-wire/20261103632656/toast-announces-third-quarter-2026-financial-results)
4. Hardware is an acquisition cost: Toast's hardware and services loss was about $10,000 per net new location in Q3 2026 (my arithmetic), and management puts core payback at about 14 months (Feb 2026). [Source](https://finance.yahoo.com/news/toast-q4-earnings-call-highlights-101233713.html)
5. Visa's restaurant credit interchange is 2.10% (traditional and rewards cards) to 2.60% (Signature and Infinite) with no per-item fee; regulated debit is 0.05% + $0.21; exempt debit is 1.19% + $0.10 (schedule dated 24 Oct 2026). [Source](https://usa.visa.com/content/dam/VCOM/download/merchants/visa-usa-interchange-reimbursement-fees.pdf)
6. The wholesale card cost of a restaurant (interchange plus network fees) is about 1.9% of volume at a $45 ticket and about 2.3–2.4% at a $15 ticket (my estimate from the Visa and Mastercard 2026 schedules); Toast's own payments cost was 2.00% of volume in Q3 2026. [Source](https://www.mastercard.com/content/dam/mccom/us/business/documents/merchant-rates-2026-2027-april2026.pdf)
7. List prices restaurants see in December 2026: Square 2.6%, 2.5% or 2.4% + 15¢ on its $0, $49 and $149 plans; Toast 2.49% + 15¢ on the $69 plan or 3.09% + 15¢ on the $0 Starter Kit (third-party reported). [Source](https://squareup.com/us/en/point-of-sale/restaurants/pricing)
8. Stripe Terminal costs 2.7% + 5¢ per card-present payment, and a platform that sets its own prices pays a further 0.25% of payouts + $0.25 per payout + $2 per active account, about 3.07% of volume in total (my estimate), which is more than Toast charges merchants. [Source](https://stripe.com/terminal)
9. Finix's published platform price is interchange and network fees at cost plus 0.30% + $0.15 per transaction plus $2.50 per merchant per month; that leaves about 26 bps on $45 tickets and loses money on $15 tickets (my estimate). [Source](https://finix.com/pricing/platforms)
10. Tilled publishes a 70% revenue share for $500 a month (under $5M monthly volume) and 80% for $2,500 a month, worth about 60–65 bps to the platform at flat-rate merchant pricing (my estimate). [Source](https://www.tilled.com/pricing)
11. Benchmarks for a software company's share: referral 5–15 bps, payment-facilitator-as-a-service 30–100 bps; a registered payment facilitator keeps 70–90% of processing revenue against 30–50% for referral partners (McKinsey, Jan 2026, secondhand). [Source](https://payabli.com/learn/payfac/white-label-payment-gateway-2026-guide-for-saas-platforms/)
12. Registering as a payment facilitator takes 12–18 months, $100k–$300k a year of compliance cost and $1M+ of reserves (vendor estimate), plus $5,000 a year to each of Visa and Mastercard. [Source](https://convesio.com/knowledgebase/article/how-to-become-a-payment-facilitator/)
13. Colorado permits a credit-card surcharge of up to 2% or the merchant's actual processing fee, never on debit, cash, checks or gift cards, with set signage and a separate receipt line (C.R.S. 5-2-212, in force since 1 July 2022). [Source](https://coag.gov/app/uploads/2025/05/Administrators-Interpretive-Opinion-Letter-Amendment-of-Surcharge-Statute.pdf)
14. 35% of US small businesses surcharged cards in 2026 (J.D. Power), restaurants were among the fastest adopters, and 32% of surcharging merchants say customers sometimes cancel purchases. [Source](https://www.pymnts.com/credit-cards/2026/card-surcharges-turn-checkout-into-loyalty-test-shoppers-push-back/)
15. The roughly $38B Visa/Mastercard settlement (10 bps average credit interchange cut for five years, a 125 bps cap on standard consumer credit) won preliminary approval on 9 June 2026 but had no final approval at the 16 Nov 2026 hearing. [Source](https://gvwire.com/2026/11/16/visa-mastercard-urge-approval-of-38-billion-swipe-fee-settlement/)
16. The Credit Card Competition Act was reintroduced on 13 Jan 2026 and has not passed; an attempt to attach it to the Senate housing bill failed in March 2026. [Source](https://www.pymnts.com/credit-cards/2026/senate-passes-housing-bill-without-credit-card-competition-act-amendment/)
17. The 8th Circuit on 26 Oct 2026 affirmed the ruling that vacates the Fed's debit fee cap; lower regulated debit fees are possible but "not imminent". [Source](https://www.venable.com/insights/publications/2026/11/eighth-circuit-vacates-federal-reserves-debit-card)
18. Colorado's bill to ban interchange on sales tax (SB26-134) passed the legislature and was vetoed on 3 June 2026; the state's total-price "junk fee" law (HB25-1090) has applied since 1 Jan 2026. [Source](https://coloradosun.com/2026/06/03/jared-polis-vetoes-swipe-fees-firefighter-bills/)
19. The FTC and eight states sued Toast on 29 Oct 2026 over "$0 hardware" claims, undisclosed fees and hard-to-cancel contracts; the claims are unproven. [Source](https://ftc.gov/news-events/news/press-releases/2026/10/ftc-states-take-action-against-toast-inc-over-hidden-unauthorized-fees-deceptive-subscription)
20. A countertop station costs about $1,900–$2,500 at 2026 reseller prices (my sum of sourced parts); a Stripe Reader S700 is $299 and can run the POS app itself. [Source](https://stripe.com/terminal)
21. Independent restaurants fell 2.3% net in 2025 to 412,498 (Technomic); a payments-industry estimate puts restaurant merchant churn at 25–45% a year. [Source](https://www.restaurantbusinessonline.com/operations/number-independent-restaurants-declined-23-2025)
22. 53% of full-service operators switched or bought a POS in the past year, 57% of switchers cited lower costs or fees, and 81% use payments integrated with their POS (TouchBistro survey, Oct 2025). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf)
23. Toast pays up to $2,000 per referred restaurant (program announced April 2026); independent sales agents typically keep about 80% of the processing margin; books of merchant residuals sell for about 18–28 times monthly residual (broker sources, 2026). [Source](https://windsordrake.com/sell-my-iso-portfolio/)
24. Restaurant POS venture funding is thin: $98M across 3 deals in the trailing 12 months (2026 tracker), of which Chowbus's Series E was $81M; TouchBistro sold for about C$100M in July 2026 after raising about $319M. [Source](https://newmarketpitch.com/blogs/news/pos-software-funding-analysis)
25. Toast Capital earned $69M of gross profit in Q3 2026 (11 bps of card volume) on loans made by WebBank with a fixed fee (Toast's example: $1,000 on $10,000) repaid from daily card sales. [Source](https://www.webull.com/news/15866284458679296)

**How to read these notes.** Today is 23 December 2026. WebFetch was blocked for every host in this session, so most facts come from web-search result summaries of the cited page. A ✔ marks a figure I read in the source text itself (a Firecrawl scrape, or a saved extraction of the page that a sibling research agent left in the shared scratch directory). Unmarked figures should be re-checked before anyone relies on them. "Estimate" always means my own arithmetic, with the inputs shown. A basis point (bp) is 0.01% of card volume. "Stale" flags data older than 2024.

---

## 1. Revenue mix of restaurant POS companies and what Toast and peers report per location

### Takeaway
A restaurant POS company sells software at a modest subscription, gives hardware away at a loss, and earns about half its gross profit from a thin slice of card volume; lending adds a further tenth. Toast, the only pure restaurant POS with full public disclosure, earns about $13,300 of recurring gross profit per location per year and spends about 14 months of it to win the location.

### Cited Findings
- ✔ Toast Q3 2026 (quarter ended 30 Sep 2026) revenue: subscription $317M, financial technology $1,619M, hardware and professional services $45M, total $1,981M. [Source](https://www.morningstar.com/news/business-wire/20261103632656/toast-announces-third-quarter-2026-financial-results)
- ✔ Toast Q3 2026 gross profit by line: subscription $250M, financial technology $380M (payments $311M, non-payments such as Toast Capital $69M), hardware and professional services minus $85M; total gross profit $543M. [Source](https://www.morningstar.com/news/business-wire/20261103632656/toast-announces-third-quarter-2026-financial-results)
- ✔ Toast Q3 2026 scale: card volume (GPV) $61.8B (+20%), about 189,000 locations (+21%), about 8,500 net new locations in the quarter, total ARR $2,503M (subscription $1,279M, payments $1,224M). [Source](https://www.morningstar.com/news/business-wire/20261103632656/toast-announces-third-quarter-2026-financial-results)
- ✔ Toast defines ARR as 12 times monthly subscription revenue plus 4 times trailing-three-month payments revenue net of transaction costs; it excludes Toast Capital. [Source](https://www.sec.gov/Archives/edgar/data/0001650164/000165016426000214/tost-20260930xexhibit991.htm)
- ✔ Toast Q3 2026 operating costs: sales and marketing $171M, R&D $103M, G&A $98M; operating income $165M; adjusted EBITDA $240M. [Source](https://www.morningstar.com/news/business-wire/20261103632656/toast-announces-third-quarter-2026-financial-results)
- ✔ On the Q3 2026 call (3 Nov 2026) management said total take rate (recurring gross profit over card volume) reached 104 bps, up 6 bps; Toast Capital added $69M and 11 bps; hardware and services gross profit was minus 12% of recurring gross profit; new businesses will be managed to payback of 20 months or lower. [Source](https://www.webull.com/news/15866284458679296)
- Toast Q4 2025 (reported 12 Feb 2026): payments take rate 48 bps, total fintech take rate 58 bps, SaaS net retention 109% for 2025, core payback about 14 months, 30,000 net new locations in 2025 to about 164,000. [Source](https://finance.yahoo.com/news/toast-q4-earnings-call-highlights-101233713.html)
- Toast full-year 2025 card volume was $195.1B (reported 12 Feb 2026). [Source](https://www.businesswire.com/news/home/20260212058106/en/Toast-Announces-Fourth-Quarter-and-Full-Year-2025-Financial-Results)
- Toast said it serves about 20% of US small and mid-market restaurants (Q4 2025 materials, Feb 2026). [Source](https://s28.q4cdn.com/141746709/files/doc_financials/2025/q4/Q4-25-Prepared-Remarks.pdf)
- Stale (2021): Toast's S-1 said payback had been under 15 months since Q3 2020, typically about 18 months before that, and counted net hardware and services cost as part of customer acquisition cost. [Source](https://www.sec.gov/Archives/edgar/data/1650164/000119312521258447/d166297ds1.htm)
- Toast's sales team: median on-target pay $175,000 and base $65,000 for account executives; 51% of SMB reps hit quota (RepVue, self-reported, 2026). [Source](https://repvue.com/companies/Toast/salaries/smb-account-executive)
- Block Q3 2026: Square card volume $76.4B (+14%) and Square gross profit $1.16B (+14%). [Source](https://www.zacks.com/stock/news/3023215/blocks-q3-earnings-beat-estimates-on-cash-app-lending-square-growth)
- Square's food and beverage card volume grew 20% in Q2 2026. [Source](https://www.zacks.com/stock/news/2981398/block-pushes-square-further-into-restaurants-can-growth-accelerate)
- Fiserv Q3 2026: Clover revenue +1%, Clover volume +9%, value-added services 23% of Clover revenue (down from 26%). [Source](https://www.emarketer.com/content/fiserv-steadies-clover-core-banking--cuts-3-000-roles)
- Shift4 Q3 2026: volume about $61B, gross revenue $1,319M, gross revenue less network fees $648M of which payments-based $402M; blended spread 64 bps. [Source](https://www.sec.gov/Archives/edgar/data/0001794669/000179466926000049/ex991q3.htm)
- Chowbus (the POS the reader's family uses) reported $120M ARR and $4B of annualized transaction volume when it raised its Series E on 11 Mar 2026. [Source](https://chowbus.com/news/chowbus-raises-81m-series-e)

### Inferences
All figures below are my estimates from the Q3 2026 release unless stated.

| Toast metric (Q3 2026) | Arithmetic | Result |
| --- | --- | --- |
| Revenue mix | 317 / 1,619 / 45 over 1,981 | 16.0% subscription, 81.7% payments, 2.3% hardware |
| Recurring gross profit mix | 250 / 311 / 69 over 630 | 39.7% subscription, 49.4% payments, 11.0% lending and other |
| Net payments take rate | $311M ÷ $61.8B | 50.3 bps |
| Gross payments price to merchants | $1,619M ÷ $61.8B | 2.62% of volume (includes lending revenue) |
| Payments cost of revenue | $1,239M ÷ $61.8B | 2.00% of volume |
| ARR per location | $2,503M ÷ 189,000 | $13,243 ($6,767 subscription, $6,476 payments) |
| Card volume per location | $61.8B × 4 ÷ 189,000 | $1.31M a year |
| Recurring gross profit per location | $630M × 4 ÷ 189,000 | $13,333 a year |
| Hardware and services loss per net new location | $85M ÷ 8,500 | $10,000 |
| Sales and marketing per net new location | $171M ÷ 8,500 | $20,118 |

- The last two rows overstate cost per new customer, because they divide by net adds and Toast does not disclose gross adds or churn.
- Toast's subscription line (about $565 a month per location) reflects many add-ons such as payroll, online ordering and marketing. A new entrant with a core POS should plan on $100–$250 a month.
- Square earns about 1.52% of card volume as gross profit ($1.16B ÷ $76.4B), against Toast's 1.04%. Square's sellers are smaller and pay list prices, which shows that small merchants yield a higher percentage but far fewer dollars each.
- Chowbus's $120M ARR is 3.0% of its $4B volume. That ratio suggests its ARR counts gross payments fees before interchange; net revenue would be much lower. This is my reading, not a company statement.
- Rep-level cost: at a quota of about 5 deals a month (anecdotal) and $175,000 on-target pay, compensation alone is about $2,900 per location at full quota and about $5,700 at 51% attainment. [Source](https://www.repvue.com/companies/Toast/salaries/account-executive)

### Gaps
- Toast does not disclose location churn, gross adds, customer acquisition cost or locations per rep. I found no reliable source for any of them.
- A third-party note of a large 2026 Toast workforce reduction could not be verified; the only confirmed cut is 550 staff (about 10%) in February 2024. [Source](https://www.cnbc.com/2024/02/15/toast-will-reduce-workforce-by-10percent-as-growth-slows.html)
- Square, Clover, Shift4 and SpotOn do not report restaurant-only revenue per location.

---

## 2. Payment economics: card volume, interchange, network fees, what merchants pay, and the 2026 status of interchange litigation and legislation

### Takeaway
A full-service independent restaurant's wholesale card cost is about 1.9% of volume and it pays 2.5–3.5% at list prices, so 60–100 bps of gross spread is available before any payments provider takes its share. None of the pending legal changes (settlement, Credit Card Competition Act, debit cap ruling) had altered restaurant card costs as of December 2026.

### Cited Findings
**Interchange schedules**
- ✔ Visa card-present "Restaurant 2" consumer credit: 2.60% (minimum $0.04) for Infinite, Signature Preferred and Signature; 2.10% (minimum $0.04) for Traditional Rewards and all other products. The small-merchant restaurant programme carries the same rates. Schedule dated 24 Oct 2026. [Source](https://usa.visa.com/content/dam/VCOM/download/merchants/visa-usa-interchange-reimbursement-fees.pdf)
- ✔ Visa card-not-present "Restaurant 1" (online orders): 2.70% and 2.20% (minimum $0.08), same schedule. [Source](https://usa.visa.com/content/dam/VCOM/download/merchants/visa-usa-interchange-reimbursement-fees.pdf)
- ✔ Visa debit at restaurants: exempt (small-bank) cards 1.19% + $0.10; regulated cards 0.05% + $0.21, plus $0.01 where the issuer meets fraud standards; exempt prepaid 1.15% + $0.15. [Source](https://usa.visa.com/content/dam/VCOM/download/merchants/visa-usa-interchange-reimbursement-fees.pdf)
- ✔ Mastercard "Restaurant" consumer credit (effective 17 Apr 2026): World 1.85% + $0.10; World High Value and World Elite 2.00% + $0.10. Core and Enhanced Value show no restaurant rate; the general Merit III Base rates are 1.65% + $0.10 and 1.80% + $0.10. [Source](https://www.mastercard.com/content/dam/mccom/us/business/documents/merchant-rates-2026-2027-april2026.pdf)
- ✔ Mastercard restaurant debit: unregulated 1.19% + $0.10; regulated 0.05% + $0.21 ($0.22 with fraud adjustment). [Source](https://www.mastercard.com/content/dam/mccom/us/business/documents/merchant-rates-2026-2027-april2026.pdf)
- ✔ Kansas City Fed (Aug 2026): on a $10 quick-service purchase, interchange is 21¢ on a basic Visa credit card, 26¢ on Visa Signature Preferred, 20.5¢ to 27¢ on Mastercard, 20¢ on exempt debit and 21¢ on regulated debit. [Source](https://www.kansascityfed.org/documents/18007/US-IF-August_2026_final.pdf)
- American Express OptBlue restaurant rates run from 1.85% + $0.10 to 2.85% + $0.10 by ticket size for swiped cards (third-party table, effective April 2026). [Source](https://merchantcostconsulting.com/lower-credit-card-processing-fees/amex-optblue-rates/)

**Network fees**
- Visa's assessment is about 0.14% on credit and 0.13% on debit, with a per-authorization fee of about $0.0195 credit and $0.0155 debit (processor guides, 2026). [Source](https://pay.com/blog/credit-card-brand-fees)
- Mastercard's assessment is reported as 0.13–0.14%; one glossary says 0.1375% on credit (updated 25 Mar 2026). [Source](https://www.tagada.io/glossary/assessment-fee)
- ✔ One processor's worked example puts network fees at 0.14% of credit and 0.13% of debit volume plus about 2.2¢ per sale (Dec 2026). [Source](https://hostmerchantservices.com/articles/toast-pricing/)

**Aggregate costs**
- US merchants paid $198.25B in card processing fees in 2025, a weighted 1.59% of purchase volume (Nilson Report). [Source](https://nilsonreport.com/articles/merchant-processing-fees-in-the-united-states-2025/)
- Average Visa and Mastercard credit interchange was 2.36% in 2025, against 2.35% in 2024 (Merchants Payments Coalition citing Nilson). [Source](https://fool.com/money/research/average-credit-card-processing-fees-costs-america)
- The National Restaurant Association calls card fees the third-largest restaurant cost after food and labour and says they "average 2–4% per transaction" (29 Apr 2026). [Source](https://restaurant.org/issues-and-advocacy/policy-agenda/swipefees/)
- A National Restaurant Association spokesperson put the figure at about 2.35% (2025–2026). [Source](https://www.paymentsdive.com/news/card-fees-creep-onto-restaurant-tabs/807634/)
- Fed data for 2023 (released 19 Dec 2025, latest available): average debit interchange was $0.52 per exempt transaction and $0.22–$0.24 per regulated transaction. [Source](https://www.federalreserve.gov/paymentsystems/files/debitfees_costs_2023.pdf)
- Stale (2021): exempt issuers held 39.0% of debit volume. [Source](https://federalreserve.gov/SECRS/2024/June/20240613/R-1818/R-1818-A_051124_159890_493132435059_1.pdf)

**Restaurant size and payment mix**
- US restaurants took $800.1B across 608,144 establishments in 2022, about $1.3M each (third-party summary of Census data; stale). [Source](https://upmetrics.co/market-research-reports/restaurants)
- In 2024 full-service places sold $552.7B and limited-service places $550.7B (USDA). [Source](https://ers.usda.gov/topics/food-markets-prices/food-service-industry/market-segments)
- The median revenue of restaurants sold as small businesses was $675,788 (BizBuySell, 2025–2026 listing data). [Source](https://www.bizbuysell.com/learning-center/valuation-benchmarks/restaurants/)
- Full-service operators self-reported average revenue of $1,784,303 for 2025 (TouchBistro survey). [Source](https://touchbistro.com/blog/restaurant-industry-statistics)
- Across all US consumer payments (not restaurants), people made 16 credit, 15 debit and 6 cash payments a month out of 47 in October 2025 (Fed Diary, released 11 May 2026). [Source](https://frbservices.org/news/press-releases/051126-findings-2026-diary-consumer-payment-choice)
- Credit cards were 34% of payments, debit 31% and cash 14% in the Atlanta Fed's 2025 survey. [Source](https://www.pewresearch.org/short-reads/2026/09/30/from-cash-to-credit-how-americans-payment-methods-have-changed-in-the-past-decade/)
- Stale (2022): 37% of diners paid by debit and 33% by credit, with credit taking the larger share of spend at fine dining. [Source](https://www.pymnts.com/news/payment-methods/2022/consumers-use-credit-cards-fine-dining-debit-qsr/)
- Average tips on Toast were 19.2% at full-service and 15.7% at quick-service restaurants in Q3 2026 (search summary; exact Toast page not confirmed). [Source](https://pos.toasttab.com/blog/data/restaurant-trends-2026-year-in-review)
- Denver's combined general sales tax is 9.15% in 2026; the city applies a separate rate to restaurant food and drink. [Source](https://trykintsugi.com/sales-tax-guides/usa/colorado/denver)

**What merchants pay**
- ✔ Square for Restaurants (Dec 2026): Free plan 2.6% + 15¢, Plus ($49 a month) 2.5% + 15¢, Premium ($149 a month) 2.4% + 15¢ for tapped, dipped or swiped cards; online 3.3% + 30¢ on Free and 2.9% + 30¢ on paid plans; keyed 3.5% + 15¢; custom pricing above $250,000 a year. [Source](https://squareup.com/us/en/point-of-sale/restaurants/pricing)
- ✔ Toast's own pricing page (Dec 2026) shows a $0 Starter Kit and a $69-a-month Point of Sale plan with "flat rate" processing but prints no rate. [Source](https://pos.toasttab.com/pricing)
- ✔ Third parties report Toast at 2.49% + 15¢ in person on the $69 plan and 3.09% + 15¢ on the $0 Starter Kit, rising to 3.69% + 15¢ when loyalty or gift-card features are used (NerdWallet, Aug 2026; Merchant Maverick, June 2025). [Source](https://hostmerchantservices.com/articles/toast-pricing/)
- Clover lists 2.3% + $0.10 in person and 3.5% + $0.10 keyed on restaurant plans (2026). [Source](https://www.clover.com/pricing/restaurant)
- ✔ An independent processor advertises interchange + 0.20% + 9¢ for restaurants and computes an all-in 2.31% on $50,000 a month at a $50 ticket (Dec 2026). [Source](https://hostmerchantservices.com/articles/toast-pricing/)
- A payments blog puts a typical US small business's all-in cost at 2.5–3.5% (2025, vendor content). [Source](https://www.clearlypayments.com/blog/how-much-are-payment-processing-fees-in-the-usa-in-2025/)

**Legal and legislative status**
- Judge Brian Cogan gave preliminary approval on 9 June 2026 to a revised settlement valued at about $38B covering more than 12 million merchants. [Source](https://thedailyrecord.com/2026/06/10/judge-approves-visa-mastercard-swipe-fee-settlement/)
- Visa's terms: a 10 bps cut in the combined average effective credit rate for five years, posted rates capped for five years, standard consumer credit capped at 125 bps, and freedom to accept commercial, premium and standard credit separately and to surcharge more flexibly. [Source](https://corporate.visa.com/en/sites/visa-perspectives/company-news/visa-statement-mdl-settlement.html)
- Restaurant groups and large retailers object; at the 16 Nov 2026 fairness hearing no final ruling was issued. [Source](https://gvwire.com/2026/11/16/visa-mastercard-urge-approval-of-38-billion-swipe-fee-settlement/)
- Restaurant Business reported that restaurants "aren't impressed" with the deal (June 2026). [Source](https://www.restaurantbusinessonline.com/financing/court-oks-38b-credit-card-swipe-fee-settlement-restaurants-arent-impressed)
- Senators Durbin and Marshall reintroduced the Credit Card Competition Act on 13 Jan 2026. [Source](https://www.durbin.senate.gov/newsroom/press-releases/durbin-marshall-reintroduce-the-credit-card-competition-act)
- President Trump endorsed the bill in January 2026 and again later in the year. [Source](https://www.paymentsdive.com/news/trump-backs-card-bill-again/826938/)
- The Senate passed its housing bill in March 2026 without the card amendment. [Source](https://www.pymnts.com/credit-cards/2026/senate-passes-housing-bill-without-credit-card-competition-act-amendment/)
- The 8th Circuit on 26 Oct 2026 upheld the vacatur of the Fed's 21¢ + 0.05% debit cap; the Fed may seek further review. [Source](https://www.venable.com/insights/publications/2026/11/eighth-circuit-vacates-federal-reserves-debit-card)
- Analysts and bankers expect no near-term fall in debit fees from that ruling (Oct–Nov 2026). [Source](https://www.americanbanker.com/news/court-ruling-makes-lower-swipe-fees-likely-not-imminent)
- Colorado SB26-134 would have barred interchange on sales tax from 1 Jan 2028; Governor Polis vetoed it on 3 June 2026, citing legal risk. [Source](https://paymentsdive.com/news/colorado-interchange-fee-law-vetoed/822002/)

### Inferences
**Wholesale cost estimate.** Inputs: the Visa and Mastercard rates above; a 61/39 regulated/exempt debit split (2021 Fed data, stale); network fees of 0.14% plus 2.2¢ a sale. The credit/debit split is my assumption, because I found no restaurant-specific source.

| Case | Credit (mid of four card tiers) | Debit (blended) | Network fees | Wholesale cost |
| --- | --- | --- | --- | --- |
| Full service, $45 ticket, 60% credit / 40% debit | 2.25% | 0.88% | 0.19% | 0.6 × 2.25 + 0.4 × 0.88 + 0.19 = **1.89%** |
| Quick service, $15 ticket, 50% / 50% | 2.47% | 1.65% | 0.29% | 0.5 × 2.47 + 0.5 × 1.65 + 0.29 = **2.35%** |

- Two cross-checks agree: Toast's payments cost of 2.00% of volume, and the independent processor's Visa-only example, which works out to 1.89% at a $50 ticket.
- American Express and exempt-debit-heavy customer bases push the figure up; a debit-heavy counter-service crowd at big-bank cards pulls it down.

**Effective merchant price at list rates (estimate: rate + fixed fee ÷ ticket).**

| Price list | $15 ticket | $45 ticket | $60 ticket |
| --- | --- | --- | --- |
| Toast $69 plan, 2.49% + 15¢ | 3.49% | 2.82% | 2.74% |
| Toast Starter Kit, 3.09% + 15¢ | 4.09% | 3.42% | 3.34% |
| Square Free, 2.6% + 15¢ | 3.60% | 2.93% | 2.85% |
| Square Premium, 2.4% + 15¢ | 3.40% | 2.73% | 2.65% |
| Clover, 2.3% + 10¢ | 2.97% | 2.52% | 2.47% |
| Stripe Terminal, 2.7% + 5¢ | 3.03% | 2.81% | 2.78% |

- Gross spread at a $45 ticket is therefore about 0.6–1.0% of volume (list price minus 1.9%). Toast's realized 50 bps is lower than its list spread because larger customers negotiate.
- Fixed per-transaction fees dominate small tickets. A 15¢ fee is 1.0% of a $15 sale and 0.33% of a $45 sale.
- Restaurants pay card fees on tax and tips. In Denver a $100 full-service food sale becomes about $128 charged (9.15% tax, 19.2% tip), so a 2.82% rate costs about $3.62, or 3.6% of menu sales (estimate). This is why owners feel fees are higher than the quoted rate.
- Planning figure for an independent restaurant's card volume: $500,000 to $1.3M a year, with $800,000 as a base case. The anchors are the $675,788 median sold restaurant, the $1.3M Census average and Toast's $1.31M per location; the share paid by card is my assumption of 85–90%.
- Effect of pending changes on a restaurant: if the settlement takes effect, a 10 bps cut on credit is worth about $480 a year on $800,000 of volume at 60% credit (estimate). The 125 bps cap applies only to "standard" consumer credit, which is the minority of restaurant spend. Whether a flat-rate POS passes any of it on is the vendor's choice.

### Gaps
- I found no reliable 2025–2026 source for the credit, debit and cash split of restaurant sales, or for card volume per independent restaurant.
- I found no official current US fee schedule for Visa or Mastercard assessments; the figures above come from processor guides that disagree slightly (0.13% to 0.15% for Mastercard).
- Toast's actual card rates are not published; the 2.49% and 3.09% figures are third-party reports.
- American Express OptBlue tiers come from one consulting site whose two pages conflict on ticket-size bands.
- The date and terms of any final settlement approval are unknown; an appeal could delay it to 2029 according to one bank analyst cited in November 2026 coverage.

---

## 3. Options for embedding payments: pricing, requirements, revenue share and what a 2–3 person startup can realistically do

### Takeaway
A small team should rent a payment facilitator rather than become one: Stripe Connect with Terminal is the fastest start but yields no margin at public prices, while revenue-share providers such as Tilled or a negotiated Stripe or Finix deal can plausibly yield 25–65 bps. Registering as a payment facilitator or sales organization is a later step that needs roughly $50M or more of annual volume and a dedicated compliance function.

### Cited Findings
**Stripe Connect and Terminal**
- ✔ Terminal: 2.7% + 5¢ per successful card-present transaction, +1.5% for international cards, +10¢ per authorization for Tap to Pay, +5¢ for optional point-to-point encryption, $10 a reader a month for cellular (Dec 2026). [Source](https://stripe.com/terminal)
- ✔ Readers: Stripe Reader S700 $299, S710 $299, M2 $59; select readers can run the platform's own POS app on the device. [Source](https://stripe.com/terminal)
- ✔ Connect, when the platform sets merchant pricing: $2 per monthly active account, 0.25% of payout volume and $0.25 per payout; when Stripe prices merchants directly the platform pays nothing (Dec 2026). [Source](https://stripe.com/pricing)
- Platforms can instead earn a revenue share when Stripe sets pricing; eligibility includes a $1M payments run rate; or they can get discounted buy rates and set their own prices, including interchange-plus (2026). [Source](https://stripe.com/connect/pricing)
- Terminal merchants validate PCI compliance on the shorter SAQ C form, with end-to-end encryption by default and a pre-filled form for the encrypted option (2026). [Source](https://support.stripe.com/questions/pci-compliance-for-stripe-terminal)

**Finix**
- ✔ Standard platform pricing: 0.30% + $0.15 per card transaction on top of interchange and network fees passed through; $0.50 for an American Express conveyed transaction; $5 per merchant onboarded; $2.50 per active merchant per month; $0.50 per next-day payout; $30 per dispute; no termination fee; fees apply to failed authorizations too (Dec 2026). [Source](https://finix.com/pricing/platforms)

**Tilled**
- ✔ Start-Up plan: 70% revenue share and a $500 monthly fee for platforms under $5M of monthly volume; Scaling plan: 80% and $2,500. Underwriting checks, dispute handling, card-present and surcharging are included (Dec 2026). [Source](https://www.tilled.com/pricing)
- ✔ Tilled's calculator assumes merchants pay 2.9% + $0.30 and "all-in partner costs" of 2.27% + $0.15. [Source](https://www.tilled.com/pricing)

**Rainforest, Payabli, Adyen, Worldpay, Fiserv**
- Rainforest sells interchange-plus buy rates with no revenue split and per-transaction tiers of roughly $0.20–$0.30 (third-party price tracker, 2026). [Source](https://pricingsaas.com/companies/rainforestpay)
- Rainforest raised a $29M Series B in September 2025. [Source](https://businesswire.com/news/home/20250908143729/en/Rainforest-Raises-%2429M-Series-B-to-Scale-Seamless-Embedded-Payments-for-Vertical-SaaS-Platforms)
- Payabli publishes no prices. [Source](https://payabli.com/learn/payfac/white-label-payment-gateway-2026-guide-for-saas-platforms/)
- Adyen charges a $0.13 processing fee plus interchange and a markup from 0.60%, with monthly invoice minimums (2026). [Source](https://www.adyen.com/pricing)
- Worldpay for Platforms (formerly Payrix, now within Global Payments) is quote-based and offers referral, facilitator-as-a-service and full facilitator tiers (2026). [Source](https://platforms.worldpay.com/)
- Fiserv says software vendors new to payments are generally offered a revenue share at the low end of its range (2026). [Source](https://merchants.fiserv.com/en-ca/partners/strategic-partners/isv-partnerships/)
- CardConnect (Fiserv) says revenue splits between 30% and 80% are common (2026, vendor claim). [Source](https://cardconnect.com/launchpointe/isv-growth/isv-payment-processing-residuals)

**Benchmarks for the software company's share**
- Referral models earn 5–15 bps; facilitator-as-a-service 30–100 bps; full facilitators 50–100 bps but need about $50M of annual volume (Rainforest guide, citing venture sources, 2026). [Source](https://www.rainforestpay.com/blog/embedded-payments-for-saas-platforms-a-buyers-guide)
- ✔ Rainforest's 2026 survey of "hundreds" of vertical software platforms (fielded Q1 2026, published 15 June 2026) found a 45 bps gap in median take rate between platforms with and without a C-level payments leader; only 25% had reached 71% payment adoption. [Source](https://www.rainforestpay.com/blog/2026-vertical-saas-embedded-payments-benchmarking-study)
- The same study reports a 53 bps take rate for emerging platforms and 98 bps for scaling ones (search summary of a gated report; vendor-authored). [Source](https://www.rainforestpay.com/benchmarks)
- Software vendors earning 20% or less through referral face weak economics (Worldpay and TSG report, July 2025). [Source](https://go2platforms.worldpay.com/hubfs/worldpay-for-platforms/us/reports/ROI%20of%20Embedded%20Payments_TSG_Jul%2025.pdf)

**Becoming a registered payment facilitator or sales organization**
- Visa and Mastercard each charge $5,000 to register a facilitator, renewed annually (trade press; date unclear). [Source](https://www.digitaltransactions.net/?p=21983)
- One guide puts the path at 12–18 months, $100k–$300k a year in compliance staff and systems, and $1M or more in reserves (2025–2026, vendor). [Source](https://convesio.com/knowledgebase/article/how-to-become-a-payment-facilitator/)
- A provider selling the alternative quotes $2.5M–$7M upfront and $0.5M–$1.5M a year (biased high). [Source](https://try.xplorpay.com/lp/payfac-as-a-service/)
- A registered sales organization needs a sponsor bank, at least $10,000 in registration fees and 3–6 months (2025–2026). [Source](https://www.globalpayments.com/insights/how-to-become-a-registered-iso)
- Example of a sales organization's margin: sell at interchange + 0.30% + $0.10, buy at interchange + 0.10% + $0.05, keep 0.20% + $0.05 (2026 vendor example). [Source](https://www.luqra.com/?p=6305)
- A facilitator is responsible for merchant identity, anti-money-laundering and sanctions checks, and funds chargebacks its merchants cannot cover; a sales organization generally carries no such exposure (vendor explainers, 2026). [Source](https://www.chargeflow.io/blog/who-pays-payfac-chargebacks-liability-reserves-sub-merchant-risk)
- A full PCI assessment for a service provider that handles card numbers costs $60k–$120k a year in assessor fees alone; a self-assessment costs $5k–$20k (vendor guides, 2026). [Source](https://www.scrut.io/post/calculating-your-actual-pci-compliance-cost-expert-guide-for-2026)

### Inferences
**Margin per restaurant under each option (estimates).** Model restaurant: $800,000 of card volume, $45 ticket, 17,778 transactions, wholesale cost 1.9% ($15,200). Merchant price 2.6% + 10¢ ($22,578, or 2.82%), which matches Toast's list price to the dollar.

| Option | What the startup keeps | Per restaurant per year | Notes |
| --- | --- | --- | --- |
| Referral or partner programme (processor prices the merchant) | 5–15 bps, or 30–50% of the processor's net | $400–$1,200; up to about $3,600 at the top of the percentage range | No compliance work, no price control |
| Stripe, Stripe-priced merchants | Nothing until a revenue-share deal | $0 | Merchant pays 2.81%, about the same as Toast |
| Stripe at public prices, startup-priced | Merchant price minus 3.07% | Negative unless merchants pay over 3.1% | 0.027 × 800,000 + 0.05 × 17,778 + Connect fees ≈ $24,548 |
| Finix at public prices | $22,578 − $15,200 − $5,279 | About $2,100 (26 bps) | Finix fees: 0.30% × 800,000 + $0.15 × 17,778 + $30 + $183 |
| Tilled Start-Up (70% share) | 0.7 × ($22,578 − $15,200) | About $5,165 (65 bps), less $6,000 a year fixed across all merchants | Assumes the share applies to price minus wholesale cost; not confirmed |
| Interchange-plus pricing at +0.30% + 10¢ on a 70% share | 0.7 × $4,178 | About $2,900 (37 bps) | What price-sensitive owners will ask for |
| Own sales organization, example buy rate | 0.20% + $0.05 | About $2,490 (31 bps) | Needs sponsor bank and registration |

- The same arithmetic for a quick-service restaurant ($400,000, $15 ticket, 26,667 transactions) gives Finix fees of $5,412 (1.35% of volume) and a loss at Toast's list price. Per-transaction cents must be negotiated down before selling to counter-service operators.
- Realistic choice for 2–3 people: start on Stripe Connect and Terminal, or on a revenue-share provider with a low fixed fee. Both handle merchant underwriting, identity checks, payouts and most PCI scope, and both can go live in weeks.
- Stripe's revenue-share threshold of a $1M run rate equals roughly two restaurants at $800,000 each, so the conversation about buy rates can start almost immediately. The share Stripe pays is not public.
- Expected net margin at small volume: 0–20 bps in the first months on public Stripe prices; 25–65 bps once on a revenue-share or negotiated buy-rate deal. A base case of 40–45 bps on 30 restaurants ($24M of volume) is about $96,000–$108,000 a year.
- A registered facilitator becomes arguable at about 60 restaurants by volume (60 × $800,000 = $48M), but the fixed compliance cost of $100k–$300k a year would consume most of the extra 20–30 bps until volume is several times larger.
- Chargeback risk is low for card-present restaurant sales, but under a facilitator-as-a-service contract the platform may still owe losses a closed restaurant cannot repay. The contract's liability clause matters more than the headline rate.

### Gaps
- Revenue-share percentages and buy rates from Stripe, Adyen, Worldpay, Fiserv, Payabli and Rainforest are not public; I found no reliable figures.
- Tilled's page does not define the base its 70% applies to. Finix's separate details page showed $0.30 rather than $0.15 per transaction in an earlier search; the main pricing page, read directly, says $0.15.
- I found no authoritative source for sponsor-bank fees or reserve requirements; all facilitator cost estimates come from vendors with something to sell.
- The BBPOS WisePOS E still appears as a supported Stripe reader with no price; a price tracker says it was listed at $249 until February 2026. [Source](https://pricingsaas.com/companies/stripe/diffs/2026W09)

---

## 4. Surcharging, dual pricing and cash discounts, including Colorado's rules

### Takeaway
Programmes that move card fees to the guest are now mainstream among small merchants and are the most profitable product a processor can sell a restaurant, but they are tightly ruled. In Colorado a surcharge is limited to 2% or the merchant's actual fee and cannot touch debit, while a true cash discount offered to everyone is allowed.

### Cited Findings
- ✔ Colorado C.R.S. 5-2-212 as amended (effective 1 July 2022): a seller may add a surcharge that is either capped at 2% of the payment or does not exceed the "merchant discount fee" it actually pays its processor. [Source](https://coag.gov/app/uploads/2025/05/Administrators-Interpretive-Opinion-Letter-Amendment-of-Surcharge-Statute.pdf)
- ✔ The surcharge must be a separate receipt line, only one may be charged per sale, and none may be applied to cash, cheque, debit card or gift card payments. [Source](https://coag.gov/app/uploads/2025/05/Administrators-Interpretive-Opinion-Letter-Amendment-of-Surcharge-Statute.pdf)
- ✔ The seller must post one of two statutory notices, on signage or before online checkout; violators are liable as creditors under the state consumer credit code and face action by its Administrator; the rule covers consumer sales, not business-to-business sales. [Source](https://coag.gov/app/uploads/2025/05/Administrators-Interpretive-Opinion-Letter-Amendment-of-Surcharge-Statute.pdf)
- The same statute says a discount for paying by cash or cheque is not a finance charge if offered to all buyers (2024 code text). [Source](https://law.justia.com/codes/colorado/title-5/consumer-credit-code/article-2/part-2/section-5-2-212)
- Colorado HB25-1090 (effective 1 Jan 2026) requires the total price including mandatory fees to be shown most prominently; restaurants comply if they disclose mandatory service charges and how they are distributed; breaches are deceptive trade practices. [Source](https://www.clarkhill.com/news-events/news/what-is-colorados-junk-fee-ban-compliance-checklist-for-hotels-restaurants-hospitality-businesses-hb-25-1090/)
- The Colorado Restaurant Association advises members to post fees on menus, at the register, online and on receipts (Jan 2026). [Source](https://coloradosun.com/2026/01/17/junk-fees-colorado-consumer-protection-tickets-rents-prices/)
- Visa cut its maximum surcharge from 4% to 3% on 15 April 2023 (rule still current), limits it to the merchant's cost, and allows it on credit only. [Source](https://www.paymentsdive.com/news/visa-new-credit-card-surcharge-cap-payments-ISO-merchant/647695/)
- Visa treats relabelled fees ("service fee", "non-cash adjustment") as surcharges; a compliant cash discount posts the card price and reduces it for cash (2025–2026 guidance summary). [Source](https://www.globalpayments.com/insights/everything-you-need-to-know-about-visas-surcharging-rules)
- A payments executive said Visa fines for non-compliant programmes start at $5,000 (trade press, date unclear). [Source](https://www.digitaltransactions.net/magazine_articles/acquirers-seek-answers-from-a-visa-surcharging-executive/)
- 35% of small businesses surcharge, up from 34%; restaurants and new businesses showed the largest increases (J.D. Power 2026, via an ISO's summary, Oct 2026). [Source](https://hostmerchantservices.com/2026/10/small-business-surcharge/)
- 16% of National Restaurant Association members had any surcharge in 2024, and the association has no 2025 data on dual pricing. [Source](https://www.paymentsdive.com/news/card-fees-creep-onto-restaurant-tabs/807634/)
- Toast's dual pricing takes 4% off orders paid fully in cash and recommends raising menu prices 4%; it cannot be combined with surcharging and is limited to eligible new US customers (2026). [Source](https://support.toasttab.com/en/article/Toast-Dual-Pricing-Overview)
- ✔ Toast does not offer surcharging in Connecticut, Maine or Massachusetts (Dec 2026). [Source](https://pos.toasttab.com/pricing)
- A consumer-advocacy site claims processors earn 5–10 times more on cash-discount merchants than on interchange-plus ones (uncited, 2025–2026). [Source](https://www.cardpaymentoptions.com/credit-card-processing/dual-pricing-in-merchant-services-why-are-payment-processors-suddenly-pushing-it)
- Trade press says dual pricing has made revenue shares more profitable and remains the main topic for sales organizations (2026). [Source](https://www.digitaltransactions.net/magazine_articles/splitting-the-difference/)
- ✔ One processor markets a cash discount programme that takes a restaurant's $16,740 of yearly Toast processing fees "to $0" (Dec 2026). [Source](https://hostmerchantservices.com/articles/toast-pricing/)

### Inferences
- Why restaurants adopt it: a 2.8–3.6% fee on sales is as large as the 3–5% pre-tax margin of a typical restaurant, so removing it can roughly double profit.
- Why processors push it (estimate): with a 4% card-price uplift, guests pay 3.85% of the card amount (4 ÷ 104). Against a 1.9% wholesale cost that leaves about 1.9% of card volume for the processor, its agent and the POS vendor, roughly four times Toast's 50 bps.
- In Colorado the surcharge route is narrow: a restaurant on a 2.8% effective rate could surcharge 2%, or up to its actual fee under the second option, and still could not surcharge the roughly 40% of volume on debit. A cash discount avoids the debit problem but changes the posted menu price.
- A POS that handles both models correctly (statutory signage text, receipt line, debit detection, total-price display) is a concrete product feature for Denver, and a compliance duty.
- Risks: card-brand fines, guest pushback (32% of surcharging merchants report cancelled purchases), Colorado consumer-credit liability, and exposure if a future settlement rewrites the surcharge rules.

### Gaps
- I found no Colorado Attorney General guidance that addresses dual pricing by name, and no source that settles whether a card surcharge must be folded into the HB25-1090 "total price". An enforcement-priorities memo exists but I did not read it. [Source](https://coag.gov/app/uploads/2025/12/2025.11.24-1090-Enforcement-Priorities-Memo.pdf)
- I did not confirm from the statute text whether the 2% option can exceed the merchant's actual cost; card-brand rules cap it at cost in any case.
- I found no sourced figure for the basis-point margin a sales organization earns on dual pricing, and no measured share of independent restaurants using it.
- This section is not legal advice; a Colorado lawyer should confirm the design before launch.

---

## 5. Hardware: station cost, who finances it, margins and subsidies

### Takeaway
A restaurant station costs about $1,900–$2,500 in commodity parts, and incumbents either discount it heavily or hide it in a higher card rate. A startup can avoid financing hardware at all by running on a $299 smart reader and customer-owned tablets.

### Cited Findings
- Guide-level ranges (2026): $500–$2,000 per station; terminals $300–$1,800; receipt and kitchen printers $150–$400; tablet kitchen displays $150–$600; purpose-built kitchen displays $900–$2,000. [Source](https://www.katalystos.com/blog/restaurant-pos-hardware-guide)
- Elo I-Series 4 touchscreen terminal $1,022–$1,200; 10-inch Elo Android unit $665–$895 (retailer listing, undated). [Source](https://www.newegg.com/POS-System/SubCategory/ID-3041)
- Star TSP143IV receipt printer $289; APG 18×16 cash drawer $247.95 (reseller listing, undated). [Source](https://spartanpos.com/collections/retail-pos-systems)
- Epson TM-T88VII receipt printer $415.99 against a $605.90 list price (CDW, 2026). [Source](https://www.cdw.com/product/epson-omnilink-tm-t88vii-receipt-printer-b-w-thermal-line/7750173)
- PAX A920 Pro handheld terminal $540–$544 (US reseller, 2026). [Source](https://pos.infor.com/products/pax-a920pro-smart-pos-mobile)
- Sunmi T2s 15.6-inch terminal €1,076.99 including VAT at an EU retailer (Feb 2026; not a US price). [Source](https://aio.lv/en/product--sunmi-p01220055--4813284.md)
- ✔ Stripe Reader S700 and S710 $299 each; M2 $59 (Dec 2026). [Source](https://stripe.com/terminal)
- ✔ Toast list prices: Flex terminal with tap reader $719 plus $50 a month, Toast Go 2 handheld $494, kitchen display $674 plus $35 a month, kitchen printer $305, receipt printer $296, cash drawer $134, kiosk $1,034 plus $90 a month (Merchant Maverick, June 2025, as checked Dec 2026). [Source](https://hostmerchantservices.com/articles/toast-pricing/)
- ✔ Toast advertised 60% off all hardware in December 2026. [Source](https://hostmerchantservices.com/articles/toast-pricing/)
- ✔ Toast says its Starter Kit has no upfront hardware cost "in Pay-As-You-Go plans" and that flexible payment options exist for hardware and onboarding (Dec 2026). [Source](https://pos.toasttab.com/pricing)
- Clover Station Duo costs $1,899 or $95 a month for 36 months (2026). [Source](https://www.clover.com/pricing/station-duo)
- ✔ Square: kitchen display software $20–$30 a device a month, kiosk software $99 a device a month, hardware from $59 (Dec 2026). [Source](https://squareup.com/us/en/point-of-sale/restaurants/pricing)
- Square's new kiosk costs $1,999 plus $99 a month (14 Oct 2026). [Source](https://squareup.com/us/en/press/square-kiosk-self-service-reimagined)
- Third-party terminal leases typically run 48 months and cannot be cancelled; one example totals $2,352 for a device worth a few hundred dollars (review site, 2025–2026). [Source](https://www.merchantmaverick.com/?p=27271)
- ✔ The FTC alleges Toast's "$0" hardware was paid for through higher processing fees and that leaving cost an undisclosed $150 for every month left on the contract; Toast denies the claims (complaint filed 29 Oct 2026). [Source](https://hostmerchantservices.com/articles/toast-pricing/)
- The FTC's own summary of the case (29 Oct 2026). [Source](https://ftc.gov/news-events/news/press-releases/2026/10/ftc-states-take-action-against-toast-inc-over-hidden-unauthorized-fees-deceptive-subscription)

### Inferences
- Countertop station at reseller prices (estimate): terminal $1,022–$1,200 + card reader $299–$544 + receipt printer $289–$416 + cash drawer $248–$323 = **$1,858–$2,483**. Add $150–$400 for a kitchen printer or $300–$800 for a kitchen screen.
- Toast's typical full-service set (two terminals, three handhelds, kitchen display, two printers, drawer) lists at $4,329 plus $135 a month in device fees. [Source](https://hostmerchantservices.com/articles/toast-pricing/)
- Minimal start (estimate): one S700 reader running the POS app plus a $289 printer is about $590 a station.
- Who pays for hardware today: the vendor through discounts (Toast's hardware line loses money), the merchant through a higher card rate (the 0.60-point gap between Toast's two plans is $4,800 a year on $800,000 of volume, more than a starter kit costs), instalment plans (Clover's 36 payments total $3,420, a $1,521 premium over cash), or third-party leases.
- For a startup, selling hardware at cost with no lock-in avoids the practices now under FTC challenge and avoids tying up cash. Each subsidised $1,000 needs 2.5–4 months of a location's net revenue to recover at $3,200–$5,400 a year.

### Gaps
- I found no reliable US prices for Sunmi terminals, the Epson TM-U220 kitchen printer or current iPads, and no source for reseller or distributor margins on POS hardware.
- Toast's current hardware prices are known only through third parties and a promotion; the list prices date from June 2025.
- I found no data on hardware failure or replacement rates.

---

## 6. Operating costs for a small POS vendor

### Takeaway
At 10–300 locations the fixed costs that matter are people (support and onboarding), not infrastructure or compliance, provided card data stays with the payment provider. Round-the-clock support is the one promise that is expensive to keep at this scale.

### Cited Findings
- Hosting: the median private B2B software company spends 5% of ARR on hosting and, at $3M–$5M ARR, 3% on DevOps (SaaS Capital survey of 1,000+ companies, 2026). [Source](https://www.saas-capital.com/wp-content/uploads/2026/06/Spending-Benchmarks-for-Private-B2B-SaaS-Companies-2026-W1.pdf)
- A second 2026 benchmark puts cloud infrastructure at 8–15% of revenue, median 11.5% (different definition and sample). [Source](https://byteiota.com/?p=13495)
- Outsourced US-based support costs $28–$45 per agent hour; nearshore $14–$25; offshore $8–$16; technical tiers add about 20%; per-ticket pricing runs $1–$7 (vendor guides, 2026). [Source](https://www.eesel.ai/blog/customer-service-outsourcing-cost)
- One seat staffed around the clock is 168 hours a week, about five full-time agents (2026). [Source](https://www.designrush.com/agency/outsourced-customer-support/trends/outsourced-customer-support-cost)
- ✔ Toast and Square Premium both advertise 24/7 support (Dec 2026). [Source](https://squareup.com/us/en/point-of-sale/restaurants/pricing)
- Professional POS installation is priced from $0 (bundled) to about $700, or $100–$500 by another guide; full setup can reach $3,000–$10,000 a location (vendor guides, 2026). [Source](https://merchants.doordash.com/en-us/blog/restaurant-pos-systems-cost)
- SOC 2: about $15,000 all-in for a company under 15 people in year one (one vendor), $25,000 or more (another); the audit alone $12k–$20k; upkeep $15k–$40k a year (2025–2026). [Source](https://drata.com/grc-central/soc-2/how-much-does-a-soc-2-audit-cost)
- A lower first-year SOC 2 estimate: $4,000 platform + $6,000 staff time + $5,000 audit (Mar 2025). [Source](https://www.probo.com/blog/2025-03-04-what-is-soc2-cost)
- Insurance: median cyber premium $2,900 (range $1,000–$8,800); technology errors-and-omissions with cyber about $2,000 at pre-seed and $3,500 at seed (Vouch, 2025–2026). [Source](https://www.vouch.us/blog/startup-insurance-costs)
- PCI: card-present merchants on Stripe Terminal use a short self-assessment; a service provider that touches card numbers and exceeds 300,000 transactions a year needs an assessor-led report (2026). [Source](https://www.scrut.io/post/calculating-your-actual-pci-compliance-cost-expert-guide-for-2026)
- ✔ Finix and Tilled include merchant identity checks, sanctions screening, dispute tools and PCI forms in their platform service (Dec 2026). [Source](https://www.tilled.com/pricing)

### Inferences
- A dedicated outsourced 24/7 US seat costs 168 × 52 × $28–$45 = **$245,000–$393,000 a year** (estimate). That exceeds the whole revenue of a 30-location book ($96,000–$228,000 a year on my section 7 figures). Founders carrying a phone rota, with an after-hours answering service billed per ticket, is the only affordable way to offer it early.
- Onboarding labour (assumption, not sourced): 10–20 hours per location for menu build, install and staff training. At $30–$50 an hour that is $300–$1,000, in line with market installation prices.
- Hosting at 5–12% of software revenue is $50–$290 a year per location at $100–$200 a month subscriptions (estimate); a fixed floor for a production environment applies below about 50 locations.
- Compliance stack in year one if card data never touches the startup's servers (estimate from the ranges above): SOC 2 $15,000–$25,000 (optional until larger customers ask), insurance $2,000–$3,500, PCI self-assessment near zero to $5,000.

### Gaps
- I found no reliable source for absolute hosting cost of a POS at 10–300 locations, for legal set-up costs (terms of service, merchant agreements, payment-partner contract review), or for per-location onboarding hours.
- The support and PCI figures come from vendor marketing content with undisclosed methods.

---

## 7. Benchmarks: closures, churn, LTV:CAC, sales productivity and what resellers and referrers earn

### Takeaway
Plan for 15–25% of locations to leave each year, mostly through closure and ownership change, and for a referral partner to cost $1,000–$2,000 per restaurant at incumbent rates. Warm-network selling is the startup's main cost advantage, because incumbents spend thousands of dollars per location on sales pay alone.

### Cited Findings
- The number of US independent restaurants fell 2.3% in 2025 to 412,498, a net loss of about 9,500; full-service independents fell 2.6% (Technomic, reported 2026). [Source](https://www.restaurantbusinessonline.com/operations/number-independent-restaurants-declined-23-2025)
- In the first half of 2026 there were about 7,593 US restaurant closures, of which independents were just under half across the US and Canada (RestaurantData). [Source](https://www.qsrweb.com/news/qsrs-lead-2026-restaurant-closures/)
- About 80% of restaurants survive their first year by Toast's reading of labour statistics; a secondary source gives food-service survival of 86% after one year and 56% after five (cohort dates unclear; treat as possibly stale). [Source](https://pos.toasttab.com/blog/on-the-line/average-lifespan-of-a-restaurant)
- Stale (1990s–2005 data): a widely cited study found about 26% of restaurants fail in year one and about 60% by year three. [Source](https://news.osu.edu/restaurant-failure-rate-much-lower-than-commonly-assumed-study-finds/)
- ✔ Restaurants "frequently experience 25% to 45% annual logo churn" at payment processors, from failures, POS migrations and ownership turnover; typical merchant life 2–5 years (payments research blog, 2026). [Source](https://www.clearlypayments.com/blog/what-merchant-churn-looks-like-by-vertical-2026-industry-report/)
- ✔ 53% of full-service operators switched or bought a POS in the past year, down from 71%; reasons were features (60%), lower costs or fees (57%) and technical issues (37%); 81% use POS-integrated payments, up from 66% (survey of 600+ US operators, 2–25 Oct 2025). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf)
- Software benchmarks (secondary aggregators, 2025–2026): SMB annual gross churn 11–13%, 15% or 20–25% depending on source; median payback 15 months; median LTV:CAC 2.1 against a 3:1 rule of thumb; median gross revenue retention 88%. [Source](https://knowledgelib.io/finance/industry-benchmarks/saas-industry-benchmarks-2026/2026)
- Agent splits: the norm is now about 80% to the agent and 20% to the sales organization (trade press, 2026). [Source](https://www.digitaltransactions.net/magazine_articles/splitting-the-difference/)
- One sales organization offers up to 85% residuals, $300 on approval and bonuses up to $5,000 (vendor promotion, date unclear). [Source](https://www.digitaltransactions.net/total-merchant-services-offers-up-to-85-residuals-with-new-pos-system/)
- Toast Advocates pays tiered rewards up to $2,000 per successful referral (announced April 2026). [Source](https://pos.toasttab.com/news/toast-launches-toast-advocates)
- Shift4's restaurant POS referral bonus was $1,000, promoted to $2,000 (terms through mid-2024; possibly stale). [Source](https://www.skytab.com/referral/terms)
- Clover resellers are said to earn $20–$40 per merchant per month (unverified vendor blog, April 2026). [Source](https://www.orderpin.co/?p=8620)
- A former Toast rep described a quota of about 5 to 5.5 deals a month (undated anecdote). [Source](https://www.repvue.com/companies/Toast/salaries/account-executive)
- Toast raised locations closed per rep by 13% while shrinking territories 27% (SaaStr, date unclear). [Source](https://www.saastr.com/toast-we-asked-our-sales-reps-to-close-more-with-smaller-territories-it-worked)

### Inferences
- The churn sources measure different things. Technomic's 2.3% is a net change in the count after openings. The 25–45% figure counts every time a processor loses a merchant, including POS switches. Software benchmarks are not restaurant-specific. A 15–25% annual location churn assumption sits between them and is my estimate.
- Revenue per location for the startup (estimate): subscription $100–$200 a month plus 25–65 bps on $800,000.

| Case | Subscription | Payments | Per location per year | 30 locations | 100 | 300 |
| --- | --- | --- | --- | --- | --- | --- |
| Low | $100 a month | 25 bps | $1,200 + $2,000 = $3,200 | $96,000 | $320,000 | $960,000 |
| Base | $150 a month | 45 bps | $1,800 + $3,600 = $5,400 | $162,000 | $540,000 | $1,620,000 |
| High | $200 a month | 65 bps | $2,400 + $5,200 = $7,600 | $228,000 | $760,000 | $2,280,000 |

- Lifetime value (estimate): base-case $5,400 a year ÷ 20% churn = $27,000 of lifetime revenue per location before servicing cost. A 3:1 rule supports up to about $9,000 of acquisition cost; a warm referral plus $1,000 of labour and hardware subsidy is far below that.
- What a referrer or reseller earns per restaurant (estimate): one-off $1,000–$2,000 from Toast or Shift4; $240–$480 a year from a Clover-style residual; about $2,000 a year for an agent on an 80% split of a 0.20% + $0.05 margin at $800,000 of volume.
- Matching the incumbents' $1,000–$2,000 referral bounty costs 2–7 months of a location's revenue in the cases above.

### Gaps
- I found no audited churn figure for any restaurant POS vendor, and no current official survival table for restaurants by cohort.
- SpotOn, Clover and Shift4 do not publish partner residual amounts.
- The 53% switching figure comes from a POS vendor's survey that mixes switching with first purchases, and it is far above any plausible steady-state rate.

---

## 8. Funding: how such startups were financed in 2024–2026, residual financing, portfolio values and exits

### Takeaway
Venture money for restaurant technology in 2025–2026 went mostly to AI tools and niche platforms rather than to new general POS systems, and POS exits have been modest relative to capital raised. A small POS with payments is more naturally financed by revenue: its processing residuals are a saleable and borrowable asset.

### Cited Findings
- Median seed round $6.1M at $27.2M pre-money in Q3 2026; seed deal count down 27% (Carta data as summarised by SaaStr, Nov 2026; another summary gives a $19.7M valuation). [Source](https://www.saastr.com/5-interesting-learnings-from-cartas-q3-2026-data-100b-raised-in-six-months-21-fewer-deals-and-1-in-3-series-a-rounds-is-a-bridge/)
- Carta's own Q3 2026 report (published Nov 2026). [Source](https://carta.com/data/state-of-private-markets-q3-2026)
- Restaurant POS: $98M across 3 deals in the trailing 12 months against $41M across 5 before; restaurant technology overall 32 deals worth at least $766M (2026 tracker). [Source](https://newmarketpitch.com/blogs/news/pos-software-funding-analysis)
- Nearly half the POS startups on one funding ranking last raised before 2023 (2026). [Source](https://www.marketscale.com/industries/retail/nearly-half-the-pos-startups-on-a-new-funding-ranking-last-raised-before-2023)
- Chowbus raised an $81M Series E on 11 Mar 2026 (total $209M), led by Prysm Capital and Left Lane Capital. [Source](https://chowbus.com/news/chowbus-raises-81m-series-e)
- Dripos, a coffee-shop POS, raised an $11M Series A led by Base10 in April 2024 (total about $16–$17M). [Source](https://techcrunch.com/2024/04/24/coffee-shop-software-dripos-square-toast)
- ✔ Dripos runs its POS app on Stripe's S700 reader, per Stripe's case study (Dec 2026). [Source](https://stripe.com/terminal)
- Recent US seed rounds in restaurant technology: Arc $11M (a16z, May 2026), Magic $10M (Lerer Hippeau, Oct 2025), Marble $5.5M (Contrary, Nov 2025), Loman AI $3.5M (Next Coast, Aug 2025), Dishio $2.5M at a $20M valuation (mid-2026). [Source](https://newmarketpitch.com/blogs/news/restaurant-technology-list-deals)
- Grazzy raised a $4.5M seed led by Next Coast Ventures and Tuesday Capital (2025–2026). [Source](https://www.restaurantbusinessonline.com/technology/same-day-pay-app-grazzy-raises-45m)
- Y Combinator lists its funded restaurant technology companies (2026). [Source](https://www.ycombinator.com/companies/industry/Restaurant%20Tech)
- Residual portfolios sell for 12–36 times monthly residual, most quality books 18–28 times; books under $250,000 a month fetch 16–24 times; attrition is the main driver (broker, 2026). [Source](https://windsordrake.com/sell-my-iso-portfolio/)
- A second valuation guide for payment processing businesses (2026). [Source](https://www.ctacquisitions.com/guides/payment-processing-business-valuation/)
- Residual lending: loans up to five times the monthly residual stream, up to $2M, repaid by temporary assignment of residuals (trade press; terms probably pre-2024, stale). [Source](https://www.digitaltransactions.net/?p=5157)
- ✔ Tilled advertises a "Portfolio Buy-Back" that pays upfront for a platform's residuals (Dec 2026). [Source](https://www.tilled.com/pricing)
- Exits: Shift4 bought Revel Systems for $250M (2024). [Source](https://www.restaurantbusinessonline.com/technology/payment-processor-shift4-acquire-revel-systems-250m)
- Harris (Constellation Software) bought TouchBistro in July 2026 for a reported C$100M or so; terms were not confirmed. [Source](https://betakit.com/touchbistro-acquired-by-subsidiary-of-constellation-software/)
- TouchBistro had raised about $319M (Dealroom; a German report says about €140M). [Source](https://dealroom.co/news/138281-constellations-harris-acquires-touchbistro-after-startup-raised-319m/)
- Thoma Bravo agreed to buy Olo for about $2B (2025). [Source](https://www.pymnts.com/cpi-posts/thoma-bravo-to-acquire-restaurant-tech-firm-olo-in-2-billion-deal/)
- DoorDash bought SevenRooms for $1.2B (2025). [Source](https://www.restaurantbusinessonline.com/technology/10-biggest-restaurant-technology-acquisitions-ever)
- PAR bought Delaget for $132M (2025). [Source](https://www.restaurantbusinessonline.com/technology/tech-supplier-par-acquires-restaurant-data-company-delaget-132m)
- Stale (2022): SpotOn's last disclosed valuation was $3.6B. [Source](https://www.restaurantbusinessonline.com/technology/pos-provider-spoton-raises-300m-second-time-year)

### Inferences
- Thirty restaurants at 45 bps on $800,000 each produce $9,000 a month of residuals. At 18–28 times, that stream would be valued at $162,000–$252,000 (estimate), and only if the contract with the payment provider makes the residuals assignable and they survive termination.
- The TouchBistro outcome (about C$100M after roughly $319M raised) and Revel's $250M show that a general-purpose restaurant POS without dominant payments economics has not returned venture-scale multiples. Chowbus, focused on Asian restaurants, kept raising at scale. Niche focus and payments attach appear to be what investors paid for.
- A network-led start to 30–50 locations needs little outside capital on the cost figures in sections 5 and 6; the first financing question is more likely hardware and working capital than a seed round.

### Gaps
- I found no US restaurant POS-with-payments pre-seed or seed round in 2025–2026 with disclosed terms; the examples above are adjacent categories.
- Carta's median seed valuation is reported two ways and I could not read the primary report.
- I found no current (2025–2026) terms from residual lenders, and no data on what a software platform's residuals, as distinct from a sales organization's, sell for.

---

## 9. Later revenue lines: merchant cash advances and lending

### Takeaway
Lending against card receipts is a high-margin add-on that Toast and Square run through bank partners, with a fixed fee of roughly 10–14% of the advance collected from daily sales. A small vendor can only reach it by referring merchants to a capital provider for a share, and the terms of such shares are not public.

### Cited Findings
- ✔ Toast Capital and other non-payments fintech produced $69M of gross profit in Q3 2026 ($177M in nine months), 11 bps of card volume; defaults were "within our expectations". [Source](https://www.webull.com/news/15866284458679296)
- ✔ Toast has begun holding some loans on its own balance sheet, which it says is more profitable, while most originations still go through its partner programme (3 Nov 2026 call). [Source](https://www.webull.com/news/15866284458679296)
- Toast Capital loans are issued by WebBank, carry one fixed fee and no interest, and are repaid by a fixed percentage of daily card sales including tax and tips; target terms are 90, 270 or 360 days for $1,000 to $300,000 (2026). [Source](https://support.toasttab.com/en/article/Toast-Capital-FAQ)
- Toast's own example is a $1,000 fee on a $10,000 loan; longer targets carry larger fees and smaller daily holdbacks; a lien is taken on receivables (2026). [Source](https://support.toasttab.com/en/article/What-Are-the-Differences-Between-Toast-Capital-Loans-with-Different-Target-Repayment-Periods)
- ✔ The FTC complaint says a Toast Capital loan becomes due in full when a customer cancels or switches provider (allegation, 29 Oct 2026). [Source](https://hostmerchantservices.com/articles/toast-pricing/)
- Square Loans are issued by Square's own industrial bank; more than $32B has been originated since 2014; the average loan is about $10,000, loss rates are under 3% and repayment averages about 10 months (Square press page, 2025–2026). [Source](https://squareup.com/us/en/press/expanding-access-to-square-loans)
- Square Loans collect a fixed share of daily card sales, require at least one-eighteenth of the balance every 60 days and offer $100 to $350,000 (2026). [Source](https://squareup.com/us/en/banking/loans)
- Square originated an estimated $1.9B in Q1 2026 (trade estimate). [Source](https://debanked.com/?p=208324)
- Block passed $200B of total credit extended across its products (20 Jan 2026). [Source](https://www.businesswire.com/news/home/20260120125532/en/Block-Inc.-Surpasses-200-Billion-in-Credit-Provided-to-Customers-Continuing-to-Address-Global-Lending-Gaps/)
- Merchant cash advances for restaurants carry factor rates of 1.15–1.50 (trade press, 2026). [Source](https://www.nrn.com/restaurant-operations/what-restaurant-operators-should-know-about-pos-embedded-financing)
- A 1.4 factor over 14 months is roughly 34% a year (Bankrate example, 2026). [Source](https://www.bankrate.com/loans/small-business/merchant-cash-advances)
- The CFPB withdrew its earlier position on whether cash advances are "credit" under fair-lending law (May 2026). [Source](https://www.goodwinlaw.com/en/insights/publications/2026/05/alerts-finance-fs-cfpb-retracts-position-cash-advances)
- Several states now require cost disclosures for commercial financing (Mar 2026). [Source](https://www.venable.com/insights/publications/2026/03/state-commercial-financing-disclosure-laws)
- Embedded-capital providers say platforms earn a share of each funding with no credit risk; none publishes the share (provider content, 2026). [Source](https://www.liberis.com/insights/a-guide-to-embedded-capital-the-new-saas-growth-engine)

### Inferences
- A 10% fee repaid evenly over 270 days is roughly a 27% annualized cost on the average balance (0.10 ÷ 0.5 ÷ (270 ÷ 365); estimate). That is cheaper than a typical cash advance and explains the demand Toast reports.
- Lending adds about 11 bps of volume at Toast's scale and maturity. The same ratio on a 30-restaurant, $24M book would be about $26,000 a year, but a referral share would be a fraction of that (estimate).
- The lender's edge is daily sales data and control of the settlement flow, both of which a POS that owns the payments relationship has. This is a reason to own the merchant payment relationship from the start, not a year-one product.

### Gaps
- I found no public figures for Toast Capital's origination volume, loss rate or fee income split, and no Square Loans fee schedule for the US beyond a third-party example of $1,400 on $10,000.
- I found no verified revenue-share terms for platforms that refer merchants to capital providers. One low-quality source says Parafin is joining Stripe; I could not confirm it.

---

## Appendix: spreadsheet inputs in one place

| Input | Value to start with | Basis |
| --- | --- | --- |
| Card volume per independent restaurant | $800,000 a year (range $500,000–$1.3M) | Estimate; anchors in section 2 |
| Average ticket | $45 full service, $15 quick service | Assumption |
| Wholesale card cost | 1.9% full service, 2.35% quick service | Estimate from Visa and Mastercard 2026 schedules |
| Merchant price to benchmark against | 2.49–2.6% + 10–15¢ (2.8–2.9% effective at $45) | Toast and Square list prices, Dec 2026 |
| Startup net payments margin | 25 / 45 / 65 bps | Estimate, section 3 |
| Subscription | $100 / $150 / $200 a month | Assumption; Toast $69, Square $49–$149 entry prices |
| Net revenue per location | $3,200 / $5,400 / $7,600 a year | Estimate, section 7 |
| Annual location churn | 15–25% | Estimate, section 7 |
| Station hardware at cost | $1,900–$2,500; minimal $590 | Estimate, section 5 |
| Onboarding labour | $300–$1,000 a location | Assumption, section 6 |
| Referral bounty to match | $1,000–$2,000 | Toast and Shift4 programmes |
| Payment platform fixed fees | $0 (Stripe, Finix) to $500 a month (Tilled) | Pricing pages, Dec 2026 |
| Compliance and insurance, year one | $2,000–$8,500 without SOC 2; add $15,000–$25,000 with it | Section 6 |
| One outsourced 24/7 US support seat | $245,000–$393,000 a year | Estimate, section 6 |
| Residual book value | 18–28 times monthly residual | Broker sources, 2026 |
| Toast comparison | $13,243 ARR and $1.31M volume per location; 50 bps payments; 14-month payback | Toast Q3 2026 and Q4 2025 |

## Source conflicts and which side is more credible

- Colorado surcharge limit: news coverage says "2%"; the Attorney General's letter says 2% or the actual merchant discount fee. The letter is the primary source and more credible.
- Stripe Reader S700: $299 on Stripe's page (read directly) against $329 in an older search result. Stripe's page is more credible.
- Tilled's higher tier: 80% on Tilled's page (read directly) against 75% on a third-party site. Tilled's page is more credible.
- Square in-person rate: 2.6% + 15¢ on the restaurant pricing page (read directly) against 2.6% + 10¢ on a Square campaign page. The pricing page is more credible for restaurant plans.
- States suing Toast: eight in the FTC's and American Banker's accounts; one law-firm note says seven plus two California local governments. Unresolved; the FTC release is primary. [Source](https://www.americanbanker.com/payments/news/why-the-ftc-and-8-states-are-suing-payments-fintech-toast)
- Referral economics: 5–15 bps (vendor guide) against 30–50% of processing revenue (McKinsey, secondhand). They can both hold if the processor's own net margin is 30–50 bps, but for small restaurants paying list prices the percentage method gives more; the outcome depends on the contract.
- Cost of becoming a facilitator: $100k–$300k a year against $2.5M–$7M upfront. Both come from vendors; the higher figure is from a firm selling the alternative and is less credible.
- Restaurant churn: see section 7; the measures differ rather than conflict.
- Toast payback: management says about 14 months for the core business. My own ratios cannot reproduce it without gross-add data, so the management figure stands as stated and unverified.
