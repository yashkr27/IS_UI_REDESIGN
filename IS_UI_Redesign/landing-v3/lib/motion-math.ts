export const DOT_FIELD_CONFIG = {
  /** ~1 cm architectural lattice rhythm on standard desktop screens. */
  spacing: 32,
  baseRadius: 1.25,
  influenceRadius: 215,
  dragInfluenceRadius: 270,
  /** Whisper-gentle gravity pull strength (pixels toward cursor gravity ball). */
  maxPull: 7.5,
  dragMaxPull: 12,
  baseOpacity: 0.17,
  hoverOpacityBoost: 0.13,
  maxScaleBoost: 0.65,
  springStiffness: 0.075,
  springDamping: 0.86,
  settleEpsilon: 0.025,
} as const;

export interface DotForceResult {
  targetX: number;
  targetY: number;
  scale: number;
  opacity: number;
  force: number;
}

/**
 * Computes elastic gravity-well displacement for a lattice node relative to the cursor.
 * - `dx = nodeX - pointerX`, `dy = nodeY - pointerY`
 * - Nearby nodes pull smoothly INWARD toward the gravity ball (`-nx * force * pull`),
 *   swell upward in radius (up to ~2.9x / ~4px), and darken crisply while revealing
 *   bending elastic lattice links.
 * - Distant nodes outside `influenceRadius` remain completely calm at resting state.
 */
export function computeDotForce(
  dx: number,
  dy: number,
  influenceRadius: number = DOT_FIELD_CONFIG.influenceRadius,
  maxPull: number = DOT_FIELD_CONFIG.maxPull,
): DotForceResult {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || influenceRadius <= 0) {
    return {
      targetX: 0,
      targetY: 0,
      scale: 1,
      opacity: DOT_FIELD_CONFIG.baseOpacity,
      force: 0,
    };
  }

  const dist = Math.hypot(dx, dy);
  if (dist >= influenceRadius) {
    return {
      targetX: 0,
      targetY: 0,
      scale: 1,
      opacity: DOT_FIELD_CONFIG.baseOpacity,
      force: 0,
    };
  }

  const linear = 1 - dist / influenceRadius;
  const force = linear * linear * (3 - 2 * linear); // smoothstep dome

  // Pull smoothly toward cursor gravity center; taper to 0 right at exact center so nodes don't collapse into 1 point
  const centerSoft = Math.min(1, dist / 26);
  const nx = dist > 0.001 ? dx / dist : 0;
  const ny = dist > 0.001 ? dy / dist : 0;
  const pullMag = force * centerSoft * maxPull;

  return {
    targetX: -nx * pullMag,
    targetY: -ny * pullMag,
    scale: 1 + force * DOT_FIELD_CONFIG.maxScaleBoost,
    opacity: DOT_FIELD_CONFIG.baseOpacity + force * DOT_FIELD_CONFIG.hoverOpacityBoost,
    force,
  };
}

/**
 * Computes a gentle expanding gravity ripple ring offset when clicking/releasing a drag.
 */
export function computeRippleBoost(
  dx: number,
  dy: number,
  rippleRadius: number,
  rippleStrength: number,
): { ox: number; oy: number; boost: number } {
  if (rippleStrength <= 0.01) return { ox: 0, oy: 0, boost: 0 };
  const dist = Math.hypot(dx, dy);
  const bandWidth = 48;
  const delta = Math.abs(dist - rippleRadius);
  if (delta >= bandWidth || dist < 0.001) return { ox: 0, oy: 0, boost: 0 };

  const wave = Math.cos((delta / bandWidth) * (Math.PI / 2));
  const boost = wave * wave * rippleStrength;
  return {
    ox: (dx / dist) * boost * 9,
    oy: (dy / dist) * boost * 9,
    boost,
  };
}

export interface AmbientWaveSample {
  ox: number;
  oy: number;
  scaleBoost: number;
  opacityBoost: number;
  energy: number;
}

/**
 * Computes a gentle, continuous architectural gravitational wave drifting across the
 * ~1 cm dot lattice so the background feels unmistakably alive even before mouse movement.
 */
