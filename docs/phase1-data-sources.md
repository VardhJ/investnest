# Phase 1 Data Sources — Setup & Operations Runbook

**Goal:** turn InvestNest from a hand-maintained content site into the neutral,
provenance-backed dataset for India's retail-accessible alternatives.

Phase 1 builds three datasets first, because they are the wedge:

1. **REIT / InvIT / SM-REIT** — distribution mix, post-tax yield, occupancy, WALE, gearing.
2. **OBPP & corporate bonds** — real yield, rating, security, minimum.
3. **SARFAESI auctions** — listing quality plus, critically, **outcomes**.

Everything else (P2P, SIF, fractional) rides on the same rails later.

---

## 0. The one rule

> Every published number must answer three questions: **where did it come from,
> when was it true, and how confident are we?**

If a field cannot answer those, it does not ship. This is the whole moat. The
incumbents have more data; nobody has cleaner provenance for retail alts.

---

## 1. Architecture

```
Upstream sources                Ingestion                 Storage                    Product
─────────────────               ─────────                 ───────                    ───────
NSE / BSE filings   ─┐
REIT IR PDFs         │
SEBI registries      ├──►  Python adapters  ──►  raw_documents (hash, body, url)
RBI registry         │      (scraper/ingest)       ingest_runs   (audit trail)
OBPP shelves         │              │               ├─ reit_snapshots
Rating agencies      │              │               ├─ bond_snapshots
IBAPI / bank portals ┘              │               └─ sarfaesi_outcomes
                                    │                        │
                             validation + diff               ▼
                                                      latest_* views
                                                            │
                                              API routes / Next.js pages
                                                            │
                                              "as of" + source link badges
```

Five layers, each independently testable:

| Layer | Responsibility | Lives in |
|---|---|---|
| Registry | What sources exist, cadence, legal status | `data/sources.json` → `data_sources` |
| Capture | Fetch and store exact bytes | `raw_documents` |
| Parse | Source-specific HTML/PDF/JSON → typed rows | `scraper/ingest/adapters/*.py` |
| Validate | Ranges, sums, diffs, confidence | adapter + SQL checks |
| Publish | Latest snapshot, freshness, benchmarks | `latest_*` views → API/UI |

**Why snapshots, not updates:** a new quarter inserts a new row. You get history,
distribution-growth charts, rating migrations, and an audit trail for free.

---

## 2. Setup order (do these in sequence)

### Step 1 — Apply the schema

Run [`supabase_phase1_schema.sql`](../supabase_phase1_schema.sql) in the Supabase
SQL editor. It creates:

- `data_sources`, `ingest_runs`, `raw_documents`
- `reit_snapshots`, `bond_snapshots`, `sarfaesi_outcomes`
- `latest_reit_snapshots`, `latest_bond_snapshots`, `source_freshness`
- provenance columns on the existing `properties` table

Idempotent — safe to re-run.

### Step 2 — Seed the source registry

```bash
python -m scraper.ingest.seed_sources
```

Reads `data/sources.json` and upserts into `data_sources`. This is now the single
place that describes every upstream source; the Next.js app imports the same JSON
via [`src/data/dataSources.ts`](../src/data/dataSources.ts), so there is no drift.

### Step 3 — Verify the rails

```sql
select dataset, count(*), count(*) filter (where enabled) as enabled
from data_sources group by dataset order by dataset;

select * from source_freshness order by dataset, id;
```

You should see 20 sources, 15 enabled, and empty freshness rows (nothing has run yet).

### Step 4 — Build the first adapter: REIT distributions

Start here because the data is quarterly, high-value, and already partially
modelled in `src/data/reits-invits.ts`.

Order of work:

1. `adapters/nse_filings.py` — session + announcements for the 5 REITs + 3 InvITs.
2. Extract the "NDCF distribution" table (interest / dividend / RoC / other).
3. Emit `reit_snapshots` rows with `as_of_date` = quarter end.
4. Cross-check each row against the manager IR PDF; set `confidence = 0.95` when
   both agree, `0.8` when only the exchange filing parsed.
