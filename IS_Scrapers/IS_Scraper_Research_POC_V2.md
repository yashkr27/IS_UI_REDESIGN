# IS_Scraper — Employer-First Job Acquisition Research POC V2

## 0. Instructions to the IDE agent

Implement this research POC **inside the existing `IS_Scraper` repository** (`https://github.com/yashkr27/IS_Scraper`). Do not create a separate application, repository, database service, or frontend project. The goal is to turn the previous job-acquisition research into reproducible experiments with real evidence that can be demonstrated to the InterviewSurge team.

This document is an implementation brief, not proof that any external provider works. Read the current code before editing; the repository may have changed since the read-only review. Inspect `README.md`, `PLAN.md`, `docs/provider_verification.md`, `docs/deduplication.md`, `.env.example`, existing migrations, architecture tests and the dashboard. Run the existing non-live test suite and record the baseline. Preserve unrelated local changes. Work on a feature branch such as `research/multi-source-job-acquisition` if the worktree permits; never reset, force push, commit secrets, or merge into `main` automatically.

Implement in small, independently testable phases. Prioritize a genuinely working direct-ATS demonstration, then provider trials, then integration. Do not stop at a plan or a mock dashboard. Do not report fixtures, vendor marketing, or simulated results as live evidence. Where credentials, permissions or external access are missing, implement the safe scaffolding and mark that experiment `blocked` or `not_run`, with exact instructions to unblock it. Do not incur paid API charges or launch scheduled high-volume collection without explicit operator authorization.

## 1. Business objective

InterviewSurge currently depends on Bright Data for LinkedIn, Glassdoor and Wellfound job acquisition. Bright Data reliability, costs, job duplication and incomplete keyword-discovery responses motivate a multi-source strategy.

Build an employer-first acquisition POC that can:

- Discover jobs from employer career pages and Applicant Tracking Systems (ATS), including Greenhouse, Lever, Ashby, ADP and Workday.
- Evaluate independent job data providers, initially Hirebase, Fantastic.jobs and The Jobs API, against the existing Bright Data baseline.
- Discover new employer career boards without requiring manual entry for every company.
- Retrieve a complete job description and a genuine employer/ATS application destination for every accepted job; distinguish a direct application form from an employer job-detail page with an Apply button.
- Search by role/keyword, location, country, experience level and freshness (e.g. Python Developer, entry level, California, US).
- Measure incremental unique valid jobs, effective cost, freshness, source reliability and cross-source overlap using real experiments.
- Demonstrate that the application can acquire and search jobs when Bright Data is disabled or unavailable.
- Assess licensing, source permission, redistribution rights and vendor indemnification separately from technical feasibility.

Employer career pages may publish before third-party job boards, but simultaneous or earlier third-party publication is possible. Treat earlier discovery as a hypothesis to measure, not a guaranteed outcome.

## 2. Existing codebase and constraints

The reviewed `main` branch has Python 3.13, FastAPI, PostgreSQL 16, SQLAlchemy, Alembic, APScheduler, HTTPX-based clients, an HTML dashboard and an existing adaptive daily orchestration system. Reuse these. Do not introduce Celery, Redis, OpenSearch, Playwright or new infrastructure unless a later verified requirement justifies it.

| Existing path | Relevant behavior / change to investigate |
|---|---|
| `app/adapters/base.py` | `PlatformAdapter` protocol: build input, trigger, poll, fetch, normalize, estimate cost. Assumes async execution lifecycle. |
| `app/adapters/registry.py` | Current dispatch only recognizes LinkedIn, Glassdoor, Wellfound; default Glassdoor fallback must not accept an unknown new source. |
| `app/clients/factory.py` | Uses Bright Data clients, resource IDs and credentials. New providers need independent configuration and HTTP clients. |
| `app/registry/provider_schemas.py` | Tracks API types, input schema verification and accepted values. Extend only after confirming provider schemas. |
| `app/schemas/domain.py` | `Platform`, `SearchSpec`, `NormalizedJob`, `ExecutionHandle`; currently conflates source platform and acquisition path, has no distinct apply URL or common experience filter. |
| `app/schemas/search_config.py` | Search config and immutable run snapshot; changes must propagate to validation, persistence and fingerprints. |
| `app/models/job.py` | Canonical `Job`, `JobSource`, match candidates; `job_url` exists, separate `apply_url` does not. Source uniqueness currently scoped by platform. |
| `app/services/execution_process.py` | Normalization, upsert, metrics and terminal status in an atomic transaction; URL-only records are counted. |
| `app/services/aggregation_service.py`, `app/services/dedup_rules.py`, `app/services/deduplication_service.py` | Reuse deduplication semantics; protect distinct requisitions and source provenance. |
| `app/services/cost_estimator.py` | Bright Data-specific rates; unknown is not zero. |
| `app/orchestrator/adaptive_engine.py`, `source_selector.py`, `coverage_evaluator.py` | Existing adaptive planner and 60/40 scoring; can stop early when quota reached. Benchmark mode must not use this early-stop behavior. |
| `app/services/cache_service.py`, `source_executor.py`, `execution_runner.py` | Daily fingerprint, resource IDs, execution lifecycle and recovery assumptions. |
| `app/api/routes/jobs.py`, `app/templates/dashboard.html` | Existing job API and dashboard; extend without replacing. |
| `scripts/live_probe.py`, `tests/live/`, `docs/provider_verification.md` | Existing opt-in live test patterns and verification levels. |

