export const DOT_FIELD_CONFIG = {
  spacing: 24,
  baseRadius: 1.25,
  influenceRadius: 120,
  maxShift: 8,
  baseOpacity: 0.14,
  hoverOpacityBoost: 0.28,
  maxScaleBoost: 0.2,
  pointerLerp: 0.18,
  dotLerp: 0.14,
  settleEpsilon: 0.035,
} as const;

export interface DotForceResult {
  targetX: number;
  targetY: number;
  scale: number;
  opacity: number;
  force: number;
}

/**
 * Computes soft magnetic repulsion for a single dot relative to the pointer.
 * Dots within `influenceRadius` gently translate away, scale up to 1.2x, and
 * slightly darken. Dots outside remain at resting state.
 */
export function computeDotForce(
  dx: number,
  dy: number,
  influenceRadius: number = DOT_FIELD_CONFIG.influenceRadius,
  maxShift: number = DOT_FIELD_CONFIG.maxShift,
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
  const force = linear * linear * (3 - 2 * linear); // smoothstep

  const nx = dist > 0.001 ? dx / dist : 0;
  const ny = dist > 0.001 ? dy / dist : 0;

  return {
    targetX: nx * force * maxShift,
    targetY: ny * force * maxShift,
    scale: 1 + force * DOT_FIELD_CONFIG.maxScaleBoost,
    opacity: DOT_FIELD_CONFIG.baseOpacity + force * DOT_FIELD_CONFIG.hoverOpacityBoost,
    force,
  };
}

/** Total duration of Jobby's continuous living loop (seconds). */
export const JOBBY_CYCLE_DURATION = 4.0;

export type JobbyPhase = "rest" | "anticipation" | "rise" | "shine" | "descent" | "settle";

export interface JobbyCycleSample {
  phase: JobbyPhase;
  /** Vertical offset in normalized world units (0 = ground baseline, ~0.39 = apex). */
  y: number;
  /** Horizontal scale factor (anticipation + landing squash). */
  scaleX: number;
  /** Vertical scale factor (launch stretch + landing squash). */
  scaleY: number;
  /** Subtle Z-axis tilt in radians (bounded within ±2 degrees). */
  rotZ: number;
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

const ANTICIPATION_Y = -0.048;
const ANTICIPATION_SX = 1.048;
const ANTICIPATION_SY = 0.942;
const ANTICIPATION_ROTZ = -0.015;

const APEX_BASE_Y = 0.36;
const APEX_SX = 1.028;
const APEX_SY = 1.036;
const APEX_ROTZ = 0.026;

/**
 * Pure, boundary-continuous 6-segment animation sampler for the real Jobby.glb rig:
 *   0.00s - 1.20s: Calm Rest — subtle breathing bob & sway, glow off
 *   1.20s - 1.35s: Anticipation — crisp downward crouch & squash before takeoff
 *   1.35s - 1.70s: Rise — perceptible upward hop (~32-42px on desktop), stretch, glow ramps
 *   1.70s - 2.15s: Shine Peak — neutral porcelain illumination peak + 5 real idea rays pulse outward
 *   2.15s - 2.50s: Descent — smooth return to ground baseline, glow tapers cleanly
 *   2.50s - 2.75s: Landing Squash & Recover — damped cushion on landing
 *   2.75s - 4.00s: Quiet Pause — calm baseline breath before next loop
 */
export function sampleJobbyCycle(elapsedSeconds: number): JobbyCycleSample {
  const safeSec = Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0;
  const t = ((safeSec % JOBBY_CYCLE_DURATION) + JOBBY_CYCLE_DURATION) % JOBBY_CYCLE_DURATION;

  // 1. Calm Rest (0.00 -> 1.20s)
  if (t < 1.2) {
    const u = t / 1.2;
    const wave = Math.sin(u * Math.PI * 2);
    const breath = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
    return {
      phase: "rest",
      y: wave * 0.022,
      scaleX: 1 + breath * 0.01,
      scaleY: 1 + breath * 0.01,
      rotZ: wave * 0.014,
      glowIntensity: 0,
      rayPulse: 0,
      shineProgress: -1,
    };
  }

  // 2. Anticipation crouch (1.20 -> 1.35s)
  if (t < 1.35) {
    const u = (t - 1.2) / 0.15;
    const e = easeInOutSine(u);
    return {
      phase: "anticipation",
      y: lerp(0, ANTICIPATION_Y, e),
      scaleX: lerp(1, ANTICIPATION_SX, e),
      scaleY: lerp(1, ANTICIPATION_SY, e),
      rotZ: lerp(0, ANTICIPATION_ROTZ, e),
      glowIntensity: lerp(0, 0.06, e),
      rayPulse: 0,
      shineProgress: -1,
    };
  }

  // 3. Rise / Jump (1.35 -> 1.70s)
  if (t < 1.7) {
    const u = (t - 1.35) / 0.35;
    const e = easeOutCubic(u);
    return {
      phase: "rise",
      y: lerp(ANTICIPATION_Y, APEX_BASE_Y, e),
      scaleX: lerp(ANTICIPATION_SX, APEX_SX, e),
      scaleY: lerp(ANTICIPATION_SY, APEX_SY, e),
      rotZ: lerp(ANTICIPATION_ROTZ, APEX_ROTZ, e),
      glowIntensity: lerp(0.06, 0.82, e),
      rayPulse: lerp(0, 0.45, e),
      shineProgress: -1,
    };
  }

  // 4. Shine Peak (1.70 -> 2.15s)
  if (t < 2.15) {
    const u = (t - 1.7) / 0.45;
    const bell = Math.sin(u * Math.PI);
    return {
      phase: "shine",
      y: APEX_BASE_Y + bell * 0.032,
      scaleX: APEX_SX + bell * 0.01,
      scaleY: APEX_SY + bell * 0.01,
      rotZ: APEX_ROTZ * Math.cos(u * Math.PI),
      glowIntensity: 0.82 + bell * 0.18,
      rayPulse: 0.45 + bell * 0.55,
      shineProgress: u,
    };
  }

  // 5. Descent (2.15 -> 2.50s)
  if (t < 2.5) {
    const u = (t - 2.15) / 0.35;
    const e = easeInOutCubic(u);
    return {
      phase: "descent",
      y: lerp(APEX_BASE_Y, 0, e),
      scaleX: lerp(APEX_SX, 1, e),
      scaleY: lerp(APEX_SY, 1, e),
      rotZ: lerp(-APEX_ROTZ, 0, e),
      glowIntensity: lerp(0.82, 0.08, e),
      rayPulse: lerp(0.45, 0, e),
      shineProgress: -1,
    };
  }

  // 6a. Landing Squash & Recover (2.50 -> 2.75s)
  if (t < 2.75) {
    const u = (t - 2.5) / 0.25;
    const squash = Math.sin(u * Math.PI);
    return {
      phase: "settle",
      y: -squash * 0.028,
      scaleX: 1 + squash * 0.052,
      scaleY: 1 - squash * 0.055,
      rotZ: 0,
      glowIntensity: lerp(0.08, 0, u),
      rayPulse: 0,
      shineProgress: -1,
    };
  }

  // 6b. Quiet Pause (2.75 -> 4.00s)
  const u = (t - 2.75) / (JOBBY_CYCLE_DURATION - 2.75);
  return {
    phase: "settle",
    y: -Math.sin(u * Math.PI) * 0.01,
    scaleX: 1,
    scaleY: 1,
    rotZ: 0,
    glowIntensity: 0,
    rayPulse: 0,
    shineProgress: -1,
  };
}

/**
 * Computes radial outward displacement for one of Jobby's 5 real idea ray meshes.
 */
export function computeRayPulseOffset(
  unitDir: readonly [number, number, number],
  rayPulse: number,
  maxDisplacement: number = 0.15,
): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(rayPulse) ? rayPulse : 0));
  const dist = clamped * maxDisplacement;
  return [unitDir[0] * dist, unitDir[1] * dist, unitDir[2] * dist];
}

