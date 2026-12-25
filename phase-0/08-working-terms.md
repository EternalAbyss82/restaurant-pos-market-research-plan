# Step 8: agree the working terms and form the company

Write down the hours each of you will give, who owns what and who decides. Form the company, and have a lawyer review the letter of intent.

Gate 1 asks that each of you commits weekly hours in writing. This page gives you the page to sign, then the steps and fees for forming a Colorado company.

Nothing here is legal or tax advice. It is a draft and a checklist to take to a lawyer and an accountant.

## Part 1: the working terms

Fill this in together, sign it, and give it to the lawyer as the starting point for the company's operating agreement. Copy it into `private/` first.

### Hours

| | Building hours a week | From |
| --- | --- | --- |
| [Founder 1] | | |
| [Founder 2] | | |
| **Total** | | |

- Building hours are design, code, testing and hardware. Talking to owners and support are counted apart.
- Each of us logs hours every week in [`hours-log.csv`](../hours-log.csv).
- If three months pass at under half the total above, we stop building and refer or resell instead. This is the plan's stop rule.

The plan's dates assume 20 hours a week in total, starting in April 2027. To see the dates for your own total:

```
python3 scripts/schedule.py --hours 20
python3 scripts/schedule.py --log hours-log.csv --pledged 20
```

The first line gives the plan's dates. The second re-dates everything from the hours you have really logged, and checks the stop rule. At 40 hours a week in total, the whole restaurant runs on the system 8 months after the start instead of 16.

The repository is public, so use initials in the hours log, not names.

### Who does what

| Job | Who |
| --- | --- |
| Builds the software | |
| Tests it on the restaurant floor | |
| Talks to owners and runs statement checks | |
| Answers the phone on a Friday night once it is live | |
| Keeps the books and files the taxes | |
| Deals with the payment company and the lawyer | |

### Who owns what

- The company is owned [ ]% by [Founder 1] and [ ]% by [Founder 2].
- Each of us brings: [time, money, the restaurant as the pilot site, introductions to owners].
- Everything made for the company belongs to the company: the code, the designs, the name, the web address and the customer agreements. Each of us signs that over in writing.
- If one of us stops working on it, this happens to their share: [ ]. Ask the lawyer about shares that are earned over time.

### Money

- Up to Gate 1 we will spend no more than $[2,000]. [Who] pays for it.
- Any spending over $[250] needs both of us to agree.
- Owners' deposits sit in the company's bank account and are not spent.
- Nobody is paid a salary before [Gate 4]. Until then, what comes in is [kept in the company / shared as follows].

### Who decides

- Each of us decides the day-to-day in our own jobs above.
- Both of us must agree to: a price change, a contract with a payment company or a white-label vendor, taking on a restaurant, bringing in another person, and the decision at each gate.
- If we cannot agree, [name] decides, or we ask [an adviser we both trust].
- The restaurant's owner can stop the pilot on any shift, for any reason. The restaurant comes first.

### The restaurant and the company

- The restaurant is the company's first customer. It pays the same price as any other, which keeps the books honest.
- If the pilot costs the restaurant a meal or a table, [who] covers it.

### Our other jobs

- Each of us has read our employment agreement for any claim on work done outside the job. [Yes / not applicable]
- We build on our own equipment and in our own time.
- Until Gate 4 passes, nobody quits a job.

### Accounts and access

- The code repository, the web address, the payment account and the app-store accounts are opened in the company's name.
- Both of us can deploy the software and fix it.
- Passwords are kept in one shared password manager that belongs to the company.

### If one of us wants to stop

- We give each other [60] days' notice.
- The company keeps the code and the customers.
- We agree now that the family matters more than the company.

Signed: ______________________   ______________________   Date: __________

We will read these terms again at each gate.

## Part 2: form the company

### What kind of company

A limited liability company (LLC) is the usual form for two people starting a side business, and the steps below are for one. Ask the lawyer and the accountant whether it suits you before you file.

### The steps, in order

| # | Step | Cost | Notes |
| --- | --- | --- | --- |
| 1 | Choose a name and check that it is free | Free | Search the Secretary of State's business records. Reserving a name costs $25 for 120 days and is optional. |
| 2 | File Articles of Organization with the Colorado Secretary of State | $50 | Online only. You need a registered agent with a street address in Colorado. One of you can be the agent. The company cannot name itself. |
| 3 | Sign an operating agreement | Lawyer's time | Colorado does not ask you to file it. The working terms above are its core. |
| 4 | Get an employer identification number (EIN) from the IRS | Free | Online, issued in minutes. Form the company first. |
| 5 | Open a business bank account | Varies | Bring the filed Articles and the EIN. You need the account before you take a deposit. |
| 6 | Have a lawyer review the operating agreement and the [letter of intent](letter-of-intent.md) | See "Free help" | Before anyone signs the letter. |
| 7 | Register for sales tax | $8 plus a $50 deposit | Needed before the first taxable sale, not at formation. See below. |