Existing provider verification notes explicitly leave LinkedIn/Glassdoor full-record vs URL-only discovery unresolved and Wellfound input schema unverified. Re-check current repository state and actual account evidence. Do not silently upgrade these statuses.

## 3. Architecture: research first, integration after validation

```text
Existing FastAPI application / existing dashboard
    ├── Existing adaptive daily scraper (unchanged by default)
    │     └── Bright Data → LinkedIn / Glassdoor / Wellfound
    └── Research POC / bounded benchmark runner
          ├── Direct ATS adapters → approved employer boards
          ├── Independent job provider adapters → trial APIs
          ├── Employer board discovery → verified source registry
          └── Normalize → quality gate → relevance filter → dedup
                 ├── Evidence / metrics / benchmark reports
                 └── Existing canonical storage (after validation)
```

Keep experimental runs isolated from production daily quotas, canonical data and historical adaptive scoring until explicit promotion. Use in-memory processing or a dedicated research schema/tables in the same PostgreSQL instance; do not silently insert experimental records into the live canonical job pool. Use the existing dashboard or a dedicated page served by the existing FastAPI app. A separate research package is acceptable, a separate deployed service is not.

Suggested additions (adapt names to current conventions):

```text
research/
  __init__.py
  contracts.py                 # research source protocol and typed records
  config.py                    # limits, source eligibility, safe defaults
  ats/
    greenhouse.py
    lever.py
    ashby.py
    adp.py
    workday.py
  providers/
    hirebase.py
    fantastic_jobs.py
    the_jobs_api.py
    brightdata.py             # bridge to existing code; no duplicate implementation
  discovery/
    registry.py
    ats_detection.py
  validation/
    quality.py
    relevance.py
    apply_url.py
  benchmarks/
    runner.py
    metrics.py
    report.py
scripts/
  research_probe.py
  research_benchmark.py
app/api/routes/research.py      # if a dashboard/API is implemented
app/templates/research.html    # same app, reuse dashboard styling
config/research_sources.example.json
docs/
  research_poc_v2.md
  research_source_verification.md
  research_benchmark_results.md
tests/research/
```

Store generated live artifacts in an ignored directory such as `research_artifacts/`. Commit only synthetic fixtures and permitted, sanitized aggregate reports. Do not commit raw third-party job data, API keys, authorization headers, or confidential contracts.

## 4. Source identity and execution contracts

Differentiate three concepts throughout the research module and eventual integration:

- `acquisition_provider`: `direct_ats`, `brightdata`, `hirebase`, `fantastic_jobs`, `the_jobs_api`, etc.
- `source_platform`: `greenhouse`, `lever`, `ashby`, `adp`, `workday`, `linkedin`, etc., or `unknown` if not actually established.
- `source_id`: stable identity of the configured acquisition route, including employer board/tenant identity when relevant.

A Workday job returned by Hirebase is not a Hirebase ATS job. The same employer posting can be observed through multiple providers. Provider-specific job IDs must not be treated as globally unique ATS IDs.

Use a small research interface supporting synchronous fetch APIs and asynchronous snapshot APIs, for example `capabilities()`, `collect(query, limits)`, `normalize(record)` and `estimate_cost(query, limits)`. Reuse existing Bright Data adapters through a bridge. For later production integration, extend the lifecycle explicitly or provide restart-safe handles for sync APIs; never pretend an in-memory response is a recoverable provider snapshot. Preserve timeout, cancellation, retry, idempotency and budget semantics. Avoid adding provider-specific conditional branches to the orchestrator.

Track source capabilities: global keyword search vs employer-board listing, native location/experience/freshness support, pagination, full description, direct apply link, publication timestamp, lifecycle feed, cost model, credential requirement, schema verification and permission status. Never send guessed provider fields or enum values.

## 5. Phase 1 — Direct ATS live feasibility (highest priority)

### 5.1 Greenhouse

Official documentation: https://docs.greenhouse.io/job-board

```http
GET https://boards-api.greenhouse.io/v1/boards/{board_token}/jobs?content=true
```

Discover or configure verified employer board tokens. Parse job IDs, title, location, full content, offices/departments, `absolute_url` and timestamps. `updated_at` is not necessarily original publication time. `absolute_url` may be an employer posting with Apply button, not a standalone application form. Verify and classify it rather than fabricate a URL. Decode/sanitize HTML for display; retain complete text. Filter the board inventory locally because the endpoint is board-scoped, not a global keyword search API.

### 5.2 Lever

Official documentation: https://github.com/lever/postings-api

