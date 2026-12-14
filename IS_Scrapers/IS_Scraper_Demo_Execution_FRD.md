# IS_Scraper — Demo execution and remediation FRD

**Version:** 3.0 | **Date:** 15 December 2026 IST | **Audience:** IDE coding agent / developer

**Repository:** `yashkr27/IS_Scraper` (private), `main`, verified remote HEAD `b80be056d868f4b48996fe66bf380cb610c900fe` (merge PR #1, 14 Dec 2026 16:22:29 UTC). [Pinned revision](https://github.com/yashkr27/IS_Scraper/tree/b80be056d868f4b48996fe66bf380cb610c900fe).

**Authority:** This standalone document supersedes earlier research POC and demo remediation instructions for the immediate team demo. Do not require the earlier Markdown files to implement this. All SHALL statements are mandatory unless explicitly conditional on external authorization, trial credits or credentials. This is an implementation task, not a request for another plan.

## 0. Agent instructions — execute, do not merely plan

1. Run `git status --short`, `git fetch origin`, `git rev-parse HEAD`, `git rev-parse origin/main`, `git log -1 --format=fuller origin/main`. Inspect changes since pinned SHA if newer. Preserve local work. Use existing feature branch if appropriate or create `research/demo-live-remediation` from reconciled HEAD. Do not force-push, merge to main, deploy, buy a subscription, or enable background billing without operator approval.
2. Read the code paths named below and existing tests before edits. Run baseline offline suite; record actual failures. Do not blindly reimplement existing adapters. Keep FastAPI, PostgreSQL, SQLAlchemy, Alembic, HTTPX and existing HTML templates. No new application, separate repo, Redis, Celery, frontend framework, cloud server, or large-scale crawler needed for demo.
3. Implement in the exact priority order in §2. Finish safe code and offline tests even if keys are missing. A missing key or employer permission is a live-test blocker, not justification for writing another unconditional `return blocked` stub. Use real transport with mock HTTP test coverage; do not fabricate provider responses or mark mocked tests live.
4. Do not spend money, use trials with automatic charges, add credit cards, or accept contracts for the operator. Existing Bright Data credits require explicit spend authorization and configured rates. Free trials require confirmation of current account entitlement, no auto-charge, quota, terms, retention and redistribution rights. Public endpoint access alone is not commercial reuse permission.
5. Deliver actual implementation, a simple UI, reproducible smoke tests, and a short evidence report. No lengthy architecture report in place of working code. Preserve legacy routes and adaptive pipeline. Keep research runs isolated from production jobs/metrics. Do not claim successful live results unless observed.

## 1. Goal and acceptance boundary

Show a real job acquisition demo in the existing repository. Three parallel acquisition channels: (A) Bright Data job boards, (B) employer ATS / career sites directly, (C) external job data APIs. All normalize into a research job, validate full JD, direct employer apply destination, freshness and query relevance, deduplicate, and present evidence. ADP and Workday coverage is mandatory; show each as separate ATS, with an explicit label distinguishing direct employer requests from licensed third-party feeds. Do not conflate provider and ATS. Direct employer access must be approved; indirect feed is the practical fallback if no approved direct board. Neither route may be mislabeled as another. No new paid subscription is required for the demo, but actual available trial credits and permissions are external prerequisites. A full live demo cannot be guaranteed without them.

### Scope and hard priorities

| Source | Required code | Live-demo condition | Cost class |
|---|---|---|---|
| Bright Data / LinkedIn | reuse actual existing adapter | authorized existing token/rate/budget/schema | existing paid usage |
| Bright Data / Glassdoor | same, independent outcome | same | existing paid usage |
| Bright Data / Wellfound | same, batch/schema verification | same | existing paid usage |
| Bright Data / Naukri | same, batch/schema verification + migration | same | existing paid usage |
| Greenhouse | existing real HTTP, harden + configure | approved employer board | no new API subscription |
| Lever | existing real HTTP, harden + configure | approved employer board | no new API subscription |
| Ashby | existing real HTTP, harden + configure | approved employer board | no new API subscription |
| Workday direct | implement bounded approved employer CXS listing + detail | permitted employer host/site | local infra only |
| ADP direct | implement bounded approved Workforce Now list + detail; MyJobs only verified authorized public contract | permitted employer career center | local infra only |
| Hirebase | real authenticated search + normalize | trial key/verified entitlement | trial or paid |
| Fantastic.jobs | real authenticated ATS feed + normalize | trial key/verified entitlement | trial or paid |
| The Jobs API | real authenticated search + normalize | trial key/verified entitlement | trial or paid |
| Own employer career pages | manual registry, permitted structured JobPosting probe | approved explicit page URL | local infra only |

For tomorrow's demo, run locally on the user's laptop. Infrastructure means existing laptop CPU/RAM, database if needed, network, time; do not provision a server. Large-scale discovery, production ingestion, and multi-day polling are out of immediate scope; report them as deferred, not completed. No blanket legal indemnity is established. Do not assert a provider license or free-tier amount until checked in operator's account.

## 2. Execution order (stop expanding scope)

| Milestone | Action | Exit criterion |
|---|---|---|
| M0 | Reconcile HEAD, baseline tests, config preflight, Naukri additive migration | reproducible baseline + DB test |
| M1 | Complete Hirebase live client and runner ingestion, run separate ADP and Workday probes if authorized | genuine jobs for both ATS or exact external blockers |
| M2 | Complete Bright Data bridge for all four boards using existing code, shared budget guards | each board actual trigger/poll/fetch path tested; authorized live smoke |
| M3 | Complete Fantastic.jobs and The Jobs API live clients | each maps real response into research pipeline; authorized smoke |
| M4 | Configure direct ATS boards and implement Workday/ADP direct paths + small permitted career-page probe | board list/detail mock tests and authorized smoke |
| M5 | Correct validation, dedup and metrics; integrate failure handling from first milestone | strict job gate, correct counts and partial results |
| M6 | Simplify UI, run full regression, prepare demo scenarios and evidence | operator can execute from UI without knowing internals |

If external prerequisites missing, continue next milestones. Do not stop all work to wait for one account. At the end distinguish `implemented_offline`, `live_verified`, `no_matches`, `blocked`, `failed`, `not_run`. Never declare entire POC complete if required live proof absent.

## 3. Verified baseline issues and files to modify

| ID | Observed at pinned commit | Required correction |
|---|---|---|
| FIX-01 | `research/providers/brightdata.py` live path returns `not_run`, no actual adapter trigger | real bridge, all four boards |
| FIX-02 | `research/benchmarks/runner.py` hardcodes LinkedIn in bridge | platform-specific source IDs + selection |
| FIX-03 | three `research/providers/*.py` searches always return blocked/not_run | real clients, bounded requests, schema and cost gates |
| FIX-04 | runner discards provider records (`per_source_jobs[...] = []`) | normalize every returned record, include in results/metrics |
| FIX-05 | `research/ats/adp.py`, `workday.py` collect unconditionally blocked | real approved-board connectors, fallback via provider |
| FIX-06 | `config/research_sources.example.json` placeholder tokens, approved=false | local real candidate registry with explicit approval |
| FIX-07 | no new migration after `0002_phase5_scheduling_and_recovery.py`; initial `ck_job_sources_platform_valid` lists three boards | additive migration for Naukri |
| FIX-08 | `classify_apply_url` labels URL patterns VERIFIED with no destination check | separate classification vs actual verification |
| FIX-09 | quality gate accepts >=15 words as complete JD | stronger evidence-based gate, do not infer completeness from length |
| FIX-10 | `metrics.py` uses posting-inclusive accepted set as headline quality | strict verified direct-form metrics separate |
| FIX-11 | baseline defaults empty, incremental-over-BD computed even if BD never collected | frozen baseline and comparison eligibility |
| FIX-12 | runner has no robust per-source exception isolation or truly shared cap | source fault containment and run-level budget |
| FIX-13 | `research.html` all nine sources checked, dry run by default, giant technical tables | simple guided source selection and live evidence |
| FIX-14 | research source readiness based on key presence / approved count, not implementation | distinguish configured, implemented, live evidence, blocked |
| FIX-15 | research routes enabled by default; live authorization is only env + boolean | local operator-only execution, authenticated if externally bound; no public live execution |
| FIX-16 | `research/config.py` max_requests_per_run allows 200, ResearchLimits only 50; max_records_per_board ignored by runner | validate consistent caps, enforce all |
| FIX-17 | provider metadata aliases wrong; BD drops raw application URLs; Python hash fallback unstable | explicit mapping, stable identity, source provenance |
| FIX-18 | fixed dated synthetic fixtures may look stale; current UI conflates simulated/live | distinct demonstration mode with clock and persistent watermark |

Primary references: `app/adapters/base.py`, `app/adapters/registry.py`, `app/api/routes/scrape.py::_scrape_live_platform`, `app/services/execution_runner.py`, `app/services/cost_estimator.py`, `app/orchestrator/budget_manager.py`, `app/registry/provider_schemas.py`, `research/contracts.py`, `research/http.py`, `research/config.py`, `research/validation/`, `research/benchmarks/`, `app/api/routes/research.py`, `app/templates/research.html`, `tests/research/`, `tests/unit/test_naukri.py`, `tests/integration/`.

## 4. Configuration and safety contract (M0)

### 4.1 Environment and local configuration

Extend `app/core/config.py::Settings` and `.env.example` without exposing secret values. Existing keys remain compatible (`BRIGHTDATA_API_TOKEN`, `HIREBASE_API_KEY`, `FANTASTIC_JOBS_API_KEY`, `THE_JOBS_API_KEY`, `ALLOW_UNVERIFIED_SCHEMAS`, four resource IDs and pricing settings). Add these explicitly validated settings:

```dotenv
RESEARCH_ROUTES_ENABLED=true
RESEARCH_LIVE_ENABLED=false
RESEARCH_MAX_RECORDS_PER_SOURCE=10
RESEARCH_MAX_REQUESTS_PER_RUN=50
RESEARCH_MAX_BOARDS_PER_ATS=3
RESEARCH_MAX_RUN_SECONDS=300
RESEARCH_HTTP_TIMEOUT_SECONDS=15
RESEARCH_MAX_CONCURRENCY=3
RESEARCH_MAX_NEW_PAID_SPEND_USD=0
RESEARCH_BRIGHTDATA_MAX_SPEND_USD=0
```

`RUN_LIVE_TESTS=1` environment flag remains required for CLI/live UI. Live must also require `RESEARCH_LIVE_ENABLED=true`, explicit run confirmation, and operator-only access. Default localhost binding. No secret strings in browser, responses, fixtures, error messages or reports. Do not read/log actual `.env` to prove credentials. Preflight reports `configured: true/false` only. Research can run offline without database; migration/integration tests use PostgreSQL as existing project requires. If exposed outside loopback, fail closed for live unless authenticated operator authorization is implemented; do not trust forwarded headers from arbitrary clients.

Use existing ignored `config/research_sources.local.json` for boards and trial configuration; add ignore rules for local keys, research artifacts, logs and recorded response bodies. Example file must stay clearly sample-only. Add schema `trial_access` keyed `hirebase`, `fantastic_jobs`, `the_jobs_api` containing `approved`, `permission_reference`, `entitlement_verified_at`, `credits_remaining`, `max_records_per_run`, `max_requests_per_run`, `billing_mode` (`free_trial` or `paid`), `auto_charge_disabled`, `max_cost_per_record_usd` (nullable; if paid required). Unknown or stale account entitlement blocks live billable calls. For demo cap is zero new paid spend; only explicitly approved free quota may run. No assumption that signup or trial is available or grants all endpoint features.

### 4.2 Request, time and credit budgets

Use a shared research `RunBudget` object (new `research/budget.py`) passed into every network path including validation/detail/poll/retry. Global request cap 50 actual HTTP attempts by default, bounded per-source by requested limit; one network attempt consumes one slot before sending, even on failure. For Bright Data asynchronous polls use a separately configured bounded poll allowance (default max 30 per execution) and count in global actual attempts; user may explicitly raise run cap for a supervised benchmark, not silently. Run separate small source batches for initial smoke tests; the default global cap of 50 attempts may be insufficient for four asynchronous Bright Data boards in one run, so preflight must flag this before execution and require an explicit cap override or split runs. Track billable credits/maximum costs separately from HTTP attempts. Each source max 10 returned records by default; no provider page size larger than remaining credit reservation. Workday/ADP detail calls count separately. Stop with partial results when cap/deadline reached. Never count local truncation as avoided vendor credits. Use monotonic clock for duration/deadline and UTC wall clock for timestamps. Cancellation must not resubmit an uncertain paid trigger. Reserve worst-case credit/cost before request, reconcile only confirmed usage; unknown outcomes retain reservation. Per-run plus per-account daily cumulative budget under a process-safe lock or transactional store, reject concurrent duplicate live run via idempotency key. Research file artifacts remain local and isolated; use existing PostgreSQL budget primitives where appropriate, or durable separate local research ledger protected against concurrent workers; do not write production cost metrics or pretend estimated cost is actual. Do not use `cost_unknown_policy=assume` for this demo. Configured cost must cover potential provider minimum/whole batch charges; if vendor cannot guarantee capped usage, skip that source. Explicitly report why.

### 4.3 Network controls

Extend `research/http.py` to support approved GET and read-only search POST. Only allow exact documented provider hosts or approved employer host, HTTPS, no userinfo, private/reserved/loopback/link-local addresses, unsafe ports, or arbitrary redirect targets. Validate DNS and every redirect (or refuse redirects on API calls). Use safe egress/connection resolution preventing DNS rebinding, reject malicious URLs, use a strict URL/path validator for tenant and IDs. Stream/cap bytes before buffering; maximum response 10 MB. Never follow external JSON URLs blindly. Disable retries on auth/permission/invalid schema; honor `Retry-After` within deadline, bound safe GET retries; never automatically retry billable searches or triggers with uncertain charge. 401/403 -> blocked credentials/permission; 429 -> rate_limited; 5xx/timeout -> failed or partial. No proxy rotation, CAPTCHA bypass, credential theft, access-control bypass, or private customer APIs. Do not crawl prohibited paths. No form submission or candidate data collection.

## 5. ADP and Workday through Hirebase (M1, first live proof)

### 5.1 Request contract

Implement `HirebaseProviderAdapter.search` in `research/providers/hirebase.py`. Official endpoint `POST https://api.hirebase.org/v2/jobs/search` (not the older GET variant). Header `x-api-key` from `Settings.hirebase_api_key`, `Content-Type: application/json`. JSON response object `jobs` array plus pagination. For mandatory coverage smoke run two separate requests, never a single combined filter that could be dominated by one ATS. Use independent source IDs `hirebase:adp`, `hirebase:workday` and exact filters:

```json
{"job_board":["workforcenow","adp"],"sort_by":"date_posted","sort_order":"desc","limit":5,"page":1}
```
```json
{"job_board":["workday"],"sort_by":"date_posted","sort_order":"desc","limit":5,"page":1}
```

For normal role search add `job_titles: [query.keyword]`, `geo_locations` list of structured city/region/country full names if reliably parsed, and `experience` from documented values when exact mapping exists. Entry level maps to `Entry`/`Junior` only after verifying current POST contract; unknown levels handled locally, no guessed native field. Do not require `keywords` AND title for broad coverage if not requested. Do not add unknown keys. Apply freshness on actual posted time locally; optionally use native documented posted-date filter only once validated. Page starting at 1; stop at total_pages, empty page or cap. Coverage smoke may use no role/location filter, explicitly labeled `Coverage check (not a role benchmark)`; never combine broad hits with filtered comparison results.

### 5.2 Normalization (replace assumed aliases)

| Hirebase response | Research mapping |
|---|---|
| `_id` (or documented `job_id` if returned in current contract) | stable vendor id, namespace `hirebase:<id>` |
| `job_title`, `company_name` | title, company_name |
| `description` | preserve complete provider text/HTML, sanitize + plain text |
| `application_link` | apply candidate; not automatically direct form or verified |
| `job_board` | original label and canonical ATS (`workforcenow`/`adp` -> adp, `workday` -> workday) |
| `locations[]` | typed city/region/country items; do not stringify array |
| `date_posted` | original posted_at if documented, date-only precision recorded |
| `job_type`, `location_type`, `yoe_range`, `expired` | employment, workplace, years evidence, active status |
| company domain or platform job ID, only if documented/actually present | provenance and employer requisition ID (do not confuse vendor ID with employer ID) |

Unknown/malformed fields: reject record with structured reason or preserve null; no broad `str(dict)` fallback. `expired=true` rejects active gate. Preserve original application link separately from canonical identity. If application_link is only available public employer URL, set job_url as well only if truly the posting; do not duplicate an unverified form as posting blindly. Do not accept record as ADP/Workday if source field is missing or disagrees. If schema mismatch, save sanitized field names/types only and fail closed; update parser based on official docs/authorized response, not speculation.

### 5.3 Operator smoke test

Add CLI `python -m scripts.research_benchmark --source hirebase:adp --live --yes --limit 5 --scenario coverage` and equivalent `hirebase:workday` (extend existing parser, preserve old args). Output acquired count, actual returned ATS, real employer/title, full JD availability, apply status, quota units and run ID. No live key available: mark blocked, continue. Valid key must reach real HTTP code path. Tests using `httpx.MockTransport`: correct method/header/body for both ATS, real-shaped `_id`/`application_link`/`job_board` fixture, mapping locations, expired, malformed, auth failure, quota, empty result, page cap; verify records reach runner. Acceptance: at least one genuine ADP and one genuine Workday listing with full description and known employer application destination through an authorized provider (strict direct-form success reported separately). If only posting links, show exactly that and record unmet hard requirement. Do not claim direct scraping by us from provider results.

## 6. Bright Data multi-board bridge (M2)

### 6.1 Reuse existing implementation, not new scraper clients

`app/adapters/base.py::PlatformAdapter` already provides `schema_status()`, `build_input(SearchSpec, RunLimits)`, `trigger(TriggerRequest)`, `poll(ExecutionHandle)`, `fetch(ExecutionHandle)`, `normalize(record)`, `estimate_cost(TriggerRequest)`. Use `app/adapters/registry.py::get_adapter(platform, settings)` (check actual keyword signature), all four enum values. Use existing client behavior and provider schemas. Extract shared bounded live transport helper from `app/api/routes/scrape.py::_scrape_live_platform` or use existing execution primitives without production aggregation writes. Do not simply invoke legacy `/scrape/trigger` internally because it persists to canonical tables and may not enforce same research caps. Keep legacy route behavior backward compatible. Return raw records plus error counts, provider execution ID and trace; use adapter.normalize on each record in bridge (avoid double normalization). No duplicate network client or extra scraping infrastructure.

Per platform: resolve schema status and input warnings, validate keyword/location/country/freshness using `SearchSpec`; if location absent use country full name only when supplied, otherwise require input for BD and return source-level invalid query. Preserve verified filter mappings; unsupported filters locally applied and shown. Use `RunLimits(limit_per_input=remaining_cap)`. Check cost with `adapter.estimate_cost(req)`; LinkedIn/Glassdoor per record; Wellfound/Naukri per execution. Reserve approved estimated maximum prior to trigger. Use trigger once; store execution handle safely, poll with bounded attempts/deadline, fetch only the existing handle, classify `ready`, `pending/running`, `failed` and timeout. Never repeat trigger after uncertain failure. If schema is unverified, block by default; allow existing explicit `ALLOW_UNVERIFIED_SCHEMAS` only with approved bounded probe and documented uncertainty. Do not claim Wellfound or Naukri verified just because enabled. For URL-only records, leverage existing documented collector/detail mode only after inspecting actual schema and pricing; if not supported return partial/URL-only, never invent descriptions. Do not scrape unsupported URL or force collector into keyword mode; Naukri and Wellfound input schemas must be verified against the configured collector and actual samples. If detail stage would exceed budget, leave partial and show reason.

### 6.2 Source selection and failure scenarios

Canonical source keys `brightdata:linkedin`, `brightdata:glassdoor`, `brightdata:wellfound`, `brightdata:naukri`. Backward-compatible `brightdata` expands all four, deduplicates explicit duplicates. Runner and source list MUST not hardcode LinkedIn only. Separate provider vs board metric and aggregate `brightdata` union. Missing token, price or schema is a source blocker, not whole-run failure. `brightdata_failure_mode=disabled/401/429/500/timeout` is deliberate simulation; zero real Bright Data HTTP calls for injected failures, `simulated=true` and requests_made=0. Live other sources may still run if authorized, mode `live_with_simulated_brightdata`, no comparison to actual Bright Data performance in that run. `none` is genuine authorized path. Do not report simulated 429 as actual outage.

### 6.3 Preserve data and identity

Update `normalized_job_to_research` to preserve original raw fields including explicit employer application URL when schema verifies it, separate job_url and apply_url, normalized country/remote/employment fields, `posted_at`, salary/experience evidence and source job id. Do not automatically assume `apply_link` or `url` is employer direct; classify and verify. Prefer actual external ID; fallback stable SHA-256 of platform, canonical identity URL, normalized employer/title/location only when enough evidence exists; never Python `hash()` across processes. Preserve source metadata without raw secrets. Same ID from different ATS employers must not collide.

### 6.4 Naukri DB regression

Add Alembic revision after `0002_phase5_scheduling_and_recovery.py`; drop existing `ck_job_sources_platform_valid`, recreate with `linkedin`, `glassdoor`, `wellfound`, `naukri`. Use exact naming convention from migration and model. Do not edit applied migrations. Upgrade fresh and existing DB, insert Naukri `JobSource`, verify all four accepted and invalid name rejected. Downgrade must explicitly refuse if Naukri rows exist or require operator-approved safe archival; no silent data deletion. Verify existing search_config and metrics constraints, fixture defaults and adapters. Research must not introduce ATS names into legacy Platform enum; separate ResearchJob model.

### 6.5 Tests

Use mock adapter for each platform: build_input -> estimate -> reserve -> trigger -> poll -> fetch -> normalize; errors, missing token, unverified schema, budget fail, duplicate source expansion, URL-only, timeout, malformed record, cost reconciliation, simulated failure zero HTTP. Actual approved run each board at most five records first (subject to existing collector minimums/charges). Report separate board counts; no all-board success from one LinkedIn result. Test Naukri persistence against PostgreSQL, not mocks only.

## 7. Fantastic.jobs and The Jobs API (M3)

### 7.1 Fantastic.jobs

Implement `FantasticJobsProviderAdapter.search` in `research/providers/fantastic_jobs.py`. `GET https://data.fantastic.jobs/v1/active-ats`; `Authorization: Bearer <FANTASTIC_JOBS_API_KEY>`. Query params (HTTPX `params` not hand-built string): `source=adp` or `source=workday`, `description_format=text`, `limit=5`, `time_frame=24h` (documented default and supported value; send explicitly). If the account rejects the window, report the exact error, do not silently broaden it. Use `title` and other exact current API reference filters for role query; validate allowed values before sending. Prefer `title` and local geography if location field syntax unverified, report effective filters. `date_posted_gte` when supported and query requests freshness; avoid treating `date_created` as posted. No need to request AI enrichments unless included in free entitlement. Cursor pagination using last id where endpoint documents it; stop on cap or empty/repeated cursor. Response expected plain array. Verify current endpoint docs and account feature access before live call. Separate source IDs `fantastic_jobs:adp`, `fantastic_jobs:workday`, optionally `fantastic_jobs:all` for explicitly selected global search. Exact filters and mode are saved in sanitized metadata.

Map `id`, `title`, `organization`, `domain_derived`, `url`, `source`, `source_slug`, `description_text`/`description_html`, `date_posted`, `date_valid_through`, `locations_normalized_structured` (`locality`, `region`, `country_code`) or `locations_normalized`/`locations_alt`, `employment_type` list, `ai_experience_level` (evidence only), `ai_work_arrangement`. Normalize `lever.co` to lever; ADP and Workday exact. `url` is posting unless explicit verified evidence of direct form. Do not populate `apply_url` as verified by default. If no supported direct-form candidate, keep employer posting and attempt authorized verification/resolution in shared validation (never fake). Do not treat AI summary as original description. Preserve posted precision and unknowns.

### 7.2 The Jobs API (not a new service called Jobcity)

Implement `TheJobsApiProviderAdapter.search` in `research/providers/the_jobs_api.py`. Existing repository and previous scope identify **The Jobs API** (`thejobsapi.com`); do not invent a Jobcity adapter. `GET https://api.thejobsapi.com/v1/jobs`; `Authorization: Bearer <THE_JOBS_API_KEY>`. For coverage smoke use separate requests with `country=US&source=adp,adp-myjobs&description=text&limit=5` and `country=US&source=workday&description=text&limit=5`. `adp-myjobs` is present in the current documented source catalog; normalize it to ADP and preserve the raw product label. Recheck catalog if API rejects it. Use `q=query.keyword` or `title=query.keyword` (title-first for role benchmark), `state` or `city` only if applicable to supported country and unambiguously parsed; supported search countries listed in reference US, CA, GB, AU, DE (verify current account coverage). India unsupported -> explicit blocker, not silently change to US. `description=text` is correct for `/v1/jobs`; `description_format=text` is for `/v1/active-ats` feed, not search. `window` refers to first collection, not employer posting; use local posted-date filter. Continue with opaque `next_cursor` until null, cap, deadline or repeated cursor; empty page with nonnull cursor is not end. Response is a JSON object with `jobs` array and nullable string `next_cursor`; schema mismatch fails closed. Source IDs `the_jobs_api:adp`, `the_jobs_api:workday`, `the_jobs_api:all`. Map `id`, `title`, `organization`, `url` (posting), `apply_url` (nullable separate application candidate), `source`, `board`, `description_text`/`description_html`, `posted_at`, `first_seen_at`, `updated_at`, `status`, `valid_through`, `expired_at`, structured `locations[]` (`label`, `city`, `province`/`state`/`region`, `country`), `remote`, `work_arrangement`, `employment_types[]`, and documented derived experience. The search response uses `posted_at`, not the feed field `date_posted`; never substitute `first_seen_at`. Explicit expired status rejects active gate. Preserve employer and ATS identity. Only an independently verified direct link qualifies; do not assume posting is form or that source-provided apply_url is already verified.

### 7.3 Shared paid-provider runner behavior

All three clients should use same `search(query, limits, *, allow_live, ats_filter, budget)` pattern with backward-compatible defaults, `CollectionResult(stats, records)`, and per-provider explicit normalizer. In `run_controlled_benchmark` replace unconditional `per_source_jobs=[]` with normalization of records, update normalized_count, per-source cost metadata and all_jobs. Catch record-level errors independently, preserve partial records. No credit wasted by automatic fallback search across all providers; only explicitly selected providers run. Optional authorized fallback chain for ADP/Workday: Hirebase first, then Fantastic.jobs, then The Jobs API if no usable results or blocked, each with independently approved quota; show actual route. Do not auto-charge when free credits run out. A controlled comparison runs each selected source (no adaptive early stop); a fallback run stops on target and is not a fair benchmark. UI must label modes differently.

Tests for both providers: method, endpoint, auth, parameters, correct response envelope/pagination, absent JD/URL, wrong ATS, multiple locations, rate limit, key missing, no credits, actual response integration into runner, source failure isolation. Use trial account smoke per ATS at most five records. Print only actual observed results; don't commit full third-party data unless terms allow. If provider requires paid tier for descriptions, record unmet requirement instead of buying. Trial entitlements differ by account and date; do not hardcode advertised free credit counts.

## 8. Direct employer acquisition (M4)

### 8.1 Employer registry: actual URLs, not example tokens

Do not implement internet-scale discovery before the demo. Find candidates from existing employer posting URLs, official career pages, or vendor records whose use is permitted. Obtain genuine board URLs from employer sites and verify employer association. Build `scripts/research_preflight.py` and a local registry workflow. The preflight must read `config/research_sources.local.json`, validate every entry, report each board's approval state, and never send network requests by default. Seed a candidate list of at least 3 real companies for each of Greenhouse, Lever, Ashby, Workday and ADP, without claiming approval. Record source URL, employer, ATS, board identifier and discovery evidence. If no candidate can be verified, leave that ATS empty and report the exact blocker; do not use invented tokens. Live use requires operator-approved employer scope and a nonempty permission reference. The agent must not mark `approved=true` solely because a URL is public. Start with one approved board per ATS, up to three when explicitly selected. A restricted or empty board is not an integration failure.

Extend `research/config.py::BoardEntry` with optional `host`, `tenant`, `site`, `product` (`workforce_now`, `myjobs`), `career_center_id`, `locale`, `language`, and `permission_reference`; enforce conditional fields via Pydantic validators. Keep existing `board_token`, `company_name`, `company_domain`, `region` and `career_url`. For Greenhouse/Lever/Ashby token from the actual career page. For Workday derive host, tenant, site from verified career URL; for ADP preserve `cid`, `ccId`, `jobId`, product distinction. Validate canonical `source_id` uniqueness. Registry candidate detection must not issue arbitrary HTTP requests or silently approve candidate sources. Add source readiness endpoint fields for approval, board count and next action. Use current `research/discovery/ats_detection.py` and `registry.py` rather than another registry implementation. Do not make automated discovery a prerequisite for a small authorized demo.

### 8.2 Greenhouse, Lever, Ashby — keep actual existing clients

| ATS | Official list endpoint | Description | Apply candidate |
|---|---|---|---|
| Greenhouse | GET `https://boards-api.greenhouse.io/v1/boards/{token}/jobs?content=true` | `content` | `absolute_url` is employer posting, not automatically direct form |
| Lever | GET `https://api.lever.co/v0/postings/{site}?mode=json&skip=0&limit=10` (EU: `api.eu.lever.co`) | description + lists + additional sections | `applyUrl`, separate `hostedUrl` |
| Ashby | GET `https://api.ashbyhq.com/posting-api/job-board/{name}` | `descriptionHtml`, `descriptionPlain` | `applyUrl`, separate `jobUrl` |

Reuse `research/ats/{greenhouse,lever,ashby}.py`; bound requests and records, validate response, handle malformed items, preserve true `publishedAt`/`createdAt` where documented. Greenhouse `updated_at` is not posting date, so `posted_at=null`. Apply strict freshness rule (§9). Board-wide listing is not global ATS search: collect bounded jobs from approved employer boards then filter locally. Do not claim first N board records are exhaustive matches. Show partial coverage if truncated. For a meaningful role search, allow explicit bounded scan cap larger than display cap only for free/authorized boards; default 50 records max per approved board and global run cap, while returning at most 10 normalized rows per source by default. Record scanned vs returned, not confuse local filtering with provider-side filtering. Keep native supported filters only where verified. Live proof: real job, complete JD source evidence, employer application URL, verified destination status. Do not apply to jobs.

### 8.3 Direct Workday (employer-specific, unofficial public-facing CXS)

Implement `WorkdayAdapter` in `research/ats/workday.py` instead of the unconditional blocker. Direct execution only on exact authorized employer career host. Workday has no established global unauthenticated search of all employers. CXS is observed from public career sites, not a stable official third-party aggregation contract. Do not promise universal compatibility. No workaround for authentication, rate limits, anti-bot controls or denied access.

Inputs: approved board, `host` such as `<tenant>.wdN.myworkdayjobs.com`, `tenant`, `site`, actual `career_url`, employer name. Extract and validate each against the authorized record. Reject arbitrary URLs and traversal; only exact approved host is allowed. Do not guess tenant/site from company name. Use public-facing request pattern only after checking actual site terms and network contract for the authorized board:

```http
POST https://{host}/wday/cxs/{tenant}/{site}/jobs
Content-Type: application/json
Accept: application/json
```

```json
{"appliedFacets":{},"limit":10,"offset":0,"searchText":"Python Developer"}
```

- Listing expected JSON object with `jobPostings` array and `total` when supplied. Limit <=20 (observed endpoint constraint), offset starts 0. Only use actual supported searchText; do not fabricate facet IDs. Coverage smoke can use empty searchText. Do not force generic Workday keywords to match; final local relevance check.
- For each returned `externalPath` matching safe `/job/...`, GET `https://{host}/wday/cxs/{tenant}/{site}{externalPath}`. Reject paths with traversal, external hosts, query injection or unapproved redirects. Do not duplicate `/job` prefix. Each detail consumes request budget. Stop when cap reached. If list succeeds but detail fails, record partial listing, do not count as usable.
- Detail expected `jobPostingInfo`: `jobDescription`, `jobReqId` (or documented stable job ID), `title`, `location`, `additionalLocations`, `startDate`, `timeType`, `externalUrl`, `canApply` when available. `jobDescription` HTML is original description evidence. Preserve requisition ID and board namespace. Parse date with documented semantics; `postedOn` relative text and unknown `startDate` semantics are not exact timestamps; record precision and provenance, not fabricated times. Set `is_active=false` if explicit `canApply=false`/closed response. Public job posting URL from `externalUrl` if verified or actual career URL joined with externalPath according to observed site route; only explicit application action or verified employer form qualifies for strict direct form. Do not append `/apply` by assumption.
- Handle per-tenant variation as schema mismatch with a diagnostic, not a guessed parser. Return blocked on authorization denial; never use proxy tricks. Supported region/site must be explicitly configured. `source_id=workday:<host>/<site>`, `acquisition_provider=direct_ats`, `source_platform=workday`.

Tests: approved vs unapproved host, POST body, list/detail URL, missing description, missing external path, rejected redirect, closed requisition, request cap, partial result, duplicate requisition across tenant namespaces, zero results. Use synthetic fixtures clearly labeled. Run one authorized employer smoke if operator approval exists. If direct unavailable, show licensed vendor Workday route (M1/M3) separately; do not present fallback as direct scraper success.

### 8.4 Direct ADP Workforce Now (employer-specific career center)

Implement `AdpAdapter` in `research/ats/adp.py`. Separate `workforce_now` and `myjobs` products; do not treat one as the other. ADP's official customer Job Requisitions API uses customer authorization and is outside tomorrow's uncredentialed employer-public probe. Public-facing career center JSON patterns below are third-party observations, not official general aggregation APIs. Verify contract against an authorized employer's actual public career page before any live probe. No customer OAuth or login impersonation. No bypass of restrictions.

Approved board fields: employer name, public `career_url`, `cid` from real employer career link, `ccId` from same link, locale/language, `product=workforce_now`. Do not guess UUID or enumerate tenant IDs. Use exact public host `workforcenow.adp.com`; request only approved career center and approved resource paths. Observed list/detail pattern:

```http
GET https://workforcenow.adp.com/mascsr/default/careercenter/public/events/staffing/v1/job-requisitions?cid={cid}&ccId={ccId}&lang={lang}&locale={locale}&$top=10&$skip=1
GET https://workforcenow.adp.com/mascsr/default/careercenter/public/events/staffing/v1/job-requisitions/{itemID}?cid={cid}&ccId={ccId}&lang={lang}&locale={locale}
```

Use HTTPX params encoding. `$skip` observed one-based; use actual `meta.totalNumber`/sequence and stop on repeated ids/empty/record/request cap. Expected listing object `jobRequisitions` array, `meta`. Validate actual envelope. Fetch individual detail with safe `itemID`, check returned identity matches listing. Map `requisitionTitle`, `itemID`, `clientRequisitionID`, `requisitionDescription`, `requisitionLocations` (e.g. `nameCode.shortName` or actual nested city/region/country), `ExternalJobID` when present, and documented publication/closure fields. Employer from registered board, not arbitrary fallback. `itemID` identifies detail endpoint; `ExternalJobID` may identify browser posting. Never substitute one for the other without actual evidence. A known public browser link pattern is `https://workforcenow.adp.com/mascsr/default/mdf/recruitment/recruitment.html?cid={cid}&ccId={ccId}&jobId={ExternalJobID}&lang={lang}`. Build only if actual ID and board evidence present; validate destination; posting link is not automatically direct application form. If detail envelope differs, adapt only from documented/authorized sample. Unknown publication date remains null. Closure/empty skeleton not accepted as active job. Namespace IDs by employer cid/career center. `source_id=adp:workforce_now:<cid>:<ccId>`.

MyJobs: implement explicit product detection, separate connector interface and blocked status with reason unless the actual authorized public read-only contract has been verified. Do not copy internal role headers, impersonate a user/manager, extract session tokens outside their intended use, or bypass access checks. If public MyJobs contract is genuinely documented and approved, implement bounded public listing with real schema; otherwise use provider-supplied ADP MyJobs records from M1/M3. Do not mark MyJobs direct complete based on Workforce Now. For immediate demo, at least ADP Workforce Now direct implementation with offline contract tests is mandatory; ADP live proof can be provider fallback. This distinction is explicit, not a loophole to claim direct live success.

Tests: separate products, correct query parameter names, employer scope, one-based pagination, listing/detail IDs, missing `ExternalJobID`, detail mismatch, empty/closed, permission blocked, rate limit, cap, no auth bypass. Test both direct ADP and licensed indirect provenance. Run bounded authorized smoke if approved. Record the actual employer, request count and result evidence.

### 8.5 Direct non-ATS company career pages

A small additional path, not a global search engine. Extend `research/discovery/ats_detection.py::extract_job_posting_jsonld` or add `research/ats/careerpage.py` using existing parsing utility; add `SourcePlatform.CAREERPAGE` and `AcquisitionProvider.DIRECT_CAREERPAGE` only in research schema. Accept only manually registered approved exact employer career URLs with permitted access. If page is a list of explicit public job-detail links/sitemap, follow only allowlisted same-employer paths within cap, no recursive crawl. Extract `schema.org/JobPosting` from JSON-LD arrays or `@graph`, `title`, `description`, `hiringOrganization`, `jobLocation`, `datePosted`, `validThrough`, `identifier`, `url`, `directApply` boolean. A true directApply flag is source assertion, not independent verification. Full description and destination still need §9. If JavaScript-only, no public structured data, login, anti-bot or terms restriction, show unsupported/blocked rather than build browser fleet. No new infra. Test multiple JSON-LD graphs and false directApply. Do not spend the demo window on generic crawler or company discovery at scale.

## 9. Unified validation, identity and evidence (M5)

### 9.1 Schema changes and data contract

Extend `research/contracts.py::ResearchJob` additively; preserve fields in legacy app and research API. Include `original_source_label`, `source_url`/`job_url`, `apply_url` (actual candidate), `apply_url_type`, `apply_verification_status`, `apply_verification_evidence`, `last_verified_at`, `is_active`, `posted_at_precision` (`datetime`, `date`, `relative`, `unknown`), `posted_at_source`, `description_status` (`full_source`, `partial`, `unknown`), `description_evidence`, `workplace_type`, `source_requisition_id`/`employer_requisition_id`, `experience_evidence`, `experience_confidence`, `locations[]`, `first_discovered_at`, and `data_mode` (`live`, `dry_run_synthetic`, `recorded_live`). Preserve nullable values. `acquisition_provider` = who collected/delivered; `source_platform` = original ATS/job board. `source_id` = unique collection stream/board. All dates serialized UTC ISO 8601; date-only precision not used as exact minute latency. Unknown never becomes zero, free, fresh, or verified. Separate raw artifact only if licensed, scrub keys/PII, never expose third-party raw payload to UI unnecessarily.

### 9.2 Quality gate (non-negotiable)

Current `classify_apply_url` reports VERIFIED by pattern matching; fix. Classification may yield candidate `direct_form`, `employer_posting_with_apply`, `aggregator_only`, `unknown` but must start `unknown` verification unless actual evidence already recorded. `verified` requires an authorized, bounded destination inspection, correct employer/job identity and active application action/form. Distinguish `direct_form` vs employer posting with Apply button; follow explicit, approved candidate action to application form only if safe and permitted. Verify source-specific URL/job ID and final host. HTTP 200 alone is insufficient; identify active posting/form evidence, expired/closed, generic careers home, sign-in-only aggregator, missing job identity, redirect to wrong role, login/CAPTCHA or unknown status. Do not submit forms, solve CAPTCHAs, sign in or collect applicant data. If JS-only page cannot be verified safely in HTTP, mark unknown; optionally operator manually opens and confirms same-job form and records timestamp, final URL and evidence; label `manual_verified`, never count it as automated verification. Untrusted URLs must pass SSRF controls (§4). Use textContent to display JD; don't inject raw third-party HTML. Preserve required identity query/hash parameters and original URL; only strip confirmed tracking params for dedup key, not link destination. `ashby_jid`, ADP `cid`/`ccId`/`jobId`, Greenhouse `gh_jid`, route fragments may be essential; do not drop by generic rule. Expand aggregator host checks incl. subdomains, Naukri and Wellfound; don't infer arbitrary domain is employer.

Full JD: preserve original source full-description field (or complete listing+detail content). Use structural evidence/official field provenance, reject null, teaser, error, sign-in/closed page text, truncated summary or generated synopsis. No fixed word threshold proves completeness. Fifteen words alone never qualify. A short genuine source full description can remain `unknown` until inspected; do not reject legitimate short listing just on length. Document verification type (`source_full_field`, `manual_review`, `partial`). Quality accepted strict = nonempty employer/title, complete source JD with evidence, correct active application form verified, appropriate relevance and freshness. Employer posting with verified apply action gets separate relaxed metric; aggregator-only and unknown destination excluded from strict count. Do not lose rejected data; keep reasons for debugging. User can view collected non-strict jobs, clearly labeled.

### 9.3 Relevance, freshness and experience

- Query supports keyword, city/location, country, remote_only, experience level or years bounds, freshness hours. Add missing research fields additively. For broad coverage test allow `keyword=null` only in explicit `scenario=coverage` (change query schema to validate conditional); no silent weakening of role query.
- Normalize country ISO alpha-2 and typed locations, not substring alone. Unknown country must not satisfy strict country filter. City/region/country matches require same location item; remote means confirmed workplace remote and geography eligibility where supplied. Unknown remote doesn't satisfy remote_only. Preserve existing legacy filters city, country, last_24_hours, freshness_hours, remote_only and adaptive behavior.
- Experience: prefer explicit required years and documented seniority evidence; title heuristics do not override contradictory JD (e.g. Junior + 5 years). Distinguish minimum from range, `2+` is not capped at 2. Unknown stays unknown and excluded from strict requested level. Avoid conflating years for unrelated skills. Keep evidence and confidence. Entry level max 2 years, internship separate; do not claim NLP accuracy until evaluated.
- Freshness: if cutoff requested, missing or imprecise original posting time that cannot establish inclusion is `unknown_posted_at` and excluded from strict fresh results. Date-only precision can establish freshness only when entire possible date interval is within window. Do not substitute scraped/updated/ingested timestamp. No date filter requested -> show unknown posted date without falsely labeling fresh. Reject future implausible dates; do not calculate negative lag. Report freshness unknown rate separately. Provider ingestion window is not original posting window.

### 9.4 Dedup and benchmark metrics

Reuse `research/benchmarks/dedup.py` and `metrics.py`; inspect actual canonical-key algorithm. Employer/domain + requisition + tenant identity first, then verified canonical URL, then conservative normalized employer/title/location similarity with review for uncertainty. Never merge distinct jobs solely because title matches. Retain all observations and protect verified non-null fields from null/partial overwrites. Source filtering must match observations, not just selected canonical winner; use matched observation metadata for source-specific view. Use same resolved canonical identity in benchmark sets and dedup pipeline. Snapshot baseline B from prior eligible live research run(s) at start or explicitly declare B empty for first run; don't mix synthetic and live. Record baseline ID/hash and query cohort. Compute metrics after all selected sources reach terminal status; comparisons use same query, limits, authorization and time window. Source runs with no valid baseline are clearly `not_comparable` where applicable.

```
V_s = set of canonical strict valid relevant job identities delivered by source s
N_s = V_s - B
new_unique_s = |N_s|
exclusive_s = |N_s - union(N_other for other executed comparable sources)|
incremental_over_BD_s = |N_s - union(N_bd for all successfully measured selected BD boards)|
effective_cost_per_1000_s = 1000 * attributable_cost_s / |N_s|
```

If Bright Data is disabled/failed/not_run, incremental-over-BD = null (not measurable), not all direct jobs incremental. If partial BD board baseline, label comparison partial and identify boards. Unknown costs or zero denominator -> null. Actual, estimated, reserved and free trial credits shown separately; no fake zero cost on blocked calls; actual no-charge trial != paid pricing. Local infra not included in API fee, label `provider fee only`. Distinguish actual HTTP requests from injected fault and estimated count. Metrics per source: raw fetched, normalized, unique, accepted strict, verified posting-only, rejected/partial, duplicate count, provider fee, credits, latency, median/p95 discovery lag on eligible exact timestamps, sample size and unknown rate. `complete_jd_rate` from completeness evidence, direct-form rate from verification, not URL pattern. No percentage for 0 denominator. Separate broad coverage smoke from role benchmarks. Report snapshot mode, run ID, query, cap, time, source statuses and failures. Do not claim superiority, scale or reliability from a tiny smoke test. Multi-day observation is deferred; not fabricated.

## 10. Research runner and API contracts

### 10.1 Run orchestration

Extend `research/benchmarks/runner.py::run_controlled_benchmark`; source IDs expand into independent execution units (provider+ATS/board). Canonical IDs: `greenhouse`, `lever`, `ashby`, `workday`, `adp`, `careerpage`, `brightdata:linkedin`, `brightdata:glassdoor`, `brightdata:wellfound`, `brightdata:naukri`, `hirebase:adp`, `hirebase:workday`, `hirebase:all`, `fantastic_jobs:adp`, `fantastic_jobs:workday`, `fantastic_jobs:all`, `the_jobs_api:adp`, `the_jobs_api:workday`, `the_jobs_api:all`. Existing bare provider IDs expand to `:all` unless explicit ATS targets; old `brightdata` expands all 4. Stable order, reject unknown, dedup duplicate selection. Each source resolves readiness and shared budget, calls real adapter, normalizes each record, validates, contributes to shared result. All independently runnable sources complete in comparison mode even if one fails. Bounded concurrency optional (max 3); budget reservations atomic, do not exceed account quota. Catch expected errors plus unexpected `Exception` at source/record boundary, redact details and log request ID; propagate cancellation. Persist partial results after each source and on failure. No broad exception swallowing that claims succeeded. Distinguish `succeeded`, `no_matches`, `partial`, `blocked`, `failed`, `timed_out`, `rate_limited`, `not_run`, `cancelled`. Top-level run status `completed`, `partial`, `blocked`, `failed`, `cancelled` based on outcomes; all blocked must never display successful acquisition. Zero matching but technically successful is distinct from source error. Never route live to synthetic silently. `dry_run_synthetic` must perform zero external HTTP, including DNS and URL checks; fixtures use explicit fixed clock or generated relative synthetic timestamps, no real link verification. `recorded_live` replay only from actual permitted captured run, show original capture date and evidence, not live now.

Keep research data isolated. Existing local JSON artifact storage acceptable for immediate local demo; write atomically (temp file + os.replace), restrict access, sanitized run metadata, no arbitrary path input. No production adaptive metrics pollution. If durable local background execution added, recover interrupted runs as partial/not_run rather than re-triggering paid executions. Avoid adding new infrastructure. For localhost single process, use async task registry with persistence and bounded cancellation; if process restarts, terminalize stale run safely. Avoid serverless filesystem assumptions: target local laptop, no deployment requirement. Do not leave public research live controls enabled. Use typed Pydantic response models for Swagger; maintain old callers.

### 10.2 API endpoints (existing `/api/v1/research`)

| Method/path | Contract |
|---|---|
| GET `/sources` | grouped readiness, provider, ATS, implemented/configured/approved, live verification status, blocker, next action, cost category, quota availability (no secrets) |
| POST `/runs` | existing synchronous compatibility route remains; validates and runs bounded execution, returns persisted terminal/partial result; live guards 403; use async endpoint for long UI runs |
| POST `/runs/start` | new async entry, HTTP 202 + `run_id`, `status`, `status_url`, idempotency key; no detached paid trigger before reservation persisted |
| GET `/runs` | recent runs, mode, status, timestamps, filters, compact counts |
| GET `/runs/{run_id}` | run status/progress, source outcome list, summary, detailed metrics, evidence mode |
| GET `/runs/{run_id}/jobs` | pagination `limit=1..200`, `offset>=0`, optional `source`, `quality=strict|posting|all`, `relevant_only`; preserve existing behavior where appropriate, document strict semantics |
| GET `/runs/{run_id}/report?format=json\|csv\|markdown` | sanitized export incl. run id, mode, statuses, counts, budgets and blockers; no raw descriptions unless permitted |
| POST `/runs/{run_id}/cancel` | request cooperative cancellation, no repeat trigger, report paid uncertainty |

New request fields additive to existing `ResearchRunRequest`; no breaking removal. Example exact demo request (operator must enable live and approve actual sources before use):

```json
{
  "scenario": "coverage",
  "keyword": null,
  "location": null,
  "country": "US",
  "experience_level": null,
  "freshness_hours": null,
  "remote_only": false,
  "sources": ["hirebase:adp", "hirebase:workday"],
  "limit_per_source": 5,
  "dry_run": false,
  "confirm_live": true,
  "brightdata_failure_mode": "none",
  "execution_mode": "compare",
  "idempotency_key": "operator-generated-unique-value"
}
```

For role query `scenario=role_search`, keyword nonblank <=200, location optional <=200, valid country code, experience enum/null, freshness 1..720/null, `remote_only` bool. Default demo mode dry_run=true, limit=5; enforce configured caps even if UI sends larger values. Validate conflicting fields (e.g. source selected twice dedup, unsupported country source-blocked, live failure injection explicitly labeled). `confirm_live` never overrides server config or budget. Require explicit idempotency for live; 409 same key different payload; same key same payload returns existing run. 422 invalid inputs; 403 live guard; 404 disabled/missing run; source-level blocker in valid run not HTTP 500. Never send secret keys in body. Add progress fields `total_sources`, `completed_sources`, `current_sources`, per-source `status`, `fetched`, `accepted_strict`, `message`, sanitized `blocker_code`, `next_action`. Run status JSON example (illustrative empty skeleton, not measured):

```json
{
  "run_id": "<generated>",
  "mode": "live",
  "status": "running",
  "progress": {"total_sources": 2, "completed_sources": 0},
  "summary": {"raw_count": 0, "unique_count": 0, "strict_usable_count": 0, "posting_only_count": 0, "rejected_count": 0, "duplicates_removed": 0},
  "metrics": {"sources": [], "pairwise_overlap": []},
  "budget": {"new_paid_spend_limit_usd": 0, "actual_cost_usd": null}
}
```

Generate FastAPI OpenAPI from typed models; verify `/docs` and `/openapi.json` cover all new request/response fields. Do not create a separate Swagger file unless needed for test snapshots. Keep `X-Request-Id` and current legacy endpoints unchanged. Test API using ASGITransport and temporary research artifact directory. No public secret endpoints.

## 11. Demo UI — replace complexity with guided workflow (M6)

Modify existing `app/templates/research.html` (not separate frontend). Maintain current dark theme and main dashboard navigation. Desktop first, responsive mobile. Use actual APIs; no hardcoded metrics, fake charts, fake success. Default screen should answer: **Where are jobs coming from? Can we see real jobs? Which sources are working?** No jargon-heavy tables before first search. Four tabs with progressive disclosure.

### 11.1 Acquire jobs (default)

- Header: `Job Acquisition Lab` / `InterviewSurge · Research POC`. Data mode prominent: `Offline sample data` vs `Live collection` vs `Recorded live results`. Default offline safe; select live explicitly and show authorization/credits. If live unavailable, show preflight next action, not a silent dry-run fallback.
- Preset buttons: `Find ADP & Workday jobs` (coverage smoke, selects available authorized Hirebase/Fantastic/The Jobs API and approved direct boards; no automatic paid fallback without approval), `Direct employer jobs` (Greenhouse/Lever/Ashby + approved ADP/Workday), `Compare with Bright Data` (four board toggles), `Simulate Bright Data failure` (advanced scenario; clearly simulated). Presets populate form and source selection, never auto-run.
- Controls: role, location/country, experience, freshness, remote toggle; coverage mode says role filters disabled unless operator switches to role benchmark. Default role search Python Developer / US / all experience, limit 5. Show one line of query and whether native vs local filters; no excessive form fields. `Advanced` expands record limit, failure mode, cost cap details, technical source options. All source selections explicit, blocked entries visible but not auto-selected.
- Three cards: `Job boards via Bright Data` (LinkedIn, Glassdoor, Wellfound, Naukri), `Direct employer ATS / career sites` (Greenhouse, Lever, Ashby, ADP, Workday, own careers), `Job data APIs` (Hirebase, Fantastic.jobs, The Jobs API). Status plain language: Ready to test / Live verified / Needs key / Needs approved employer / Needs authorized credits / Incomplete / Unavailable. Display actual `source_platform` separately from provider, distinguish ADP/Workday direct vs provider feed. Only current readiness from backend, not marketing claims. One `Run collection` primary button. Live button disabled if no runnable source or missing approval; show exact action. Confirm live with selected sources, worst-case credits/cost, and explicit operator consent. No all-9 default live execution.
- On run: show progress by source (Waiting, Collecting, Checking jobs, Done, Blocked), counts and concise error/action. Poll status using run ID; bounded backoff, no duplicate submissions, cancellation. Partial results visible; one failure does not wipe results. Network/server error clear and retry does not duplicate paid trigger.

### 11.2 Collected jobs (primary evidence)

Display cards/list (not seven wide columns) with title, employer, location, experience, posted date or unknown, source and provider route, status. Filters: all, ADP, Workday, Bright Data, Direct ATS, provider, strict verified only, posting-only, rejected (advanced). Default show all collected with clear quality status; strict filter explicit. Show full original JD via expandable drawer with readable text, evidence/experience details, source observations. Two different buttons: `View employer posting` and `Open verified application` only if verified; `Open unverified application candidate` secondary with warning when present. Do not mislabel posting as direct form. Link opens new tab `noopener noreferrer`; validate URL, render text safely. Show recorded data capture date, live status, rejected reason. Paginate, empty state distinguishes no matches, no sources, blocked and failures. No fake rows. Click row reveals `Acquired through: Hirebase → ADP → Employer`, or `Direct Workday → Employer`, etc.

### 11.3 Compare sources

Default 4 headline metrics: real jobs collected (raw), unique jobs, strict usable jobs, duplicate count. Below concise per-source table: source, status, collected, strict usable, cost/credits, next action. Distinguish zero vs unknown. ADP/Workday actual live counts separate; show coverage smoke as separate cohort. `Advanced metrics` collapsible includes original overlap, freshness, cost/1000, schema/permission matrix, report export. Don't display comparison increment where BD baseline absent. Source failure clearly shown, not as zero efficiency. Export evidence from actual run, no fabricated fixture totals.

### 11.4 How it works

Simple 3-channel diagram followed by common pipeline. Text: Employer publishes vacancy; Bright Data retrieves boards; direct employer ATS uses public approved employer API; data providers supply indexed jobs (including ADP/Workday); normalize → validate → deduplicate → compare. Add clickable source explanation (what input, endpoint family, result, cost category, limitation). Current research uses isolated storage, production adaptive engine remains unchanged. Do not imply the new research pipeline has been merged into daily ingestion. Keep technical diagnostics collapsed. Include a short speaker note: `ATS is the system where an employer manages vacancies; provider is how we acquire them.`

### 11.5 UI acceptance

- From fresh launch, operator can select ADP/Workday preset, see which paths are available, run authorized coverage, open a real JD and employer application candidate in <=3 navigation actions after run completes. Show actual strict verification status.
- Operator can select Bright Data all four boards, see distinct per-board outcomes, and run direct-only without token; a blocked source does not disable unrelated ones.
- All missing credentials/approvals explain exact config key or board action. No console JS errors, no unhandled promises, no secret output, no unescaped HTML. Loading, blocked, partial, empty, complete and cancelled states tested. Existing dashboard `/` still works. Test actual browser behavior locally if available (not just checking HTML substring); otherwise report browser test not executed.

## 12. Exact operator setup and demo script

Agent shall update README with tested commands for Windows PowerShell. Existing project dependency setup remains; don't add paid services or require new infrastructure. Example sequence (commands must be implemented and tested by agent; don't claim these new flags work before implementation):

