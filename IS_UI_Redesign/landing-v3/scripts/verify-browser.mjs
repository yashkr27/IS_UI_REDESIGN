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
    const scrollH = body ? body.scrollHeight : 0;
    const clientH = body ? body.clientHeight : 0;
    const verticalOverflowPx = Math.max(0, scrollH - clientH);
    const horizontalOverflowPx = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
    return { chapter, scrollH, clientH, verticalOverflowPx, horizontalOverflowPx };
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
    await page.waitForTimeout(220);
  }

  const welcomeCheck = await page.evaluate(() => ({
    hasBottomTabBar: Boolean(document.querySelector('[data-book-dock="true"]')),
    hasPaperHud: Boolean(document.querySelector('[data-paper-hud="true"]')),
    h1Text: document.querySelector("h1")?.textContent || "",
    jobbySpeech: document.querySelector('[data-jobby-speech="hero"]')?.textContent || "",
  }));

  const maxFlipperWave = Math.max(...jobbySamples.map((s) => s.flipperWave ?? 0), 0);
  const maxAntennaWiggle = Math.max(...jobbySamples.map((s) => s.antennaWiggle ?? 0), 0);
  const maxWorldZ = Math.max(...jobbySamples.map((s) => s.worldZ ?? -1), -1);

  const fit1 = await measureSheetFit(page);
  const welcomeShot = path.join(ARTIFACT_DIR, "v12-laptop-welcome.png");
  await page.screenshot({ path: welcomeShot });
  results.screenshots.push(welcomeShot);

  record(
    "welcome_jobby_intro_and_no_tab_bar",
    !welcomeCheck.hasBottomTabBar &&
      welcomeCheck.hasPaperHud &&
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
  await page.waitForTimeout(650);
  const ambB = await sampleLattice();
  await page.mouse.move(70, 140);
  await page.waitForTimeout(420);
  const hoverSample = await sampleLattice();

  const pauseBtn = page.locator("button[aria-label$='ambient animations']");
  await pauseBtn.click();
  const pausedPressed = await pauseBtn.getAttribute("aria-pressed");
  await pauseBtn.click();
  const resumedPressed = await pauseBtn.getAttribute("aria-pressed");

  record(
    "low_key_silver_grey_lattice",
    ambA.hash !== ambB.hash &&
      hoverSample.alphaSum > Math.max(ambA.alphaSum, ambB.alphaSum) * 1.2 &&
      hoverSample.avgR >= 130 &&
      hoverSample.avgR <= 178 &&
      pausedPressed === "true" &&
      resumedPressed === "false",
    { ambA, ambB, hoverSample, pausedPressed, resumedPressed },
  );

  // Tear Sheet 1 -> Sheet 2 (How It Works) via window mouse wheel down!
  await page.mouse.move(640, 320);
  await page.mouse.wheel(0, 140);
  await page.waitForTimeout(240);
  const flowFirstMode = await page.evaluate(() => ({
    chapter: document.querySelector("[data-book-experience]")?.getAttribute("data-active-chapter"),
    mode: document.querySelector("[data-book-experience]")?.getAttribute("data-jobby-mode"),
  }));
  await page.waitForTimeout(1750);

  // Watch auto-advance across steps 1 -> 2 -> 3
  const seenSteps = new Set();
  for (let i = 0; i < 12; i++) {
    const st = await page.evaluate(() =>
      document.querySelector("[data-flow-step]")?.getAttribute("data-flow-step"),
    );
    if (st) seenSteps.add(st);
    if (seenSteps.size >= 2) break;
    await page.waitForTimeout(450);
  }
  await page.getByRole("tab", { name: "03 Align" }).click();
  await page.waitForTimeout(300);
  const fit2 = await measureSheetFit(page);
  const flowShot = path.join(ARTIFACT_DIR, "v12-laptop-flow.png");
  await page.screenshot({ path: flowShot });
  results.screenshots.push(flowShot);

  record(
    "tear_down_to_visual_how_it_works",
    flowFirstMode.chapter === "how-it-works" &&
      flowFirstMode.mode === "spotlight" &&
      seenSteps.size >= 2,
    { flowFirstMode, seenSteps: Array.from(seenSteps), fit2 },
  );

  // Tear Sheet 2 -> Sheet 3 (Signal Converter Machine)
  await page.waitForTimeout(400);
  await page.mouse.wheel(0, 140);
  await page.waitForTimeout(240);
  const shiftFirstMode = await page.evaluate(() => ({
    chapter: document.querySelector("[data-book-experience]")?.getAttribute("data-active-chapter"),
    mode: document.querySelector("[data-book-experience]")?.getAttribute("data-jobby-mode"),
  }));
  await page.waitForTimeout(1750);
  await page.getByRole("button", { name: "Portal forms" }).hover();
  await page.waitForTimeout(280);
  const shiftInfo = await page.evaluate(() => ({
    packets: document.querySelectorAll('[data-signal-circuit="true"] animateMotion').length,
    activeLane: document.querySelector('[data-signal-circuit="true"]')?.getAttribute("data-active-lane"),
    speech: document.querySelector('[data-jobby-speech="comparison"]')?.textContent || "",
  }));
  const fit3 = await measureSheetFit(page);
  const shiftShot = path.join(ARTIFACT_DIR, "v12-laptop-shift.png");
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

  // CRITICAL: Scroll UP (backtrack) -> NEVER spotlight; Scroll DOWN (revisit) -> NEVER spotlight
  await page.mouse.wheel(0, -140);
  await page.waitForTimeout(350);
  const backState = await page.evaluate(() => ({
    chapter: document.querySelector("[data-book-experience]")?.getAttribute("data-active-chapter"),
    mode: document.querySelector("[data-book-experience]")?.getAttribute("data-jobby-mode"),
    dir: document.querySelector("[data-book-experience]")?.getAttribute("data-turn-direction"),
  }));
  await page.waitForTimeout(650);
  await page.mouse.wheel(0, 140);
  await page.waitForTimeout(350);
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

  // Tear Sheet 3 -> Sheet 4 (Visual 5-Stage Pricing Blueprint)
  await page.waitForTimeout(650);
  await page.mouse.wheel(0, 140);
  await page.waitForTimeout(1900);
  const fit4 = await measureSheetFit(page);
  const pricingShot = path.join(ARTIFACT_DIR, "v12-laptop-pricing.png");
  await page.screenshot({ path: pricingShot });
  results.screenshots.push(pricingShot);

  await page.getByRole("button", { name: "Compare all 14 features" }).click();
  await page.waitForTimeout(300);
  const matrixRows = await page.locator("#full-package-comparison-matrix tbody th[scope='row']").count();
  await page.getByRole("button", { name: "Close comparison" }).click();
  await page.waitForTimeout(250);
  record("visual_pricing_blueprint_and_14_features", matrixRows === 14, { matrixRows, fit4 });

  // Tear Sheet 4 -> Sheet 5 (Compact Falling-Papers Free Trial Studio)
  await page.waitForTimeout(400);
  await page.mouse.wheel(0, 140);
  await page.waitForTimeout(1900);
  const fit5 = await measureSheetFit(page);
  const trialInfo = await page.evaluate(() => {
    const sheets = Array.from(document.querySelectorAll('[data-falling-sheet="true"]'));
    return {
      chapter: document.querySelector("[data-book-experience]")?.getAttribute("data-active-chapter"),
      sheetCount: sheets.length,
      runningCount: sheets.filter((s) => getComputedStyle(s).animationPlayState === "running").length,
    };
  });
  const trialShot = path.join(ARTIFACT_DIR, "v12-laptop-trial.png");
  await page.screenshot({ path: trialShot });
  results.screenshots.push(trialShot);
  record(
    "free_trial_falling_papers_sheet",
    trialInfo.chapter === "free-trial" && trialInfo.sheetCount >= 10 && trialInfo.runningCount >= 10,
    { trialInfo, fit5 },
  );

  // Tear Sheet 5 -> Sheet 6 (Conversational Ask-Jobby Desk)
  await page.waitForTimeout(400);
  await page.mouse.wheel(0, 140);
  await page.waitForTimeout(1900);
  await page.locator("#faq-ask-jobby-input").fill("subscription");
  await page.waitForTimeout(300);
  const fit6 = await measureSheetFit(page);
  const faqInfo = await page.evaluate(() => ({
    chapter: document.querySelector("[data-book-experience]")?.getAttribute("data-active-chapter"),
    activeFaqIdx: document.querySelector('[data-jobby-speech="faq"]')?.getAttribute("data-active-faq-index"),
    speech: document.querySelector('[data-jobby-speech="faq"]')?.textContent || "",
  }));
  const faqShot = path.join(ARTIFACT_DIR, "v12-laptop-faq.png");
  await page.screenshot({ path: faqShot });
  results.screenshots.push(faqShot);
  record(
    "ask_jobby_conversational_desk_sheet",
    faqInfo.chapter === "ask-jobby" &&
      faqInfo.activeFaqIdx === "3" &&
      /zero subscriptions/i.test(faqInfo.speech),
    { faqInfo, fit6 },
  );

  // STRICT ZERO-CUTOFF LAPTOP GATE across ALL 6 SHEETS at 1280x650!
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

  // ── 3. Real Mobile (390x720) 3D Jobby + Zero-Cutoff Across Key Sheets ────
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 720 },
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
  const mobFits = [await measureSheetFit(mob)];
  const mobWelcomePath = path.join(ARTIFACT_DIR, "v12-mobile-welcome.png");
  await mob.screenshot({ path: mobWelcomePath });
  results.screenshots.push(mobWelcomePath);

  for (const s of [
    { hash: "#the-shift", file: "v12-mobile-shift.png" },
    { hash: "#pricing", file: "v12-mobile-pricing.png" },
    { hash: "#faq", file: "v12-mobile-faq.png" },
  ]) {
    await mob.evaluate((h) => {
      window.location.hash = h;
    }, s.hash);
    await mob.waitForTimeout(750);
    await mob
      .waitForFunction(() => document.querySelectorAll("[data-book-spread]").length === 1, {
        timeout: 3000,
      })
      .catch(() => {});
    await mob.waitForTimeout(250);
    mobFits.push(await measureSheetFit(mob));
    const p = path.join(ARTIFACT_DIR, s.file);
    await mob.screenshot({ path: p });
    results.screenshots.push(p);
  }
  const mobCanvasOk = mobCanvasState.canvas && mobCanvasState.visible;
  record(
    "mobile_390x720_3d_jobby_and_zero_cutoff",
    mobCanvasOk &&
      mobFits.map((f) => f.chapter).join(",") === "welcome,the-shift,pricing,ask-jobby" &&
      mobFits.every((f) => f.verticalOverflowPx <= 4 && f.horizontalOverflowPx === 0),
    { mobCanvasState, mobFits },
  );
  await mobileCtx.close();

  // ── 4. Multi-Viewport Zero-Overflow Matrix (Short & Tall Laptops + Phones) ─
  const matrixSizes = [
    [360, 640],
    [390, 700],
    [768, 900],
    [1024, 660],
    [1280, 650],
    [1366, 660],
    [1440, 820],
    [1920, 1000],
  ];
  const respPage = await browser.newPage({ viewport: { width: 1280, height: 650 } });
  await respPage.goto(BASE_URL, { waitUntil: "domcontentloaded" });
  await respPage.waitForTimeout(700);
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
  await rmPage.waitForTimeout(900);
  const rmRes = await rmPage.evaluate(() => ({
    pauseBtn: Boolean(document.querySelector("button[aria-label$='ambient animations']")),
    fallingRunning: Array.from(document.querySelectorAll('[data-falling-sheet="true"]')).filter(
      (s) => getComputedStyle(s).animationPlayState === "running",
    ).length,
  }));
  record("windows_reduced_motion_active_by_default", rmRes.pauseBtn && rmRes.fallingRunning >= 10, rmRes);
  await rmCtx.close();

  // ── 6. Blocked GLB Authentic Poster Fallback ─────────────────────────────
  const fbCtx = await browser.newContext({ viewport: { width: 1280, height: 650 } });
  const fbPage = await fbCtx.newPage();
  await fbPage.route("**/models/Jobby_New_Mascot.glb", (route) => route.abort("failed"));
  await fbPage.goto(BASE_URL, { waitUntil: "domcontentloaded" });
  await fbPage.waitForTimeout(900);
  const posterVisible = await fbPage.evaluate(() => {
    const img = document.querySelector('img[src="/models/jobby-poster.png"]');
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });
  record("blocked_glb_poster_fallback", posterVisible, { posterVisible });
  await fbCtx.close();
} finally {
  await browser.close();
}

const reportPath = path.join(ARTIFACT_DIR, "v12-browser-report.json");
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