```http
GET https://api.lever.co/v0/postings/{site}?mode=json
```

Use the appropriate official regional endpoint when required. Parse `id`, `text`, `categories`, full description sections, `hostedUrl`, `applyUrl` and available timestamps. Preserve all requirements and description sections, not just a short plain-text intro. Verify whether original publication time is available; otherwise leave it null. Honor pagination and limits documented for the endpoint.

### 5.3 Ashby

Official documentation: https://developers.ashbyhq.com/docs/public-job-posting-api

```http
GET https://api.ashbyhq.com/posting-api/job-board/{job_board_name}
```

Parse `jobs[]`, `title`, `descriptionHtml`, `descriptionPlain`, `location`, additional locations where provided, `publishedAt`, `employmentType`, `jobUrl`, `applyUrl` and available IDs. Do not assume every record has every field. Determine the stable identity from documented data and verified URLs when no explicit ID exists.

### 5.4 ADP (must investigate explicitly)

ADP Workforce Now and ADP MyJobs are different career-site products. Examples of URL families: `workforcenow.adp.com/mascsr/default/mdf/recruitment/recruitment.html` and `myjobs.adp.com`. The authorized ADP Job Requisitions API is customer-specific and is not a proven cross-employer public search API.

For approved employer sites only, inspect publicly accessible listing/detail requests, document actual endpoint, request parameters, pagination, required cookies/authorization, JD field, employer application destination and terms. Keep Workforce Now and MyJobs implementations separate if schemas differ. Do not assume a universal endpoint, fabricate client IDs or bypass authentication, CAPTCHA, anti-bot restrictions or access controls. If access is not permitted or technical evidence is unavailable, use an authorized vendor feed/partner API and mark direct ADP collection blocked. Demonstrate ADP records through the licensed provider route if possible, clearly distinguishing this from direct collection.

### 5.5 Workday

Many Workday career pages use tenant-scoped career-site JSON requests such as `POST /wday/cxs/{tenant}/{career_site}/jobs`; this is an observed pattern, not a documented global aggregation API. On approved sites, validate the listing payload, search term behavior, offsets/limits, full detail requests, description field, link classification and timestamp semantics. Do not hardcode guesses about tenant-specific response fields. No scraping if terms or access controls prohibit it; use an authorized feed or provider instead. Record the legal/technical blocker if applicable.

### 5.6 Additional ATS (optional after core five)

SmartRecruiters, Recruitee, Workable and Personio are candidates for subsequent experiments. Research their current official docs and permission constraints before implementing. Do not dilute the first milestone by adding many unverified adapters.

### 5.7 First live experiment requirements

Seed a small, operator-approved set of real employer boards for each permitted ATS (target 3–5 boards each where available). Board entries must include a verified career URL, tenant/token, source of discovery and approval status. Do not invent company identifiers. No paid provider credentials or Bright Data calls are required for the direct-ATS experiment. A public endpoint may still have usage terms; authorization and commercial redistribution are separate from accessibility.

For each board record request count, timestamps, status, pagination completeness, returned jobs, normalized jobs, complete JD count, application destination count, sample verified links, errors, latency, bytes/records fetched and source provenance. A successful empty response is not an adapter failure but does not prove retrieval quality. Report no-match results honestly.

## 6. Phase 2 — Bright Data alternatives

Provider candidates are not pre-approved or production-proven. Verify current endpoint documentation, quotas, billing units, licence and trial access before live calls. No guessed URL paths or JSON fields. Store provider credentials only in local environment variables / `.env` using secret-aware settings and logging redaction.

| Candidate | Documentation / starting point | Main hypotheses |
|---|---|---|
| Hirebase | https://www.hirebase.org/products/job-data-api ; https://www.hirebase.org/docs/api-reference/jobs/search-get | Employer-first coverage, keyword/location/experience filtering, freshness, direct links |
| Fantastic.jobs | https://fantastic.jobs/api ; https://developer.fantastic.jobs/ | ATS-specific aggregation, ADP/Workday coverage, description and experience enrichment, new/updated/expired feeds |
| The Jobs API | https://thejobsapi.com/ ; https://thejobsapi.com/pricing | Lower-cost bulk acquisition, US coverage, employer links, lifecycle updates |
| Bright Data | Existing adapters and verification docs | Baseline yield, latency, costs, URL-only versus complete records |
| TheirStack (optional) | https://theirstack.com/en/docs/api-reference/jobs/search_jobs_v1 | Supplementary global coverage and resolved URLs |

Prior research cited vendor price snapshots of roughly $1.50/1,000 records for Bright Data PAYG, $1.00/1,000 at Hirebase 500k/month, $1.80/1,000 at Fantastic.jobs 500k/month, and $0.60/1,000 at The Jobs API 500k/month. **These are historical, plan-dependent research estimates, not verified current quotes or equivalent billing units.** Fetch current pricing/contract terms and record the effective date, currency, minimum subscription, quota, overage, unsuccessful request policy and any enrichment or detail-fetch charges. Distinguish subscription cost, marginal usage cost and infrastructure cost. Do not implement a paid integration with unverified cost or unsupported filters.