**A date to know.** The IRS notice in the search results says its online EIN tool is closed from the afternoon of December 29, 2026 until the morning of January 4, 2027. Apply from January 4.

**No ownership report.** Companies formed in the United States no longer file a beneficial ownership report with FinCEN. The exemption was made permanent in August 2026.

### Every year

- **Periodic report** to the Secretary of State: $25, filed online. It can be filed from two months before the month the company was formed until the end of the second month after. A late report costs $50 more. A company formed in January 2027 would first file between about November 2027 and March 2028.
- **Trade name**, only if you trade under a name that is not the company's own: $20.

### Sales tax on your own product

Software subscriptions are taxed where you plan to sell.

- Denver taxes software as a service today. The city's own rate is 5.15%.
- Colorado taxes it from January 1, 2027, under a law signed in June 2026. A narrow exception covers software sold under a negotiated licence agreement, and the state's rules were still being written at the end of November 2026.

So your $150 a month will carry sales tax, and so will the hardware you sell. Ask an accountant how to charge and file it before you send a first invoice.

The state sales tax licence costs $16 for two years. It is $8 if you apply in the first half of 2027. There is also a $50 deposit, which is returned once you have paid in $50 of state sales tax. Licences run to December 31 of odd years. Apply through MyBizColorado.

### If the company is based in Denver

- Register with the city's eBiz Tax Center.
- Denver charges an occupational privilege tax of $4 a month for each owner who works in the business, even with no employees. For two owners that is about $96 a year.
- I found two answers on a Denver licence fee. Current city pages say Denver no longer charges one. Older city documents say $50 per location every two years. Ask Denver Treasury.

Other cities have their own rules. Check yours if the company is based outside Denver.

### What it adds up to

| Item | Cost |
| --- | --- |
| Articles of Organization | $50 |
| Name reservation, optional | $25 |
| State sales tax licence and deposit, when you need it | $58, of which $50 comes back |
| Denver occupational privilege tax, two owners, a year | About $96 |
| First periodic report | $25 |
| Lawyer's review | Free at a clinic, otherwise ask for a fixed fee |

That leaves most of the plan's $2,000 for the prototype hardware and the lawyer.

### Free help

- **Denver Metro Small Business Development Center.** Free, confidential advising and low-cost workshops. Its advisers cannot give legal advice.
- **Entrepreneurial Law Clinic, University of Colorado Boulder.** No fee for its services. You pay any filing fees. It handles company formation, operating agreements and intellectual property.
- **Community Economic Development Clinic, University of Denver.** Free legal work for small businesses, with limited places.

Clinics take few clients and follow the university calendar, so write to them in the first week of January.

The plan points to Colorado's TechSource programme. Its page describes free advising aimed at science and technology companies seeking grant funding, so the Denver Metro centre is probably the better first call for you.

## How far to trust this page

Every fee and rule above comes from search-result extracts of the official pages, gathered on December 24, 2026. I could not open the pages themselves, and a search extract can lag the live page. Confirm each figure on the page when you file.

Three things stayed unconfirmed: the Secretary of State's live fee schedule, the current wording of the Colorado statute on operating agreements, and the Denver licence fee.

One loose end: this lookup tied the state's tax on software to bill HB26-1223, and the plan cites the same bill for a restaurant tax break. I could not open the bill to see whether it covers both.

| Topic | Official page |
| --- | --- |
| Filing fees | [Colorado Secretary of State, business fees](https://www.sos.state.co.us/pubs/info_center/fees/business.html) |
| Periodic reports | [Secretary of State, questions on reports](https://www.sos.state.co.us/pubs/business/FAQs/reports.html) |
| Registered agents | [Secretary of State, questions on registered agents](https://www.sos.state.co.us/pubs/business/FAQs/regAgent.html) |
| EIN | [IRS, get an employer identification number](https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number) |
| Ownership reports | [FinCEN, beneficial ownership information](https://www.fincen.gov/boi) |
| State sales tax licence | [Colorado Department of Revenue, standard retail licence](https://tax.colorado.gov/standard-retail-license) and [MyBizColorado](https://mybiz.colorado.gov/intro) |
| State tax on software | [Department of Revenue, changes to the taxability of computer software](https://tax.colorado.gov/changes-taxability-computer-software) |
| Denver taxes | [Denver Treasury, business tax information](https://www.denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Department-of-Finance/Our-Divisions/Treasury/Business-Tax-Information) |
| Advising | [Denver Metro SBDC](https://sbdc.colorado.gov/denvermetro) |
| Law clinics | [University of Colorado Boulder](https://www.colorado.edu/law/academics/clinics/entrepreneurial-law-clinic) and [University of Denver](https://www.law.du.edu/academics/practical-experience/clinical-programs/community-economic-development) |
