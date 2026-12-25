# What it takes to build a restaurant POS in 2026–2027, and the alternatives to building from scratch

Research notes for the Denver restaurant POS market plan. Compiled 23–24 December 2026. Scope: United States only; a team of 1–3 people with a limited budget, selling to independent restaurants.

## Key findings

A dagger (†) marks a page I read in full; other links rest on search-result extracts. "Vendor" means the source sells what it measures.

1. Taking orders and payments no longer differentiates a POS: 44% of operators planned to replace or significantly upgrade their POS in 2026, pushed by shallow integrations, hard-to-use data and slow vendor innovation (HT study published 29 Oct 2025; article 2 Feb 2026). [Source](https://hospitalitytech.com/why-44-restaurants-may-change-pos-2026) †
2. Operators who switched POS did it for features (60%) and lower costs or fees (57%); they chose the new one on reliability (37%), ease of use (33%) and price (32%) (TouchBistro, 600+ US full-service operators, fielded 2–25 Oct 2025; vendor). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †
3. Budgets are small: full-service operators report an average technology spend of $196 a month, and 81% already take payments through their POS vendor (Oct 2025; vendor). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †
4. Contract terms are a live grievance: on 29 Oct 2026 the FTC, the Colorado Attorney General, six other state AGs and two California local government law offices sued Toast, alleging hidden fees, a $150-per-remaining-month early termination fee, obstructed cancellation and false "24/7/365" support claims (allegations; the court has not ruled). [Source](https://www.ftc.gov/news-events/news/press-releases/2026/10/ftc-states-take-action-against-toast-inc-over-hidden-unauthorized-fees-deceptive-subscription) †
5. Offline operation is the reliability test: the AWS outage of 20 Oct 2025 disrupted Toast restaurants, and on 24 Oct 2025 Toast committed to seamless offline mode, offline handling of online orders and redundant payments. [Source](https://community.toasttab.com/t5/product-updates/an-update-on-the-10-20-outage-and-next-steps/td-p/17144) †
6. Square, which runs payments, POS and login across several AWS regions, restored service in about 30 minutes in the same outage, and sellers with offline payments switched on saw minimal disruption (6 Nov 2025). [Source](https://squareup.com/ca/en/the-bottom-line/inside-square/aws-outage-square-reliability) †
7. Even the leader's offline mode is partial: Toast needs a hardwired local hub device for device-to-device sync, stores card payments with decline risk, and loses online ordering, gift cards and loyalty while offline (docs read Dec 2026). [Source](https://doc.toasttab.com/doc/platformguide/platformOfflineModeLocalSync.html)
8. A small team can avoid EMV certification: with semi-integrated terminals the payment application's owner holds the certification, while direct Level 3 certification is quoted at 3–6 months and $50,000–$200,000 per terminal model (single vendor estimate, undated). [Source](https://www.digitaltransactions.net/magazine_articles/why-semi-integrated-solutions-are-the-future-of-payments/) and [Source](https://payhuddle-website-case-studies.s3.ap-south-1.amazonaws.com/Articles/Overcome-challenges-in-a-processor-driven-market.pdf)
9. Stripe Terminal gives a tiny team pre-certified readers and store-and-forward offline payments (up to $10,000 per offline transaction), but its JavaScript SDK and Tap to Pay on Android do not work offline (docs read Dec 2026). [Source](https://docs.stripe.com/terminal/features/operate-offline/overview) † and [Source](https://docs.stripe.com/terminal/features/operate-offline/collect-card-payments)
10. Stripe's US in-person rate is 2.7% + 5¢, and a platform that sets its own merchant pricing pays $2 per active account per month plus 0.25% + 25¢ per payout (pricing pages read Dec 2026). [Source](https://stripe.com/terminal) and [Source](https://stripe.com/connect/pricing)
11. DoorDash's Marketplace API is "limited access": applications are reviewed, and production needs certification of every required feature plus a 14-day partner onboarding SLA (docs read 24 Dec 2026). [Source](https://developer.doordash.com/en-US/docs/marketplace/overview/getting_started/general_integration_requirements) †
12. Uber Eats production access needs allowlisting by Uber, an NDA and API licence, and a 99% order-injection success rate (docs read Dec 2026). [Source](https://developer.uber.com/docs/eats/guides/getting-started) and [Source](https://developer.uber.com/docs/eats/quality-and-performance)
13. Middleware is the realistic first route to the delivery marketplaces: Deliverect lets a new POS build one integration and certify it with Deliverect (POS API reference updated 19 Mar 2026). [Source](https://developers.deliverect.com/docs/building-a-pos-integration)
14. Platform openness differs sharply: Square's APIs are self-serve and it takes 20% of subscription revenue from marketplace-referred sellers; Clover pays developers 70% of net subscription revenue; Toast says it "is not able to integrate with all interested integration partners" (docs read Dec 2026). [Source](https://developer.squareup.com/docs/app-marketplace/rev-share) and [Source](https://docs.clover.com/docs/monetizing-your-apps) and [Source](https://doc.toasttab.com/doc/devguide/integrationDevProcess.html) †
15. Chowbus, the family restaurant's current POS, publishes no API documentation and has no developer portal; its data moves only through private partner integrations (third-party assessment, Aug–Sep 2026). [Source](https://supergood.ai/api-report-card/chowbus-pos)
16. Mainstream systems handle kitchen languages with one manually typed alternate name per item (Toast "Kitchen Name", Square "kitchen-facing name", Clover "alternate name"); Chowbus says it prints Chinese tickets automatically whatever language the order was entered in (vendor, 2026). [Source](https://support.toasttab.com/en/article/How-to-print-menu-items-in-Spanish-on-Kitchen-Tickets) and [Source](https://www.chowbus.com/blog/best-pos-for-chinese-restaurants-2026)
17. Printing Chinese is a hardware and encoding problem as much as a software one: TouchBistro says kitchen impact printers do not support non-Latin characters, and Square sellers report "??????" on Epson TM-U220B and Star SP742 printers (support pages read Dec 2026). [Source](https://cdn.touchbistro.com/help/articles/printing-chinese-or-other-non-english-characters-on-your-kitchen-tickets)
18. AI adoption is lower than vendors suggest: the National Restaurant Association found 26% of operators using AI tools and only 6% using AI for customer orders (Feb 2026), against 87% "using some form of AI" in a vendor survey (Oct 2025). [Source](https://www.restaurantdive.com/news/national-restaurant-assocation-artificial-intelligence-adoption/812418/) and [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †
19. Toast IQ, launched Oct 2025, had 40,000 weekly active locations out of about 171,000 by the Q1 2026 earnings call (7 May 2026). [Source](https://www.fool.com/earnings/call-transcripts/2026/05/07/toast-tost-q1-2026-earnings-call-transcript/)
20. Evidence that AI coding tools cut build time is mixed: METR's trial (published 10 Jul 2025) found experienced developers 19% slower with AI, and its 24 Feb 2026 update says developers are "likely more sped up" now but that it could not measure this reliably. [Source](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) and [Source](https://metr.org/blog/2026-02-24-uplift-update/)
21. Effort estimates differ by an order of magnitude: a white-label vendor says its full cloud restaurant POS took "800+ person months" (page modified 26 Nov 2024), while agencies quote a first version at $15,000–$30,000 in 12–16 weeks plus $5,500–$13,000 a month to maintain. [Source](https://www.orderpin.co/white-label/) † and [Source](https://www.raftlabs.com/blog/cost-to-build-app-like-toast-pos) †
22. Recent successful entrants started next to the POS, in one niche: Dripos began in 2019 as a coffee-shop ordering app and moved into POS when Stripe Terminal appeared; Chowbus added POS in 2022 after delivery and reported more than $120 million ARR in March 2026. [Source](https://stripe.com/newsroom/stories/dripos-and-stripe) † and [Source](https://www.restaurantbusinessonline.com/technology/why-pos-company-dominates-market-asian-restaurants) †
23. Open-source bases are weaker than they look: Odoo's POS core is open source but its kitchen display, booking and order tracking need the paid Enterprise edition; URY is AGPL-3.0; SambaPOS has been closed-source since version 4. [Source](https://www.cybrosys.com/odoo/odoo-books/v20-community-edition/point-of-sale-and-restaurant/features-that-need-odoo-enterprise/) and [Source](https://github.com/ury-erp/ury) and [Source](https://forum.sambapos.com/t/where-is-source-code/7066)
24. Referral programmes pay per restaurant without any build: Toast Advocates pays $1,000 or more per single-location referral (terms effective 1 Mar 2026) and Shift4 SkyTab pays $1,000 (since 30 Jun 2024). [Source](https://pos.toasttab.com/toast-advocates-terms) and [Source](https://www.skytab.com/referral/terms)
25. Denver's labour-cost pressure is concrete: the city minimum wage is $19.29 in 2026 ($16.27 tipped) and $19.84 in 2027, and operators' most-used labour-easing tools are order-ahead ordering (36%), QR menus (36%), QR payments (34%) and kiosks (28%) (Oct 2025; vendor). [Source](https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Auditors-Office/Denver-Labor/Citywide-Minimum-Wage) and [Source](https://news.bloombergtax.com/payroll/denver-minimum-wage-rising-55-cents-for-2027) and [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †

## How to read these notes

- Every figure carries its date. "Possibly stale" marks anything older than 2024.
- A dagger (†) after a link means I read that page in full. Everything else comes from search-result extracts of the cited page (this session could not open pages directly), so open the page before quoting a figure to a customer or an investor.
- "Vendor" means the source sells the thing it measures; treat the number as an upper bound.
- "Engineering judgment" marks my own assessment. It is not a sourced fact.
- Each numbered section below answers one research question, in the order: takeaway, cited findings, inferences, gaps.

## 1. Which features are table stakes and which differentiate?

### Takeaway

Nearly every feature on the list is now assumed by buyers; they choose on reliability, ease of use, price and integration quality, and they resent contract lock-in and opaque fees. A new entrant differentiates on fit for one restaurant type, fair terms, language support and integration depth, and it cannot skip the long list of basics.

### Cited Findings

**What buyers say they want**

- The 2026 POS Software Trends Study from Hospitality Technology (published 29 Oct 2025, marked "Sponsored Research") found 44% of restaurant operators planning to replace or significantly upgrade their POS in 2026. The accompanying article says "Most modern POS platforms can take orders and process payments. That's table stakes" and names three gaps: shallow integrations, data that is hard to use, and slow innovation. [Source](https://hospitalitytech.com/why-44-restaurants-may-change-pos-2026) †
- The same article lists what operators now put in a POS request for proposal: API coverage and documentation, webhooks and real-time data, data ownership and extraction rights, integration SLAs and uptime, a sandbox, API versioning and an interoperability roadmap. It quotes Skip Kimpel of the Restaurant Technology Network: "Operators aren't shopping for a new register. They're shopping for a new foundation." (2 Feb 2026). [Source](https://hospitalitytech.com/why-44-restaurants-may-change-pos-2026) †
- A later Hospitality Technology news brief gives the figure as 42% (15 Mar 2026). The 44% figure comes from the article about the study itself and is the one to use. [Source](https://hospitalitytech.com/news-briefs/2026-03-15?article=teriyaki-madness-changes-pos)
- A POS vendor's summary of the same study says 90% of operators name better integrations as their top POS priority. This is second-hand and I could not confirm it against the study (2026; vendor). [Source](https://www.squirrelsystems.com/posts/technology/top-pos-features-for-2026-what-modern-operators-expect-from-a-cloud-first-restaurant-platform/)
- TouchBistro's 2026 American State of Restaurants Report surveyed more than 600 US full-service owners, presidents and area or general managers through research firm Maru/Matchbox between 2 and 25 Oct 2025. The sample is 76% independent, 37% single-location and 49% with 2–4 locations, includes TouchBistro customers, and has no quick-service restaurants. [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †
- In that survey 99% use a POS; 53% switched or bought a new POS in the past year (71% in 2024). Switchers were moved by features and functionality (60%), better costs or lower fees (57%) and technical issues (37%). The top factors in choosing a new POS were system reliability (37%), ease of use (33%) and price (32%) (Oct 2025; vendor). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †
- 81% use a POS-integrated payments solution (66% in 2024), and 97% of multi-location operators run the same POS at every venue (86% in 2024) (Oct 2025; vendor). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †
- Average technology spend is $196 a month. 74% plan to spend more on technology in the next six months, led by marketing software (30%), reservation software (28%), staff scheduling (26%), kitchen display systems (25%) and inventory management (25%) (Oct 2025; vendor). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †
- Tasks operators have automated: online ordering 68% (57% in 2024), payroll 54%, invoicing 52%, kitchen order routing 52%, email marketing 51%. The barriers to more automation are system reliability concerns (30%), high upfront cost (29%) and POS integration concerns (26%) (Oct 2025; vendor). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †
- When choosing an online ordering tool, operators weigh reliability (31%), POS integration (23%) and cost or fees (19%). They use three delivery platforms on average: Uber Eats 78%, DoorDash 58%, Grubhub 33%, Postmates 24%; 46% combine first-party and third-party ordering (Oct 2025; vendor). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †
- 90% of these full-service operators use a reservation system (OpenTable 47%, Eat App 25%, TouchBistro 20%, Yelp 19%, Resy 16%) and 51% offer a loyalty programme (Oct 2025; vendor). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †
- Toast-sponsored research with 652 small-business decision-makers (Nov 2025) found 37% avoid switching POS because it would take time (vendor). [Source](https://www.restaurantdive.com/spons/choosing-a-pos-system-what-restaurant-operators-prioritize-in-2026/815164/)
- Toast's 2026 Voice of the Restaurant Industry survey (676 operators with 16 or fewer locations, 3–20 Apr 2026) puts profitability first (37%), with 51% focused on staff efficiency; the top challenges are inflation (27%) and hiring (22%) (vendor). [Source](https://pos.toasttab.com/blog/data/voice-of-the-restaurant-industry-2026)
- Software Advice logged 39 restaurant POS buyer conversations between Jan 2025 and May 2026; buyers asked most about payment processing, inventory management and online ordering. [Source](https://www.softwareadvice.com/retail/restaurant-pos-software-comparison/)
- The National Restaurant Association's 2026 State of the Restaurant Industry report (Feb 2026) says six in ten operators plan to invest more in technology for the customer experience; about 60% describe themselves as mainstream on technology, nearly three in ten as lagging and one in ten as leading. [Source](https://www.restaurantbusinessonline.com/technology/restaurants-want-give-customers-more-tech)

**What buyers complain about**

- The FTC complaint against Toast (filed 29 Oct 2026, Northern District of California, Commission vote 2–0) alleges auto-renewing annual or two-year subscriptions; add-ons charged without consent; undisclosed fees on the "$0 a month" plan; an $85 monthly charge during temporary closures; an early termination fee of $150 for each remaining month; a 30-day written notice requirement that is not clearly disclosed; one customer charged $5,318.87 on leaving after four years; and Toast Capital loans called in when a customer cancels. These are allegations and Toast disputes them. [Source](https://www.ftc.gov/news-events/news/press-releases/2026/10/ftc-states-take-action-against-toast-inc-over-hidden-unauthorized-fees-deceptive-subscription) †
- The same complaint alleges Toast charged diners a $0.99 fee on online orders over $10 from September 2021 to late July 2023, kept by Toast, and that its advertised "24/7/365 support" was often unreachable. Colorado's Attorney General is a co-plaintiff. [Source](https://www.ftc.gov/news-events/news/press-releases/2026/10/ftc-states-take-action-against-toast-inc-over-hidden-unauthorized-fees-deceptive-subscription) †
- Trade coverage of the lawsuit: [Source](https://www.nrn.com/restaurant-technology/toast-is-sued-by-the-ftc-over-alleged-hidden-fees-24-7-support-claims)
- Review and guide evidence repeats the same themes: contract lock-in and exit penalties, fee opacity, outages at peak hours and poor support (2025–2026). [Source](https://www.expertmarket.com/pos/common-pos-problems-in-restaurants)
- NerdWallet's 2026 Toast review lists the two-year contract and early termination fees as drawbacks. [Source](https://www.nerdwallet.com/business/software/reviews/toast-pos)
- Some challengers sell on flexibility: Owner.com's POS is month to month with no long-term contract (page read Dec 2026). [Source](https://www.owner.com/pos)

**Buyer checklists**

- No formal RFP template with scoring turned up; the published checklists are vendor blogs and buyer guides. Upkeep's is organised by restaurant type and says dine-in experience features should take priority for full-service operators. [Source](https://upkeep.com/learning/restaurant-pos-checklist-how-to-choose-a-restaurant-pos-system/)
- Lavu's 2025 guide lists cloud access, real-time inventory, tableside ordering, advanced reporting, integrated payments and staff management as must-haves (vendor). [Source](https://lavu.com/3-features-to-look-for-in-restaurant-pos-software)
- Qu's guide, the most RFP-oriented, says open APIs and modern menu management are commonly overlooked in RFPs and advises asking where data originates and who owns it (vendor). [Source](https://qubeyond.com/?p=6229)
- Owner.com's feature guide cites a 2025 study in which 82% of operators said handhelds sped up service (vendor). [Source](https://www.owner.com/blog/restaurant-pos-system-features)
- TouchBistro's own POS checklist dates from 2020 and is possibly stale. [Source](https://www.touchbistro.com/wp-content/uploads/2020/02/POS-Checklist.pdf)

**Colorado and Denver rules a POS has to handle**

- Colorado's fee-transparency law (HB25-1090, in force 1 Jan 2026, C.R.S. § 6-1-737) requires a single total price that includes mandatory fees. Service charges remain legal, but a mandatory one must be disclosed along with how it is distributed. Attorney General rulemaking was expected during 2026. [Source](https://www.clarkhill.com/news-events/news/what-is-colorados-junk-fee-ban-compliance-checklist-for-hotels-restaurants-hospitality-businesses-hb-25-1090/)
- Colorado caps a credit card surcharge at 2% of the sale or the merchant's actual processing cost, requires the statutory notice and a separate receipt line, and bans surcharges on cash, cheque, debit and gift card payments (C.R.S. § 5-2-212, as amended by SB21-091; statute text read Dec 2026). [Source](https://colorado.public.law/statutes/crs_5-2-212) and [Source](https://leg.colorado.gov/bills/SB21-091)
- Colorado's retail delivery fee is $0.31 per delivery from July 2026 to June 2027, up from $0.28, on taxable goods delivered by motor vehicle. [Source](https://tax.colorado.gov/retail-delivery-fee-rates)
- Denver's combined general sales tax rate is 9.15% in 2026 (2.9% state, 5.15% city, 1% RTD, 0.1% cultural district). Denver is a home-rule city that collects its own tax, and its Treasury lists a separate "Prepared Food and Drink" rate. [Source](https://www.avalara.com/taxrates/en/state-rates/colorado/cities/denver.html) and [Source](https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Department-of-Finance/Our-Divisions/Treasury/Business-Tax-Information)

### Inferences

- The three reasons operators switch (features, fees, technical problems) and the three criteria they choose on (reliability, ease of use, price) point the same way: a new POS wins on doing the basics dependably at a fair, transparent price. A longer feature list than Toast's is not the route in.
- TouchBistro's 53% "switched or purchased a new system in the past year" looks too high to be a pure replacement rate. About 60% of the sample runs more than one location, and the question counts purchases for new venues as well as replacements. Read it as "the market is in motion", and do not use it as an annual churn rate.
- The $196 average monthly technology spend sets a rough price ceiling for software sold to small full-service independents. Payments margin, not the subscription, is where incumbents earn; 81% integrated-payments usage shows buyers accept that bundle.
- The FTC complaint gives a new entrant a ready-made positioning: month-to-month terms, a published price list, no early termination fee, and a support promise it can actually keep. With Colorado's Attorney General among the plaintiffs, the argument carries extra weight in Denver.
- My classification of the feature list for a full-service independent follows (engineering judgment, informed by the surveys above).

| Feature | Status | Basis |
| --- | --- | --- |
| Order entry with modifiers, discounts, comps and voids with permissions | Table stakes | "Take orders and process payments… table stakes" (HT, Feb 2026) |
| Coursing and kitchen routing, kitchen printers | Table stakes | 52% have automated kitchen order routing (Oct 2025) |
| Kitchen display system | Expected, not yet universal | 25% of those raising spend plan to buy one (Oct 2025) |
| Table and floor plan, split checks | Table stakes in full service | Buyer checklists |
| Integrated payments, tips, cash management, end-of-day reports | Table stakes | 81% use POS-integrated payments (Oct 2025) |
| Offline mode | Table stakes, and the main reliability test | Reliability is the top selection factor (37%); Oct 2025 outage |
| Tax rules | Table stakes; Denver needs city-specific rates, the delivery fee, surcharge and fee-disclosure handling | Colorado sources above |
| Time clock and payroll export | Expected | 54% have automated payroll (Oct 2025) |
| Online ordering | Expected | 68% have automated it (Oct 2025) |
| Third-party delivery integration | Expected | Three platforms on average (Oct 2025) |
| Loyalty and gift cards | Expected by about half | 51% run a loyalty programme (Oct 2025); no gift card data found |
| Accounting export | Expected | 52% have automated invoicing (Oct 2025) |
| QR order-and-pay, kiosks, handhelds | Differentiator by segment | 28–36% use them to ease labour (Oct 2025) |
| Tip pooling automation | Differentiator | No demand data found; wage rules make it valuable in Denver |
| Multilingual tickets and screens, open APIs, fair contracts, AI assistant | Differentiators | Sections 3–5 below; FTC complaint |

### Gaps

- I could not read the full HT 2026 POS Software Trends Study (the page is an embedded interactive), so its feature-by-feature rankings are missing.
- I found no formal RFP template with weighted scoring for independent restaurants.
- TouchBistro's sample is full-service only. I found no comparable 2025–2026 survey for counter-service or for Asian independents specifically.
- I did not run a structured count of G2 or Capterra reviews; the review evidence here is qualitative.
- No data on demand for gift cards, tip pooling or cash-discount (dual pricing) programmes among independents. Colorado's treatment of dual pricing, as distinct from surcharging, was not found.
- The exact menu and receipt mechanics of HB25-1090 for restaurants, and any small-retailer exemption from the retail delivery fee, need checking against the statute and the Department of Revenue guidance.
- Denver's current prepared-food tax rate is unconfirmed: an older Denver Gazette piece cites 4% for restaurant food and drink, while 2026 guides apply the general rate. Denver Treasury is the authority.

## 2. Architecture choices and trade-offs

### Takeaway

The decisions that matter are to keep the store running without the internet, print reliably on the local network, and never touch card data. Pre-certified payment terminals remove the EMV burden, and a local-first design with a cloud back end is what the leaders are converging on after the October 2025 outage.

### Cited Findings

**How the leaders handle loss of internet**

- Toast shows an offline banner after 40 seconds without a connection. It has two modes: the older cloud-based offline mode, in which devices cannot sync with each other, and "offline mode with local sync", in which an automatically assigned local hub device relays updates between devices and to the cloud. Toast plans to retire the older mode (docs read Dec 2026). [Source](https://doc.toasttab.com/doc/platformguide/platformOfflineMode.html) and [Source](https://doc.toasttab.com/doc/platformguide/platformOfflineModeLocalSync.html)
- Local sync needs at least one hardwired Toast device that is not an Elo V1 on the restaurant network, and the hub only talks to devices on its own subnet. Printers keep working while the local network is up (docs read Dec 2026). [Source](https://support.toasttab.com/en/article/Offline-Mode-Overview-1492794307880)
- Offline card payments on Toast are stored encrypted on the device and submitted later, with the restaurant carrying the decline risk. Pre-authorisation, gift cards, loyalty, online ordering and Mobile Order & Pay are unavailable offline, and reinstalling the app deletes stored payments (docs read Dec 2026). [Source](https://doc.toasttab.com/doc/platformguide/platformOfflinePaymentsOverview.html)
- After the AWS outage of 20 Oct 2025, Toast's post-incident note (24 Oct 2025) promised "Seamless Offline Mode" with order syncing between terminals, clock-in and clock-out from any device and offline shift review; "Offline solutions for online orders… including those from third-party providers"; clearer communication; and "Redundant systems – Starting with payments". [Source](https://community.toasttab.com/t5/product-updates/an-update-on-the-10-20-outage-and-next-steps/td-p/17144) †
- Trade coverage of that outage reports that offline card processing had to be enabled beforehand and that online orders were lost; one restaurant reported losing 30–40% of online sales (Oct 2025). [Source](https://www.nrn.com/restaurant-technology/the-aws-outage-left-many-restaurants-scrambling)
- Square's account of the same outage (6 Nov 2025): payments, POS and login run across multiple AWS regions and were restored in about 30 minutes; phone support and refunds ran in one region and stayed down longer; Square is "working to bring offline reliability to more tools, including the Kitchen Display System". [Source](https://squareup.com/ca/en/the-bottom-line/inside-square/aws-outage-square-reliability) †
- Square offline payments run for a 24-hour offline session, pending payments expire after 72 hours, the seller sets a per-transaction cap and bears decline and chargeback risk, and gift cards, Tap to Pay and manual entry are excluded (help pages read Dec 2026). [Source](https://squareup.com/help/us/en/article/7777) and [Source](https://squareup.com/help/us/en/article/8106-offline-payments-time-limits)

**Known causes of POS outages**

- Cloud region failure: the AWS outage of 20 Oct 2025, described above. [Source](https://www.nrn.com/restaurant-technology/the-aws-outage-left-many-restaurants-scrambling)
- DNS: Square's outage of 7–8 Sep 2023 began at 1:54 pm ET and payments were restored at 5:19 am ET the next day, about 15 hours; Square said it was not a cyberattack (2023; possibly stale). [Source](https://developer.squareup.com/blog/incident-summary-2023-09-07/)
- A faulty security update: the CrowdStrike incident of 19 Jul 2024 hit about 8.5 million Windows devices, blue-screened Windows tills and took down Starbucks mobile ordering. [Source](https://www.cbsnews.com/news/crowdstrike-outage-starbucks-mobile-order-ahead-app-down)
- Payment network or processor degradation: an aggregator lists Toast incidents including about four hours of payment failures on 29 Sep 2025, an Order & Pay incident on 15 Oct 2025 and a Mastercard degradation on 15 Aug 2026; it gives no root causes. [Source](https://isdown.app/status/toast/)

**Payments: integration models, EMV and PCI**

- In a semi-integrated setup the terminal sends card data straight to the processor and the POS exchanges only non-sensitive commands with it; the owner of the terminal's payment application holds the EMV certification. A Datacap executive says "Almost every new ISV is using the out-of-scope interface". [Source](https://www.digitaltransactions.net/magazine_articles/why-semi-integrated-solutions-are-the-future-of-payments/)
- TSYS says semi-integrated certification puts the Level 3 burden on the payment application provider. [Source](https://tsys.force.com/partner/s/TSYS-Semi-integrated-EMV-Solution)
- Direct EMV Level 3 certification of one terminal model is estimated at 3–6 months and $50,000–$200,000 by one testing vendor (undated). Much of the process repeats for each processor and card brand (undated trade article; possibly stale). [Source](https://payhuddle-website-case-studies.s3.ap-south-1.amazonaws.com/Articles/Overcome-challenges-in-a-processor-driven-market.pdf) and [Source](https://www.cspdailynews.com/csp-magazine/industry-view-how-ease-high-cost-emv)
- EMVCo's explanation of Level 3 testing: [Source](https://www.emvco.com/knowledge-hub/what-is-level-3-terminal-integration-testing/)
- The PCI Security Standards Council says a PCI-listed P2PE solution "can significantly reduce the number of PCI DSS requirements" but does not remove PCI DSS. [Source](https://www.pcisecuritystandards.org/faqs/1158/)
- A security vendor puts the merchant questionnaire at 33 questions for SAQ P2PE against about 329 for SAQ D (figures from the PCI DSS 3.2 era; check the current version). Service providers cannot use SAQ P2PE. [Source](https://www.securitymetrics.com/blog/quick-look-saq-p2pe-reducing-your-pci-workload) and [Source](https://trustedsec.com/blog/pci-p2pe-vs-e2ee-scoping-it-out)
- Stripe Terminal offline mode stores payments on the POS device or smart reader and forwards them on reconnection. It works through the iOS, Android and React Native SDKs on mobile readers (Chipper 2X BT, M2, WisePad 3) and smart readers (S700, S710, WisePOS E, several Verifone models). It needs client-side PaymentIntent creation and is enabled through a Configuration object (docs read Dec 2026). [Source](https://docs.stripe.com/terminal/features/operate-offline/overview) †
- Limits in Stripe's offline mode: the JavaScript SDK and server-driven integration do not support it; "Tap to Pay on Android doesn't support offline mode"; Tap to Pay on iPhone offline is a private preview; no swiping; Stripe enforces a $10,000 maximum per offline transaction (docs read Dec 2026). [Source](https://docs.stripe.com/terminal/features/operate-offline/overview) † and [Source](https://docs.stripe.com/terminal/features/operate-offline/collect-card-payments)
- Stripe US pricing: 2.7% + 5¢ per in-person card transaction, plus 1.5% for international cards and 10¢ per authorisation for Tap to Pay; Reader S700 $299; Apps on Devices data fee $10 per reader per month (pages read Dec 2026). [Source](https://stripe.com/terminal) and [Source](https://stripe.com/us/payments/pricing)
- Stripe Connect: no platform fee if Stripe sets merchant pricing; if the platform sets pricing, $2 per monthly active account plus 0.25% + 25¢ per payout (page read Dec 2026). [Source](https://stripe.com/connect/pricing)
- Tap to Pay on iPhone needs an iPhone XS or later and a payment provider's SDK. [Source](https://www.apple.com/business/tap-to-pay-on-iphone)
- Becoming a registered payment facilitator is estimated at 12–24 months and more than $600,000, against weeks to a few months through a PayFac-as-a-Service provider (vendor estimates, 2025–2026; figures conflict widely). [Source](https://staxpayments.com/blog/what-are-the-costs-of-being-your-own-payments-facilitator/)
- PayFac-as-a-Service terms: Tilled is reported to share roughly 70–80% of revenue, with a $500 monthly fee below $5 million in monthly volume (third-party, 2026; figures conflict). [Source](https://www.apideck.com/blog/vertical-saas-payouts-stripe-connect)

**Kitchen printing and KDS**

- Star CloudPRNT has the printer poll a server over HTTP with JSON (MQTT on some models), so a cloud service can print without a local device; Star recommends Ethernet. [Source](https://star-emea.com/what-is-cloudprnt/)
- Epson's ePOS SDK for JavaScript prints from a browser to TM-m30-family and TM-U220 printers on the local network. [Source](https://download4.epson.biz/sec_pubs/pos/reference_en/technology/epson_epos_sdk.html)
- Epson Server Direct Print has the printer poll a web server; Odoo documents it for the TM-m30III. [Source](https://www.odoo.com/documentation/master/applications/sales/point_of_sale/configuration/epson_server_direct_print.html)
- Browsers block an HTTPS page from calling a printer over plain HTTP. The old workaround was a self-signed certificate on each printer; since Chromium 142 Odoo recommends the browser's Local Network Access method instead (docs read Dec 2026). [Source](https://www.odoo.com/documentation/19.0/applications/sales/point_of_sale/hardware_network/epos_ssc.html)
- Fresh KDS, a standalone kitchen display product, integrates with Square, Clover, Lightspeed, TouchBistro, Otter and SpotOn but not Toast, at roughly $16–$20 per screen per month (third-party review, 2026; sources conflict on price). [Source](https://makerstack.co/reviews/fresh-kds-review/)
- Square's own KDS costs $30 per device per month on Plus or $20 on Premium (page read Dec 2026). [Source](https://squareup.com/us/en/point-of-sale/restaurants/kitchen-display-system)

**Client platform and sync**

- Toast's stated reasons for building on Android: control over updates, durability, cost and hardware choice (vendor). [Source](https://pos.toasttab.com/blog/on-the-line/android-POS-system)
- Chowbus POS is listed as an app in Apple's App Store, so at least part of its product runs on Apple devices (listing seen Dec 2026). [Source](https://apps.apple.com/app/id6738777798)
- A PAX A920 Pro Android payment handheld lists at $364–$544 on one US store (2026 listing, sold out). PAX announced a newer A920Pro PCI 7 on 20 Apr 2026. [Source](https://pos.infor.com/products/pax-a920pro-smart-pos-mobile)
- PowerSync syncs on-device SQLite with Postgres, MongoDB, MySQL or SQL Server, with the server as the authority. [Source](https://powersync.com/)
- Ditto's peer-to-peer mesh sync is used in Chick-fil-A's POS so restaurants can run without the cloud (vendor). [Source](https://www.ditto.com/blog/chick-fil-a-point-of-sale-system-goes-cloud-optional-with-ditto)
- Practitioner write-ups stress the same three lessons: design offline-first from day one, treat printers as a separate hard problem, and keep payments decoupled from the order flow (2025–2026). [Source](https://dev.to/keyar/we-built-a-pos-system-that-had-to-work-without-internet-heres-what-we-learned-mcg) and [Source](https://dev.to/iamahsanmehmood/building-a-multi-terminal-restaurant-pos-with-c-net-architecture-lessons-56e2)

### Inferences

All of this subsection is engineering judgment.

- **Recommended shape for a 1–3 person team.** A native or cross-platform register app (Android first, or React Native or Flutter to cover iPad as well) that writes every order change to a local SQLite database first and syncs to a cloud Postgres. Web technology suits the back office, the kitchen display and online or QR ordering, because none of those needs peripherals or offline card acceptance.
- **Why not a pure web register.** Stripe's JavaScript SDK has no offline mode, browsers restrict calls to local printers, and iOS browsers have no USB or Bluetooth access. A pure web app is the fastest to build and the weakest when the connection drops, which is the moment buyers judge the product.
- **Android against iPad.** Android gives cheap purpose-built hardware (handhelds with built-in printers, kiosks, payment terminals that run your app) and easier access to printers and cash drawers. iPad gives a more uniform device fleet and is what many independents already own. The leaders are split (Toast on Android, a Chowbus app in Apple's store), so neither choice is disqualifying; buyers will expect a recommended hardware kit either way.
- **In-store sync.** Copy the pattern Toast is moving to: one device or a small box on the wired network acts as hub, the others sync through it, and the cloud is updated when it is reachable. Avoid general-purpose conflict resolution; give each check one owner at a time and append changes as events with unique IDs so retries are harmless.
- **Printing.** Send ESC/POS straight to network printers from the hub or register so tickets print with the internet down. Use Star CloudPRNT or Epson Server Direct Print only for orders that originate in the cloud when no register is on. Render non-Latin tickets as images to sidestep printer fonts and code pages (see section 4).
- **Payments.** Start with one provider that supplies certified readers, an offline mode and merchant onboarding (Stripe Terminal with Connect fits). That keeps the product out of EMV certification, keeps card data off your systems, and lets you earn a margin on processing. Add a semi-integrated gateway later if restaurants insist on keeping their existing processor.
- **What to keep working offline.** Order entry, kitchen tickets, check splitting and closing, cash, stored card payments with a cap, and clock-in. Accept that online ordering, delivery marketplaces, gift card balances and loyalty stop, as they do on Toast and Square, and say so plainly.
- The October 2025 outage shows that incumbents' weak spot is the dependence of in-store operations on their cloud. A new product that is local-first from the start can claim a real reliability advantage, provided it has been tested by pulling the network cable during service.

### Gaps

- No current, authoritative price table for EMV Level 3 certification; the $50,000–$200,000 range is one vendor's estimate.
- Stripe's cap on the total value of stored offline payments, and any time limit for forwarding them, were not in the extracts I saw.
- US street prices for Sunmi hardware were not found (only European listings).
- No engineering write-up from Toast or Square on how their local sync works internally.
- I found no data on how many independents have backup internet (for example LTE failover), or on outage frequency per restaurant.
- Star CloudPRNT polling latency for kitchen tickets was not found.

## 3. Integrations and access rules

### Takeaway

The delivery marketplaces and Toast are gated, slow and selective; Square and Clover are open to a startup on published terms; accounting APIs now cost money at scale. A new POS should reach the marketplaces through middleware first, and an add-on should target Square, Clover or no POS integration at all.

### Cited Findings

**Delivery marketplaces: direct access**

- DoorDash: "Limited access — Marketplace APIs are not yet generally available. Prospective partners can apply for API access directly through the DoorDash Developer Portal" (read 24 Dec 2026). [Source](https://developer.doordash.com/en-US/docs/marketplace/overview/getting_started/general_integration_requirements) †
- DoorDash production access requires certification of every required feature, with screen recordings: menu push, update and status webhook; marking items and options out of stock; store deactivation; automatic item availability; order confirmation and rejection with failure reasons; merchant tips; cancellations in both directions; an order-ready signal; integrated promotions; dual pricing; an alcohol flag; and images (read 24 Dec 2026). [Source](https://developer.doordash.com/en-US/docs/marketplace/overview/getting_started/general_integration_requirements) †
- DoorDash also requires a self-serve onboarding flow for platform integrations, a 14-day partner onboarding SLA, a 48-business-hour escalation SLA, merchant-facing help materials and a standard error specification; partners that fall short risk suspension of onboarding (read 24 Dec 2026). [Source](https://developer.doordash.com/en-US/docs/marketplace/overview/getting_started/general_integration_requirements) †
- A second DoorDash page says access requests are reviewed quarterly and that the order failure rate must stay below 1% (read Dec 2026). A Japanese-language version said the pipeline was at capacity; the English page is the authority for the US. [Source](https://developer.doordash.com/docs/marketplace/overview/integration_requirements)
- Uber Eats: production scopes require the app to be "approved and whitelisted by the Uber Eats team", with an NDA and API licence agreement; partners must hold a 99% order-injection success rate or risk losing access (read Dec 2026). [Source](https://developer.uber.com/docs/eats/guides/getting-started) and [Source](https://developer.uber.com/docs/eats/quality-and-performance)
- Grubhub runs a partner programme: kickoff call, pre-production credentials, development milestones, then a pilot; one integration per location (read Dec 2026). [Source](https://grubhub-developers.zendesk.com/hc/en-us/articles/10855385187092-Development-and-Milestones)

**Delivery marketplaces: middleware**

- Deliverect's developer hub lets a POS company apply as a partner, build against its POS API (register a webhook, sync products) and pass a certification call; the POS API reference was updated on 19 Mar 2026. [Source](https://developers.deliverect.com/docs/building-a-pos-integration)
- DoorDash's own merchant guidance recommends middleware for operators on several marketplaces or on a POS with no direct DoorDash link (2026). [Source](https://merchants.doordash.com/en-us/learning-center/pos-integrations)
- What restaurants pay middleware vendors (third-party lists, 2026; they conflict): Deliverect from $29–$69 a month; Otter $149 a month, or $85 as an add-on; Cuboh $119, $169 or $229 per location; Chowly from $35 per location plus setup; Checkmate by quote. [Source](https://hackceleration.com/labs/alternatives/deliverect-alternatives) and [Source](https://getpulsesignal.com/compare/cuboh-vs-itsacheckmate)

**Delivery as a service for first-party orders**

- DoorDash Drive: "production access to the Drive API is currently restricted" and requires a 30–60 minute demo. Classic Drive is a flat $7.00 per delivery; Drive On-Demand is $6.99–$10.99 (read Dec 2026). [Source](https://developer.doordash.com/en-US/docs/drive/overview/integration_requirements) and [Source](https://developer.doordash.com/docs/drive_classic/overview/pricing_payment)
- Uber Direct offers a self-serve account in selected regions and needs billing details for production (read Dec 2026). [Source](https://developer.uber.com/docs/deliveries/getting-started)

**POS platforms: can a startup build and sell an add-on?**

- Toast: "Toast receives a high volume of applications for partnership and is not able to integrate with all interested integration partners." The path is application; discovery with approval from compliance, privacy, security and legal and a signed partner agreement; sandbox credentials; a one-hour certification call; an alpha at one restaurant for a week; a beta at 3–5 locations for several weeks; then general availability (read Dec 2026). [Source](https://doc.toasttab.com/doc/devguide/integrationDevProcess.html) †
- A restaurant's own "Standard API Access" on Toast is read-only (read Dec 2026). Restaurants pay about $25 a month per location for most partner integrations (Toast blog; may be outdated). [Source](https://support.toasttab.com/en/article/Standard-API-Access) and [Source](https://pos.toasttab.com/blog/on-the-line/toast-pos-integrations)
- Square: APIs are open to any developer through OAuth. In the App Marketplace the developer owes Square 20% of subscription revenue from sellers the marketplace referred; developers can also earn a share of referred sellers' processing for the first 12 months (read Dec 2026). [Source](https://developer.squareup.com/docs/app-marketplace/rev-share)
- Clover: developers receive 70% of net subscription revenue; Clover bills the merchant and pays the developer the following month; apps need approval; updates for first-generation devices ended in March 2026. [Source](https://docs.clover.com/docs/monetizing-your-apps)
- Chowbus: a third-party API assessment says Chowbus POS "ships no public API docs and no developer portal" and that order, menu and payment data move only through private, approval-based partner integrations (Aug–Sep 2026). Chowbus does have a 7shifts integration and is reported to connect to delivery marketplaces and to aggregators such as Deliverect. [Source](https://supergood.ai/api-report-card/chowbus-pos) and [Source](https://www.7shifts.com/integrations/chowbus/)
- Where no POS API exists, add-ons fall back on printing: ChowNow describes routing orders to the POS "and kitchen printer", and CloudWaitress prints to any ESC/POS printer (vendor pages, 2025–2026). [Source](https://get.chownow.com/blog/restaurant-pos-integration-ordering/)

**Accounting, payroll, scheduling, reservations**

- QuickBooks: Intuit's App Partner Program has a free Builder tier capped at 500,000 "CorePlus" API credits a month, with calls blocked beyond that; paid tiers carry a flat monthly fee plus usage fees, which began on 1 Nov 2025. Third parties put the tiers at $300–$4,500 a month. [Source](https://developer.intuit.com/app/developer/qbo/docs/get-started/partner-faq) and [Source](https://www.apideck.com/blog/quickbooks-api-pricing-and-the-intuit-app-partner-program)
- Xero replaced app store revenue share with flat monthly tiers based on connections and data volume: existing apps migrated from 2 Mar 2026, new apps start on a free tier, and revenue-share payouts ended in June 2026. [Source](https://www.accountingtoday.com/news/xero-shifts-to-tiered-pricing-model-for-developers) and [Source](https://developer.xero.com/pricing)
- Gusto Embedded prices through a partner manager and says it is "not able to support all partner use cases" (read Dec 2026). [Source](https://docs.gusto.com/embedded-payroll/docs/platform-overview)
- ADP Marketplace partners must be accepted into the programme and sign a sandbox agreement before API access; ADP collects from clients and remits the partner's share in roughly 60–90 days (read Dec 2026). [Source](https://www.adp.com/who-we-serve/by-partner/software-providers-development.md) and [Source](https://marketplace-cdn.adp.com/dev-portal/pdf/protected/ADP_Marketplace_Pricing_and_How_to_Setup_Free_Trial)
- 7shifts: a restaurant can create an API token for its own account with no approval; a POS integration goes through the 7shifts partnership team, review and certification (read Dec 2026). [Source](https://developers.7shifts.com/docs/integrating-a-pos)
- OpenTable's API is partner-gated and contractual (read Dec 2026). [Source](https://dev.opentable.com/partner-portal/faqs)

### Inferences

- For a new POS, direct DoorDash and Uber Eats integrations are a year-two project at the earliest: quarterly review, a long certification list and volume-based quality bars all favour established partners. Certifying once with a middleware provider gets delivery orders into the POS in the first year, at the price of the restaurant paying the middleware fee. (Engineering judgment.)
- For an add-on, Square is the easiest platform to build on and Clover the clearest commercial deal. Toast is a closed door until the product has traction elsewhere. The founder's own network is largely on Chowbus-type systems that have no open API, so the first add-on should need no POS integration at all, or should print to its own kitchen printer.
- An untested idea worth a call to Deliverect: its platform also accepts ordering channels, so one channel integration might deliver orders into many POS systems, Chowbus included. I did not confirm the terms.
- Accounting integrations are no longer free at scale. Daily summary journal entries use few API calls and should stay inside Intuit's free tier for a small customer base; per-check syncing would not. (Engineering judgment.)

### Gaps

- No published timelines for Uber Eats or Grubhub approval.
- No pricing found for Deliverect's or Checkmate's POS-partner side (what the POS company pays, if anything).
- Nothing found on Resy, Tock or SevenRooms API access, or on MenuSifu's API.
- ADP Marketplace's revenue share percentage for software partners is not published.
- Whether Toast charges integration partners a fee or revenue share was not found.

## 4. Multilingual needs of immigrant-run kitchens

### Takeaway

Mainstream systems offer one manually maintained alternate name per menu item and a handful of interface languages; the specialists for Asian restaurants translate tickets automatically and staff their support in the owner's language. Language is a proven wedge, as Chowbus shows, and the unglamorous part is getting non-Latin text out of kitchen printers.

### Cited Findings

- Toast prints Spanish (or other) kitchen tickets through a per-item "Kitchen Name" field: Name goes to guest receipts, POS Name to buttons, Kitchen Name to kitchen printers and KDS (read Dec 2026). [Source](https://support.toasttab.com/en/article/How-to-print-menu-items-in-Spanish-on-Kitchen-Tickets)
- Toast markets tickets in Simplified Chinese or Spanish, and its KDS interface supports English, Spanish, Chinese and French; printers for non-English languages must be specially ordered and are not in the Toast shop (read Dec 2026). [Source](https://pos.toasttab.com/restaurant-pos/mandarin-strategic-commitment) and [Source](https://support.toasttab.com/en/article/Order-a-Printer-for-a-Non-English-Language)
- Square has a "kitchen-facing name" per item, variation and modifier, selectable per printer station (read Dec 2026). [Source](https://squareup.com/help/us/en/article/7745-kitchen-facing-names-with-square-for-restaurants)
- Clover has an "alternate name" for order receipts; a developer thread reports inconsistent behaviour through its SDK. [Source](https://community.clover.com/answers/31265/view.html)
- Chowbus says it prints kitchen tickets in Chinese automatically whatever language the server used, modifiers included; lets each staff member use the interface in English, Japanese, Chinese, Korean or Spanish; and offers all-you-can-eat and hot pot controls (vendor, 2026). [Source](https://www.chowbus.com/blog/best-pos-for-chinese-restaurants-2026)
- Restaurant Business (16 Mar 2026) reports that Chowbus's "tech… can be configured in Chinese, Korean and Vietnamese", that its staff are bilingual, and quotes its CEO: "I think bilingual is by default to serve immigrant restaurants." The CEO also claims "if you go to a Chinatown, probably 70% of restaurants are using us". [Source](https://www.restaurantbusinessonline.com/technology/why-pos-company-dominates-market-asian-restaurants) †
- The same article describes product depth beyond language: tablet ordering for Korean barbecue, and all-you-can-eat limits on items per round, ordering interval and total dining time. Chowbus serves more than 3,000 brands and nearly 10,000 locations and plans to hire sales staff in second- and third-tier cities and suburbs (16 Mar 2026). [Source](https://www.restaurantbusinessonline.com/technology/why-pos-company-dominates-market-asian-restaurants) †
- MenuSifu claims multilingual support across POS, KDS and kiosk (vendor, 2026). [Source](https://menusifu.com/blog/menusifu-vs-chowbus-vs-zbs-vs-beyondmenu)
- Printing: TouchBistro's help centre says kitchen impact printers do not support Chinese or other non-Latin character sets and recommends thermal printers for those tickets (read Dec 2026). [Source](https://cdn.touchbistro.com/help/articles/printing-chinese-or-other-non-english-characters-on-your-kitchen-tickets)
- Square sellers report Chinese and Japanese characters printing as "??????" on an Epson TM-U220B and a Star SP742, although the printers' own test pages printed Chinese correctly, which points to the POS-to-printer encoding path (community threads; dates not captured). [Source](https://community.squareup.com/t5/Hardware-Troubleshooting/Kitchen-Printer-not-printing-Chinese-Japanese-characters/m-p/760842) and [Source](https://community.squareup.com/t5/Troubleshooting/SP742-Kitchen-Printer-not-printing-Chinese-characters/m-p/714813)

### Inferences

- The mainstream approach has three weaknesses. Someone must type and maintain a second name for every item and modifier; there is only one alternate language, so a kitchen with Chinese-reading and Spanish-reading cooks is not served; and free-text notes from servers are not translated. These follow from how the features are documented; I found no independent test.
- Chowbus has already taken the Chinese-restaurant position nationally and is hiring into secondary markets, Denver's tier included. Competing head-on with "a POS for Chinese restaurants" means fighting a company with about $120 million ARR. The open ground is what it does less well or not at all: kitchens that mix languages, Vietnamese and Spanish alongside Chinese, per-station language choice, translated special requests, and bilingual customer-facing menus. The family's own experience on Chowbus is the best evidence of where it falls short.
- A language model can now translate a menu and its modifiers into several kitchen languages at setup, with the owner correcting the results once. That removes the manual burden that limits the mainstream systems. (Engineering judgment.)
- Print non-Latin tickets as images on thermal printers. Impact printers remain common on hot lines because thermal paper darkens with heat, so test the actual printer models in the family kitchen early. (Engineering judgment.)

### Gaps

- No independent, hands-on comparison of multilingual quality across Toast, Square, Clover, Chowbus and MenuSifu.
- No data on how many US independent restaurants need non-English kitchen tickets, or which language pairs.
- I found no documentation of bilingual customer-facing menus (for example QR menus in two languages) for any of these systems.
- No user reviews of Chowbus's translation accuracy were gathered.

## 5. AI in restaurant POS, and AI's effect on building one

### Takeaway

Incumbents shipped AI assistants and voice ordering in 2025–2026 and operators mostly use AI behind the scenes for reporting, menus and inventory; guest-facing voice ordering remains niche and its return on investment is documented only by vendors. AI coding tools make a small team more plausible, though the measured productivity evidence is mixed and does not shorten certification, hardware testing or support.

### Cited Findings

**What shipped**

- Toast IQ launched in October 2025. On the Q1 2026 earnings call (7 May 2026) Toast reported 40,000 weekly active locations out of about 171,000, and said pilot users of Toast IQ Grow saw an average 8% sales increase (company claim). [Source](https://www.fool.com/earnings/call-transcripts/2026/05/07/toast-tost-q1-2026-earnings-call-transcript/)
- What operators ask Toast IQ about: sales and revenue 47%, menu and inventory 34%, guests and marketing 32% (Q1 2026; vendor). [Source](https://pos.toasttab.com/blog/data/q1-2026-restaurant-ai-pos-trends)
- Square put its AI assistant into open beta in June 2025 and launched AI voice ordering for phone calls in beta in October 2025, on Square-provided numbers for Plus and Premium plans. [Source](https://techcrunch.com/2025/10/08/square-launches-ai-voice-ordering-and-an-integrated-bitcoin-solution-for-merchants)
- Square unveiled a self-service kiosk with voice ordering on 14 Oct 2026, priced at $1,999 plus $99 a month per device. [Source](https://www.pymnts.com/restaurant-technology/2026/square-launches-voice-ai-equipped-kiosk-tackle-qsr-staffing-shortages/) and [Source](https://www.ctol.digital/news/square-kiosk-pricing-99-monthly-fee-block-10-q/)
- Menu import: Lightspeed has an AI menu importer; Toast's Menu Checker reviews a PDF or photo but does not import it; I found no photo import for Square or Clover (read Dec 2026). [Source](https://o-series-support.lightspeedhq.com/hc/en-us/articles/51562172008987) and [Source](https://pos.toasttab.com/toast-menu-checker)
- Chowbus's first AI product automates Google ad placement for operators (16 Mar 2026). [Source](https://www.restaurantbusinessonline.com/technology/why-pos-company-dominates-market-asian-restaurants) †
- Voice AI suppliers: SoundHound says it is deployed in more than 10,000 restaurant locations (company claim) and partnered with Deliverect in July 2026 to cover drive-thru, phone and kiosk in more than 100 languages; Loman AI is a listed Toast partner with quote-only pricing. [Source](https://www.fastcasual.com/press-releases/deliverect-and-soundhound-ai-partner-to-turn-voice-into-a-fully-automated-ordering-channel-for-restaurants/) and [Source](https://pos.toasttab.com/partners/directory/lomanai)

**What owners actually use**

- National Restaurant Association, 2026 State of the Restaurant Industry (Feb 2026): 26% of operators use AI-related tools, 6% use AI for customer orders, 20% are piloting and 31% have no plans. [Source](https://www.restaurantdive.com/news/national-restaurant-assocation-artificial-intelligence-adoption/812418/)
- TouchBistro (Oct 2025; vendor): 87% say they use some form of AI (95% in 2024) and 85% feel positive about it. Uses: menu optimisation 31%, reservations 30%, inventory 30%, menu creation 28%, marketing content 25%, voice ordering 24%, sales forecasting 24%, scheduling 24%, phone answering 22%. The report says "Phone answering and voice ordering remain niche" and that the biggest concern is added complexity. [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †
- Toast Voice of the Restaurant Industry (676 operators, 3–20 Apr 2026; vendor): 87% are comfortable with AI; 42% use it only through vendors' products, 25% through vendors and on their own, 19% on their own; 53% of those using AI for inventory report excellent returns; 34% would let AI run a voice kiosk unsupervised. [Source](https://pos.toasttab.com/blog/data/restaurant-ai-statistics) †
- These conflict. The association's 26% is the more credible measure of real adoption: it comes from a broad industry body, while the vendor surveys poll their own tech-forward audiences and count any AI feature inside any tool. Trade coverage of the association's figures makes the same point about operators' caution (Feb 2026). [Source](https://www.nrn.com/restaurant-technology/restaurants-are-still-taking-a-cautious-approach-to-ai)
- Restaurant365 reports AI use for back-office reporting rising from about 25% to 69% by mid-2026 (vendor). [Source](https://www.restaurant365.com/guides/2026-state-of-the-restaurant-industry-mid-year-report/)

**Return on investment**

- Voice ordering: a voice-AI vendor's study of 12,091 call recordings (2026) estimates $73,000 a year lost per location to missed calls. All the figures I found for missed-call rates and recovered revenue come from vendors. [Source](https://www.fastcasual.com/news/new-study-reveals-revenue-gaps-from-missed-calls/)
- Demand forecasting: the only named result I found is one bakery-style chain cutting bread waste by 53%, reported without method or sample (2025–2026). The widely repeated "30–40% less food waste" has no traceable study behind it. [Source](https://www.smartbrief.com/original/want-not-waste-not)

**AI coding tools and the cost of building**

- METR's randomised trial (published 10 Jul 2025; 16 experienced open-source developers, 246 tasks) found AI tools made tasks take 19% longer while the developers believed they were 20% faster. [Source](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)
- METR's update of 24 Feb 2026 says developers are "likely more sped up" with early-2026 tools but that its new data were unreliable because of selection effects. [Source](https://metr.org/blog/2026-02-24-uplift-update/)
- A Google trial found developers about 21% faster with AI on an enterprise task (2024). [Source](https://arxiv.org/html/2410.12944v2)
- Google's 2025 DORA report (about 5,000 respondents) found 90% of developers using AI and concluded that AI amplifies a team's existing strengths and weaknesses. [Source](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report)
- Y Combinator partners said a quarter of the Winter 2025 batch had codebases about 95% AI-generated (6 Mar 2025; founders' statements, not audited). [Source](https://techcrunch.com/2025/03/06/a-quarter-of-startups-in-ycs-current-cohort-have-codebases-that-are-almost-entirely-ai-generated)
- A solo founder reports building an open-source POS with offline support in about six weeks, and names payments, not code, as the blocker (2026; self-reported). [Source](https://www.indiehackers.com/post/i-built-an-open-source-pos-with-telegram-whatsapp-viber-notifications-in-6-weeks-heres-what-i-actually-learned-6f5e597cc6)

### Inferences

- An AI reporting assistant and AI menu import are becoming expected parts of a POS. Both are cheap to build on a commercial language model, so they do not separate a newcomer from Toast, though their absence would be noticed. (Engineering judgment.)
- The strongest AI openings for this founder are the ones that combine language and labour: menu import and translation from a photo of a bilingual paper menu, and phone ordering that speaks the customers' languages. Voice ordering's "niche" status in surveys and vendor-only evidence of returns argue for selling it as an add-on with a trial, without betting the company on it.
- AI coding tools reduce the cost of screens, reports and integrations code. They do not reduce the calendar time for marketplace certification, payment onboarding, printer and network testing in real kitchens, or the hours of support restaurants need on nights and weekends. Plan on the typing being faster and the waiting being the same. (Engineering judgment.)

### Gaps

- No independent study of voice-AI ordering accuracy, completion rate or revenue effect in independent restaurants.
- No independent study of AI demand forecasting in independent restaurants.
- No rigorous measurement of how much AI tools cut the cost of a product build for a solo founder or small team in 2026; a May 2026 NBER working paper on more than 100,000 developers exists but I did not get its headline numbers. [Pointer](https://www.nber.org/system/files/working_papers/w35275/w35275.pdf)
- Adoption figures for AI menu import and for Square's AI features were not found.

## 6. Effort: timelines, team sizes and budgets

### Takeaway

Published figures range from "$15,000 and 12 weeks" (agencies) to "800+ person months" (a vendor that built a full product), and the company histories support the larger number: real POS businesses took two or more years and started from a narrower product. A small team can reach a working pilot in its own restaurant in months, and should expect a sellable, supportable product to take well over a year.

### Cited Findings

- OrderPin, a white-label POS supplier, says it "has invested 800+ person months of manpower to develop a fully functional product" (page published 20 Dec 2023, modified 26 Nov 2024; vendor). That is roughly 67 person-years. [Source](https://www.orderpin.co/white-label/) †
- RaftLabs, a development agency with offices in India and Ireland, quotes a "V1" (order entry, Stripe payments, KDS, floor plan, manager dashboard) at $15,000–$30,000 in 12–16 weeks; V2 with online ordering, table management and multi-location reporting at $30,000–$50,000 in 18–24 weeks; and a full platform at $45,000–$80,000 in 20–30 weeks. The page's metadata date is 8 Mar 2024 but its content refers to 2025 events, so the date is unreliable. [Source](https://www.raftlabs.com/blog/cost-to-build-app-like-toast-pos) †
- The same article puts maintenance at $5,500–$13,000 a month (160–320 hours from two people), and warns to design for offline "in week one or pay for it in week twelve". Its week plan runs: architecture, offline data model and printer protocol (weeks 1–2); order management (3–5); payments (6–8); KDS and printer failover (9–11); floor plan, shifts and reports (12–14); offline validation (to week 16). [Source](https://www.raftlabs.com/blog/cost-to-build-app-like-toast-pos) †
- That article is written for restaurant groups building for their own use, and it is marketing. It also states that P2PE reduces PCI scope to "SAQ A", which conflicts with the PCI Council's own material on SAQ P2PE; treat its details with care. [Source](https://www.pcisecuritystandards.org/faqs/1158/)
- Other agency estimates: a basic POS at $8,000–$25,000 in 2–5 months; an online ordering system alone at $90,000–$160,000 in 12–16 weeks; a start-up cost model with a $150,000 build over six months (2025–2026; marketing content). [Source](https://devtechnosys.com/insights/pos-software-development-cost/) and [Source](https://www.raftlabs.com/blog/how-to-build-restaurant-online-ordering-system) and [Source](https://financialmodelslab.com/blogs/startup-costs/restaurant-point-of-sale)
- Dripos: founded in 2019 by two people as a mobile ordering app for coffee shops. One founder worked unpaid as a barista at the first customer for months while the other coded changes overnight. "When we made a decision to do POS, it was because we saw Stripe Terminal being released." It uses Stripe Connect (Stripe story, 28 Jun 2023; possibly stale). [Source](https://stripe.com/newsroom/stories/dripos-and-stripe) †
- Dripos raised an $11 million Series A in April 2024, about five years in, for $17.3 million in total; locations on the platform grew 400% in 2023. [Source](https://techcrunch.com/2024/04/24/coffee-shop-software-dripos-square-toast)
- Chowbus: founded as a delivery business, raised $33 million in June 2020, launched its POS in 2022, left delivery in 2024, and by March 2026 reported more than $120 million ARR after 900% growth in four years. Restaurant Business says it has raised $281 million for the POS business; the company's own release says $209 million in total. The release is the primary source, so use $209 million unless the company confirms otherwise. [Source](https://www.restaurantbusinessonline.com/technology/why-pos-company-dominates-market-asian-restaurants) † and [Source](https://chowbus.com/news/chowbus-raises-81m-series-e)
- Toast: founded in 2011–2012 by three engineers as a consumer mobile payments app, pivoted to POS in 2013, and took its first institutional round in 2015 (2019 and 2021 sources; possibly stale). [Source](https://www.cnbc.com/2021/09/25/toast-built-a-30-billion-business-by-defying-silicon-valley-vcs.html)
- Owner.com sold online ordering, websites and marketing alongside existing POS systems at $499 a month before launching its own POS; Sacra estimated $100 million ARR in mid-2026. [Source](https://sacra.com/c/owner) and [Source](https://www.owner.com/pos-integrations)
- Snackpass went from a consumer ordering app to kiosks to POS (Jan 2023 profile; possibly stale). [Source](https://research.contrary.com/reports/snackpass)
- An independent founder's note on selling: "restaurants don't switch POS easily" (2025). [Source](https://indiehackers.com/post/building-a-modern-pos-solution-for-pizzerias-feedback-wanted-8037d03f6c)

### Inferences

All estimates below are engineering judgment for a 1–3 person team using current AI coding tools, with the family restaurant as the test site.

| Stage | What exists at the end | Elapsed time |
| --- | --- | --- |
| Pilot core | Order entry with modifiers, bilingual kitchen tickets on real printers, cash and card payments through a hosted terminal provider, end-of-day report; run in parallel with the existing POS | 2–4 months |
| One restaurant in production | Multi-device offline sync, floor plan, split checks, voids and comps with permissions, cash management, tips, time clock, Denver tax handling, basic gift cards, online ordering, remote support tools | 6–10 months from start |
| Sellable to the first 10–30 restaurants | Delivery orders through middleware, QR ordering, loyalty, accounting export, menu import and translation, device management, an on-call support rota, onboarding playbook | 12–18 months from start |
| Parity with Chowbus or Toast for one restaurant type | Payroll, deep marketplace integrations, hardware line, capital and marketing products | Several years and a much larger team |

- The agency figures describe a first version for one operator's own use. They leave out the costs that dominate a product sold to others: installing and supporting restaurants during service hours, hardware logistics, payment onboarding and disputes, and the certification queues in section 3. RaftLabs' own maintenance figure ($66,000–$156,000 a year) is larger than its build figure.
- Every company history found follows the same order: an adjacent product first (ordering app, delivery, marketing), revenue and relationships second, POS third. None started by replacing the POS on day one.
- The binding constraint for a three-person company is support, not code. Restaurants need help at 7 pm on a Saturday, and the FTC complaint shows what failing at that costs in reputation. That caps how many restaurants a tiny team can responsibly run on a POS, and favours starting with a product the restaurant can live without for an hour.

### Gaps

- No verified account of a 1–3 person team shipping a restaurant POS to dozens of US restaurants, with dates and costs.
- Owner.com's POS launch date and build effort were not found.
- No independent benchmark of annual engineering cost to maintain a restaurant POS.
- Hardware budget per restaurant (terminals, printers, network) was not costed here.

## 7. Shortcuts: white-label, reselling, open source, or an add-on first

### Takeaway

Each shortcut trades control for speed: reselling earns money immediately and owns nothing, white-labelling buys a brand and a customer relationship on someone else's code, open source saves less than it promises for restaurants, and an add-on is how most recent POS companies actually began. The evidence favours an add-on first, with white-label as the fallback if the aim is to sell a full POS quickly.

### Cited Findings

**(a) White-label and private-label POS platforms**

- OrderPin offers white-label restaurant POS to payment resellers and software vendors and says it "has tailored white-label POS solutions for hundreds of ISV/MSP". Its pitch: the partner sets prices, owns the marketing return, gets new features free and can build its own reseller channel. The page gives no prices or contract terms (modified 26 Nov 2024; vendor). [Source](https://www.orderpin.co/white-label/) †
- OrderPin's blog claims partner margins of 40–60% on software, 15–25% on hardware and a 0.1–0.5% processing residual, and warns that some white-label platforms add a 0.05–0.10% per-transaction platform fee (2026; vendor; no public wholesale rates). [Source](https://www.orderpin.co/?p=8649)
- My CloudPOS sells only through partners, with referral, reseller and white-label tiers and free sign-up (listing read Dec 2026). [Source](https://www.getapp.com/all-software/a/my-cloudpos/)
- UpMenu's reseller programme offers a 50/50 profit share (2026; vendor). [Source](https://www.upmenu.com/pos-reseller-program)
- Restolabs illustrates white-label online ordering economics as $75 wholesale against $125 retail per restaurant per month (illustrative; vendor). [Source](https://www.restolabs.com/blog/restaurant-software-reseller-programs-how-they-work)
- Korona describes a processor-agnostic reseller model (vendor). [Source](https://koronapos.com/blog/white-label-pos/)
- On bringing your own payments: OrderPin's model has the partner brand the POS and use its own payment processing, and its blog is written for payment sales organisations (2026; vendor). [Source](https://www.orderpin.co/?p=8649)

**(b) Reseller and referral programmes**

- Toast Advocates (terms effective 1 Mar 2026): $1,000 or more for a single-location referral, $1,500 at the "Insider" tier after three referrals, and up to $2,000. Toast does not white-label. [Source](https://pos.toasttab.com/toast-advocates-terms) and [Source](https://pos.toasttab.com/news/toast-launches-toast-advocates)
- Shift4 SkyTab: the referral bonus fell from $2,000 to $1,000 after 30 Jun 2024; a 2022 partner agreement describes residuals paid about 45 days in arrears (possibly stale). [Source](https://www.skytab.com/referral/terms) and [Source](https://www.shift4.com/pdf/Authorized-SkyTab-Partner-Program-Terms-and-Conditions.pdf)
- Square runs referral and solutions partner programmes that share processing profit and software revenue (read Dec 2026). [Source](https://squareup.com/us/en/partnerships/referral-partner)
- Clover pays a referral bonus once a referred merchant starts processing, sized by signed volume; selling Clover properly goes through Fiserv's sales-organisation and agent programmes, which offer bonuses and residuals on unpublished terms (read Dec 2026). [Source](https://referrals.clover.com/refer-to-clover/merchant-referrals/) and [Source](https://merchants.fiserv.com/en-us/partners/iso-partnerships/)
- Aldelo and TouchBistro both run partner programmes for payment sales organisations (read Dec 2026). [Source](https://aldelo.com/iso-partner-program)

**(c) Open-source codebases**

- Odoo: the Community edition is open source and the Enterprise edition is licensed; Odoo's own comparison page lists Point of Sale as one line without breaking out restaurant features (read 23 Dec 2026). [Source](https://www.odoo.com/page/editions) †
- A consultancy's guide to Odoo 20 Community lists the restaurant features that need Enterprise: the Preparation Display (kitchen display), table booking and order tracking (2026; third party). [Source](https://www.cybrosys.com/odoo/odoo-books/v20-community-edition/point-of-sale-and-restaurant/features-that-need-odoo-enterprise/)
- Another consultancy claims Community also lacks floor plans and bill splitting. The two conflict; the first is more specific and more recent, and I could not check the code repository directly. [Source](https://www.braincuber.com/tutorial/odoo-18-pos-community-vs-enterprise)
- URY is a restaurant POS built on ERPNext under AGPL-3.0, which obliges anyone offering a modified version as a service to publish their changes. [Source](https://github.com/ury-erp/ury)
- Floreant POS is a Java desktop restaurant POS under MRPL 1.2, a variant of the Mozilla Public License 1.1, with closed-source plugins; I could not verify recent activity. [Source](https://sourceforge.net/p/floreantpos/wiki/Home/)
- TastyIgniter is an MIT-licensed online ordering system on Laravel, updated in August 2026; it is an ordering site, not a POS. [Source](https://github.com/tastyigniter/TastyIgniter)
- SambaPOS: "V3 was the last open source version"; versions 4 and 5 are closed, and version 5 is a paid one-time licence (forum posts, various dates). [Source](https://forum.sambapos.com/t/where-is-source-code/7066)
- uniCenta oPOS is another open-source desktop POS; I could not confirm its current licence version or how active it is. [Source](https://www.linuxlinks.com/unicenta-open-source-point-sale/)

**(d) An add-on first, POS later**

- Owner.com built to about $100 million ARR (Sacra estimate, 2026) selling websites, online ordering and marketing at $499 a month beside Clover, Toast and Square, with free POS integration, and now also sells its own month-to-month POS. [Source](https://sacra.com/c/owner) and [Source](https://www.owner.com/pos-integrations)
- Dripos (ordering app to POS), Chowbus (delivery to POS) and Snackpass (ordering app to kiosk to POS) followed the same path; see section 6. [Source](https://stripe.com/newsroom/stories/dripos-and-stripe) †
- Standalone add-ons are an established category: Fresh KDS sells kitchen screens at about $16–$20 a screen a month across several POS systems, and Loman sells AI phone ordering as a Toast partner (2026). [Source](https://makerstack.co/reviews/fresh-kds-review/) and [Source](https://pos.toasttab.com/partners/directory/lomanai)
- Access terms for add-ons on Square, Clover, Toast and Chowbus are set out in section 3; Square's self-serve developer platform is the most open of the four (read Dec 2026). [Source](https://developer.squareup.com/docs/app-marketplace)

### Inferences

The comparison below is engineering judgment built on the findings above.

| Path | Time to first paying restaurant | What you own | Economics | Main limits |
| --- | --- | --- | --- | --- |
| Build from scratch | 9–18 months | Everything | Subscription plus a payments margin you set | Support load, certification queues, reliability risk on day one |
| White-label | Weeks to about 3 months | Brand, pricing, customer relationship | Vendor-claimed 40–60% software margin; wholesale prices unpublished | No control of code, roadmap or uptime; hard to add language features yourself; migration risk if the supplier fails |
| Referral or reseller | Immediate | Nothing; the customer belongs to the vendor | $1,000–$2,000 per restaurant, one-off, or residuals as a sales agent | No product, no recurring software revenue; your reputation rides on the vendor's conduct |
| Open-source base | 3–9 months | A fork, subject to licence duties | As for building | Restaurant features are missing or paid; US payments, printers and offline still fall to you |
| Add-on beside any POS | 1–4 months | The product and the customer relationship | Comparable add-ons sell from about $20 a screen to $499 a month | Integration access; incumbents can copy the feature |

- White-label suppliers found here are mostly small and several are based outside the US, with no published prices, uptime record or customer references. Before relying on one, ask for the wholesale price list, the contract term, who holds the merchant data, the exit terms, and whether the kitchen ticket and interface languages can be changed.
- Referring restaurants to an existing vendor is the only path that pays within weeks and it tests whether the family network will actually act on a recommendation. Fifty referrals at $1,000 is $50,000 with no engineering. It also teaches which objections come up. The risk is recommending a vendor whose contract terms later anger a family friend; the Toast lawsuit makes that risk concrete.
- For restaurants, open source saves the least where the work is hardest: payments, offline sync, printing and marketplace integrations. Odoo is a general business suite written in Python with a web client; adopting it means inheriting its architecture and its Enterprise boundary. It is more useful as a reference design than as a base.
- The add-on path fits this founder best. It can be sold into restaurants on Chowbus without asking them to switch, it can be built by one to three people, it earns while the POS is being built, and it creates the install base that a later POS launch needs. Candidate add-ons that need no POS integration: multilingual phone or web ordering with its own kitchen printer, bilingual QR menus and ordering, and menu translation.

### Gaps

- No wholesale price list, minimum commitment or contract term found for any white-label restaurant POS; these need direct quotes.
- No independent reviews or uptime records for OrderPin or My CloudPOS.
- Repository activity, stars and licence files for Odoo, URY, Floreant and uniCenta could not be checked directly in this session.
- Square's and Clover's current partner payout schedules for US resellers were not found in detail.
- No data on how many restaurants a referral partner typically converts, or how long payouts take in practice.

## 8. Labour-saving technology under wage pressure

### Takeaway

Operators facing higher labour costs are adopting order-ahead ordering, QR menus and payments, handhelds and kiosks in roughly a third of full-service restaurants, mostly without cutting staff. Sales-lift and labour-saving numbers come almost entirely from vendors, and diners still resist QR menus in sit-down restaurants.

### Cited Findings

**Labour pressure**

- Denver's minimum wage is $19.29 an hour in 2026 (from $18.81), with a tipped food-and-beverage minimum of $16.27 after a $3.02 tip credit; Colorado's is $15.16 ($12.14 tipped). [Source](https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Auditors-Office/Denver-Labor/Citywide-Minimum-Wage)
- Denver's minimum rises to $19.84 in 2027. [Source](https://news.bloombergtax.com/payroll/denver-minimum-wage-rising-55-cents-for-2027)
- Colorado's HB25-1208 lets local governments raise the tip credit from 2026; Edgewater raised its credit to $4.67, and Denver had "nothing in the works" (17 Dec 2025). [Source](https://www.axios.com/local/denver/2025/12/17/minimum-wage-2026-colorado-denver)
- Nationally, 96% of full-service operators spent more on labour in the past year and 54% saw increases of 21–50%, yet only 19% cut headcount; average staff turnover is 27% and training a new employee costs $3,037 (Oct 2025; vendor). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †

**Adoption**

- "Top tech implemented to alleviate labor concerns": order-ahead online ordering 36%, QR code menus 36%, QR code payments 34%, AI voice ordering 29%, self-serve kiosks 28%, labour management software 28% (Oct 2025; full-service; vendor). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †
- Among chains, 62% use or plan kiosks, up from 43% a year earlier (Qu, 2025; vendor). [Source](https://www.qubeyond.com/resource-center/qu-unveils-kiosk-upgrades-to-help-restaurants-win-amid-economic-pressures)
- The National Restaurant Association (Feb 2026) says operators name on-premises ordering and payment technology, such as server handhelds and kiosks, as the technology with the biggest recent impact. [Source](https://www.restaurantbusinessonline.com/technology/restaurants-want-give-customers-more-tech)

**Measured effects**

- Kiosks: at Urbane Cafe's 16 locations (Oct 2025–Jan 2026) the average kiosk check was $23.14 against $19.01 at the cashier, a 22% lift, with 26% of orders on kiosks (vendor case study). [Source](https://blog.getbite.com/articles/urbane-cafe-how-guest-first-kiosk-technology-drove-a-22-lift-in-check-average-across-16-locations)
- Contrary evidence on kiosks: a 2019 thesis on one Burger King found kiosks faster but with lower sales per person (possibly stale), and a Temple University study found that queues behind kiosk users make customers feel rushed and order less. [Source](https://digital.library.unt.edu/ark:/67531/metadc1505242/) and [Source](https://www.restaurantbusinessonline.com/technology/long-lines-kiosks-can-stress-customers-study-finds)
- A review of kiosk statistics concludes there is no rigorous public study of net return on kiosks (2025–2026). [Source](https://www.duck-hub.com/blog/self-service-kiosk-statistics)
- QR order and pay: Toast says restaurants adding Mobile Order & Pay see about 10% more revenue and 9% larger checks, and that guests tip about 3.8 percentage points more through Toast Pay (internal data, various dates from 2022; vendor). [Source](https://pos.toasttab.com/products/mobile-order-and-pay) and [Source](https://support.toasttab.com/en/article/Get-Started-with-Toast-Pay)
- Handhelds: Toast claims 15–20% faster table turns and $6,000–$7,000 more in annual tips per server, from its own customers and single-restaurant tests (vendor). [Source](https://pos.toasttab.com/blog/on-the-line/handheld-pos-systems)
- Online ordering lifts overall sales volume by an average of 18% for those who offer it (16% in 2024), and 81% saw takeout and delivery sales rise, by 33% on average (Oct 2025; self-reported; vendor). [Source](https://www.touchbistro.com/wp-content/uploads/2026/01/TouchBistro-2026-American-State-of-Restaurants-Report.pdf) †

**Diner acceptance**

- National Restaurant Association 2024 technology report: 59% of full-service customers would view a menu by QR code, 48% are comfortable ordering that way and 46% paying. [Source](https://go.restaurant.org/rs/078-ZLA-461/images/NatRestAssoc_TechLandscapeReport_2024.pdf)
- A Toast survey of 850 adults (Sep 2024) found 81% prefer a physical menu and 1% prefer QR. [Source](https://pos.toasttab.com/blog/on-the-line/qr-code-menu-insights)
- Ipsos found 65% have scanned a QR menu and 58% of those would prefer paper (date not captured). [Source](https://www.ipsos.com/en-us/qr-code-menus-are-growing-even-less-popular)
- Square's 2025 trends series says QR ordering "never truly caught on in full-service". [Source](https://squareup.com/us/en/the-bottom-line/series/counter-trends/digital-ordering)

**What it costs the restaurant**

- Square Kiosk software is $99 per device a month, or $30 for the iPad-based Kiosk Lite (another Square page shows $50), on top of a Plus plan at $49 per location; the kiosk unit announced 14 Oct 2026 is $1,999. [Source](https://squareup.com/us/en/point-of-sale/restaurants/pricing)
- Toast does not publish kiosk prices; third-party estimates run from about $1,000 to $1,300 for hardware plus about $90 a month for software (2026). [Source](https://www.merchantmaverick.com/toast-pricing-guide)

### Inferences

- Operators are using technology to stretch the team they have: 96% paid more for labour and only 19% cut headcount. Sell labour-saving features as "serve more covers with the same staff" and "fewer missed phone orders". A claim that a restaurant can cut staff is not supported by this evidence.
- QR adoption figures (34–36% of full-service operators) and diner preference figures (81% prefer paper menus) are both real and measure different things. QR works best as pay-at-table and reorder in sit-down restaurants, and as full ordering in counter-service, hot pot, barbecue and all-you-can-eat formats, where repeat rounds make table ordering a clear saving. Chowbus's tablet ordering for Korean barbecue supports that reading.
- For a restaurant paying $16.27 an hour before tips for tipped staff and $19.29 for others, a $50–$100 monthly device fee pays for itself if it saves three to six staff hours a month. That is an easy case to make, and it is why incumbents price kiosks and handhelds as add-ons. (Arithmetic on the cited wage and price figures.)
- Kiosk check-lift claims of 15–30% come from counter-service chains with picture menus and upsell prompts. Do not assume they transfer to a family-run full-service restaurant.

### Gaps

- No independent, controlled measurement of labour hours saved by handhelds, QR ordering or kiosks in independent restaurants.
- No adoption data for these tools among Asian independents or in Denver specifically.
- The NRA's 2026 report has operator-level adoption numbers for kiosks, QR and handhelds behind a paywall ($349 for non-members) that I could not read.
- No evidence found on whether Denver's wage rules have changed local adoption rates.

## Source notes

- Pages read in full (†): the Hospitality Technology article; DoorDash's integration requirements; Toast's integration development process; Toast's post-outage note; Square's outage article; Toast's AI statistics page; the TouchBistro 2026 report; Stripe's Dripos story; Restaurant Business on Chowbus; Stripe Terminal's offline overview; the RaftLabs cost article; the FTC press release; Odoo's editions page (the feature ticks did not load, so it settled little); and OrderPin's white-label page. One further page, the HT study landing page, returned no content.
- All other citations rest on search-result extracts. Several search results showed the date the page was rendered as if it were the article date; where I could not establish a publication date I have said "read Dec 2026" or "undated".
- Surveys from TouchBistro, Toast, Square, Qu, Restaurant365 and the voice-AI vendors are marketing research. Where they disagree with the National Restaurant Association or with consumer polls, I have treated the non-vendor source as more credible and said so in the text.
