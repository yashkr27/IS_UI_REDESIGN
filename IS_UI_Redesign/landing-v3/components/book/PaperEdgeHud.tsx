"use client";

import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";

/**
 * Sharp architectural paper folio margin rail (ZERO tab bar, ZERO curved pills!):
 * - Sits cleanly inside the dedicated 48px bottom margin below the paper pad.
 * - Left: Precision rectangular folio instrument (`‹ | 1 / 6 · Welcome | ›`).
 * - Right: Sharp rectangular Pause / Resume control with a crisp square status LED.
 * - Bottom edge: Flush 2px reading-progress hairline.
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
      <div className="mx-auto flex h-10 max-w-[1184px] items-center justify-between px-2.5 sm:px-5 lg:px-8">
        <div
          data-folio-counter="true"
          className="pointer-events-auto inline-flex h-7 items-stretch rounded-none border border-surge-fg/80 bg-white shadow-soft"
        >
          <button
            type="button"
            onClick={() => stepChapter(-1)}
            disabled={!canPrev}
            aria-label="Previous sheet"
            className="flex w-7 items-center justify-center rounded-none border-r border-surge-borderStrong text-xs font-bold text-surge-fg transition-colors hover:bg-surge-containerLow disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
          >
            ‹
          </button>

          <span
            aria-live="polite"
            className="flex select-none items-center px-2.5 font-mono text-[11px] font-semibold text-surge-fg"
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
            className="flex w-7 items-center justify-center rounded-none border-l border-surge-borderStrong text-xs font-bold text-surge-fg transition-colors hover:bg-surge-containerLow disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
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
          className="pointer-events-auto inline-flex h-7 items-center gap-2 rounded-none border border-surge-fg/80 bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-surge-fg transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:geo-hard-shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-none ${
              motionPaused ? "bg-surge-borderStrong" : "bg-emerald-600"
            }`}
          />
          <span>{motionPaused ? "Resume" : "Pause"}</span>
        </button>
      </div>

      {/* Hairline paper-deck progress thread flush at bottom */}
      <div aria-hidden="true" className="h-[2px] w-full bg-surge-border/60">
        <div
          className="h-full bg-surge-fg transition-[width] duration-300 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
