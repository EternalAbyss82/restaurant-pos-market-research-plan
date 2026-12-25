# Step 7: request quotes

Ask Stripe, Finix, Tilled and one local processor for platform pricing. Ask one white-label vendor for wholesale terms, so that the fallback has a price.

Send these in the first week of January. Sales teams can take weeks to answer, and Gate 1 needs a written quote.

## What the public prices already say

Your planned price to owners is the banks' and card networks' fees at cost, plus 0.30% and 10¢ a payment. On the plan's benchmark restaurant, that markup is 0.52% of card sales. Gate 1 asks that 0.30% be left for you.

**So the payment company can take about 0.22% of card sales, all fees included.** None of the three public price lists fits inside that:

```
$ python3 scripts/payment_margin.py

One restaurant: $800,000 of card sales a year, $45.00 average payment, 17,778 payments.
Owners pay bank and network fees at cost (1.90%) plus 0.30% and 10¢ a payment: $19,378 a year, 2.42% of card sales.
Left after banks and card networks: $4,178 a year, 0.52%.
Gate 1 needs 0.30% or more left for us.

Partner                    We keep, one   Margin     At 3     At 8    At 25  Reaches the gate
---------------------------------------------------------------------------------------------
Stripe, public prices           -$5,178   -0.65%   -0.65%   -0.65%   -0.65%  never
Finix, public prices            -$1,101   -0.14%   -0.14%   -0.14%   -0.14%  never
Tilled, public 70% share         $2,924    0.37%    0.12%    0.27%    0.34%  from 12 restaurants
Target: cost + 0.10% + 5¢        $2,489    0.31%    0.31%    0.31%    0.31%  from the first restaurant
```

- **Stripe** charges a platform more than your owners would pay you. It is still the right choice for the pilot, where your own restaurant pays Stripe's ordinary rate directly and you take no margin.
- **Finix** charges 0.30% and 15¢ on top of cost. Your markup is 0.30% and 10¢, so every payment loses 5¢. To keep 0.30% on Finix's public price you would have to charge owners more than Toast's list rate.
- **Tilled** leaves 0.37% for each restaurant, but its $500 monthly fee takes most of that while you are small. The gate is reached from 12 restaurants.

These are estimates from the prices each company published in December 2026. A quote replaces them.

## What to ask for

Any one of these clears the gate with eight restaurants, on the benchmark figures:

| Ask | Margin with eight restaurants |
| --- | --- |
| Cost plus 0.10% and 5¢ a payment | 0.31% |
| Cost plus 0.20%, with no fee per payment | 0.32% |
| A 70% share with the monthly fee cut to $250 | 0.32% |
| An 80% share with a $500 monthly fee | 0.32% |

Cost plus 0.15% and 5¢ falls short, at 0.26%.

The cents matter as much as the percentage. On a $45 payment, 5¢ is 0.11% of the sale.

I count a quote as passing only if it reaches 0.30% with eight restaurants. Gate 4 tests the margin at eight, so a quote that works only for one restaurant on paper does not help you.

You have little to bargain with at three restaurants, and the plan says to expect public prices at first. Some companies will not quote at all. That is still an answer for the scorecard.

## Before you send anything

1. **Use real numbers.** Replace the figures in the messages with your own from step 1: yearly card sales and the average card payment.
2. **Write from the company.** Use a company email address if you have one by then. See [step 8](08-working-terms.md).
3. **Send through each company's "contact sales" form**, or to a named person if your father's contacts include one.

## The message to payment companies

Change the words in [square brackets]. Add the paragraph for each company from the list below.

> **Subject:** Platform pricing for a new restaurant point-of-sale system in Colorado
>
> Hello,
>
> We are building a point-of-sale system for independent full-service restaurants around Denver, starting with sushi and Japanese restaurants. We will take in-person card payments on certified terminals through a payment partner, and we would like your pricing for a software platform.
>
> Where we are:
>
> - We have not launched. We plan a pilot in a restaurant we operate ourselves in [2027].
> - Our first three restaurants process about $[2.4 million] a year in card sales between them, with an average payment of about $[45].
> - We plan to serve eight restaurants by [2031], and about 25 after that.
> - Almost every payment is in person, by chip or tap, with a tip.
>
> Could you tell us:
>
> 1. Your price for a platform of this size, either as a markup over interchange and network fees or as a revenue share. Please list every fee: per payment, per restaurant per month, platform fees, payouts, disputes, onboarding and any minimums.
> 2. How that price changes at 3, 8 and 25 restaurants.
> 3. Who carries the loss from chargebacks or fraud if a restaurant closes.
> 4. Which card terminals you support for in-person payments, what they cost, and whether they keep taking payments when the internet is down.
> 5. Whether a server can add a tip after the card is run, as sit-down restaurants expect.
> 6. The contract length, any exclusivity, and what happens to our restaurants' accounts if we later change partner.
> 7. Whether each restaurant's statement can show interchange and our markup as separate lines.
> 8. Whether you support a card surcharge that follows Colorado's rules: capped at 2% and never on debit cards.
>
> A written quote would help us most. We are deciding in [March 2027].
>
> Thank you,
> [Name], [Company name]
> [Phone and email]

