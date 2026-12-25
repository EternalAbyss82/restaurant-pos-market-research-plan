# Step 9: build one throwaway prototype

In two weekends, take a test payment on a Stripe reader and print a ticket on your kitchen printer. That tests the riskiest hardware and shows how fast you really build.

This folder is a working start on both halves, so your weekends go to the hardware. Everything in it is throwaway. None of it goes into the product.

| File | What it does |
| --- | --- |
| `print_ticket.py` | Sends a kitchen ticket to a receipt printer on your network |
| `take_test_payment.py` | Takes a test payment on a Stripe reader, simulated or real |
| `hot-kitchen-ticket.json` | A second sample ticket, which also shows the file format |
| `sample-ticket.png` | The picture that image mode sends to the printer |
| `test_print_ticket.py`, `test_take_test_payment.py` | Tests for both scripts |

**Nothing here has touched Stripe or a real printer.** I tested both scripts against stand-ins on the machine I work on. The first real run is yours, and it may need a small fix. The last section says exactly what was checked.

## What you need

| Thing | Cost | Note |
| --- | --- | --- |
| A laptop with Python 3.8 or later | none | Check with `python3 --version` |
| The Pillow package | none | Only for image mode: `python3 -m pip install pillow` |
| Your kitchen printer, on the same network as the laptop | none | You need its address. See weekend 1. |
| A Stripe account | none | Test mode is enough for the simulated reader |
| A Stripe Reader S700 | $299 | For the second half of weekend 2. Stripe's price in December 2026. |

### Which reader

Buy the S700 or the S710, not the $59 M2. `take_test_payment.py` drives the reader from your own code over the internet, which Stripe calls the server-driven integration. That works with Stripe's countertop readers. The M2 is a Bluetooth reader that needs Stripe's phone software instead.

The reader is not wasted money. The plan runs your own restaurant's pilot on an ordinary Stripe account, so the same reader can take the takeout counter live in slice 3.

Test payments are not card sales, so the prototype does not touch your Chowbus contract. Real payments on your own reader might. Step 2 asks whether every card sale must go through Chowbus: answer that before slice 3, not before this weekend.

Two things I have not checked: what Stripe asks of a new account before it sells a reader, and how long delivery takes. Order early in January if you want it for the second weekend.

## Weekend 1: the printer

This is the bigger unknown. Many kitchen printers cannot print Japanese or Chinese characters, and you do not yet know what yours can do.

### Before you touch it

- Do this while the restaurant is closed.
- Change no setting on the printer. Chowbus needs it exactly as it is. The script only sends a print job, as any device on the network can.
- Put the laptop on the same network as the printer. If Chowbus installed its own router, join that one.

### Find the printer's address

On most receipt printers, hold the feed button while you switch the printer on. It prints a page of its settings, with an address such as `192.168.1.87`.

Chowbus's help centre names the Rongta RP820 for front-desk and kitchen receipts, and its app has a printer settings screen. I read both in search results and could not open the pages, so go by what is on your own counter.

If the settings page shows no address, the printer is probably connected by USB or Bluetooth, and this script cannot reach it. Write that down. It means your own system needs its own printers.

### Print

Run these from this folder. Put your printer's address in place of the example.

```
python3 print_ticket.py --dry-run ticket.bin
python3 print_ticket.py --host 192.168.1.87
python3 print_ticket.py --host 192.168.1.87 --kitchen ja --mode image
python3 print_ticket.py --host 192.168.1.87 --kitchen ja --encoding shift_jis
python3 print_ticket.py --host 192.168.1.87 --kitchen ja --encoding gb18030
python3 print_ticket.py --host 192.168.1.87 --kitchen zh --encoding gb18030
python3 print_ticket.py --host 192.168.1.87 --ticket hot-kitchen-ticket.json
```

1. The first line prints nothing. It builds the ticket and writes it to a file, which shows that Python works.
2. The second prints the sample ticket in English, using the printer's own letters. This is **text mode**.
3. The third adds Japanese names and prints the whole ticket as a picture. This is **image mode**. It works in any language on any printer that can print pictures. Use `--kitchen zh` for Chinese names.
4. The next three try the kitchen's language in text mode. That works only if the printer has the characters built in. A printer with a Chinese font usually holds the Japanese kana too, which is why Japanese is tried both ways.
5. The last prints the second sample ticket. Try it on the hot kitchen's printer if you have two.

