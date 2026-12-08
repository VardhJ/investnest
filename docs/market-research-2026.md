# InvestNest: Product Audit, India Alt-Investment Market Research & Regulatory Assessment

**Date:** 9 December 2026
**Scope:** `investnest` codebase (`/Users/sid/bugbounty/investwise`), live site `investnest.in`, India alternative-investment market, competitor landscape, 2025–26 regulatory changes, and strategic recommendations.

---

## 0. Executive summary

InvestNest is a **content-led, SEO-driven discovery and comparison layer** for Indian alternative investments: REITs/SM-REITs/InvITs, bonds (OBPP), SARFAESI bank-auction property, P2P lending, fractional real estate, invoice discounting and more. The build quality is strong for a solo/small-team project (Next.js 16, React 19, Supabase, programmatic SEO, post-tax calculators, deal scoring). Its real asset is **positioning**: it is one of very few sites that treats "alternatives" as a *portfolio decision* rather than a *product shelf*.

Three things stand out:

1. **The market is large and structurally under-penetrated.** SEBI-registered alternatives AUM was ~USD 152 bn in Dec 2025 and is forecast at ~USD 276 bn by 2030; the broader Indian alts pool (incl. offshore, family offices, unlisted) is ~USD 400 bn and projected at >USD 2 tn by 2034. Alternatives are only ~4–5% of GDP vs 10–28% in mature markets.
2. **2025–26 regulation is the single biggest tailwind.** REIT/InvIT dividend tax certainty (TOLA 2026), SM-REIT listing, AIF accreditation overhaul, SIF (₹10 lakh), OBPP expansion, P2P compression, and a finfluencer crackdown all push the market toward **regulated, transparent, retail-adjacent products** — exactly the space a comparison layer can own.
3. **InvestNest has a real gap to exploit, but also real correctness and compliance risk.** Several tax claims are now factually wrong post-Budget 2026 (SGB secondary-market exemption, REIT dividend tax split), the REIT count is stale (4 vs 5 listed), and the deepest moat — distressed property intelligence — sits on legally fragile data sourcing.

**Bottom line:** the winning play is not "another product shelf." It is to become the **neutral, post-tax, verified data + decision layer** for Indian alts — and to monetize the *high-intent* asset (SARFAESI/distressed property leads and B2B data) while staying clearly outside SEBI's advice perimeter.

---

## 1. Project audit — InvestNest

### 1.1 What it is

| Dimension | Finding |
|---|---|
| Brand / folder | Brand `investnest`, folder `investwise`, package `investnest` |
| Stack | Next.js 16.4.6 (App Router), React 19, TypeScript, Tailwind, Supabase (Postgres + RLS), PostHog |
| Live | `https://www.investnest.in` |
| Repo | GitHub `VardhJ/investnest`, branch `main`, last commit **2026-12-02** ("SEO: curate sitemap, noindex thin/stale listings, fix 404s and duplicate canonicals") |
| Deployment model | Static/ISR content + Supabase-backed properties/watchlist/alerts |
| Scale of content | 18 product entries, 9 trusts (4 REIT, 2 SM-REIT, 3 InvIT), P2P directory (28), programmatic city/bank hub pages, ~20 learn articles |

### 1.2 Architecture & structure

- **Three-hub hierarchy** introduced Nov 2026: Alternative Investments, Product Catalog (with category filters), Learn.
- **Programmatic SEO**: city hubs and bank hubs (`src/data/hubs.ts`), property detail pages with `isPropertyIndexable()` gating, sitemap curation, canonical/dedupe handling, noindex for thin/stale listings.
- **Data layer**: strongly typed data modules (`products.ts`, `reits-invits.ts`, `p2p-platforms.ts`, `hubs.ts`) — good separation of content from UI.
- **Scoring engine**: `src/lib/dealScoring.ts` computes circle-rate discount / market-value deal scores for auction properties.
- **Interactive tools**: post-tax NDCF yield screener, home post-tax comparison table, P2P watchdog scorecard, calculators.
- **Backend**: `supabase_schema.sql` defines properties, users, watchlist, alerts with RLS — sensible for a lead-gen/watchlist product.
- **Scraper**: `scraper/scraper.py` supports IBAPI/Baanknet-style auction ingestion; **BAANKNET disabled by default** (env flag) after a Nov 2026 ToS finding — a responsible call.

