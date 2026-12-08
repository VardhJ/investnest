# SM-REIT Distribution Index — pre-sell kit

Status: sample built, not yet sold.
Prepared: 9 Dec 2026.
Related: [Phase 1 data sources](./phase1-data-sources.md) · [India compliance map](./compliance-india.md) · [Preqin/iCapital playbook](./preqin-icapital-india-playbook.md)

---

## 1. The decision this kit exists to settle

We are not building a pipeline until someone pays for the output. The kit is the cheapest
possible test of that: a hand-verified sample, a price, and a 30-day pilot.

| Outcome after 15 conversations | Action |
|---|---|
| 3 or more paid pilots | Build the SM-REIT adapter on the Phase 1 schema already in place |
| 1–2 pilots | Keep the index free, sell custom research, revisit in a quarter |
| 0 pilots | The dataset is not the problem. Stop, and either move to SARFAESI outcomes (institutional) or keep the site as a credibility asset |

The gate is money, not enthusiasm. "Interesting, send it to me" is a no.

---

## 2. The pitch, in one paragraph

> India has three listed SM-REIT schemes and seven registered SM REITs. Every offer document
> publishes a projected distribution yield; almost nobody tracks what was actually paid, or how
> much of each payout was interest versus debt repayment. We do. One page per scheme, per quarter,
> every figure linked to the filing it came from. That is the input a wealth manager needs before
> putting a client into a ₹10.5 lakh unit.

---

## 3. What the sample already proves

All figures below were read from primary filings. Full detail in
[`data/sm-reit-index.json`](../data/sm-reit-index.json).

**Platina missed its own projection by 24 basis points in its first full year.**
Projected 9.0% for FY26 in the offer document; realised 8.76%. DPU ₹91,938.01 against the
₹94,500 that 9.0% implies. The shortfall was concentrated in H1, when quarterly annualised yields
ran at 8.72% and 8.32%.

**Between 27% and 49% of a recent payout was interest income.**
- Titania Q2 FY27: ₹24,046.03 = ₹11,696.78 interest + ₹12,349.25 debt repayment (49% / 51%)
- Celestia Q2 FY27: ₹22,242.88 = ₹6,102.49 interest + ₹16,140.39 debt repayment (27% / 73%)

A "9% yield" is therefore not a 9% income yield. The rest is cash that reduces scheme-level debt or
returns capital. This is the single most useful thing we can tell a distributor, and no one
publishes it per unit.

**Liquidity is far thinner than the yield implies.**
Titania traded 56 units worth ₹60.97 mn in H1 FY27 — ₹2.26 mn of average daily value across 523
unitholders. Platina traded 383 units worth ₹385.34 mn in FY26.

**The universe is one manager.**
Seven SM REITs are registered; three are listed; all three are Property Share. The index currently
measures one manager against itself.

---

## 4. What we must not claim

Saying these things out loud is what keeps the product on the right side of the SEBI line.

- Not "best scheme", "top pick", "recommended", "should buy". No ranking.
- Not a forecast of future distributions.
- Not personalised to a client's portfolio or tax position.
- Not "9% return". The yield is a distribution, part of which is capital.
- Not a claim that the 24 bps gap generalises. n = 1 scheme, 1 year.

The honest framing: *we publish declared distributions and the gap to projection; the adviser draws
the conclusion.*

---

## 5. Product spec

Delivered quarterly within 10 working days of the last scheme's filing.

| Field | Basis |
|---|---|
| Scheme, manager, SEBI reg no, scrip, ISIN | Regulator register + BSE notice |
| Quarter-end DPU | Board-outcome filing |
| Interest per unit | Board-outcome filing |
| Debt repayment per unit | Board-outcome filing |
| NDCF (₹ mn) | Financial results |
| Distribution yield on issue price | Annualised DPU ÷ issue price |
| Projected yield, each FY | Offer document / Key Information |
| Projected-minus-realised gap | Arithmetic, shown |
| NAV per unit, occupancy | Half-yearly report |
| Source URL + disclosure date per cell | Filing |

Format: CSV (one row per scheme-quarter) plus a 2-page PDF commentary. Both carry the methodology
version and the as-of date.