export function computeAmbientLatticeWave(
  homeX: number,
  homeY: number,
  timeSec: number,
): AmbientWaveSample {
  if (!Number.isFinite(homeX) || !Number.isFinite(homeY) || !Number.isFinite(timeSec)) {
    return { ox: 0, oy: 0, scaleBoost: 0, opacityBoost: 0, energy: 0 };
  }
  const phase1 = homeX * 0.0068 + homeY * 0.0048 - timeSec * 0.46;
  const phase2 = homeX * 0.004 - homeY * 0.0068 + timeSec * 0.3;
  const combined = Math.sin(phase1) * 0.68 + Math.cos(phase2) * 0.32;
  const normalized = (combined + 1) * 0.5;
  const crest = normalized * normalized * normalized;

  return {
    ox: Math.cos(phase1) * crest * 1.35,
    oy: Math.sin(phase2) * crest * 1.35,
    scaleBoost: crest * 0.16,
    opacityBoost: crest * 0.045,
    energy: crest * 0.08,
  };
}

/**
 * Computes a whisper-soft horizontal breeze wave across the lattice whenever a book page turns.
 * - `direction = 1` (forward page sweeps left): wavefront travels right-to-left pushing dots slightly left.
 * - `direction = -1` (backward page returns from left): wavefront travels left-to-right.
 */
export function computePageTurnBreeze(
  homeX: number,
  viewportWidth: number,
  direction: 1 | -1,
  ageSec: number,
): { ox: number; opacityBoost: number; energy: number } {
  const duration = 0.85;
  if (
    !Number.isFinite(homeX) ||
    !Number.isFinite(viewportWidth) ||
    viewportWidth <= 0 ||
    !Number.isFinite(ageSec) ||
    ageSec < 0 ||
    ageSec > duration
  ) {
    return { ox: 0, opacityBoost: 0, energy: 0 };
  }
  const u = ageSec / duration;
  const waveX = direction === 1 ? viewportWidth * (1.1 - u * 1.25) : viewportWidth * (-0.1 + u * 1.25);
  const band = Math.max(140, viewportWidth * 0.22);
  const dist = Math.abs(homeX - waveX);
  if (dist >= band) return { ox: 0, opacityBoost: 0, energy: 0 };
  const envelope = Math.cos((dist / band) * (Math.PI / 2));
  const fade = Math.sin(u * Math.PI);
  const strength = envelope * envelope * fade;
  return {
    ox: -direction * strength * 5.5,
    opacityBoost: strength * 0.075,
    energy: strength * 0.26,
  };
}

export interface BookTransitionDecision<T extends string> {
  changed: boolean;
  nextIndex: number;
  nextId: T;
  direction: -1 | 0 | 1;
  /** True ONLY on first-ever FORWARD entry into an unvisited chapter while motion is active. */
  shouldSpotlight: boolean;
}

/**
 * Pure deterministic book-turn & first-visit Jobby spotlight decision rule:
 * - Moving forward into an unvisited chapter pops Jobby to center stage once.
 * - Scrolling backward OR revisiting an already-visited chapter NEVER pops Jobby forward.
 */
export function computeBookTransitionDecision<T extends string>(
  currentIndex: number,
  targetIndex: number,
  chapterIds: readonly T[],
  visitedIds: ReadonlySet<T>,
  motionPaused: boolean = false,
): BookTransitionDecision<T> {
  const total = chapterIds.length;
  const safeCurrent = Math.max(0, Math.min(total - 1, currentIndex));
  const nextIndex = Math.max(0, Math.min(total - 1, targetIndex));
  const nextId = chapterIds[nextIndex];
  if (nextIndex === safeCurrent) {
    return {
      changed: false,
      nextIndex: safeCurrent,
      nextId,
      direction: 0,
      shouldSpotlight: false,
    };
  }
  const direction: -1 | 1 = nextIndex > safeCurrent ? 1 : -1;
  const shouldSpotlight = !motionPaused && direction === 1 && !visitedIds.has(nextId);
  return {
    changed: true,
    nextIndex,
    nextId,
    direction,
    shouldSpotlight,
  };
}

/** Total duration of Jobby's energetic living loop (seconds). */
export const JOBBY_CYCLE_DURATION = 3.2;

export type JobbyPhase = "rest" | "anticipation" | "rise" | "shine" | "descent" | "settle";

