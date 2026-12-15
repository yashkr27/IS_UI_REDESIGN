"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/components/marketing/Icon";
import { JobbyTourSpeech } from "@/components/motion/JobbyTourSpeech";
import {
  JobbyAnchorSlot,
  useLandingMotion,
} from "@/components/motion/LandingMotionProvider";

export const TRADITIONAL_POINTS = [
  {
    short: "Endless job boards",
    detail: "Browsing dozens of job boards every night with broken filters",
  },
  {
    short: "Generic CV blasts",
    detail: "Sending the same generic CV into corporate ATS black holes",
  },
  {
    short: "Repetitive portal forms",
    detail: "Re-typing your work history into yet another Workday form",
  },
  {
    short: "Unanswered cold DMs",
    detail: "Cold-messaging recruiters who never open your LinkedIn message",
  },
  {
    short: "Broken spreadsheets",
    detail: "Messy, unmaintained spreadsheets with forgotten follow-up deadlines",
  },
] as const;

export const SURGE_POINTS = [
  {
    short: "Curated role matches",
    detail: "Verified roles surfaced for your exact compensation and culture rules",
  },
  {
    short: "Per-role tailored CVs",
    detail: "Every CV tailored specifically to mirror the role's key qualifications",
  },
  {
    short: "Human-handled submission",
    detail: "Complete form submission handled by our team after your approval",
  },
  {
    short: "Decision-maker outreach",
    detail:
      "Outreach drafted to the people who decide, and on the $1,999 plan sent for you with your OK",
  },
  {
    short: "One private dashboard",
    detail: "One private dashboard for every application",
  },
] as const;

const LANE_PAIR_IDEAS = [
  "Job boards → Curated matches for your rules",
  "Generic CVs → Tailored to each role's criteria",
  "Portal forms → Handled by our team on your OK",
  "Cold DMs → Direct outreach to decision-makers",
  "Spreadsheets → One private dashboard",
] as const;

const LANE_Y = [42, 126, 210, 294, 378] as const;

const INPUT_PATHS = [
  "M 8 42 C 46 42, 60 186, 90 210",
  "M 8 126 C 48 126, 62 198, 90 210",
  "M 8 210 C 44 210, 66 210, 90 210",
  "M 8 294 C 48 294, 62 222, 90 210",
  "M 8 378 C 46 378, 60 234, 90 210",
] as const;

const OUTPUT_PATHS = [
  "M 90 210 C 120 186, 134 42, 172 42",
  "M 90 210 C 118 198, 132 126, 172 126",
  "M 90 210 C 114 210, 136 210, 172 210",
  "M 90 210 C 118 222, 132 294, 172 294",
  "M 90 210 C 120 234, 134 378, 172 378",
] as const;

/**
 * V7 Strategic Shift — Permanent Side-by-Side Live Signal Comparison:
 * - Always side-by-side (zero mode-toggle bar).
 * - Continuous 5-in -> Central Checkmark Hub -> 5-out animated signal packets running by default.
 * - Pure black (#0A0A0A) typography differentiated cleanly through font weight & italic serif.
 */