### 1.3 Strengths

1. **Category creation.** "Alt investments" is under-served by neutral comparison content. Most competitors sell a shelf; InvestNest frames decisions (post-tax yield, risk, liquidity).
2. **Post-tax orientation.** The REIT/InvIT NDCF tax split and post-tax yield screener is genuinely differentiated vs. price-only screeners.
3. **Distressed-property wedge.** SARFAESI auctions are a high-intent, high-friction, information-poor market. A deal-score + circle-rate layer is a credible moat.
4. **Programmatic SEO discipline.** Expiring past auctions, noindexing thin pages, curating sitemap — better hygiene than most programmatic sites.
5. **Clean, fast stack.** Next.js App Router + ISR + typed data is a good base for scale.

### 1.4 Weaknesses / risks

1. **Correctness drift.** Tax and count claims are not systematically re-verified after regulatory changes (see §1.5). In a trust-driven category this is existential.
2. **Data legality.** Auction/property data sourced from bank portals and Baanknet/IBAPI sits on thin ToS ice; DPDP Rules 2025 add consent/notice obligations.
3. **Advice boundary.** The line between "comparison/education" and "investment advice" (SEBI RA/RIA) is not documented anywhere in the repo.
4. **Thin moat vs. well-funded distribution.** OBPP incumbents (Wint, Stable, Jiraaf, Grip) and brokers (Zerodha, Groww, Angel One) are moving fast with capital and licences.
5. **Monetization is implicit.** No clear revenue path in code/docs (affiliate? leads? B2B data? SaaS?). That's the biggest strategic gap.
6. **Content inconsistency.** Homepage says "17 asset classes" but the catalog has 18; trust dataset is stale.

### 1.5 Verified factual issues (fixed 9 Dec 2026)

These were checked against the data files and 2026 law, then corrected in the codebase on 9 Dec 2026. Kept here as an audit trail. Additional stale copy found and fixed at the same time: REIT/InvIT LTCG no longer carries a ₹1.25 lakh exemption threshold; the learn-hub REIT article claimed "3 REITs" with 2019-era 15%/10% tax rates; the SGB calculator assumed blanket maturity exemption; and gold/real-estate LTCG copy still used 20%-with-indexation.

| # | Location | Issue | Correct position (Dec 2026) | Severity |
|---|---|---|---|---|
| 1 | `src/data/products.ts` SGB `taxImplications` | Says maturity redemption is "100% exempt ... **even if bought on the secondary exchange**" | **False from 1 Apr 2026.** Exemption only for an *individual who subscribed at original issue and held to 8-yr maturity*. Secondary purchases, premature RBI redemption, and exchange sales are taxable (LTCG 12.5% / slab STCG). | **High** — material mis-selling risk |
| 2 | `src/data/products.ts` SGB `pros` | "Zero capital gains tax if held until RBI maturity redemption" | Only true for original subscribers. Secondary buyers pay 12.5% LTCG. | **High** |
| 3 | `src/data/products.ts` SGB `description`/`expectedReturns` | "tax-free compounding" framing implies blanket exemption | Interest (2.5%) is always slab-taxed; only maturity gain is exempt, and only for original subscribers. | Medium |
| 4 | `src/data/products.ts` REIT `taxImplications` | "Dividend component is tax-free **if** SPV opted old regime (or taxed at slab if 22% regime)" | **Outdated from 1 Apr 2026.** TOLA 2026 removed the SPV-regime condition: SPV dividend is exempt in unit-holder hands regardless of regime. CBDT Notification 157/2026 (30 Nov 2026) also removes 10% TDS on such dividends. | **High** |
| 5 | `src/data/products.ts` InvIT `taxImplications` | Same stale "dividend taxed if new regime" language | Same correction as #4. | **High** |
| 6 | `src/data/products.ts` REIT `pros` | "4 institutional-grade listed REITs" | **5 listed REITs** — Knowledge Realty Trust listed Aug 2025 (Blackstone/Sattva, ~46 msf). | Medium |
| 7 | `src/data/reits-invits.ts` | `'Property Share的投资 Trust - PropShare Platina'` | Chinese characters leaked into brand name. Should be "Property Share Investment Trust — PropShare Platina". | **High** (visible quality signal) |
| 8 | `src/app/page.tsx` | "17 asset classes" | Catalog has **18** product IDs. Pick one number and enforce it from data length. | Low |
| 9 | Homepage / properties | "4,200+ SARFAESI properties" static claim | Must be tied to *live, non-expired* count (site already expires past auctions). A static "4,200+" can drift into false advertising. | Medium |
| 10 | `src/app/p2p/*` | "28 platforms" | **Correct** — RBI list as of 30 Sep 2026 = 28 NBFC-P2P. Keep the "as of" date visible and auto-refresh. | OK (keep fresh) |

