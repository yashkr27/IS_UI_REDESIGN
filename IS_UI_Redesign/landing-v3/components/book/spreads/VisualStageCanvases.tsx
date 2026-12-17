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
 * 8 Self-Explanatory Visual SVG & Flowing-Graph Stage Canvases:
 * Minimal text, bold visual metaphors, live animated SVG signal flows,
 * responsive from 360px mobile to 1920px desktop inside one viewport.
 */

export function VisualStage1Rules({ staticMotion }: VisualStageProps) {
  const inputs = [
    { label: "Role", value: "Staff Frontend" },
    { label: "Location", value: "Remote US / Global" },
    { label: "Floor", value: "$185,000 + Equity" },
    { label: "Exclude", value: "Amazon, Meta" },
  ];
  const paths = [
    "M 6 32 C 58 32, 66 95, 118 95",
    "M 6 74 C 58 74, 66 95, 118 95",
    "M 6 116 C 58 116, 66 95, 118 95",
    "M 6 158 C 58 158, 66 95, 118 95",
  ];

  return (
    <div className="grid w-full grid-cols-1 items-center gap-4 md:grid-cols-12">
      {/* Left criteria nodes */}
      <div className="grid grid-cols-2 gap-2 md:col-span-5 md:grid-cols-1">
        {inputs.map((item, idx) => (
          <motion.div
            key={item.label}
            initial={staticMotion ? false : { x: -10, opacity: 0.3 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.3, delay: staticMotion ? 0 : idx * 0.07 }}
            className="flex flex-col items-start gap-0.5 rounded-xl border border-surge-border bg-white px-3 py-2 shadow-soft md:flex-row md:items-center md:justify-between md:gap-2"
          >
            <span className="text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
              {item.label}
            </span>
            <span className="text-xs font-medium text-surge-fg">{item.value}</span>
          </motion.div>
        ))}
      </div>

      {/* Mobile vertical converging SVG signal graph */}
      <div aria-hidden="true" className="flex justify-center md:hidden">
        <svg viewBox="0 0 180 42" fill="none" className="h-10 w-44 overflow-visible">
          {[
            "M 28 2 C 28 22, 90 18, 90 36",
            "M 90 2 L 90 36",
            "M 152 2 C 152 22, 90 18, 90 36",
          ].map((d, idx) => (
            <g key={d}>
              <path d={d} stroke="rgba(10,10,10,0.18)" strokeWidth="1.6" strokeLinecap="round" />
              {!staticMotion ? (
                <circle r="3.2" fill="#059669">
                  <animateMotion
                    dur="1.4s"
                    begin={`${idx * 0.25}s`}
                    repeatCount="indefinite"
                    path={d}
                  />
                </circle>
              ) : null}
            </g>
          ))}
          <circle cx="90" cy="36" r="6" fill="#0A0A0A" />
        </svg>
      </div>

      {/* Center converging SVG signal graph */}
      <div aria-hidden="true" className="hidden md:col-span-2 md:flex md:justify-center">
        <svg viewBox="0 0 124 190" fill="none" className="h-[180px] w-full overflow-visible">
          {paths.map((d, idx) => (
            <g key={d}>
              <path d={d} stroke="rgba(10,10,10,0.16)" strokeWidth="1.6" strokeLinecap="round" />
              {!staticMotion ? (
                <>
                  <path
                    d={d}
                    stroke="#0A0A0A"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    className="signal-flow-in"
                    style={{ animationDelay: `${idx * 0.28}s` }}
                  />
                  <circle r="3.4" fill="#059669">
                    <animateMotion
                      dur="1.5s"
                      begin={`${idx * 0.25}s`}
                      repeatCount="indefinite"
                      path={d}
                    />
                  </circle>
                </>
              ) : null}
            </g>
          ))}
          <circle cx="118" cy="95" r="7" fill="#0A0A0A" />
          <path
            d="M 115 95 L 117.2 97.2 L 121.4 92.6"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Right assembled Target Brief visual card */}
      <div className="rounded-2xl border-2 border-surge-fg bg-white p-4 shadow-medium md:col-span-5">
        <div className="flex items-center justify-between border-b border-surge-border pb-2.5">
          <span className="text-[11px] font-bold uppercase tracking-widest text-surge-fg">
            Target Brief Locked
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
            <Icon name="shield-check" className="h-3.5 w-3.5" />
            Private
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-lg bg-surge-containerLow p-2.5">
            <div className="text-[10px] font-light uppercase tracking-wider text-surge-fg">
              Target
            </div>
            <div className="mt-0.5 font-semibold text-surge-fg">Staff / Lead FE</div>
          </div>
          <div className="rounded-lg bg-surge-containerLow p-2.5">
            <div className="text-[10px] font-light uppercase tracking-wider text-surge-fg">
              Pay Floor
            </div>
            <div className="mt-0.5 font-semibold text-surge-fg">$185k+ Base</div>
          </div>
          <div className="col-span-2 flex items-center justify-between rounded-lg bg-surge-containerLow px-2.5 py-2">
            <span className="text-[11px] font-light text-surge-fg">Encrypted strictly for you</span>
            <span className="font-mono text-[11px] font-semibold text-emerald-700">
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
      {/* Ranked visual role nodes */}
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
              className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                active
                  ? "border-surge-fg bg-white shadow-medium ring-1 ring-surge-fg"
                  : "border-surge-border bg-white/80 hover:border-surge-borderStrong"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-serif text-sm font-semibold ${
                    active ? "bg-surge-fg text-white" : "bg-surge-containerHigh text-surge-fg"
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
              <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-700">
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
            <circle r="3.6" fill="#059669">
              <animateMotion dur="1.1s" repeatCount="indefinite" path="M 60 2 L 60 28" />
            </circle>
          ) : null}
        </svg>
      </div>

      {/* Live connecting arc SVG */}
      <div aria-hidden="true" className="hidden md:col-span-1 md:flex md:justify-center">
        <svg viewBox="0 0 44 120" fill="none" className="h-[110px] w-full overflow-visible">
          <path d="M 2 60 L 42 60" stroke="rgba(10,10,10,0.2)" strokeWidth="1.6" strokeDasharray="3 4" />
          {!staticMotion ? (
            <circle r="3.6" fill="#059669">
              <animateMotion dur="1.2s" repeatCount="indefinite" path="M 2 60 L 42 60" />
            </circle>
          ) : null}
        </svg>
      </div>

      {/* Linked Decision-Maker Contact + Draft pulse */}
      <div className="rounded-2xl border border-surge-borderStrong bg-white p-4 shadow-medium md:col-span-5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-surge-fg">
            Hiring Contact Matched
          </span>
          <Icon name="contacts" className="h-4 w-4 text-emerald-600" />
        </div>
        <div className="mt-2.5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surge-fg text-xs font-bold text-white">
            {selected.contactInitials}
          </div>
          <div>
            <div className="text-sm font-bold text-surge-fg">{selected.contactName}</div>
            <div className="text-xs font-light text-surge-fg">{selected.contactRole}</div>
          </div>
        </div>
        <div className="mt-3 space-y-1 rounded-xl bg-surge-containerLow p-2.5 text-xs">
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
          <span className="font-semibold text-emerald-700">Personalized draft ready</span>
          <span className="font-light text-surge-fg">Human-reviewed</span>
        </div>
      </div>
    </div>
  );
}

