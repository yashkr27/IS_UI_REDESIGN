/**
 * Comprehensive V6 real-browser verification script against the live isolated production build.
 * Tests BOTH standard desktop/mobile AND Windows `reducedMotion: "reduce"` emulation.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, "..");
const BASE_URL = process.env.VERIFY_URL || "http://127.0.0.1:3030";
const ARTIFACT_DIR = process.env.ARTIFACT_DIR || path.join(APP_ROOT, "verification-artifacts");

fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

function findLocalChromium() {
  const base = path.join(process.env.LOCALAPPDATA || "", "ms-playwright");
  if (!fs.existsSync(base)) return undefined;
  const dirs = fs.readdirSync(base).filter((d) => d.startsWith("chromium-")).sort().reverse();
  for (const d of dirs) {
    const candidate = path.join(base, d, "chrome-win64", "chrome.exe");
    if (fs.existsSync(candidate)) return candidate;
    const alt = path.join(base, d, "chrome-win", "chrome.exe");
    if (fs.existsSync(alt)) return alt;
  }
  return undefined;
}

const results = {
  baseUrl: BASE_URL,
  checks: {},
  consoleErrors: [],
  pageErrors: [],
  failedRequests: [],
  screenshots: [],
  videoPath: null,
};

function record(name, pass, detail) {
  results.checks[name] = { pass, detail };
  console.log(`${pass ? "PASS" : "FAIL"} [${name}]`, detail);
}

const executablePath = findLocalChromium();
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl"],
});

try {
  // ── 1. HTTP Asset Gate ───────────────────────────────────────────────────
  const glbRes = await fetch(`${BASE_URL}/models/Jobby_New_Mascot.glb`);
  const glbBuf = Buffer.from(await glbRes.arrayBuffer());
  const glbMagic = glbBuf.subarray(0, 4).toString("utf8");
  record(
    "asset_glb_http",
    glbRes.status === 200 && glbMagic === "glTF" && glbBuf.length === 2909728,
    { status: glbRes.status, magic: glbMagic, bytes: glbBuf.length },
  );

  const posterRes = await fetch(`${BASE_URL}/models/jobby-poster.png`);
  const posterBuf = Buffer.from(await posterRes.arrayBuffer());
  record(
    "asset_poster_http",
    posterRes.status === 200 && posterBuf.subarray(1, 4).toString("utf8") === "PNG",
    { status: posterRes.status, bytes: posterBuf.length },
  );

  // ── 2. Desktop Full Guided Tour Journey (1440x900) ───────────────────────
  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await desktopContext.newPage();

  page.on("console", (msg) => {
    if (msg.type() === "error") results.consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => results.pageErrors.push(String(err)));
  page.on("requestfailed", (req) => {
    results.failedRequests.push({ url: req.url(), failure: req.failure()?.errorText });
  });

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(350);

  // Typography, 7 anchors, TourChapterRail, zero gimmicks
  const heroMetrics = await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const h1Style = h1 ? getComputedStyle(h1) : null;
    const bodyStyle = getComputedStyle(document.body);
    const webglCanvases = Array.from(document.querySelectorAll("canvas")).filter(
      (c) => !c.hasAttribute("data-gravity-lattice"),
    );
    const anchorIds = Array.from(document.querySelectorAll("[data-jobby-anchor]")).map((el) =>
      el.getAttribute("data-jobby-anchor"),
    );
    const bodyText = document.body.innerText;
    return {
      h1Font: h1Style?.fontFamily || "",
      bodyFont: bodyStyle.fontFamily,
      bodyBg: bodyStyle.backgroundColor,
      webglCanvasCount: webglCanvases.length,
      anchorIds,
      tourRailVisible: Boolean(document.querySelector('[data-tour-rail="true"]')),
      hasDragGimmick: /drag to rotate|click to hop/i.test(bodyText),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    };
  });
  record(
    "desktop_typography_7_anchors_and_clean_tour",
    heroMetrics.webglCanvasCount <= 1 &&
      heroMetrics.scrollWidth <= heroMetrics.innerWidth &&
      heroMetrics.h1Font.toLowerCase().includes("serif") &&
      heroMetrics.anchorIds.length === 7 &&
      heroMetrics.tourRailVisible &&
      !heroMetrics.hasDragGimmick,
    heroMetrics,
  );

  // Hero self-introduction sequence (0–4.8s: entrance -> wave -> handoff -> tour) + 3-pillar tour
  const seenIntroPhases = new Set();
  const seenSpotlights = new Set();
  const seenSpeeches = new Set();
  const jobbySamples = [];
  let waveShotTaken = false;

  for (let i = 0; i < 44; i++) {
    const snap = await page.evaluate(() => ({
      rt: window.__JOBBY_RUNTIME__ || null,
      introPhase:
        document.querySelector("[data-hero-intro-phase]")?.getAttribute("data-hero-intro-phase") ||
        "",
      spot: document.querySelector("[data-hero-spotlight]")?.getAttribute("data-hero-spotlight"),
      speech: document.querySelector('[data-jobby-speech="hero"]')?.textContent || "",
    }));
    if (snap.rt) jobbySamples.push(snap.rt);
    if (snap.introPhase) seenIntroPhases.add(snap.introPhase);
    if (snap.spot !== null && snap.spot !== undefined && snap.spot !== "-1") {
      seenSpotlights.add(snap.spot);
    }
    if (snap.speech) seenSpeeches.add(snap.speech);

    if (!waveShotTaken && snap.introPhase === "wave") {
      waveShotTaken = true;
      await page.waitForTimeout(260);
      const waveShotPath = path.join(ARTIFACT_DIR, "v10-hero-intro-wave.png");
      await page.screenshot({ path: waveShotPath });
      results.screenshots.push(waveShotPath);
    } else {
      await page.waitForTimeout(250);
    }
  }
  const minY = Math.min(...jobbySamples.map((s) => s.localY));
  const maxY = Math.max(...jobbySamples.map((s) => s.localY));
  const maxGlow = Math.max(...jobbySamples.map((s) => s.glow));
  const maxAntennaWiggle = Math.max(...jobbySamples.map((s) => s.antennaWiggle ?? 0));
  const maxFlipperWave = Math.max(...jobbySamples.map((s) => s.flipperWave ?? 0));
  record(
    "jobby_live_3d_hop_and_shine",
    jobbySamples.length > 0 &&
      maxY - minY > 0.25 &&
      maxGlow > 0.7 &&
      maxAntennaWiggle > 0.08 &&
      maxFlipperWave > 0.08,
    {
      samples: jobbySamples.length,
      minY: +minY.toFixed(3),
      maxY: +maxY.toFixed(3),
      maxGlow: +maxGlow.toFixed(3),
      maxAntennaWiggle: +maxAntennaWiggle.toFixed(3),
      maxFlipperWave: +maxFlipperWave.toFixed(3),
    },
  );

  const speechArr = Array.from(seenSpeeches);
  const introArr = Array.from(seenIntroPhases);
  record(
    "hero_jobby_self_intro_sequence",
    (seenIntroPhases.has("entrance") || seenIntroPhases.has("wave")) &&
      seenIntroPhases.has("tour") &&
      speechArr.some((s) => /hi, i'm jobby/i.test(s)) &&
      maxFlipperWave > 0.25,
    {
      seenIntroPhases: introArr,
      maxFlipperWave: +maxFlipperWave.toFixed(3),
      introSpeeches: speechArr.filter((s) => !/^[1-3]\s*·/.test(s)),
    },
  );

  record(
    "hero_auto_tour_spotlight",
    seenSpotlights.size >= 2 && speechArr.filter((s) => /^[1-3]\s*·/.test(s)).length >= 2,
    { seenSpotlights: Array.from(seenSpotlights), seenSpeeches: speechArr },
  );

  // Living background lattice: ambient wave + soft silver-grey RGB tone + gentle cursor gravity well
  const sampleLatticeRegion = () =>
    page.evaluate(() => {
      const c = document.querySelector("canvas[data-gravity-lattice]");
      const ctx = c?.getContext("2d");
      if (!ctx) return { alphaSum: 0, nonZero: 0, hash: 0, avgR: 0 };
      const d = ctx.getImageData(480, 260, 120, 120).data;
      let alphaSum = 0;
      let nonZero = 0;
      let hash = 0;
      let rWeighted = 0;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3];
        if (a > 0) {
          nonZero++;
          alphaSum += a;
          rWeighted += d[i] * a;
          hash = (hash + a * ((i >> 2) % 97)) % 1000000007;
        }
      }
      const avgR = alphaSum > 0 ? Math.round(rWeighted / alphaSum) : 0;
      return { alphaSum, nonZero, hash, avgR };
    });

  const ambientA = await sampleLatticeRegion();
  await page.waitForTimeout(800);
  const ambientB = await sampleLatticeRegion();

  await page.mouse.move(540, 320);
  await page.waitForTimeout(480);
  const latticeHover = await sampleLatticeRegion();

  const heroPath = path.join(ARTIFACT_DIR, "v10-hero-desktop.png");
  await page.screenshot({ path: heroPath });
  results.screenshots.push(heroPath);

  const pauseBtn = page.locator("button[aria-label$='ambient animations']");
  await pauseBtn.click();
  const pausedPressed = await pauseBtn.getAttribute("aria-pressed");
  await pauseBtn.click();
  const resumedPressed = await pauseBtn.getAttribute("aria-pressed");

  record(
    "living_dot_lattice_ambient_and_gravity_well",
    ambientA.hash !== ambientB.hash &&
      latticeHover.alphaSum > Math.max(ambientA.alphaSum, ambientB.alphaSum) * 1.4 &&
      latticeHover.avgR >= 90 &&
      latticeHover.avgR <= 170 &&
      pausedPressed === "true" &&
      resumedPressed === "false",
    { ambientA, ambientB, latticeHover, pausedPressed, resumedPressed },
  );

  // Walkthrough foreground opacity === 1 + interactions + clean tour speech
  await page.locator("#how-it-works").scrollIntoViewIfNeeded();
  await page.waitForTimeout(550);
  const walkthroughOpacity = await page.evaluate(() => {
    const el = document.getElementById("how-it-works");
    const opacities = [];
    let cur = el;
    while (cur && cur !== document.body) {
      opacities.push({ tag: cur.tagName, opacity: getComputedStyle(cur).opacity });
      cur = cur.parentElement;
    }
    return opacities;
  });
  record(
    "walkthrough_foreground_opacity_1",
    walkthroughOpacity.every((x) => x.opacity === "1"),
    walkthroughOpacity,
  );

  await page.getByRole("tab", { name: "1 · Preferences" }).focus();
  await page.keyboard.press("ArrowRight");
  const stage2Selected = await page
    .getByRole("tab", { name: "2 · Matched Jobs" })
    .getAttribute("aria-selected");
  await page.waitForTimeout(350);

  await page.getByRole("tab", { name: "3 · CV Analyzer" }).click();
  await page.waitForTimeout(450);
  const walkSpeechStage3 = await page.locator('[data-jobby-speech="walkthrough"]').innerText();
  const walkStage3Path = path.join(ARTIFACT_DIR, "v10-walkthrough-stage3.png");
  await page.screenshot({ path: walkStage3Path });
  results.screenshots.push(walkStage3Path);

  await page.getByRole("tab", { name: "5 · App Prep" }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Edit dossier" }).click();
  const backToStage4 = await page
    .getByRole("tab", { name: "4 · Tailored CV" })
    .getAttribute("aria-selected");

  await page.getByRole("tab", { name: "7 · Dashboard" }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Interviewing (1)" }).click();
  const interviewRows = await page.locator("#walkthrough-stage-panel-7 tbody tr").count();
  await page.getByRole("button", { name: "All (5)" }).click();
  const allRows = await page.locator("#walkthrough-stage-panel-7 tbody tr").count();

  await page.getByRole("tab", { name: "8 · Live Tracking" }).click();
  await page.waitForTimeout(350);
  await page.getByRole("button", { name: "Restart demo" }).click();
  const restartedTo1 = await page
    .getByRole("tab", { name: "1 · Preferences" })
    .getAttribute("aria-selected");

  record(
    "walkthrough_interactions_and_speech",
    stage2Selected === "true" &&
      backToStage4 === "true" &&
      interviewRows === 1 &&
      allRows === 5 &&
      restartedTo1 === "true" &&
      /step 3 of 8/i.test(walkSpeechStage3),
    { stage2Selected, backToStage4, interviewRows, allRows, restartedTo1, walkSpeechStage3 },
  );

  // Strategic Shift live animated signal circuit + row hover tracing
  await page.locator("#strategic-shift").scrollIntoViewIfNeeded();
  await page.waitForTimeout(550);
  await page.getByText("Repetitive portal forms").hover();
  await page.waitForTimeout(350);
  const signalCircuit = await page.evaluate(() => {
    const el = document.querySelector('[data-signal-circuit="true"]');
    const packets = el ? el.querySelectorAll("animateMotion").length : 0;
    const activeLane = el?.getAttribute("data-active-lane") ?? null;
    const speech = document.querySelector('[data-jobby-speech="comparison"]')?.textContent ?? "";
    const jobbyRect = document
      .querySelector('[data-jobby-anchor="comparison"]')
      ?.getBoundingClientRect();
    return {
      packets,
      activeLane,
      speech,
      anchorVisible: Boolean(jobbyRect && jobbyRect.top > 60 && jobbyRect.bottom < window.innerHeight),
    };
  });
  record(
    "strategic_shift_live_signal_circuit",
    signalCircuit.packets >= 10 &&
      signalCircuit.activeLane === "2" &&
      /portal forms/i.test(signalCircuit.speech),
    signalCircuit,
  );
  const shiftPath = path.join(ARTIFACT_DIR, "v10-strategic-shift.png");
  await page.screenshot({ path: shiftPath });
  results.screenshots.push(shiftPath);

  // Pricing zero-crowd check: 14-row matrix starts collapsed, expands cleanly on click
  await page.locator("#pricing").scrollIntoViewIfNeeded();
  await page.waitForTimeout(550);
  const matrixHiddenInitially = await page
    .locator("#full-package-comparison-matrix")
    .evaluate((el) => el.hasAttribute("hidden"));
  const pricingPath = path.join(ARTIFACT_DIR, "v10-pricing.png");
  await page.screenshot({ path: pricingPath });
  results.screenshots.push(pricingPath);

  await page.getByRole("button", { name: "Compare all 14 features" }).click();
  await page.waitForTimeout(300);
  const matrixVisibleAfterClick = await page
    .locator("#full-package-comparison-matrix")
    .evaluate((el) => !el.hasAttribute("hidden"));
  const matrixRows = await page
    .locator("#full-package-comparison-matrix tbody th[scope='row']")
    .count();
  await page.getByRole("button", { name: "Hide full 14-feature breakdown" }).click();
  record(
    "pricing_zero_crowd_collapsed_then_expand",
    matrixHiddenInitially && matrixVisibleAfterClick && matrixRows === 14,
    { matrixHiddenInitially, matrixVisibleAfterClick, matrixRows },
  );

  // Free Trial continuous Falling Papers animation (zero stuck opacity: 0.25!)
  await page.getByText("Experience the entire workflow").scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const trialMetrics = await page.evaluate(() => {
    const stage = document.querySelector('[data-falling-papers="true"]');
    const sheets = Array.from(document.querySelectorAll('[data-falling-sheet="true"]'));
    const runningCount = sheets.filter(
      (s) => getComputedStyle(s).animationPlayState === "running",
    ).length;
    const hasReplayBtn = /replay pack stack/i.test(document.body.innerText);
    return {
      stagePresent: Boolean(stage),
      sheetCount: sheets.length,
      runningCount,
      hasReplayBtn,
    };
  });
  record(
    "trial_falling_papers_active",
    trialMetrics.stagePresent &&
      trialMetrics.sheetCount >= 10 &&
      trialMetrics.runningCount >= 10 &&
      !trialMetrics.hasReplayBtn,
    trialMetrics,
  );
  const trialPath = path.join(ARTIFACT_DIR, "v10-trial-falling-papers.png");
  await page.screenshot({ path: trialPath });
  results.screenshots.push(trialPath);

  // FAQ "Ask Jobby Anything" advocate search + live speech bubble update
  await page.locator("#faq").scrollIntoViewIfNeeded();
  await page.waitForTimeout(550);
  await page.locator("#faq-ask-jobby-input").fill("subscription");
  await page.waitForTimeout(350);
  const faqMetrics = await page.evaluate(() => {
    const q4Expanded = document.getElementById("faq-trigger-3")?.getAttribute("aria-expanded");
    const speech = document.querySelector('[data-jobby-speech="faq"]')?.textContent ?? "";
    return { q4Expanded, speech };
  });
  record(
    "faq_ask_jobby_anything_advocate",
    faqMetrics.q4Expanded === "true" && /zero subscriptions/i.test(faqMetrics.speech),
    faqMetrics,
  );
  const faqPath = path.join(ARTIFACT_DIR, "v10-faq-ask-jobby.png");
  await page.screenshot({ path: faqPath });
  results.screenshots.push(faqPath);

  // Final CTA clean tour wrap-up
  await page.getByText("Stop spending your time applying").scrollIntoViewIfNeeded();
  await page.waitForTimeout(550);
  const finalPath = path.join(ARTIFACT_DIR, "v10-final-cta.png");
  await page.screenshot({ path: finalPath });
  results.screenshots.push(finalPath);

  // V7 Gate 17: Pure black text audit (zero grey text) + removed StrategicShift toggle & Pricing shared-base bar
  const v7Audit = await page.evaluate(() => {
    const shiftEl = document.getElementById("strategic-shift");
    const pricingEl = document.getElementById("pricing");
    const hasShiftToggle = Boolean(
      shiftEl && /manual search|side by side/i.test(shiftEl.innerText),
    );
    const hasSharedBaseBar = Boolean(pricingEl && /shared base:/i.test(pricingEl.innerText));

    const greyElements = [];
    const selector = "h1,h2,h3,p,a,span,li,button,th,td,label,em,s";
    for (const el of document.querySelectorAll(selector)) {
      if (el.closest("[hidden], .sr-only")) continue;
      // Check direct non-whitespace text node so icons/wrappers aren't flagged
      const hasDirectText = Array.from(el.childNodes).some(
        (n) => n.nodeType === 3 && (n.textContent || "").trim().length > 0,
      );
      if (!hasDirectText) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) {
        continue;
      }
      const m = cs.color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) continue;
      const r = Number(m[1]);
      const g = Number(m[2]);
      const b = Number(m[3]);
      // Flag neutral grey text (R ≈ G ≈ B and strictly between pure black 10 and pure white 245)
      const isNeutralGrey =
        Math.abs(r - g) <= 12 && Math.abs(g - b) <= 12 && r > 22 && r < 240;
      if (isNeutralGrey) {
        greyElements.push({
          tag: el.tagName,
          color: cs.color,
          text: (el.textContent || "").trim().slice(0, 48),
        });
      }
    }

    return {
      hasShiftToggle,
      hasSharedBaseBar,
      greyCount: greyElements.length,
      greySample: greyElements.slice(0, 8),
    };
  });
  record(
    "pure_black_text_and_removed_bars",
    !v7Audit.hasShiftToggle && !v7Audit.hasSharedBaseBar && v7Audit.greyCount === 0,
    v7Audit,
  );

  // V10 Gate 19: Zero full stops across all visible text nodes + tighter section padding check
  const v10Audit = await page.evaluate(() => {
    const offending = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.closest("script, style, noscript, [hidden], .sr-only")) continue;
      const cs = getComputedStyle(parent);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) {
        continue;
      }
      const raw = (node.textContent || "").trim();
      if (!raw || !raw.includes(".")) continue;
      const cleaned = raw
        .replace(/[^\s]+@[^\s]+\.[a-z]{2,}/gi, "")
        .replace(/\b[a-z0-9-]+\.(?:com|org|io|ai|net)(?:\/[^\s]*)?/gi, "")
        .replace(/\d+\.\d+/g, "");
      if (cleaned.includes(".")) {
        offending.push({ tag: parent.tagName, text: raw.slice(0, 72) });
      }
    }
    const pricingPb = parseFloat(getComputedStyle(document.getElementById("pricing")).paddingBottom);
    const shiftPb = parseFloat(
      getComputedStyle(document.getElementById("strategic-shift")).paddingBottom,
    );
    return {
      fullStopCount: offending.length,
      offendingSample: offending.slice(0, 8),
      pricingPb,
      shiftPb,
    };
  });
  record(
    "v10_zero_full_stops_and_tighter_padding",
    v10Audit.fullStopCount === 0 && v10Audit.pricingPb <= 60 && v10Audit.shiftPb <= 60,
    v10Audit,
  );

  await page.close();
  await desktopContext.close();

  // ── 3. Direct anchor load /#how-it-works ─────────────────────────────────
  const anchorPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await anchorPage.goto(`${BASE_URL}/#how-it-works`, { waitUntil: "networkidle" });
  await anchorPage.waitForTimeout(400);
  const directAnchorOpacity = await anchorPage.evaluate(() => {
    const el = document.getElementById("how-it-works");
    return el ? getComputedStyle(el).opacity : "missing";
  });
  record("direct_anchor_how_it_works_opacity_1", directAnchorOpacity === "1", {
    directAnchorOpacity,
  });
  await anchorPage.close();

  // ── 4. Responsive zero-overflow matrix across 7 widths (including expanded matrix) ─
  const widths = [360, 390, 768, 1024, 1280, 1440, 1920];
  const overflowReport = [];
  const respPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await respPage.goto(BASE_URL, { waitUntil: "networkidle" });
  await respPage.waitForTimeout(700);
  // Expand the 14-row comparison table to prove zero horizontal overflow even when open on 360/390px!
  await respPage.getByRole("button", { name: "Compare all 14 features" }).click();
  await respPage.waitForTimeout(250);

  for (const w of widths) {
    await respPage.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
    await respPage.waitForTimeout(250);
    const check = await respPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      shiftVisible: getComputedStyle(document.getElementById("strategic-shift")).display !== "none",
      matrixVisible: !document
        .getElementById("full-package-comparison-matrix")
        ?.hasAttribute("hidden"),
    }));
    overflowReport.push({ width: w, ...check });
    if (w === 390) {
      await respPage.evaluate(() => window.scrollTo(0, 0));
      await respPage.waitForTimeout(250);
      const mobileHeroPath = path.join(ARTIFACT_DIR, "v10-hero-mobile-390.png");
      await respPage.screenshot({ path: mobileHeroPath });
      results.screenshots.push(mobileHeroPath);
    }
  }
  const noOverflow = overflowReport.every(
    (r) => r.scrollWidth <= r.innerWidth && r.shiftVisible && r.matrixVisible,
  );
  record("responsive_7_widths_no_overflow_and_parity", noOverflow, overflowReport);
  await respPage.close();

  // ── 5. Windows OS `reducedMotion: "reduce"` Active-By-Default Verification ─
  const winRmContext = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
  });
  const winRmPage = await winRmContext.newPage();
  await winRmPage.goto(BASE_URL, { waitUntil: "networkidle" });
  await winRmPage.waitForTimeout(600);

  const sampleRmLattice = () =>
    winRmPage.evaluate(() => {
      const c = document.querySelector("canvas[data-gravity-lattice]");
      const ctx = c?.getContext("2d");
      if (!ctx) return { alphaSum: 0, hash: 0 };
      const d = ctx.getImageData(480, 260, 120, 120).data;
      let alphaSum = 0;
      let hash = 0;
      for (let i = 3; i < d.length; i += 4) {
        if (d[i] > 0) {
          alphaSum += d[i];
          hash = (hash + d[i] * ((i >> 2) % 97)) % 1000000007;
        }
      }
      return { alphaSum, hash };
    });

  const rmAmbA = await sampleRmLattice();
  await winRmPage.waitForTimeout(750);
  const rmAmbB = await sampleRmLattice();
  await winRmPage.mouse.move(540, 320);
  await winRmPage.waitForTimeout(480);
  const rmHover = await sampleRmLattice();

  const rmStatus = await winRmPage.evaluate(() => ({
    pauseBtnVisible: Boolean(document.querySelector("button[aria-label$='ambient animations']")),
    signalPackets: document.querySelectorAll('[data-signal-circuit="true"] animateMotion').length,
    fallingRunning: Array.from(document.querySelectorAll('[data-falling-sheet="true"]')).filter(
      (s) => getComputedStyle(s).animationPlayState === "running",
    ).length,
  }));

  record(
    "windows_reduced_motion_still_active_by_default",
    rmStatus.pauseBtnVisible &&
      rmStatus.signalPackets >= 10 &&
      rmStatus.fallingRunning >= 10 &&
      rmAmbA.hash !== rmAmbB.hash &&
      rmHover.alphaSum > rmAmbA.alphaSum * 1.4,
    { rmAmbA, rmAmbB, rmHover, ...rmStatus },
  );
  await winRmContext.close();

  // ── 6. Blocked GLB Real Poster Fallback Gate ─────────────────────────────
  const fallbackContext = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const fallbackPage = await fallbackContext.newPage();
  await fallbackPage.route("**/models/Jobby_New_Mascot.glb", (route) => route.abort("failed"));
  await fallbackPage.goto(BASE_URL, { waitUntil: "networkidle" });
  await fallbackPage.waitForTimeout(700);
  const posterVisible = await fallbackPage.evaluate(() => {
    const img = document.querySelector('img[src="/models/jobby-poster.png"]');
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });
  const fallbackShot = path.join(ARTIFACT_DIR, "v10-fallback-poster.png");
  await fallbackPage.screenshot({ path: fallbackShot });
  results.screenshots.push(fallbackShot);
  record("blocked_glb_poster_fallback", posterVisible, { posterVisible });
  await fallbackContext.close();
} finally {
  await browser.close();
}

const reportPath = path.join(ARTIFACT_DIR, "v10-browser-report.json");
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