> Applied: added `src/data/siteStats.ts` for shared counts, derived the asset-class count from `investmentProducts.length`, added Knowledge Realty Trust (KRT) to the REIT dataset with FY27 data, and centralized the property-count label. Still recommended: move tax rules into a single `taxRules.ts` keyed by fiscal year, render "as of" dates next to every tax claim, and add a CI check that product/REIT/P2P counts match the data arrays.

---

## 2. Market research — India alt investments, 2026

### 2.1 Macro sizing

| Metric | Value | Source / date |
|---|---|---|
| India alternatives AUM (SEBI-registered) | ~USD 152 bn | CareEdge, Dec 2025 |
| Projected SEBI-registered alts AUM | ~USD 276 bn by 2030 | CareEdge, Mar 2026 |
| Total Indian alts pool (incl. offshore, family offices) | ~USD 400 bn | EY–Julius Baer, Aug 2026 |
| Projected total alts market | >USD 2 tn by 2034 | EY–Julius Baer, Aug 2026 |
| Alts as % of GDP | ~4–5% (vs 10% APAC, 17% Europe, 28% N. America) | Prime Database / Investec, Sep 2026 |
| AIF commitments | ₹16.94 lakh cr (Mar 2026) → ₹18.68 lakh cr (Sep 2026) | SEBI |
| Registered AIFs | 1,829 (Mar 2026) | SEBI |
| AIF investments made | ₹6.8 lakh cr (FY26) | ICRA Analytics, Sep 2026 |
| REIT + InvIT AUM | ~₹10 lakh cr (REIT ~₹3 tn, InvIT ~₹7 tn) | Prime Database / Investec, Sep 2026 |
| HNI population | 7.97 lakh (2022) → 16.57 lakh (2027F), ~15.8% CAGR | CareEdge |
| UHNI population | 12,069 (2022) → 19,119 (2027F) | CareEdge |

**Interpretation:** the "alts" story is no longer a niche. It is a **structural shift of household savings** from term deposits into market-linked and yield products. But the *retail-accessible* slice is still tiny, and that is where the opportunity sits.

### 2.2 Segment map (retail-adjacent)

| Segment | Size / scale (2026) | Min ticket | Regulator / wrapper | Liquidity | Key 2026 change |
|---|---|---|---|---|---|
| Listed REITs | 5 listed; ~₹3 lakh cr AUM | 1 unit (~₹100–400) | SEBI REIT Regs | Daily (exchange) | Dividend exempt regardless of SPV regime |
| SM-REITs | 7 registered, 3 listed schemes (all PropShare) | ~₹10 lakh | SEBI SM-REIT (2024) | Thin / bulletin | Migration path; more schemes expected |
| InvITs | 3 listed (IndiGrid, PGInvIT, IRB) + private | 1 unit | SEBI InvIT Regs | Daily (listed) | Same dividend fix |
| Corporate bonds / OBPP | ~60 OBPPs; ₹62 lakh cr corp bonds; retail ₹1,500–2,000 cr/mo | ₹1,000–10,000 | SEBI OBPP | Exchange RFQ | Product basket widened (GIFT City, 54EC, debt PMS) |
| G-Sec / T-Bills / SDL | ~₹240 lakh cr total bond market | ₹100 (RBI Retail Direct) | RBI | Exchange/NDS-OM | Retail Direct scale-up |
| SIF (Specialised Investment Funds) | ₹42,665 cr AUM, 18 AMCs (Oct 2026) | ₹10 lakh | SEBI SIF | Daily (MF-like) | 20x growth in a year |
| AIFs | 1,829 funds; ₹18.68 lakh cr commitments | ₹1 cr (₹10 lakh w/ accreditation) | SEBI AIF | Illiquid (5–10 yr) | Accreditation overhaul, AI-only/LVF, Angel Fund revamp |
| P2P lending | 28 platforms; compressed post-2024 | ₹500–10,000 | RBI NBFC-P2P | None (loan maturity) | Directions 2025 (effective 28 Nov 2025), NOF ₹2 cr |
| Fractional real estate (non-SM-REIT) | ~USD 500 mn AUM | ₹10k–₹25 lakh | SEBI/state trust structures | Platform bulletin | Formalization pressure from SM-REIT |
| SARFAESI / distressed property | 5,875+ live Baanknet auctions; 88k+ listed | ₹5 lakh–₹5 cr+ | SARFAESI Act / DRT / IBC | Auction (cash) | IBC Amendment 2025 (group + cross-border) |
| Invoice discounting / SDI | Growing; post-2025 SDI rules | ₹1 lakh+ | SEBI/RBI | Low | SEBI 2025 securitisation rules raised SDI minimums |
| Art / collectibles | Small, informal | ₹50k+ | None | Very low | No formalization yet |

