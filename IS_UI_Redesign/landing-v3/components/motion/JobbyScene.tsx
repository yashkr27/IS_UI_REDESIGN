"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { GlowHalo } from "./GlowHalo";

const JobbyCanvas = dynamic(() => import("./JobbyCanvas"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center"
    >
      <div className="h-28 w-24 rounded-full bg-gradient-to-b from-amber-100/50 to-surge-containerLow/40 blur-md" />
    </div>
  ),
});

interface JobbySceneProps {
  className?: string;
}

/**
 * Open-space 3D Jobby stage:
 * - No solid black box behind Jobby — lives directly over the dotted off-white canvas.
 * - Shares one monotonic sync epoch between `GlowHalo` (radial bloom, rays, shine sweep)
 *   and `JobbyCanvas` (3D jump, squash/stretch, emissive glow) so they breathe as one.
 */
export function JobbyScene({ className = "" }: JobbySceneProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const [isMobile, setIsMobile] = useState(false);
  const [syncEpochMs] = useState<number>(() =>
    typeof performance !== "undefined" ? performance.now() : 0,
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, hovered: false });

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduceMotion || isMobile || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    pointerRef.current.hovered = true;
  }

  function handlePointerLeave() {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
    pointerRef.current.hovered = false;
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative flex h-[320px] w-full items-center justify-center sm:h-[380px] lg:h-[440px] ${className}`}
    >
      <GlowHalo syncEpochMs={syncEpochMs} />
      <div className="relative z-10 h-full w-full">
        <JobbyCanvas
          syncEpochMs={syncEpochMs}
          reduceMotion={reduceMotion}
          isMobile={isMobile}
          pointerRef={pointerRef}
        />
      </div>
    </div>
  );
}
