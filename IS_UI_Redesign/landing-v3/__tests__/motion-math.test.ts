import { describe, expect, it } from "vitest";
import {
  classifyWheelGesture,
  computeAmbientLatticeWave,
  computeAntennaWiggle,
  computeBlinkScale,
  computeBookTransitionDecision,
  computeDotForce,
  computeExpDamp,
  computeFlipperWave,
  computePageTurnBreeze,
  computeRayPulseOffset,
  computeRippleBoost,
  computeRubberBandOffset,
  createWheelGestureState,
  DOT_FIELD_CONFIG,
  interpolateWorldPose,
  JOBBY_CYCLE_DURATION,
  projectAnchorToWorld,
  sampleJobbyCycle,
} from "@/lib/motion-math";

describe("computeDotForce (gravity-well lattice)", () => {
  it("keeps distant dots completely static", () => {
    const res = computeDotForce(250, 0);
    expect(res.force).toBe(0);
    expect(res.targetX).toBe(0);
    expect(res.targetY).toBe(0);
    expect(res.scale).toBe(1);
    expect(res.opacity).toBe(DOT_FIELD_CONFIG.baseOpacity);
  });

  it("pulls nearby dots smoothly toward the cursor gravity center and swells radius/opacity", () => {
    const res = computeDotForce(60, 45); // dist = 75 (< 185)
    expect(res.force).toBeGreaterThan(0);
    // Gravity pull pulls node toward cursor (opposite of dx, dy)
    expect(res.targetX).toBeLessThan(0);
    expect(res.targetY).toBeLessThan(0);
    expect(Math.hypot(res.targetX, res.targetY)).toBeLessThanOrEqual(DOT_FIELD_CONFIG.maxPull);
    expect(res.scale).toBeGreaterThan(1.25);
    expect(res.scale).toBeLessThanOrEqual(1 + DOT_FIELD_CONFIG.maxScaleBoost);
    expect(res.opacity).toBeGreaterThan(DOT_FIELD_CONFIG.baseOpacity);
  });

  it("handles exact cursor overlap, drag boost, ripples, and non-finite inputs safely", () => {
    const overlap = computeDotForce(0, 0);
    expect(Number.isFinite(overlap.targetX)).toBe(true);
    expect(Number.isFinite(overlap.targetY)).toBe(true);
    expect(overlap.scale).toBeCloseTo(1 + DOT_FIELD_CONFIG.maxScaleBoost, 4);

    const dragRes = computeDotForce(
      80,
      0,
      DOT_FIELD_CONFIG.dragInfluenceRadius,
      DOT_FIELD_CONFIG.dragMaxPull,
    );
    const hoverRes = computeDotForce(80, 0);
    expect(Math.abs(dragRes.targetX)).toBeGreaterThan(Math.abs(hoverRes.targetX));

    const ripple = computeRippleBoost(100, 0, 100, 0.8);
    expect(ripple.boost).toBeGreaterThan(0.7);
    expect(ripple.ox).toBeGreaterThan(0);

    const bad = computeDotForce(Number.NaN, Number.POSITIVE_INFINITY);
    expect(bad.force).toBe(0);
    expect(bad.targetX).toBe(0);
    expect(bad.targetY).toBe(0);
  });

  it("produces continuous bounded ambient wave motion across time even without pointer input", () => {
    const a = computeAmbientLatticeWave(160, 220, 0.2);
    const b = computeAmbientLatticeWave(160, 220, 1.4);
    expect(Number.isFinite(a.ox)).toBe(true);
    expect(Number.isFinite(a.oy)).toBe(true);
    expect(Math.abs(a.ox - b.ox) + Math.abs(a.oy - b.oy)).toBeGreaterThan(0.05);
    expect(a.scaleBoost).toBeGreaterThanOrEqual(0);
    expect(a.scaleBoost).toBeLessThanOrEqual(0.65);

    const badWave = computeAmbientLatticeWave(Number.NaN, 100, 1);
    expect(badWave.ox).toBe(0);
    expect(badWave.scaleBoost).toBe(0);
  });
});

