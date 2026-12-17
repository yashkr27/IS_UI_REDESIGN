"use client";

import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";

/**
 * Whisper-minimal paper folio margin rail (ZERO tab bar!):
 * - Sits cleanly inside the dedicated 48px bottom margin below the paper pad so it NEVER
 *   overlaps sheet content or the bottom-right peel corner.
 * - Left: Compact tactile folio pill (`‹ 1 / 6 · Welcome ›`) giving clear orientation and
 *   effortless 1-tap previous/next navigation on every device.
 * - Right: Compact Pause / Resume ambient-motion toggle.
 * - Bottom edge: Flush 2px reading-progress thread.
 */
export function PaperEdgeHud() {
  const book = useBookOrchestrator();
  if (!book) return null;

  const {
    chapters,
    activeChapter,
    activeChapterIndex,
    stepChapter,
    motionPaused,
    toggleMotionPaused,
  } = book;
  const total = chapters.length;
  const progressPct = ((activeChapterIndex + 1) / total) * 100;
  const canPrev = activeChapterIndex > 0;
  const canNext = activeChapterIndex < total - 1;

  return (
    <div data-paper-hud="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
      {/* Dedicated non-overlapping bottom margin strip */}
      <div className="mx-auto flex h-10 max-w-[1184px] items-center justify-between px-3 sm:px-5 lg:px-8">
        <div
          data-folio-counter="true"
          className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-surge-borderStrong/80 bg-white px-1.5 py-0.5 shadow-soft"
        >
          <button
            type="button"
            onClick={() => stepChapter(-1)}
            disabled={!canPrev}
            aria-label="Previous sheet"
            className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-surge-fg transition-colors hover:bg-surge-containerLow disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
          >
            ‹
          </button>

          <span
            aria-live="polite"
            className="select-none px-1.5 font-mono text-[11px] font-semibold text-surge-fg"
          >
            {activeChapterIndex + 1} / {total}
            <span className="ml-1.5 font-sans text-[11px] font-normal text-surge-fg">
              · {activeChapter.label}
            </span>
          </span>

          <button
            type="button"
            onClick={() => stepChapter(1)}
            disabled={!canNext}
            aria-label="Next sheet"
            className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-surge-fg transition-colors hover:bg-surge-containerLow disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
          >
            ›
          </button>
        </div>

        <button
          type="button"
          data-hud-pause="true"
          onClick={toggleMotionPaused}
          aria-pressed={motionPaused}
          aria-label={motionPaused ? "Resume ambient animations" : "Pause ambient animations"}
          className="pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-full border border-surge-borderStrong/80 bg-white px-3 text-[11px] font-medium text-surge-fg shadow-soft transition-colors hover:border-surge-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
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
