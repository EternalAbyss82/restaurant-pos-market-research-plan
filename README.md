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

## Start here

Read the first section of [`plan.md`](plan.md), "Bottom line". It gives the conclusion, the five steps and what the plan assumes.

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

## Rebuild the restaurant list

```
python3 scripts/build_restaurant_list.py
```

The script needs Python 3 and no other packages. Edit the name lists at the top of the script to move a place between groups.

## How this was made

The research and writing were done with Claude, an AI assistant. In the plan and the notes, "I" means the assistant and "you" means the founders.
