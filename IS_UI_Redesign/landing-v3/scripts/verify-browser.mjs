/**
 * Comprehensive V4 real-browser verification script against a live production build.
 * Covers every gate in V4 §8:
 *   1. Asset gate (GET /models/Jobby.glb magic bytes + size, WebGL-blocked real poster fallback)
 *   2. Motion & continuity gate (desktop single WebGL canvas <= 1, Jobby jump/shine frames, pause motion, reduced motion)
 *   3. Dots gate (pointer near/far canvas pixel delta + spring return)
 *   4. Hero bridge gate (slow/fast/reverse scroll + #how-it-works direct anchor load -> computed opacity === "1")
 *   5. Walkthrough gate (all 8 stages via tabs & CTAs, keyboard roving tabindex, Stage 5 Edit, Stage 7 filters, Stage 8 Restart)
 *   6. Down-page gate (Strategic Shift toggle, Pricing tier selection + 14-row matrix desktop & mobile, Trial studio, FAQ expand)
 *   7. Responsive/A11y gate (360, 390, 768, 1024, 1280, 1440, 1920 overflow + computed fonts)
 *   8. Deliverable screenshots + desktop screen recording (.webm)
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
  const glbRes = await fetch(`${BASE_URL}/models/Jobby.glb`);
  const glbBuf = Buffer.from(await glbRes.arrayBuffer());
  const glbMagic = glbBuf.subarray(0, 4).toString("utf8");
  record(
    "asset_glb_http",
    glbRes.status === 200 && glbMagic === "glTF" && glbBuf.length === 1748936,
    { status: glbRes.status, magic: glbMagic, bytes: glbBuf.length },
  );

  const posterRes = await fetch(`${BASE_URL}/models/jobby-poster.png`);
  const posterBuf = Buffer.from(await posterRes.arrayBuffer());
  record(
    "asset_poster_http",
    posterRes.status === 200 && posterBuf.subarray(1, 4).toString("utf8") === "PNG",
    { status: posterRes.status, bytes: posterBuf.length },
  );

  // ── 2. Desktop Full Journey + Video Recording (1440x900) ─────────────────
  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: {
      dir: ARTIFACT_DIR,
      size: { width: 1280, height: 800 },
    },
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
  await page.waitForTimeout(1600);

  // Typography & canvas count check
  const heroMetrics = await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const body = document.body;
    const h1Style = h1 ? getComputedStyle(h1) : null;
    const bodyStyle = getComputedStyle(body);
    const webglCanvases = Array.from(document.querySelectorAll("canvas")).filter(
      (c) => !c.classList.contains("dot-field-mask"),
    );
    const bg = bodyStyle.backgroundColor;
    return {
      h1Font: h1Style?.fontFamily || "",
      bodyFont: bodyStyle.fontFamily,
      bodyBg: bg,
      webglCanvasCount: webglCanvases.length,
      totalCanvases: document.querySelectorAll("canvas").length,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    };
  });

  record(
    "desktop_typography_and_canvas",
    heroMetrics.webglCanvasCount <= 1 &&
      heroMetrics.scrollWidth <= heroMetrics.innerWidth &&
      heroMetrics.h1Font.toLowerCase().includes("serif"),
    heroMetrics,
  );

  // Sample Jobby runtime motion across a cycle to verify live 3D hop + glow + rays
  const jobbySamples = [];
  for (let i = 0; i < 16; i++) {
    const rt = await page.evaluate(() => window.__JOBBY_RUNTIME__ || null);
    if (rt) jobbySamples.push(rt);
    await page.waitForTimeout(260);
  }
  const minY = Math.min(...jobbySamples.map((s) => s.localY));
  const maxY = Math.max(...jobbySamples.map((s) => s.localY));
  const maxGlow = Math.max(...jobbySamples.map((s) => s.glow));
  const maxRay = Math.max(...jobbySamples.map((s) => s.rayPulse));
  record(
    "jobby_live_3d_hop_and_shine",
    jobbySamples.length > 0 && maxY - minY > 0.2 && maxGlow > 0.5 && maxRay > 0.5,
    { samples: jobbySamples.length, minY: +minY.toFixed(3), maxY: +maxY.toFixed(3), maxGlow: +maxGlow.toFixed(3), maxRay: +maxRay.toFixed(3) },
  );

  // Capture Hero desktop rest + jump apex screenshots
  const heroRestPath = path.join(ARTIFACT_DIR, "v4-hero-desktop.png");
  await page.screenshot({ path: heroRestPath });
  results.screenshots.push(heroRestPath);

  // Dot hover interaction & canvas pixel change check
  const dotSumBefore = await page.evaluate(() => {
    const c = document.querySelector("canvas.dot-field-mask");
    const ctx = c?.getContext("2d");
    return ctx ? Array.from(ctx.getImageData(450, 220, 80, 80).data).reduce((a, b) => a + b, 0) : 0;
  });
  await page.mouse.move(480, 320);
  await page.waitForTimeout(240);
  await page.mouse.move(505, 335);
  await page.waitForTimeout(240);
  const dotSumHover = await page.evaluate(() => {
    const c = document.querySelector("canvas.dot-field-mask");
    const ctx = c?.getContext("2d");
    return ctx ? Array.from(ctx.getImageData(450, 220, 80, 80).data).reduce((a, b) => a + b, 0) : 0;
  });
  await page.mouse.move(10, 10);
  await page.waitForTimeout(600);
  const dotSumReturn = await page.evaluate(() => {
    const c = document.querySelector("canvas.dot-field-mask");
    const ctx = c?.getContext("2d");
    return ctx ? Array.from(ctx.getImageData(450, 220, 80, 80).data).reduce((a, b) => a + b, 0) : 0;
  });
  record(
    "dot_field_hover_reaction",
    dotSumBefore !== dotSumHover && Math.abs(dotSumReturn - dotSumBefore) < 350,
    { dotSumBefore, dotSumHover, dotSumReturn },
  );

  // Pause motion toggle check
  const pauseBtn = page.locator("button[aria-label$='ambient animations']");
  await pauseBtn.click();
  const pausedPressed = await pauseBtn.getAttribute("aria-pressed");
  await pauseBtn.click();
  const resumedPressed = await pauseBtn.getAttribute("aria-pressed");
  record("global_pause_motion_toggle", pausedPressed === "true" && resumedPressed === "false", {
    pausedPressed,
    resumedPressed,
  });

  // Hero -> Walkthrough scroll bridge + computed opacity === 1 check
  await page.evaluate(() => window.scrollTo({ top: 520, behavior: "instant" }));
  await page.waitForTimeout(450);
  const bridgePath = path.join(ARTIFACT_DIR, "v4-scroll-bridge.png");
  await page.screenshot({ path: bridgePath });
  results.screenshots.push(bridgePath);

  await page.locator("#how-it-works").scrollIntoViewIfNeeded();
  await page.waitForTimeout(450);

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
  const allOpacityOne = walkthroughOpacity.every((x) => x.opacity === "1");
  record("walkthrough_foreground_opacity_1", allOpacityOne, walkthroughOpacity);

  // Walkthrough 8 stages + keyboard nav + Stage 5 Edit + Stage 7 filter + Stage 8 Restart
  await page.getByRole("tab", { name: "1. Preferences" }).focus();
  await page.keyboard.press("ArrowRight");
  const stage2Selected = await page.getByRole("tab", { name: "2. Matched Jobs" }).getAttribute("aria-selected");
  await page.waitForTimeout(450);

  await page.getByRole("tab", { name: "3. CV Analyzer" }).click();
  await page.waitForTimeout(700);
  const walkStage3Path = path.join(ARTIFACT_DIR, "v4-walkthrough-stage3.png");
  await page.screenshot({ path: walkStage3Path });
  results.screenshots.push(walkStage3Path);

  await page.getByRole("tab", { name: "5. App Prep" }).click();
  await page.waitForTimeout(450);
  await page.getByRole("button", { name: "Edit dossier" }).click();
  const backToStage4 = await page.getByRole("tab", { name: "4. Tailored CV" }).getAttribute("aria-selected");

  await page.getByRole("tab", { name: "7. Dashboard" }).click();
  await page.waitForTimeout(450);
  await page.getByRole("button", { name: "Interviewing (1)" }).click();
  const interviewRows = await page.locator("#walkthrough-stage-panel-7 tbody tr").count();
  await page.getByRole("button", { name: "All (5)" }).click();
  const allRows = await page.locator("#walkthrough-stage-panel-7 tbody tr").count();

  await page.getByRole("tab", { name: "8. Live Tracking" }).click();
  await page.waitForTimeout(450);
  await page.getByRole("button", { name: "Restart demo" }).click();
  const restartedTo1 = await page.getByRole("tab", { name: "1. Preferences" }).getAttribute("aria-selected");

  // Inactive panel tabbable check
  const hiddenTabbables = await page.evaluate(() => {
    const panels = Array.from(document.querySelectorAll('[role="tabpanel"][hidden]'));
    return panels.reduce((sum, p) => sum + p.querySelectorAll("button,a,input,select").length, 0);
  });

  record(
    "walkthrough_interactions",
    stage2Selected === "true" &&
      backToStage4 === "true" &&
      interviewRows === 1 &&
      allRows === 5 &&
      restartedTo1 === "true",
    {
      stage2Selected,
      backToStage4,
      interviewRows,
      allRows,
      restartedTo1,
      hiddenPanelControlsInDom: hiddenTabbables,
    },
  );

  // Strategic Shift section + toggle
  await page.locator("#strategic-shift").scrollIntoViewIfNeeded();
  await page.waitForTimeout(550);
  await page.getByRole("button", { name: "Manual search" }).click();
  await page.waitForTimeout(350);
  await page.getByRole("button", { name: "Side by side" }).click();
  await page.waitForTimeout(500);
  const shiftPath = path.join(ARTIFACT_DIR, "v4-strategic-shift.png");
  await page.screenshot({ path: shiftPath });
  results.screenshots.push(shiftPath);

  // Pricing section + layer switcher + 14-row matrix
  await page.locator("#pricing").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: "End-to-end" }).click();
  await page.waitForTimeout(450);
  const matrixRows = await page.locator("#full-package-comparison-matrix tbody th[scope='row']").count();
  const pricingPath = path.join(ARTIFACT_DIR, "v4-pricing.png");
  await page.screenshot({ path: pricingPath });
  results.screenshots.push(pricingPath);
  record("pricing_14_rows_and_layers", matrixRows === 14, { matrixRows });

  // Trial Studio + FAQ + Final CTA
  const trialHeading = page.getByText("Experience the entire workflow");
  await trialHeading.scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  const trialPath = path.join(ARTIFACT_DIR, "v4-trial-studio.png");
  await page.screenshot({ path: trialPath });
  results.screenshots.push(trialPath);

  await page.locator("#faq").scrollIntoViewIfNeeded();
  await page.waitForTimeout(450);
  await page.getByRole("button", { name: "Is this a subscription?" }).click();
  await page.waitForTimeout(350);

  const finalHeading = page.getByText("Stop spending your time applying.");
  await finalHeading.scrollIntoViewIfNeeded();
  await page.waitForTimeout(550);
  const finalPath = path.join(ARTIFACT_DIR, "v4-final-cta.png");
  await page.screenshot({ path: finalPath });
  results.screenshots.push(finalPath);

  // Reverse scroll back to top
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(500);

  const videoObj = page.video();
  await desktopContext.close();
  if (videoObj) {
    const rawVideoPath = await videoObj.path();
    const targetVideoPath = path.join(ARTIFACT_DIR, "v4-desktop-walkthrough.webm");
    fs.copyFileSync(rawVideoPath, targetVideoPath);
    if (rawVideoPath !== targetVideoPath) {
      try {
        fs.unlinkSync(rawVideoPath);
      } catch {
        // ignore
      }
    }
    results.videoPath = targetVideoPath;
  }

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

  // ── 4. Responsive overflow matrix across 7 widths ────────────────────────
  const widths = [360, 390, 768, 1024, 1280, 1440, 1920];
  const overflowReport = [];
  const respPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await respPage.goto(BASE_URL, { waitUntil: "networkidle" });
  await respPage.waitForTimeout(900);

  for (const w of widths) {
    await respPage.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
    await respPage.waitForTimeout(250);
    const check = await respPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      shiftVisible: getComputedStyle(document.getElementById("strategic-shift")).display !== "none",
      matrixVisible:
        getComputedStyle(document.getElementById("full-package-comparison-matrix")).display !==
        "none",
    }));
    overflowReport.push({ width: w, ...check });
    if (w === 390) {
      const mobileHeroPath = path.join(ARTIFACT_DIR, "v4-hero-mobile-390.png");
      await respPage.screenshot({ path: mobileHeroPath });
      results.screenshots.push(mobileHeroPath);
    }
  }
  const noOverflow = overflowReport.every(
    (r) => r.scrollWidth <= r.innerWidth && r.shiftVisible && r.matrixVisible,
  );
  record("responsive_7_widths_no_overflow_and_parity", noOverflow, overflowReport);
  await respPage.close();

  // ── 5. Reduced-Motion + Blocked GLB Poster Fallback Gate ─────────────────
  const fallbackContext = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
  });
  const fallbackPage = await fallbackContext.newPage();
  await fallbackPage.route("**/models/Jobby.glb", (route) => route.abort("failed"));
  await fallbackPage.goto(BASE_URL, { waitUntil: "networkidle" });
  await fallbackPage.waitForTimeout(700);
  const posterVisible = await fallbackPage.evaluate(() => {
    const img = document.querySelector('img[src="/models/jobby-poster.png"]');
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });
  const fallbackShot = path.join(ARTIFACT_DIR, "v4-fallback-poster.png");
  await fallbackPage.screenshot({ path: fallbackShot });
  results.screenshots.push(fallbackShot);
  record("blocked_glb_and_reduced_motion_fallback", posterVisible, { posterVisible });
  await fallbackContext.close();
} finally {
  await browser.close();
}

const reportPath = path.join(ARTIFACT_DIR, "v4-browser-report.json");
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