Suggested environment variable names (add to `.env.example` with blank secrets): `HIREBASE_API_KEY`, `FANTASTIC_JOBS_API_KEY`, `THE_JOBS_API_KEY`, optionally `THEIRSTACK_API_KEY`. Verify actual authentication scheme and header before use. Keep all existing Bright Data configuration intact. Existing account-specific rates take precedence over marketing pricing.

For each provider, verify via a tightly capped trial: actual ATS distribution, native vs local filtering, full description quality, actual employer/ATS apply destinations, page/cursor behavior, timestamp meanings, duplicates, error semantics and lifecycle support. If keyword discovery returns only URLs, treat detail collection as a separate costed step and never count URL-only records as valid jobs.

Infrastructure-only candidates such as Apify, Oxylabs and Zyte can be evaluated later for permitted custom career pages. They are not equivalent to a global employer job data feed. SerpApi may help discover public search results, but search-result data and legal shield scope are distinct from direct ATS aggregation.

## 7. Phase 3 — Employer discovery and source registry

Build a source registry that can grow independently of any one provider. An ATS API generally does not offer a global list of all employers using it.

Discovery inputs:

1. Existing job-source/application URLs in IS_Scraper, where their licence permits reuse for discovery.
2. Results of licensed search APIs or company datasets, where authorized.
3. Employer-supplied career URLs and opt-in feeds.
4. Previously approved provider records, only when the provider contract permits this derived use.

Detect recognized host/path patterns for Greenhouse, Lever, Ashby, Workday and ADP. Support recognized regional domains and custom employer career domains through explicit evidence. Do not automatically infer board token from the employer name. Canonicalize source identifiers, validate URL, confirm that the career page belongs to the intended employer and maintain evidence. Use statuses `candidate`, `verified`, `blocked`, `disabled`; distinguish technical validation from authorization. Only approved sources may enter live scheduling.

Proposed fields: `source_id`, `company_name`, `company_domain`, `source_platform`, `board_identifier`, `career_url`, `discovery_method`, `discovered_at`, `last_checked_at`, `technical_status`, `permission_status`, `permission_reference`, `next_due_at`, `failure_count`, `last_success_at`.

For proprietary career pages, explore public authorized `JobPosting` JSON-LD and sitemaps before custom HTML/browser extraction. Official reference: https://developers.google.com/search/docs/appearance/structured-data/job-posting. Validate that `directApply` is a boolean indication, not a URL. Do not infer that every page contains complete structured data.

Measure number of new candidates, verification success, unique approved boards, active jobs per board, requests per board, duplicate discoveries and coverage by ATS. Estimate scale from measured rates and limits; do not claim millions of reachable jobs based on a handful of boards.

## 8. Common job contract and quality gate

Proposed research record (adapt types to Pydantic; use timezone-aware UTC timestamps):

```json
{
  "acquisition_provider": "direct_ats",
  "source_platform": "lever",
  "source_id": "lever:example-board",
  "external_job_id": "example-id",
  "employer_requisition_id": null,
  "company_name": "Example Employer",
  "company_domain": "example.com",
  "title": "Junior Python Developer",
  "description_text": "...",
  "description_html": "...",
  "job_url": "https://example.com/careers/job/123",
  "apply_url": "https://example.com/careers/apply/123",
  "apply_url_type": "direct_form",
  "apply_verification_status": "verified",
  "locations": [{"city": "San Francisco", "state": "California", "country": "US"}],
  "workplace_type": "hybrid",
  "employment_type": "full_time",
  "experience_level": "entry_level",
  "experience_confidence": 0.9,
  "experience_evidence": "0–2 years of professional experience",
  "min_experience_years": 0,
  "max_experience_years": 2,
  "posted_at": null,
  "updated_at": null,
  "first_discovered_at": "2026-12-14T00:00:00Z",
  "last_verified_at": null,
  "is_active": null
}
```

Example data is synthetic. Preserve original fields/provenance in protected artifacts only where licensed. Never substitute first-seen time for unknown posted time. Support multi-location and remote geographic eligibility, not merely remote=true. Country should use normalized ISO codes while retaining raw location.

**Hard quality gate:** accepted demo jobs must have an identifiable employer, title, complete JD (not teaser, URL-only or obvious error page) and verified employer/ATS direct application destination. For reporting, distinguish `direct_form`, `employer_posting_with_apply`, `aggregator_only`, `unknown`. The strict direct-form cohort is the default acceptance criterion; posting-with-Apply jobs are reported separately and may count only if the product owner explicitly accepts that interpretation. An HTTP 200 alone is not proof of active hiring or a valid application form. Do not submit applications. Validate bounded samples against official source content and record `verified`, `invalid`, `blocked`, `unknown`, including time and evidence. Unverified links must not silently become verified; rejected records remain in research counters, not accepted totals.