export interface JobbyCycleSample {
  phase: JobbyPhase;
  /** Vertical offset in normalized world units (0 = ground baseline, ~0.46 = apex). */
  y: number;
  /** Horizontal scale factor (anticipation + landing squash). */
  scaleX: number;
  /** Vertical scale factor (launch stretch + landing squash). */
  scaleY: number;
  /** Subtle Z-axis playful tilt in radians. */
  rotZ: number;
  /** Curious Y-axis idle glance offset in radians. */
  glanceYaw: number;
  /** Normalized Bulb-body neutral white glow intensity in [0, 1]. */
  glowIntensity: number;
  /** Normalized radial outward pulse for Jobby's 5 real idea rays in [0, 1]. */
  rayPulse: number;
  /** Specular sweep progress across the shine phase in [0, 1], or -1 when inactive. */
  shineProgress: number;
}

export function easeOutCubic(u: number): number {
  const c = Math.max(0, Math.min(1, u));
  const inv = 1 - c;
  return 1 - inv * inv * inv;
}

export function easeInOutSine(u: number): number {
  const c = Math.max(0, Math.min(1, u));
  return -(Math.cos(Math.PI * c) - 1) / 2;
}

export function easeInOutCubic(u: number): number {
  const c = Math.max(0, Math.min(1, u));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

const ANTICIPATION_Y = -0.055;
const ANTICIPATION_SX = 1.06;
const ANTICIPATION_SY = 0.925;
const ANTICIPATION_ROTZ = -0.022;

const APEX_BASE_Y = 0.42;
const APEX_SX = 1.032;
const APEX_SY = 1.044;
const APEX_ROTZ = 0.036;

/**
 * Pure, boundary-continuous 6-segment lively cycle for Jobby (3.2s cadence):
 *   0.00s - 0.70s: Energetic idle bob + curious glance
 *   0.70s - 0.85s: Anticipation crouch & squash
 *   0.85s - 1.20s: Crisp perceptible upward hop (~38-48px on desktop hero)
 *   1.20s - 1.70s: Bright porcelain Shine Peak + 5 real idea rays burst outward
 *   1.70s - 2.05s: Smooth gravity descent back to baseline
 *   2.05s - 2.35s: Bouncy landing squash & recover
 *   2.35s - 3.20s: Playful micro-bob & curious look-around before next jump
 */
export function sampleJobbyCycle(elapsedSeconds: number): JobbyCycleSample {
  const safeSec = Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0;
  const cycleIndex = Math.floor(safeSec / JOBBY_CYCLE_DURATION);
  const lookSign = cycleIndex % 2 === 0 ? 1 : -1;
  const t = ((safeSec % JOBBY_CYCLE_DURATION) + JOBBY_CYCLE_DURATION) % JOBBY_CYCLE_DURATION;

  // 1. Lively Idle Rest (0.00 -> 0.70s)
  if (t < 0.7) {
    const u = t / 0.7;
    const wave = Math.sin(u * Math.PI * 2);
    const breath = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
    return {
      phase: "rest",
      y: wave * 0.028,
      scaleX: 1 + breath * 0.012,
      scaleY: 1 + breath * 0.012,
      rotZ: wave * 0.02,
      glanceYaw: Math.sin(u * Math.PI) * 0.14 * lookSign,
      glowIntensity: 0,
      rayPulse: 0,
      shineProgress: -1,
    };
  }

  // 2. Anticipation crouch (0.70 -> 0.85s)
  if (t < 0.85) {
    const u = (t - 0.7) / 0.15;
    const e = easeInOutSine(u);
    return {
      phase: "anticipation",
      y: lerp(0, ANTICIPATION_Y, e),
      scaleX: lerp(1, ANTICIPATION_SX, e),
      scaleY: lerp(1, ANTICIPATION_SY, e),
      rotZ: lerp(0, ANTICIPATION_ROTZ, e),
      glanceYaw: 0,
      glowIntensity: lerp(0, 0.08, e),
      rayPulse: 0,
      shineProgress: -1,
    };
  }

  // 3. Energetic Rise / Hop (0.85 -> 1.20s)
  if (t < 1.2) {
    const u = (t - 0.85) / 0.35;
    const e = easeOutCubic(u);
    return {
      phase: "rise",
      y: lerp(ANTICIPATION_Y, APEX_BASE_Y, e),
      scaleX: lerp(ANTICIPATION_SX, APEX_SX, e),
      scaleY: lerp(ANTICIPATION_SY, APEX_SY, e),
      rotZ: lerp(ANTICIPATION_ROTZ, APEX_ROTZ, e),
      glanceYaw: Math.sin(u * Math.PI) * 0.12 * lookSign,
      glowIntensity: lerp(0.08, 0.85, e),
      rayPulse: lerp(0, 0.5, e),
      shineProgress: -1,
    };
  }

  // 4. Idea Shine Peak (1.20 -> 1.70s)
  if (t < 1.7) {
    const u = (t - 1.2) / 0.5;
    const bell = Math.sin(u * Math.PI);
    return {
      phase: "shine",
      y: APEX_BASE_Y + bell * 0.04,
      scaleX: APEX_SX + bell * 0.012,
      scaleY: APEX_SY + bell * 0.012,
      rotZ: APEX_ROTZ * Math.cos(u * Math.PI),
      glanceYaw: Math.sin(u * Math.PI * 2) * 0.08,
      glowIntensity: 0.85 + bell * 0.15,
      rayPulse: 0.5 + bell * 0.5,
      shineProgress: u,
    };
  }

  // 5. Descent (1.70 -> 2.05s)
  if (t < 2.05) {
    const u = (t - 1.7) / 0.35;
    const e = easeInOutCubic(u);
    return {
      phase: "descent",
      y: lerp(APEX_BASE_Y, 0, e),
      scaleX: lerp(APEX_SX, 1, e),
      scaleY: lerp(APEX_SY, 1, e),
      rotZ: lerp(-APEX_ROTZ, 0, e),
      glanceYaw: 0,
      glowIntensity: lerp(0.85, 0.08, e),
      rayPulse: lerp(0.5, 0, e),
      shineProgress: -1,
    };
  }

  // 6a. Landing Squash & Recover (2.05 -> 2.35s)
  if (t < 2.35) {
    const u = (t - 2.05) / 0.3;
    const squash = Math.sin(u * Math.PI);
    return {
      phase: "settle",
      y: -squash * 0.036,
      scaleX: 1 + squash * 0.065,
      scaleY: 1 - squash * 0.068,
      rotZ: 0,
      glanceYaw: 0,
      glowIntensity: lerp(0.08, 0, u),
      rayPulse: 0,
      shineProgress: -1,
    };
  }

  // 6b. Playful mini-bob & curious look before next hop (2.35 -> 3.20s)
  const u = (t - 2.35) / (JOBBY_CYCLE_DURATION - 2.35);
  const miniHop = Math.sin(u * Math.PI) * 0.045;
  return {
    phase: "settle",
    y: miniHop,
    scaleX: 1,
    scaleY: 1,
    rotZ: Math.sin(u * Math.PI * 2) * 0.016,
    glanceYaw: -Math.sin(u * Math.PI) * 0.18 * lookSign,
    glowIntensity: 0,
    rayPulse: 0,
    shineProgress: -1,
  };
}

/**
 * Computes radial outward displacement for ray-style accent meshes.
 */
export function computeRayPulseOffset(
  unitDir: readonly [number, number, number],
  rayPulse: number,
  maxDisplacement: number = 0.22,
): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(rayPulse) ? rayPulse : 0));
  const dist = clamped * maxDisplacement;
  return [unitDir[0] * dist, unitDir[1] * dist, unitDir[2] * dist];
}