```powershell
git status --short
git fetch origin
# Activate existing .venv; install existing requirements if needed
.\.venv\Scripts\python.exe -m pytest -m "not live and not integration" -q
.\.venv\Scripts\python.exe -m scripts.research_preflight
# Configure ignored local source file and .env; no keys in shell history / chat
# Run legacy DB migrations against local test DB after backup and verify target
.\.venv\Scripts\python.exe -m alembic upgrade head
# Operator only, after verified permissions/quota and configured caps:
$env:RUN_LIVE_TESTS = "1"
$env:RESEARCH_LIVE_ENABLED = "true"
.\.venv\Scripts\python.exe -m scripts.research_benchmark --source hirebase:adp --live --yes --limit 5 --scenario coverage
.\.venv\Scripts\python.exe -m scripts.research_benchmark --source hirebase:workday --live --yes --limit 5 --scenario coverage
.\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8080
# Open http://127.0.0.1:8080/research
# After demo stop server; turn off live authorization
Remove-Item Env:RUN_LIVE_TESTS -ErrorAction SilentlyContinue
Remove-Item Env:RESEARCH_LIVE_ENABLED -ErrorAction SilentlyContinue
```

Use provider keys only in local `.env`: `HIREBASE_API_KEY`, `FANTASTIC_JOBS_API_KEY`, `THE_JOBS_API_KEY`; existing `BRIGHTDATA_API_TOKEN`. Operator checks dashboard entitlement and trial terms. Official signup/docs: Hirebase https://www.hirebase.org/products/job-data-api ; Fantastic.jobs https://dashboard.fantastic.jobs/ ; The Jobs API https://thejobsapi.com/ . No requirement to open every account before working: implement all and start with Hirebase (two separate ATS smoke calls). Trial availability, credits and terms must be verified live in account; no promise of no-charge if account changes. Store evidence only where license permits.