### 2.3 Demand drivers

1. **Yield hunger.** Muted equity returns and falling FD rates push investors toward 8–14% fixed-income and yield assets.
2. **Financialisation of savings.** MF AUM up 2.7x since FY14; alternatives up ~36x — but from a tiny base.
3. **HNI growth.** ~16% CAGR HNI population through 2027; family offices moving into private markets.
4. **Regulatory retailization.** SM-REIT, SIF, OBPP, lower bond lot sizes, Retail Direct — all explicitly widen access.
5. **Trust deficit in traditional advice.** Finfluencer crackdown + SEBI scrutiny is pushing investors toward *verifiable* sources.

---

## 3. Regulatory timeline 2025–2026 (what changed, why it matters)

### 3.1 REIT / InvIT / SM-REIT

- **SM-REIT framework (Mar 2024)** + amendments (Apr 23, Sep 3, Dec 11 2025): creates a listed, SEBI-regulated fractional-real-estate wrapper with ~₹10 lakh minimum. 7 registered; 3 listed schemes (all PropShare). Migration path from private fractional platforms.
- **TOLA 2026 (assent 17 Aug 2026, effective 1 Apr 2026):** removes the SPV-regime condition on REIT/InvIT dividend exemption. Dividend is exempt in unit-holder hands regardless of whether the SPV opted for the 22% (s.200) regime. Offsets by raising SPV surcharge 10% → 25% (effective ~28.6% vs ~25.2%).
- **CBDT Notification 157/2026 (30 Nov 2026):** no TDS on REIT/InvIT dividends from s.200 SPVs (fixes the withholding mismatch).
- **Implication:** REIT/InvIT distributions are now *tax-certain* for retail. This is a marketing gift for any comparison site — if it gets the numbers right.

### 3.2 AIFs

- **AIF amendments (2025):** AI-only funds, loan-value funds (LVF), Angel Fund revamp (Sep 2025), accreditation overhaul (Oct 2026). Accreditation is the gate to the ₹10 lakh (vs ₹1 cr) ticket.
- **Accredited investors:** only 3,820 (Jul 2026) — a tiny number. The "accredited" channel is nascent.
- **Implication:** the ₹1 cr wall keeps most retail out of AIFs. The **missing middle (₹5–25 lakh)** has almost nothing regulated beyond bonds, SIF and SM-REIT.

### 3.3 P2P lending

- **RBI NBFC-P2P Directions, 2025 (28 Nov 2025):** replaces all prior rules. Minimum NOF ₹2 crore, stricter intermediary-only role, no pooling, no "guaranteed returns," tighter disclosure.
- **Enforcement:** ~₹5 cr fines across platforms (Aug 2024–Mar 2025); show-cause to 6 platforms (Oct 2024).
- **Implication:** the "10–12% guaranteed" P2P marketing era is over. 28 platforms remain; the category is compressed but cleaner. Comparison content must now emphasize **credit risk + NPA disclosure**, not headline yield.

### 3.4 Bonds / OBPP

- **Bond Central (Feb 2025)** and OBPP framework expansion (Aug 2026: GIFT City IFSCA products, 54EC bonds, debt PMS distribution).
- **Scale:** RFQ trades 2.76 lakh (FY25) → 17.84 lakh (FY26), ~6.5x; OBPP transaction value ~₹31,583 cr (FY26); retail ₹1,500–2,000 cr/mo.
- **~60 OBPPs** registered; 44 NSE-named / 40 enabled; brokers (Zerodha, Groww, Angel One, Upstox, Motilal Oswal) entering.
- **Implication:** bonds are becoming the "mutual funds of debt." Comparison + education is a real wedge, but distribution is crowding fast.

