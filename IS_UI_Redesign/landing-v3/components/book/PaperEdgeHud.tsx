"use client";

import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";

/**
 * Whisper-minimal paper folio edge chrome (ZERO tab bar!):
 * - Flush 2px ink reading progress thread along the very bottom viewport edge.
 * - Tiny discreet bottom-left folio index (`1 / 6`) and bottom-right Pause/Resume button.
 * - Consumes ZERO stage layout height so short laptop & phone screens have maximum breathing room.
 */
export function PaperEdgeHud() {
  const book = useBookOrchestrator();
  if (!book) return null;

  const { chapters, activeChapterIndex, motionPaused, toggleMotionPaused } = book;
  const total = chapters.length;
  const progressPct = ((activeChapterIndex + 1) / total) * 100;

  return (
    <div data-paper-hud="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
      {/* Discreet corner badges sitting cleanly inside the outer margin */}
      <div className="flex items-end justify-between px-3 pb-2 sm:px-5">
        <span
          aria-live="polite"
          data-folio-counter="true"
          className="pointer-events-auto select-none rounded-full border border-surge-border/80 bg-white/85 px-2.5 py-0.5 font-mono text-[10px] font-medium text-surge-fg shadow-soft backdrop-blur-sm"
        >
          {activeChapterIndex + 1} / {total}
        </span>

        <button
          type="button"
          onClick={toggleMotionPaused}
          aria-pressed={motionPaused}
          aria-label={motionPaused ? "Resume ambient animations" : "Pause ambient animations"}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-surge-border/90 bg-white/88 px-2.5 py-1 text-[10px] font-medium text-surge-fg shadow-soft backdrop-blur-sm transition-colors hover:border-surge-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${
              motionPaused ? "bg-surge-borderStrong" : "bg-emerald-600"
            }`}
          />
          <span>{motionPaused ? "Resume" : "Pause"}</span>
        </button>
      </div>

      {/* Hairline paper-deck progress thread flush at bottom */}
      <div aria-hidden="true" className="h-[2px] w-full bg-surge-border/50">
        <div
          className="h-full bg-surge-fg transition-[width] duration-300 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
