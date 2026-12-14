"use client";

import { useEffect, useRef } from "react";
import { sampleJobbyCycle } from "@/lib/motion-math";

interface GlowHaloProps {
  syncEpochMs: number;
  paused?: boolean;
  className?: string;
}

/**
 * Neutral monochrome studio halo anchored behind Jobby.
 * - Clean neutral porcelain aura behind the real 3D Jobby_New_Mascot.glb (zero extra SVG clutter).
 * - No amber glow — strictly neutral white radial lift + subtle soft contrast ring on the
 *   off-white canvas, stopping its rAF loop immediately when paused or offscreen.
 */
export function GlowHalo({ syncEpochMs, paused = false, className = "" }: GlowHaloProps) {
  const ringRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (paused) {
      if (ringRef.current) {
        ringRef.current.style.opacity = "0.28";
        ringRef.current.style.transform = "scale(1)";
      }
      if (coreRef.current) {
        coreRef.current.style.opacity = "0.55";
        coreRef.current.style.transform = "scale(1)";
      }
      return;
    }

    let frameId = 0;
    let active = true;

    const tick = () => {
      if (!active) return;
      if (document.hidden) {
        frameId = requestAnimationFrame(tick);
        return;
      }

      const elapsedSec = (performance.now() - syncEpochMs) / 1000;
      const sample = sampleJobbyCycle(elapsedSec);
      const glow = sample.glowIntensity;

      if (coreRef.current) {
        coreRef.current.style.opacity = (0.5 + glow * 0.42).toFixed(3);
        coreRef.current.style.transform = `scale(${(0.96 + glow * 0.12).toFixed(3)})`;
      }

      if (ringRef.current) {
        ringRef.current.style.opacity = (0.2 + glow * 0.45).toFixed(3);
        ringRef.current.style.transform = `scale(${(0.96 + sample.rayPulse * 0.12).toFixed(3)})`;
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      active = false;
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [paused, syncEpochMs]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 flex items-center justify-center ${className}`}
    >
      {/* Pure white studio luminance lift behind porcelain bulb */}
      <div
        ref={coreRef}
        className="h-[260px] w-[260px] rounded-full sm:h-[310px] sm:w-[310px]"
        style={{
          opacity: 0.55,
          background:
            "radial-gradient(circle, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.55) 45%, rgba(250, 250, 250, 0) 74%)",
          filter: "blur(14px)",
          willChange: "transform, opacity",
        }}
      />

      {/* Subtle neutral monochrome contrast ring pulsing gently during shine peak */}
      <div
        ref={ringRef}
        className="absolute h-[230px] w-[230px] rounded-full border border-surge-fg/10 sm:h-[275px] sm:w-[275px]"
        style={{
          opacity: 0.28,
          boxShadow: "0 0 42px rgba(10, 10, 10, 0.045)",
          willChange: "transform, opacity",
        }}
      />
    </div>
  );
}
