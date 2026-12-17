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
const MOBILE_LANE_Y = [32, 96, 160, 224, 288] as const;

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

const MOBILE_INPUT_PATHS = [
  "M 2 32 C 20 32, 26 144, 42 160",
  "M 2 96 C 20 96, 26 152, 42 160",
  "M 2 160 L 42 160",
  "M 2 224 C 20 224, 26 168, 42 160",
  "M 2 288 C 20 288, 26 176, 42 160",
] as const;

const MOBILE_OUTPUT_PATHS = [
  "M 42 160 C 58 144, 64 32, 82 32",
  "M 42 160 C 58 152, 64 96, 82 96",
  "M 42 160 L 82 160",
  "M 42 160 C 58 168, 64 224, 82 224",
  "M 42 160 C 58 176, 64 288, 82 288",
] as const;

/**
 * Sheet 3 — Sharp Side-by-Side Visual Signal Converter Machine:
 * - Preserves side-by-side comparison on BOTH desktop and mobile with full-height fill.
 * - Sharp 90° architectural cards with left emerald accent bars, hard offset active shadows,
 *   square terminal pins, and a rotated-diamond central signal hub.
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
      className="flex min-h-full w-full flex-1 flex-col justify-between gap-3 sm:gap-4 lg:min-h-0 lg:flex-none"
    >
      {/* Top Header + Docked 3D Jobby */}
      <div className="flex items-center justify-start gap-3 lg:justify-center">
        <BookJobbySlot
          role="comparison"
          ariaLabel="Jobby conducting the signal transformation"
          className="h-16 w-16 sm:h-20 sm:w-20"
        />
        <div className="text-left">
          <h2 className="font-serif text-2xl font-normal tracking-tight text-surge-fg sm:text-3xl">
            Old grind → <em className="font-light italic">concierge signal</em>
          </h2>
          <p className="text-xs font-light text-surge-fg">
            Tap or hover any node — watch Jobby trace the upgrade
          </p>
        </div>
      </div>

      {/* Unified Side-by-Side Visual Signal Converter Machine */}
      <div className="grid w-full flex-1 grid-cols-12 items-stretch gap-1.5 sm:gap-3 lg:flex-none">
        {/* Left: 5 Sharp Dashed Pain Nodes */}
        <div className="col-span-5 flex flex-col gap-1.5 sm:col-span-4">
          <div className="px-1 font-mono text-[10px] font-bold uppercase tracking-widest text-surge-fg">
            Manual search
          </div>
          <div className="grid flex-1 grid-rows-5 gap-2">
            {CONVERSION_LANES.map((lane, idx) => {
              const active = activeRow === idx;
              return (
                <button
                  key={lane.oldLabel}
                  type="button"
                  onMouseEnter={() => focusLane(idx, -1)}
                  onMouseLeave={() => setHoveredRow(null)}
                  onClick={() => focusLane(idx, -1)}
                  className={`flex h-full min-h-[44px] w-full items-center gap-1.5 rounded-none border px-2.5 py-2 text-left text-xs leading-tight sm:px-3.5 ${
                    active
                      ? "border-2 border-surge-fg bg-white font-semibold text-surge-fg geo-hard-shadow-sm"
                      : "border-dashed border-surge-fg/35 bg-surge-containerLow/75 font-normal text-surge-fg hover:border-solid hover:border-surge-fg"
                  }`}
                >
                  <Icon name="close" className="h-3.5 w-3.5 shrink-0 text-red-600" />
                  <span>{lane.oldLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Live 10-Packet Animated SVG Circuit with Rotated-Diamond Hub */}
        <div
          aria-hidden="true"
          data-signal-circuit="true"
          data-active-lane={activeRow}
          className="col-span-2 flex items-center justify-center pt-5 sm:col-span-4"
        >
          {/* Mobile Tall-Ratio Vector Circuit */}
          <svg
            viewBox="0 0 84 320"
            fill="none"
            preserveAspectRatio="xMidYMid meet"
            className="h-full min-h-[240px] w-full overflow-visible sm:hidden"
          >
            {MOBILE_INPUT_PATHS.map((d, idx) => {
              const isActive = activeRow === idx;
              return (
                <g key={`mob-in-${idx}`}>
                  <path
                    d={d}
                    stroke={isActive ? "rgba(10,10,10,0.45)" : "rgba(10,10,10,0.16)"}
                    strokeWidth={isActive ? 2.4 : 1.4}
                  />
                  {!motionPaused ? (
                    <rect
                      x={isActive ? -3.4 : -2.2}
                      y={isActive ? -3.4 : -2.2}
                      width={isActive ? 6.8 : 4.4}
                      height={isActive ? 6.8 : 4.4}
                      transform="rotate(45)"
                      fill="#0A0A0A"
                    >
                      <animateMotion
                        dur={isActive ? "1.1s" : "2.1s"}
                        begin={`${(idx * 0.34).toFixed(2)}s`}
                        repeatCount="indefinite"
                        path={d}
                      />
                    </rect>
                  ) : null}
                  <rect
                    x={isActive ? -1.5 : 0}
                    y={MOBILE_LANE_Y[idx] - (isActive ? 3.5 : 2)}
                    width={isActive ? 7 : 4}
                    height={isActive ? 7 : 4}
                    fill={isActive ? "#0A0A0A" : "#A1A1AA"}
                  />
                </g>
              );
            })}

            {MOBILE_OUTPUT_PATHS.map((d, idx) => {
              const isActive = activeRow === idx;
              return (
                <g key={`mob-out-${idx}`}>
                  <path
                    d={d}
                    stroke={isActive ? "rgba(5,150,105,0.55)" : "rgba(10,10,10,0.16)"}
                    strokeWidth={isActive ? 2.4 : 1.4}
                  />
                  {!motionPaused ? (
                    <rect
                      x={isActive ? -3.6 : -2.4}
                      y={isActive ? -3.6 : -2.4}
                      width={isActive ? 7.2 : 4.8}
                      height={isActive ? 7.2 : 4.8}
                      transform="rotate(45)"
                      fill="#059669"
                    >
                      <animateMotion
                        dur={isActive ? "1.1s" : "2.1s"}
                        begin={`${(0.5 + idx * 0.34).toFixed(2)}s`}
                        repeatCount="indefinite"
                        path={d}
                      />
                    </rect>
                  ) : null}
                  <rect
                    x={isActive ? 78.5 : 80}
                    y={MOBILE_LANE_Y[idx] - (isActive ? 3.5 : 2)}
                    width={isActive ? 7 : 4}
                    height={isActive ? 7 : 4}
                    fill={isActive ? "#059669" : "#D4D4D8"}
                  />
                </g>
              );
            })}

            {/* Sharp Rotated-Diamond Central Hub */}
            <g>
              {!motionPaused ? (
                <polygon
                  points="42,144 58,160 42,176 26,160"
                  fill="none"
                  stroke="#059669"
                  strokeWidth={1.8}
                  className="signal-hub-ping"
                />
              ) : null}
              <polygon
                points="42,146 56,160 42,174 28,160"
                fill="#0A0A0A"
                stroke="#FFFFFF"
                strokeWidth={2.2}
              />
              <path
                d="M 37.8 160.2 L 40.8 163.2 L 46.8 156.8"
                stroke="#FFFFFF"
                strokeWidth={2}
                strokeLinecap="square"
              />
            </g>
          </svg>

          {/* Desktop Wide Vector Circuit with Sharp Rotated-Diamond Hub */}
          <svg
            viewBox="0 0 220 240"
            fill="none"
            preserveAspectRatio="xMidYMid meet"
            className="hidden h-[225px] w-full overflow-visible sm:block"
          >
            {INPUT_PATHS.map((d, idx) => {
              const isActive = activeRow === idx;
              return (
                <g key={`in-${idx}`}>
                  <path
                    d={d}
                    stroke={isActive ? "rgba(10,10,10,0.45)" : "rgba(10,10,10,0.14)"}
                    strokeWidth={isActive ? 2.4 : 1.4}
                  />
                  {!motionPaused ? (
                    <>
                      <path
                        d={d}
                        stroke={isActive ? "#0A0A0A" : "rgba(10,10,10,0.55)"}
                        strokeWidth={isActive ? 2.8 : 1.7}
                        className={isActive ? "signal-flow-fast" : "signal-flow-in"}
                        style={{ animationDelay: `${(idx * 0.3).toFixed(2)}s` }}
                      />
                      <rect
                        x={isActive ? -3.6 : -2.5}
                        y={isActive ? -3.6 : -2.5}
                        width={isActive ? 7.2 : 5}
                        height={isActive ? 7.2 : 5}
                        transform="rotate(45)"
                        fill="#0A0A0A"
                      >
                        <animateMotion
                          dur={isActive ? "1.1s" : "2.1s"}
                          begin={`${(idx * 0.34).toFixed(2)}s`}
                          repeatCount="indefinite"
                          path={d}
                        />
                      </rect>
                    </>
                  ) : null}
                  <rect
                    x={isActive ? 0 : 1.5}
                    y={LANE_Y[idx] - (isActive ? 4 : 2.5)}
                    width={isActive ? 8 : 5}
                    height={isActive ? 8 : 5}
                    fill={isActive ? "#0A0A0A" : "#A1A1AA"}
                  />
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
                  />
                  {!motionPaused ? (
                    <>
                      <path
                        d={d}
                        stroke={isActive ? "#059669" : "rgba(5,150,105,0.68)"}
                        strokeWidth={isActive ? 2.9 : 1.8}
                        className={isActive ? "signal-flow-fast" : "signal-flow-out"}
                        style={{ animationDelay: `${(0.25 + idx * 0.3).toFixed(2)}s` }}
                      />
                      <rect
                        x={isActive ? -3.8 : -2.6}
                        y={isActive ? -3.8 : -2.6}
                        width={isActive ? 7.6 : 5.2}
                        height={isActive ? 7.6 : 5.2}
                        transform="rotate(45)"
                        fill="#059669"
                      >
                        <animateMotion
                          dur={isActive ? "1.1s" : "2.1s"}
                          begin={`${(0.5 + idx * 0.34).toFixed(2)}s`}
                          repeatCount="indefinite"
                          path={d}
                        />
                      </rect>
                    </>
                  ) : null}
                  <rect
                    x={isActive ? 212 : 213.5}
                    y={LANE_Y[idx] - (isActive ? 4 : 2.5)}
                    width={isActive ? 8 : 5}
                    height={isActive ? 8 : 5}
                    fill={isActive ? "#059669" : "#D4D4D8"}
                  />
                </g>
              );
            })}

            {/* Sharp Rotated-Diamond Central Hub */}
            <g>
              {!motionPaused ? (
                <polygon
                  points="110,102 128,120 110,138 92,120"
                  fill="none"
                  stroke="#059669"
                  strokeWidth={1.8}
                  className="signal-hub-ping"
                />
              ) : null}
              <polygon
                points="110,105 125,120 110,135 95,120"
                fill="#0A0A0A"
                stroke="#FFFFFF"
                strokeWidth={2.5}
              />
              <path
                d="M 105.2 120.2 L 108.5 123.5 L 115.2 116.5"
                stroke="#FFFFFF"
                strokeWidth={2.1}
                strokeLinecap="square"
              />
            </g>
          </svg>
        </div>

        {/* Right: 5 Sharp Left-Emerald-Barred Outcome Nodes */}
        <div className="col-span-5 flex flex-col gap-1.5 sm:col-span-4">
          <div className="px-1 text-right font-mono text-[10px] font-bold uppercase tracking-widest text-surge-fg">
            InterviewSurge
          </div>
          <div className="grid flex-1 grid-rows-5 gap-2">
            {CONVERSION_LANES.map((lane, idx) => {
              const active = activeRow === idx;
              return (
                <button
                  key={lane.newLabel}
                  type="button"
                  onMouseEnter={() => focusLane(idx, 1)}
                  onMouseLeave={() => setHoveredRow(null)}
                  onClick={() => focusLane(idx, 1)}
                  className={`flex h-full min-h-[44px] w-full items-center gap-1.5 rounded-none border border-l-[3px] px-2.5 py-2 text-left text-xs leading-tight sm:px-3.5 ${
                    active
                      ? "border-emerald-600 bg-emerald-50/55 font-semibold text-surge-fg geo-hard-shadow-emerald"
                      : "border-surge-borderStrong border-l-emerald-600/45 bg-white font-normal text-surge-fg hover:border-emerald-600"
                  }`}
                >
                  <Icon name="check" className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{lane.newLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sharp Ruled Narration Bar Anchored Cleanly at Bottom */}
      <div className="w-full rounded-none border border-surge-fg/25 border-l-[3px] border-l-surge-fg bg-surge-containerLow/80 px-4 py-3 text-center lg:mx-auto lg:max-w-2xl lg:py-2.5">
        <JobbyTourSpeech anchor="comparison" text={activeLane.jobbyVoice} />
      </div>
    </section>
  );
}
