# Restaurant list

`denver-sushi-japanese-restaurants.csv` lists 502 places that open map data labels as sushi or Japanese restaurants around Denver and Boulder. It is a starting list for owner conversations, not a verified directory.

## Groups

| Group | Rows | What it holds |
| --- | --- | --- |
| 1 Sushi or Japanese restaurant (target) | 277 | Independent restaurants and local groups |
| 2 Ramen or noodle shop | 41 | Ramen and noodle shops with no sushi word in the name |
| 3 Counter service | 31 | Teriyaki, hibachi express, poke and bowls |
| 4 Chain or out-of-state group | 49 | National chains and groups based outside Colorado |
| 5 Grocery-store sushi counter | 96 | Sushi counters inside supermarkets |
| 6 Probably not Japanese | 8 | Places whose map label looks wrong |

The target group falls from 277 to 250 if every later listing at a shared address is dropped. The plan therefore says "about 250–280".

## Columns

| Column | Meaning |
| --- | --- |
| `group` | One of the six groups above |
| `name` | The place's name on the map |
| `also_listed_as` | Other names merged into this row as duplicates |
| `address`, `city`, `zip` | Street address |
| `phone`, `website` | As listed on the map. Nobody has checked them. |
| `map_category` | `sushi_restaurant` or `japanese_restaurant` |
| `map_confidence` | The map's confidence that the place exists, from 0.50 to 1.00 |
| `check_first` | Filled when another name shares the address. One of the two may be closed or renamed. |
| `latitude`, `longitude` | Location |

The file is UTF-8 with a byte-order mark, so Excel opens it correctly.

## How it was built

1. **Source.** [Overture Maps](https://overturemaps.org) Places, release 2026-12-16.0, retrieved on December 24, 2026.
2. **Area.** Latitude 39.33 to 40.20 and longitude −105.32 to −104.60, which runs from Longmont to Castle Rock.
3. **Categories.** `japanese_restaurant` and `sushi_restaurant`, leaving out places marked closed. That gave the 540 records saved in [`raw/`](raw/).
4. **Confidence.** Records with a confidence under 0.5 were dropped, which left 518.
5. **Duplicates.** Two listings were merged when they shared a phone number within 150 m, or a distinctive name word within 60 m. That left 502 places.
6. **Groups.** Each place was put in a group by words in its name. The word lists are at the top of [`scripts/build_restaurant_list.py`](../scripts/build_restaurant_list.py).

To rebuild the file after changing the word lists, run `python3 scripts/build_restaurant_list.py` from the repository root.

## Known limits

- Some places have closed or changed names since the map was last updated.
- Some categories are wrong in both directions. A Japanese restaurant that the map labels "Asian" is missing from the list.
- Grouping by name is a judgment call. A local group with several locations stays in the target group, and a chain based outside Colorado does not.
- Nobody has called or visited these places to check them.

## License and attribution

© OpenStreetMap contributors, © Overture Maps Foundation. Places data is licensed under CDLA-Permissive-2.0, and records sourced from Foursquare under Apache-2.0.
