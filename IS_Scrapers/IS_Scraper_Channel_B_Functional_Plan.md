# IS_Scraper | Channel B functional requirements and implementation plan

**InterviewSurge · 18 December 2026 · Ready for IDE implementation**  
**Baseline** [yashkr27/IS_Scraper at 4828b13](https://github.com/yashkr27/IS_Scraper/tree/4828b13e9a0aa18bdc8d863f388a6001aed46361) · `main` · merged PR #4  
**Scope** Direct employer jobs only. This document specifies a new, opt-in research capability. It records existing behavior separately from work to build.

**Reading guide** · [Team decision](#1-decision-for-the-team) · [What failed](#22-baseline-evidence-the-ide-agent-must-preserve) · [Build order](#3-build-order-and-repository-boundaries) · [Workday and ADP](#7-connector-requirements) · [Demo and tests](#10-acceptance-tests-the-ide-agent-must-implement) · [Live validation](#11-validation-against-real-jobs-and-release-decision)

## 1. Decision for the team

**Collect approved employer listings in the background. Search the saved listings locally.** Today a search depends on which boards and details fit in that particular run. A second search can spend the same requests and miss the same job. The proposed index remembers each opening, finishes deferred work and tells the operator which employers it actually covered.

| What the user needs | What the product must do |
|---|---|
| Relevant openings | For **Python Developer · California · US**, enforce the requested geography and any selected experience, remote and freshness constraints. Separate primary titles from related engineering roles with strong Python evidence. |
| Complete original job description (JD) | Keep the full permitted employer text, including requirements and responsibilities. A snippet, generated summary or empty application page cannot qualify. |
| Genuine direct application | The default result opens a verified application form for that specific job. Show verified employer postings that require one more click in a separate view. Never silently count these as direct forms. |
| Recent jobs with honest timestamps | Show employer publication and our discovery separately. “Found 15 minutes ago” may describe a week-old job. Let the user choose which clock to filter. |

**First demonstration.** Load the fixed offline dataset in section 10. Search once, change the time filter and search again with zero external calls. Show one primary and one related job in separate groups, a relevant posting awaiting verification, and why an Account Executive was rejected. Simulate a second poll with a new Workday job. Confirm it appears once, without resetting older jobs' ages. A second demo uses permitted live boards and reports its own measurements.

**Priority order.** First fix false negatives and misleading counts. Then persist one complete board cycle, add Workday and ADP with resumable details, and finish the other existing connectors. Measure coverage before growing the board list. Only enable adaptive scheduling after fixed-interval polling works.

**Boundaries.** Work inside the existing FastAPI application and PostgreSQL database. Preserve the research benchmark, legacy records and dashboard. No new frontend project, paid traffic, Channel A/C fallback, HiringCafe ingestion, application submission, applicant data, external model calls, vector database, browser farm or production deployment. No external service key is required for the offline build. Do not buy access or turn on live schedules as part of implementation.

## 2. What informed the design

### 2.1 What to take from the HiringCafe report

The supplied **HiringCafe Technical Research Report**, dated 15–16 December 2026, describes a 103-job sample covering 30 source families. Its sections 4, 6, 7 and 10 are the basis for this plan. The sample supports using employer-specific identifiers, tracking changes and separating publication from discovery. HiringCafe's [founder article](https://blog.hiring.cafe/p/scaling-hiringcafe-from-0-to-1m-users) describes direct employer collection. A [historical Reddit discussion](https://www.reddit.com/r/hiringcafe/comments/1ik7kve/delay_in_jobs_posting/) describes variable timing and rate limits.

The report estimated a **127-minute median** for 42 observations using an inferred ingestion timestamp. It did not establish today's polling interval, a 15-minute guarantee, licensing arrangements or infrastructure bill. The square-root schedule below is an experiment for InterviewSurge. A connector knows one source's schema. A scheduler decides when to ask it for updates. Both can be part of a crawler.

| Report idea | Decision for this repo |
|---|---|
| Employer and board registry | Extend the existing detector and local employer management. Discover candidates from permitted employer URLs and file imports. Never auto-approve them. |
| Harvest links from paid sources | Keep disabled. This assignment covers Channel B only. Build the importer so a future separately authorized project can supply URLs without changing the connectors. |
| Incremental indexing and enrichment | Use PostgreSQL, content hashes, the current taxonomy, deterministic extraction and a durable queue of unfinished details. |
| Wider ATS and AI coverage | Defer until the missing-job audit shows which sources or classification cases matter. Track unknown ATS hosts by employer count and missed eligible openings. |
| Fast polling | Test it on a small approved priority cohort. Count every list page, detail, robots request, retry and application check. |

### 2.2 Baseline evidence the IDE agent must preserve

I read the default branch and replayed the repository's 42 labelled relevance cases directly using its Python evaluation function. **42/42 passed.** Additional synthetic checks below used the actual normalization and validation modules, with HTTPX mock responses for requests. These are offline results. No live employer inventory, local approvals, database migrations or full pytest run was verified in this review.

| Current code or evidence | Observed behavior | Required change |
|---|---|---|
| [Validation report, sections 5.3 and 8.1](https://github.com/yashkr27/IS_Scraper/blob/4828b13e9a0aa18bdc8d863f388a6001aed46361/docs/search_quality_validation.md) | Historical strict run scanned 3,816 listings and returned zero. Later flexible run counted 29 relevant unique and displayed 16, including Texas and New York. Four of five Workday tenants hit 429 in one burst. The five direct ADP boards had little software inventory. | Rerun comparable queries on the same boards. Track coverage and unmet constraints separately. These numbers cannot establish current California supply. |
| `research/benchmarks/runner.py`, `run_controlled_benchmark` | Already normalizes before the output limit, evaluates relevance before link checks, deduplicates and ranks. Live board selection slices the first approved entries. `app/core/config.py` defaults to three boards per ATS per run. | Keep these benchmark safeguards. A rolling index must eventually visit every eligible board. A 30-board historical run does not prove the local settings today. |
| `app/api/routes/research.py` and `app/templates/research.html` | Run results live in `research_artifacts/runs/`. Jobs default to relevant in role mode, with all quality tiers visible. `_ACTIVE_TASKS` is process-local. | Add an indexed search alongside the benchmark. The benchmark JSON is a limited result set and cannot be the inventory or the closure signal. |
| `research/validation/search_intent.py` and `relevance.py` | The default rejected Account Executive. It accepted an Austin job for California and a Backend Engineer requiring Java with Python only nice to have. A strict title search dropped a genuine Python backend job. | Keep family gates, tighten evidence, make geography strict in indexed mode and present related titles separately. |
| `research/ats/workday.py` and `adp.py` | For **both** adapters a mocked final page contained Austin then San Jose. With `detail_cap=1`, only Austin was fetched and the result said `succeeded`, `pagination_complete=true`, `exhausted`. With cap 2, San Jose matched. | Persist every listing identity before limiting detail requests. Show separate enumeration and detail completion. Finish deferred work without another user search. |
| `research/ats/greenhouse.py` and `ashby.py` | A supplied Greenhouse `first_published` 20 minutes old became null and failed a 1-hour filter. An Ashby `isListed=false` record survived collection and matched. | Read Greenhouse detail dates. Exclude unlisted Ashby jobs before indexing or display. |
| `research/validation/apply_url.py`, `quality.py` | An unrelated HTML search form returned `verified/direct_form` and passed strict quality with a valid test JD. | Require identity and application evidence together. |
| `research/discovery/ats_detection.py`, `registry.py`, `research/config.py` | Two ADP centers with one `cid` produced the same detected ID. The separate JSON registry's `approve_source` also sets technical status. | Centralize board identity. Separate technical validation from permission. |
| `research/ats/careerpage.py` and `ats_detection.py` | Extraction drops structured location and per-job URL. A shared page URL and title can collapse two requisitions. | Preserve job-specific links, locations, employer ID, deadline and remote eligibility. |
| `research/http.py` and `_probe_board_live` | JSON helper rejects all 3xx including 304 and may shorten a 429 wait to 10 seconds. The board probe records robots status and can still issue the target request. | Handle conditional requests explicitly and enforce policy before network access. |

## 3. Build order and repository boundaries

### B01 · Establish the baseline

Read local repository instructions first. In a clean working tree use a feature branch such as `feature/channel-b-index`. Preserve existing edits and reconcile any newer code before patching. If the pinned commit is absent, fetch it through the configured remote where possible. Do not reset, force-push, merge, run paid probes or modify operator credentials.

```powershell
git status --short
git fetch origin
git rev-parse HEAD
git rev-parse origin/main
git log -1 --format=fuller origin/main
git diff --stat 4828b13e9a0aa18bdc8d863f388a6001aed46361..HEAD
$env:RUN_LIVE_TESTS = "0"
$env:RESEARCH_LIVE_ENABLED = "false"
python -m alembic heads
python -m pytest -q -m "not live and not integration"
```

Use the existing virtual environment and `requirements-dev.txt`. Run commands from the repository root. If the index is disabled, pre-existing benchmark users must still be able to run the tool without the new database tables. Record the actual starting SHA, Alembic heads, test counts and failures. Inventory only nonsecret configuration totals by platform. Never copy `config/research_sources.local.json`, `.env`, raw descriptions or permission documents into reports or Git.

| Milestone | Changes in order | Exit condition |
|---|---|---|
| M0 · Reproduce | Add focused fixtures for the defects above. Keep legacy labels unchanged. Add counters for listing, detail, verification and search. | A failing test demonstrates each new case on baseline. Existing failures are recorded separately. |
| M1 · Make search trustworthy | Implement B02–B04. Extract shared parsing and rules. Use an in-memory fixture inventory and fixed clock for tests. | The golden query and time variants in section 10 give exactly the specified counts. |
| M2 · Persist one vertical slice | Implement B05–B08 for Greenhouse first, including a one-shot worker, policy gate, database search and first UI view. | Two fixture polls plus a restart preserve first seen. Search succeeds with all network traffic disabled. |
| M3 · Finish six direct sources | Implement B09–B11, Workday and ADP first, then Lever, Ashby and independent pages. Complete manual review and employer-file fallback. | All six pass list, detail, failure, date and link tests. Blocked tenants stay visible. |
| M4 · Operate the pilot | Implement B12–B14. Add coverage, fixed schedule, alerts, then adaptive simulation and rollout controls. | No starvation, no false expiry, no traffic over budget. Produce the evidence in section 11. |

Complete every offline milestone, even if live testing is blocked. Each new setting, path and command below is a proposed interface unless explicitly described as existing. Reuse an equivalent existing module if the branch has moved, and record that mapping.

### Where to implement

| Files, relative to repo root | Responsibility |
|---|---|
| `research/contracts.py`, `research/validation/{search_intent,relevance,quality,apply_url}.py` | Reuse `ResearchJob`, `ResearchQuery`, `compile_search_intent`, `evaluate_relevance`, `evaluate_quality` and URL utilities. Keep the old API defaults. Add optional evidence fields with safe defaults. |
| `research/ats/{greenhouse,lever,ashby,workday,adp,careerpage}.py` | Factor listing, detail and normalization primitives out of existing adapters. Keep `collect(...)` callable by existing probes and benchmark tests. |
| `research/discovery/{ats_detection,registry}.py`, `research/config.py`, `research/http.py`, `research/budget.py` | Identity, permission, network checks and request accounting. Share the protective fixes with direct probes. |
| New `research/index/{contracts,registry,policy,sync,identity,lifecycle,search,scheduler,metrics,feed}.py` | Typed indexed contracts, registry projection, synchronization, job decisions and scheduling. Keep vendor payload logic inside adapters. |
| New `app/models/research_index.py`, `app/repositories/research_index.py`, `migrations/versions/0004_channel_b_index.py` | Isolated tables and transactions. Register models in `app/models/__init__.py`. Reuse `app/api/deps.py` sessions and clock. |
| New `app/api/routes/research_index.py` and `scripts/channel_b_index.py` | Register router in `app/api/routes/__init__.py`. Provide bounded worker and operator CLI. Use `app/core/config.py` for flags. |
| `app/templates/research.html`, `tests/research/`, `tests/integration/`, `docs/` | Add the indexed view, tests and runbook. Keep all five current research tabs and existing API contracts. |

Do not add direct platforms to production `job_sources`. Its `0003` check permits LinkedIn, Glassdoor, Wellfound and Naukri. Keep `app/orchestrator/run_worker.py`, legacy scheduling, scoring, spend ledger and provider clients independent. Borrow the lease pattern only.

## 4. Search behavior

### B02 · Match once, explain every decision

Create `IndexedSearchRequest` with forbidden extra fields. Reuse the existing country normalization, experience enum, control-character checks and role compiler. Do not use the existing flexible state and experience defaults implicitly. For the new indexed path construct a strict `ResearchQuery`, evaluate primary roles first, then explicitly permitted related titles. Evaluate the selected time basis separately so a discovery query never runs through the legacy posted-time gate.

1. **Resolve scope.** Select one data mode, one or more of the six direct platforms, and optional employer IDs. For ready results only consider active, policy-eligible, listed records whose source and verification are within the prescribed age limits. For review retain permitted incomplete records separately. Include incomplete coverage in diagnostics. No cross-mode or paid-source fill.
2. **Check role first.** Use the existing role families and phrase boundaries. Primary includes Python Developer, Python Engineer, Python Backend Developer and equivalent seniority or word-order variants already supported. A specific incompatible specialization wins over an incidental Python mention. Do not use a global negative-title blacklist. Account Executive must still work for its own search. Unknown roles use the existing conservative generic title match.
3. **Separate related roles.** A Backend Engineer, Software Engineer or Full Stack Engineer qualifies as related only if the employer identifies Python as a required skill or as a language actually used to build the role's deliverables. Preserve section and sentence boundaries. Accept “Build APIs in Python” and “Required skills include Python”. Reject “Python is a bonus”, “our customers use Python”, “Java required, Python nice to have”, negation, and isolated tags. A list of interchangeable languages alone is insufficient for this strict related group. Exclude sales, recruiting, QA-only, mobile-only and unrelated management jobs from Python Developer. Never let a score override these rules. Use the same evidence policy for other skill-specific families.
4. **Check location on a single location object.** Country plus any requested state and city must match together. Normalize `CA` under US to California, distinguish Canada and match multiple employer locations independently. `remote_only=true` requires explicit remote status and eligibility for the requested location. US-wide remote with explicit nationwide eligibility and no California exclusion qualifies for California. A bare “Remote” or missing eligibility does not. Hybrid fails remote-only. No automatic nationwide search. Offer a separate user action to clear the state and show exactly what changed.
5. **Check experience.** With no selection, allow all. For an explicit tier use the existing strict tier evaluator, reject contradictions, and separate missing evidence. Entry level defaults to the current `entry_level_max_years=2` for mandatory minimums. Accept a credible junior/new-grad designation without higher mandatory requirements. Exclude internships from entry unless searched as internships. Senior, lead, a mandatory minimum above the cap, or “Junior, 5+ required” fail. Preferred years cannot disqualify. Keep the original evidence and display the effective cap.
6. **Apply time, JD and link gates** from B03–B04. Mark one or more reason codes for excluded records. Keep one deterministic first failure for totals. Record the rule version, employer location chosen, title tier, evidence type and brief permitted excerpt or field name.
7. **Deduplicate and rank eligible observations before limits.** Never combine a matching California location on one observation with a valid form for another opening. Within a group sort by primary before related, then existing relevance score descending, selected clock descending with unknown last, then stable job UUID ascending. A recent unrelated job cannot pass.

**Retrieval implementation.** Use indexed SQL filters for mode, board, activity, country and time where safe. Precompute plausible family IDs using the existing taxonomy on ingest. This is a recall aid. Never exclude an exact title just because classification is pending. Scan remaining candidates in stable batches of 250 through the shared Python evaluator. No arbitrary first-N truncation. For the pilot compute final groups and totals over the full eligible set before slicing. If a deadline is exceeded, return `partial` with the evaluated count and no final total. Add PostgreSQL full-text search only after a measured need and a parity test proving no regression in recall.

### B03 · Keep the clocks separate

Store UTC instants with source field, raw value, precision and semantic meaning. Keep the source calendar date separately when only a date exists. Use an injected reference time for every search. Reprocessing uses stored observation times.

| Evidence | User sees | Eligible for “Posted in last N minutes” |
|---|---|---|
| Documented initial publication with timezone | Posted 18 minutes ago | Yes, if within the window |
| Last publication only, such as Ashby `publishedAt` | Last published at the source, with date and time | No proof of first publication. Preserve earliest and latest observed values. |
| Calendar date or employer-relative text | Posted 16 Dec or Employer says “Today” | No minute precision. Permit date-only records in an explicit calendar-date filter. |
| Creation, edit or sitemap modification | Source created or updated, where useful | No |
| No publication evidence | Found 15 minutes ago · employer date unavailable | No. Eligible for “Found” only if it meets the discovery rules. |

- `publication` uses a credible exact original `posted_at`. `discovery` uses immutable cluster `first_seen_at`. `calendar` compares the employer's publication day or a timestamp converted into the requested IANA timezone. Unknown dates never pass a selected time window. With no time filter they remain searchable. Never use `updated_at` or listing order to invent publication.
- Rolling cutoff is inclusive at both ends, `as_of - window_minutes <= event_time <= as_of`. Exclude future instants from rolling filters and flag clock skew. Missing offset with no authoritative source timezone stays imprecise. Never convert “Today” to midnight UTC. Keep old `freshness_hours` behavior on legacy endpoints.
- Mark all openings discovered before the first complete inventory of a board as `baseline=true`. They may be searched, including by documented publication. Exclude them from new-discovery alerts, recent-discovery windows and rate training. Show “First indexed during setup” on these records. For a new record after baseline, persist the first listing observation even if details finish two hours later.
- Preserve `first_seen_at`, `last_seen_at`, `last_changed_at`, `indexed_at`, `first_ready_at` and `apply_checked_at` independently. A re-index, poll, edit, retry, permission change or repeated feed row must never reset discovery time. Flag conflicting dates, retain observations and use the earliest credible initial publication for the same job.

### B04 · Classify results and verify the actual destination

These groups are mutually exclusive after canonical selection. `primary` and `related` are the only strict usable groups. Count them separately. The default selected view is `primary`. Show counts and switches for the others even when primary is empty.

| Group | Required evidence |
|---|---|
| `primary` | Primary title, all hard filters, permitted complete employer JD, current verified direct application for this job |
| `related` | Same gates with an approved related title and positive skill evidence. Only include when requested. |
| `posting` | All search gates plus full JD and verified job-specific employer posting with an actionable Apply control leading to the same role. Direct form still unverified. |
| `review` | Plausible role and no confirmed mismatch, but missing required evidence, pending details, unknown date, missing JD, insufficient location, expired verification or an unverified link. Show each reason. |
| `rejected` | Definite mismatch, closed, unlisted, disallowed, aggregator-only, invalid identity or expired. Diagnostics give counts only for restricted material. |

**JD evidence.** Retain the complete allowed employer content as ordered text, including lists, location-specific sections, requirements and benefits if present. Decode source encoding safely, sanitize HTML and avoid injecting it into the DOM. A source field must be known to hold full text. A teaser, truncation marker, navigation, error page, marketing blurb or “see more” stub stays incomplete even if long. Keep source field, hash and completeness reason. Never pad with generated text.

**Verification algorithm.** Extend `verify_apply_destination` to receive the expected employer, posting identity and allowed hosts. Reuse `classify_apply_url` for initial classification only. A strict result needs a nonempty safe URL, exact posting identity, a matching job context and a visible application form with application-specific controls, for example a resume upload and application submit action. A known ATS job-specific form URL plus matching application controls may establish identity. Search, newsletter, cookie and login forms, a generic “resume” string, `directApply=true`, `canApply=true` alone and HTTP 200 alone cannot pass. Never submit a form.

Allow at most two explicitly permitted redirect hops in the new verifier. Validate and charge each hop, disallow host changes except a mapped board alias or permitted employer/ATS handoff, and verify the same job at the end. Keep legacy redirect refusal where the required policy context is missing. On shell-only pages, inaccessible forms or a challenge, return `unknown` or `blocked`. Do not fabricate `/apply`. A reviewer may record `manual_verified` after personally seeing a permitted, job-specific form. Require reviewer, timestamp, job ID, final URL, destination type and evidence note. Never override closed, prohibited or challenged access.

Cache a check for at most 24 hours, shortened by policy or the job deadline. Bind it to job ID, URL, source version and policy version. A changed destination, closure, revocation or failed recheck invalidates it immediately. Reverify eligible jobs in the worker, including unchanged lists. Default to review while evidence is stale. Use `evaluate_quality` for compatibility and enforce these additional requirements before indexed inclusion.

## 5. Employer onboarding and access

### B05 · One source of approval and one canonical identity

Keep `config/research_sources.local.json` as the single operator authority for the pilot. `BoardEntry` is the boundary for approved sources. The DB holds discovery candidates, a projection of configuration and operational state. Never let a database import silently grant permission. Keep `trial_access` and unrelated configuration intact. Prevent concurrent read-modify-write loss by serializing all config writers and retaining the existing atomic replace.

1. Accept existing configured entries and a local UTF-8 CSV with `company_name,company_domain,career_url`. Also accept explicitly supplied employer job URLs. Parse offline first. Reject missing identifiers, deceptive host suffixes, unsafe schemes, embedded credentials and invalid URL segments. Store provenance and reason for unresolved rows. Never make up tokens from company names.
2. Reuse `detect_ats_from_url` and a single `canonical_board_key` helper in detection, add, import, approval and sync. A **board token** is a public identifier for an employer's board. It is neither a bot credential nor authorization. Preserve the original `source_id` as an alias. Different source IDs for the same board must map to one poll. Conflicting employer identities go to review.
3. For explicitly permitted discovery targets, inspect the supplied career URL, approved same-origin careers links and a permitted sitemap. Limit to depth one, five pages per employer per discovery run, within the global budget. Parse links and iframe URLs without executing scripts. A new external ATS host becomes a candidate only. Store verified employer-domain linkage and direct employer versus agency classification. Unknown ownership needs review. No external search or paid-source lookups.
4. Extend `BoardEntry` with an optional typed `index_policy`. Defaults are disabled. Required for live index access are a nonempty actual `permission_reference`, reviewer, review date, expiry or next review, permitted hosts and paths, allowed operations (`discover`, `list`, `detail`, `verify`, `ingest_feed`, `store_full_jd`, `internal_display`), minimum interval, request limits, retention days and allowed acquisition route. Keep secrets and documents outside the file. Use opaque references. Never infer rights from a public URL, API key, robots result or a successful request.
5. Keep `technical_status` and `permission_status` distinct in the index, with an explicit translation from legacy `SourceStatus`. Separate `candidate / approved / revoked / expired` from `unverified / accessible / empty / partial / rate_limited / blocked / schema_error`. Correct `SourceRegistry.approve_source` to set permission only, with a distinct technical verification method and updated tests. An empty valid board stays eligible for later checks. Approval cannot turn a probe green. A technical success cannot authorize collection.
6. Reconcile current config at worker startup and before each batch. Recheck current access before requests, commits, search, detail and export. Missing config, absent policy, expiry, changed identity or revocation stops affected access immediately. Hide restricted results and cancel queued work. Purge cached content by the shorter of the policy deadline or 24 hours after revocation, immediately where required. Keep only permitted audit metadata. No stale DB copy can re-enable a board.

**Migration safeguard.** Keep legacy `board_identifier` and `source_id` available for old artifacts. Use the richer key for identity. Update `tests/research/test_discovery_and_registry.py` to prove approval alone no longer satisfies `list_approved()` until technical verification succeeds. Older `BoardEntry` values default to disabled for the new worker. Make the nested policy model strict so unknown policy fields fail validation instead of disappearing during a JSON rewrite. Only synthetic data under an isolated demo/test policy can bypass live configuration. It must never issue HTTP requests.

Keep consent for automation, internal matching, retention and client/public redistribution separate. This pilot only implements permitted internal use. Unclear rights remain blocked for the affected operation pending review. [Workday's site terms](https://www.workday.com/en-us/legal/site-terms.html) restrict automated extraction on covered sites and [ADP's terms](https://www.adp.com/legal.aspx) restrict content reuse. Determine which terms govern the actual employer endpoint. Do not assume those pages resolve every tenant's agreement. The agent must never grant a license, select a paid product or mark an unreviewed board approved.

### B06 · Protect the network boundary

Use one policy-aware HTTP path for worker, enrollment probes, list/detail requests, links and retries. Enforce allowed scheme, HTTPS port 443, exact host and approved paths. Validate DNS for IPv4 and IPv6 against nonpublic addresses, reject mixed answers and bind connections to validated addresses or use an equivalently enforced egress policy. Validate every redirect and URL from a feed. Send no browser sessions or applicant credentials. Stream response bytes and stop before exceeding the existing endpoint cap. Never log bodies, sensitive query parameters or credentials.

For website crawling check the actual path with the declared crawler identity and operator contact. Cache robots rules per origin for at most 24 hours. A confirmed 404 means no robots rule under the pilot policy, subject to all other checks. Disallow, login, CAPTCHA and 401/403 stop the affected operation. On unreachable, malformed or throttled robots responses defer. Never use a probe just to record a disallow and then fetch anyway. Do not automatically follow robots redirects. Handle policy-approved feeds according to their contract.

Return a typed response envelope with status, timing, bytes, conditional headers, retry deadline and sanitized error. Support `304` before generic redirect handling. Parse `Retry-After` as seconds or HTTP date. Persist the full wait and release the worker. A 120-second instruction cannot become a 10-second wait. Apply these choices consistently with [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html) and [HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3).

## 6. Inventory, synchronization and lifecycle

### B07 · Add isolated PostgreSQL persistence

Use the repository's `Base`, UUID and timestamp conventions. Use revision `0004` after `0003` only if still available. Otherwise generate the next revision from the actual head. Add named foreign keys, unique constraints and checks for allowed states, nonnegative counters and monotonic clocks. Store instants in `timestamptz`, dates in `date`, structured evidence in validated JSONB. All lookup and uniqueness boundaries include data mode directly or through the parent board. Never let a fixture merge with a live record.

| New table | Minimum persistent data and invariants |
|---|---|
| `research_employers` | UUID, mode, name, normalized verified domain, employer class, evidence and review status. Unique verified domain per mode. Unknown or shared domains need explicit mapping. |
| `research_boards` | Employer, mode, platform, board key, aliases, endpoint components, acquisition route, config fingerprint, policy status, technical status, reason, last success, baseline completion, last complete inventory, next due, interval, priority, failure count, lease owner, fencing generation and expiry. Unique on mode + platform + board key. |
| `research_sync_runs` | Batch ID, board, request key, trigger, mode, policy version, start/end, status, listing completeness, details deferred, verification pending, cursor, counts, bytes, attempts, latency, error class and next action. Unique on board + request key. |
| `research_listing_state` | Board, stable listing key, last observed cycle, immutable first observation, latest observation, source item hash, detail locator, linked posting, pending action, attempt count and next attempt. Unique board + listing key. Persist even when no details have been fetched. |
| `research_postings` | Board, stable external ID, employer requisition ID, canonical cluster UUID, title and family evidence, skills, locations, eligibility, workplace, experience range, original permitted JD and hash, completeness, job/apply URLs, verification state, precision and all B03 clocks, baseline, active state, miss count, missing since, deadline and closed time. Unique board + external ID. |
| `research_posting_versions` | Posting, monotonic version, observed time, content hash, changed field names and extraction version. No duplicate JD archive by default. Preserve transitions such as A → B → A. |
| `research_apply_checks` | Posting, destination fingerprint, policy and content versions, checked time, expires time, result, type, active evidence, reason, optional reviewer and audit reference. No applicant information or HTML dumps. |
| `research_request_state` | Global, family, host and board counters by window, next allowed time, circuit status and conditional validators keyed by complete request fingerprint. Support atomic reservation across workers. |

Index due boards on `(next_due_at, id)`, queue work on `(board_id, pending_action, next_attempt_at)`, active listings on board, cluster and each search clock. Add GIN indexes for family IDs and structured locations if used in SQL. Register every table in test cleanup. Respect `migrations/env.py` and `ALEMBIC_URL`. No deployment-time upload or network request inside a migration. No blind migration from historical run JSON. Import candidates by reviewed identity only.

### B08 · Poll independently of user searches

Implement typed `list_page(board, cursor, validators, budget)`, `fetch_detail(board, item, budget)` and `normalize(...)` operations. The page contract returns listing identities, optional inline payloads, next cursor, declared total, complete flag, validators and reason. The worker never invokes a whole benchmark per board or per keyword.

```mermaid
flowchart TD
    A["Claim a due board"] --> B{"Policy and budget allow access?"}
    B -->|No| C["Record blocker and next action"]
    B -->|Yes| D["List jobs and save every observed ID"]
    D --> E{"Complete unfiltered inventory?"}
    E -->|Yes| F["Compare IDs and check absences"]
    E -->|No| G["Save partial coverage without expiring jobs"]
    F --> H["Process pending details and link checks"]
    G --> H
    H --> I["Update the local search index"]
    I --> J["Search saved jobs with no external calls"]
```

1. Claim due work in a short transaction with [PostgreSQL row locking](https://www.postgresql.org/docs/16/sql-select.html#SQL-FOR-UPDATE-SHARE), `FOR UPDATE SKIP LOCKED`, a 90-second lease, a generation counter and 30-second heartbeat. Commit before HTTP. Check generation and policy again at each write. A stale worker may not finalize, expire jobs or overwrite a newer result. Recover abandoned work after lease expiry.
2. Request unfiltered inventory. Save listing keys and observation time in bounded transactions **before** queuing details. Compute a stable hash over identity and substantive fields, excluding ordering, request timestamps and tracking parameters. Never discard the rest of a received page because the displayed result count was reached.
3. Prioritize new or changed items likely to match saved operator profiles, then other new and overdue items. Use the existing plausible-title check as a priority signal. Reserve at least one in five available detail slots for oldest deferred work when it exists. A one-slot worker rotates by a persistent counter. Keep the queue independent of a user's latest query. Store operator-selected priorities in the optional `index_policy.priority_keywords` list, initially empty. The demo supplies Python Developer and Data Analyst. Polling can finish while details remain pending.
4. Inline full payloads need no duplicate detail call except for missing fields such as Greenhouse publication. If a list omits JD or modification evidence, refresh details at least once per 24 hours where permitted, or display overdue status. Recompute extracted fields only on relevant input or rule changes. Hash unchanged means no new version. Changed URLs invalidate checks.
5. Use validators only where supported. Scope by method, URL, parameters, body, locale, board and page. A valid 304 for a previously complete single-page inventory can refresh membership without parsing. Never infer whole-board coverage from a single paged 304. Do not count a 304 as an independent missing-job observation. Process pending details and expired checks even after a 304 or identical hash.
6. When a hard limit, timeout, repeated page, malformed row affecting identity, changing total, inconsistent page size or cancellation prevents full enumeration, persist `partial` and a reason. Resume a validated cursor. With unstable offset pagination, recheck the first-page fingerprint before continuing and restart a new sweep on drift. Deduplicate observed IDs. Commit positive observations from partial polls, never negative ones. A filtered benchmark or targeted scan can never establish closure.
7. Return separate `listing_complete`, `details_pending`, `verification_pending` and `coverage_status`. A list with two jobs and one deferred detail must report one deferred item even if the last listing page was reached. Expose `partial` to the operator. On the next bounded worker pass fetch the deferred item before spending the entire budget on repeated listings.

**Identity and expiry.** Upsert by board and stable external ID. Keep URL and source aliases when a provisional key becomes authoritative. Cluster across boards only with verified same employer and same definitive public posting ID or same job-specific canonical URL without conflicting IDs. Keep different requisitions and location-specific variants intact. Same employer, title and city or high text similarity alone create a review suggestion. Reuse `research/benchmarks/dedup.py` normalizers where safe. Verify a single observation completely before selecting it as the representative. Retain every source ID. The cluster's earliest discovery never moves forward.

One complete absence sets `suspected_missing` and hides the job from ready results. Close only after two consecutive qualifying absences, at least twice the interval captured at first miss has elapsed since that miss, and a same-job detail check confirms 404, 410 or explicit closure. Otherwise retain pending review. Explicit authoritative closure, withdrawal, `canApply=false` or a trustworthy elapsed deadline can suppress immediately. Never mass-close on an anomalous empty payload. Require a second valid observation or manual confirmation for an unexpected disappearance of more than half of a board of at least ten jobs. On reappearance clear misses and recheck the link. After more than seven days closed, record a reopening event, preserve original age and exclude from first-discovery counts. Never label a long-lived job fake solely from age.

## 7. Connector requirements

### B09 · Workday and ADP are mandatory test tracks

Use the current adapter contracts as hypotheses to test against each authorized tenant. Browser-facing endpoints can vary. They are not universal vendor agreements. The following paths come from the inspected repository.

| Step | Workday | ADP Workforce Now |
|---|---|---|
| Canonical board | Lowercase approved `host` plus validated `tenant` and case-preserved `site`. Strip a recognized locale segment in public links. Recognize valid CXS paths without treating `wday` as site. | `workforce_now + cid + ccId`. Map `ccId` to `career_center_id`. Preserve locale and language for requests. Missing center means incomplete candidate. |
| Enumerate | Use `WorkdayAdapter` validated host and `POST /wday/cxs/{tenant}/{site}/jobs`. For indexing send empty `searchText` and `appliedFacets` object, offset 0, limit up to 20. Retain legacy user-keyword behavior in benchmark mode. | Reuse `ADP_WFN_BASE` and `AdpAdapter`. GET with `cid`, `ccId`, `lang`, `locale`, `$top` up to 20 and the existing one-based `$skip=1`. Check `jobRequisitions` and `meta.totalNumber` when available. |
| Continue | Increment offset by rows received. Bound by declared total and detect repeats. Save each valid `externalPath` before details. | Advance skip by actual batch length. Persist `itemID`, deduplicate repeated IDs. A full repeated page with zero new IDs indicates a stalled cursor. |
| Detail and key | Append validated `externalPath` once to the CXS site root. Parse `jobPostingInfo`. Reconcile provisional path with `jobReqId` or stable posting identity. Distinguish multiple public posts if requisition is shared. | Fetch `ADP_WFN_BASE/{itemID}` with the same tenant fields. Ensure returned ID agrees. Merge into corresponding row. Store `clientRequisitionID` separately. |
| JD and time | `jobDescription`, `location` and `additionalLocations`. Keep `postedOn` raw and relative. Treat `startDate` as ambiguous unless independently documented for that tenant. Prefer matching employer JobPosting publication evidence. | `requisitionDescription`, structured `requisitionLocations` and status. Preserve `postDate` exactly at supported precision. Only map to original publication where field semantics are confirmed. |
| Apply | Keep validated `externalUrl` or known employer posting path. Do not append an assumed application suffix. Check identity, active state and application evidence. | Use an actual supplied posting link or existing `ExternalJobID` mapping, including the named custom field variant. Never use internal `itemID` as public `jobId`. Missing link means review. |
| Recovery | A 429 pauses the affected host and defers the same page. A denied tenant stays blocked while other employers continue within family limits. | `myjobs` remains a separate product. Keep `myjobs_unsupported_direct` and zero network requests for that path until a documented authorized integration is available. |

**Coverage remedy.** For each platform build a review list of up to ten software-hiring employers from supplied domains or permitted discoveries. Prioritize employers with recent independently observed engineering vacancies and California hiring. Maintain one list of confirmed relevant controls and a separate list of empty or irrelevant boards. Do not assume existing ADP employers hire Python developers. Report candidate count, approved count, currently queryable count and gaps separately. No employer or permission can be invented to reach ten.

### B10 · Employer-supplied fallback when direct collection is unavailable

Build a bounded **local employer feed import** for Workday and ADP. It allows a cooperating employer to provide permitted public postings where a direct route cannot be used. [Workday describes job board integrations](https://doc.workday.com/admin-guide/en-us/human-capital-management/recruiting/job-postings/ayo1575554886570.html). [ADP's Workforce Now API inventory](https://developers.adp.com/guides/api-guides/workforce-now-api-inventory) lists a requisitions API with a read scope. Neither establishes general access to any employer's data. Do not attempt authenticated calls or invent a token flow. Require actual employer authorization and an external-public-only data scope.

- Implement `import-feed` for a local UTF-8 JSON Lines file, at most 10 MiB and 5,000 records per file. Accept only from the configured import directory, reject symlinks, arbitrary remote URLs, unknown fields and applicant data. Never include binary attachments or credentials. Dry validation must make zero requests and zero writes.
- Required mapper fields are `source_id`, `external_id`, `event`, `observed_at` and `public`. Accept `upsert` or `close`. Require `public=true` and exact authorized company mapping. For upsert require title, employer, locations, original description and public job URL. Allow apply URL, workplace type, requisition, publication value, precision, semantics and deadline. Reject invalid rows with line numbers and reason codes. No raw content in the error report.
- File route needs its own `ingest_feed` authorization. No direct request rights follow from a file. Label route `employer_feed`, preserve actual platform, use the same identity, quality, time and verification rules. Save ingestion time as our discovery time. Idempotency key uses board, external ID, event time and payload hash. Ignore older conflicting events and flag equal-time conflicts.
- Default feed is incremental. Missing rows cannot close postings. A close event must refer to the same employer and source ID. Without permission to verify, jobs remain review-only. Report direct, employer-feed and blocked counts separately. Never count file input as successful live CXS or ADP collection.

### B11 · Other direct sources

| Adapter and official reference | Implementation and acceptance |
|---|---|
| [Greenhouse](https://docs.greenhouse.io/job-board.html) | Board key is the token. Parse board URLs and embeds using `for` before assuming the first path segment is a token. Enumerate `/v1/boards/{token}/jobs?content=true`. Use post `id`, keep `internal_job_id` as related metadata. Distinguish prospect pools. If missing, request `/jobs/{id}` for publication and deadline within the detail budget. Parse `first_published` when present, never use `updated_at` as publication. Keep unknown when unavailable. |
| [Lever](https://github.com/lever/postings-api) | Use region + site, correct global or EU API host and `mode=json` with zero-based skip/limit. Advance by observed count. Keep `id`, `hostedUrl`, `applyUrl`, all locations, workplace, description, lists and additional sections. Preserve legacy `createdAt` parsing for compatibility but tag as creation in the index until publication semantics are verified. |
| [Ashby](https://developers.ashbyhq.com/docs/public-job-posting-api) | Use board name, endpoint `/posting-api/job-board/{board}` and stable ID or canonical job URL hash. Immediately remove `isListed=false` from search and avoid fetching its details. Missing listing status needs a documented listing signal or review. Capture secondary locations, `workplaceType`, `isRemote`, full description and application URL. Track `publishedAt` as last publication. |
| [Independent JobPosting pages](https://developers.google.com/search/docs/appearance/structured-data/job-posting) | Key by approved origin + careers entry path. Parse objects, arrays and `@graph`. Keep `identifier.value` or canonical job-specific URL, `jobLocation` addresses, `applicantLocationRequirements`, `jobLocationType`, `datePosted`, `validThrough`, organization and description. Follow only bounded approved same-origin job links. Different jobs on one page require distinct IDs and attributable URLs. JS-only or unstructured pages mean unsupported or incomplete coverage, never a proven empty board. |

Preserve existing benchmark caps. For index operations never interpret an invalid response, truncated bytes, a 5,000-title safety cap, or a sampled set of jobs as a complete board. No platform may be silently replaced with another.

## 8. Scheduling and costs

### B12 · Run bounded background work

Add these settings with documented defaults. All numbers below are proposed pilot limits, subject to stricter source-specific limits. They do not describe vendor entitlements.

| Setting | Default and meaning |
|---|---|
| `RESEARCH_INDEX_ENABLED` | `false`. Enables the indexed API and UI when research routes are also enabled. |
| `RESEARCH_INDEX_WORKER_ENABLED` | `false`. Allows a separate polling loop only after explicit operator start. No auto-start on Uvicorn reload. |
| `RESEARCH_INDEX_ADAPTIVE_ENABLED` | `false`. Fixed intervals until a simulation and live pilot justify changing them. |
| `RESEARCH_INDEX_REQUESTS_PER_HOUR` | `120` total attempts across all indexed workers, including failed attempts. Reserve 20% for application checks unless a stricter limit applies. |
| `RESEARCH_INDEX_MIN_INTERVAL_MINUTES` | `15` local floor, raised by board policy. Initial ordinary interval 240 minutes. Approved priority boards may request 15 minutes if capacity permits. |
| `RESEARCH_INDEX_STALE_HOURS` | `24` maximum membership age for ready results, shortened by source policy. Overdue records appear only in review until reconfirmed. |

Use `RunBudget` for each bounded batch. Enforce the smaller applicable configured limits on requests, details, duration, HTTP timeout, bytes, concurrency and boards per ATS. In addition, reserve each attempt atomically in shared DB windows before sending. Start with at most three concurrent requests globally, one per host and at least two seconds between starts per host. Do not let restarts or concurrent workers reset counters. Count optional direct probes against the same policy when indexing is active. No automatic paid requests.

Select by due time with rotation between ATS families and oldest unfinished work first within a priority class. The cap is per batch. A fourth board must become eligible on the next batch even if the first three are very active. On timeout or 5xx, defer with exponential backoff and positive jitter. Pause after five consecutive failures. A family with more than 20% transient failures over its last 50 requests pauses for 15 minutes, then admits one test request. Longer server or policy waits prevail. A blocked tenant cannot consume another tenant's slots. Store next due time, reason, coverage age and next action.

**Capacity check.** Thirty boards polled every 15 minutes need at least `30 × 4 = 120` list requests per hour even when every board fits on one page. That leaves no capacity for details or verification. Five priority boards every 15 minutes plus 25 ordinary boards every four hours average `20 + 6.25 = 26.25` list requests per hour **before** extra pages, details, robots and verification. Stagger start times. Forecast requests from observed per-board costs. Apply a board-specific minimum even if it exceeds the normal schedule. If a plan exceeds capacity, show the deficit and slow lower-priority work. Never claim a 15-minute SLA.

**Adaptive experiment after seven days of usable telemetry.** Run a replay before enabling. Use only new, distinct post-baseline IDs observed between complete inventories. Initialize each board with one event and 20 hours of exposure. Add new IDs to the event count and elapsed hours to exposure per completed interval. Decay both by 10% weekly. Keep partial cycles out of training and count their newly observed IDs exactly once at reconciliation.

```text
arrival_rate = event_count / exposure_hours
weight = 4 for a designated priority employer, otherwise 1
cost = max(1, moving average requests per completed poll excluding verification)
interval_hours = clamp(scale * sqrt(cost / (weight * arrival_rate)), permitted_floor, permitted_ceiling)
expected_collection_requests_per_hour = sum(cost / interval_hours)
```

Use a moving average with 20% weight on the latest completed cycle. Set ceiling to 24 hours unless the source requires a slower floor, in which case surface that conflict and exclude it from the freshness promise. Solve `scale` by bisection to fit the remaining collection budget after reserves, including forecast maintenance. If all floors fit, use them. If even all ceilings cannot fit, declare `capacity_limited`, rotate oldest due boards and expose overdue counts. A short burst after new jobs may halve the next two intervals only within limits. Keep seasonality disabled until measured. Compare fixed and adaptive runs at equal requests using delay, ready jobs, misses and host throttling.

**What infrastructure costs mean.** Track worker CPU time, database size and growth, transfer bytes and any authorized service fees separately. Daily cost equals measured resource quantities multiplied by approved unit rates, plus allocated fixed hosting fees. Avoid double-counting CPU on fixed-price machines. A local run can incur zero new provider charges while still using existing resources. Missing rates yield `unknown`, never a fabricated zero. Show per-day requests, bytes, storage and cost per new strict job. Use null when there are no such jobs.

## 9. Operator interface and API

### B13 · Extend the existing research page

Add **Channel B index** to `/research`, independent of Run benchmark. Include an obvious synthetic/live badge, last complete scan, current coverage, board counts and warnings. Never automatically switch data mode. Reuse the existing keyword, country, state, experience and remote controls with a city input and clear time-basis selector. Show explicit chips for all applied filters. Do not silently use the benchmark's relaxed switches.

- Results show **Primary**, **Related**, **Employer posting** and **Needs review** counts. Primary is the default. Never mix diagnostics into results. Show employer, exact title, matched location, experience evidence, posted/found dates, data origin and link status. Expand to view the permitted original JD. Only verified forms get a direct Apply button. Employer postings get “View employer posting”.
- When primary is zero, display the leading reasons and counts. Examples include “2 related jobs match in California”, “1 matching job needs a link check” or “3 boards incomplete, 12 details pending”. If all relevant boards are blocked or incomplete, say coverage is unavailable or partial. Never infer there are no jobs in California. Offer explicit filter changes only.
- In Manage employers show configured, discovered, approved, accessible, empty, blocked, due and overdue separately. Report the last error, attempted requests, matched controls, detail backlog and next action per employer. Display permission status without private notes. Advise adding eligible software employers when the ADP cohort is irrelevant.
- Search and verification actions must use distinct buttons. Cancel old UI requests or ignore out-of-order responses. Clear stale results on changed filters or errors. Render all third-party strings as text and validate URLs. Disable exports containing restricted content.

**New API prefix** `/api/v1/research/index`. Enforce `research_routes_enabled`, `RESEARCH_INDEX_ENABLED` and local operator access on every route. Deny unknown or remote clients. Reuse current guards, validate browser origin for state changes and avoid trusting arbitrary forwarded headers. No unauthenticated external rollout. Keep `/research/runs`, `/research/boards` and all old artifacts readable.

| Method and suffix | Contract |
|---|---|
| `GET /status` | Mode, eligible boards, coverage, last complete cycle, pending counts, budget used/remaining, effective limits, worker heartbeat, blockers and summarized reasons. |
| `GET /boards` | Paginated by platform, health and approval with sanitized source ID, coverage and next action. Existing board management remains the config writer. |
| `POST /sync` | Body `{source_ids, dry_run, confirm_live, idempotency_key}`. Default dry run plans work only. Live needs both env guards and explicit confirmation. Queue bounded work in PostgreSQL and return 202 + batch ID. Return 409 if no worker is available. |
| `GET /sync/{batch_id}` and `POST /sync/{batch_id}/cancel` | Per-board progress, deferred work and errors. Cancellation prevents new calls, preserves committed positives and forbids missing-job deductions. |
| `POST /demo/advance` | Synthetic-only transition from demo cycle one to two, idempotent on repeated clicks. Require loopback, explicit development/test environment, seeded demo identity and no live flags. No external calls. |
| `POST /search` | Read-only indexed search, no remote I/O. Fixed filter and result contract below. Never start a scrape on empty results. |
| `GET /jobs/{id}` | Permitted JD, current evidence and job-specific URLs after policy recheck. No background fetch, no raw vendor payload. |
| `POST /jobs/{id}/review` | Record a manual decision per B04 with explicit evidence and expected job version. Stale submissions return 409. No automated application. |

Use 404 for disabled routes or absent records, 403 for unauthorized operations, 422 for invalid fields and 409 for an idempotency key reused with a different payload. Replaying the same request returns the original batch. Bind keys to operation, operator, mode and normalized payload. If the index database fails, return 503 with a trace ID. Never fall back to paid collection.

**Example indexed request** for a recent employer publication. Use `null` for `window_minutes` to search all ages. Keep legacy `limit_per_source` on benchmarks only.

```json
{
  "data_mode": "dry_run_synthetic",
  "platforms": ["greenhouse", "lever", "ashby", "workday", "adp", "careerpage"],
  "keyword": "Python Developer",
  "country": "US",
  "location": "California",
  "city": null,
  "experience_level": "entry_level",
  "remote_only": false,
  "include_related": true,
  "time_basis": "publication",
  "window_minutes": 60,
  "group": "primary",
  "page_size": 20,
  "cursor": null
}
```

Require explicit mode (`dry_run_synthetic` or `live`) and keyword. Optional `employer_ids` applies only to registered employers in that mode. Default platforms to all six, country and other constraints to null, related to true, group to primary, time basis to publication and rolling window to null. Validate `window_minutes` in 1–43,200. For `calendar` require inclusive `date_from`, `date_to`, IANA `timezone` and no rolling window. Limit pages to 1–100. Reject unknown sources, invalid combinations, unrelated group requests when disabled and control characters.

Return `as_of`, `data_mode`, `effective_query`, `rule_version`, `coverage`, `group_counts`, `first_failure_counts`, `items`, `next_cursor` and `partial`. Items carry cluster and posting IDs, evidence and clocks from B02–B04. Totals apply before pagination. Bind opaque cursor to query, group, mode, reference time, inventory revision and sort tuple. On inventory change return 409 `index_changed` and reload page one. Recheck policy and expired links on every page. Never expose stored secrets or use untrusted cursor values as SQL.

### B14 · Provide a reproducible CLI

Implement these subcommands under `python -m scripts.channel_b_index`. Document flags in `--help` and examples in `docs/channel_b_index.md`. Default to no network and no writes unless explicitly requested.

| Command after module name | Expected behavior |
|---|---|
| `preflight` | Read settings, DB head, worker readiness and registry summary with redacted blockers. Never probe an employer automatically. |
| `discover --csv <path> --dry-run` | Parse URL candidates offline. `--commit` instead of `--dry-run` stores candidates only. |
| `import-feed --file <path> --dry-run` | Validate B10 locally. `--commit` needs recorded feed rights and duplicate checks. No outbound requests. |
| `seed-demo --commit` | Insert or reset only the named synthetic fixture set in an isolated development/test database. Refuse production. |
| `sync-once --source-id <id> --dry-run` | Print projected operations and caps. `--live --yes` instead of `--dry-run` requires both live flags and source permission. Return actual sanitized counters. |
| `worker --live --yes` | Requires the worker flag, both live flags and a permitted board. Poll at most once per 60-second tick for due tasks. Stop on shutdown, cancellation or lost authorization. |
| `simulate --days 7` | Compare fixed and adaptive policies offline. Label simulated results separately. |

Dry run, live and commit modes are mutually exclusive. Live flags are `RUN_LIVE_TESTS=1` and `RESEARCH_LIVE_ENABLED=true`. Never set them in example defaults or test fixtures that can reach the network. A scheduled loop is a separate local command, never a FastAPI startup side effect.

## 10. Acceptance tests the IDE agent must implement

### Golden search and two-poll demo

Create `tests/research/fixtures/channel_b_index/` with self-authored data and HTTPX stubs. Use a fixed test clock of `2026-12-16T10:00:00Z`. For the interactive demo shift every timestamp by the same offset to the injected demo clock and display “Synthetic”. Start after an empty, complete setup inventory. Except where overridden, each row is a distinct active listing for a different synthetic identity, in San Jose, California, US, requires one year of experience, has a full permitted JD, a matching verified application form, a documented initial publication at 09:30 UTC and first observation at 09:45 UTC. Use identical time semantics only in normalized fixtures. Raw adapter fixtures must follow B09–B11.

| ID | Job and single relevant distinction | Expected group using section 9 request |
|---|---|---|
| J01 | Junior Python Developer | primary |
| J02 | Backend Engineer, “Build our APIs in Python” | related |
| J03 | Account Executive selling Python tools | rejected, wrong role |
| J04 | Junior Python Developer, Austin TX | rejected, wrong state |
| J05 | Junior Python Developer, Toronto ON Canada | rejected, wrong country |
| J06 | Senior Python Developer, 5+ required | rejected, wrong experience |
| J07 | Backend Engineer, Java required and Python only a bonus | rejected, weak skill evidence |
| J08 | Python Developer, specific verified posting with Apply button, form unverified | posting |
| J09 | Python Developer, job-specific page has only a site search form | review, no verified application |
| J10 | Python Developer, exact first publication yesterday at 09:00 UTC | rejected, stale publication |
| J11 | Python Developer, Workday “Posted Today” and no exact timestamp | review, publication unknown |
| J12 | Python Developer, description is a teaser | review, incomplete JD |

**Expected assertions before pagination.** Each row occurs exactly once. No extra synthetic jobs may leak in.

| Query change | Primary | Related | Posting | Review | Rejected |
|---|---:|---:|---:|---:|---:|
| Publication within 60 minutes | 1 | 1 | 1 | 3 | 6 |
| Discovery within 20 minutes | 3 | 1 | 1 | 2 | 5 |
| No time filter | 3 | 1 | 1 | 2 | 5 |
| Publication within 10 minutes | 0 | 0 | 0 | 1 | 11 |

For the 10-minute window J11 is the only review item. A known hard mismatch takes priority over a missing link or incomplete JD. With `group=primary` the original request returns J01 only. With `group=related` it returns J02 only. User-facing counts and API totals must agree.

At 10:05 simulate a complete second inventory adding J13, a Workday Junior Python Developer with San Jose eligibility, valid JD, verified form and relative “Today” only. Repeat the same inventory after a worker restart. J13 contributes exactly one new ID, appears under discovery, stays out of strict publication, and J01 retains its original first-seen time. Use a fixed clock in the assertions. Do not depend on real-time sleep.

### Regression matrix

Keep the 42 existing benchmark labels. Add indexed tests under `tests/research/test_channel_b_*.py` and database tests under `tests/integration/test_channel_b_*.py`. Every item below needs an assertion with evidence in the handoff.

| ID | Test | Pass condition |
|---|---|---|
| T01 | Golden rows, no-match query, Data Analyst and Account Executive as targets | Exact counts above, no fillers, other roles work independently. |
| T02 | Mandatory vs preferred skills, negated Python, mobile only, C++, .NET, unknown experience, false junior | No incidental skill acceptance. Preserve punctuation and strict tier semantics. |
| T03 | Two location objects, US vs Canada, nationwide eligible remote, CA excluded, hybrid and missing state | Match a single eligible object, no cross-location mix or silent expansion. |
| T04 | Greenhouse `first_published` on detail only, update only, deadline passed, date-only, future and exact cutoff | Correct time and precision, update never becomes publication. |
| T05 | Ashby `isListed=false` then true, republish, missing ID, multiple locations | No unlisted results. Repeated publication never refreshes discovery. |
| T06 | Lever EU pagination, same site on global host, second-page match, lists, edit, missing dates | Separate boards and complete JD. Correct links and time fallback. |
| T07 | Two plausible jobs Austin then San Jose for Workday **and** ADP. Limit one detail per pass. | List complete, details pending = 1 after pass one. Pass two recovers the remaining job. Only San Jose can pass. No loss even when the second row is the only match. |
| T08 | Workday empty search, locale path, duplicate paths, invalid path, denied host, 429 on page two and schema drift | No guessed URLs, false exhaustion, mass closure or early retry. Other families continue. |
| T09 | ADP shared `cid` with two centers, skip 1 then 21, repeated page, mismatched item, no external ID, MyJobs | No collision, bogus public link or unsupported network call. |
| T10 | JSON-LD graph, two same-title jobs, structured address, remote eligibility, expired deadline, JS-only list | Separate identities and correct location. Unsupported coverage is explicit. |
| T11 | Search/newsletter forms, CTA only, JS shell, CAPTCHA, valid job form, job-ID mismatch, redirects and expired manual review | Strict only with actual matching form evidence. No form submission or bypass. |
| T12 | Repeated poll, identical file, 304, changed JD, matching URL, conflicting requisitions, reopen | No duplicate, no clock reset, one new version per change and no unsafe merge. |
| T13 | Two qualifying absences, one partial poll, empty anomaly, detail 404, return after eight days | Only the defined closure conditions can expire a job. Reopening counted separately. |
| T14 | Import without rights, permission expires mid-batch, revoked board, corrupt config, unsafe DNS, robots disallow, streamed excess bytes | No unauthorized traffic or restricted cached display. Bounded storage, no leaked sensitive values. |
| T15 | Two workers, lease loss, crash, stale writes, duplicate trigger, cancel, fourth board, host cooldown and HTTP date | No double commit, starvation, budget overrun or early retry. |
| T16 | API and UI filters, query change during request, invalid cursor, stale index, old artifacts, disabled flags | Correct statuses, no stale rows and zero outbound calls on search. Legacy routes still work. |
| T17 | Employer feed with older close, duplicate upsert, missing public flag and applicant fields | Events are ordered and idempotent. Reject restricted fields. File-origin rows remain distinct in coverage reports. |
| T18 | Migration up, down, up on disposable PostgreSQL, production constraint and mixed data modes | No schema drift or production writes. Synthetic and live identities never merge. |
| T19 | Simulate 30, 400 and 2,500 boards with skewed sizes, 429s and constrained budgets | Report tail delay, outstanding work and feasible capacity. No additional live employers or paid requests. |

## 11. Validation against real jobs and release decision

**Use an independent control list.** A result count alone cannot distinguish a bad scraper from a board that has no suitable openings.

1. Freeze the exact query, rule version, reference time, approved board IDs, source routes and effective limits. Test Workday and ADP independently before a combined Channel B run. Include one non-Python role and one impossible role.
2. On each approved employer site, an independent reviewer checks a bounded sample in the same observation window. Record employer, public job ID, public link, observed time, title, location, required years, Python requirement, application destination type, publication precision and expected outcome. Include matching, irrelevant and ambiguous jobs. Review the employer listing without submitting forms. No live checks if access is unavailable.
3. Target at least 20 independently confirmed positive controls and 20 hard negatives across the cohort, including both priority platforms where obtainable. Record actual sample size and gaps. No eligible positives means recall is **unmeasured**. Recheck changed or closed jobs separately. Never label from the system's own scores.
4. Compare the benchmark and index on the same permitted snapshot or observation window. For each missed control trace **board enrolled → list returned ID → detail fetched → normalized → role → location → experience → time → JD → link → dedup → visible**. Save the first failing step and correction. Distinguish vendor 429, absent listing, excluded by policy, parser bug, pending detail, failed quality and genuine mismatch.
5. Collect at least seven days of telemetry before judging adaptive polling. Start with a single permitted board per family where available. Expand to the existing approved cohort only after caps and correctness pass. New boards require independent authorization.

| Metric | Exact calculation or pilot target |
|---|---|
| Precision at 20 | Independently relevant jobs among first 20 displayed ÷ number actually reviewed there. Label all available up to 20 and show sample size. Target ≥95% separately for primary and related. Zero wrong-country, hard-location or clearly unrelated jobs. |
| Listing recall | Confirmed eligible control IDs found in inventory ÷ eligible controls on covered boards. Target ≥95%. Report uncovered controls separately so missing boards stay visible. |
| Ready-result recall | Confirmed strict eligible control IDs returned across all pages ÷ all independently confirmed strict eligible controls in the declared scope. Target ≥90%. Break down gaps by stage. |
| Strict usability | Every ready row has complete permitted employer text and verified direct form evidence. One counterexample fails the gate. Track postings and reviews separately. |
| Discovery and readiness delay | For documented exact original times only, measure first seen minus original publication and first ready minus original publication. Report median, p90, p95, sample count and missing timestamp share. Separate baseline, reopened and still-pending cases. |
| Priority freshness | Proposed pilot objective of p90 discovery within 30 minutes for priority boards at a permitted 15-minute interval. Require at least 30 eligible observations before claiming it. For undated jobs report actual poll gap and processing delay only. |
| Board coverage | Recently complete approved boards ÷ in-scope approved boards. Also report candidates, blockers, missing detail count, oldest pending age, verified form rate, 429 rate and missed cycles by platform. |
| Search cost and speed | Zero external requests per indexed search. Measure p95 over 100 warmed queries on 10,000 synthetic listings, target ≤1 second on documented test hardware. Record spend separately from resource usage. |

All zero denominators yield null with an explanation. These are proposed acceptance targets, not measured production results. The live pilot is **inconclusive** for sources without enough controls or evidence. Do not gate offline implementation on sample availability. Never report all sources ready because synthetic tests passed.

### Commands and delivery checklist

Run from the project root after implementation. Use a fresh local test database without real data. The repository's integration suite truncates tables and runs migrations. Validate `TEST_DATABASE_URL` using the existing guard **before** running Alembic. It must end in `_test` and differ from the application database. Do not print credentials. Treat unexpected skips as unverified.

```powershell
python -m pytest -q -m "not live and not integration"
python -m pytest -q tests/research
git diff --check
$env:RESEARCH_INDEX_ENABLED = "true"
python -m scripts.channel_b_index preflight
```

Run this separate block only on a known disposable test database. If the guard fails, stop this block and finish all independent checks.

```powershell
python -c "import runpy; runpy.run_path('tests/integration/conftest.py')['resolve_test_database_url']()"
if ($LASTEXITCODE -ne 0) { throw "Unsafe or missing test database" }
$previousAlembicUrl = $env:ALEMBIC_URL
$env:ALEMBIC_URL = $env:TEST_DATABASE_URL
try {
    python -m alembic upgrade head
    if ($LASTEXITCODE -ne 0) { throw "Migration failed" }
    python -m alembic check
    if ($LASTEXITCODE -ne 0) { throw "Schema drift" }
    python -m pytest -q -m "integration and not live" tests/integration
    if ($LASTEXITCODE -ne 0) { throw "Integration tests failed" }
} finally {
    $env:ALEMBIC_URL = $previousAlembicUrl
}
```

For the demo, use a separate migrated local development database. Keep both live flags off. Run `python -m scripts.channel_b_index seed-demo --commit`, then `python -m uvicorn app.main:app --host 127.0.0.1 --port 8000`. Open `/research`, select Channel B index and Synthetic. Reproduce section 10. Provide a fixture-only **Advance demo poll** action limited to the isolated synthetic dataset. Refuse it on a production environment.

**Rollback.** Stop the loop, disable the three index flags, release leases and verify the benchmark and original dashboard still work. Leave isolated inventory intact subject to retention. Do not downgrade a populated database without backup and explicit authorization. Test downgrade on the disposable database only.

**Final handoff from the IDE agent**

- Deliver working changes, migration, sanitized example config, fixtures, tests and `docs/channel_b_index.md`. Update `docs/search_quality_validation.md` with a dated section that preserves the prior results. Document changes to the new workflow in `docs/scaleChannelplan.md`.
- Include baseline and final SHAs, changed files, commands, actual test counts, B01–B14 and T01–T19 status, golden query outputs, screenshot of the labelled demo, network request counts and rollback evidence.
- Give one row per platform with separate technical, permission, live inventory and strict-result status. Use `PASS`, `FAIL`, `BLOCKED` or `NOT RUN` with a reason and next action. List direct and employer-feed evidence separately. Record measured coverage and costs without secrets or full job text.
- End with three independent decisions covering offline build acceptance, live pilot evidence and readiness to expand. Do not present the plan, sample numbers or offline checks as live proof.