Use safe HTTP/HTTPS URL parsing and allowlisted configured source hosts; reject private, loopback, link-local, metadata service and non-HTTP targets, including redirects and DNS resolution checks. Limit redirects, body sizes, timeouts and concurrency. Never forward provider credentials to employer URLs. Treat external HTML as untrusted; sanitize it and avoid stored XSS in the dashboard.

Do not equate description length with completeness; use provider full-description field evidence, required section checks where appropriate and manual sample comparisons. Preserve null/unknown fields rather than generating missing details.

## 9. Keyword, location and experience matching

The same normalized search specification applies across all sources:

```json
{"keyword":"Python Developer","location":"California","country":"US","experience_level":"entry_level","freshness_hours":24}
```

- Use verified native provider filters where available; otherwise fetch permitted board inventory and apply local filtering. Log which filters were native, local or unsupported.
- Use title relevance with role aliases (Junior Python Developer, Python Backend Engineer, Software Engineer I with substantive Python duties); description mentions alone should not make unrelated roles relevant. Keep deterministic matching initially and document rules.
- Normalize geography (California/CA, city-to-state mappings, multiple locations); avoid substring collisions and misleading US-wide remote matches. Unknown locations are not exact matches.
- Normalize experience levels: internship, entry_level, mid_level, senior, lead, executive, unknown. Use title and explicit relevant experience requirements, store evidence and confidence. An arbitrary proposed entry-level definition is 0–2 years; make it configurable. Conflicting requirements or insufficient evidence remain unknown. Do not classify all roles without senior in the title as entry level.
- Apply freshness against credible source publication timestamps. Unknown publication dates are a separate cohort, not fresh jobs. Capture source update time separately.
- Provide manual labeled samples for role, geography and experience accuracy. Report precision and limitations; recall cannot be established from an unknown global inventory.
- Search should query stored jobs by default; do not invoke paid scraping on every user search. For POC, bounded query-triggered runs are allowed only after explicit confirmation.

## 10. Deduplication and lifecycle

Reuse existing canonical deduplication rules where appropriate, but evaluate source identity before extending them. Match exact employer/tenant + stable ATS requisition ID or canonical verified posting URL where justified. Namespace vendor IDs by provider and board/tenant to avoid collisions. Different postings with the same employer, title and location may be distinct requisitions; do not merge solely based on a normalized tuple. For fuzzy matches, preserve review candidates and evidence; do not over-merge. URL normalization must preserve identity-bearing parameters (e.g. ADP `cid` and `jobId`), while removing only recognized tracking parameters.

Retain all acquisition observations (provider, original source URL, timestamps, source ID, cost/run ID). Merge canonical fields by quality and provenance; never overwrite a verified application URL or complete JD with a null, partial description or aggregator URL. Measure both within-source duplicates and across-source duplicates. Preserve current behavior that absence from a run does not imply closure. Mark inactive only from reliable explicit expiry/removal data or a confirmed appropriate source recheck; distinguish source disappearance, transient HTTP errors and closed postings. Record status and evidence.

## 11. Phase 4 — Benchmark methodology

### 11.1 Controlled execution

Create a research benchmark mode independent of adaptive early stopping and daily quota. Use a frozen query list, source list, cutoff time, budget, per-source record cap, request cap, runtime deadline and comparable observation windows. Each eligible source must be attempted, even if another already reached the target. Isolate benchmark results from the production metrics and jobs until promoted. Use the same fixed baseline of existing jobs to compute incremental contribution; sequential ingestion order must not determine the comparative results. Record raw counts separately from post-filter counts. Randomize/rotate execution order or use bounded parallel calls where permitted, and record actual timing. Record any source whose global coverage cannot be compared with the small direct-ATS employer cohort.

Initial scenarios:

| Role | Geography | Experience |
|---|---|---|
| Python Developer | California, US | Entry level |
| Backend Engineer | New York, US | Entry level |
| Data Analyst | Texas, US | Entry level |
| Software Engineer | US | All |
| Machine Learning Engineer | US | Mid level |
| DevOps Engineer | US | All |

Use two complementary comparisons: (1) same known employer-board cohort across providers to measure overlap and relative freshness, and (2) unrestricted provider search within the same query/time/budget to measure breadth. Do not claim a small board cohort is representative of global vendor coverage.

Start with a smoke run (1–3 approved boards per source, 10–20 candidate records per provider, bounded calls), then an explicitly approved expanded run. A seven-day benchmark is the proposed observation period for freshness and reliability; a single live demo cannot establish these long-term metrics. Respect quotas, `Retry-After`, rate limits, concurrency caps and backoff. Stop rather than evade blocks. Persist run artifacts with UTC timestamps and deterministic config for reproducibility.

### 11.2 Metrics and formulas

For a source `s`, let `V_s` be the set of unique, quality-gated, query-relevant canonical jobs returned by that source, and `B` the frozen pre-run known-job set. Let `N_s = V_s − B`.