export function VisualStage3Alignment({ staticMotion }: VisualStageProps) {
  return (
    <div className="grid w-full grid-cols-1 items-center gap-4 md:grid-cols-12">
      {/* Animated circular SVG score ring + CV scan line */}
      <div className="flex justify-center md:col-span-5">
        <div className="relative flex flex-col items-center rounded-2xl border border-surge-border bg-white px-6 py-4 shadow-medium">
          {!staticMotion ? (
            <motion.div
              aria-hidden="true"
              animate={{ y: [0, 128, 0], opacity: [0, 0.55, 0] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-x-4 top-3 h-0.5 rounded-full bg-gradient-to-r from-transparent via-emerald-600/70 to-transparent"
            />
          ) : null}
          <div className="relative flex h-32 w-32 items-center justify-center">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="42" strokeWidth="7" className="fill-none stroke-surge-containerHigh" />
              <motion.circle
                cx="50"
                cy="50"
                r="42"
                strokeWidth="7"
                strokeLinecap="round"
                className="fill-none stroke-surge-fg"
                initial={{ pathLength: staticMotion ? 0.94 : 0 }}
                animate={{ pathLength: 0.94 }}
                transition={{ duration: staticMotion ? 0 : 0.85, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-surge-fg">94%</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
                Role fit
              </span>
            </div>
          </div>
          <span className="mt-2 text-xs font-medium text-surge-fg">Vercel · Core Platform</span>
        </div>
      </div>

      {/* Live Competency Alignment Bars */}
      <div className="space-y-2.5 md:col-span-7">
        {ALIGNMENT_BARS.map((bar, idx) => (
          <div key={bar.label} className="rounded-xl border border-surge-border bg-white p-3 shadow-soft">
            <div className="mb-1.5 flex items-center justify-between text-xs text-surge-fg">
              <span className="font-semibold">{bar.label}</span>
              <span className="font-mono font-bold text-emerald-700">{bar.pct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surge-containerHigh">
              <motion.div
                className="h-full rounded-full bg-surge-fg"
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
      {/* Before: Generic wireframe */}
      <div className="rounded-2xl border border-dashed border-surge-borderStrong bg-surge-containerLow/80 p-4 md:col-span-5">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-surge-fg">
          Baseline CV
        </span>
        <div className="mt-2.5 space-y-2" aria-hidden="true">
          <div className="h-2.5 w-3/4 rounded-full bg-surge-borderStrong/80" />
          <div className="h-2 w-full rounded-full bg-surge-border" />
          <div className="h-2 w-5/6 rounded-full bg-surge-border" />
          <div className="h-2 w-2/3 rounded-full bg-surge-border" />
        </div>
        <p className="mt-3 text-xs font-light text-surge-fg">
          Impact buried — same generic story sent everywhere
        </p>
      </div>

      {/* Mobile vertical morphing signal bridge */}
      <div aria-hidden="true" className="flex justify-center md:hidden">
        <svg viewBox="0 0 140 36" fill="none" className="h-9 w-36 overflow-visible">
          {["M 32 2 C 32 18, 70 18, 70 34", "M 70 2 L 70 34", "M 108 2 C 108 18, 70 18, 70 34"].map(
            (d, i) => (
              <g key={d}>
                <path d={d} stroke="rgba(10,10,10,0.18)" strokeWidth="1.6" />
                {!staticMotion ? (
                  <circle r="3.2" fill="#059669">
                    <animateMotion dur="1.3s" begin={`${i * 0.22}s`} repeatCount="indefinite" path={d} />
                  </circle>
                ) : null}
              </g>
            ),
          )}
        </svg>
      </div>

      {/* Morphing Signal Bridge */}
      <div aria-hidden="true" className="hidden md:col-span-2 md:flex md:justify-center">
        <svg viewBox="0 0 90 100" fill="none" className="h-24 w-full overflow-visible">
          {["M 4 22 C 36 22, 54 50, 86 50", "M 4 50 L 86 50", "M 4 78 C 36 78, 54 50, 86 50"].map(
            (d, i) => (
              <g key={d}>
                <path d={d} stroke="rgba(10,10,10,0.18)" strokeWidth="1.6" />
                {!staticMotion ? (
                  <circle r="3.2" fill="#059669">
                    <animateMotion
                      dur="1.35s"
                      begin={`${i * 0.25}s`}
                      repeatCount="indefinite"
                      path={d}
                    />
                  </circle>
                ) : null}
              </g>
            ),
          )}
        </svg>
      </div>

      {/* After: Tailored Role-Specific CV */}
      <div className="rounded-2xl border-2 border-surge-fg bg-white p-4 shadow-medium md:col-span-5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-surge-fg">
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
              className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-600/25"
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
        <span className="text-[11px] font-semibold uppercase tracking-widest text-surge-fg">
          Complete Dossier Assembled
        </span>
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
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
            className="flex items-center justify-between gap-2 rounded-xl border border-surge-border bg-white p-3 shadow-soft"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-emerald-600" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" opacity="0.25" />
                <motion.path
                  d="m8.5 12.5 2.5 2.5 4.5-5.5"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: staticMotion ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: staticMotion ? 0 : 0.35, delay: staticMotion ? 0 : idx * 0.12 }}
                />
              </svg>
              <span className="truncate text-xs font-medium text-surge-fg">{item.label}</span>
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
      {/* Full-width animated SVG flight path from Your OK -> Employer Portal */}
      <div className="flex w-full max-w-xl items-center justify-between gap-3 rounded-2xl border border-surge-border bg-white px-4 py-5 shadow-medium sm:px-6">
        <div className="flex flex-col items-center gap-1">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surge-containerLow text-surge-fg ring-1 ring-surge-borderStrong">
            <Icon name="edit-note" className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
            Your OK
          </span>
        </div>

        <div aria-hidden="true" className="relative flex-1">
          <svg viewBox="0 0 260 56" fill="none" className="h-14 w-full overflow-visible">
            <path
              d="M 8 28 C 76 6, 184 50, 252 28"
              stroke="rgba(10,10,10,0.14)"
              strokeWidth="2"
              strokeDasharray="4 5"
            />
            <motion.path
              d="M 8 28 C 76 6, 184 50, 252 28"
              stroke="#0A0A0A"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={{ pathLength: staticMotion ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: staticMotion ? 0 : 0.85, ease: "easeOut" }}
            />
            {!staticMotion ? (
              <circle r="4.5" fill="#059669">
                <animateMotion
                  dur="1.7s"
                  repeatCount="indefinite"
                  path="M 8 28 C 76 6, 184 50, 252 28"
                />
              </circle>
            ) : null}
          </svg>
        </div>

        <div className="flex flex-col items-center gap-1">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surge-fg text-white shadow-medium">
            <Icon name="task-alt" className="h-6 w-6" />
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
            Submitted
          </span>
        </div>
      </div>

      <div className="mt-3 grid w-full max-w-xl grid-cols-3 gap-2 text-center">
        <div className="rounded-xl border border-surge-border bg-white/90 px-2.5 py-2">
          <div className="text-[10px] font-light uppercase text-surge-fg">Portal Form</div>
          <div className="mt-0.5 text-xs font-bold text-surge-fg">Filled by team</div>
        </div>
        <div className="rounded-xl border border-surge-border bg-white/90 px-2.5 py-2">
          <div className="text-[10px] font-light uppercase text-surge-fg">Recruiter Note</div>
          <div className="mt-0.5 text-xs font-bold text-emerald-700">Ready to send</div>
        </div>
        <div className="rounded-xl border border-surge-border bg-white/90 px-2.5 py-2">
          <div className="text-[10px] font-light uppercase text-surge-fg">Timestamp</div>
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
      <div className="flex flex-wrap items-center gap-1.5">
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
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? "bg-surge-fg font-semibold text-white"
                  : "border border-surge-border bg-white text-surge-fg hover:border-surge-fg"
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="space-y-1.5">
        {rows.slice(0, 4).map((row) => (
          <div
            key={row.company}
            className="flex items-center justify-between gap-2 rounded-xl border border-surge-border bg-white px-3.5 py-2 shadow-soft"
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
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                  row.statusTone === "solid"
                    ? "bg-emerald-600 text-white"
                    : row.statusTone === "good"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-surge-containerHigh text-surge-fg"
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
    { count: "18", label: "Applied", sub: "Ramp · Datadog", tone: "bg-surge-containerHigh text-surge-fg" },
    { count: "9", label: "Outreach", sub: "Recruiter replied", tone: "bg-surge-fg text-white" },
    { count: "4", label: "Interviews", sub: "Final round Thu", tone: "bg-emerald-600 text-white" },
    { count: "1", label: "Offer", sub: "$235,000 + equity", tone: "bg-emerald-700 text-white" },
  ];

  return (
    <div className="w-full space-y-3">
      {/* Live flowing SVG progression spline across the 4 funnel milestones */}
      <div aria-hidden="true" className="hidden px-8 sm:block">
        <svg viewBox="0 0 600 28" fill="none" className="h-7 w-full overflow-visible">
          <path d="M 36 14 L 564 14" stroke="rgba(10,10,10,0.14)" strokeWidth="2" strokeDasharray="4 5" />
          <motion.path
            d="M 36 14 L 564 14"
            stroke="#059669"
            strokeWidth="2.2"
            initial={{ pathLength: staticMotion ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: staticMotion ? 0 : 0.9, ease: "easeOut" }}
          />
          {!staticMotion ? (
            <circle r="4.5" fill="#059669">
              <animateMotion dur="2s" repeatCount="indefinite" path="M 36 14 L 564 14" />
            </circle>
          ) : null}
          {[36, 212, 388, 564].map((cx) => (
            <circle key={cx} cx={cx} cy="14" r="5" fill="#0A0A0A" />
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
            className="flex flex-col items-center rounded-2xl border border-surge-border bg-white p-3 text-center shadow-soft"
          >
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-full font-serif text-lg font-bold ${node.tone}`}
            >
              {node.count}
            </span>
            <span className="mt-2 text-xs font-bold uppercase tracking-wider text-surge-fg">
              {node.label}
            </span>
            <span className="mt-0.5 text-[11px] font-light text-surge-fg">{node.sub}</span>
          </motion.div>
        ))}
      </div>

      {/* Preserve canonical stage titles compactly for parity */}
      <div className="hidden items-center justify-between px-1 text-[11px] font-light text-surge-fg sm:flex">
        {TRACK_COLUMNS.map((col) => (
          <span key={col.title}>{col.title}</span>
        ))}
      </div>
    </div>
  );
}
