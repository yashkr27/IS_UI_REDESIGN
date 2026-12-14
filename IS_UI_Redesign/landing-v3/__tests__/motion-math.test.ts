import { describe, expect, it } from "vitest";
import {
  computeDotForce,
  DOT_FIELD_CONFIG,
  JOBBY_CYCLE_DURATION,
  sampleJobbyCycle,
} from "@/lib/motion-math";

describe("computeDotForce", () => {
  it("keeps distant dots completely static", () => {
    const res = computeDotForce(150, 0);
    expect(res.force).toBe(0);
    expect(res.targetX).toBe(0);
    expect(res.targetY).toBe(0);
    expect(res.scale).toBe(1);
    expect(res.opacity).toBe(DOT_FIELD_CONFIG.baseOpacity);
  });

  it("pushes nearby dots gently away from cursor within maxShift and max scale", () => {
    const res = computeDotForce(40, 30); // dist = 50 (< 120)
    expect(res.force).toBeGreaterThan(0);
    expect(res.targetX).toBeGreaterThan(0);
    expect(res.targetY).toBeGreaterThan(0);
    expect(Math.hypot(res.targetX, res.targetY)).toBeLessThanOrEqual(DOT_FIELD_CONFIG.maxShift);
    expect(res.scale).toBeGreaterThan(1);
    expect(res.scale).toBeLessThanOrEqual(1 + DOT_FIELD_CONFIG.maxScaleBoost);
    expect(res.opacity).toBeGreaterThan(DOT_FIELD_CONFIG.baseOpacity);
  });

  it("handles exact cursor overlap without NaN", () => {
    const res = computeDotForce(0, 0);
    expect(Number.isNaN(res.targetX)).toBe(false);
    expect(Number.isNaN(res.targetY)).toBe(false);
    expect(res.scale).toBeCloseTo(1.2, 5);
  });
});

describe("sampleJobbyCycle", () => {
  it("progresses through all 4 phases (rest -> rise -> shine -> settle) smoothly", () => {
    const rest = sampleJobbyCycle(0.4);
    const rise = sampleJobbyCycle(1.45);
    const shine = sampleJobbyCycle(1.925);
    const landingSquash = sampleJobbyCycle(2.55);
    const quiet = sampleJobbyCycle(3.2);

    expect(rest.phase).toBe("rest");
    expect(Math.abs(rest.y)).toBeLessThan(0.05);
    expect(rest.glowIntensity).toBeLessThan(0.25);

    expect(rise.phase).toBe("rise");
    expect(rise.y).toBeGreaterThan(0.1);
    expect(rise.glowIntensity).toBeGreaterThan(rest.glowIntensity);

    expect(shine.phase).toBe("shine");
    expect(shine.y).toBeGreaterThan(0.24);
    expect(shine.glowIntensity).toBeCloseTo(1.0, 2);
    expect(shine.rayScale).toBeCloseTo(1.08, 2);
    expect(shine.shineProgress).toBeGreaterThan(0.4);
    expect(shine.shineProgress).toBeLessThan(0.6);

    expect(landingSquash.phase).toBe("settle");
    expect(landingSquash.scaleX).toBeGreaterThan(landingSquash.scaleY);

    expect(quiet.phase).toBe("settle");
    expect(quiet.glowIntensity).toBeCloseTo(0.18, 2);
    expect(quiet.rayScale).toBe(1);
  });

  it("wraps cyclically over JOBBY_CYCLE_DURATION", () => {
    const a = sampleJobbyCycle(1.8);
    const b = sampleJobbyCycle(1.8 + JOBBY_CYCLE_DURATION * 3);
    expect(b.y).toBeCloseTo(a.y, 5);
    expect(b.glowIntensity).toBeCloseTo(a.glowIntensity, 5);
  });
});
