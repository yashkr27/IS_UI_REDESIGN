"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/components/marketing/Icon";
import {
  ALIGNMENT_BARS,
  DASH_FILTERS,
  DASH_ROWS,
  MATCHED_JOBS,
  PREP_ITEMS,
  TRACK_COLUMNS,
  type DashFilterKey,
} from "@/components/marketing/walkthrough/data";

interface VisualStageProps {
  staticMotion: boolean;
  onUserInteract?: () => void;
}

/**
 * 8 Sharp Architectural Visual SVG & Flowing-Graph Stage Canvases:
 * Zero curved pills or circular badges — razor-sharp drafting frames, chamfered corners,
 * octagonal SVG alignment gauges, rotated-diamond milestones, and square indicators.
 */

export function VisualStage1Rules({ staticMotion }: VisualStageProps) {
  const inputs = [
    { label: "Role", value: "Staff Frontend" },
    { label: "Location", value: "Remote US / Global" },
    { label: "Floor", value: "$185,000 + Equity" },
    { label: "Exclude", value: "Amazon, Meta" },
  ];
  const paths = [
    "M 6 32 L 58 32 L 80 95 L 118 95",
    "M 6 74 L 58 74 L 80 95 L 118 95",
    "M 6 116 L 58 116 L 80 95 L 118 95",
    "M 6 158 L 58 158 L 80 95 L 118 95",
  ];

  return (
    <div className="grid w-full grid-cols-1 items-center gap-3 md:grid-cols-12 md:gap-4">
      {/* Left sharp criteria blocks */}
      <div className="grid grid-cols-2 gap-2 md:col-span-5 md:grid-cols-1">
        {inputs.map((item, idx) => (
          <motion.div
            key={item.label}
            initial={staticMotion ? false : { x: -10, opacity: 0.3 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.3, delay: staticMotion ? 0 : idx * 0.07 }}
            className="flex flex-col items-start gap-0.5 rounded-none border border-surge-fg/25 border-l-2 border-l-surge-fg bg-white px-3 py-2 md:flex-row md:items-center md:justify-between md:gap-2"
          >
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
              {item.label}
            </span>
            <span className="text-xs font-semibold text-surge-fg">{item.value}</span>
          </motion.div>
        ))}
      </div>

      {/* Mobile vertical angular SVG signal graph */}
      <div aria-hidden="true" className="flex justify-center md:hidden">
        <svg viewBox="0 0 180 42" fill="none" className="h-10 w-44 overflow-visible">
          {[
            "M 28 2 L 28 18 L 90 34",
            "M 90 2 L 90 34",
            "M 152 2 L 152 18 L 90 34",
          ].map((d, idx) => (
            <g key={d}>
              <path d={d} stroke="rgba(10,10,10,0.2)" strokeWidth="1.6" />
              {!staticMotion ? (
                <rect x="-3" y="-3" width="6" height="6" fill="#059669">
                  <animateMotion
                    dur="1.4s"
                    begin={`${idx * 0.25}s`}
                    repeatCount="indefinite"
                    path={d}
                  />
                </rect>
              ) : null}
            </g>
          ))}
          <polygon points="90,26 98,34 90,42 82,34" fill="#0A0A0A" />
        </svg>
      </div>

      {/* Desktop angular converging SVG signal graph */}
      <div aria-hidden="true" className="hidden md:col-span-2 md:flex md:justify-center">
        <svg viewBox="0 0 124 190" fill="none" className="h-[180px] w-full overflow-visible">
          {paths.map((d, idx) => (
            <g key={d}>
              <path d={d} stroke="rgba(10,10,10,0.18)" strokeWidth="1.6" />
              {!staticMotion ? (
                <>
                  <path
                    d={d}
                    stroke="#0A0A0A"
                    strokeWidth="2.1"
                    className="signal-flow-in"
                    style={{ animationDelay: `${idx * 0.28}s` }}
                  />
                  <rect x="-3.2" y="-3.2" width="6.4" height="6.4" fill="#059669">
                    <animateMotion
                      dur="1.5s"
                      begin={`${idx * 0.25}s`}
                      repeatCount="indefinite"
                      path={d}
                    />
                  </rect>
                </>
              ) : null}
            </g>
          ))}
          <polygon points="118,86 127,95 118,104 109,95" fill="#0A0A0A" />
          <path
            d="M 115 95 L 117.2 97.2 L 121.4 92.6"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="square"
          />
        </svg>
      </div>

      {/* Right assembled Target Brief architectural docket (notched corner) */}
      <div className="geo-cut-tr geo-hard-shadow-sm rounded-none border-2 border-surge-fg bg-white p-4 md:col-span-5">
        <div className="flex items-center justify-between border-b border-surge-borderStrong pb-2.5">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-surge-fg">
            Target Brief Locked
          </span>
          <span className="inline-flex items-center gap-1 rounded-none border border-emerald-600/40 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-700">
            <Icon name="shield-check" className="h-3.5 w-3.5" />
            Private
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-none border border-surge-border bg-surge-containerLow p-2.5">
            <div className="font-mono text-[10px] font-light uppercase tracking-wider text-surge-fg">
              Target
            </div>
            <div className="mt-0.5 font-semibold text-surge-fg">Staff / Lead FE</div>
          </div>
          <div className="rounded-none border border-surge-border bg-surge-containerLow p-2.5">
            <div className="font-mono text-[10px] font-light uppercase tracking-wider text-surge-fg">
              Pay Floor
            </div>
            <div className="mt-0.5 font-semibold text-surge-fg">$185k+ Base</div>
          </div>
          <div className="col-span-2 flex items-center justify-between rounded-none border border-surge-border bg-surge-containerLow px-2.5 py-2">
            <span className="text-[11px] font-light text-surge-fg">Encrypted strictly for you</span>
            <span className="font-mono text-[11px] font-bold text-emerald-700">
              4 rules active
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function VisualStage2Matches({ staticMotion, onUserInteract }: VisualStageProps) {
  const [selectedId, setSelectedId] = useState<string>(MATCHED_JOBS[0].id);
  const selected = MATCHED_JOBS.find((j) => j.id === selectedId) ?? MATCHED_JOBS[0];

  return (
    <div className="grid w-full grid-cols-1 items-center gap-3 md:grid-cols-12 md:gap-4">
      {/* Ranked sharp role blocks with square monograms */}
      <div className="space-y-2 md:col-span-6">
        {MATCHED_JOBS.map((job) => {
          const active = job.id === selected.id;
          return (
            <button
              key={job.id}
              type="button"
              onClick={() => {
                setSelectedId(job.id);
                onUserInteract?.();
              }}
              className={`flex w-full items-center justify-between gap-2.5 rounded-none border px-3 py-2 text-left transition-all ${
                active
                  ? "border-2 border-surge-fg bg-white geo-hard-shadow-sm"
                  : "border-surge-borderStrong bg-white/85 hover:border-surge-fg"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-none font-serif text-sm font-bold ${
                    active ? "bg-surge-fg text-white" : "border border-surge-fg/25 bg-surge-containerLow text-surge-fg"
                  }`}
                >
                  {job.badge}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-surge-fg sm:text-sm">
                    {job.company}
                  </div>
                  <div className="truncate text-[11px] font-light text-surge-fg">{job.title}</div>
                </div>
              </div>
              <span className="shrink-0 rounded-none border border-emerald-600/40 bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700">
                {job.score}
              </span>
            </button>
          );
        })}
      </div>

      {/* Mobile vertical live connecting signal */}
      <div aria-hidden="true" className="flex justify-center md:hidden">
        <svg viewBox="0 0 120 30" fill="none" className="h-7 w-28 overflow-visible">
          <path d="M 60 2 L 60 28" stroke="rgba(10,10,10,0.2)" strokeWidth="1.8" strokeDasharray="3 4" />
          {!staticMotion ? (
            <rect x="-3.5" y="-3.5" width="7" height="7" transform="rotate(45)" fill="#059669">
              <animateMotion dur="1.1s" repeatCount="indefinite" path="M 60 2 L 60 28" />
            </rect>
          ) : null}
        </svg>
      </div>

      {/* Desktop connecting rail SVG */}
      <div aria-hidden="true" className="hidden md:col-span-1 md:flex md:justify-center">
        <svg viewBox="0 0 44 120" fill="none" className="h-[110px] w-full overflow-visible">
          <path d="M 2 60 L 42 60" stroke="rgba(10,10,10,0.22)" strokeWidth="1.6" strokeDasharray="3 4" />
          {!staticMotion ? (
            <rect x="-3.5" y="-3.5" width="7" height="7" transform="rotate(45)" fill="#059669">
              <animateMotion dur="1.2s" repeatCount="indefinite" path="M 2 60 L 42 60" />
            </rect>
          ) : null}
        </svg>
      </div>

      {/* Linked Decision-Maker Contact Architectural Sheet */}
      <div className="rounded-none border border-surge-fg bg-white p-4 geo-hard-shadow-sm md:col-span-5">
        <div className="flex items-center justify-between border-b border-surge-border pb-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-surge-fg">
            Hiring Contact Matched
          </span>
          <Icon name="contacts" className="h-4 w-4 text-emerald-600" />
        </div>
        <div className="mt-2.5 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-none bg-surge-fg font-mono text-xs font-bold text-white">
            {selected.contactInitials}
          </div>
          <div>
            <div className="text-sm font-bold text-surge-fg">{selected.contactName}</div>
            <div className="text-xs font-light text-surge-fg">{selected.contactRole}</div>
          </div>
        </div>
        <div className="mt-3 space-y-1 rounded-none border border-surge-border bg-surge-containerLow p-2.5 text-xs">
          <div className="flex items-center gap-2 font-mono text-[11px] text-surge-fg">
            <Icon name="link" className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{selected.contactLinkedin}</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-surge-fg">
            <Icon name="mail" className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{selected.contactEmail}</span>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[11px]">
          <span className="font-mono font-bold uppercase tracking-wider text-emerald-700">
            Personalized draft ready
          </span>
          <span className="font-light text-surge-fg">Human-reviewed</span>
        </div>
      </div>
    </div>
  );
}

export function VisualStage3Alignment({ staticMotion }: VisualStageProps) {
  return (
    <div className="grid w-full grid-cols-1 items-center gap-4 md:grid-cols-12">
      {/* Sharp Octagonal SVG Role-Fit Gauge (replaces circular ring!) */}
      <div className="flex justify-center md:col-span-5">
        <div className="relative flex flex-col items-center rounded-none border border-surge-fg bg-white px-6 py-4 geo-hard-shadow-sm">
          {!staticMotion ? (
            <motion.div
              aria-hidden="true"
              animate={{ y: [0, 128, 0], opacity: [0, 0.6, 0] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-x-3 top-3 h-0.5 bg-emerald-600/75"
            />
          ) : null}
          <div className="relative flex h-32 w-32 items-center justify-center">
            <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
              {/* Background sharp octagon track */}
              <polygon
                points="30,8 70,8 92,30 92,70 70,92 30,92 8,70 8,30"
                strokeWidth="6"
                className="fill-none stroke-surge-containerHigh"
              />
              <motion.path
                d="M 30 8 L 70 8 L 92 30 L 92 70 L 70 92 L 30 92 L 8 70 L 8 30 Z"
                strokeWidth="6"
                strokeLinejoin="miter"
                className="fill-none stroke-surge-fg"
                initial={{ pathLength: staticMotion ? 0.94 : 0 }}
                animate={{ pathLength: 0.94 }}
                transition={{ duration: staticMotion ? 0 : 0.85, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-3xl font-bold text-surge-fg">94%</span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
                Role fit
              </span>
            </div>
          </div>
          <span className="mt-2 font-mono text-xs font-semibold text-surge-fg">
            Vercel · Core Platform
          </span>
        </div>
      </div>

      {/* Razor-Sharp Rectangular Competency Meter Bars */}
      <div className="space-y-2.5 md:col-span-7">
        {ALIGNMENT_BARS.map((bar, idx) => (
          <div
            key={bar.label}
            className="rounded-none border border-surge-fg/25 bg-white p-3"
          >
            <div className="mb-1.5 flex items-center justify-between text-xs text-surge-fg">
              <span className="font-semibold">{bar.label}</span>
              <span className="font-mono font-bold text-emerald-700">{bar.pct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-none bg-surge-containerHigh">
              <motion.div
                className="h-full rounded-none bg-surge-fg"
                initial={{ width: staticMotion ? `${bar.pct}%` : "0%" }}
                animate={{ width: `${bar.pct}%` }}
                transition={{
                  duration: staticMotion ? 0 : 0.65,
                  delay: staticMotion ? 0 : idx * 0.12,
                  ease: "easeOut",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function VisualStage4Tailoring({ staticMotion }: VisualStageProps) {
  const tokens = ["React", "REST APIs", "TTFB -41%", "12M DAU"];

  return (
    <div className="grid w-full grid-cols-1 items-center gap-3 md:grid-cols-12">
      {/* Before: Sharp Dashed Generic Wireframe */}
      <div className="rounded-none border border-dashed border-surge-fg/40 bg-surge-containerLow/80 p-4 md:col-span-5">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-surge-fg">
          Baseline CV
        </span>
        <div className="mt-2.5 space-y-2" aria-hidden="true">
          <div className="h-2 w-3/4 bg-surge-borderStrong/80" />
          <div className="h-1.5 w-full bg-surge-border" />
          <div className="h-1.5 w-5/6 bg-surge-border" />
          <div className="h-1.5 w-2/3 bg-surge-border" />
        </div>
        <p className="mt-3 text-xs font-light text-surge-fg">
          Impact buried — same generic story sent everywhere
        </p>
      </div>

      {/* Mobile vertical angular morphing signal bridge */}
      <div aria-hidden="true" className="flex justify-center md:hidden">
        <svg viewBox="0 0 140 36" fill="none" className="h-9 w-36 overflow-visible">
          {["M 32 2 L 32 18 L 70 34", "M 70 2 L 70 34", "M 108 2 L 108 18 L 70 34"].map(
            (d, i) => (
              <g key={d}>
                <path d={d} stroke="rgba(10,10,10,0.2)" strokeWidth="1.6" />
                {!staticMotion ? (
                  <rect x="-3" y="-3" width="6" height="6" fill="#059669">
                    <animateMotion dur="1.3s" begin={`${i * 0.22}s`} repeatCount="indefinite" path={d} />
                  </rect>
                ) : null}
              </g>
            ),
          )}
        </svg>
      </div>

      {/* Desktop angular morphing signal bridge */}
      <div aria-hidden="true" className="hidden md:col-span-2 md:flex md:justify-center">
        <svg viewBox="0 0 90 100" fill="none" className="h-24 w-full overflow-visible">
          {["M 4 22 L 40 22 L 60 50 L 86 50", "M 4 50 L 86 50", "M 4 78 L 40 78 L 60 50 L 86 50"].map(
            (d, i) => (
              <g key={d}>
                <path d={d} stroke="rgba(10,10,10,0.2)" strokeWidth="1.6" />
                {!staticMotion ? (
                  <rect x="-3" y="-3" width="6" height="6" fill="#059669">
                    <animateMotion
                      dur="1.35s"
                      begin={`${i * 0.25}s`}
                      repeatCount="indefinite"
                      path={d}
                    />
                  </rect>
                ) : null}
              </g>
            ),
          )}
        </svg>
      </div>

      {/* After: Sharp Notched Tailored Role-Specific CV */}
      <div className="geo-cut-tr geo-hard-shadow-sm rounded-none border-2 border-surge-fg bg-white p-4 md:col-span-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-surge-fg">
            Tailored for Vercel
          </span>
          <Icon name="verified" className="h-4 w-4 text-emerald-600" />
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {tokens.map((tok, i) => (
            <motion.span
              key={tok}
              initial={staticMotion ? false : { scale: 0.85, opacity: 0.2 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, delay: staticMotion ? 0 : i * 0.08 }}
              className="rounded-none border border-emerald-600/35 border-l-2 border-l-emerald-600 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-800"
            >
              ✓ {tok}
            </motion.span>
          ))}
        </div>
        <p className="mt-3 text-xs font-normal leading-relaxed text-surge-fg">
          Your real experience reshaped to mirror this role’s exact priorities
        </p>
      </div>
    </div>
  );
}

export function VisualStage5HumanCheck({ staticMotion }: VisualStageProps) {
  return (
    <div className="w-full space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-surge-fg">
          Complete Dossier Assembled
        </span>
        <span className="rounded-none border border-emerald-600/40 border-l-[3px] border-l-emerald-600 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
          Human quality checked
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {PREP_ITEMS.map((item, idx) => (
          <motion.div
            key={item.label}
            initial={staticMotion ? false : { y: 8, opacity: 0.4 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.28, delay: staticMotion ? 0 : idx * 0.1 }}
            className="flex items-center justify-between gap-2 rounded-none border border-surge-fg/25 bg-white p-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-emerald-600" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" stroke="currentColor" strokeWidth="1.75" opacity="0.35" />
                <motion.path
                  d="m7.5 12.5 3 3 6-6.5"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="square"
                  initial={{ pathLength: staticMotion ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: staticMotion ? 0 : 0.35, delay: staticMotion ? 0 : idx * 0.12 }}
                />
              </svg>
              <span className="truncate text-xs font-semibold text-surge-fg">{item.label}</span>
            </div>
            <span className="shrink-0 font-mono text-[10px] font-light text-surge-fg">
              {item.meta}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function VisualStage6Submission({ staticMotion }: VisualStageProps) {
  return (
    <div className="flex w-full flex-col items-center">
      {/* Sharp Architectural Flight Path from Your OK -> Employer Portal */}
      <div className="flex w-full max-w-xl items-center justify-between gap-3 rounded-none border border-surge-fg bg-white px-4 py-5 geo-hard-shadow-sm sm:px-6">
        <div className="flex flex-col items-center gap-1.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-none border border-surge-fg bg-surge-containerLow text-surge-fg">
            <Icon name="edit-note" className="h-5 w-5" />
          </div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-surge-fg">
            Your OK
          </span>
        </div>

        <div aria-hidden="true" className="relative flex-1">
          <svg viewBox="0 0 260 56" fill="none" className="h-14 w-full overflow-visible">
            <path
              d="M 8 28 L 78 14 L 182 42 L 252 28"
              stroke="rgba(10,10,10,0.16)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <motion.path
              d="M 8 28 L 78 14 L 182 42 L 252 28"
              stroke="#0A0A0A"
              strokeWidth="2.2"
              initial={{ pathLength: staticMotion ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: staticMotion ? 0 : 0.85, ease: "easeOut" }}
            />
            <rect x="74" y="10" width="8" height="8" transform="rotate(45 78 14)" fill="#0A0A0A" />
            <rect x="178" y="38" width="8" height="8" transform="rotate(45 182 42)" fill="#0A0A0A" />
            {!staticMotion ? (
              <rect x="-4.5" y="-4.5" width="9" height="9" transform="rotate(45)" fill="#059669">
                <animateMotion
                  dur="1.7s"
                  repeatCount="indefinite"
                  path="M 8 28 L 78 14 L 182 42 L 252 28"
                />
              </rect>
            ) : null}
          </svg>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <div className="geo-chamfer-sm flex h-12 w-12 items-center justify-center rounded-none bg-surge-fg text-white">
            <Icon name="task-alt" className="h-6 w-6" />
          </div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-surge-fg">
            Submitted
          </span>
        </div>
      </div>

      <div className="mt-3 grid w-full max-w-xl grid-cols-3 divide-x divide-surge-borderStrong border border-surge-borderStrong bg-white text-center">
        <div className="px-2.5 py-2">
          <div className="font-mono text-[10px] font-light uppercase text-surge-fg">Portal Form</div>
          <div className="mt-0.5 text-xs font-bold text-surge-fg">Filled by team</div>
        </div>
        <div className="px-2.5 py-2">
          <div className="font-mono text-[10px] font-light uppercase text-surge-fg">Recruiter Note</div>
          <div className="mt-0.5 text-xs font-bold text-emerald-700">Ready to send</div>
        </div>
        <div className="px-2.5 py-2">
          <div className="font-mono text-[10px] font-light uppercase text-surge-fg">Timestamp</div>
          <div className="mt-0.5 font-mono text-xs font-bold text-surge-fg">Today 09:42</div>
        </div>
      </div>
    </div>
  );
}

export function VisualStage7Dashboard({ onUserInteract }: VisualStageProps) {
  const [filter, setFilter] = useState<DashFilterKey>("all");
  const rows = DASH_ROWS.filter((r) => filter === "all" || r.category === filter);

  return (
    <div className="w-full space-y-2.5">
      {/* Sharp Connected Segmented Filter Strip (Zero Pills!) */}
      <div className="inline-flex flex-wrap divide-x divide-surge-fg/25 border border-surge-fg/35 bg-white">
        {DASH_FILTERS.map((tab) => {
          const count =
            tab.key === "all"
              ? DASH_ROWS.length
              : DASH_ROWS.filter((r) => r.category === tab.key).length;
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setFilter(tab.key);
                onUserInteract?.();
              }}
              aria-pressed={active}
              className={`rounded-none px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider ${
                active
                  ? "bg-surge-fg font-bold text-white"
                  : "bg-white font-medium text-surge-fg hover:bg-surge-containerLow"
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="divide-y divide-surge-borderStrong border border-surge-fg/25 bg-white">
        {rows.slice(0, 4).map((row) => (
          <div
            key={row.company}
            className="flex items-center justify-between gap-2 px-3.5 py-2"
          >
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-surge-fg sm:text-sm">
                {row.company}
              </div>
              <div className="truncate text-[11px] font-light text-surge-fg">{row.role}</div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden font-mono text-[11px] font-semibold text-emerald-700 sm:inline">
                {row.score}
              </span>
              <span
                className={`rounded-none px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                  row.statusTone === "solid"
                    ? "bg-emerald-600 text-white"
                    : row.statusTone === "good"
                      ? "border border-emerald-600/40 bg-emerald-50 text-emerald-800"
                      : "border border-surge-borderStrong bg-surge-containerLow text-surge-fg"
                }`}
              >
                {row.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function VisualStage8Interviews({ staticMotion }: VisualStageProps) {
  const nodes = [
    { count: "18", label: "Applied", sub: "Ramp · Datadog", tone: "border border-surge-fg bg-surge-containerLow text-surge-fg" },
    { count: "9", label: "Outreach", sub: "Recruiter replied", tone: "bg-surge-fg text-white" },
    { count: "4", label: "Interviews", sub: "Final round Thu", tone: "bg-emerald-600 text-white" },
    { count: "1", label: "Offer", sub: "$235,000 + equity", tone: "bg-emerald-700 text-white" },
  ];

  return (
    <div className="w-full space-y-3">
      {/* Live Straight Architectural Spline with Rotated-Diamond Milestones */}
      <div aria-hidden="true" className="hidden px-8 sm:block">
        <svg viewBox="0 0 600 28" fill="none" className="h-7 w-full overflow-visible">
          <path d="M 36 14 L 564 14" stroke="rgba(10,10,10,0.16)" strokeWidth="2" strokeDasharray="5 4" />
          <motion.path
            d="M 36 14 L 564 14"
            stroke="#059669"
            strokeWidth="2.2"
            initial={{ pathLength: staticMotion ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: staticMotion ? 0 : 0.9, ease: "easeOut" }}
          />
          {!staticMotion ? (
            <rect x="-4.5" y="-4.5" width="9" height="9" transform="rotate(45)" fill="#059669">
              <animateMotion dur="2s" repeatCount="indefinite" path="M 36 14 L 564 14" />
            </rect>
          ) : null}
          {[36, 212, 388, 564].map((cx) => (
            <rect key={cx} x={cx - 4.5} y={9.5} width="9" height="9" transform={`rotate(45 ${cx} 14)`} fill="#0A0A0A" />
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {nodes.map((node, idx) => (
          <motion.div
            key={node.label}
            initial={staticMotion ? false : { y: 10, opacity: 0.3 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, delay: staticMotion ? 0 : idx * 0.08 }}
            className="flex flex-col items-center rounded-none border border-surge-fg/25 bg-white p-3 text-center"
          >
            <span
              className={`my-1 flex h-9 w-9 rotate-45 items-center justify-center rounded-none font-mono text-sm font-bold ${node.tone}`}
            >
              <span className="-rotate-45">{node.count}</span>
            </span>
            <span className="mt-2 font-mono text-xs font-bold uppercase tracking-wider text-surge-fg">
              {node.label}
            </span>
            <span className="mt-0.5 text-[11px] font-light text-surge-fg">{node.sub}</span>
          </motion.div>
        ))}
      </div>

      <div className="hidden items-center justify-between px-1 font-mono text-[10px] font-light uppercase tracking-wider text-surge-fg sm:flex">
        {TRACK_COLUMNS.map((col) => (
          <span key={col.title}>{col.title}</span>
        ))}
      </div>
    </div>
  );
}
