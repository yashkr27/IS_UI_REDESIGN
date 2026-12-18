"use client";

import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";

/**
 * Flush 2px bottom reading-progress hairline (zero floating boxes, zero tab bars, zero HUD clutter).
 */
export function PaperEdgeHud() {
  const book = useBookOrchestrator();
  if (!book) return null;

  const { chapters, activeChapterIndex } = book;
  const progressPct = ((activeChapterIndex + 1) / chapters.length) * 100;

  return (
    <div data-paper-hud="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
      <div aria-hidden="true" className="h-[2px] w-full bg-surge-border/60">
        <div
          className="h-full bg-surge-fg transition-[width] duration-300 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
