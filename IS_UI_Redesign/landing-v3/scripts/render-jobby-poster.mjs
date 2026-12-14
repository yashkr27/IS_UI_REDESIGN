/**
 * Renders transparent still PNGs directly from the verified `public/models/Jobby_New_Mascot.glb`
 * using Three.js inside headless Chromium (Playwright), so the loading/no-WebGL fallback
 * poster (`public/models/jobby-poster.png`) and front/3-quarter closeups are authentic
 * renders of the real supplied 3D mascot.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, "..");
const ARTIFACT_DIR = process.env.ARTIFACT_DIR || path.join(APP_ROOT, "verification-artifacts");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".glb": "model/gltf-binary",
};

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || "/").split("?")[0];
    if (urlPath === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  html, body { margin: 0; padding: 0; background: transparent; overflow: hidden; }
  canvas { display: block; width: 640px; height: 640px; background: transparent; }
</style>
<script type="importmap">
{
  "imports": {
    "three": "/three/build/three.module.js",
    "three/addons/": "/three/examples/jsm/"
  }
}
</script>
</head>
<body>
<script type="module">
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(640, 640);
renderer.setPixelRatio(2);
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 0.1, 5.2);

scene.add(new THREE.AmbientLight(0xffffff, 0.9));
const key = new THREE.DirectionalLight(0xffffff, 1.15);
key.position.set(3.2, 5.2, 4.4);
scene.add(key);
const fill = new THREE.DirectionalLight(0xf4f4f6, 0.45);
fill.position.set(-4, 2.2, 2);
scene.add(fill);

const loader = new GLTFLoader();
loader.load("/models/Jobby_New_Mascot.glb", (gltf) => {
  const model = gltf.scene;
  model.traverse((node) => {
    if (!node.isMesh || !node.material) return;
    const mat = node.material;
    if (mat.color && mat.color.r < 0.2 && mat.color.g < 0.2 && mat.color.b < 0.2) {
      mat.color.setHex(0x0f0f10);
      mat.envMapIntensity = 0.16;
      mat.roughness = Math.max(mat.roughness ?? 0.4, 0.55);
      mat.needsUpdate = true;
    }
  });
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scale = 2.15 / Math.max(size.y, 0.001);
  const root = new THREE.Group();
  model.scale.setScalar(scale);
  model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  root.add(model);
  scene.add(root);

  window.__renderPose = (yawRad, pitchRad = 0) => {
    root.rotation.set(pitchRad, yawRad, 0);
    renderer.render(scene, camera);
  };
  window.__renderPose(0, 0);
  window.__JOBBY_READY = true;
}, undefined, (err) => {
  window.__JOBBY_ERROR = String(err);
});
</script>
</body>
</html>`);
      return;
    }

    let filePath = null;
    if (urlPath === "/models/Jobby_New_Mascot.glb") {
      filePath = path.join(APP_ROOT, "public", "models", "Jobby_New_Mascot.glb");
    } else if (urlPath.startsWith("/three/")) {
      filePath = path.join(APP_ROOT, "node_modules", "three", urlPath.slice("/three/".length));
    }

    if (filePath && fs.existsSync(filePath)) {
      const ext = path.extname(filePath);
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
      return;
    }
    res.writeHead(404);
    res.end("Not found");
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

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

const { server, port } = await startStaticServer();
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

try {
  const executablePath = findLocalChromium();
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl"],
  });
  const context = await browser.newContext({ viewport: { width: 640, height: 640 }, deviceScaleFactor: 1 });
  const page = await context.newPage();

  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__JOBBY_READY === true || Boolean(window.__JOBBY_ERROR), null, {
    timeout: 25000,
  });

  const loadErr = await page.evaluate(() => window.__JOBBY_ERROR || null);
  if (loadErr) throw new Error(`GLB load error: ${loadErr}`);

  // 1. Transparent front still -> public/models/jobby-poster.png
  const posterPath = path.join(APP_ROOT, "public", "models", "jobby-poster.png");
  await page.evaluate(() => window.__renderPose(0, 0));
  await page.screenshot({ path: posterPath, omitBackground: true });

  // 2. Front closeup on off-white canvas -> artifact verification
  await page.evaluate(() => {
    document.body.style.background = "#FAFAFA";
    window.__renderPose(0, 0);
  });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, "jobby-new-front.png") });

  // 3. Three-quarter closeup -> artifact verification
  await page.evaluate(() => {
    window.__renderPose(0.52, -0.06);
  });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, "jobby-new-three-quarter.png") });

  await browser.close();
  console.log("Generated poster:", posterPath);
  console.log("Generated closeups in:", ARTIFACT_DIR);
} finally {
  server.close();
}
