"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/marketing/Icon";
import { JobbyTourSpeech } from "@/components/motion/JobbyTourSpeech";
import { BookJobbySlot } from "@/components/book/BookJobbySlot";
import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";

const CONVERSION_LANES = [
  {
    oldLabel: "Job boards",
    newLabel: "Curated matches",
    jobbyVoice: "Endless job boards → Verified roles matched strictly to your pay and rules",
  },
  {
    oldLabel: "Generic CVs",
    newLabel: "Per-role CVs",
    jobbyVoice: "Generic CV blasts → Every CV tailored specifically to mirror the role",
  },
  {
    oldLabel: "Portal forms",
    newLabel: "Human-applied",
    jobbyVoice: "Repetitive portal forms → Complete submission handled by our team after your OK",
  },
  {
    oldLabel: "Cold DMs",
    newLabel: "Direct outreach",
    jobbyVoice: "Unanswered cold DMs → Outreach drafted to decision-makers, sent on the $1,999 plan",
  },
  {
    oldLabel: "Spreadsheets",
    newLabel: "One dashboard",
    jobbyVoice: "Broken spreadsheets → One private dashboard tracking every application",
  },
] as const;

const LANE_Y = [24, 72, 120, 168, 216] as const;

const INPUT_PATHS = [
  "M 4 24 C 52 24, 68 104, 110 120",
  "M 4 72 C 54 72, 70 112, 110 120",
  "M 4 120 L 110 120",
  "M 4 168 C 54 168, 70 128, 110 120",
  "M 4 216 C 52 216, 68 136, 110 120",
] as const;

const OUTPUT_PATHS = [
  "M 110 120 C 152 104, 168 24, 216 24",
  "M 110 120 C 150 112, 166 72, 216 72",
  "M 110 120 L 216 120",
  "M 110 120 C 150 128, 166 168, 216 168",
  "M 110 120 C 152 136, 168 216, 216 216",
] as const;

/**
 * Sheet 3 — Visual Signal Converter Machine (Minimal Text, Jobby as Narrator):
 * - Replaces V10's two giant 10-paragraph text lists with ONE crisp interactive 5-in -> Hub -> 5-out
 *   signal converter diagram that fits cleanly inside 1280x650 laptops AND 360x640 mobile screens.
 * - Jobby sits right above the hub and delivers the short explanation for whichever lane is active.
 */
