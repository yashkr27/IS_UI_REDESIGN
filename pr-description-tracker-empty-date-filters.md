## What and why

Show the filter chrome and run-date dropdown when a selected run has no jobs, instead of the standalone no-runs card. The server delivery copy is used only for the initially selected date, and other empty dates get a generic message with a pointer to earlier dates (`EARLIER_DATES_HINT`). Adds a render test covering the zero-row case.

Task spec / card: <link — not provided>

Details a reviewer must not miss:
- `TrackerWorkspace` shows the standalone card only when `isEmpty` is true (no runs, or run history unreadable). It no longer swaps the table out when `rows.length === 0`.
- `TrackerTable` takes a new optional `emptyCopy` prop. Zero-row message rules:
  - Initial date, no search: delivery sentence plus the hint.
  - Any other empty date, no search: "No jobs for this date." plus the hint.
  - Active search with no hits: "No results match your filters." (unchanged, since search spans all dates).
- The hint is hidden under "All dates" and when there is only one run date.
- `deliveryEmptyCopy` and `delivery-history.ts` are untouched (the "ONE sentence" contract).
- Not covered by a test: the "other empty date" branch. A server render cannot change the selected date, so it is covered by code reading only.

## Author self-check — before requesting review

Commit under review: `72fb57e15` on `feature/tracker-empty-date-filters`.

Commands below were run in a fresh detached worktree at `72fb57e15` (`npm --prefix apps/web <script>`, the template's exact scripts), except where noted.

- [x] **Lint** — `npm --prefix apps/web run lint` → `EXIT=0`
- [x] **Typecheck** — `npm --prefix apps/web run typecheck` → `EXIT=0`
- [ ] **Full test suite** — `npm --prefix apps/web run test` in the worktree → **not runnable there**: `vitest.globalSetup.ts` refuses an unarmed worktree (`apps/web/.env.local` is missing), so the run aborts before any test executes. Test evidence is therefore the **main-checkout run** below.
- [x] **Build** — `npm --prefix apps/web run build` → `EXIT=0`, route table and middleware generated.
- [ ] **Independent AI review** — **not run.**

Test evidence (main checkout, which has `apps/web/.env.local` and so arms the RLS suites; run at `72fb57e15`):

```text
npx vitest run tracker            42 files, 761 / 761 passed
npx vitest run tracker-workspace  20 / 20 passed (includes the new zero-row test)
npx vitest run tracker-table      96 / 96 passed
npx vitest run (full apps/web)    3,144 suites, 13,056 tests
                                  13,010 passed, 32 failed, 14 pending
                                  32 failures in 16 files, none tracker-related
```

The 16 failing files: `__tests__/guardian/*` (7), `__tests__/harness/*` (6), `lib/mailbox`, `lib/queue/job-id`, `api/applications/unlock`.
The author reports these as environment-only (hooks not armed, no `DATABASE_URL`, Windows paths). I have **not** run them on `main` to confirm.

Build warning (not an error): `bullmq` "Critical dependency" via `app/api/applications/approve/route.ts` (third-party).

### Process deviations (disclosed)
- The main-checkout test run was **not** done in a worktree. The fresh worktree could not run the full suite because `.env.local` is gitignored and absent there; I did not copy credentials into it.
- `scripts/bootstrap-worktree.sh` could not complete on this Windows machine (bash/WSL unavailable, `python3` missing, npm ENOENT under Git Bash). Web dependencies were installed with `npm --prefix apps/web ci` instead.
- A `next dev` server was stopped to unlock `apps/web/.next` for the earlier build.

### Independent AI review verdict

```text
NOT RUN — no fresh-session review has been done on this diff yet.
```

- [ ] Every BLOCKING item from that review is fixed, or answered here with a reason. (N/A until the review is run.)

## How review works on this PR

- Review comments are a **numbered checklist**. Each item is **BLOCKING**, **FOLLOW-UP** or **NIT**, with `file:line`, the exact change, and how to verify it.
- **Only BLOCKING holds the merge.** FOLLOW-UP becomes a card; NIT is the author's choice.
- **Two rounds at most.** After round two, small mechanical BLOCKING leftovers (under ~10 lines, no product judgement) are finished by the reviewer; design questions go back to the author.

## Round log

| Round | Reviewer | BLOCKING open | Notes |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