### 3.5 Tax changes (Budget 2026)

- **SGB:** maturity exemption narrowed to **original subscribers held to 8-yr maturity** (s.70(1)(x) ITA 2025). Secondary purchases and premature redemption now taxable (12.5% LTCG / slab STCG). *This directly invalidates InvestNest's current SGB copy.*
- **STT hikes** on futures/options; **buyback proceeds** taxed as capital gains.
- **REIT/InvIT:** see §3.1.

### 3.6 Other

- **IBC Amendment Act 2025:** group insolvency + cross-border framework — relevant to distressed-asset recovery timelines and pricing.
- **SARFAESI:** Supreme Court (Sep 2025) clarified redemption extinguishes on auction-notice publication; borrower rights tightened. Affects due-diligence framing for auction buyers.
- **DPDP Rules 2025:** notice/consent/breach obligations phase in (Rule 4 at 1 year; most others at 18 months). A site collecting leads/watchlists must implement consent, purpose limitation, and grievance handling.
- **Finfluencer rules (Aug 2024 → May 2026):** registration display from 1 May 2026; platforms and influencers face liability for unregistered advice. InvestNest must stay clearly on the "education/comparison" side.
- **SEBI RA/RIA:** Master Circular (Feb 2026); fee and registration obligations. Any personalized recommendation crosses the line.

---

## 4. Competitive landscape

### 4.1 Direct / adjacent competitors

**Bonds & fixed income (distribution-led):**
- **Wint Wealth** — largest retail bond platform, ~₹900 cr/mo (~50% of OBPP volume), ₹250 cr Series B (Jan 2026), FY25 revenue ₹44.5 cr. SEBI ₹1 lakh penalty (Nov 2025) for OTC routing.
- **Stable Money** — ~₹600 cr/mo bond sales; ₹173 cr raise (Jun 2025); FD-first.
- **Jiraaf** — ~₹100 cr/mo; ₹44 cr extended Series B (Mar 2026); FY25 revenue ₹20 cr; parent named in SEBI interim order over sibling altGraaf (not Jiraaf itself).
- **Grip Invest** — ~₹200 cr/mo; SDI-first (LeaseX/LoanX/InvoiceX); some defaults/recoveries.
- **IndiaBonds, GoldenPi (acquired by Oxyzo, May 2026), Bondbazaar, Altifi (Northern Arc), Bondscanner** — specialist shelves.
- **Brokers:** Zerodha, Groww, Angel One, Upstox, Motilal Oswal, ICICI Sec, Axis Sec — distribution at scale.

**Fractional real estate:**
- **PropShare** (SM-REIT listed), **hBits**, **Strata**, **PropFTX**, **LandBitt**, **Alt DRX**, **RealX**. Split between SEBI SM-REIT (₹10 lakh+) and private trust/SPV models.

**Alts platforms / alternatives marketplaces:**
- **Grip, Tyke, Klub, Tap Invest, altGraaf, Infinyte Club, Leocadia** — startup/lease/invoice/venture-debt yield products.

**Distressed property / auctions:**
- **Baanknet (PSB Alliance)**, **IBAPI**, **MSTC**, **eauctionsindia**, **BankNet**, **Auction Tiger**, **Foreclosure India** — fragmented, portal-per-bank, weak UX/data.

**Data / research:**
- **Tickertape, Screener, Trendlyne** (listed securities), **Prime Database, VCCEdge, Tracxn, Venture Intelligence** (private markets), **Preqin/iCapital** (global alts data).

### 4.2 Competitive positioning map

```
                 Neutral / data-led
                        ▲
        InvestNest ●    │    ● Prime Database / Preqin
                        │
   Content/education ◄──┼──► Transaction/distribution
                        │
        Tickertape ●    │    ● Wint / Stable / Jiraaf / Grip
                        │    ● Zerodha / Groww
                        ▼
                 Product-led / transactional
```

**White space:** the *neutral, post-tax, verified, retail-alt* quadrant is largely empty. Incumbents are either transactional (and therefore conflicted) or institutional (and therefore inaccessible).

### 4.3 Global comparables (for the model)

