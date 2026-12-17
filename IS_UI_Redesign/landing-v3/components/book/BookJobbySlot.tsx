"use client";

import { useEffect, useRef } from "react";
import type { JobbySectionRole } from "@/components/motion/JobbyModel";
import { JobbyPosterFallback } from "@/components/motion/JobbyScene";
import { useLandingMotion } from "@/components/motion/LandingMotionProvider";
import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";

/**
 * Registers a live 3D Jobby dock anchor inside a paper sheet (Desktop + Mobile unified).
 * Shows the authentic `/models/jobby-poster.png` automatically while loading or if WebGL fails.
 */
export function BookJobbySlot({
  role,
  className = "",
  ariaLabel = "Jobby orchestrating this sheet",
}: {
  role: JobbySectionRole;
  className?: string;
  ariaLabel?: string;
}) {
  const { registerAnchor, webglFailed, jobbyLoaded } = useLandingMotion();
  const book = useBookOrchestrator();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerAnchor(role, el);
    return () => registerAnchor(role, null);
  }, [role, registerAnchor]);

  const isActiveHere = !book || book.activeChapter.anchorRole === role;
  const showPoster = isActiveHere && (webglFailed || !jobbyLoaded);

  return (
    <div
      ref={ref}
      data-jobby-anchor={role}
      aria-label={ariaLabel}
      className={`relative flex shrink-0 items-center justify-center ${className}`}
    >
      {showPoster ? (
        <div className="flex h-full w-full items-center justify-center p-1">
          <JobbyPosterFallback alt={ariaLabel} className="max-h-full max-w-full" />
        </div>
      ) : null}
    </div>
  );
}