5. Run against one instrument (Embassy), inspect the row, then batch.

### Step 5 — Add OBPP bonds

Requires a ToS/robots review per platform before enabling. Start with the one
platform whose public pages are clearly factual and stable, then add others.
Ratings come from the agency rationales, not the platform.

### Step 6 — Close the SARFAESI loop

The listing scraper already exists. Phase 1 adds **outcomes**:

- manual weekly capture from bank result PDFs first (`method = 'manual'`);
- compute `discount_vs_reserve_pct` from `sale_price / reserve_price`, never store
  a hand-typed discount;
- automate only the banks that publish structured results.

### Step 7 — Publish freshness + benchmarks

- Add an "as of / source" line to REIT, bond and property detail pages.
- Ship the first benchmark: **InvestNest Post-Tax Alt Yield Index**.
- Add a CI check that every published instrument has a snapshot newer than its
  cadence SLO (see §6).

---

## 3. Source matrix

| Dataset | Source | Method | Cadence | Legal | Priority |
|---|---|---|---|---|---|
| REITs | NSE corporate filings | API | daily | public filing | 1 |
| REITs | BSE announcements (fallback) | API | daily | public filing | 2 |
| REITs | Manager IR pages (8 trusts) | PDF | quarterly | public page | 1 |
| REITs | SEBI REIT registry | HTML | monthly | public filing | 1 |
| REITs | NSE quotes | API | daily | public page | 1 |
| REITs | SEBI SM-REIT registry | HTML | monthly | public filing | 2 |
| Bonds | SEBI OBPP framework | HTML | quarterly | public filing | 1 |
| Bonds | Platform shelves (7) | HTML | daily | **review** | 1 |
| Bonds | Rating rationales (5 agencies) | PDF | weekly | public page | 1 |
| Bonds | NSE debt segment | API | daily | public filing | 2 |
| Bonds | 54EC issuers | HTML | monthly | public page | 2 |
| SARFAESI | IBAPI | API | daily | public page | 1 |
| SARFAESI | BAANKNET | API | daily | **blocked** | 1 |
| SARFAESI | Bank e-auction portals | HTML | weekly | public page | 2 |
| SARFAESI | MSTC | HTML | weekly | review | 3 |
| SARFAESI | State IGR circle rates | HTML | quarterly | public page | 1 |
| SARFAESI | Auction outcomes | manual | weekly | manual only | 1 |
| P2P | RBI NBFC-P2P registry | PDF | monthly | public filing | 1 |
| P2P | Platform disclosures | HTML | monthly | review | 2 |
| SIF | AMFI SIF data | HTML | monthly | public filing | 3 |

Legal status meanings:

- **public filing** — statutory/exchange disclosure; use with attribution, no bulk mirroring.
- **public page** — intended to be read publicly; still respect robots.txt and ToS.
- **review** — not enabled until a written robots/ToS check is recorded on the source row.
- **blocked / manual only** — do not automate; mark as such in the registry.

---

## 4. Dataset field contracts

### `reit_snapshots`

| Field | Rule |
|---|---|
| `instrument_id` | Stable slug, matches `src/data/reits-invits.ts` (`embassy-reit`) |
| `as_of_date` | Quarter end, never "today" |
| `dpu_ttm` | > 0 |
| `distribution_yield_pct` | 0–25 |
| `occupancy_pct` | 0–100 |
| `wale_years` | 0–30 |
| `gearing_pct` | 0–100 |
| `interest_pct + dividend_pct + return_of_capital_pct + other_pct` | **100 ± 0.5** |
| `confidence` | 0.95 API+IR agree · 0.8 single filing · 0.7 PDF parse |

### `bond_snapshots`

