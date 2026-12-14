<!--
PR review process — Nikita, 2026-09-30, for every contributor.
Recorded in .claude/decisions.md §"Nikita's rulings 2026-09-27…30". Reviewer prompt:
docs/review/pr-review-brief.md.
Fill in EVERY section before requesting review. A PR without pasted exit codes is not
ready for review, and the reviewer will send it back without reading the diff.
-->

## What and why

Adds a "Demo" tab to the logged-out navbar (desktop and mobile). Clicking it opens the Dale
demo popup, which is what the "Watch the demo" button on /book-a-call used to do. That button,
its section and its CSS are removed, so the demo lives in one place.

Branch `feature/add-demo-Navbar`, 2 commits on `origin/main`:
- `784a18808` feat(marketing): navbar Demo tab opens the Dale demo popup; remove book-a-call Watch demo button
- `1753c1306` fix(marketing): close the 640px media block in booking.css so the build compiles

Reviewer must NOT miss:
- **Logged-out only.** The authenticated header has no tabs, so signed-in users get no Demo tab.
- **`/demo` nav item removed** (it was held behind `DEMO_PAGE_LIVE`; with the flag on it would have shown a second "Demo"). The flag now controls only the homepage hero's "See Demo" CTA (`hero-surge.tsx`), which still links to `/demo`, a page that does not exist. Decide that CTA before the flag is flipped.
- **Dale returns 403 on localhost** ("This demo is not authorized to be embedded"). Dale allows only our real domains. Check the popup on a deployed domain.
- **Conflict resolution.** `origin/main` had moved the active-tab styling into `navClassName(pathname, href)`. That helper is kept; the Demo buttons use a fixed inactive class (`DEMO_TAB_CLASS_NAME`) so they never look active.
- **The build was broken on the first commit** (unclosed `@media` in `booking.css`). Vitest, tsc and eslint do not compile CSS, so they did not catch it. Fixed in `1753c1306`.

## Author self-check — before requesting review

Commands were run in the main checkout, not a worktree (see "Deviations" below).

- [x] **Lint** — `eslint .` (equivalent of `npm --prefix apps/web run lint`; I did not run the npm script) → `EXIT=0`. 0 errors, 1 warning: unused eslint-disable at `__tests__/harness/prepush-gate.test.ts:851`, not from this branch. Checked at `784a18808`; the later commit only changes CSS.
- [x] **Typecheck** — `tsc --noEmit` (equivalent of `npm --prefix apps/web run typecheck`) → `EXIT=0`. At `784a18808`.
- [ ] **Full test suite** — `vitest run` → `EXIT=1`. Counts at `784a18808`: **830 files passed, 17 failed; 13,545 tests passed, 43 failed, 14 skipped.** Not at `1753c1306` and not in a worktree. Not clean, see below.
- [x] **Build** — `next build` (equivalent of `npm --prefix apps/web run build`) → `EXIT=0`, at the content of `1753c1306`. The `784a18808` build failed (CSS syntax); it passes after the fix.
- [ ] **Independent AI review** — not requested yet. Needs a fresh session with `docs/review/pr-review-brief.md` and this diff.

Playwright e2e was not run: the e2e web server cannot start on this machine (`spawn npm ENOENT`). Flow M (`m-navbar-demo-popup.spec.ts`) and the edited `d-role-gating` and `n-book-a-call-layout` specs are unexecuted.

```text
eslint .                                  EXIT=0  (0 errors, 1 warning, not this branch)
tsc --noEmit                              EXIT=0
vitest run          @784a18808            EXIT=1  830 passed / 17 failed files;
                                                  13545 passed / 43 failed / 14 skipped tests
next build          @1753c1306 content    EXIT=0
playwright e2e                            NOT RUN (web server: spawn npm ENOENT)
```

### Failing tests: what is known

All 17 failing files are outside this branch's changes (the branch touches only the navbar, the
book-a-call page and its CSS, the Dale hook and their tests). The header, page-gate and
security-headers tests pass. The failures I could trace are environment issues on this Windows
checkout:
- Path matching with backslashes (e.g. `guardian/demo-trigger-removed.test.ts` checks `endsWith("(admin)/admin/page.tsx")`).
- Tests that need bash/WSL (`harness/validate-completion-report-*`, `harness/prepush-gate`).
- The push gate is not armed here (`core.hooksPath` unset), which `harness/hooks-arming` checks.

**Not verified:** whether these 43 tests also fail on `origin/main`. My baseline run there was
blocked by the suite's Supabase test-credential `globalSetup` (a worktree has no `.env.local`).
CI or a Linux run with credentials is needed to settle this.

### Deviations from the template

- Commands were run in the main checkout, not a worktree, as the template requires.
- Lint and typecheck were run as `node_modules/.bin` tools directly, not via the `npm --prefix` scripts.
- The test run predates the CSS fix commit. CSS is not part of vitest's run, and the page-gate test reads `booking.css` only for a footer rule, which still passes.

### Independent AI review verdict

```text
<pending: paste the reviewer's VERDICT line and BLOCKING / FOLLOW-UP / NIT checklist>
```

- [ ] Every BLOCKING item from that review is fixed, or answered here with a reason.

## How review works on this PR

- Review comments are a **numbered checklist**. Each item is **BLOCKING**, **FOLLOW-UP** or **NIT**, with `file:line`, the exact change, and how to verify it.
- **Only BLOCKING holds the merge.** FOLLOW-UP becomes a card; NIT is the author's choice.
- **Two rounds at most.** After round two, small mechanical BLOCKING leftovers (under ~10 lines, no product judgement) are finished by the reviewer; design questions go back to the author.

## Round log

| Round | Reviewer | BLOCKING open | Notes |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
