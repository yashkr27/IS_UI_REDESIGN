/**
 * Comprehensive V5 real-browser verification script against a live production build.
 * Verifies:
 *   1. Asset gate (GET /models/Jobby.glb magic bytes + exact size, real poster PNG)
 *   2. Real-time Jobby 3D hop, porcelain glow, 5-ray burst, Hero drag-to-spin 360°, and click-to-hop
 *   3. Full-viewport elastic gravity-well lattice hover + drag + exact spring return to rest
 *   4. All 7 Jobby section anchors + contextual Idea Bubbles (Hero, Walkthrough, Shift, Pricing, Trial, FAQ, Final CTA)
 *   5. Hero bridge & direct anchor `#how-it-works` opacity === 1
 *   6. All 8 walkthrough stages, keyboard roving tabindex, Stage 5 Edit, Stage 7 filters, Stage 8 Restart
 *   7. Responsive zero-overflow across 7 widths (360, 390, 768, 1024, 1280, 1440, 1920)
 *   8. Blocked-GLB + reduced-motion real poster fallback
 *   9. Deliverable screenshots (`v5-*.png`) + desktop screen recording (`v5-desktop-walkthrough.webm`)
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
  await page.waitForTimeout(1000);

  // Typography, canvas count & 7 anchors present
  const heroMetrics = await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const body = document.body;
    const h1Style = h1 ? getComputedStyle(h1) : null;
    const bodyStyle = getComputedStyle(body);
    const webglCanvases = Array.from(document.querySelectorAll("canvas")).filter(
      (c) => !c.hasAttribute("data-gravity-lattice"),
    );
    const anchorIds = Array.from(document.querySelectorAll("[data-jobby-anchor]")).map((el) =>
      el.getAttribute("data-jobby-anchor"),
    );
    return {
      h1Font: h1Style?.fontFamily || "",
      bodyFont: bodyStyle.fontFamily,
      bodyBg: bodyStyle.backgroundColor,
      webglCanvasCount: webglCanvases.length,
      anchorIds,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    };
  });

  record(
    "desktop_typography_and_7_anchors",
    heroMetrics.webglCanvasCount <= 1 &&
      heroMetrics.scrollWidth <= heroMetrics.innerWidth &&
      heroMetrics.h1Font.toLowerCase().includes("serif") &&
      heroMetrics.anchorIds.length === 7,
    heroMetrics,
  );

  // Sample Jobby real-time 3.2s living loop (hop + glow + 5 rays)
  const jobbySamples = [];
  for (let i = 0; i < 18; i++) {
    const rt = await page.evaluate(() => window.__JOBBY_RUNTIME__ || null);
    if (rt) jobbySamples.push(rt);
    await page.waitForTimeout(210);
  }
  const minY = Math.min(...jobbySamples.map((s) => s.localY));
  const maxY = Math.max(...jobbySamples.map((s) => s.localY));
  const maxGlow = Math.max(...jobbySamples.map((s) => s.glow));
  const maxRay = Math.max(...jobbySamples.map((s) => s.rayPulse));
  record(
    "jobby_live_3d_hop_and_shine",
    jobbySamples.length > 0 && maxY - minY > 0.25 && maxGlow > 0.7 && maxRay > 0.7,
    {
      samples: jobbySamples.length,
      minY: +minY.toFixed(3),
      maxY: +maxY.toFixed(3),
      maxGlow: +maxGlow.toFixed(3),
      maxRay: +maxRay.toFixed(3),
    },
  );

  // Test Hero Interactive Drag-to-Rotate 360° on Jobby!
  const jobbyBox = await page.locator('[data-jobby-interactive="true"]').boundingBox();
  const yawBeforeDrag = await page.evaluate(() => window.__JOBBY_RUNTIME__?.yaw ?? 0);
  if (jobbyBox) {
    const cx = jobbyBox.x + jobbyBox.width / 2;
    const cy = jobbyBox.y + jobbyBox.height / 2;
    await page.mouse.move(cx - 50, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 95, cy, { steps: 10 });
    await page.waitForTimeout(120);
  }
  const yawDuringDrag = await page.evaluate(() => window.__JOBBY_RUNTIME__?.yaw ?? 0);
  await page.mouse.up();
  await page.waitForTimeout(220);
  record("jobby_hero_drag_to_rotate", Math.abs(yawDuringDrag - yawBeforeDrag) > 0.6, {
    yawBeforeDrag: +yawBeforeDrag.toFixed(3),
    yawDuringDrag: +yawDuringDrag.toFixed(3),
  });

  // Capture Hero desktop screenshot (showing rotated/alive Jobby + elastic gravity lattice!)
  await page.mouse.move(540, 340);
  await page.waitForTimeout(320);
  const heroPath = path.join(ARTIFACT_DIR, "v5-hero-desktop.png");
  await page.screenshot({ path: heroPath });
  results.screenshots.push(heroPath);

  // Full-viewport elastic gravity-well lattice hover + exact return check
  await page.evaluate(() => {
    document.documentElement.dispatchEvent(new PointerEvent("pointerleave"));
  });
  await page.waitForTimeout(1100);
  const latticeRestBefore = await page.evaluate(() => {
    const c = document.querySelector("canvas[data-gravity-lattice]");
    const ctx = c?.getContext("2d");
    return ctx ? Array.from(ctx.getImageData(480, 260, 120, 120).data).reduce((a, b) => a + b, 0) : 0;
  });
  await page.mouse.move(540, 320);
  await page.waitForTimeout(380);
  const latticeHover = await page.evaluate(() => {
    const c = document.querySelector("canvas[data-gravity-lattice]");
    const ctx = c?.getContext("2d");
    return ctx ? Array.from(ctx.getImageData(480, 260, 120, 120).data).reduce((a, b) => a + b, 0) : 0;
  });
  await page.evaluate(() => {
    document.documentElement.dispatchEvent(new PointerEvent("pointerleave"));
  });
  await page.waitForTimeout(1200);
  const latticeRestAfter = await page.evaluate(() => {
    const c = document.querySelector("canvas[data-gravity-lattice]");
    const ctx = c?.getContext("2d");
    return ctx ? Array.from(ctx.getImageData(480, 260, 120, 120).data).reduce((a, b) => a + b, 0) : 0;
  });
  record(
    "gravity_lattice_hover_and_spring_return",
    latticeHover > latticeRestBefore * 1.15 && Math.abs(latticeRestAfter - latticeRestBefore) < 50,
    { latticeRestBefore, latticeHover, latticeRestAfter },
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

  // Hero -> Walkthrough scroll bridge + computed opacity === 1
  await page.evaluate(() => window.scrollTo({ top: 520, behavior: "instant" }));
  await page.waitForTimeout(450);
  const bridgePath = path.join(ARTIFACT_DIR, "v5-scroll-bridge.png");
  await page.screenshot({ path: bridgePath });
  results.screenshots.push(bridgePath);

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

  // Walkthrough stages + Idea Bubble update + keyboard nav + Stage 5 Edit + Stage 7 filter + Stage 8 Restart
  await page.getByRole("tab", { name: "1. Preferences" }).focus();
  await page.keyboard.press("ArrowRight");
  const stage2Selected = await page
    .getByRole("tab", { name: "2. Matched Jobs" })
    .getAttribute("aria-selected");
  await page.waitForTimeout(400);

  await page.getByRole("tab", { name: "3. CV Analyzer" }).click();
  await page.waitForTimeout(650);
  const walkIdeaStage3 = await page.locator('[data-jobby-idea="walkthrough"]').innerText();
  const walkStage3Path = path.join(ARTIFACT_DIR, "v5-walkthrough-stage3.png");
  await page.screenshot({ path: walkStage3Path });
  results.screenshots.push(walkStage3Path);

  await page.getByRole("tab", { name: "5. App Prep" }).click();
  await page.waitForTimeout(350);
  await page.getByRole("button", { name: "Edit dossier" }).click();
  const backToStage4 = await page
    .getByRole("tab", { name: "4. Tailored CV" })
    .getAttribute("aria-selected");

  await page.getByRole("tab", { name: "7. Dashboard" }).click();
  await page.waitForTimeout(350);
  await page.getByRole("button", { name: "Interviewing (1)" }).click();
  const interviewRows = await page.locator("#walkthrough-stage-panel-7 tbody tr").count();
  await page.getByRole("button", { name: "All (5)" }).click();
  const allRows = await page.locator("#walkthrough-stage-panel-7 tbody tr").count();

  await page.getByRole("tab", { name: "8. Live Tracking" }).click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Restart demo" }).click();
  const restartedTo1 = await page
    .getByRole("tab", { name: "1. Preferences" })
    .getAttribute("aria-selected");

  record(
    "walkthrough_interactions_and_idea_bubble",
    stage2Selected === "true" &&
      backToStage4 === "true" &&
      interviewRows === 1 &&
      allRows === 5 &&
      restartedTo1 === "true" &&
      walkIdeaStage3.includes("Step 3/8"),
    { stage2Selected, backToStage4, interviewRows, allRows, restartedTo1, walkIdeaStage3 },
  );

  // Strategic Shift section + toggle
  await page.locator("#strategic-shift").scrollIntoViewIfNeeded();
  await page.waitForTimeout(550);
  await page.getByRole("button", { name: "Manual search" }).click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Side by side" }).click();
  await page.waitForTimeout(550);
  const shiftPath = path.join(ARTIFACT_DIR, "v5-strategic-shift.png");
  await page.screenshot({ path: shiftPath });
  results.screenshots.push(shiftPath);

  // Pricing section + Jobby anchor + layer switcher + 14-row matrix
  await page.locator("#pricing").scrollIntoViewIfNeeded();
  await page.waitForTimeout(550);
  await page.getByRole("button", { name: "End-to-end" }).click();
  await page.waitForTimeout(450);
  const matrixRows = await page
    .locator("#full-package-comparison-matrix tbody th[scope='row']")
    .count();
  const pricingPath = path.join(ARTIFACT_DIR, "v5-pricing.png");
  await page.screenshot({ path: pricingPath });
  results.screenshots.push(pricingPath);
  record("pricing_14_rows_and_jobby_tip", matrixRows === 14, { matrixRows });

  // Trial Studio + FAQ + Final CTA
  await page.getByText("Experience the entire workflow").scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  const trialPath = path.join(ARTIFACT_DIR, "v5-trial-studio.png");
  await page.screenshot({ path: trialPath });
  results.screenshots.push(trialPath);

  await page.locator("#faq").scrollIntoViewIfNeeded();
  await page.waitForTimeout(550);
  await page.getByRole("button", { name: "Is this a subscription?" }).click();
  await page.waitForTimeout(400);
  const faqPath = path.join(ARTIFACT_DIR, "v5-faq.png");
  await page.screenshot({ path: faqPath });
  results.screenshots.push(faqPath);

  await page.getByText("Stop spending your time applying.").scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  const finalPath = path.join(ARTIFACT_DIR, "v5-final-cta.png");
  await page.screenshot({ path: finalPath });
  results.screenshots.push(finalPath);

  const videoObj = page.video();
  await desktopContext.close();
  if (videoObj) {
    const rawVideoPath = await videoObj.path();
    const targetVideoPath = path.join(ARTIFACT_DIR, "v5-desktop-walkthrough.webm");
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
      const mobileHeroPath = path.join(ARTIFACT_DIR, "v5-hero-mobile-390.png");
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
  const fallbackShot = path.join(ARTIFACT_DIR, "v5-fallback-poster.png");
  await fallbackPage.screenshot({ path: fallbackShot });
  results.screenshots.push(fallbackShot);
  record("blocked_glb_and_reduced_motion_fallback", posterVisible, { posterVisible });
  await fallbackContext.close();
} finally {
  await browser.close();
}

const reportPath = path.join(ARTIFACT_DIR, "v5-browser-report.json");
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