Suggested screen-sharing sequence, with exact truthful message:

1. Show three acquisition channels; explain source vs acquisition provider. Select `Find ADP & Workday jobs`. Run approved available paths. Open actual ADP and Workday result/JD, click employer link, show strict/direct vs posting status. If no result from Hirebase, show exact blocker and optionally run separately authorized alternative. If direct not approved, explain that vendor feed is indirect.
2. Select `Direct employer jobs`, run approved Lever/Ashby/Greenhouse boards. Show jobs collected without Bright Data, direct form evidence, full JD. Workday/ADP direct result only if actually observed. No mock claims.
3. Select `Compare with Bright Data`, choose all four existing boards + same query and available approved sources. Run within approved existing budget. Show distinct actual per-board counts, overlap and cost; if BD not authorized, comparison is not measured. Do not present synthetic as actual.
4. Run `Simulate Bright Data failure` (offline or explicitly approved live others); say `we deliberately disabled Bright Data in this experiment`, not actual outage. Show other sources remain runnable and result provenance.
5. Open compare tab: explain raw → unique → strict usable, which are blocked, what remains before production. If internet unavailable, replay a previously captured authorized live run with capture timestamp or use offline demonstration clearly labeled. Never substitute it silently.

## 13. Acceptance-test matrix and delivery report