| Field | Rule |
|---|---|
| `bond_id` | `platform:isin` or `issuer:series` when ISIN is missing |
| `coupon_pct` / `ytm_pct` | 0–25 typical; flag > 40 as distressed |
| `rating` | Enum from agency list; keep agency + action date |
| `min_investment` | > 0 |
| `maturity_date` | > `as_of_date` |
| `secured` | Never guessed — `null` if the shelf does not say |

### `sarfaesi_outcomes`

| Field | Rule |
|---|---|
| `property_ref` | Deterministic hash of bank + city + reserve + auction date |
| `result` | `sold / unsold / cancelled / postponed / unknown` |
| `sale_price` | Only from a result notice; never inferred |
| `discount_vs_reserve_pct` | Computed, not stored raw in the source table |
| `auction_date` | Within −5 years … +18 months of capture |

If a value fails a rule, write the row with `confidence < 0.5` and a note, and
surface it in the weekly review — don't silently drop it or silently publish it.

---

## 5. Legal & privacy guardrails

1. **Robots + ToS per source.** Record the outcome in `data_sources.legal_status`.
   `review` means disabled. BAANKNET stays `blocked` until PSB Alliance consent is
   on file (the existing scraper already disables it).
2. **No bulk redistribution of exchange data.** Publish derived facts (yield, mix,
   rank) with a deep link to the filing, not mirrored tables.
3. **DPDP / data minimisation.** SARFAESI notices often include borrower names.
   These are personal data and are not needed for a deal. **Redact borrower names
   from `properties.description` before publication** — this is an open fix in the
   current scraper path.
4. **Attribution.** Every page that shows snapshot data renders the source label
   and URL (already the pattern in `reits-invits.ts`).
5. **Rate limits.** One request per 1–2 s per host; exponential backoff; stop on
   403/429 rather than retrying aggressively.
6. **No auth/paywall circumvention.** If a source needs a login, it is out of scope.

---

## 6. Freshness SLOs

| Cadence | Max age before "stale" badge |
|---|---|
| realtime | 1 hour |
| daily | 36 hours |
| weekly | 10 days |
| monthly | 45 days |
| quarterly | 120 days |

`source_freshness` exposes `last_success_at`; the UI computes age and renders
`As of <date>` or `Stale — last verified <date>`. A stale dataset is better than a
false one, as long as it is labelled.

---

## 7. Weekly operations calendar

| When | Job |
|---|---|
| Daily 06:00 UTC | SARFAESI listing scrape (existing GitHub Action) |
| Daily 07:00 UTC | NSE quotes + (when enabled) OBPP shelves |
| Monday | Rating-rationale sweep + manual auction-outcome capture |
| 1st of month | RBI P2P + SEBI registry diffs; SIF refresh |
| After results | REIT/InvIT distribution ingestion (quarterly) |
| Friday | Review `confidence < 0.5` rows and stale sources |

---

## 8. What is in the repo now

| Artifact | Purpose |
|---|---|
| [`data/sources.json`](../data/sources.json) | Canonical source registry (20 sources) |
| [`src/data/dataSources.ts`](../src/data/dataSources.ts) | Typed app-side access to the registry |
| [`supabase_phase1_schema.sql`](../supabase_phase1_schema.sql) | Tables, views, RLS, provenance columns |
| [`scraper/ingest/common.py`](../scraper/ingest/common.py) | Run logging, raw capture, upsert helpers |
| [`scraper/ingest/seed_sources.py`](../scraper/ingest/seed_sources.py) | Seeds `data_sources` from JSON |

## 9. Next step

Build `scraper/ingest/adapters/nse_filings.py` for one REIT (Embassy), run it
against the FY27 Q2 filing, and inspect the written row. Once that row is correct,
the other seven trusts are configuration, not new code.

**Definition of done for Phase 1:** every REIT/InvIT/SM-REIT on the site has a
snapshot row with a verified distribution mix, and the page shows "as of" plus the
filing link. That is the first dataset nobody else maintains.
