# Phase 0: the first 30 days

January 2027 is for evidence, with one small prototype. The nine steps below come from the plan's section "Next 30 days". Together they decide Gate 1 in March 2027: start building, or refer and resell instead.

Each step has a file here. The desk work is done: the questions are written, the sums are set up and the messages are drafted. What is left is the part only you can do.

## The nine steps

| Step | What you do | Start from | You end with |
| --- | --- | --- | --- |
| 1 | Pull your own numbers | [`01-statement-check/`](01-statement-check/) | Your real card rate, on one page |
| 2 | Read your Chowbus contract | [`02-chowbus-contract.md`](02-chowbus-contract.md) | The checklist filled in, and anything that could stop a pilot |
| 3 | Write the pain list | [`03-pain-list.md`](03-pain-list.md) | A ranked top five |
| 4 | Sit down with the two owners | [`04-owner-meeting.md`](04-owner-meeting.md), [`letter-of-intent.md`](letter-of-intent.md) | Two statement checks, then two signed letters with deposits |
| 5 | Mark up the restaurant list | [`05-restaurant-list.md`](05-restaurant-list.md) | Every owner the family knows, in one tracker |
| 6 | Hold up to ten more conversations | [`06-interviews.md`](06-interviews.md), [`06-interview-log.csv`](06-interview-log.csv) | What owners pay, and what would make them switch |
| 7 | Request quotes | [`07-payment-quotes.md`](07-payment-quotes.md), [`07-payment-quotes.csv`](07-payment-quotes.csv) | Written quotes, each turned into a margin |
| 8 | Agree the working terms | [`08-working-terms.md`](08-working-terms.md) | Signed terms, a company, and a lawyer's read of the letter |
| 9 | Build one throwaway prototype | [`09-prototype/`](09-prototype/) | A test payment, a printed ticket, and the hours they took |
| Day 30 | Hold it against Gate 1 | [`gate-1-scorecard.md`](gate-1-scorecard.md) | Each of the six tests marked pass, not yet or fail |

## A suggested order

The plan lists the steps. The order below is my suggestion. It puts first whatever makes you wait on someone else.

| Week | Do |
| --- | --- |
| **1: January 1 to 10** | Send the five quote requests (step 7). Write to the two law clinics and start the company (step 8). Ask the two owners for a time (step 4). Order the card reader if you want one (step 9). Run your own statements through the check (step 1) and read your own contract (step 2). Weekend of January 9: the prototype's printer half. |
| **2: January 11 to 17** | Write the pain list and mark up the restaurant list, both with your father (steps 3 and 5). Hold the first sitting with one owner (step 4). Sign the working terms (step 8). |
| **3: January 18 to 24** | Hold the first sitting with the other owner (step 4). Start the ten conversations (step 6). Chase the quotes. Weekend of January 23: the prototype's payment half. |
| **4: January 25 to 31** | More conversations (step 6). Put each quote through the calculator (step 7). Build the four small things in the prototype guide (step 9). On Saturday, January 30, fill in the scorecard. |
| **February and March** | The second sittings: the letter and the deposit (step 4). The rest of the statement checks and conversations. Gate 1 in March. |

### The longest chain

Two of Gate 1's six tests need a signed letter and a deposit from each owner. That takes five things in a row:

1. The company is formed.
2. The IRS gives it a tax number. An IRS notice in the search results says the online tool is closed until the morning of January 4.
3. The bank opens an account, so the deposit has somewhere to sit.
4. A lawyer reviews the letter.
5. The owner signs and pays.

Each one waits on someone else. Start the chain on day one, or the second sittings slip past March.

## Where your answers go

This repository is public. The files here are blank forms.

Make a folder named `private/` at the top of the repository and copy a form into it before you fill it in. Git ignores that folder, so nothing in it is uploaded. That covers statements, contract answers, owners' names, the signed terms and letters, the quotes you receive and the scorecard.

Two tools already write there:

- The statement check saves each restaurant's numbers as a file. Save them into `private/`.
- `scripts/owner_tracker.py` makes `private/owner-tracker.csv`.

Nothing in `private/` is backed up by GitHub. Keep your own copy. If you want those files on GitHub too, the safer way is a second repository that is private from the start.

## The tools

Run these from the top of the repository. They need Python 3 and nothing else, except where the prototype guide says so.

```
python3 scripts/owner_tracker.py                    # make the owner tracker (step 5)
python3 scripts/owner_tracker.py --summary          # count it against the plan
python3 scripts/payment_margin.py                   # what each quote leaves you (step 7)
python3 scripts/schedule.py --log hours-log.csv     # the pace you are really keeping
python3 phase-0/09-prototype/print_ticket.py --dry-run ticket.bin
```

The statement check is a web page. Open `phase-0/01-statement-check/index.html` in a browser.

There is also a [clickable concept demo](../demo/) of the register's screens, on a made-up menu. It is a mock-up to look at and to show. It is not one of the nine steps, and Gate 1 does not count it.

## What is done, and what is yours

| Done here | Only you can do |
| --- | --- |
| The statement check, with its arithmetic tested | Get the statements and type in the numbers |
| The contract checklist | Read the contracts |
| The pain list's layout, with the research's complaints to confirm or strike | Remember what really happened, and what it cost |
| The meeting plan and a draft letter | Sit with the owners. Have a lawyer review the letter. |
| The list of 277 target restaurants and the tracker | Mark who the family knows |
| The questions and the log for ten conversations | Hold them |
| The quote requests, and a calculator for the answers | Send them, and chase them |
| A draft of the working terms, and the company's steps and fees | Agree, sign and file |
| A prototype that runs against stand-ins | Run it on your printer and on Stripe |

## How far to trust these files

- The fees, tax rules and partner prices were gathered on December 23 and 24, 2026, mostly from search-result summaries of the official pages. Each file says which facts to confirm and where.
- The letter of intent and the working terms are drafts by an AI assistant. They are not legal advice.
- The prototype has not touched Stripe or a real printer. Its guide says what was checked.
- The saving shown by the statement check depends on what you type in. Where a statement does not show the banks' and card networks' fees, the tool uses an estimate and says so.
