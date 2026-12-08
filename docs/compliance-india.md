# India Compliance Review — InvestNest & the Phase 1 Data Plan

**Date:** 9 December 2026
**Scope:** the live site, the Phase 1 data-source plan, and the proposed pivot to a
paid data index.

> This is an operating review, not legal advice. Before you take money or publish
> a ranked/recommended product, have an Indian securities lawyer and a CA review
> the specific structure. The value here is the map and the checklist, not a
> substitute for sign-off.

---

## 1. What InvestNest is, legally

Today InvestNest is a **publisher of public information and educational content**
plus a **lead-capture form**. It does not:

- execute orders, hold client funds, or custody securities;
- manage a fund or pool money;
- give personalised investment advice;
- operate a bond or P2P platform.

That perimeter is what keeps you out of most licensing regimes. Every proposed
revenue line must stay inside it.

| Proposed activity | Stays outside licensing if… | Crosses the line if… |
|---|---|---|
| Data subscriptions / reports | Facts, methodology, no buy/sell calls | You rank "best to buy" or set targets |
| Lead-gen / referrals | You disclose the fee, no advice, no fund handling | You recommend a specific product to a specific person |
| Calculators / screeners | User-driven, neutral inputs | You prescribe an allocation |
| Auction listings | Public notices, attributed | You broker the sale or take custody of EMD |

---

## 2. Regulator map

### 2.1 SEBI

| Regime | When it bites | Your exposure | Mitigation |
|---|---|---|---|
| **Research Analyst Regulations, 2014** | Publishing research/recommendations on securities (REITs, InvITs, bonds are securities) | **Medium.** A factual index is not automatically research, but "top picks", target prices, model portfolios and buy/sell calls are. | Publish data, not recommendations. No rankings framed as advice. If you later want calls, register as an RA or partner with one. |
| **Investment Adviser Regulations, 2013** | Personalised advice for consideration | **Low now.** Rises if you sell "what should I buy" to individuals. | Keep it generic and self-serve. Never tailor to a named person's portfolio. |
| **OBPP Regulations, 2022** | Operating an online bond platform | **Low.** You are not a platform and do not handle funds. | Referral/content only. Disclose commissions. Never hold money or settle trades. |
| **AIF Regulations, 2012** | Public solicitation of AIFs | **Low today** — there is no AIF content in the repo. | Keep it that way, or gate AIF pages behind accreditation/login. AIFs cannot be publicly advertised. |
| **SM-REIT Regulations, 2024** | Publishing scheme data | **Low** for factual distribution data; **medium** if you rank schemes as investable. | Data + source links. No "invest in X" language. |
| **REIT / InvIT Regulations** | Publishing trust data | **Low.** | Attribute to the filing; no bulk mirroring. |

### 2.2 RBI

| Regime | When it bites | Your exposure | Mitigation |
|---|---|---|---|
| **NBFC-P2P Master Directions, 2025** | Operating a P2P platform, pooling, guarantees | **Low.** You list platforms and explain rules. | No fund handling, no pooling, no return guarantees, no "invest now" funnel that could look like facilitation. |
| **Deposit / collective investment schemes** | Accepting money for pooling | **None if you never touch funds.** | Keep all payments for your own subscriptions only. |

### 2.3 Data protection — DPDP Act, 2023 + DPDP Rules, 2025

This is your **largest live exposure**, because you already collect emails and
republish notices that contain personal data.

| Obligation | Status in repo | Fix |
|---|---|---|
| Notice + free, specific, informed, unambiguous consent | Missing | Consent checkbox + link to Privacy Policy before storing an email |
| Purpose limitation | Partial | Store only email/city/asset preference; no secondary use |
| Data minimisation | **Failing** | Borrower/owner/officer names in `properties.description` must be redacted |
| Retention & erasure | Missing | Define retention (e.g. 24 months) and a deletion path |
| Grievance officer | Missing | Named officer + email + 30-day response |
| Security safeguards | Partial | RLS is on; service key must stay server-only; rate-limit lead capture |
| Breach notification | Missing | Document a 72-hour internal runbook |
| Cross-border transfer | Present | GA + PostHog (US host) + Supabase; disclose in the policy |
| Children's data | N/A | State 18+ in Terms |

### 2.4 Other Indian law

| Law | Relevance | Action |
|---|---|---|
| **IT Act, 2000 + SPDI Rules, 2011** | Reasonable security, privacy policy, breach handling | Publish policy; keep security practices documented |
| **Copyright Act, 1957** | Facts are not protected; photos, prospectus text and descriptions are | **Do not republish bank/property photos.** Link to source or use licensed images. Do not copy listing descriptions verbatim. |
| **Consumer Protection (E-Commerce) Rules, 2020** | Paid subscriptions | Entity name, grievance officer, refund policy once you charge |
| **ASCI + SEBI finfluencer rules** | Promotions, affiliate links | Disclose paid/affiliate relationships; no guaranteed-return claims |
| **GST** | Selling data/reports above ₹20 lakh/yr | Register, invoice with SAC, file returns |
| **Contract / ToS** | Scraping and redistribution | Honour robots.txt and platform terms; no auth bypass |

---

## 3. Findings in the current repo

