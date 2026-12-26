# Concept demo of the register

A clickable mock-up of the screens a sushi restaurant would work on: the floor, ordering, kitchen tickets, payment and the day's totals. It runs in a browser, on a made-up restaurant called Demo Sushi House.

**It is not the product.** Nothing is saved, printed or charged, and none of the real system is built. The plan holds the build until Gate 1 in March 2027, and this demo does not change that. It is a picture you can tap: something for you and your father to correct, and to put in front of an owner when the time is right.

![Taking an order at table 7, with the menu on the left and the check on the right](screenshot-order.png)

![One order, two kitchen tickets with the same number, in English and Japanese](screenshot-tickets.png)

## Open it

On a computer:

1. Download the repository. On GitHub, press **Code**, then **Download ZIP**, and unzip it.
2. Open `demo/index.html` in a browser. Double-clicking the file is enough.

It needs no installing and no internet. Without internet the lettering falls back to the computer's own typeface, and nothing else changes.

A tablet or a phone will usually not run a page from a downloaded folder. For those, the demo needs a web address. There are two ways to get one:

- **The copy in the Claude app.** I made one in the session where this demo was built. Its link is in that chat and not here, because this repository is public. It is private to you until you share it from its own page.
- **GitHub Pages.** GitHub can serve this repository as a website. It is off until you turn it on. In the repository's **Settings**, open **Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save. A few minutes later the demo is at `https://<your GitHub name>.github.io/<this repository's name>/demo/`. Anyone with that address can open it. The repository is public already, so this shows nothing new.

## Three minutes with it

The demo opens on a dinner service at 6:42 PM, with tables seated and tickets already in the kitchen. **Start over**, at the bottom of the screen, brings that scene back at any time.

1. **Take an order.** Press **Take an order at table 7**. Tap salmon nigiri twice, then open **Kitchen** and tap gyoza. Press **Change** under a dish to add "No wasabi" or a seat number. Press **Add allergy**.
2. **Send it.** Press **Send**. The one order becomes two tickets with one number, for the sushi bar and the hot kitchen. Each ticket says how many items the other line has, and the allergy is in a black bar on both. Switch the second language to Japanese or Chinese.
3. **Take payment.** Press **Pay table 2**, then **Pay**. Split the check three ways, choose whether the tip goes on the paper receipt or on the card reader, and take a card. The screen then says what that payment cost the restaurant.
4. **All you can eat.** Press **All-you-can-eat table**. The strip under the table's name counts the dishes in this round, the wait before the kitchen takes the next round, and the time left at the table. **Jump ahead 10 minutes** moves the clock.
5. **Lose the internet.** Press **Turn the internet off**, then take an order and a card payment. Both go through. The payment is held, and it is sent when the internet comes back.
6. **Count the day.** The **Today** tab adds up sales, the tips still to be typed in, what taking cards cost, and an example tip split.

Also there: a tab for each sushi bar seat, takeout with a pickup time, marking a dish sold out, and a layout for a phone.

## What it shows from the plan

The plan's table "What a sushi restaurant needs from its register" has eleven rows. The demo acts out eight of them, some only in part.

| The plan asks for | In the demo |
| --- | --- |
| Two prep lines | One order prints a ticket for each line, with one number. Each ticket says how many items the other line has for that table. |
| The sushi bar | A tab for each seat. |
| Daily fish and market prices | Only the sold-out half: **Mark sold out** takes a dish off the menu at once. |
| Allergies | A black bar on both lines' tickets. |
| Takeout and party platters | A takeout order with a name and a pickup time on its ticket. |
| All-you-can-eat | A price for each guest by tier, a limit on dishes a round, a wait between rounds, a time limit, and capped premium dishes. |
| Tip pools that include sushi chefs | An example split on the Today screen. It keeps no records. |
| A second language in the kitchen | Japanese or Chinese under the English on every ticket. |

It also acts out two of the plan's technical rules: the restaurant keeps running without the internet, and the tip can go on the paper receipt or on the reader.

Left out: deep modifiers and combinations, prices that change by the clock, fish and rice logs, online and delivery orders, ordering by QR code, staff logins, refunds and reports.

## When to show it

- **To your father and the cooks, first.** Does the floor look like yours? Is the ticket what the sushi bar wants to read? Do the all-you-can-eat rounds work the way yours do? Every "no, we do it like this" costs nothing now and a great deal once the build has started.
- **Not in the ten conversations.** The interview guide says "Do not pitch", and that holds. Those conversations are for hearing what owners pay and what goes wrong. A demo turns them into a sales call.
- **With the two owners, after the listening.** The [meeting plan](../phase-0/04-owner-meeting.md) says where it fits. Say first that it is a mock-up and that nothing behind it is built. Then say the timing as plainly as that plan asks.

A kind word about a demo is not evidence. Gate 1 still turns on the statement checks, the letters and the deposits.

## What is pretend

- **The restaurant, the menu and the prices.** All made up.
- **The card reader.** A drawing of one. No card is read and no money moves. The card "ending 4242" is a sample.
- **Printing.** Tickets and receipts are drawn on the screen. Nothing reaches a printer. The plan warns that many kitchen printers cannot print Japanese or Chinese characters, so the second language is the easy part here and the hard part on paper.
- **Working without the internet.** Acted out. The plan says that holding card payments offline needs a tablet app, not a web page.
- **The card cost.** An estimate: 1.90% for the banks and card networks, plus the plan's offer of 0.30% and 10¢ a payment. A real statement will differ.
- **The all-you-can-eat rules.** Examples: four dishes a guest each round, ten minutes between rounds and ninety minutes at the table. The meeting plan has the questions for learning the real ones.
- **The Japanese and Chinese names.** My own draft translations. Have a cook correct them before a kitchen sees a ticket.
- **The clock.** It starts at 6:42 PM on every visit. Reload the page and the opening scene is back.

The tax rate is real: 8.0% is the plan's figure for Denver's tax on a restaurant meal.

## Make it yours

`data.js` holds the restaurant: its name, tax rate, tip choices, menu, tables, all-you-can-eat rules and opening scene. Change it in a text editor and reload the page.

- Prices are in cents, so `700` is $7.00.
- To add a dish, copy a line in `items` and give it a new `id`.
- A dish you remove also drops out of the opening scene.

Ten of an owner's own dishes at their own prices make the demo theirs.

## What was checked, and what was not

Checked on December 25, 2026:

- **The rules.** 32 tests of the arithmetic: totals and tax, splitting a check, all-you-can-eat rounds and limits, held payments, tips and the tip pool.
- **The screens.** A scripted run through every screen and pop-up in the Chromium browser, at tablet and phone sizes. Send and Pay stay on the screen at twelve sizes, from a small phone to a wide tablet.
- **The colours.** Every button's words are measured against their real background, in light and dark, at rest and under the pointer.
- **Random taps.** 6,000 taps at random, on a tablet held both ways and on a phone. After each tap the sums must still add up and the screen must show no programmer's word.
- **The Claude app.** I looked at it in the app's viewer, in light and dark.

Not checked:

- **Safari, and a real iPad.** Only Chromium ran here. Try the demo on the tablet you mean to hand over before you hand it over.
- **A real card reader or printer.** The demo talks to neither. The [weekend prototype](../phase-0/09-prototype/) is where those are tried.
- **The translations.** As above.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page |
| `style.css` | How it looks |
| `data.js` | The made-up restaurant. This is the one to change. |
| `logic.js` | The rules: totals, rounds, splits, held payments. It has no screen code, so it can be lifted into the real build. |
| `app.js` | The screens |
| `logic.test.js` | The tests of the rules |
| `page.check.js` | The run through the screens |

## Run the checks

From the top of the repository:

```
node --test demo/logic.test.js      # the rules. Needs only Node.js.
node demo/page.check.js             # the screens. Needs Playwright and its Chromium. Takes about a minute.
```