| Metric | Definition |
|---|---|
| Raw results | All delivered records, including provider errors and partial records (separate counters) |
| Valid unique relevant jobs | `|V_s|` |
| New valid unique jobs | `|N_s|` |
| New job ratio | `|N_s| / |V_s|` |
| Exclusive new contribution | `|N_s − union(N_t for t != s)|` |
| Incremental contribution to Bright Data | `|N_s − N_brightdata|` |
| Pairwise overlap | `|V_s ∩ V_t| / |V_s ∪ V_t|` (Jaccard) |
| Full JD rate | complete descriptions / non-error delivered job records |
| Direct form rate | verified direct forms / non-error delivered job records; employer-posting Apply rate separately |
| Query precision | manually verified relevant / manually reviewed returned jobs |
| Active job accuracy | confirmed active / manually checked jobs (also report unknown/blocked) |
| Request success rate | successful eligible requests / attempted eligible requests |
| End-to-end run success | completed valid executions / attempted eligible executions |
| Effective cost per 1,000 | `1000 × total attributable acquisition cost / |N_s|` |
| Freshness delay | `first_observed_by_source − credible_original_posted_at`; report median, p95, sample size and missing timestamp rate |
| Relative source lead | for matched jobs observed by both sources, compare first observed times in synchronized windows; report median and proportion earlier |
| Coverage | distinct employers and actual source ATS counts |

Return null/not measurable for undefined denominators, unknown costs, missing timestamps and unmatched sources. No division by zero, treating unknown cost as zero, or showing invented data. Negative timestamp delays are data anomalies, not automatically proof of earlier discovery. Report paid records and retries/detail fetches in cost; show actual invoice/usage cost separately from configured estimate and amortized subscription cost. For direct ATS, report HTTP requests, bytes, processing time and estimated infra costs, not blanket “zero cost”.

Proposed pilot thresholds (not proven results): complete JD >=98%, strict verified apply destination >=95%, active accuracy >=95% among checked records with uncertainty shown, request success >=99% over sufficient samples, manually reviewed experience precision >=90%, median discovery delay <60 min when measurable. Target effective cost comparable to the actual Bright Data account; optional maximum premium configurable by operator. These are candidate-provider acceptance targets; individual accepted jobs still need all hard fields. Display sample sizes, observed duration and missing metrics. Legal approval is a mandatory gate, not a weighted score.

### 11.3 Adaptive production scoring (after benchmark)

Keep the existing 60% unique contribution / 40% cost efficiency scoring unchanged during the research baseline. Later, evaluate an optional quality-aware version: 30% unique contribution, 25% job quality, 20% freshness, 15% reliability, 10% cost efficiency, each normalized in [0,1]. Define and test each normalization, missing metric policy, small sample behavior, exploration allocation and cost cap. Never rank an unauthorized source. Do not assume weights are optimal; compare on observed data. Do not allow free/unknown costs to produce infinity. Keep existing strategy available.

## 12. Phase 5 — Integration into existing app (only validated sources)

After a provider passes technical verification and is permitted for intended usage, integrate it with the existing adapter registry, normalization, persistence and scheduler. Do not perform a sweeping rewrite just to demonstrate viability.

- Introduce distinct source/provider/platform identities, with backwards-compatible mappings for existing Bright Data sources. Update platform/API-type enum and database CHECK constraints, unique indexes, schema registry, settings, resource IDs, source selector, execution records, metrics and API serialization as needed. Audit every hardcoded three-platform assumption and tests. Never edit already applied migrations; create a new reversible Alembic migration and test upgrade/downgrade on a copy/test DB.
- Add separate job/apply URL fields, apply classification, provenance and timestamp fields (nullable for old data; do not backfill guesses). Ensure per-source metadata survives merges. Add search filters to relevant API schemas, `SearchConfigIn/Patch/Out`, `RunSnapshot`, database models/repositories, cache fingerprints and dashboard if needed. Ensure unchanged clients still work.
- Preserve existing paid-run safeguards, idempotency, locking, atomic writes, recovery, budget reservations and unknown cost policy. Make adapter dispatch exhaustive, not fallback-to-Glassdoor. Sync source fetch/recovery must not rely on ephemeral process memory. Keep acquisition provider credentials isolated.
- Add explicit source health, authorization and enable flags. Required sources must not bypass compliance gates. A failed provider must not prevent independent eligible sources from running. Test Bright Data disabled and simulated timeout/401/429/5xx; distinguish simulated failures from actual provider outages.
- Keep current daily scheduler behavior. For later approved higher-frequency ATS monitoring, add a separate source polling cadence (e.g. 15–60 min high priority, several hours lower priority) only after measured scale and permission review. Existing daily fingerprint and lease constraints must be updated deliberately for subdaily runs; no duplicate charges or schedule collisions. Do not enable new recurring live jobs by default.

## 13. Team demo dashboard and evidence

Extend the existing app with a `Research / Provider Benchmark` page or tab. Do not redesign the main dashboard. Include a real backend-backed run form with role, location, country, experience, freshness, selectable sources, record/request limits, budget and explicit live confirmation where applicable. Provide a fixture/dry-run mode clearly labeled; live mode must enforce source permissions and limits. Use existing auth conventions or keep research routes local/operator-only by default. Do not expose secrets, raw provider payloads, or unrestricted paid run triggers publicly.