/**
 * Subtle natural eye-blink curve (quick 160ms blink every 5.4s, never rapid flashing).
 */
export function computeBlinkScale(elapsedSeconds: number): number {
  const period = 5.4;
  const blinkStart = 4.55;
  const blinkDur = 0.16;
  const safeSec = Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0;
  const t = ((safeSec % period) + period) % period;
  if (t < blinkStart || t > blinkStart + blinkDur) return 1;
  const u = (t - blinkStart) / blinkDur;
  return 1 - Math.sin(u * Math.PI) * 0.86;
}

export interface ScreenAnchorRect {
  /** Center X in viewport pixels. */
  centerX: number;
  /** Bottom Y in viewport pixels (where Jobby's base rests). */
  bottomY: number;
  /** Target rendered height of Jobby in viewport pixels. */
  heightPx: number;
  /** Desired base yaw facing angle in radians. */
  facingYaw: number;
  /** Visibility weight in [0, 1]. */
  visibility: number;
}

export interface WorldPose {
  x: number;
  y: number;
  scale: number;
  facingYaw: number;
  visibility: number;
}

/**
 * Projects a screen-space anchor rectangle onto the z = 0 world plane of a
 * perspective camera positioned at (0, 0, cameraZ) with vertical `fovDeg`.
 * Assumes the normalized Jobby rig is `modelBaseHeight` world units tall with
 * a bottom-centered pivot at local y = 0.
 */
export function projectAnchorToWorld(
  anchor: ScreenAnchorRect,
  viewportWidth: number,
  viewportHeight: number,
  cameraZ: number = 6,
  fovDeg: number = 35,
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
 * Smoothly interpolates between two world poses with a subtle horizontal travel arc
 * so Jobby curves gracefully between sections rather than sliding linearly.
 */
export function interpolateWorldPose(from: WorldPose, to: WorldPose, progress: number): WorldPose {
  const t = easeInOutCubic(Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0)));
  const arcLift = Math.sin(t * Math.PI) * 0.14;
  return {
    x: lerp(from.x, to.x, t),
    y: lerp(from.y, to.y, t) + arcLift,
    scale: lerp(from.scale, to.scale, t),
    facingYaw: lerp(from.facingYaw, to.facingYaw, t),
    visibility: lerp(from.visibility, to.visibility, t),
  };
}
