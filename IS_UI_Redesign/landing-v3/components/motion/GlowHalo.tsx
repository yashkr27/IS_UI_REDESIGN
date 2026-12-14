"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { sampleJobbyCycle } from "@/lib/motion-math";

interface GlowHaloProps {
  /** Shared start timestamp (ms) so halo, rays, and shine sweep stay synced with Jobby. */
  syncEpochMs: number;
  className?: string;
}

/**
 * Atmospheric light layers around Jobby:
 * 1. Soft warm radial bloom behind the bulb (subtle amber-ivory, never neon).
 * 2. Minimalist light rays that gently pulse outward during Phase C (Shine Peak).
 * 3. Narrow diagonal shine sweep overlay across the glass silhouette.
 */
export function GlowHalo({ syncEpochMs, className = "" }: GlowHaloProps) {
  const reduceMotion = useReducedMotion();
  const bloomRef = useRef<HTMLDivElement>(null);
  const raysRef = useRef<SVGSVGElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduceMotion) return;

    let frameId = 0;
    let active = true;

    const tick = () => {
      if (!active) return;
      const elapsedSec = (performance.now() - syncEpochMs) / 1000;
      const sample = sampleJobbyCycle(elapsedSec);

      if (bloomRef.current) {
        const opacity = 0.24 + sample.glowIntensity * 0.56;
        const scale = 0.94 + sample.glowIntensity * 0.16;
        const liftPx = -sample.y * 58;
        bloomRef.current.style.opacity = opacity.toFixed(3);
        bloomRef.current.style.transform = `translate3d(0, ${liftPx.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      }

      if (raysRef.current) {
        const rayOpacity = Math.max(0, (sample.glowIntensity - 0.35) * 0.72);
        const liftPx = -sample.y * 58;
        raysRef.current.style.opacity = rayOpacity.toFixed(3);
        raysRef.current.style.transform = `translate3d(0, ${liftPx.toFixed(1)}px, 0) scale(${sample.rayScale.toFixed(3)})`;
      }

      if (sweepRef.current) {
        if (sample.shineProgress >= 0 && sample.shineProgress <= 1) {
          const xPct = -130 + sample.shineProgress * 260;
          const sweepOpacity = Math.sin(sample.shineProgress * Math.PI) * 0.65;
          sweepRef.current.style.opacity = sweepOpacity.toFixed(3);
          sweepRef.current.style.transform = `translate3d(${xPct.toFixed(1)}%, 0, 0) rotate(24deg)`;
        } else {
          sweepRef.current.style.opacity = "0";
        }
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      active = false;
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [reduceMotion, syncEpochMs]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 flex items-center justify-center ${className}`}
    >
      {/* Warm ivory radial light bloom */}
      <div
        ref={bloomRef}
        className="h-[320px] w-[320px] rounded-full sm:h-[380px] sm:w-[380px]"
        style={{
          opacity: 0.34,
          background:
            "radial-gradient(circle, rgba(255, 224, 145, 0.42) 0%, rgba(255, 236, 185, 0.2) 38%, rgba(250, 250, 250, 0) 72%)",
          filter: "blur(18px)",
          willChange: "transform, opacity",
        }}
      />

      {/* Minimalist light rays pulsing softly during shine peak */}
      <svg
        ref={raysRef}
        viewBox="0 0 320 320"
        className="absolute h-[300px] w-[300px] sm:h-[350px] sm:w-[350px]"
        style={{
          opacity: 0,
          willChange: "transform, opacity",
        }}
      >
        <g stroke="rgba(180, 142, 62, 0.35)" strokeWidth="1.5" strokeLinecap="round">
          <line x1="160" y1="22" x2="160" y2="42" />
          <line x1="256" y1="62" x2="242" y2="76" />
          <line x1="296" y1="154" x2="276" y2="154" />
          <line x1="64" y1="62" x2="78" y2="76" />
          <line x1="24" y1="154" x2="44" y2="154" />
          <line x1="212" y1="34" x2="205" y2="51" />
          <line x1="108" y1="34" x2="115" y2="51" />
        </g>
      </svg>

      {/* Subtle diagonal glass shine sweep */}
      <div className="absolute h-[210px] w-[170px] -translate-y-7 overflow-hidden rounded-full sm:h-[240px] sm:w-[195px]">
        <div
          ref={sweepRef}
          className="h-full w-16"
          style={{
            opacity: 0,
            background:
              "linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.75) 50%, transparent 100%)",
            filter: "blur(6px)",
            willChange: "transform, opacity",
          }}
        />
      </div>
    </div>
  );
}