Suggested API (adapt to current API conventions):

```text
GET  /api/v1/research/sources
POST /api/v1/research/runs
GET  /api/v1/research/runs/{run_id}
GET  /api/v1/research/runs/{run_id}/jobs
GET  /api/v1/research/runs/{run_id}/report
```

Use immutable run config, asynchronous status only if real background execution is safely supported by the existing app, and explicit per-source `not_run`, `blocked`, `running`, `succeeded`, `partial`, `failed` statuses. Avoid claiming success before completion. Ensure bounded response sizes and pagination.

The demo page must show:

- Counts for total delivered, valid relevant unique jobs, new unique jobs, duplicates, rejected/partial jobs, verified direct forms, employer posting with Apply links, and JD completeness.
- Per-provider table with result count, unique contribution, overlap, latency, estimated/actual cost, effective cost, failure status and observed ATS distribution.
- Real normalized job table with title, employer, location, experience/evidence, source provider, source ATS, original posted time, first observed time, full sanitized description and actual clickable application destination. Clearly label unknown/unverified links and dates.
- Evidence panel for each experiment with documentation, verification state, permission state, timestamp, request statistics and sanitized representative evidence. No hardcoded successful results or fake job rows in live view.
- Bright Data independence demonstration, using a controlled failure/disabled state, not a real service outage claim.
- Export a reproducible JSON/CSV metrics report and Markdown summary; only include job payloads in exports where licensing permits. Record actual sample sizes and all blockers.

## 14. Legal / commercial gate (independent of technical tests)

A public ATS endpoint does not automatically grant commercial scraping, data retention or redistribution rights. Vendor statements about compliant scraping are not necessarily contractual customer protection. The previous research did not verify blanket Bright Data or alternative-vendor indemnification. Existing signed contracts may differ from public terms.

Maintain `docs/research_source_verification.md` with separate `schema_status`, `live_status`, `permission_status`, `redistribution_status`, `indemnity_status`, evidence URL/document reference, checked date, permitted scope and unresolved blockers. Technical testing, fixture use, and production redistribution may have different approvals. Default unknown permissions to no live execution; do not infer approval from public accessibility. Never evade authentication, paywalls, rate limits, CAPTCHA or explicit access restrictions.

