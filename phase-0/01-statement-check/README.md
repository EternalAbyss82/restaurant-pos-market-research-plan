# Steps 1 and 4: the statement check

A small tool that turns a few numbers from a restaurant's card statements into a one-page check. Use it on your own restaurant first (step 1), then with each of the two owners (step 4) and in the later conversations (step 6).

The page shows what the owner pays as a share of card sales, what that comes to in a year, what the contract says about leaving, and what the same sales would cost at your planned price.

## Open it

Download or clone the repository and open [`index.html`](index.html) in a browser. It needs no install and no internet connection. Nothing you type is sent anywhere: the numbers stay in the browser tab until you save them to a file.

Press **Show an example** to see a filled-in page with made-up numbers.

To use it on a phone without a laptop, you could turn on GitHub Pages for this repository (Settings, then Pages, then deploy from the `main` branch). The tool holds no data, so publishing the page publishes no numbers. I have not turned this on.

## What to copy from each statement

Use three months in a row. One month can mislead.

| Box | What to copy | Where it usually is |
| --- | --- | --- |
| Card sales | The total charged to cards in the month, with tax and tips. Use the figure before refunds. | "Gross sales", "total volume" or "amount submitted" |
| Card payments | How many card payments were taken | "Number of transactions" or "items" |
| Processing fees | Every fee for taking cards: the percentage fees, the per-payment fees, and monthly account, statement, batch, gateway and card-security fees | "Total fees", "fees charged" or "discount and fees" |
| Software fees | The monthly plan and paid add-ons, such as online ordering, loyalty or extra handhelds | A separate invoice, or a line on the same statement |
| Other fees | Hardware rental or lease payments and anything else charged each month | A separate invoice or lease statement |
| Bank and network fees | Optional. Only if the statement lists interchange and card-network fees (often called assessments or dues) as their own totals | "Interchange", "assessments", "card brand fees" |

Leave a box empty if the statement does not show it. The tool leaves out any month that lacks card sales or processing fees, and says so.

### If no statement shows the fees

Some providers take their fees out of each deposit and never send a statement that adds them up. You can still get the number:

1. Add up the card sales for the three months, and take off refunds and chargebacks.
2. Add up what reached the bank from the provider for the same days.
3. The difference is what the provider kept. Put it in **Processing fees**.

If the provider also takes its software fee out of deposits, the difference includes it. Take the software fee off and enter it in its own box. Deposits arrive a day or two after the sale, so match them by batch date where you can.

### On Chowbus

I have not seen a Chowbus statement, so I cannot tell you which screen holds each number. Chowbus says its [Chowbus Go](https://www.chowbus.com/blog/restaurant-merchant-app-chowbus-go) app shows sales reports and daily settlement summaries, and that reports export to Excel. If you cannot find monthly fee totals, ask Chowbus support for the processing statements for the last three months.

Chowbus has also published [its own guide to reading a processing statement](https://www.chowbus.com/blog/reading-restaurant-payment-processing-statement). I could not open that page, so read it yourselves.

## What to look for while you have the statement open

- A rate higher than the one the owner was quoted.
- A notice of a rate change. It is often one line in the statement's message area.
- Fees that have nothing to do with sales: a monthly minimum, a card-security (PCI) fee, a "non-compliance" fee, a statement fee, a batch fee or a yearly fee.
- Money held back from deposits as a reserve.
- A surcharge or "cash discount" programme that passes card fees to guests. Write it in the notes. Colorado caps a surcharge at 2% or the actual cost, and bans it on debit cards.

## Reading the result

- **Card processing, as a share of card sales** is processing fees divided by card sales. Full-service restaurants at list prices land between about 2.5% and 3.5%.
- **With software and other monthly fees** is everything the owner pays the provider, as a share of card sales.
- **Where the processing fees go** splits the fees between banks and card networks, and the provider. Unless the statement lists bank and network fees, this uses an estimate of 1.90% of card sales, and both lines are marked as estimates. A restaurant whose guests pay with many business and rewards cards can run higher. The first statement that lists these fees will tell you how good the estimate is.
- **At our planned price** uses the offer in [`plan.md`](../../plan.md): bank and network fees at cost, plus 0.30% and 10¢ a payment, and $150 a month for software. You can change every figure under **Our price and assumptions**.

The grey box under the form, **For us only**, is not printed. It says whether this owner would save money at your price, which is what Gate 1 asks, and what the restaurant would bring in before the payment partner takes its share.

## At an owner's table

1. Ask for the last three statements and the contract. Use [`../02-chowbus-contract.md`](../02-chowbus-contract.md) for the contract lines.
2. Type the numbers in together, so the owner sees where each one comes from.
3. If the visit is only a check and not a pitch, untick **Show the comparison** under **Our price and assumptions**.
4. Press **Print the one-page check**. Print it, or choose "Save as PDF", and leave it with the owner.
5. Press **Save to a file** and keep the file in the `private/` folder.

## Keep real numbers out of the public repository

This repository is public. A restaurant's sales and fees are the owner's private business.

Save real checks in a folder named `private/` at the top of the repository. Git ignores that folder, so nothing in it is uploaded. Ask each owner before you keep a copy of their statement.

## What the tool assumes

- Yearly figures multiply the months you entered up to twelve. A busy or slow season shifts them.
- The comparison leaves out hardware, because you plan to sell it at cost.
- If a statement gives no count of card payments, the tool uses the average card payment you enter. The 10¢ per payment in your price depends on that count, so a real one is better.
- The example numbers are made up. They are not Chowbus's prices.

## Check the arithmetic

```
node --test phase-0/01-statement-check/calc.test.js
```

The tests need Node.js 18 or later and nothing else. They include the benchmark restaurant from the plan, which must show a saving of about $3,200 a year on processing against Toast's list rate.

`page.check.js` opens the page in a real browser and checks that it agrees with the arithmetic and prints on one page. Only someone changing `index.html` needs it. It needs Playwright.

| File | What it is |
| --- | --- |
| [`index.html`](index.html) | The tool |
| [`calc.js`](calc.js) | The arithmetic, shared by the tool and the tests |
| [`calc.test.js`](calc.test.js) | Tests for the arithmetic |
| [`example.json`](example.json) | The made-up example, in the format **Save to a file** writes |
| [`page.check.js`](page.check.js) | A browser check of the page |