describe("sampleJobbyCycle (V5 energetic 3.2s real-time loop)", () => {
  it("progresses through all 6 phases (rest -> anticipation -> rise -> shine -> descent -> settle)", () => {
    const rest = sampleJobbyCycle(0.35);
    const anticipation = sampleJobbyCycle(0.78);
    const rise = sampleJobbyCycle(1.02);
    const shinePeak = sampleJobbyCycle(1.45);
    const descent = sampleJobbyCycle(1.88);
    const landingSquash = sampleJobbyCycle(2.2);
    const tailBob = sampleJobbyCycle(2.8);

    expect(rest.phase).toBe("rest");
    expect(rest.glowIntensity).toBe(0);
    expect(rest.rayPulse).toBe(0);

    expect(anticipation.phase).toBe("anticipation");
    expect(anticipation.y).toBeLessThan(0);
    expect(anticipation.scaleX).toBeGreaterThan(anticipation.scaleY);

    expect(rise.phase).toBe("rise");
    expect(rise.y).toBeGreaterThan(0.18);
    expect(rise.glowIntensity).toBeGreaterThan(anticipation.glowIntensity);

    expect(shinePeak.phase).toBe("shine");
    expect(shinePeak.y).toBeGreaterThan(0.44);
    expect(shinePeak.glowIntensity).toBeCloseTo(1.0, 2);
    expect(shinePeak.rayPulse).toBeCloseTo(1.0, 2);
    expect(shinePeak.shineProgress).toBeGreaterThan(0.45);
    expect(shinePeak.shineProgress).toBeLessThan(0.55);

    expect(descent.phase).toBe("descent");
    expect(descent.y).toBeGreaterThan(0);
    expect(descent.y).toBeLessThan(shinePeak.y);

    expect(landingSquash.phase).toBe("settle");
    expect(landingSquash.scaleX).toBeGreaterThan(landingSquash.scaleY);

    expect(tailBob.phase).toBe("settle");
    expect(tailBob.glowIntensity).toBe(0);
    expect(tailBob.rayPulse).toBe(0);
  });

  it("maintains C0 continuity across every phase boundary and wrap-around", () => {
    const boundaries = [0, 0.7, 0.85, 1.2, 1.7, 2.05, 2.35, JOBBY_CYCLE_DURATION];
    const eps = 1e-4;

    for (const b of boundaries) {
      const before = sampleJobbyCycle(b - eps);
      const after = sampleJobbyCycle(b + eps);
      expect(Math.abs(after.y - before.y), `y continuity at ${b}`).toBeLessThan(0.015);
      expect(Math.abs(after.scaleX - before.scaleX), `scaleX continuity at ${b}`).toBeLessThan(
        0.015,
      );
      expect(Math.abs(after.scaleY - before.scaleY), `scaleY continuity at ${b}`).toBeLessThan(
        0.015,
      );
      expect(Math.abs(after.rotZ - before.rotZ), `rotZ continuity at ${b}`).toBeLessThan(0.015);
      expect(
        Math.abs(after.glowIntensity - before.glowIntensity),
        `glow continuity at ${b}`,
      ).toBeLessThan(0.02);
      expect(Math.abs(after.rayPulse - before.rayPulse), `rayPulse continuity at ${b}`).toBeLessThan(
        0.02,
      );
    }
  });

  it("returns finite values for negative, huge, and non-finite elapsed seconds", () => {
    for (const t of [-12.34, 0, 1e6, Number.NaN, Number.POSITIVE_INFINITY]) {
      const s = sampleJobbyCycle(t);
      expect(Number.isFinite(s.y)).toBe(true);
      expect(Number.isFinite(s.scaleX)).toBe(true);
      expect(Number.isFinite(s.scaleY)).toBe(true);
      expect(Number.isFinite(s.rotZ)).toBe(true);
      expect(Number.isFinite(s.glowIntensity)).toBe(true);
      expect(Number.isFinite(s.rayPulse)).toBe(true);
    }
  });
});