- **iCapital / Moonfare / Fundrise / Yieldstreet / Cadre / Alt / Republic / Caplight** — the "alts access + data + secondary" playbook.
- **Lessons:** (a) data/verification is the moat; (b) secondary liquidity is the killer feature; (c) compliance is a product, not a cost.

---

## 5. Market gaps (the core opportunity)

1. **No neutral post-tax, post-fee "real yield" layer.** Every platform shows headline yield. Almost none shows *what you actually keep* after tax, fees, TDS and liquidity drag. InvestNest can own "real return" as a brand.
2. **Distressed real estate intelligence is fragmented and offline.** Baanknet/IBAPI/MSTC/bank portals have no unified deal score, title/encumbrance diligence, or financing guidance. This is the highest-intent, highest-value wedge.
3. **The ₹5–25 lakh "missing middle."** AIFs need ₹1 cr; SIF/SM-REIT need ₹10 lakh; P2P is compressed. There is almost nothing *regulated and suitable* for the mass-affluent between bonds and AIFs.
4. **Liquidity / secondary gap.** No secondary market for SM-REIT units, fractional RE, P2P loans, or AIF units. Exit is the #1 objection — a secondary/indicative-pricing layer is a moat.
5. **Tax complexity gap.** REIT 2026 changes, SGB 2026, 54EC, debt-fund taxation — no calculator handles the full stack across products. Huge SEO + trust value.
6. **Trust / verification gap.** Post-finfluencer-crackdown, investors can't easily verify registration, past defaults, or NPA disclosures. A "verify this platform" primitive is valuable.
7. **Data infrastructure gap.** No Indian Preqin/iCapital equivalent for *retail-accessible* alts. Issuer/rating/default data is scattered across SEBI, RBI, exchanges, CRISIL.
8. **Distribution gap.** OBPPs compete on shelf; nobody owns "compare → understand → execute" across debt + REIT + property.
9. **Language / Bharat gap.** All platforms are English, metro, HNI-focused. Vernacular + smaller-ticket content is untouched.
10. **Advice gap (compliant).** No one offers *suitability* guidance for alts without crossing into SEBI RA/RIA. A "guided, non-advisory" model (risk profiling + product fit, no specific buy call) is open.

---

## 6. Strategic recommendations for InvestNest

### 6.1 Positioning

> **"The neutral, post-tax, verified decision layer for Indian alternative investments — and the best place to find and evaluate distressed property."**

Three pillars:
1. **Compare** — real post-tax yield, risk, liquidity across alts.
2. **Verify** — registration, defaults, NPA, title/encumbrance.
3. **Decide** — calculators, deal scores, portfolio fit (non-advisory).

### 6.2 Monetization ladder

| Stage | Revenue | Notes |
|---|---|---|
| 1. Affiliate / distribution | OBPP, SM-REIT, bond platform referrals | Low friction; disclose conflicts |
| 2. Lead-gen (high value) | SARFAESI/property buyer leads to banks, ARCs, brokers, legal/diligence providers | Highest near-term revenue per lead |
| 3. B2B data / API | Auction data, deal scores, default/NPA trackers to ARCs, NBFCs, wealth managers, media | Defensible; recurring |
| 4. SaaS / prosumer | Portfolio tracker, tax reports, alerts, document vault | Sticky; low CAC |
| 5. Sponsored/education | Branded research, webinars (compliant) | Must not compromise neutrality |

### 6.3 Product roadmap (next 2 quarters)

1. **Fix the tax engine** (§1.5) — single source of truth, "as of" dates, CI checks.
2. **"Real Yield" calculator** — post-tax, post-fee, post-TDS across all 18 products; the flagship differentiator.
3. **Property deal score v2** — add title/encumbrance checklist, reserve-price vs circle-rate, auction-risk flags, financing/EMD guidance.
4. **Verification primitive** — platform registration checker (SEBI/RBI), default/NPA tracker, "last verified" badges.
5. **Portfolio tracker** — manual + CSV import across alts; tax-ready reports.
6. **Compliance layer** — DPDP consent, disclaimers, RA/RIA boundary documentation, grievance officer.

### 6.4 Moat-building

- **Proprietary datasets:** historical auction outcomes, realized discounts, default curves, NPA disclosure history.
- **Secondary/indicative pricing:** even a *reference* price for illiquid alts creates stickiness.
- **Distribution partnerships:** OBPPs and SM-REIT sponsors need qualified, educated leads — InvestNest can be the top of their funnel without holding a licence.
- **Brand trust:** "we tell you what you actually keep" is a durable promise in a category full of yield claims.