Procurement/legal questions for each external vendor: permitted source list (including ADP, Workday and LinkedIn where applicable); data collection authority; full JD display and storage rights; downstream end-user product use; retention/deletion after termination; IP/content claims; third-party indemnification, duty to defend, defense costs, exclusions, geographical scope, liability caps and relevant contract language. Document whether the provider offers these in writing; only counsel/operator may approve production use. Include a separate investigation of authorized employer/recruitment distribution feeds (e.g. JobTarget partner program, https://www.jobtarget.com/job-board-partner) as an alternative to scraping. Do not assume partner acceptance or guaranteed access. No legal conclusion should be represented as established by an API test.

## 15. Safety, budget, and configuration

- Reuse `RUN_LIVE_TESTS=1` protection and explicit `--yes` for CLI live calls; introduce a separate research-live flag if needed. Default to no live network, no spending, no schedules. Require operator-approved source allowlist, validated credentials, explicit record/request caps, max runtime and, for paid calls, cost ceiling. A requested result cap may not equal provider billing cap; verify actual contract semantics. If cost cannot be bounded, block paid execution.
- Never log API keys, auth headers, signed URLs, raw secrets or sensitive data. Use redaction and ignored artifacts. Never read or print unrelated `.env` secrets.
- Keep retries bounded; retry only safe requests with exponential backoff and jitter. Do not repeat non-idempotent billable triggers on ambiguous failure. Enforce HTTPS, host allowlists, request size, response size and redirect restrictions.
- Use synthetic fixtures for unit tests, local mock HTTP transport for deterministic API contract checks, test database for integration tests, and separately gated authorized live smoke tests. Fixtures must be labeled synthetic. Respect existing test architecture boundaries.

## 16. Testing and regression checklist

Write tests for:

1. Each verified adapter's input/output mapping, pagination, empty/malformed responses, null fields, multi-location and HTML description completeness; ensure unknown schema is blocked.
2. Direct vs posting vs aggregator URLs, redirect security, expired/invalid/unknown destinations, no credential leakage, no application submission, HTML sanitization.
3. Keyword, role aliases, location/country, entry-level classification, conflicting experience, unknown publication timestamps and freshness boundaries.
4. Tenant/provider ID collision, same job across vendors, distinct same-title requisitions, identity-bearing URL parameters, null/partial overwrite prevention and provenance preservation.
5. Benchmark all-source execution despite quota, frozen baseline/order independence, overlap/exclusive metrics, cost denominators, unknown billing, partial success, no fake live values.
6. Credentials absent, live flag absent, permission blocked, budget exceeded, retry/backoff, Bright Data disabled and simulated outage fallback.
7. New schema/migration upgrade/downgrade, legacy jobs and API compatibility, immutable snapshots, fingerprints, leases, idempotency, transaction rollback, provider recovery and scheduler regression.
8. Dashboard status accuracy, safe rendering, filters and links actually bound to returned API data; no enabled network calls in dry-run mode.

Run existing and new unit tests and integration tests where DB access is available. Existing documented commands on Windows:

```powershell
.\.venv\Scripts\pytest.exe -m "not live and not integration" -v
# With a dedicated TEST_DATABASE_URL configured:
.\.venv\Scripts\pytest.exe -m "integration" -v
```

Do not run `-m live` implicitly. Record command, pass/fail/skip counts and blockers; do not claim tests were executed if unavailable.

## 17. Implementation order and deliverables

### Milestone A — First demonstrable independent source

1. Inspect repo, establish test baseline, create isolated research contracts/config and guarded probe CLI.
2. Implement Greenhouse, Lever and Ashby adapters using official documentation, synthetic fixtures and deterministic tests.
3. Configure real approved employer boards; run bounded live probes only with authorization; otherwise generate exact commands and mark blocked.
4. Implement common quality gate, query filters and report; show complete job descriptions and genuine application links from actual successful responses.
5. Investigate ADP and Workday separately and report actual feasibility/blocked status, including vendor alternatives.

### Milestone B — Provider comparison

Implement Hirebase, Fantastic.jobs and The Jobs API trial adapters with confirmed schemas. Bridge current Bright Data integration. Run same-query comparisons under authorized caps, compute quality, overlap, incremental yield, effective cost and freshness evidence. Add company discovery registry and seed from permitted existing URLs. Do not fabricate credentials or trial results.

### Milestone C — Team-ready POC

Serve research page in current FastAPI app, persist research runs in isolated storage, provide live/synthetic distinction and exports. Demonstrate Bright Data disabled, keyword/experience/location filtering and deduplication. Run seven-day observation only if separately approved/configured; initial demo can report limited smoke results. Promote only validated adapters into main adaptive pipeline as a separate reviewed step.

### Required final artifacts inside repository

| Deliverable | Contents |
|---|---|
| `docs/research_poc_v2.md` | Implemented architecture, quickstart and exact Windows PowerShell commands |
| `docs/research_source_verification.md` | Per-source docs, live verification, permission/licensing/indemnity status and blockers |
| `docs/research_benchmark_results.md` | Actual measured results, date/window, costs, sample sizes, methodology, limitations; unexecuted rows explicitly marked |
| Research probe / benchmark CLI | Guarded, repeatable execution and reports |
| Research dashboard | Real results, links, full JDs, comparisons and evidence |
| Tests and safe example config | Reproducible tests, no secrets, no unapproved sources enabled |

Suggested CLI contract (implement and document actual commands; these are not existing scripts):

```powershell
.\.venv\Scripts\python.exe -m scripts.research_probe --source greenhouse --dry-run
.\.venv\Scripts\python.exe -m scripts.research_benchmark --config config/research_sources.local.json --dry-run
# Only after approved sources, permissions, credentials and caps are configured:
$env:RUN_LIVE_TESTS = "1"
.\.venv\Scripts\python.exe -m scripts.research_probe --source lever --config config/research_sources.local.json --yes
Remove-Item Env:RUN_LIVE_TESTS
```

If flags differ in the final implementation, document working commands instead of leaving these examples misleading. Never ship local config with private credentials.

## 18. Definition of done / claim-to-evidence matrix

| Research claim | Required evidence |
|---|---|
| Direct ATS collection works | Successful authorized live response, normalized real records, complete JD and verified apply links for each tested ATS |
| ADP and Workday are viable | Separate direct or authorized-provider evidence for each; technical access and legal permission reported independently |
| Alternatives compete with Bright Data | Same query/window, measured output quality, incremental contribution and current cost terms or actual usage |
| Keyword search works | Real filtered results, documented native/local filters and manual relevance checks |
| Employer discovery scales | Verified registry growth, discovery accuracy, measured request cost and extrapolation assumptions |
| Jobs arrive earlier | Matched-job first-observed timestamps over comparable monitoring windows; no unsupported universal lead-time claim |
| Costs can be reduced | Effective cost per 1,000 new valid unique jobs, known cost basis and sample size |
| Cross-source deduplication works | Tested canonical identity, provenance retained, measured overlap and false-merge checks |
| Bright Data is not a single point of failure | Existing app running successful authorized independent acquisition while Bright Data is disabled or controlled failure is injected |
| Legal cover exists | Written contract reviewed and approved by authorized team/counsel; cannot be established by code |

For the first team presentation, prioritize live evidence of the direct ATS path, accurate application links and complete job descriptions over the number of providers implemented. If a claim cannot be demonstrated, show the blocker rather than inventing results. Final agent summary must list changed files, commands actually executed, test results, live results vs simulations, outstanding approvals/keys and exact next steps. No unrelated refactoring, automatic merge, production deployment or paid usage by default.