describe("ray pulse, blink, and world anchor projection", () => {
  it("computes bounded radial ray offsets and restores zero at rest", () => {
    expect(computeRayPulseOffset([0, 1, 0], 0)).toEqual([0, 0, 0]);
    const peak = computeRayPulseOffset([0, 1, 0], 1, 0.22);
    expect(peak[1]).toBeCloseTo(0.22, 5);
  });

  it("keeps eye blink scale inside [0.1, 1.0]", () => {
    for (let t = 0; t < 5; t += 0.05) {
      const s = computeBlinkScale(t);
      expect(s).toBeGreaterThanOrEqual(0.1);
      expect(s).toBeLessThanOrEqual(1);
    }
  });

  it("projects screen anchors into finite world coordinates and interpolates smoothly", () => {
    const hero = projectAnchorToWorld(
      { centerX: 1080, bottomY: 560, heightPx: 300, facingYaw: -0.06, visibility: 1 },
      1440,
      900,
    );
    const walkthrough = projectAnchorToWorld(
      { centerX: 240, bottomY: 320, heightPx: 140, facingYaw: -0.16, visibility: 1 },
      1440,
      900,
    );

    expect(hero.x).toBeGreaterThan(0);
    expect(walkthrough.x).toBeLessThan(0);
    expect(hero.scale).toBeGreaterThan(walkthrough.scale);

    const mid = interpolateWorldPose(hero, walkthrough, 0.5);
    expect(mid.x).toBeCloseTo((hero.x + walkthrough.x) / 2, 3);
    expect(mid.traveling).toBe(true);
    expect(mid.scale).toBeGreaterThan(walkthrough.scale);
    expect(mid.scale).toBeLessThan(hero.scale);
  });

  it("computes bounded staggered 3-antenna wiggle and mirrored upward flipper waves", () => {
    const [leftZ, leftX] = computeAntennaWiggle(1.2, -1, 0.8);
    const [midZ, midX] = computeAntennaWiggle(1.2, 0, 0.8);
    const [rightZ, rightX] = computeAntennaWiggle(1.2, 1, 0.8);

    expect(Math.abs(leftZ)).toBeLessThanOrEqual(0.32);
    expect(Math.abs(midZ)).toBeLessThanOrEqual(0.32);
    expect(Math.abs(rightZ)).toBeLessThanOrEqual(0.32);
    expect(Math.abs(leftX)).toBeLessThanOrEqual(0.24);
    expect(Math.abs(midX)).toBeLessThanOrEqual(0.24);
    expect(Math.abs(rightX)).toBeLessThanOrEqual(0.24);
    expect(leftZ).not.toBeCloseTo(rightZ, 2);

    const [flLeftZ, flLeftX] = computeFlipperWave(0.8, -1, 0.6, -1);
    const [flRightZ, flRightX] = computeFlipperWave(0.8, 1, 0.6, 1);
    // Left flipper lifts via negative Z; right flipper lifts via positive Z
    expect(flLeftZ).toBeLessThan(0);
    expect(flRightZ).toBeGreaterThan(0);
    expect(flLeftX).toBeLessThanOrEqual(0);
    expect(flRightX).toBeLessThanOrEqual(0);

    const safeBad = computeAntennaWiggle(Number.NaN, 0, Number.POSITIVE_INFINITY);
    expect(Number.isFinite(safeBad[0])).toBe(true);
    expect(Number.isFinite(safeBad[1])).toBe(true);
  });
});