| Test ID | Mandatory verification | Pass criterion |
|---|---|---|
| T01 | Existing offline regression | actual command result, no new regression |
| T02 | PostgreSQL migrations incl. Naukri | upgrade + real inserts for all four; invalid platform rejected |
| T03 | Hirebase ADP & Workday transport | mock contract tests + authorized separate live smoke if available |
| T04 | Hirebase schema mapping | `_id`, application_link, job_board, locations, expired correctly mapped |
| T05 | Bright Data four-board execution | each real adapter path invoked in mock tests; actual authorized per-board smoke, separate status |
| T06 | Bright Data failure injection | 0 actual HTTP, other independent sources continue |
| T07 | Fantastic.jobs transport | bearer, source, description_format, bounded page/cursor; authorized smoke |
| T08 | The Jobs API transport | bearer, source, description=text, country, next_cursor incl. empty page; authorized smoke |
| T09 | Paid provider records ingested | actual mock responses normalize and appear in API/metrics, not discarded |
| T10 | Workday direct list/detail | approved host only, body/path, JD, identity, caps, actual authorized smoke if approved |
| T11 | ADP Workforce Now direct | approved cid/ccId, list/detail, itemID vs ExternalJobID, actual authorized smoke if approved |
| T12 | ADP MyJobs explicit distinction | separate status/path, no guessed token/role bypass, no false direct claim |
| T13 | Direct ATS free paths | Greenhouse/Lever/Ashby real clients, approved-board smoke and correct posted semantics |
| T14 | Careerpage structured data | approved page only; directApply flag not verification |
| T15 | Run fault isolation | one provider throws; remaining sources return results and persisted partial run |
| T16 | Global budget and retries | no cap exceed across boards/concurrency/details; unknown/denied costs block, no resubmission |
| T17 | URL verification | syntactic URL alone not verified; wrong job/expired/redirect/SSRF rejected |
| T18 | JD completeness | teaser/error/missing rejected, original field evidence; 15 words not sufficient |
| T19 | Relevance & freshness | unknown country/remote/posted not pass strict requested filters, contradiction years handled |
| T20 | Dedup | stable IDs across process, tenant isolation, source observations retained, nulls don't overwrite |
| T21 | Metrics | strict/relaxed separated, no fake incremental baseline, unknown cost null, synthetic separate |
| T22 | API and Swagger | typed schemas, validation, idempotency, progress, exports, source filter observations |
| T23 | UI interaction | all 4 tabs, actual API, safe errors, no fake results, distinct provider vs ATS |
| T24 | Security | no keys/logs/client secrets, local live guard, safe HTML and outbound URLs |
| T25 | Demo live evidence | at least real ADP + Workday through authorized sources, and one direct ATS with full JD and verified form; every unavailable source explicitly reported |

