import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE_URL = process.env.VERIFY_URL || "http://127.0.0.1:3030";
const ARTIFACT_DIR =
  process.env.ARTIFACT_DIR ||
  "C:\\Users\\hp\\.gemini\\antigravity\\brain\\8577999d-773d-4b27-b834-6944efb7d945";

function findChromium() {
  const base = path.join(process.env.LOCALAPPDATA || "", "ms-playwright");
  if (fs.existsSync(base)) {
    const dirs = fs
      .readdirSync(base)
      .filter((d) => d.startsWith("chromium-"))
      .sort()
      .reverse();
    for (const d of dirs) {
      const candidate = path.join(base, d, "chrome-win64", "chrome.exe");
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  const edge = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
  if (fs.existsSync(edge)) return edge;
  throw new Error("Could not locate Playwright Chromium or Edge");
}

const executablePath = findChromium();
const results = {
  baseUrl: BASE_URL,
  checks: {},
  consoleErrors: [],
  pageErrors: [],
  failedRequests: [],
  screenshots: [],
};

function record(name, pass, detail) {
  results.checks[name] = { pass, detail };
  console.log(`${pass ? "PASS" : "FAIL"} [${name}]`, detail);
}

const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});

async function measureSheetFit(page) {
  return page.evaluate(() => {
    const root = document.querySelector("[data-book-experience]");
    const chapter = root?.getAttribute("data-active-chapter") || "";
    const body = document.querySelector(`[data-sheet-body="${chapter}"]`);
    const section = body?.querySelector("section");
    const scrollH = body ? body.scrollHeight : 0;
    const clientH = body ? body.clientHeight : 0;
    const verticalOverflowPx = Math.max(0, scrollH - clientH);
    const horizontalOverflowPx = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
    let verticalFillRatio = 0;
    if (body && section && clientH > 0) {
      const cs = getComputedStyle(body);
      const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      const avail = Math.max(1, clientH - padY);
      verticalFillRatio = +(Math.min(1, section.getBoundingClientRect().height / avail)).toFixed(3);
    }
    return {
      chapter,
      scrollH,
      clientH,
      verticalOverflowPx,
      horizontalOverflowPx,
      verticalFillRatio,
    };
  });
}

async function waitForSingleSpread(page) {
  await page
    .waitForFunction(() => document.querySelectorAll("[data-book-spread]").length === 1, {
      timeout: 3000,
    })
    .catch(() => {});
  await page.waitForTimeout(160);
}

async function auditSharpGeometry(page) {
  return page.evaluate(() => {
    const offenders = [];
    for (const el of document.querySelectorAll("button, a, input, div, span, section, footer")) {
      if (el.closest("[hidden], .sr-only, svg")) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) continue;
      const radii = [
        parseFloat(cs.borderTopLeftRadius) || 0,
        parseFloat(cs.borderTopRightRadius) || 0,
        parseFloat(cs.borderBottomRightRadius) || 0,
        parseFloat(cs.borderBottomLeftRadius) || 0,
      ];
      const maxR = Math.max(...radii);
      if (maxR >= 8) {
        offenders.push({
          tag: el.tagName,
          maxR,
          cls: String(el.className || "").slice(0, 60),
          text: (el.textContent || "").trim().slice(0, 28),
        });
      }
    }
    return { offenderCount: offenders.length, sample: offenders.slice(0, 6) };
  });
}

