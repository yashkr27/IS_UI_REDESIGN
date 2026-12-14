"use client";

import {
  useLandingMotion,
  type JobbyAnchorId,
} from "@/components/motion/LandingMotionProvider";

const TOUR_STOPS: ReadonlyArray<{
  id: JobbyAnchorId;
  label: string;
  targetSelector: string;
}> = [
  { id: "hero", label: "Welcome", targetSelector: "section[aria-label='Hero']" },
  { id: "walkthrough", label: "Workflow", targetSelector: "#how-it-works" },
  { id: "comparison", label: "The Shift", targetSelector: "#strategic-shift" },
  { id: "pricing", label: "Pricing", targetSelector: "#pricing" },
  { id: "trial", label: "Free Trial", targetSelector: "section[aria-label='Free trial']" },
  { id: "faq", label: "Ask Jobby", targetSelector: "#faq" },
  { id: "final-cta", label: "Get Started", targetSelector: "[data-jobby-anchor='final-cta']" },
];

/**
 * Minimal right-edge 7-stop tour indicator (xl+ screens only).
 * Hairline monochrome dots without pill clutter so visitors can see where they are
 * in Jobby's guided tour and jump smoothly to any chapter.
 */
export function TourChapterRail() {
  const { activeAnchorId } = useLandingMotion();

  const jumpTo = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <nav
      aria-label="Page tour chapters"
      data-tour-rail="true"
      className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
    >
      {TOUR_STOPS.map((stop) => {
        const active = activeAnchorId === stop.id;
        return (
          <button
            key={stop.id}
            type="button"
            onClick={() => jumpTo(stop.targetSelector)}
            aria-label={`Jump to ${stop.label}`}
            aria-current={active ? "step" : undefined}
            className="group flex items-center gap-2 py-0.5 focus-visible:outline-none"
          >
            <span
              className={`text-[10px] font-semibold uppercase tracking-widest transition-all duration-200 ${
                active
                  ? "translate-x-0 text-surge-fg opacity-100"
                  : "translate-x-1 text-surge-muted opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
              }`}
            >
              {stop.label}
            </span>
            <span
              aria-hidden="true"
              className={`block rounded-full transition-all duration-300 ${
                active
                  ? "h-5 w-1.5 bg-surge-fg"
                  : "h-1.5 w-1.5 bg-surge-borderStrong group-hover:bg-surge-fg/70"
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
