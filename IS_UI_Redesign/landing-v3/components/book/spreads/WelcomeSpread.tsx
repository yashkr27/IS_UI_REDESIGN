"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FREE_TRIAL_APPLICATIONS, FREE_TRIAL_DAYS } from "@/lib/marketing/package-offer";
import { Icon } from "@/components/marketing/Icon";
import { BookJobbySlot } from "@/components/book/BookJobbySlot";
import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";

const TRUST_BADGES = [
  `${FREE_TRIAL_DAYS}-day free trial`,
  `${FREE_TRIAL_APPLICATIONS} free job packages`,
  "No credit card required",
  "No auto-renewal",
] as const;

const ORBIT_STATIONS = [
  {
    id: 0,
    num: "01",
    label: "Curate",
    narration: "I curate verified roles matched strictly to your pay and rules",
  },
  {
    id: 1,
    num: "02",
    label: "Tailor",
    narration: "I tailor a dedicated CV for every role from your real record",
  },
  {
    id: 2,
    num: "03",
    label: "Submit",
    narration: "You approve once — our team applies and drafts hiring outreach",
  },
] as const;

/**
 * Sheet 1 — Meet Jobby (Sharp Architectural Geometry & Orbital Stage):
 * - Zero curved pills or circular cards: sharp left-accented technical stamp, segmented
 *   architectural station bar, left-ink-barred Jobby intro callout, chamfered solid ink CTA,
 *   and razor-sharp rectangular secondary CTA.
 */