try {
  // ── 1. HTTP Asset Verification ────────────────────────────────────────────
  const glbRes = await fetch(`${BASE_URL}/models/Jobby_New_Mascot.glb`);
  const glbBuf = Buffer.from(await glbRes.arrayBuffer());
  const glbMagic = glbBuf.subarray(0, 4).toString("ascii");
  record("asset_glb_http", glbRes.status === 200 && glbMagic === "glTF" && glbBuf.length > 500000, {
    status: glbRes.status,
    magic: glbMagic,
    bytes: glbBuf.length,
  });

  const posterRes = await fetch(`${BASE_URL}/models/jobby-poster.png`);
  const posterBuf = Buffer.from(await posterRes.arrayBuffer());
  record("asset_poster_http", posterRes.status === 200 && posterBuf.length > 10000, {
    status: posterRes.status,
    bytes: posterBuf.length,
  });

  // ── 2. Real Laptop Viewport (1280x650 at 100% zoom!) Full Tear-Away Flow ──
  const laptopContext = await browser.newContext({
    viewport: { width: 1280, height: 650 },
    deviceScaleFactor: 1,
  });
  const page = await laptopContext.newPage();
  let loadCount = 0;
  page.on("load", () => {
    loadCount += 1;
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") results.consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => results.pageErrors.push(String(err)));
  page.on("requestfailed", (req) => {
    if (!req.url().includes("Jobby_New_Mascot.glb")) {
      results.failedRequests.push(`${req.url()} (${req.failure()?.errorText})`);
    }
  });

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  const initialLoadCount = loadCount;
  await page.waitForTimeout(450);

  // Sample Jobby's explicit Welcome introduction + forward Z approach + no bottom tab bar
  const jobbySamples = [];
  const seenModes = new Set();
  for (let i = 0; i < 16; i++) {
    const snap = await page.evaluate(() => ({
      mode: document.querySelector("[data-book-experience]")?.getAttribute("data-jobby-mode") || "",
      rt: window.__JOBBY_RUNTIME__ || null,
    }));
    if (snap.mode) seenModes.add(snap.mode);
    if (snap.rt) jobbySamples.push(snap.rt);
    await page.waitForTimeout(200);
  }

  const welcomeCheck = await page.evaluate(() => ({
    hasBottomTabBar: Boolean(document.querySelector('[data-book-dock="true"]')),
    hasPaperHud: Boolean(document.querySelector('[data-paper-hud="true"]')),
    hasRemovedEyebrow: /ai \+ human job search agent/i.test(document.body.textContent || ""),
    hasRemovedHeroSpeechBox: Boolean(document.querySelector('[data-jobby-speech="hero"]')),
    hasRemovedBottomBar: Boolean(
      document.querySelector('[data-folio-counter="true"]') ||
        document.querySelector('[data-hud-pause="true"]'),
    ),
    h1Text: document.querySelector("h1")?.textContent || "",
  }));

  const maxFlipperWave = Math.max(...jobbySamples.map((s) => s.flipperWave ?? 0), 0);
  const maxAntennaWiggle = Math.max(...jobbySamples.map((s) => s.antennaWiggle ?? 0), 0);
  const maxWorldZ = Math.max(...jobbySamples.map((s) => s.worldZ ?? -1), -1);

  const fit1 = await measureSheetFit(page);
  const geomWelcome = await auditSharpGeometry(page);
  const welcomeShot = path.join(ARTIFACT_DIR, "v14-laptop-welcome.png");
  await page.screenshot({ path: welcomeShot });
  results.screenshots.push(welcomeShot);

  record(
    "welcome_jobby_intro_and_clean_chrome",
    !welcomeCheck.hasBottomTabBar &&
      welcomeCheck.hasPaperHud &&
      !welcomeCheck.hasRemovedEyebrow &&
      !welcomeCheck.hasRemovedHeroSpeechBox &&
      !welcomeCheck.hasRemovedBottomBar &&
      /hey, i'm jobby/i.test(welcomeCheck.h1Text) &&
      /end-to-end job search/i.test(welcomeCheck.h1Text) &&
      maxFlipperWave > 0.2 &&
      maxAntennaWiggle > 0.08 &&
      maxWorldZ > 0.05,
    {
      ...welcomeCheck,
      seenModes: Array.from(seenModes),
      maxFlipperWave: +maxFlipperWave.toFixed(3),
      maxAntennaWiggle: +maxAntennaWiggle.toFixed(3),
      maxWorldZ: +maxWorldZ.toFixed(3),
    },
  );

  // Pull-to-refresh lock verification
  const hudCheck = await page.evaluate(() => ({
    htmlOs: getComputedStyle(document.documentElement).overscrollBehaviorY,
    bodyOs: getComputedStyle(document.body).overscrollBehaviorY,
    hasPeelCorner: Boolean(document.querySelector('[data-paper-peel-corner="true"]')),
  }));
  record(
    "pull_to_refresh_disabled_and_clean_stage",
    hudCheck.htmlOs === "none" && hudCheck.bodyOs === "none" && hudCheck.hasPeelCorner,
    hudCheck,
  );

  // Low-key silver-grey background lattice check
  const sampleLattice = () =>
    page.evaluate(() => {
      const c = document.querySelector("canvas[data-gravity-lattice]");
      const ctx = c?.getContext("2d");
      if (!ctx) return { alphaSum: 0, hash: 0, avgR: 0 };
      const d = ctx.getImageData(20, 80, 120, 120).data;
      let alphaSum = 0;
      let hash = 0;
      let rWeighted = 0;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3];
        if (a > 0) {
          alphaSum += a;
          rWeighted += d[i] * a;
          hash = (hash + a * ((i >> 2) % 97)) % 1000000007;
        }
      }
      return { alphaSum, hash, avgR: alphaSum > 0 ? Math.round(rWeighted / alphaSum) : 0 };
    });

  const ambA = await sampleLattice();
  await page.waitForTimeout(600);
  const ambB = await sampleLattice();
  await page.mouse.move(70, 140);
  await page.waitForTimeout(400);
  const hoverSample = await sampleLattice();

  record(
    "low_key_silver_grey_lattice",
    ambA.hash !== ambB.hash &&
      hoverSample.alphaSum > Math.max(ambA.alphaSum, ambB.alphaSum) * 1.2 &&
      hoverSample.avgR >= 130 &&
      hoverSample.avgR <= 178,
    { ambA, ambB, hoverSample },
  );

  // Tear Sheet 1 -> Sheet 2 (How It Works) via mouse wheel down
  await page.mouse.move(640, 320);
  await page.mouse.wheel(0, 140);
  await page.waitForTimeout(240);
  const flowFirstMode = await page.evaluate(() => ({
    chapter: document.querySelector("[data-book-experience]")?.getAttribute("data-active-chapter"),
    mode: document.querySelector("[data-book-experience]")?.getAttribute("data-jobby-mode"),
  }));
  await page.waitForTimeout(1650);
  await waitForSingleSpread(page);

  const seenSteps = new Set();
  for (let i = 0; i < 15; i++) {
    const st = await page.evaluate(() =>
      document.querySelector("[data-flow-step]")?.getAttribute("data-flow-step"),
    );
    if (st) seenSteps.add(st);
    if (seenSteps.size >= 2) break;
    await page.waitForTimeout(450);
  }
  await page.getByRole("tab", { name: "03 Align" }).click();
  await page.waitForTimeout(260);
  const flowHeaderMeta = await page.evaluate(() => {
    const hdr = document.querySelector('[data-sticky-sheet-header="how-it-works"]');
    const title = document.querySelector('[data-flow-step-title="true"]');
    const num = document.querySelector('[data-flow-step-number="true"]');
    const hdrCs = hdr ? getComputedStyle(hdr) : null;
    const titleCs = title ? getComputedStyle(title) : null;
    return {
      stickyPosition: hdrCs?.position || "",
      headerText: (hdr?.textContent || "").trim(),
      stepNumText: (num?.textContent || "").trim(),
      stepTitleText: (title?.textContent || "").trim(),
      titleFontWeight: Number(titleCs?.fontWeight || 0),
      titleFontSize: parseFloat(titleCs?.fontSize || "0"),
    };
  });
  const fit2 = await measureSheetFit(page);
  const geomFlow = await auditSharpGeometry(page);
  const flowShot = path.join(ARTIFACT_DIR, "v15-laptop-flow.png");
  await page.screenshot({ path: flowShot });
  results.screenshots.push(flowShot);

  record(
    "tear_down_to_visual_how_it_works",
    flowFirstMode.chapter === "how-it-works" &&
      flowFirstMode.mode === "spotlight" &&
      seenSteps.size >= 2 &&
      flowHeaderMeta.stickyPosition === "sticky" &&
      /how it works/i.test(flowHeaderMeta.headerText) &&
      flowHeaderMeta.titleFontWeight >= 700 &&
      flowHeaderMeta.titleFontSize >= 18 &&
      /role alignment/i.test(flowHeaderMeta.stepTitleText),
    { flowFirstMode, seenSteps: Array.from(seenSteps), flowHeaderMeta, fit2 },
  );

  // Tear Sheet 2 -> Sheet 3 (Signal Converter Machine)
  await page.waitForTimeout(450);
  await page.mouse.wheel(0, 140);
  await page.waitForTimeout(240);
  const shiftFirstMode = await page.evaluate(() => ({
    chapter: document.querySelector("[data-book-experience]")?.getAttribute("data-active-chapter"),
    mode: document.querySelector("[data-book-experience]")?.getAttribute("data-jobby-mode"),
  }));
  await page.waitForTimeout(1650);
  await waitForSingleSpread(page);
  await page.getByRole("button", { name: "Portal forms" }).hover();
  await page.waitForTimeout(240);
  const shiftInfo = await page.evaluate(() => ({
    packets: document.querySelectorAll('[data-signal-circuit="true"] animateMotion').length,
    activeLane: document.querySelector('[data-signal-circuit="true"]')?.getAttribute("data-active-lane"),
    speech: document.querySelector('[data-jobby-speech="comparison"]')?.textContent || "",
  }));
  const fit3 = await measureSheetFit(page);
  const geomShift = await auditSharpGeometry(page);
  const shiftShot = path.join(ARTIFACT_DIR, "v14-laptop-shift.png");
  await page.screenshot({ path: shiftShot });
  results.screenshots.push(shiftShot);

  record(
    "signal_converter_machine_sheet",
    shiftFirstMode.chapter === "the-shift" &&
      shiftFirstMode.mode === "spotlight" &&
      shiftInfo.packets >= 10 &&
      shiftInfo.activeLane === "2",
    { shiftFirstMode, shiftInfo, fit3 },
  );

  // First-Visit-Only Rule: Scroll UP -> NEVER spotlight; Scroll DOWN (revisit) -> NEVER spotlight
  await page.waitForTimeout(450);
  await page.mouse.wheel(0, -140);
  await page.waitForTimeout(320);
  const backState = await page.evaluate(() => ({
    chapter: document.querySelector("[data-book-experience]")?.getAttribute("data-active-chapter"),
    mode: document.querySelector("[data-book-experience]")?.getAttribute("data-jobby-mode"),
    dir: document.querySelector("[data-book-experience]")?.getAttribute("data-turn-direction"),
  }));
  await page.waitForTimeout(550);
  await page.mouse.wheel(0, 140);
  await page.waitForTimeout(320);
  const revisitState = await page.evaluate(() => ({
    chapter: document.querySelector("[data-book-experience]")?.getAttribute("data-active-chapter"),
    mode: document.querySelector("[data-book-experience]")?.getAttribute("data-jobby-mode"),
    dir: document.querySelector("[data-book-experience]")?.getAttribute("data-turn-direction"),
  }));
  record(
    "first_visit_only_zero_popup_on_backtrack_or_revisit",
    backState.chapter === "how-it-works" &&
      backState.mode === "docked" &&
      revisitState.chapter === "the-shift" &&
      revisitState.mode === "docked",
    { backState, revisitState },
  );

  // Tear Sheet 3 -> Sheet 4 (Visual 5-Stage Pricing Blueprint + Portal 14-Capability Board!)
  await page.waitForTimeout(550);
  await page.mouse.wheel(0, 140);
  await page.waitForTimeout(1800);
  await waitForSingleSpread(page);
  const fit4 = await measureSheetFit(page);
  const geomPricing = await auditSharpGeometry(page);
  const pricingShot = path.join(ARTIFACT_DIR, "v14-laptop-pricing.png");
  await page.screenshot({ path: pricingShot });
  results.screenshots.push(pricingShot);

  // Open Portal-Mounted Visual 14-Capability Board on Desktop (1280x650)
  await page.getByRole("button", { name: "Compare all 14 features" }).click();
  await page.waitForTimeout(300);

  const desktopBoard = await page.evaluate(() => {
    const portal = document.querySelector('[data-capability-board-portal="true"]');
    const dialog = document.querySelector("#full-package-comparison-matrix");
    const isDirectBodyChild = portal?.parentElement === document.body;
    const zIndex = portal ? parseInt(getComputedStyle(portal).zIndex || "0", 10) : 0;
    const dRect = dialog?.getBoundingClientRect();
    const tiles = document.querySelectorAll('[data-capability-tile="true"]');
    const visibleCols = Array.from(document.querySelectorAll("[data-board-column]")).filter(
      (c) => getComputedStyle(c).display !== "none",
    ).length;
    const horizOverflow = dialog ? Math.max(0, dialog.scrollWidth - dialog.clientWidth) : 999;
    return {
      isDirectBodyChild,
      zIndex,
      tileCount: tiles.length,
      visibleCols,
      horizOverflow,
      fitsViewport: Boolean(
        dRect &&
          dRect.top >= 0 &&
          dRect.left >= 0 &&
          dRect.right <= window.innerWidth + 1 &&
          dRect.bottom <= window.innerHeight + 1,
      ),
    };
  });

  // Switch Starter -> Professional -> End-to-end inside the board and verify unlocked counts (4 -> 8 -> 14)
  await page.locator('[data-board-tier="starter"]').click();
  await page.waitForTimeout(120);
  const starterUnlocked = await page
    .locator('[data-capability-board-portal="true"]')
    .getAttribute("data-unlocked-count");

  await page.locator('[data-board-tier="professional"]').click();
  await page.waitForTimeout(120);
  const proUnlocked = await page
    .locator('[data-capability-board-portal="true"]')
    .getAttribute("data-unlocked-count");

  const compareLaptopShot = path.join(ARTIFACT_DIR, "v14-laptop-compare-14.png");
  await page.screenshot({ path: compareLaptopShot });
  results.screenshots.push(compareLaptopShot);

  await page.locator('[data-board-tier="end_to_end"]').click();
  await page.waitForTimeout(120);
  const e2eUnlocked = await page
    .locator('[data-capability-board-portal="true"]')
    .getAttribute("data-unlocked-count");

  const geomBoard = await auditSharpGeometry(page);
  await page.getByRole("button", { name: "Close comparison" }).click();
  await page.waitForTimeout(220);

  // V13/V14 Smooth Scroll-Up Continuity Gate
  let maxAbsWorldX = 0;
  let minSheetOpacity = 1;
  const scrollUpPath = [];
  for (let step = 0; step < 3; step++) {
    await page.waitForTimeout(450);
    await page.mouse.wheel(0, -140);
    for (let s = 0; s < 10; s++) {
      await page.waitForTimeout(45);
      const tel = await page.evaluate(() => {
        const spreads = Array.from(document.querySelectorAll("[data-book-spread]"));
        const opacities = spreads.map((el) => parseFloat(getComputedStyle(el).opacity || "1"));
        return {
          chapter: document.querySelector("[data-book-experience]")?.getAttribute("data-active-chapter"),
          worldX: window.__JOBBY_RUNTIME__?.worldX ?? 0,
          minOp: opacities.length > 0 ? Math.min(...opacities) : 1,
        };
      });
      maxAbsWorldX = Math.max(maxAbsWorldX, Math.abs(tel.worldX));
      minSheetOpacity = Math.min(minSheetOpacity, tel.minOp);
      if (s === 9) scrollUpPath.push(tel.chapter);
    }
  }
  record(
    "smooth_scroll_up_no_jobby_whip_or_flash",
    scrollUpPath.join(",") === "the-shift,how-it-works,welcome" &&
      maxAbsWorldX <= 3.25 &&
      minSheetOpacity >= 0.95 &&
      loadCount === initialLoadCount,
    {
      scrollUpPath,
      maxAbsWorldX: +maxAbsWorldX.toFixed(3),
      minSheetOpacity: +minSheetOpacity.toFixed(3),
      reloads: loadCount - initialLoadCount,
    },
  );

  // Sheet 5 (Free Trial)
  await page.evaluate(() => {
    window.location.hash = "#free-trial";
  });
  await page.waitForTimeout(700);
  await waitForSingleSpread(page);
  const fit5 = await measureSheetFit(page);
  const geomTrial = await auditSharpGeometry(page);
  const trialInfo = await page.evaluate(() => {
    const sheets = Array.from(document.querySelectorAll('[data-falling-sheet="true"]'));
    return {
      chapter: document.querySelector("[data-book-experience]")?.getAttribute("data-active-chapter"),
      sheetCount: sheets.length,
      runningCount: sheets.filter((s) => getComputedStyle(s).animationPlayState === "running").length,
    };
  });
  const trialShot = path.join(ARTIFACT_DIR, "v14-laptop-trial.png");
  await page.screenshot({ path: trialShot });
  results.screenshots.push(trialShot);
  record(
    "free_trial_falling_papers_sheet",
    trialInfo.chapter === "free-trial" && trialInfo.sheetCount >= 10 && trialInfo.runningCount >= 10,
    { trialInfo, fit5 },
  );

  // Sheet 6 (Ask Jobby) via folded paper dog-ear peel corner
  await page.locator('[data-paper-peel-corner="true"]').click();
  await page.waitForTimeout(750);
  await waitForSingleSpread(page);

  // Capture initial frame-1 FAQ state BEFORE clicking/typing to verify intuitive Q -> A link!
  const faqInitial = await page.evaluate(() => {
    const hdr = document.querySelector('[data-sticky-sheet-header="faq"]');
    return {
      stickyPosition: hdr ? getComputedStyle(hdr).position : "",
      headerText: (hdr?.textContent || "").trim(),
      echoedQuestion: (document.querySelector('[data-faq-active-question="true"]')?.textContent || "").trim(),
    };
  });
  const faqShot = path.join(ARTIFACT_DIR, "v15-laptop-faq.png");
  await page.screenshot({ path: faqShot });
  results.screenshots.push(faqShot);

  await page.locator("#faq-ask-jobby-input").fill("subscription");
  await page.waitForTimeout(260);
  const fit6 = await measureSheetFit(page);
  const geomFaq = await auditSharpGeometry(page);
  const faqInfo = await page.evaluate(() => ({
    chapter: document.querySelector("[data-book-experience]")?.getAttribute("data-active-chapter"),
    activeFaqIdx: document.querySelector('[data-jobby-speech="faq"]')?.getAttribute("data-active-faq-index"),
    speech: document.querySelector('[data-jobby-speech="faq"]')?.textContent || "",
  }));
  record(
    "ask_jobby_conversational_desk_sheet",
    faqInfo.chapter === "ask-jobby" &&
      faqInitial.stickyPosition === "sticky" &&
      /^faq/i.test(faqInitial.headerText) &&
      /do you really apply for me/i.test(faqInitial.echoedQuestion) &&
      faqInfo.activeFaqIdx === "3" &&
      /zero subscriptions/i.test(faqInfo.speech),
    { faqInitial, faqInfo, fit6 },
  );

  // Sharp Geometry Gate across ALL 6 Sheets + 14-Capability Board (ZERO pills or rounded-2xl slop!)
  const geomAudit = {
    welcome: geomWelcome.offenderCount,
    flow: geomFlow.offenderCount,
    shift: geomShift.offenderCount,
    pricing: geomPricing.offenderCount,
    board: geomBoard.offenderCount,
    trial: geomTrial.offenderCount,
    faq: geomFaq.offenderCount,
    samples: [
      ...geomWelcome.sample,
      ...geomFlow.sample,
      ...geomShift.sample,
      ...geomPricing.sample,
      ...geomBoard.sample,
      ...geomTrial.sample,
      ...geomFaq.sample,
    ].slice(0, 8),
  };
  record(
    "sharp_geometry_zero_pill_slop",
    geomAudit.welcome === 0 &&
      geomAudit.flow === 0 &&
      geomAudit.shift === 0 &&
      geomAudit.pricing === 0 &&
      geomAudit.board === 0 &&
      geomAudit.trial === 0 &&
      geomAudit.faq === 0,
    geomAudit,
  );

  // STRICT ZERO-CUTOFF LAPTOP GATE across ALL 6 SHEETS at 1280x650
  const laptopFits = [fit1, fit2, fit3, fit4, fit5, fit6];
  record(
    "zero_cutoff_all_6_sheets_at_1280x650_laptop",
    laptopFits.every((f) => f.verticalOverflowPx <= 4 && f.horizontalOverflowPx === 0),
    laptopFits,
  );

  // Pure black text + Zero full stops check
  const typo = await page.evaluate(() => {
    const grey = [];
    for (const el of document.querySelectorAll("h1,h2,h3,p,a,span,li,button,th,td,label,em,s")) {
      if (el.closest("[hidden], .sr-only")) continue;
      const hasText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent || "").trim());
      if (!hasText) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) continue;
      const m = cs.color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) continue;
      const r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
      if (Math.abs(r - g) <= 12 && Math.abs(g - b) <= 12 && r > 22 && r < 240) {
        grey.push({ tag: el.tagName, color: cs.color, text: (el.textContent || "").slice(0, 32) });
      }
    }
    const dots = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const p = n.parentElement;
      if (!p || p.closest("script, style, noscript, [hidden], .sr-only")) continue;
      const cs = getComputedStyle(p);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) continue;
      const raw = (n.textContent || "").trim();
      if (!raw || !raw.includes(".")) continue;
      const cleaned = raw
        .replace(/[^\s]+@[^\s]+\.[a-z]{2,}/gi, "")
        .replace(/\b[a-z0-9-]+\.(?:com|org|io|ai|net)(?:\/[^\s]*)?/gi, "")
        .replace(/\d+\.\d+/g, "");
      if (cleaned.includes(".")) dots.push(raw.slice(0, 56));
    }
    return { greyCount: grey.length, greySample: grey.slice(0, 5), fullStopCount: dots.length, dots: dots.slice(0, 5) };
  });
  record("pure_black_and_zero_full_stops", typo.greyCount === 0 && typo.fullStopCount === 0, typo);

  await laptopContext.close();

  // ── 3. Real Tall Mobile (390x844 iPhone 14 + 412x915 Android Pixel) + Mobile 14-Capability Board ──
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const mob = await mobileCtx.newPage();
  mob.on("pageerror", (err) => results.pageErrors.push(`mobile: ${err}`));

  await mob.goto(BASE_URL, { waitUntil: "domcontentloaded" });
  await mob
    .waitForFunction(
      () =>
        Boolean(document.querySelector('[data-jobby-book-canvas="true"] canvas')) &&
        Boolean(window.__JOBBY_RUNTIME__?.visible),
      { timeout: 12000 },
    )
    .catch(() => {});
  await mob.waitForTimeout(350);

  const mobCanvasState = await mob.evaluate(() => ({
    canvas: Boolean(document.querySelector('[data-jobby-book-canvas="true"] canvas')),
    visible: Boolean(window.__JOBBY_RUNTIME__?.visible),
  }));

  const mobSheets = [
    { hash: null, file: "v15-mobile-welcome.png" },
    { hash: "#how-it-works", file: "v15-mobile-flow.png" },
    { hash: "#the-shift", file: "v15-mobile-shift.png" },
    { hash: "#pricing", file: "v15-mobile-pricing.png" },
    { hash: "#free-trial", file: "v15-mobile-trial.png" },
    { hash: "#faq", file: "v15-mobile-faq.png" },
  ];

  const mobFits = [];
  let pricingTruncatedItems = 0;
  let mobileBoardCheck = null;
  let mobileFaqAccordionOk = false;

  for (const s of mobSheets) {
    if (s.hash) {
      await mob.evaluate((h) => {
        window.location.hash = h;
      }, s.hash);
      await mob.waitForTimeout(600);
      await waitForSingleSpread(mob);
    }
    if (s.hash === "#how-it-works") {
      await mob.getByRole("tab", { name: "03 Align" }).click();
      await mob.waitForTimeout(260);
    }
    const fit = await measureSheetFit(mob);
    mobFits.push(fit);

    const p = path.join(ARTIFACT_DIR, s.file);
    await mob.screenshot({ path: p });
    results.screenshots.push(p);

    if (fit.chapter === "ask-jobby") {
      const q0Open = await mob.locator('[data-faq-mobile-answer="0"]').isVisible();
      await mob.locator("#faq-trigger-1").click();
      await mob.waitForTimeout(160);
      const q1Open = await mob.locator('[data-faq-mobile-answer="1"]').isVisible();
      const q0Closed = !(await mob.locator('[data-faq-mobile-answer="0"]').isVisible());
      mobileFaqAccordionOk = q0Open && q1Open && q0Closed;
    }

    if (fit.chapter === "pricing") {
      pricingTruncatedItems = await mob.evaluate(() => {
        const items = Array.from(document.querySelectorAll('[data-blueprint-item="true"] span'));
        return items.filter((el) => {
          const cs = getComputedStyle(el);
          return cs.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1;
        }).length;
      });

      // Open Portal-Mounted 14-Capability Board on 390x844 Mobile!
      await mob.getByRole("button", { name: "Compare all 14 features" }).click();
      await mob.waitForTimeout(300);

      const mobPhaseCounts = {};
      for (const phase of ["pre-app", "apply", "interview", "all"]) {
        await mob.locator(`[data-board-phase-tab="${phase}"]`).click();
        await mob.waitForTimeout(120);
        mobPhaseCounts[phase] = await mob.evaluate(() =>
          Array.from(document.querySelectorAll('[data-capability-tile="true"]')).filter(
            (el) => el.getBoundingClientRect().height > 0,
          ).length,
        );
      }
      await mob.locator('[data-board-phase-tab="pre-app"]').click();
      await mob.waitForTimeout(160);

      mobileBoardCheck = await mob.evaluate(() => {
        const portal = document.querySelector('[data-capability-board-portal="true"]');
        const dialog = document.querySelector("#full-package-comparison-matrix");
        const r = dialog?.getBoundingClientRect();
        return {
          isDirectBodyChild: portal?.parentElement === document.body,
          horizOverflow: dialog ? Math.max(0, dialog.scrollWidth - dialog.clientWidth) : 999,
          fitsViewport: Boolean(r && r.left >= 0 && r.right <= window.innerWidth + 1 && r.top >= 0),
        };
      });
      mobileBoardCheck.phaseCounts = mobPhaseCounts;

      const mobCompareShot = path.join(ARTIFACT_DIR, "v14-mobile-compare-14.png");
      await mob.screenshot({ path: mobCompareShot });
      results.screenshots.push(mobCompareShot);

      await mob.getByRole("button", { name: "Close comparison" }).click();
      await mob.waitForTimeout(200);
    }
  }

  record(
    "capability_board_portal_desktop_and_mobile",
    desktopBoard.isDirectBodyChild &&
      desktopBoard.zIndex >= 100 &&
      desktopBoard.tileCount === 14 &&
      desktopBoard.visibleCols === 3 &&
      desktopBoard.horizOverflow === 0 &&
      desktopBoard.fitsViewport &&
      starterUnlocked === "4" &&
      proUnlocked === "8" &&
      e2eUnlocked === "14" &&
      Boolean(mobileBoardCheck?.isDirectBodyChild) &&
      mobileBoardCheck?.horizOverflow === 0 &&
      Boolean(mobileBoardCheck?.fitsViewport) &&
      mobileBoardCheck?.phaseCounts?.["pre-app"] === 5 &&
      mobileBoardCheck?.phaseCounts?.apply === 4 &&
      mobileBoardCheck?.phaseCounts?.interview === 5 &&
      mobileBoardCheck?.phaseCounts?.all === 14,
    {
      desktopBoard,
      unlockedProgression: { starterUnlocked, proUnlocked, e2eUnlocked },
      mobileBoardCheck,
    },
  );

  // Also verify 412x915 Android Pixel tall screen fill on the-shift & pricing
  await mob.setViewportSize({ width: 412, height: 915 });
  await mob.evaluate(() => {
    window.location.hash = "#the-shift";
  });
  await mob.waitForTimeout(550);
  await waitForSingleSpread(mob);
  const pixelShiftFit = await measureSheetFit(mob);

  await mob.evaluate(() => {
    window.location.hash = "#pricing";
  });
  await mob.waitForTimeout(550);
  await waitForSingleSpread(mob);
  const pixelPricingFit = await measureSheetFit(mob);

  const mobCanvasOk = mobCanvasState.canvas && mobCanvasState.visible;
  record(
    "tall_mobile_390x844_and_412x915_full_fill_all_6_sheets",
    mobCanvasOk &&
      mobileFaqAccordionOk &&
      pricingTruncatedItems === 0 &&
      mobFits.map((f) => f.chapter).join(",") ===
        "welcome,how-it-works,the-shift,pricing,free-trial,ask-jobby" &&
      mobFits.every(
        (f) => f.verticalOverflowPx <= 4 && f.horizontalOverflowPx === 0 && f.verticalFillRatio >= 0.78,
      ) &&
      pixelShiftFit.verticalOverflowPx <= 4 &&
      pixelShiftFit.verticalFillRatio >= 0.78 &&
      pixelPricingFit.verticalOverflowPx <= 4 &&
      pixelPricingFit.verticalFillRatio >= 0.78,
    { mobCanvasState, mobileFaqAccordionOk, pricingTruncatedItems, mobFits, pixelShiftFit, pixelPricingFit },
  );
  await mobileCtx.close();

  // ── 4. Multi-Viewport Zero-Overflow Matrix ───────────────────────────────
  const matrixSizes = [
    [360, 640],
    [390, 844],
    [412, 915],
    [768, 1024],
    [1024, 660],
    [1280, 650],
    [1366, 660],
    [1920, 1000],
  ];
  const respPage = await browser.newPage({ viewport: { width: 1280, height: 650 } });
  await respPage.goto(BASE_URL, { waitUntil: "domcontentloaded" });
  await respPage.waitForTimeout(650);
  const respReport = [];
  for (const [w, h] of matrixSizes) {
    await respPage.setViewportSize({ width: w, height: h });
    await respPage.waitForTimeout(180);
    const fit = await measureSheetFit(respPage);
    respReport.push({ width: w, height: h, ...fit });
  }
  record(
    "responsive_8_viewports_zero_horizontal_overflow",
    respReport.every((r) => r.horizontalOverflowPx === 0),
    respReport,
  );
  await respPage.close();

  // ── 5. Windows reducedMotion: "reduce" Still Active By Default ───────────
  const rmCtx = await browser.newContext({
    viewport: { width: 1280, height: 650 },
    reducedMotion: "reduce",
  });
  const rmPage = await rmCtx.newPage();
  await rmPage.goto(`${BASE_URL}/#free-trial`, { waitUntil: "domcontentloaded" });
  await rmPage.waitForTimeout(850);
  const rmRes = await rmPage.evaluate(() => ({
    fallingRunning: Array.from(document.querySelectorAll('[data-falling-sheet="true"]')).filter(
      (s) => getComputedStyle(s).animationPlayState === "running",
    ).length,
  }));
  record("windows_reduced_motion_active_by_default", rmRes.fallingRunning >= 10, rmRes);
  await rmCtx.close();

  // ── 6. Blocked GLB Authentic Poster Fallback ─────────────────────────────
  const fbCtx = await browser.newContext({ viewport: { width: 1280, height: 650 } });
  const fbPage = await fbCtx.newPage();
  await fbPage.route("**/models/Jobby_New_Mascot.glb", (route) => route.abort("failed"));
  await fbPage.goto(BASE_URL, { waitUntil: "domcontentloaded" });
  await fbPage.waitForTimeout(850);
  const posterVisible = await fbPage.evaluate(() => {
    const img = document.querySelector('img[src="/models/jobby-poster.png"]');
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });
  record("blocked_glb_poster_fallback", posterVisible, { posterVisible });
  await fbCtx.close();
} finally {
  await browser.close();
}

const reportPath = path.join(ARTIFACT_DIR, "v15-browser-report.json");
fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
console.log("Saved report:", reportPath);

const allPassed =
  Object.values(results.checks).every((c) => c.pass) &&
  results.pageErrors.length === 0 &&
  results.consoleErrors.length === 0;

if (!allPassed) {
  console.error("VERIFICATION ISSUES:", {
    failedChecks: Object.entries(results.checks).filter(([, v]) => !v.pass),
    consoleErrors: results.consoleErrors,
    pageErrors: results.pageErrors,
  });
  process.exit(1);
}