---

## 7. Risk register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Factual/tax errors → mis-selling claims | Medium | High | Centralized tax rules; legal review; "as of" dates; correction log |
| Data scraping ToS / copyright | Medium | High | Prefer official APIs/licensed feeds; keep Baanknet off by default; document provenance |
| DPDP Rules non-compliance | Medium | High | Consent notices, purpose limitation, retention, breach process |
| SEBI RA/RIA boundary | Medium | High | No personalized buy/sell calls; risk-profile + education only; legal opinion |
| Stale counts/dates | High | Medium | Auto-generate counts from data; freshness badges; scheduled refresh |
| Competition from funded OBPPs/brokers | High | Medium | Don't compete on shelf; compete on neutrality + data + distressed wedge |
| SEO volatility (thin/programmatic pages) | Medium | Medium | Keep noindex discipline; prioritize depth over page count |
| Liquidity misrepresentation | Medium | High | Explicit exit-risk labels; no implied liquidity |

---

## 8. 90-day action plan

**Weeks 1–2 — Correctness & trust**
- Fix items #1–#7 in §1.5.
- Add `taxRules.ts` + "as of" rendering.
- Add CI check: product count / REIT count / P2P count vs data arrays.

**Weeks 3–6 — Differentiate**
- Ship "Real Yield" calculator across all products.
- Upgrade property deal score with risk flags + diligence checklist.
- Add verification badges (SEBI/RBI registration, last-verified date).

**Weeks 7–10 — Monetize**
- Launch SARFAESI lead-gen intake (qualified buyer form).
- Pilot B2B data API with 1–2 ARCs/NBFCs.
- Add affiliate disclosures + tracking for OBPP/SM-REIT.

**Weeks 11–13 — Comply & scale**
- DPDP consent + privacy overhaul.
- Publish RA/RIA boundary policy + disclaimers.
- Content refresh: 2026 tax guides (REIT, SGB, 54EC, SIF).

---

## 9. Key numbers cheat-sheet (for copy/marketing)

- India alts: ~USD 152 bn (Dec 2025) → ~USD 276 bn (2030F); ~USD 400 bn total → >USD 2 tn (2034F).
- Alts penetration: ~4–5% of GDP vs 10–28% mature markets.
- AIF commitments: ₹18.68 lakh cr (Sep 2026); 1,829 AIFs.
- REIT + InvIT AUM: ~₹10 lakh cr; **5 listed REITs**, 3 listed InvITs.
- SM-REIT: 7 registered, 3 listed schemes.
- SIF: ₹42,665 cr, 18 AMCs (Oct 2026); ₹10 lakh min.
- OBPP: ~60 registered; retail ₹1,500–2,000 cr/mo; corp bonds ₹62 lakh cr.
- P2P: 28 registered (RBI, 30 Sep 2026); Directions 2025 effective 28 Nov 2025.
- HNIs: 7.97 lakh (2022) → 16.57 lakh (2027F).
- Accredited investors: 3,820 (Jul 2026).

---

## 10. Sources

- SEBI: AIF/SM-REIT/REIT/InvIT circulars, Master Circular for IAs (Feb 2026), Chairman address (May 2026).
- RBI: NBFC list (30 Sep 2026), NBFC-P2P Directions 2025, Retail Direct.
- CareEdge: *India's Alternatives AUM expected to reach USD 276B by 2030* (Mar 2026).
- EY–Julius Baer: India alternatives report (Aug 2026).
- Prime Database / Investec: *Rise of Alternatives in India* (Sep 2026).
- ICRA Analytics: industry report (Sep 2026).
- Taxation and Other Laws (Amendment) Act, 2026; Finance Act 2026; CBDT Notification 157/2026.
- TaxGuru, Legal 500, Business Standard, Economic Times, Moneycontrol, The Hindu BusinessLine (2026 coverage).
- Company filings / Entrackr / Inc42 / StopDown for competitor funding and revenue.
- InvestNest repo: `src/data/*`, `src/app/*`, `supabase_schema.sql`, `scraper/scraper.py`.

---

*Prepared as an internal research memo. Figures are dated where possible; verify against primary sources before publishing any claim.*