Run baseline and after changes: `python -m pytest -m "not live and not integration" -q`; run existing integration tests with configured disposable PostgreSQL `TEST_DATABASE_URL` per repo test instructions (`python -m pytest -m integration -q`); do not point tests at production. Run focused research test suite and migrations. Live tests always opt-in, capped, approved; no paid calls in CI. Add `tests/research/test_*` or extend existing tests, `tests/integration/test_migrations_integration.py`, `tests/unit/test_naukri.py`, existing scrape tests. Do not change expected assertions merely to suppress real regression; update assertions only for explicitly changed contracts and retain compatibility tests. Report actual test counts, command and exit code, not expected counts.

Final deliverable `docs/demo_readiness.md` (short, actual results):

- Commit/branch, exact files changed, commands and test exit status.
- One row for each source/route (including all 4 BD boards and both ADP/Workday indirect + direct): implementation status, live execution status, run ID/time, actual raw/strict counts, cost/credits or unknown, evidence path, exact remaining blocker and one next action. No secret or unlicensed payload.
- At least one real example per live verified source when storage/redistribution terms permit: employer, title, original source, observed date, full JD availability, direct application verification result and link. Do not fabricate or copy unlicensed data into git.
- List mandatory requirement IDs T01–T25 as passed/failed/blocked/not run. Separate implementation from live readiness. Include UI screenshot only if actually rendered; otherwise say not tested. Confirm `git diff --check`, inspect changes, no tokens in diff, no unapproved paid calls. Do not merge to main without approval.