describe("V11 Book orchestrator first-visit transition & page-turn breeze", () => {
  const ids = ["welcome", "how-it-works", "the-shift", "pricing", "free-trial", "ask-jobby"] as const;

  it("triggers Jobby spotlight ONLY on first forward visit, never on backtrack or revisit", () => {
    const visited = new Set<(typeof ids)[number]>(["welcome"]);

    // 1. Forward into unvisited chapter -> spotlight = true
    const forwardNew = computeBookTransitionDecision(0, 1, ids, visited, false);
    expect(forwardNew.changed).toBe(true);
    expect(forwardNew.direction).toBe(1);
    expect(forwardNew.nextId).toBe("how-it-works");
    expect(forwardNew.shouldSpotlight).toBe(true);

    visited.add("how-it-works");

    // 2. Forward into next unvisited chapter -> spotlight = true
    const toShift = computeBookTransitionDecision(1, 2, ids, visited, false);
    expect(toShift.shouldSpotlight).toBe(true);
    visited.add("the-shift");

    // 3. Scrolling UP (backward) from the-shift to how-it-works -> NEVER spotlight
    const back = computeBookTransitionDecision(2, 1, ids, visited, false);
    expect(back.changed).toBe(true);
    expect(back.direction).toBe(-1);
    expect(back.shouldSpotlight).toBe(false);

    // 4. Scrolling back forward into already-visited the-shift -> NEVER spotlight
    const revisitForward = computeBookTransitionDecision(1, 2, ids, visited, false);
    expect(revisitForward.changed).toBe(true);
    expect(revisitForward.direction).toBe(1);
    expect(revisitForward.shouldSpotlight).toBe(false);

    // 5. Paused motion -> never spotlight even on unvisited forward
    const pausedForward = computeBookTransitionDecision(2, 3, ids, visited, true);
    expect(pausedForward.shouldSpotlight).toBe(false);

    // 6. Clamps out-of-bounds index safely
    const pastEnd = computeBookTransitionDecision(5, 9, ids, visited, false);
    expect(pastEnd.changed).toBe(false);
    expect(pastEnd.nextIndex).toBe(5);
  });

  it("produces a directional bounded horizontal breeze during page turns and returns 0 afterward", () => {
    const fwd = computePageTurnBreeze(720, 1440, 1, 0.4);
    expect(fwd.ox).toBeLessThan(0);
    expect(fwd.opacityBoost).toBeGreaterThan(0);

    const bwd = computePageTurnBreeze(720, 1440, -1, 0.4);
    expect(bwd.ox).toBeGreaterThan(0);

    const done = computePageTurnBreeze(720, 1440, 1, 1.2);
    expect(done.ox).toBe(0);
    expect(done.opacityBoost).toBe(0);
  });
});

describe("V13 kinetic gesture & damping primitives", () => {
  it("turns once per trackpad flick, absorbs inertia decay, and unlocks immediately on reversal", () => {
    let state = createWheelGestureState();

    // 1. Initial forward flick turns +1
    const r1 = classifyWheelGesture(state, 42, 1000);
    expect(r1.turn).toBe(1);
    state = r1.nextState;

    // 2. Trailing decaying momentum events over next 600ms never double-fire
    for (let i = 1; i <= 12; i++) {
      const decayDelta = Math.max(4, 38 - i * 3);
      const decay = classifyWheelGesture(state, decayDelta, 1000 + i * 45);
      expect(decay.turn).toBe(0);
      state = decay.nextState;
    }

    // 3. Reversing scroll direction upward unlocks immediately once minTurnGapMs elapsed
    const rev = classifyWheelGesture(state, -46, 1600);
    expect(rev.turn).toBe(-1);
    state = rev.nextState;

    // 4. Clean pause (>150ms) + fresh upward flick turns -1 again
    const fresh = classifyWheelGesture(state, -48, 2100);
    expect(fresh.turn).toBe(-1);
  });

  it("computes framerate-independent exponential damping in [0, 1]", () => {
    const d1 = computeExpDamp(8, 0.016);
    const d2 = computeExpDamp(8, 0.064);
    expect(d1).toBeGreaterThan(0);
    expect(d1).toBeLessThan(d2);
    expect(d2).toBeLessThanOrEqual(1);

    // 4 steps of 16ms equals 1 step of 64ms under exponential decay
    let xFourSteps = 0;
    for (let i = 0; i < 4; i++) {
      xFourSteps += (1 - xFourSteps) * computeExpDamp(8, 0.016);
    }
    const xOneStep = computeExpDamp(8, 0.064);
    expect(xFourSteps).toBeCloseTo(xOneStep, 5);
  });

  it("computes bounded hyperbolic rubber-band resistance for boundary drags", () => {
    expect(computeRubberBandOffset(0, 18)).toBe(0);
    const small = computeRubberBandOffset(12, 18);
    const huge = computeRubberBandOffset(900, 18);
    expect(small).toBeGreaterThan(0);
    expect(small).toBeLessThan(huge);
    expect(huge).toBeLessThan(18);
    expect(computeRubberBandOffset(-100, 18)).toBeCloseTo(-computeRubberBandOffset(100, 18), 6);
  });
});
