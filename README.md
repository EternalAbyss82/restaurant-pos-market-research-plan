# Restaurant POS for Denver: market research and plan

Market research and a long-term plan for building and selling a point-of-sale (POS) system for independent restaurants. The plan starts with sushi and Japanese restaurants around Denver, Colorado.

## What is here

| Path | What it is |
| --- | --- |
| [`plan.md`](plan.md) | The plan: market, competitors, positioning, business model, product, go-to-market, roadmap, risks and next steps |
| [`assets/roadmap.svg`](assets/roadmap.svg) | The roadmap diagram shown in the plan |
| [`research-notes/`](research-notes/) | Seven sets of notes behind the plan, about 69,000 words |
| [`data/denver-sushi-japanese-restaurants.csv`](data/denver-sushi-japanese-restaurants.csv) | 502 sushi and Japanese places around Denver and Boulder, grouped for calling |
| [`data/raw/`](data/raw/) | The 540 open map records the list was built from |
| [`scripts/build_restaurant_list.py`](scripts/build_restaurant_list.py) | Rebuilds the list from the raw records |
| [`phase-0/`](phase-0/) | The nine first steps, January to March 2027: a file for each, and the Gate 1 scorecard. [Start at its README](phase-0/README.md). |
| [`phase-0/01-statement-check/`](phase-0/01-statement-check/) | A browser tool that turns a restaurant's card statements into a one-page check |
| [`phase-0/09-prototype/`](phase-0/09-prototype/) | A starter for the weekend prototype: print a kitchen ticket, take a test payment |
| [`demo/`](demo/) | A clickable concept demo of the register's screens, on a made-up menu. It is a mock-up to look at and to show, not the product. [Its README](demo/README.md) says how to open it. |
| [`phase-0/07-payment-quotes.csv`](phase-0/07-payment-quotes.csv) | Payment partners' prices, one row per quote |
| [`scripts/payment_margin.py`](scripts/payment_margin.py) | Works out what each payment quote would leave you |
| [`scripts/owner_tracker.py`](scripts/owner_tracker.py) | Makes a private tracker of owners from the restaurant list |
| [`scripts/schedule.py`](scripts/schedule.py) | Turns building hours into dates, from the plan or from your hours log |
| [`hours-log.csv`](hours-log.csv) | Your hours, one row per session or week. Hours before the build starts are counted apart. |
| [`scripts/roadmap.py`](scripts/roadmap.py) and [`assets/roadmap.json`](assets/roadmap.json) | Rebuild the roadmap diagram from its words and dates |
| [`scripts/plan_from_export.py`](scripts/plan_from_export.py) | Rebuilds `plan.md` from an export of the plan document |
| [`research-notes/calculations/`](research-notes/calculations/) | The working arithmetic behind the plan's estimates |

## Start here

Read the first section of [`plan.md`](plan.md), "Bottom line". It gives the conclusion, the five steps and what the plan assumes.

Then open [`phase-0/README.md`](phase-0/README.md). It lists the nine steps for January 2027, the file for each and a week-by-week order.

## How far to trust it

- **Dates.** The research ran on December 23–24, 2026. Prices, counts and rules change, so check a figure before relying on it.
- **Sources.** Most figures come from search-result summaries of the linked pages, not from the pages themselves. The plan's last section says which pages were read in full.
- **Estimates.** Revenue, build hours, timelines and costs are estimates, and the plan marks them.
- **The restaurant list.** It comes from open map data. Some listings are out of date and some categories are wrong. See [`data/README.md`](data/README.md).

## Research notes

| File | Covers |
| --- | --- |
| [`us_market_and_incumbents.md`](research-notes/us_market_and_incumbents.md) | The US market and the large vendors |
| [`pricing_contracts_pain_points.md`](research-notes/pricing_contracts_pain_points.md) | Prices, contracts and what owners complain about |
| [`business_model_payments_economics.md`](research-notes/business_model_payments_economics.md) | How POS companies earn money, and what card payments cost |
| [`product_build_options.md`](research-notes/product_build_options.md) | What building a POS takes, and the alternatives to building |
| [`go_to_market_playbooks.md`](research-notes/go_to_market_playbooks.md) | How POS is sold to independent restaurants, and local channels |
| [`niche_players_and_new_entrants.md`](research-notes/niche_players_and_new_entrants.md) | Niche and new POS companies, and what their histories show |
| [`denver_colorado_market_and_rules.md`](research-notes/denver_colorado_market_and_rules.md) | Denver and Colorado restaurant counts and local rules |

The notes were written before the plan narrowed to sushi and Japanese restaurants, so they cover the wider market.

## Private details stay out

This repository is public. Real statements, owners' names, contract terms and signed letters do not belong in it.

Keep them in a folder named `private/` at the top of the repository. Git ignores that folder, so nothing in it is uploaded. To keep those files on GitHub as well, use a second repository that is private from the start, or make this one private first.

Keys stay out too. The prototype reads its Stripe test key from your terminal, never from a file here.

## Run the tools

Everything runs with Python 3 or Node.js and needs no other packages. The one exception is the prototype's picture mode, which needs Pillow.

```
python3 scripts/build_restaurant_list.py     # rebuild the restaurant list
python3 scripts/owner_tracker.py             # make the private owner tracker
python3 scripts/payment_margin.py            # what each payment quote leaves you
python3 scripts/schedule.py --hours 20       # building hours into dates
python3 scripts/roadmap.py                   # redraw assets/roadmap.svg
```

To move a place between groups in the restaurant list, edit the name lists at the top of `build_restaurant_list.py`.

Check the arithmetic after any change:

```
python3 -m unittest discover -s scripts -p "test_*.py"
python3 -m unittest discover -s phase-0/09-prototype -p "test_*.py"
node --test phase-0/01-statement-check/calc.test.js
node --test demo/logic.test.js
```

## How this was made

The research and writing were done with Claude, an AI assistant. In the plan and the notes, "I" means the assistant and "you" means the founders.
