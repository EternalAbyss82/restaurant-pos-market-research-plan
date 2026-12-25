# Step 5: mark up the restaurant list

Go through the list of local sushi and Japanese restaurants with your father and mark every owner the family knows. The result is your real market: the owners who will take a call from you.

## Make the tracker

From the top of the repository, run:

```
python3 scripts/owner_tracker.py
```

It writes `private/owner-tracker.csv`: the 277 restaurants in the list's target group, each with empty columns to fill in. Open it in Excel, Numbers or Google Sheets.

The tracker will hold people's names, so it lives in `private/`, which Git does not upload. The script never overwrites a tracker that exists.

To include ramen and noodle shops too, run `python3 scripts/owner_tracker.py --groups 1 2`. The groups are described in [`data/README.md`](../data/README.md).

## The sitting

Allow 60 to 90 minutes. Sort the sheet by city so that neighbours come up together, then go down it row by row.

For each restaurant, ask one question: do we know the owner? If yes, fill in what you can.

| Column | What to write |
| --- | --- |
| `known` | `yes` if the family knows the owner. Leave it empty otherwise. |
| `owner` | The owner's name |
| `how_we_know_them` | Former staff, a supplier's introduction, a relative, a friend of a friend |
| `closeness` | 1 for close, 2 for friendly, 3 for met once |
| `current_system` | Chowbus, Toast, Clover, Square or another, if you know |
| `contract_ends` | A month such as `2027-09`, or `none` for month to month |
| `style` | À la carte, all you can eat, or both |
| `statement_check` | The date you did one |
| `talked` | The date of the conversation |
| `would_switch` | 1 for never, 5 for tomorrow |
| `letter_and_deposit` | The date both were in hand |
| `next_step`, `notes` | Whatever helps you remember |

Most columns stay empty today. They fill up during steps 4 and 6.

### While you go

- **Fix the list.** It comes from open map data. Write `closed`, `renamed` or `not Japanese` in the notes when you know better.
- **Add who is missing.** Owners you know whose restaurants are not listed go in new rows at the bottom.
- **Ask about people, not places.** Sushi chefs and managers who trained with your family and now run their own restaurants are the warmest names you have. Ask your father who has left to open a place.
- **Ask about the two owners' circles too.** Each of them knows owners you do not.

## Keep score

```
python3 scripts/owner_tracker.py --summary
```

It counts what the tracker holds against what the plan asks for:

| The plan asks for | Why |
| --- | --- |
| About 15 warm names beyond your two owners | If one owner in three switches within two years, 15 names give the five more restaurants that make eight. |
| Ten statement checks by the end of March | Real statements replace the modelled numbers in the plan. |
| Up to ten conversations beyond the two owners | Step 6 |
| Two letters of intent with deposits | Gate 1 |

If the family knows fewer than about 15 owners, the plan to reach eight restaurants needs referrals earlier than it assumes. Tell me the number and I will rework that part.

## If the list changes

When the restaurant list is rebuilt, run `python3 scripts/owner_tracker.py --update`. It adds restaurants that are new and keeps everything you typed.
