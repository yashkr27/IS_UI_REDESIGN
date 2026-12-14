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
  settleEpsilon: 0.04,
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
  if (influenceRadius <= 0) {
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

/** Total duration of Jobby's 4-part living loop (seconds). */
export const JOBBY_CYCLE_DURATION = 3.6;

export type JobbyPhase = "rest" | "rise" | "shine" | "settle";

export interface JobbyCycleSample {
  phase: JobbyPhase;
  /** Vertical offset in 3D world units (0 = baseline, ~0.27 = apex). */
  y: number;
  /** Horizontal scale factor (includes gentle landing squash). */
  scaleX: number;
  /** Vertical scale factor (includes gentle launch stretch + landing squash). */
  scaleY: number;
  /** Subtle Z-axis tilt in radians (bounded within ±2 degrees). */
  rotZ: number;
  /** Normalized bulb glow intensity in [0.15, 1.0]. */
  glowIntensity: number;
  /** Subtle light-ray halo scale factor in [1.0, 1.08]. */
  rayScale: number;
  /** Shine sweep progress across the glass in [0, 1], or -1 when inactive. */
  shineProgress: number;
}

function easeOutCubic(u: number): number {
  const inv = 1 - u;
  return 1 - inv * inv * inv;
}

function easeInOutCubic(u: number): number {
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

/**
 * Pure 4-phase animation sampler for Jobby:
 *   Phase A (0.00s - 1.20s): Rest — gentle bob, subtle head sway, 18% warm glow
 *   Phase B (1.20s - 1.65s): Rise / Jump — smooth lift, slight scale-up, glow ramps
 *   Phase C (1.65s - 2.20s): Shine Peak — radial bloom, shine sweep, ray pulse
 *   Phase D (2.20s - 3.60s): Settle + Quiet Pause — soft landing squash, calm reset
 */
export function sampleJobbyCycle(elapsedSeconds: number): JobbyCycleSample {
  const t = ((elapsedSeconds % JOBBY_CYCLE_DURATION) + JOBBY_CYCLE_DURATION) % JOBBY_CYCLE_DURATION;

  // Phase A: Rest (0.00 -> 1.20s)
  if (t < 1.2) {
    const u = t / 1.2;
    const wave = Math.sin(u * Math.PI * 2);
    const breath = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
    return {
      phase: "rest",
      y: wave * 0.032,
      scaleX: 1 + breath * 0.012,
      scaleY: 1 + breath * 0.012,
      rotZ: wave * 0.016,
      glowIntensity: 0.18 + breath * 0.04,
      rayScale: 1,
      shineProgress: -1,
    };
  }

  // Phase B: Rise / Jump (1.20 -> 1.65s)
  if (t < 1.65) {
    const u = (t - 1.2) / 0.45;
    const e = easeOutCubic(u);
    return {
      phase: "rise",
      y: e * 0.24,
      scaleX: 1 + e * 0.03,
      scaleY: 1 + e * 0.038,
      rotZ: e * 0.028,
      glowIntensity: 0.18 + e * 0.67,
      rayScale: 1 + e * 0.04,
      shineProgress: -1,
    };
  }

  // Phase C: Shine Peak (1.65 -> 2.20s)
  if (t < 2.2) {
    const u = (t - 1.65) / 0.55;
    const bell = Math.sin(u * Math.PI);
    return {
      phase: "shine",
      y: 0.24 + bell * 0.032,
      scaleX: 1.03 + bell * 0.008,
      scaleY: 1.038 + bell * 0.008,
      rotZ: 0.028 * Math.cos(u * Math.PI),
      glowIntensity: 0.85 + bell * 0.15,
      rayScale: 1.04 + bell * 0.04,
      shineProgress: u,
    };
  }

  // Phase D1: Drop & gentle squash landing (2.20 -> 2.68s)
  if (t < 2.68) {
    const u = (t - 2.2) / 0.48;
    const fall = easeInOutCubic(u);
    const squashWindow = Math.max(0, (u - 0.48) / 0.52);
    const squash = Math.sin(squashWindow * Math.PI);
    return {
      phase: "settle",
      y: 0.24 * (1 - fall) - squash * 0.02,
      scaleX: 1.03 * (1 - u) + u + squash * 0.036,
      scaleY: 1.038 * (1 - u) + u - squash * 0.038,
      rotZ: -0.028 * (1 - u),
      glowIntensity: 0.85 * (1 - u) + 0.18 * u,
      rayScale: 1.04 * (1 - u) + u,
      shineProgress: -1,
    };
  }

  // Phase D2: Quiet pause (2.68 -> 3.60s)
  const u = (t - 2.68) / (JOBBY_CYCLE_DURATION - 2.68);
  const settleBreath = Math.sin(u * Math.PI);
  return {
    phase: "settle",
    y: -settleBreath * 0.012,
    scaleX: 1,
    scaleY: 1,
    rotZ: 0,
    glowIntensity: 0.18,
    rayScale: 1,
    shineProgress: -1,
  };
}