If the script warns that some characters will print as question marks, the encoding you chose has no code for them. The Chinese samples use simplified characters, so `big5` cannot send them all. If your kitchen writes traditional characters, put your own names in a ticket file and try `--encoding big5`. For Korean, try `--encoding euc_kr`.

Use `--width 58` for narrow paper and `--no-cut` if the cutter misbehaves. To see the picture without printing it:

```
python3 print_ticket.py --kitchen ja --mode image --preview ticket.png
```

![The sample ticket as image mode prints it](sample-ticket.png)

The second-language names in the samples are mine. Replace them with what your kitchen really writes: copy `hot-kitchen-ticket.json`, change it and pass it with `--ticket`.

### Time it

Count the seconds from pressing Enter to the cut, for text mode and for image mode. The text ticket is about 500 bytes and the picture about 48,000, so the picture takes longer. A ticket that takes five seconds is a problem on a Friday night.

### Write down what happened

Copy this table into your notes and fill one row for each printer.

| | Printer 1 | Printer 2 |
| --- | --- | --- |
| Make and model | | |
| Where it is (sushi bar, hot kitchen, front desk) | | |
| Paper width (80 mm or 58 mm) | | |
| Connected by (network, USB, Bluetooth) | | |
| English in text mode | | |
| Kitchen language in text mode, and which `--encoding` worked | | |
| Kitchen language in image mode | | |
| Seconds for a text ticket | | |
| Seconds for a picture ticket | | |
| Does the cutter cut | | |
| Can the cooks read it from where they stand | | |

### What the answers mean

| Result | What it means |
| --- | --- |
| Text mode prints the kitchen's language | The simple case. Tickets are small and fast. Keep the `--encoding` that worked. |
| Only image mode prints it | Normal. Many systems print every ticket as a picture. Speed is the thing to watch. |
| Text prints as rows of odd symbols | The printer speaks a different command language. Some printers use their maker's own. |
| Nothing prints, or the script cannot connect | Wrong address, a different network, or a printer that is not on the network at all |

The last two mean that your system brings its own printers. The plan already puts choosing and testing printers in slice 2, so you lose nothing but you know it early.

## Weekend 2: the payment

### Set up

1. Open a Stripe account. Test mode works before you give Stripe your business details. Stripe also calls its test area a sandbox.
2. In the dashboard, find the API keys page under Developers. Copy the secret key that starts with `sk_test_`.
3. Put the key in your terminal's memory, not in a file:

```
export STRIPE_SECRET_KEY=sk_test_...            # Mac or Linux
$env:STRIPE_SECRET_KEY = "sk_test_..."          # Windows PowerShell
```

**Never save the key in this folder.** This repository is public. If a key ever lands in a file you commit, replace it in the Stripe dashboard at once. The script refuses any key that is not a test key.

### Take a payment on the simulated reader

```
python3 take_test_payment.py --line1 "123 Your Street" --postal-code 80202
```

The first run makes a test location at that address and a simulated reader. Then it takes a $45.00 test payment. A good run prints lines like these:

```
Made the test location tml_...
Made the simulated reader tmr_... (simulated_stripe_s700).
Made the payment pi_... for $45.00.
The simulated reader is taking a test card.
PAID: $45.00, visa ending 4242, in 2.1 seconds. Payment pi_...
```

Later runs need no address. Open the Stripe dashboard in test mode and find the payment there.

Now make one fail:

```
python3 take_test_payment.py --card 4000000000000002
```

