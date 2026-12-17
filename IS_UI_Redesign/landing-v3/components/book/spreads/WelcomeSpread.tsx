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
 * Sheet 1 — Meet Jobby (Dedicated Self-Introduction & Orbital Visual Stage):
 * - Jobby introduces himself directly on the Welcome sheet ("Hey, I'm Jobby — your end-to-end
 *   job search agent") with zero blocking modal and zero text walls.
 * - Live animated 3-station SVG orbital machine surrounds 3D Jobby while Jobby narrates each step.
 * - Engineered to fit cleanly inside 1280x650 laptops AND 360x640 mobile screens with zero clipping.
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
      className="grid w-full grid-cols-1 items-center gap-3 sm:gap-5 lg:grid-cols-12 lg:gap-8"
    >
      {/* Prominent 3D Jobby + Animated 3-Station Orbital SVG Machine */}
      <div className="order-1 flex flex-col items-center justify-center lg:order-2 lg:col-span-6">
        <div
          data-hero-spotlight={shownIdx}
          className="relative flex w-full max-w-[440px] flex-col items-center"
        >
          {/* Live Animated Orbital SVG Track Encircling 3D Jobby */}
          <div className="relative flex h-[175px] w-full items-center justify-center sm:h-[220px] lg:h-[280px]">
            <svg
              aria-hidden="true"
              viewBox="0 0 420 260"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {/* Soft architectural orbit ellipse */}
              <ellipse
                cx="210"
                cy="132"
                rx="168"
                ry="88"
                stroke="rgba(10, 10, 10, 0.13)"
                strokeWidth="1.4"
                strokeDasharray="5 6"
              />
              {/* Animated flowing signal spark around the orbit */}
              {!motionPaused ? (
                <>
                  <circle r="4" fill="#059669">
                    <animateMotion
                      dur="6.4s"
                      repeatCount="indefinite"
                      path="M 42 132 A 168 88 0 1 1 378 132 A 168 88 0 1 1 42 132"
                    />
                  </circle>
                  <circle r="3" fill="#0A0A0A">
                    <animateMotion
                      dur="6.4s"
                      begin="3.2s"
                      repeatCount="indefinite"
                      path="M 42 132 A 168 88 0 1 1 378 132 A 168 88 0 1 1 42 132"
                    />
                  </circle>
                </>
              ) : null}
            </svg>

            {/* Real 3D Jobby Anchor — front and center on BOTH mobile & desktop */}
            <BookJobbySlot
              role="hero"
              ariaLabel="Jobby introducing himself as your job search agent"
              className="z-10 h-[145px] w-[155px] sm:h-[185px] sm:w-[195px] lg:h-[235px] lg:w-[235px]"
            />
          </div>

          {/* Interactive 3-Node Visual Station Strip beneath Orbit */}
          <div className="mt-1 grid w-full max-w-[340px] grid-cols-3 gap-1.5 sm:gap-2">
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
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-xs transition-colors ${
                    active
                      ? "border-surge-fg bg-surge-fg font-semibold text-white shadow-soft"
                      : "border-surge-border bg-white/95 font-medium text-surge-fg hover:border-surge-fg"
                  }`}
                >
                  <span className="font-mono text-[10px]">{station.num}</span>
                  <span>{station.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Left / Main Introduction Stage Spoken Directly by Jobby */}
      <div className="order-2 flex flex-col items-start text-left lg:order-1 lg:col-span-6">
        <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-surge-border bg-surge-containerLow/80 px-3 py-0.5 sm:mb-3">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-surge-fg">
            Jobby · AI + Human job search agent
          </span>
        </span>

        <h1 className="font-serif text-[clamp(1.85rem,3.8vw,3.35rem)] font-normal leading-[1.08] tracking-tight text-surge-fg">
          Hey, I&apos;m Jobby{" "}
          <em className="block font-light italic text-surge-fg">
            Your end-to-end job search agent
          </em>
        </h1>

        {/* Jobby's Live Spoken Description Bubble (replaces verbose marketing paragraphs) */}
        <div
          data-jobby-speech="hero"
          className="mt-2.5 w-full max-w-lg rounded-2xl border border-surge-borderStrong/80 bg-surge-containerLow/75 px-3.5 py-2.5 sm:mt-3.5 sm:px-4 sm:py-3"
        >
          <p className="text-xs font-normal leading-relaxed text-surge-fg sm:text-sm">
            {jobbyVoice}
          </p>
        </div>

        {/* Crisp Primary CTAs */}
        <div className="mt-3.5 flex w-full flex-wrap items-center gap-2.5 sm:mt-4">
          <Link
            href="/book-a-call"
            className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-surge-fg px-5 py-2.5 text-xs font-semibold text-surge-bg shadow-medium transition-all duration-300 hover:-translate-y-0.5 sm:px-6 sm:py-3 sm:text-label-md"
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
            className="inline-flex items-center justify-center rounded-full border border-surge-borderStrong bg-white px-5 py-2.5 text-xs font-semibold text-surge-fg shadow-soft transition-colors hover:border-surge-fg sm:px-6 sm:py-3 sm:text-label-md"
          >
            Sign in
          </Link>

          <button
            type="button"
            onClick={() => book?.stepChapter(1)}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-surge-fg underline-offset-4 hover:underline"
          >
            Peel to tour
            <Icon name="arrow-down" className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Compact 2x2 Trial Trust Strip */}
        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] font-medium text-surge-fg sm:mt-4 sm:gap-x-6 sm:text-xs">
          {TRUST_BADGES.map((badge) => (
            <span key={badge} className="inline-flex items-center gap-1.5">
              <Icon name="check-circle" className="h-3.5 w-3.5 shrink-0 text-surge-fg" />
              {badge}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