Not in v1: market-price total return, tax-adjusted yield, cross-manager comparison (impossible
until a second manager lists).

---

## 6. Price and pilot terms

- **Pilot:** ₹25,000 for 30 days. Two quarters of history for all listed schemes, one update call.
- **Annual, single seat:** ₹1,20,000. Quarterly refresh, email support.
- **Annual, desk (up to 5 seats):** ₹2,50,000. Includes a custom cut (e.g. one city, one asset type).
- **Custom research:** ₹75,000 per project. Scoped in writing before work starts.

Refund the pilot if the delivered file does not match this spec. That is a cheap way to remove the
buyer's risk without discounting.

Invoicing requires a registered entity and GST registration — confirm both before the first
invoice is issued.

---

## 7. Who to call

The buyer is whoever has to justify an SM-REIT allocation to someone else. In order of fit:

1. **IFA / MFD firms with an HNI book** — they already recommend REITs and are asked "is this yield
   real?" by clients. Target firms with 50+ active HNI relationships.
2. **Wealth-management and family-office research desks** — they produce internal notes and need a
   citable source with a link.
3. **Fractional-real-estate platforms** — they compete with SM REITs and need comparison material.
4. **Independent research outfits and newsletter writers** — small budgets, high credibility, good
   for case studies and referrals.

Build the list by hand. Everyone on it should already publish or send something about REITs or
commercial real estate; a cold list of generic advisers will not convert.

Do not cold-email SEBI-registered research analysts or investment advisers offering a "ranking".
Offer a data file, and let them decide what to do with it.

---

## 8. The call

Fifteen minutes, four questions. Do not demo first.

1. "When a client asks whether an SM-REIT's 9% yield is real, what do you tell them today?"
2. "Where do you get the distribution history — the scheme's own PDFs, or somewhere else?"
3. "Do you know what share of the last payout was interest versus debt repayment?"
4. "If I sent you a quarterly file with that per scheme, sourced to the filing, what would you do
   with it?"

Then show one scheme card — Titania, because the 49/51 split is the most striking — and ask for
the pilot:

> "It's ₹25,000 for 30 days. Two quarters, all schemes, CSV plus the PDF. If it's not what I
> described, I refund it. Can we start this week?"

A yes is a payment link, not a follow-up meeting.

---

## 9. Objections and honest answers

**"I can read the filings myself."**
You can, and you don't. Twelve filings a year across three schemes, in different formats, and the
interest/debt split only appears in the board-outcome annexure. This is the same reason people pay
for a terminal instead of reading exchange websites.

**"There are only three schemes. Why pay?"**
Fair, and it is the strongest objection. The value today is depth per scheme, not breadth. If a
second manager lists, breadth arrives. If you need breadth now, this is not the product for you.

**"Isn't this just free data repackaged?"**
The filings are free. The structured, comparable, source-linked series is not, and neither is the
projected-versus-realised gap. We show the link for every cell so you can check us.

**"Are you SEBI-registered?"**
No. We publish factual data and education, not advice or recommendations. If you need a
recommendation for a client, you or a registered adviser must make it.

**"Why is the gap only 24 bps? That's noise."**
It is small, and we say so. The interesting number is not the gap, it is the income split: half the
payout is not income. Judge the product on that.

---

## 10. Before the first invoice

- [ ] Registered entity and GST number
- [ ] `hello@investnest.in` and `privacy@investnest.in` live, with a named grievance officer
- [ ] Terms of Service and the data-licence clause reviewed by a lawyer
- [ ] One-page PDF built from the same JSON, so the PDF and the web page cannot diverge
- [ ] Methodology version stamped on every export
- [ ] Written confirmation that the buyer will not present the file as a recommendation

---

## 11. What would make me kill this

- A second manager lists and a broker starts publishing the same table for free.
- Buyers consistently ask for breadth (all asset classes) rather than depth (SM-REIT distributions).
- The income split stops being disclosed in board-outcome filings.
- Fewer than 3 pilots from 15 qualified conversations.

Any one of those is a signal to stop, not to push harder.