That number is Stripe's test card for a refused payment, as I remember it. Stripe's page [Test Stripe Terminal](https://docs.stripe.com/terminal/references/testing) has the full list. I could not open that page from here, so check the number there.

### Take a payment on the real reader

1. Switch the reader on and join it to your Wi-Fi.
2. In the reader's settings, ask for a pairing code. It shows three words.
3. Register the reader and take a payment in one step:

```
python3 take_test_payment.py --register word-word-word
```

4. When the reader asks, present Stripe's physical test card. Do not use a real card in test mode. Stripe's testing page says how to get the test card and which amounts are approved or refused.
5. The script prints the reader's id, which starts with `tmr_`. Use it from then on:

```
python3 take_test_payment.py --reader tmr_...
```

Write down the seconds in the `PAID` line for five payments in a row. That is how long a guest waits at the counter.

## Then build four small things yourselves

The two scripts are the start. The plan's question is how fast you build, so these four are yours to write. Each one is a small version of something the plan cares about.

| Build | What to make | What it stands for in the plan |
| --- | --- | --- |
| 1. Pay, then print | One command that takes the payment and prints the ticket only if it was paid | The path every order takes |
| 2. Two tickets from one order | One order with five items, each marked sushi bar or hot kitchen. Print one ticket for each station. | Slice 2 |
| 3. A tip | Add a tip to a payment. On the simulated reader, Stripe's test call takes a tip amount. Then decide with your father: tip on the reader, or on the paper receipt? | "Settle the tip flow before building checkout" |
| 4. Pull the plug | Turn the Wi-Fi off in the middle of a payment, and again in the middle of a print. Write down what your code sees each time. | "Keep the restaurant running without the internet" |

Both scripts can be used from your own code. `import print_ticket` and `import take_test_payment` work from a file in this folder.

## Log the hours

Add a line to `hours-log.csv`, at the top of the repository, each time you work on this:

```
2027-01-09,A,3.5,prototype: found the printer and printed in text mode
```

Then see the pace you are really keeping:

```
python3 scripts/schedule.py --log hours-log.csv --pledged 20
```

Hours logged before April are shown apart. They test your pledge of weekly hours, and they do not count towards the product's milestones.

The plan gives this step two weekends. If the two scripts and the four builds take you far longer, the plan's hour counts are probably low for you by about the same ratio. To see what that does to the dates, cut the weekly hours by that ratio. Twice as long looks like this:

```
python3 scripts/schedule.py --hours 10
```

This is a rough yardstick from one small job. Reset the plan's hour counts properly after the first two months of real building.

## What this starter leaves out

- **Working without the internet.** This script drives the reader through Stripe's servers, so it stops when the internet does. Stripe's own pages say its offline mode needs Stripe's software on the tablet, and that the way used here does not support it. The product will be built the other way. This starter tests the reader and your account, not the design.
- **Everything a real checkout needs.** No tips, refunds, receipts or retries, and no record of what was paid.
- **Safe handling of failures.** If the script stops halfway, it does not know whether the card was charged. A real system must.
- **Your menu.** The tickets are samples.

## What was checked, and what was not

**Checked on the machine I work on:**

- 63 tests pass. Run them with the command below.
- I sent the sample tickets from the command line to a stand-in printer on the same machine, in text mode and image mode. What arrived decodes back to the same picture, dot for dot.
- I ran `take_test_payment.py` from start to finish against a pretend Stripe that I wrote for the tests, over real web requests. It covers a first run, a later run, a refused card, a real reader that waits for a card, and a reader that nobody uses.

**Not checked:**

- **No call went to Stripe.** The machine I work on cannot reach Stripe and has no key. The pretend Stripe behaves the way I expect Stripe to behave, which is not proof.
- **No real printer was used.** The commands are the common ones that receipt printers share, but printers differ.
- I took the names of Stripe's calls and fields from Stripe's published API description, version `2026-09-30.endive`. That version names the list of allowed payment types `allowed_payment_method_types`. Older accounts call it `payment_method_types`. The script tries the new name and falls back to the old one.
- The simulated reader's registration codes, and how the "present a card" test call behaves, come from search results about Stripe's pages. I could not open Stripe's testing page.
- If Stripe refuses a step, the script prints Stripe's own message. That message is the place to start.

**Sources:** [Stripe's API description](https://github.com/stripe/openapi), [Test Stripe Terminal](https://docs.stripe.com/terminal/references/testing) (not opened), [Stripe's offline mode](https://docs.stripe.com/terminal/features/operate-offline/overview), [Stripe Terminal prices](https://stripe.com/terminal), [tips on the receipt](https://docs.stripe.com/terminal/features/collecting-tips/on-receipt).

## Check the code

From the top of the repository:

```
python3 -m unittest discover -s phase-0/09-prototype -p "test_*.py"
```

The picture tests are skipped on a machine without Pillow or without a font that has Chinese and Japanese characters. Image mode looks for such a font in the usual places on Mac, Windows and Linux. Pass your own with `--font`.