export function StrategicShift() {
  const { motionPaused, triggerReaction } = useLandingMotion();
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [autoRow, setAutoRow] = useState<number>(0);

  const activeRow = hoveredRow !== null ? hoveredRow : autoRow;

  // Continuous auto-cycling signal spotlight across all 5 lanes (active by default!)
  useEffect(() => {
    if (motionPaused || hoveredRow !== null) return;
    const id = window.setInterval(() => {
      setAutoRow((prev) => (prev + 1) % 5);
      triggerReaction("card-hover", 1);
    }, 2600);
    return () => window.clearInterval(id);
  }, [motionPaused, hoveredRow, triggerReaction]);

  const handleRowFocus = (idx: number, side: "left" | "right") => {
    setHoveredRow(idx);
    setAutoRow(idx);
    triggerReaction(side === "right" ? "nod" : "card-hover", side === "right" ? 1 : -1);
  };

  const ideaText = LANE_PAIR_IDEAS[activeRow];

  return (
    <section
      id="strategic-shift"
      className="w-full scroll-mt-24 pb-12 lg:pb-14"
      aria-label="How the InterviewSurge search differs from a traditional search"
    >
      <div className="mx-auto mb-6 max-w-2xl text-center lg:mb-7">
        <h2 className="font-serif text-headline-lg-mobile font-normal tracking-tight text-surge-fg lg:text-headline-lg">
          Your job search should not <br className="hidden sm:block" />
          <em className="font-light italic text-surge-fg">feel like a second job</em>
        </h2>
      </div>

      {/* Permanent Side-by-Side Live Signal Transformation Canvas */}
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-0">
        {/* Left: Traditional Manual Search */}
        <div className="flex flex-col justify-between rounded-2xl border border-surge-border bg-surge-containerLow/90 p-4 shadow-soft backdrop-blur-[2px] sm:p-5 lg:col-span-5">
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-surge-fg" />
                <h3 className="text-headline-sm font-semibold text-surge-fg">
                  The traditional search
                </h3>
              </div>
              <span className="rounded-full bg-surge-surface px-2.5 py-0.5 text-[11px] font-light text-surge-fg">
                Fragmented
              </span>
            </div>
            <p className="mb-3.5 text-body-sm font-light text-surge-fg">
              Manual, repetitive, and mentally draining hours after your real workday
            </p>

            <ul className="space-y-2">
              {TRADITIONAL_POINTS.map((point, idx) => {
                const isLaneActive = activeRow === idx;
                return (
                  <motion.li
                    key={point.detail}
                    initial={motionPaused ? false : { x: idx % 2 === 0 ? -6 : 6 }}
                    whileInView={motionPaused ? undefined : { x: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    onMouseEnter={() => handleRowFocus(idx, "left")}
                    onMouseLeave={() => setHoveredRow(null)}
                    onClick={() => handleRowFocus(idx, "left")}
                    className={`cursor-pointer rounded-xl border p-2.5 transition-all duration-200 ${
                      isLaneActive
                        ? "border-surge-fg/55 bg-surge-surface shadow-soft"
                        : "border-dashed border-surge-borderStrong bg-surge-surface/85 hover:border-surge-fg/35"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <Icon name="close" className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-surge-fg">
                          {point.short}
                        </p>
                        <p className="mt-0.5 text-body-sm font-light text-surge-fg">
                          {point.detail}
                        </p>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </div>

          <div className="mt-3.5 rounded-xl bg-surge-surface p-3.5">
            <div className="text-body-md font-semibold text-surge-fg">Your nights and weekends</div>
            <div className="mt-0.5 text-body-sm font-light text-surge-fg">
              Spent on administrative busywork, with no visibility into where your applications
              actually stand
            </div>
          </div>
        </div>

        {/* Center: Compact Grounded Jobby + Live Animated 5-in -> Hub -> 5-out Signal Circuit */}
        <div className="flex flex-col items-center justify-between gap-2 px-1 py-2 lg:col-span-2 lg:py-4">
          <div className="flex flex-col items-center gap-1.5 px-1">
            <JobbyAnchorSlot
              id="comparison"
              showMobileBadge={true}
              ariaLabel="Jobby guiding the shift from manual search to concierge"
              className="h-24 w-24 shrink-0 lg:h-28 lg:w-28"
            />

            <JobbyTourSpeech anchor="comparison" text={ideaText} className="max-w-[176px]" />
          </div>

          {/* Desktop: Full-height live animated signal circuit */}
          <div
            aria-hidden="true"
            data-signal-circuit="true"
            data-active-lane={activeRow}
            className="hidden w-full flex-1 items-center justify-center lg:flex"
          >
            <svg
              viewBox="0 0 180 420"
              fill="none"
              preserveAspectRatio="xMidYMid meet"
              className="h-[380px] w-full overflow-visible xl:h-[410px]"
            >
              <defs>
                <filter id="signal-glow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="2.2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* 5 Input Branches: Left Traditional cards -> Central Hub */}
              {INPUT_PATHS.map((d, idx) => {
                const isActive = activeRow === idx;
                const delay = `${(idx * 0.34).toFixed(2)}s`;

                return (
                  <g key={`in-${idx}`}>
                    <path
                      d={d}
                      stroke={isActive ? "rgba(10, 10, 10, 0.45)" : "rgba(10, 10, 10, 0.16)"}
                      strokeWidth={isActive ? 2.2 : 1.4}
                      strokeLinecap="round"
                    />

                    {!motionPaused ? (
                      <>
                        <path
                          d={d}
                          stroke={isActive ? "#0A0A0A" : "rgba(10, 10, 10, 0.6)"}
                          strokeWidth={isActive ? 2.8 : 1.85}
                          strokeLinecap="round"
                          className={isActive ? "signal-flow-fast" : "signal-flow-in"}
                          style={{ animationDelay: delay }}
                        />
                        <circle
                          r={isActive ? 4 : 2.6}
                          fill="#0A0A0A"
                          filter={isActive ? "url(#signal-glow)" : undefined}
                        >
                          <animateMotion
                            dur={isActive ? "1.15s" : "2.15s"}
                            begin={`${(idx * 0.36).toFixed(2)}s`}
                            repeatCount="indefinite"
                            path={d}
                          />
                        </circle>
                      </>
                    ) : null}

                    <circle
                      cx={8}
                      cy={LANE_Y[idx]}
                      r={isActive ? 4.5 : 3}
                      fill={isActive ? "#0A0A0A" : "#A1A1AA"}
                    />
                  </g>
                );
              })}

              {/* 5 Output Branches: Central Hub -> Right InterviewSurge cards */}
              {OUTPUT_PATHS.map((outPath, idx) => {
                const isActive = activeRow === idx;
                const delay = `${(0.28 + idx * 0.34).toFixed(2)}s`;

                return (
                  <g key={`out-${idx}`}>
                    <path
                      d={outPath}
                      stroke={isActive ? "rgba(5, 150, 105, 0.45)" : "rgba(10, 10, 10, 0.16)"}
                      strokeWidth={isActive ? 2.2 : 1.4}
                      strokeLinecap="round"
                    />

                    {!motionPaused ? (
                      <>
                        <path
                          d={outPath}
                          stroke={isActive ? "#059669" : "rgba(5, 150, 105, 0.68)"}
                          strokeWidth={isActive ? 2.9 : 1.9}
                          strokeLinecap="round"
                          className={isActive ? "signal-flow-fast" : "signal-flow-out"}
                          style={{ animationDelay: delay }}
                        />
                        <circle
                          r={isActive ? 4.2 : 2.8}
                          fill="#059669"
                          filter={isActive ? "url(#signal-glow)" : undefined}
                        >
                          <animateMotion
                            dur={isActive ? "1.15s" : "2.15s"}
                            begin={`${(0.55 + idx * 0.36).toFixed(2)}s`}
                            repeatCount="indefinite"
                            path={outPath}
                          />
                        </circle>
                      </>
                    ) : null}

                    <circle
                      cx={172}
                      cy={LANE_Y[idx]}
                      r={isActive ? 4.5 : 3}
                      fill={isActive ? "#059669" : "#D4D4D8"}
                    />
                  </g>
                );
              })}

              {/* Central Signal Convergence Hub */}
              <g>
                {!motionPaused ? (
                  <circle
                    cx={90}
                    cy={210}
                    r={13}
                    fill="none"
                    stroke="#059669"
                    strokeWidth={1.6}
                    className="signal-hub-ping"
                  />
                ) : null}
                <circle
                  cx={90}
                  cy={210}
                  r={12}
                  fill="#0A0A0A"
                  stroke="#FFFFFF"
                  strokeWidth={2.5}
                />
                <path
                  d="M 85.5 210.2 L 88.6 213.2 L 94.8 206.8"
                  stroke="#FFFFFF"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </svg>
          </div>

          {/* Mobile / Tablet (< lg): Compact live horizontal signal bar */}
          <div aria-hidden="true" className="flex w-full max-w-xs items-center gap-2 py-1 lg:hidden">
            <span className="h-2 w-2 rounded-full bg-surge-fg" />
            <svg viewBox="0 0 180 18" fill="none" className="h-4 flex-1 overflow-visible">
              <path
                d="M 4 9 L 176 9"
                stroke="rgba(10, 10, 10, 0.16)"
                strokeWidth={2}
                strokeLinecap="round"
              />
              {!motionPaused ? (
                <>
                  <path
                    d="M 4 9 L 176 9"
                    stroke="#059669"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    className="signal-flow-out"
                  />
                  <circle r={3.5} fill="#059669">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 4 9 L 176 9" />
                  </circle>
                </>
              ) : null}
            </svg>
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
          </div>

          <p className="hidden text-center text-[11px] font-light text-surge-fg lg:block">
            Hover any row to trace
          </p>
        </div>

        {/* Right: The InterviewSurge Way */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white/92 p-4 shadow-xl ring-1 ring-surge-fg/12 backdrop-blur-[2px] sm:p-5 lg:col-span-5">
          <div className="absolute right-0 top-0 rounded-bl-xl bg-surge-fg px-3.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-surge-bg">
            Concierge standard
          </div>

          <div>
            <div className="mb-2.5 flex items-center gap-2">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              <h3 className="text-headline-sm font-semibold text-surge-fg">
                The InterviewSurge way
              </h3>
            </div>
            <p className="mb-3.5 text-body-sm font-light text-surge-fg">
              Precise, delegated, and checked by a person before anything is sent
            </p>

            <ul className="space-y-2">
              {SURGE_POINTS.map((point, idx) => {
                const isLaneActive = activeRow === idx;
                return (
                  <motion.li
                    key={point.detail}
                    initial={motionPaused ? false : { y: 10 }}
                    whileInView={motionPaused ? undefined : { y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    onMouseEnter={() => handleRowFocus(idx, "right")}
                    onMouseLeave={() => setHoveredRow(null)}
                    onClick={() => handleRowFocus(idx, "right")}
                    className={`cursor-pointer rounded-xl border p-2.5 transition-all duration-200 ${
                      isLaneActive
                        ? "border-emerald-600/60 bg-emerald-50/40 shadow-medium"
                        : "border-surge-border bg-surge-containerLow/60 shadow-soft hover:border-emerald-600/40"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-surge-fg">
                          {point.short}
                        </p>
                        <p className="mt-0.5 text-body-sm font-light text-surge-fg">
                          {point.detail}
                        </p>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </div>

          <div className="mt-3.5 rounded-xl bg-surge-containerLow p-3.5">
            <div className="text-body-md font-semibold text-surge-fg">A few minutes a day</div>
            <div className="mt-0.5 text-body-sm font-light text-surge-fg">
              Review pre-drafted dossiers; spend your energy preparing for actual interviews
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