/**
 * Computes staggered spring-wiggle rotations `[rotZ, rotX]` (radians) for the 3 antennae
 * on `Jobby_New_Mascot.glb` (`antennaIndex`: -1 = left, 0 = middle, 1 = right).
 */
export function computeAntennaWiggle(
  elapsedSeconds: number,
  antennaIndex: -1 | 0 | 1,
  pulse: number = 0,
): [number, number] {
  const safeT = Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0;
  const safePulse = Math.max(0, Math.min(1, Number.isFinite(pulse) ? pulse : 0));
  const phase = safeT * 3.1 + antennaIndex * 1.15;
  const swayZ = Math.sin(phase) * (0.075 + safePulse * 0.085);
  // Subtle outward flare on left/right antennae during energetic peaks
  const flareZ = -antennaIndex * safePulse * 0.11;
  const rotZ = Math.max(-0.32, Math.min(0.32, swayZ + flareZ));
  const rotX = Math.max(
    -0.24,
    Math.min(0.24, Math.cos(phase * 0.85) * (0.055 + safePulse * 0.065)),
  );
  return [rotZ, rotX];
}

/**
 * Computes expressive wave / gesture rotations `[rotZ, rotX]` (radians) for the left (-1)
 * and right (+1) flippers on `Jobby_New_Mascot.glb`.
 * Right-hand rule: `rotZ = side * liftRad` lifts either flipper cleanly upward/outward.
 */