export function WelcomeSpread() {
  const book = useBookOrchestrator();
  const [activeStation, setActiveStation] = useState<number>(-1);
  const [hoveredStation, setHoveredStation] = useState<number | null>(null);

  const motionPaused = book?.motionPaused ?? false;
  const isSpotlight = (book?.jobbyMode ?? "spotlight") === "spotlight";

  useEffect(() => {
    if (motionPaused || isSpotlight || hoveredStation !== null) return;
    const id = window.setInterval(() => {
      setActiveStation((curr) => (curr + 1) % ORBIT_STATIONS.length);
      book?.triggerReaction("shine");
    }, 2800);
    return () => window.clearInterval(id);
  }, [motionPaused, isSpotlight, hoveredStation, book]);

  const shownIdx = hoveredStation !== null ? hoveredStation : activeStation;
  const shownStation = shownIdx >= 0 ? ORBIT_STATIONS[shownIdx] : null;

  const jobbyVoice = isSpotlight
    ? "I take care of your end-to-end job search journey — let me walk you through InterviewSurge"
    : shownStation
      ? shownStation.narration
      : "I take care of your end-to-end job search journey — curating roles, tailoring CVs, and submitting for you";

  return (
    <section
      aria-label="Hero"
      data-jobby-intro-section="true"
      className="flex min-h-full w-full flex-1 flex-col justify-between gap-3 sm:gap-5 lg:grid lg:min-h-0 lg:flex-none lg:grid-cols-12 lg:items-center lg:gap-8"
    >
      {/* Prominent 3D Jobby + Animated Sharp Geometric Octagonal Orbit */}
      <div className="order-1 flex flex-1 flex-col items-center justify-center lg:order-2 lg:col-span-6 lg:flex-none">
        <div
          data-hero-spotlight={shownIdx}
          className="relative flex h-full w-full max-w-[440px] flex-col items-center justify-center"
        >
          {/* Architectural Chamfered Octagon Track Encircling 3D Jobby */}
          <div className="relative flex min-h-[175px] w-full flex-1 items-center justify-center max-h-[290px] sm:min-h-[220px] lg:h-[265px] lg:flex-none">
            <svg
              aria-hidden="true"
              viewBox="0 0 420 260"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {/* Crisp architectural chamfered octagon orbit */}
              <polygon
                points="94,38 326,38 384,96 384,164 326,222 94,222 36,164 36,96"
                stroke="rgba(10, 10, 10, 0.16)"
                strokeWidth="1.4"
                strokeDasharray="6 5"
              />
              {/* Tiny technical vertex registration squares */}
              {[
                [94, 38],
                [326, 38],
                [384, 96],
                [384, 164],
                [326, 222],
                [94, 222],
                [36, 164],
                [36, 96],
              ].map(([x, y]) => (
                <rect key={`${x}-${y}`} x={x - 2} y={y - 2} width="4" height="4" fill="#0A0A0A" opacity="0.28" />
              ))}
              {!motionPaused ? (
                <>
                  <rect x="-4" y="-4" width="8" height="8" transform="rotate(45)" fill="#059669">
                    <animateMotion
                      dur="6.4s"
                      repeatCount="indefinite"
                      path="M 94 38 L 326 38 L 384 96 L 384 164 L 326 222 L 94 222 L 36 164 L 36 96 Z"
                    />
                  </rect>
                  <rect x="-3" y="-3" width="6" height="6" fill="#0A0A0A">
                    <animateMotion
                      dur="6.4s"
                      begin="3.2s"
                      repeatCount="indefinite"
                      path="M 94 38 L 326 38 L 384 96 L 384 164 L 326 222 L 94 222 L 36 164 L 36 96 Z"
                    />
                  </rect>
                </>
              ) : null}
            </svg>

            {/* Real 3D Jobby Anchor — front and center on BOTH mobile & desktop */}
            <BookJobbySlot
              role="hero"
              ariaLabel="Jobby introducing himself as your job search agent"
              className="z-10 h-[155px] w-[165px] sm:h-[195px] sm:w-[205px] lg:h-[228px] lg:w-[228px]"
            />
          </div>

          {/* Sharp Connected 3-Cell Architectural Switch Bar */}
          <div className="mt-2 grid w-full grid-cols-3 divide-x divide-surge-fg/25 border border-surge-fg/35 bg-white sm:max-w-[360px]">
            {ORBIT_STATIONS.map((station, idx) => {
              const active = shownIdx === idx;
              return (
                <button
                  key={station.label}
                  type="button"
                  onMouseEnter={() => {
                    setHoveredStation(idx);
                    setActiveStation(idx);
                    book?.triggerReaction("card-hover", idx === 2 ? 1 : -1);
                  }}
                  onMouseLeave={() => setHoveredStation(null)}
                  onClick={() => {
                    setActiveStation(idx);
                    book?.triggerReaction("nod");
                  }}
                  className={`relative flex min-h-[38px] items-center justify-center gap-1.5 rounded-none px-2 py-2 text-xs ${
                    active
                      ? "bg-surge-containerLow font-bold text-surge-fg"
                      : "bg-white font-medium text-surge-fg hover:bg-surge-bg"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-[3px] ${
                      active ? "bg-emerald-600" : "bg-transparent"
                    }`}
                  />
                  <span className="font-mono text-[10px] font-bold">{station.num}</span>
                  <span>{station.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Left / Lower Introduction Stage Spoken Directly by Jobby */}
      <div className="order-2 flex flex-col items-start text-left lg:order-1 lg:col-span-6">
        {/* Sharp Left-Accented Technical Stamp (Zero Curved Pill!) */}
        <span className="mb-2 inline-flex items-center gap-2 rounded-none border border-surge-borderStrong border-l-[3px] border-l-emerald-600 bg-surge-containerLow/80 px-2.5 py-1 sm:mb-3">
          <span aria-hidden="true" className="h-2 w-2 rounded-none bg-emerald-600" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-surge-fg">
            Jobby · AI + Human job search agent
          </span>
        </span>

        <h1 className="font-serif text-[clamp(1.95rem,7.2vw,3.3rem)] font-normal leading-[1.08] tracking-tight text-surge-fg">
          Hey, I&apos;m Jobby{" "}
          <em className="block font-light italic text-surge-fg">
            Your end-to-end job search agent
          </em>
        </h1>

        {/* Sharp Architectural Left-Barred Jobby Narration Callout */}
        <div
          data-jobby-speech="hero"
          className="mt-3 w-full rounded-none border border-surge-fg/25 border-l-[3px] border-l-surge-fg bg-surge-containerLow/75 px-4 py-3 lg:max-w-lg"
        >
          <p className="text-[13px] font-normal leading-relaxed text-surge-fg sm:text-sm">
            {jobbyVoice}
          </p>
        </div>

        {/* Chamfered Primary CTA + Razor-Sharp Rectangular Secondary CTA */}
        <div className="mt-3.5 grid w-full grid-cols-2 items-center gap-2.5 sm:mt-4 sm:flex sm:flex-wrap">
          <Link
            href="/book-a-call"
            className="geo-chamfer group relative inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden rounded-none bg-surge-fg px-6 py-2.5 text-xs font-semibold text-surge-bg transition-transform duration-200 hover:-translate-y-0.5 sm:px-7 sm:text-label-md"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
            />
            Book a call
            <Icon
              name="arrow-forward"
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>

          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center justify-center rounded-none border border-surge-fg bg-white px-5 py-2.5 text-xs font-semibold text-surge-fg transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:geo-hard-shadow-sm sm:px-6 sm:text-label-md"
          >
            Sign in
          </Link>

          <button
            type="button"
            onClick={() => book?.stepChapter(1)}
            className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-none py-1.5 font-mono text-xs font-medium uppercase tracking-wider text-surge-fg underline-offset-4 hover:underline sm:col-span-1 sm:justify-start sm:px-2.5"
          >
            Swipe or scroll to tour
            <Icon name="arrow-down" className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Crisp 2x2 Trial Trust Strip with Sharp Square Markers */}
        <div className="mt-3 grid w-full grid-cols-2 gap-x-3 gap-y-1.5 border-t border-surge-border/80 pt-3 text-xs font-medium text-surge-fg sm:mt-4 sm:gap-x-6 lg:border-t-0 lg:pt-0">
          {TRUST_BADGES.map((badge) => (
            <span key={badge} className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="flex h-3.5 w-3.5 shrink-0 items-center justify-center border border-surge-fg bg-white text-[9px] font-bold text-surge-fg"
              >
                ✓
              </span>
              <span>{badge}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