### Add for Stripe

> We plan to run the pilot on a standard Stripe account with Terminal. Is interchange-plus pricing available at our volume, now or at a threshold? What would the Connect fees be for a platform that charges restaurants cost plus a fixed markup?

Public prices: [Terminal](https://stripe.com/terminal) and [Connect](https://stripe.com/connect/pricing).

### Add for Finix

> Your published platform price is interchange plus 0.30% and 15¢ a transaction. On a $45 average payment the 15¢ alone is a third of a percent. What price per transaction could you offer a restaurant platform at our size, and at 25 restaurants?

Public prices: [Finix for platforms](https://finix.com/pricing/platforms).

### Add for Tilled

> Your published price is a 70% revenue share with a $500 monthly platform fee. Is the share worked out on what the restaurant pays above interchange and network fees, or after other costs? Is the monthly fee lower while a platform is small?

Public prices: [Tilled](https://www.tilled.com/pricing). The research could not confirm how Tilled works out the share, so get that answer in writing.

### For one local processor

A local processor will usually offer something different: you send it restaurants, it signs them, and it pays you a share of what it earns. Ask these instead of questions 1 and 2.

> Do you have a programme for software companies whose customers process through you? What share of the processing margin would we receive, and on what buy rate? Which terminals and gateway would our software connect to? Would each restaurant sign your merchant agreement, and does it carry a term, an exit fee or an equipment lease? We promise our restaurants month-to-month terms with no exit fee.

**Who to ask.** I found no Denver processor that publishes a programme for software companies. Start with people instead:

- your own bank's merchant-services desk, and the two owners' banks;
- any merchant-services agent your father or the two owners already trust.

These came up in searches and I have not checked any of them: the software-partner programmes at [Fiserv](https://www.fiserv.com/en/who-we-serve/integrated-payments-isv/partner-support.html) and [Global Payments](https://globalpayments.com/partners/independent-software-vendors), and [Corepay](https://corepay.net/in/colorado/denver-payment-processing/) in Denver.

A local processor's standard contract may carry the very terms your offer promises to avoid. Read its merchant agreement before its rate.

## The message to a white-label vendor

A white-label vendor lets you sell its system under your own name. It is the plan's fallback if your own build stalls, so ask now what it would cost. The plan names [OrderPin](https://www.orderpin.co/white-label/). No vendor publishes wholesale terms.

> **Subject:** Wholesale terms for a white-label restaurant system in Colorado
>
> Hello,
>
> We serve independent sushi and Japanese restaurants around Denver, and we are comparing building our own point-of-sale system with licensing one. We would start with three restaurants, one of them all-you-can-eat, and grow to about eight.
>
> Could you tell us:
>
> 1. Your fee for each location, and any setup fee or minimum.
> 2. Who holds the payment contract with each restaurant, and whether we could choose the payment company.
> 3. Whether our restaurants could leave with us if we later moved to another system.
> 4. Whether menus, sales history and customer records can be exported, and in what format.
> 5. Who answers a restaurant's support call: you or us.
> 6. Whether the system handles all-you-can-eat ordering with limits per round and a table timer, and kitchen tickets in a second language.
>
> Thank you,
> [Name], [Company name]

The first four are the plan's four questions. I added the last two because your first three restaurants need them.

## Compare the answers

1. Copy [`07-payment-quotes.csv`](07-payment-quotes.csv) to `private/quotes.csv`. A quote may be confidential, so keep the filled copy out of the public repository.
2. Add one row for each written quote. The columns are explained at the top of [`scripts/payment_margin.py`](../scripts/payment_margin.py).
3. Run it with your own yearly card sales and average payment. The figures below are the made-up example's:

```
python3 scripts/payment_margin.py --quotes private/quotes.csv --volume 766000 --ticket 43.37
```

4. Read the "At 8" column. A quote passes at 0.30% or more.

Then compare what the price does not show. The plan says to read the liability clause before the rate.

| | Quote 1 | Quote 2 | Quote 3 |
| --- | --- | --- | --- |
| Company | | | |
| Margin with eight restaurants | | | |
| Who carries losses if a restaurant closes | | | |
| Contract length and exclusivity | | | |
| Terminals, their cost, and payments while offline | | | |
| Tips added after the card is run | | | |
| Can restaurants move with you to another partner | | | |
| Statements that show your markup separately | | | |
| Surcharge that follows Colorado's rules | | | |
| Time from signing to the first live payment | | | |

## If no quote reaches 0.30%

- **Go back with the letters.** Two signed letters of intent and ten statement checks are a stronger case than a cold request in January.
- **Test a higher markup.** Raise it in the statement check and in the calculator together, with `--owner-plus 0.40 0.10` for example. The gate still passes if both owners save money and the margin reaches 0.30%.
- **Otherwise the plan says to walk away from the build**, and to refer or resell instead.