export function computeFlipperWave(
  elapsedSeconds: number,
  side: -1 | 1,
  energy: number = 0.35,
  gestureBias: number = 0,
): [number, number] {
  const safeT = Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0;
  const safeEnergy = Math.max(0, Math.min(1, Number.isFinite(energy) ? energy : 0));
  const safeBias = Math.max(-1, Math.min(1, Number.isFinite(gestureBias) ? gestureBias : 0));

  const alignment = Math.max(0, side * safeBias); // 1 when gesturing on this side
  const waveSpeed = 4.2 + alignment * 2.4;
  const wave = (Math.sin(safeT * waveSpeed + (side === -1 ? 0 : 0.7)) + 1) * 0.5;
  const liftRad = Math.max(
    0,
    Math.min(0.42, wave * (0.09 + safeEnergy * 0.16) + alignment * (0.14 + wave * 0.1)),
  );
  return [side * liftRad, -liftRad * 0.34];
}

/**
 * Expressive natural eye-blink curve (quick 160ms blink every 4.2s).
 */
export function computeBlinkScale(elapsedSeconds: number): number {
  const period = 4.2;
  const blinkStart = 3.5;
  const blinkDur = 0.16;
  const safeSec = Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0;
  const t = ((safeSec % period) + period) % period;
  if (t < blinkStart || t > blinkStart + blinkDur) return 1;
  const u = (t - blinkStart) / blinkDur;
  return 1 - Math.sin(u * Math.PI) * 0.88;
}

export interface ScreenAnchorRect {
  centerX: number;
  bottomY: number;
  heightPx: number;
  facingYaw: number;
  visibility: number;
}

export interface WorldPose {
  x: number;
  y: number;
  scale: number;
  facingYaw: number;
  visibility: number;
  /** True while actively leaping between two anchors so Jobby leans & arcs mid-flight. */
  traveling?: boolean;
}

/**
 * Projects a screen-space anchor rectangle onto the z = 0 world plane of a
 * perspective camera positioned at (0, 0, cameraZ) with vertical `fovDeg`.
 */
export function projectAnchorToWorld(
  anchor: ScreenAnchorRect,
  viewportWidth: number,
  viewportHeight: number,
  cameraZ: number = 6,
  fovDeg: number = 34,
  modelBaseHeight: number = 2.0,
): WorldPose {
  if (viewportWidth <= 0 || viewportHeight <= 0 || modelBaseHeight <= 0) {
    return { x: 0, y: -1, scale: 1, facingYaw: 0, visibility: 0 };
  }

  const vFovRad = (fovDeg * Math.PI) / 180;
  const visibleHeight = 2 * Math.tan(vFovRad / 2) * cameraZ;
  const visibleWidth = visibleHeight * (viewportWidth / viewportHeight);

  const ndcX = (anchor.centerX / viewportWidth) * 2 - 1;
  const ndcBottomY = 1 - (anchor.bottomY / viewportHeight) * 2;

  const worldX = ndcX * (visibleWidth / 2);
  const worldY = ndcBottomY * (visibleHeight / 2);
  const targetWorldHeight = (anchor.heightPx / viewportHeight) * visibleHeight;
  const scale = Math.max(0.05, targetWorldHeight / modelBaseHeight);

  return {
    x: worldX,
    y: worldY,
    scale,
    facingYaw: anchor.facingYaw,
    visibility: Math.max(0, Math.min(1, anchor.visibility)),
  };
}

/**
 * Smoothly interpolates between two world poses with a buoyant leap arc
 * so Jobby visibly jumps between sections rather than sliding flatly.
 */
export function interpolateWorldPose(from: WorldPose, to: WorldPose, progress: number): WorldPose {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const t = easeInOutCubic(clamped);
  const arcLift = Math.sin(t * Math.PI) * 0.28;
  return {
    x: lerp(from.x, to.x, t),
    y: lerp(from.y, to.y, t) + arcLift,
    scale: lerp(from.scale, to.scale, t),
    facingYaw: lerp(from.facingYaw, to.facingYaw, t),
    visibility: lerp(from.visibility, to.visibility, t),
    traveling: clamped > 0.04 && clamped < 0.96,
  };
}

/**
 * Framerate-independent exponential smoothing factor in [0, 1].
 * Keeps 3D Jobby glides silky and identical across 30Hz, 60Hz, and 120Hz displays.
 */