**Definition of done:** Functional HTTP code paths for every primary source above, no unconditional placeholder except explicitly unsupported/unauthorized product route; paid sources actually flow into benchmark; four Bright Data boards routed; Naukri migration tested; strict quality and honest metrics; simple demo screen driven by actual results. Live-ready only if authorized real proof exists. If ADP or Workday cannot return real jobs because no approved board, trial key, quota or usable results, mark demo coverage incomplete and present precise blocker; do not declare victory on mock fixtures. Finish all non-blocked code and tests first.

## 14. Reference contracts and limitations

These are current documented or observed starting points checked 15 December 2026; recheck exact account-specific schemas/entitlements with authorized response. They are not proof that the private repository has executed a live call. Official docs preferred; third-party observed endpoints explicitly not vendor-supported integration contracts.

- Hirebase job data API / POST, response fields, auth and credits: https://www.hirebase.org/products/job-data-api ; older GET schema (do not use GET as implementation): https://www.hirebase.org/docs/api-reference/jobs/search-get ; ADP filters https://www.hirebase.org/ats/adp ; Workday https://www.hirebase.org/ats/workday .
- Fantastic.jobs ATS endpoint and response: https://developer.fantastic.jobs/api/new-jobs ; authentication https://developer.fantastic.jobs/documentation/authentication ; source values https://developer.fantastic.jobs/documentation/supported-ats-sources ; pagination/credit docs https://developer.fantastic.jobs/documentation/endpoints/new-jobs .
- The Jobs API search https://thejobsapi.com/docs/jobs ; current reference https://thejobsapi.com/docs/reference ; job fields https://thejobsapi.com/docs/fields ; source catalog https://thejobsapi.com/docs/sources ; errors/limits https://thejobsapi.com/docs/errors .
- Greenhouse official job board API https://developers.greenhouse.io/job-board.html ; Lever public postings API https://github.com/lever/postings-api ; Ashby public jobs API https://developers.ashbyhq.com/docs/public-job-posting-api .
- Workday CXS observed read-only career patterns: https://job-data-labs.github.io/guides/workday-jobs-api/ and https://lepidata.com/guides/workday-job-listings/ . ADP Workforce Now and MyJobs observed public career-center patterns: https://jobsweep.works/coverage/adp . Treat both as conditional feasibility probes subject to actual authorized site terms, not general APIs or legal permission. No bypass of authorization or anti-bot.
- Repo baseline verification: https://github.com/yashkr27/IS_Scraper/tree/b80be056d868f4b48996fe66bf380cb610c900fe ; existing benchmark report `docs/research_benchmark_results.md` explicitly states no approved-board or paid live tests executed at baseline.

**Immediate operator action:** get free trial/entitlement for Hirebase first, then the other two where available; provide approved employer boards and existing Bright Data spend cap locally. The implementation agent must continue code/test work regardless of these external prerequisites. No purchase is authorized by this document.