| # | Finding | Severity | Status |
|---|---|---|---|
| 1 | `/privacy`, `/terms`, `/disclaimer` are linked in the footer but **do not exist** (404) | High | **Fixed** — pages added |
| 2 | Lead form promises alerts but the API stores **no email** (the `alerts` table has no email column) | High | **Fixed** — `lead_subscribers` + consent |
| 3 | No consent record for marketing emails | High | **Fixed** — `consent_at`, `consent_version` |
| 4 | Borrower names written into `properties.description` | High (DPDP) | **Fixed** — scraper redaction + backfill SQL |
| 5 | Authorised-officer names/contacts written into descriptions | High (DPDP) | **Fixed** — removed from scraper |
| 6 | Property photos republished/hotlinked from bank portals | Medium (copyright) | **Open** — policy decision needed |
| 7 | No site-wide "not advice" page | Medium | **Fixed** — `/disclaimer` |
| 8 | No affiliate/referral disclosure | Medium (when monetised) | **Open** — add before any commission deal |
| 9 | Grievance officer not named | Medium | **Open** — needs a real person + email |
| 10 | No retention/deletion schedule | Medium | **Open** — define in policy + cron |
| 11 | Analytics (GA, PostHog US) without cookie notice | Medium | **Open** — add notice or consent banner |
| 12 | AIF content absent (good — avoids private-placement advertising risk) | — | Keep it that way |
| 13 | "SEBI registered" wording on `/reits` refers to the trusts, not InvestNest | Low | Clarify in copy |
| 14 | No GST/entity details | Low until paid | Add when charging |

---

## 4. Phase 1 data sourcing — is it legal?

Short answer: **yes, if you keep the rules below.** Public filings and public
pages are lawful inputs; the risks are contractual (ToS), copyright (photos/text),
and personal data (DPDP).

### 4.1 Source rules

1. **Public filing / public page only.** No logins, paywalls, or auth bypass.
2. **Robots + ToS checked per source**, recorded in `data_sources.legal_status`.
   `review` = disabled; `blocked` = never automated (BAANKNET stays blocked until
   PSB Alliance consent is on file).
3. **Derived facts, not mirrors.** Publish DPU, mix, yield, ranking — with a deep
   link. Never redistribute a raw exchange feed or a full filing archive.
4. **Attribution** on every page that shows the data.
5. **Rate limits** (1–2 s/host), backoff, stop on 403/429.
6. **No personal data.** Redact borrower, owner and officer names from notices.
7. **Photos:** link, don't republish, unless licensed. This is the biggest
   unresolved copyright item.
8. **Contracts for B2B.** A data subscription needs a licence that prohibits
   redistribution, disclaims advice, and limits liability.

### 4.2 The SM-REIT index specifically

- SEBI mandates quarterly distributions and half-yearly valuations. Those are
  **disclosed facts**, safe to standardise and republish with attribution.
- "Projected 8–12% vs actually distributed" is factual **if** you show the
  projection source (offer document) and the actual (distribution filing).
- **Do not** add "best scheme", "buy", "expected return" language without an RA
  licence or a registered partner. A neutral index sold as a data feed to IFAs is
  the clean structure.
- Sell to the IFA/wealth firm as a **data vendor**, not to retail as advice.

### 4.3 SARFAESI outcomes

- Listings are public notices; outcomes are often published as sale
  confirmations. Facts are fine.
- **Do not** include borrower names or personal identifiers.
- If you later sell recovery analytics to ARCs/NBFCs, that is a B2B data product —
  lower regulatory risk than retail advice, but requires clean provenance.

---

## 5. The advice boundary — practical wording

**Safe:** "Embassy REIT declared a ₹X distribution for Q2 FY27: interest A%,
dividend B%, RoC C%. Source: filing link."
**Safe:** "Realised DPU vs the offer-document projection, by scheme, per quarter."
**Unsafe:** "Best REIT to buy now." "Target price." "Allocate 20% here."
**Unsafe:** "Guaranteed 12%." "Risk-free."

If you want the unsafe version, you need SEBI RA registration (or a registered
partner) before publishing it.

---

## 6. Pre-launch checklist

**Must be true before you charge anyone:**

- [x] Privacy Policy, Terms, Disclaimer pages live and linked
- [x] Consent checkbox + stored consent timestamp/version
- [x] Borrower/officer names redacted from published notices
- [ ] Named grievance officer + `privacy@investnest.in` alias created
- [ ] Retention schedule (e.g. leads 24 months, logs 90 days) + deletion job
- [ ] Cookie/analytics notice (GA + PostHog)
- [ ] Photo policy: link-only or licensed
- [ ] Affiliate/referral disclosure block
- [ ] Vendor DPAs: Supabase, PostHog, Google, Resend
- [ ] Service-role key confirmed server-only (never `NEXT_PUBLIC_`)
- [ ] Rate limiting on `/api/lead-alerts`
- [ ] Entity + GST details once paid
- [ ] Lawyer review of the data-subscription contract
- [ ] CA review of GST/income treatment

---

## 7. What changed in the repo with this review

| File | Change |
|---|---|
| `src/app/privacy/page.tsx` | New Privacy Policy (DPDP-aligned baseline) |
| `src/app/terms/page.tsx` | New Terms of Service |
| `src/app/disclaimer/page.tsx` | New regulatory disclaimer |
| `src/components/LegalPage.tsx` | Shared legal-page layout |
| `src/app/api/lead-alerts/route.ts` | Requires consent; stores email + consent record; no PII echo |
| `src/components/QuickAlertBox.tsx` | Consent checkbox + privacy link on both forms |
| `scraper/scraper.py` | Removes borrower / authorised-officer names; keeps only tenure |
| `supabase_compliance.sql` | `lead_subscribers` table + RLS |
| `supabase_dpdp_redaction.sql` | One-off backfill to strip names from existing rows |

---

## 8. Open decisions that need you

1. **Entity:** proprietorship vs private limited (affects liability, GST, contracts).
2. **Grievance officer:** a real name and email are legally required; I can wire
   the page but only you can appoint the person.
3. **Photos:** link-only (safest) vs licensed imagery vs permission requests.
4. **Advice ambition:** stay a data vendor, or eventually pursue RA registration.
5. **Retention:** how long to keep leads and scrape logs.