export function computeExpDamp(speed: number, dtSec: number): number {
  if (!Number.isFinite(speed) || !Number.isFinite(dtSec) || speed <= 0 || dtSec <= 0) {
    return 0;
  }
  return Math.max(0, Math.min(1, 1 - Math.exp(-speed * dtSec)));
}

/**
 * Smooth hyperbolic rubber-band resistance for boundary drags (Sheet 1 scrolling up / Sheet 6 down).
 * Strictly bounded below `maxOffsetPx`, sign-preserving, and zero at rest.
 */
export function computeRubberBandOffset(rawDeltaPx: number, maxOffsetPx: number = 18): number {
  if (!Number.isFinite(rawDeltaPx) || !Number.isFinite(maxOffsetPx) || maxOffsetPx <= 0) {
    return 0;
  }
  const abs = Math.abs(rawDeltaPx);
  if (abs < 0.001) return 0;
  const sign = rawDeltaPx < 0 ? -1 : 1;
  return sign * maxOffsetPx * (1 - 1 / (1 + abs / (maxOffsetPx * 2.5)));
}

export interface WheelGestureState {
  accum: number;
  lastEventMs: number;
  lastTurnMs: number;
  lastTurnDir: -1 | 0 | 1;
  lastAbsDelta: number;
  inInertiaTail: boolean;
}

export function createWheelGestureState(): WheelGestureState {
  return {
    accum: 0,
    lastEventMs: -1e9,
    lastTurnMs: -1e9,
    lastTurnDir: 0,
    lastAbsDelta: 0,
    inInertiaTail: false,
  };
}

/**
 * Inertia-aware trackpad & mouse wheel classifier:
 * - Turns exactly 1 sheet per deliberate flick without double-firing on momentum decay.
 * - Unlocks immediately when the visitor reverses scroll direction or starts a fresh gesture.
 */
export function classifyWheelGesture(
  state: WheelGestureState,
  delta: number,
  nowMs: number,
  threshold: number = 34,
  minTurnGapMs: number = 380,
): { turn: -1 | 0 | 1; nextState: WheelGestureState } {
  if (!Number.isFinite(delta) || !Number.isFinite(nowMs) || Math.abs(delta) < 1.5) {
    return { turn: 0, nextState: state };
  }

  const gapSinceLast = nowMs - state.lastEventMs;
  const dir: -1 | 1 = delta > 0 ? 1 : -1;
  const absDelta = Math.abs(delta);

  let accum = state.accum;
  let inInertiaTail = state.inInertiaTail;

  // Clean pause between wheel gestures resets accumulation and clears inertia tail
  if (gapSinceLast > 150) {
    accum = 0;
    inInertiaTail = false;
  }

  // Reversing scroll direction immediately breaks out of prior inertia tail
  if (state.lastTurnDir !== 0 && dir !== state.lastTurnDir) {
    if (inInertiaTail) {
      inInertiaTail = false;
      accum = 0;
    } else if (Math.sign(accum) !== 0 && Math.sign(accum) !== dir) {
      accum = 0;
    }
  }

  const sinceTurn = nowMs - state.lastTurnMs;

  if (inInertiaTail) {
    // Stay absorbed while trackpad inertia decays; break free on a deliberate fresh flick spike
    const freshAcceleration =
      sinceTurn >= 280 && absDelta >= 28 && absDelta > state.lastAbsDelta * 1.65;
    const inertiaExpired = sinceTurn >= 780 && absDelta >= 16;
    if (!freshAcceleration && !inertiaExpired) {
      return {
        turn: 0,
        nextState: {
          ...state,
          accum: 0,
          lastEventMs: nowMs,
          lastAbsDelta: absDelta,
          inInertiaTail: true,
        },
      };
    }
    inInertiaTail = false;
    accum = 0;
  }

  accum += delta;

  if (Math.abs(accum) >= threshold && sinceTurn >= minTurnGapMs) {
    const turn: -1 | 1 = accum > 0 ? 1 : -1;
    return {
      turn,
      nextState: {
        accum: 0,
        lastEventMs: nowMs,
        lastTurnMs: nowMs,
        lastTurnDir: turn,
        lastAbsDelta: absDelta,
        inInertiaTail: true,
      },
    };
  }

  return {
    turn: 0,
    nextState: {
      ...state,
      accum,
      lastEventMs: nowMs,
      lastAbsDelta: absDelta,
      inInertiaTail: false,
    },
  };
}
