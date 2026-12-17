"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";

const JobbyCanvas = dynamic(() => import("@/components/motion/JobbyCanvas"), {
  ssr: false,
  loading: () => null,
});

/**
 * Unified Desktop + Mobile Non-Blocking 3D WebGL Jobby Layer:
 * - Mounts ONE persistent transparent WebGL canvas across ALL viewport widths (360px -> 1920px+).
 * - Zero blocking overlay or backdrop — wheel, touch, and clicks ALWAYS work from frame 1.
 * - Jobby's first-visit forward Z-approach & enthusiastic wave happen directly inside each
 *   sheet's dedicated `BookJobbySlot`, never overlapping foreground text on any screen size.
 */
export function BookJobbyLayer() {
  const book = useBookOrchestrator();
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (!book || !mounted || book.webglFailed) return null;

  return (
    <div
      aria-hidden="true"
      data-jobby-book-canvas="true"
      className="pointer-events-none fixed inset-0 z-30 [&_*]:!pointer-events-none"
    >
      <JobbyCanvas
        syncEpochMs={book.syncEpochMs}
        reduceMotion={book.motionPaused}
        motionPaused={book.motionPaused}
        isMobile={isMobile}
        isVisible={true}
        pointerRef={book.pointerRef}
        anchorsRef={book.anchorsRef}
        activeAnchorRef={book.activeAnchorRef}
        bookModeRef={book.bookModeRef}
        bookSpotlightBeatRef={book.bookSpotlightBeatRef}
        reactionRef={book.reactionRef}
        cameraZ={6.0}
        fov={34}
        onLoaded={() => book.setJobbyLoaded(true)}
        onWebglError={() => book.setWebglFailed(true)}
      />
    </div>
  );
}
