# Gate 1 scorecard

Hold what you have against Gate 1 on day 30, and again in March 2027 when the gate falls due. Until all six tests pass, the plan says not to start building.

Copy this file into `private/` before you fill it in.

## The six tests

Mark each one `pass`, `not yet` or `fail`. A test passes only when you can put the evidence on the table.

| # | Gate 1 asks | Evidence | From | Day 30 | March 2027 |
| --- | --- | --- | --- | --- | --- |
| 1 | The first owner has signed a letter of intent and paid a deposit | The signed letter and a receipt | [Step 4](04-owner-meeting.md) | | |
| 2 | The second owner has signed a letter of intent and paid a deposit | The signed letter and a receipt | [Step 4](04-owner-meeting.md) | | |
| 3 | The first owner's statement check shows a saving at your price | The saved check | [Steps 1 and 4](01-statement-check/) | | |
| 4 | The second owner's statement check shows a saving at your price | The saved check | [Steps 1 and 4](01-statement-check/) | | |
| 5 | A payment partner has quoted a margin of 0.30% or more | The written quote, run through `scripts/payment_margin.py` | [Step 7](07-payment-quotes.md) | | |
| 6 | Each of you has committed weekly hours in writing | The signed working terms | [Step 8](08-working-terms.md) | | |

For test 5, run the calculator with your restaurants' real card sales and average payment, not the benchmark. Look at the margin for one restaurant and at the margin with eight.

## What stands behind the tests

These are not part of the gate, but each one makes a test easier to trust.

| What | Aim | Where you are |
| --- | --- | --- |
| Your own restaurant's real card rate, from three statements | Known | |
| Your own Chowbus contract, read against the checklist | Nothing in it stops a pilot | |
| The pain list, ranked | A top five | |
| Owners the family knows, beyond the two | About 15 | |
| Statement checks done | 10 by the end of March | |
| Conversations beyond the two owners | Up to 10 | |
| Written quotes from payment companies | 3 | |
| A white-label vendor's wholesale terms | 1, so the fallback has a price | |
| The prototype: a test payment taken and a ticket printed | Both done | |
| Hours the prototype took, against the two weekends allowed | Known | |

`python3 scripts/owner_tracker.py --summary` fills in four of these rows for you.

## What to do with the result

| Result | What the plan says |
| --- | --- |
| All six pass | Start Phase 1 in April 2027 at the hours you committed. |
| An owner will not share a statement, or will not pay a deposit | Treat that as the answer. Refer owners to an incumbent for the bounty, or resell as an agent. Neither needs any code. |
| The owners signed, but no quote reaches 0.30% | Do not build on that quote. Go back to the payment companies with the signed letters in hand, which is a stronger position than you had in January. |
| The owners would not save money at your price | The offer is wrong for these restaurants. Change the price in the statement check and see what margin is left. |
| The hours are not committed in writing | Do not start. A side project without committed hours is the first risk in the plan. |

One more option follows from the tools, though the plan does not spell it out. If the best quote falls just short, raise your markup in the statement check and in the calculator together. The gate still passes if both owners save money and the margin reaches 0.30%.

## The decision

Date: ____________

Gate 1: passed / not passed

What we decided to do next: ____________________________________________

Signed by each founder: ______________________   ______________________