export function StrategicShiftSpread() {
  const book = useBookOrchestrator();
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [autoRow, setAutoRow] = useState<number>(0);

  const motionPaused = book?.motionPaused ?? false;
  const activeRow = hoveredRow !== null ? hoveredRow : autoRow;

  useEffect(() => {
    if (motionPaused || hoveredRow !== null) return;
    const id = window.setInterval(() => {
      setAutoRow((prev) => (prev + 1) % CONVERSION_LANES.length);
      book?.triggerReaction("card-hover", 1);
    }, 2600);
    return () => window.clearInterval(id);
  }, [motionPaused, hoveredRow, book]);

  const focusLane = (idx: number, dir: -1 | 1) => {
    setHoveredRow(idx);
    setAutoRow(idx);
    book?.triggerReaction(dir > 0 ? "nod" : "card-hover", dir);
  };

  const activeLane = CONVERSION_LANES[activeRow] ?? CONVERSION_LANES[0];

  return (
    <section
      id="strategic-shift"
      aria-label="How InterviewSurge transforms a manual job search"
      className="flex w-full flex-col gap-3 sm:gap-4"
    >
      {/* Minimal Header + Docked 3D Jobby */}
      <div className="flex flex-col items-center text-center">
        <div className="flex items-center gap-3">
          <BookJobbySlot
            role="comparison"
            ariaLabel="Jobby conducting the signal transformation"
            className="h-14 w-14 sm:h-20 sm:w-20"
          />
          <div className="text-left">
            <h2 className="font-serif text-xl font-normal tracking-tight text-surge-fg sm:text-3xl">
              Old grind → <em className="font-light italic">concierge signal</em>
            </h2>
            <p className="text-[11px] font-light text-surge-fg sm:text-xs">
              Hover or tap any node — watch Jobby trace the upgrade
            </p>
          </div>
        </div>
      </div>

      {/* Unified Visual Signal Converter Machine (Responsive from 360px -> 1920px!) */}
      <div className="grid w-full grid-cols-12 items-center gap-1.5 sm:gap-3">
        {/* Left: 5 Minimal Pain Nodes (2 words max!) */}
        <div className="col-span-5 space-y-1.5 sm:col-span-4 sm:space-y-2">
          <div className="px-1 text-[10px] font-semibold uppercase tracking-widest text-surge-fg">
            Manual search
          </div>
          {CONVERSION_LANES.map((lane, idx) => {
            const active = activeRow === idx;
            return (
              <button
                key={lane.oldLabel}
                type="button"
                onMouseEnter={() => focusLane(idx, -1)}
                onMouseLeave={() => setHoveredRow(null)}
                onClick={() => focusLane(idx, -1)}
                className={`flex w-full items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-[11px] transition-colors sm:px-3.5 sm:text-xs ${
                  active
                    ? "border-surge-fg bg-white font-semibold text-surge-fg shadow-soft"
                    : "border-dashed border-surge-borderStrong bg-surge-containerLow/70 font-normal text-surge-fg hover:border-surge-fg/50"
                }`}
              >
                <Icon name="close" className="h-3.5 w-3.5 shrink-0 text-red-600" />
                <span className="truncate">{lane.oldLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Center: Live 10-Packet 5-in -> Hub -> 5-out Animated SVG Circuit */}
        <div
          aria-hidden="true"
          data-signal-circuit="true"
          data-active-lane={activeRow}
          className="col-span-2 flex items-center justify-center pt-5 sm:col-span-4"
        >
          <svg
            viewBox="0 0 220 240"
            fill="none"
            preserveAspectRatio="xMidYMid meet"
            className="h-[195px] w-full overflow-visible sm:h-[225px]"
          >
            {INPUT_PATHS.map((d, idx) => {
              const isActive = activeRow === idx;
              return (
                <g key={`in-${idx}`}>
                  <path
                    d={d}
                    stroke={isActive ? "rgba(10,10,10,0.45)" : "rgba(10,10,10,0.14)"}
                    strokeWidth={isActive ? 2.4 : 1.4}
                    strokeLinecap="round"
                  />
                  {!motionPaused ? (
                    <>
                      <path
                        d={d}
                        stroke={isActive ? "#0A0A0A" : "rgba(10,10,10,0.55)"}
                        strokeWidth={isActive ? 2.8 : 1.7}
                        strokeLinecap="round"
                        className={isActive ? "signal-flow-fast" : "signal-flow-in"}
                        style={{ animationDelay: `${(idx * 0.3).toFixed(2)}s` }}
                      />
                      <circle r={isActive ? 4 : 2.6} fill="#0A0A0A">
                        <animateMotion
                          dur={isActive ? "1.1s" : "2.1s"}
                          begin={`${(idx * 0.34).toFixed(2)}s`}
                          repeatCount="indefinite"
                          path={d}
                        />
                      </circle>
                    </>
                  ) : null}
                  <circle cx={4} cy={LANE_Y[idx]} r={isActive ? 4 : 2.5} fill={isActive ? "#0A0A0A" : "#A1A1AA"} />
                </g>
              );
            })}

            {OUTPUT_PATHS.map((d, idx) => {
              const isActive = activeRow === idx;
              return (
                <g key={`out-${idx}`}>
                  <path
                    d={d}
                    stroke={isActive ? "rgba(5,150,105,0.5)" : "rgba(10,10,10,0.14)"}
                    strokeWidth={isActive ? 2.4 : 1.4}
                    strokeLinecap="round"
                  />
                  {!motionPaused ? (
                    <>
                      <path
                        d={d}
                        stroke={isActive ? "#059669" : "rgba(5,150,105,0.68)"}
                        strokeWidth={isActive ? 2.9 : 1.8}
                        strokeLinecap="round"
                        className={isActive ? "signal-flow-fast" : "signal-flow-out"}
                        style={{ animationDelay: `${(0.25 + idx * 0.3).toFixed(2)}s` }}
                      />
                      <circle r={isActive ? 4.2 : 2.7} fill="#059669">
                        <animateMotion
                          dur={isActive ? "1.1s" : "2.1s"}
                          begin={`${(0.5 + idx * 0.34).toFixed(2)}s`}
                          repeatCount="indefinite"
                          path={d}
                        />
                      </circle>
                    </>
                  ) : null}
                  <circle cx={216} cy={LANE_Y[idx]} r={isActive ? 4 : 2.5} fill={isActive ? "#059669" : "#D4D4D8"} />
                </g>
              );
            })}

            {/* Central Pulsing Hub */}
            <g>
              {!motionPaused ? (
                <circle
                  cx={110}
                  cy={120}
                  r={14}
                  fill="none"
                  stroke="#059669"
                  strokeWidth={1.8}
                  className="signal-hub-ping"
                />
              ) : null}
              <circle cx={110} cy={120} r={13} fill="#0A0A0A" stroke="#FFFFFF" strokeWidth={2.5} />
              <path
                d="M 105.2 120.2 L 108.5 123.5 L 115.2 116.5"
                stroke="#FFFFFF"
                strokeWidth={2.1}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </svg>
        </div>

        {/* Right: 5 Minimal Outcome Nodes (2 words max!) */}
        <div className="col-span-5 space-y-1.5 sm:col-span-4 sm:space-y-2">
          <div className="px-1 text-right text-[10px] font-semibold uppercase tracking-widest text-surge-fg">
            InterviewSurge
          </div>
          {CONVERSION_LANES.map((lane, idx) => {
            const active = activeRow === idx;
            return (
              <button
                key={lane.newLabel}
                type="button"
                onMouseEnter={() => focusLane(idx, 1)}
                onMouseLeave={() => setHoveredRow(null)}
                onClick={() => focusLane(idx, 1)}
                className={`flex w-full items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-[11px] transition-colors sm:px-3.5 sm:text-xs ${
                  active
                    ? "border-emerald-600 bg-emerald-50/55 font-semibold text-surge-fg shadow-soft"
                    : "border-surge-border bg-white font-normal text-surge-fg hover:border-emerald-600/50"
                }`}
              >
                <Icon name="check" className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span className="truncate">{lane.newLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Jobby's Concise 1-Line Explanation Plate (replaces 10 paragraphs of static card copy!) */}
      <div className="mx-auto w-full max-w-2xl rounded-2xl border border-surge-borderStrong/80 bg-surge-containerLow/75 px-4 py-2.5 text-center">
        <JobbyTourSpeech anchor="comparison" text={activeLane.jobbyVoice} />
      </div>
    </section>
  );
}
