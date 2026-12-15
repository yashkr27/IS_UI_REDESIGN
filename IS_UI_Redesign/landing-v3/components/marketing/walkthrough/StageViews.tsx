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
  SENIORITY_OPTIONS,
  TRACK_COLUMNS,
  type DashFilterKey,
} from "@/components/marketing/walkthrough/data";

function ComingSoonPill() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-surge-border px-2 py-0.5 text-label-caps font-medium uppercase tracking-wider text-surge-muted">
      Coming soon
    </span>
  );
}

function StageHeader({
  kicker,
  title,
  trailing,
}: {
  kicker: string;
  title: string;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <span className="text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
          {kicker}
        </span>
        <h3 className="mt-1 font-serif text-xl font-normal tracking-tight text-surge-fg sm:text-2xl">
          {title}
        </h3>
      </div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>
  );
}

function Pill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "good" | "solid";
}) {
  const tones = {
    neutral: "bg-surge-containerHigh text-surge-fg",
    solid: "bg-emerald-600 text-white",
    good: "bg-emerald-100 text-emerald-800",
  } as const;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-label-caps font-semibold uppercase tracking-wider ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/* ── Stage 1: Layered Target Profile Sheet + SVG Criteria Connections ───── */

export function PreferencesStage({
  active,
  staticMotion,
  onNext,
}: {
  active: boolean;
  staticMotion: boolean;
  onNext: () => void;
}) {
  const [seniority, setSeniority] = useState<string>(SENIORITY_OPTIONS[0]);

  const criteriaItems = [
    { label: "Target Job Titles", value: "Staff / Lead Frontend Engineer" },
    { label: "Work Modality", value: "Remote (US / Global Anywhere)" },
    { label: "Minimum Compensation", value: "$185,000 + Equity Base" },
    {
      label: "Exclude Organizations / Workplaces",
      value: "Amazon, Meta, Legacy Defense, Contract Agency",
    },
  ];

  return (
    <div className="flex w-full flex-col">
      <StageHeader
        kicker="Stage 01 / Target Profile"
        title="Define your dream career parameters"
        trailing={<span className="text-body-sm font-light text-surge-fg">Step 1 of 8</span>}
      />

      <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
        {/* Left: Criteria inputs & local illustrative selector */}
        <div className="space-y-3 lg:col-span-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-surge-border bg-surge-surface p-3.5 shadow-soft">
              <label
                htmlFor="walkthrough-field-target-job-titles"
                className="block text-label-caps font-semibold uppercase tracking-wider text-surge-muted"
              >
                Target Job Titles
              </label>
              <input
                id="walkthrough-field-target-job-titles"
                type="text"
                readOnly
                defaultValue="Staff / Lead Frontend Engineer"
                className="mt-1.5 w-full rounded-lg bg-surge-containerLow px-2.5 py-2 text-xs font-medium text-surge-fg outline-none focus:ring-1 focus:ring-surge-fg"
              />
            </div>

            <div className="rounded-xl border border-surge-border bg-surge-surface p-3.5 shadow-soft">
              <label
                htmlFor="walkthrough-field-seniority-depth"
                className="block text-label-caps font-semibold uppercase tracking-wider text-surge-muted"
              >
                Seniority Depth
              </label>
              <select
                id="walkthrough-field-seniority-depth"
                aria-label="Seniority Depth (illustrative selector)"
                value={seniority}
                onChange={(e) => setSeniority(e.target.value)}
                className="mt-1.5 w-full rounded-lg bg-surge-containerLow px-3 py-2 text-body-sm font-medium text-surge-fg outline-none focus:ring-1 focus:ring-surge-fg"
              >
                {SENIORITY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl border border-surge-border bg-surge-surface p-3.5 shadow-soft">
              <label
                htmlFor="walkthrough-field-work-modality"
                className="block text-label-caps font-semibold uppercase tracking-wider text-surge-muted"
              >
                Work Modality
              </label>
              <input
                id="walkthrough-field-work-modality"
                type="text"
                readOnly
                defaultValue="Remote (US / Global Anywhere)"
                className="mt-1.5 w-full rounded-lg bg-surge-containerLow px-2.5 py-2 text-xs font-medium text-surge-fg outline-none focus:ring-1 focus:ring-surge-fg"
              />
            </div>

            <div className="rounded-xl border border-surge-border bg-surge-surface p-3.5 shadow-soft">
              <label
                htmlFor="walkthrough-field-minimum-compensation"
                className="block text-label-caps font-semibold uppercase tracking-wider text-surge-muted"
              >
                Minimum Compensation
              </label>
              <input
                id="walkthrough-field-minimum-compensation"
                type="text"
                readOnly
                defaultValue="$185,000 + Equity Base"
                className="mt-1.5 w-full rounded-lg bg-surge-containerLow px-3 py-2 text-body-sm font-medium text-surge-fg outline-none focus:ring-1 focus:ring-surge-fg"
              />
            </div>
          </div>

          <div className="rounded-xl border border-surge-border bg-surge-surface p-3.5 shadow-soft">
            <label
              htmlFor="walkthrough-field-exclude-organizations"
              className="block text-label-caps font-semibold uppercase tracking-wider text-surge-muted"
            >
              Exclude Organizations / Workplaces
            </label>
            <input
              id="walkthrough-field-exclude-organizations"
              type="text"
              readOnly
              defaultValue="Amazon, Meta, Legacy Defense, Contract Agency"
              className="mt-1.5 w-full rounded-lg bg-surge-containerLow px-3 py-2 text-body-sm font-medium text-surge-fg outline-none focus:ring-1 focus:ring-surge-fg"
            />
          </div>
        </div>

        {/* Center SVG connecting criteria into the assembled target profile sheet */}
        <div aria-hidden="true" className="hidden lg:col-span-1 lg:flex lg:justify-center">
          <svg viewBox="0 0 44 180" fill="none" className="h-44 w-11 overflow-visible">
            {[24, 62, 100, 138, 162].map((y, idx) => (
              <motion.path
                key={y}
                d={`M 2 ${y} C 22 ${y}, 22 90, 42 90`}
                stroke="rgba(10, 10, 10, 0.28)"
                strokeWidth="1.5"
                strokeLinecap="round"
                initial={{ pathLength: staticMotion ? 1 : 0 }}
                animate={{ pathLength: active || staticMotion ? 1 : 0 }}
                transition={{ duration: staticMotion ? 0 : 0.45, delay: staticMotion ? 0 : idx * 0.06 }}
              />
            ))}
            <circle cx="42" cy="90" r="3.5" fill="#0A0A0A" />
          </svg>
        </div>

        {/* Right: Layered paper Target Profile sheet */}
        <div className="relative lg:col-span-4" style={{ perspective: "900px" }}>
          <div
            aria-hidden="true"
            className="absolute inset-x-3 -bottom-2 top-3 rounded-2xl border border-surge-border bg-surge-containerLow"
          />
          <motion.div
            initial={staticMotion ? false : { y: 10, rotateY: -4 }}
            animate={staticMotion ? undefined : { y: active ? 0 : 8, rotateY: active ? 0 : -4 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="relative rounded-2xl border border-surge-borderStrong bg-surge-surface p-5 shadow-medium"
          >
            <div className="flex items-center justify-between border-b border-surge-border pb-3">
              <span className="text-label-caps font-semibold uppercase tracking-widest text-surge-fg">
                Target Profile Brief
              </span>
              <span className="rounded-full bg-surge-containerLow px-2.5 py-0.5 text-[11px] font-medium text-surge-muted">
                5 rules locked
              </span>
            </div>
            <dl className="mt-3.5 space-y-2.5 text-body-sm">
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-surge-muted">Level</dt>
                <dd className="font-semibold text-surge-fg">{seniority}</dd>
              </div>
              {criteriaItems.slice(0, 3).map((item) => (
                <div key={item.label}>
                  <dt className="text-[11px] uppercase tracking-wider text-surge-muted">
                    {item.label}
                  </dt>
                  <dd className="font-medium text-surge-fg">{item.value}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </div>
      </div>

      <div className="mt-5 flex flex-col items-start justify-between gap-3 border-t border-surge-border pt-4 sm:flex-row sm:items-center">
        <span className="inline-flex items-center gap-1.5 text-body-sm text-surge-muted">
          <Icon name="shield-check" className="h-[18px] w-[18px] text-emerald-700" />
          Encrypted strictly for you — never sold, never shared
        </span>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-full bg-surge-fg px-space-lg py-2.5 text-label-md font-medium text-white transition-all hover:-translate-y-0.5 hover:opacity-90 active:scale-[0.98]"
        >
          Save &amp; Match Jobs
          <Icon name="arrow-forward" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/* ── Stage 2: Ranked Layered Job Cards + SVG Connector to Outreach ──────── */

export function MatchedJobsStage({
  active,
  staticMotion,
  onNext,
  onSelectRole,
}: {
  active: boolean;
  staticMotion: boolean;
  onNext: () => void;
  onSelectRole?: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(MATCHED_JOBS[0].id);
  const selectedJob = MATCHED_JOBS.find((j) => j.id === selectedId) ?? MATCHED_JOBS[0];

  return (
    <div className="flex w-full flex-col">
      <StageHeader
        kicker="Stage 02 / Matched roles"
        title="Verified matches + recruiter contacts"
        trailing={<Pill>Updated 8m ago</Pill>}
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Ranked stack of matched role cards */}
        <div className="space-y-2.5 lg:col-span-7">
          {MATCHED_JOBS.map((job, idx) => {
            const isSelected = job.id === selectedJob.id;
            return (
              <motion.div
                key={job.title}
                animate={
                  staticMotion
                    ? undefined
                    : {
                        x: isSelected ? 6 : 0,
                        scale: isSelected ? 1.01 : 0.99,
                      }
                }
                transition={{ duration: 0.25 }}
                className={`rounded-xl border p-4 transition-colors ${
                  isSelected
                    ? "border-surge-fg bg-surge-surface shadow-medium"
                    : "border-surge-border bg-surge-containerLow/80 hover:bg-surge-surface"
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(job.id);
                      onSelectRole?.();
                    }}
                    className="flex flex-1 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg rounded-lg"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-serif font-semibold ${
                        isSelected
                          ? "bg-surge-fg text-white"
                          : "bg-surge-containerHigh text-surge-fg"
                      }`}
                      aria-hidden="true"
                    >
                      {job.badge}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-body-md font-semibold text-surge-fg">
                          {job.title}
                        </span>
                        <span className="rounded-full bg-surge-surface px-2 py-0.5 text-label-caps font-semibold uppercase text-surge-muted ring-1 ring-surge-border">
                          {job.tag}
                        </span>
                      </div>
                      <div className="mt-0.5 text-body-sm font-light text-surge-fg">{job.meta}</div>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                    <div className="text-right">
                      <div className="text-headline-sm font-bold text-surge-fg">{job.score}</div>
                      <div className="text-label-caps uppercase text-surge-muted">
                        #{idx + 1} Match
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onNext}
                      className={`rounded-full px-4 py-2 text-label-md font-medium transition-opacity ${
                        isSelected
                          ? "bg-surge-fg text-white hover:opacity-90"
                          : "bg-surge-containerHigh text-surge-fg hover:opacity-80"
                      }`}
                    >
                      Analyze
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* SVG connector + Recruiter Intelligence & Personalized Outreach */}
        <div className="space-y-3 lg:col-span-5">
          <div className="rounded-xl border border-surge-border bg-surge-surface p-4 shadow-soft">
            <div className="mb-2.5 flex items-center justify-between">
              <div>
                <span className="text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
                  Recruiter intelligence
                </span>
                <h4 className="mt-0.5 text-body-md font-semibold text-surge-fg">
                  Warm outreach contacts found
                </h4>
              </div>
              <Icon name="contacts" className="h-5 w-5 text-emerald-700" />
            </div>
            <div className="mb-2.5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surge-containerHigh text-sm font-semibold text-surge-fg">
                {selectedJob.contactInitials}
              </div>
              <div>
                <div className="text-body-sm font-semibold text-surge-fg">
                  {selectedJob.contactName}
                </div>
                <div className="text-xs text-surge-muted">{selectedJob.contactRole}</div>
              </div>
            </div>
            <div className="space-y-1 text-body-sm">
              <div className="flex items-center gap-2 text-surge-muted">
                <Icon name="link" className="h-4 w-4 shrink-0" />
                <span className="text-surge-fg">{selectedJob.contactLinkedin}</span>
              </div>
              <div className="flex items-center gap-2 text-surge-muted">
                <Icon name="mail" className="h-4 w-4 shrink-0" />
                <span className="text-surge-fg">{selectedJob.contactEmail}</span>
              </div>
            </div>
          </div>

          {/* Animated SVG bridge line between contact card and draft card */}
          <div aria-hidden="true" className="flex justify-center">
            <svg viewBox="0 0 24 20" className="h-4 w-6" fill="none">
              <motion.path
                d="M 12 0 L 12 20"
                stroke="rgba(10, 10, 10, 0.3)"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                initial={{ pathLength: staticMotion ? 1 : 0 }}
                animate={{ pathLength: active || staticMotion ? 1 : 0 }}
                transition={{ duration: staticMotion ? 0 : 0.35 }}
              />
            </svg>
          </div>

          <div className="rounded-xl border border-surge-border bg-surge-containerLow p-4 shadow-soft">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <span className="text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
                  Personalized outreach
                </span>
                <h4 className="mt-0.5 text-body-md font-semibold text-surge-fg">
                  Cold email ready to review
                </h4>
              </div>
              <Icon name="edit-note" className="h-5 w-5 text-surge-fg" />
            </div>
            <p className="mb-3 text-body-sm font-light leading-relaxed text-surge-fg">
              {selectedJob.outreachDraft}
            </p>
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-caps font-semibold uppercase tracking-widest text-emerald-700">
                Human-reviewed draft
              </span>
              <button
                type="button"
                onClick={onNext}
                className="rounded-full bg-surge-fg px-4 py-1.5 text-label-md font-medium text-white transition-opacity hover:opacity-90"
              >
                Review &amp; Tailor
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Stage 3: CV Sheet Scanner + Animated SVG Score Arc & Alignment Bars ── */

export function CvAnalyzerStage({
  active,
  staticMotion,
  onNext,
}: {
  active: boolean;
  staticMotion: boolean;
  onNext: () => void;
}) {
  return (
    <div className="flex w-full flex-col">
      <StageHeader
        kicker="Stage 03 / Deep Alignment"
        title="ATS & competency alignment score"
        trailing={<span className="text-body-sm text-surge-muted">Target: Vercel Core Platform</span>}
      />

      <div className="grid grid-cols-1 items-center gap-5 rounded-2xl border border-surge-border bg-surge-containerLow/75 p-4 sm:p-5 md:grid-cols-12">
        {/* Left: Scanned CV Sheet + Animated SVG Score Ring */}
        <div className="flex flex-col items-center justify-center md:col-span-5">
          <div className="relative flex flex-col items-center rounded-2xl border border-surge-border bg-surge-surface px-7 py-6 shadow-medium">
            {/* Subtle scanning beam across the CV card when active */}
            {!staticMotion && active ? (
              <motion.div
                aria-hidden="true"
                initial={{ y: 0, opacity: 0 }}
                animate={{ y: [0, 150, 0], opacity: [0, 0.55, 0] }}
                transition={{ duration: 2.2, ease: "easeInOut" }}
                className="pointer-events-none absolute inset-x-4 top-4 h-0.5 rounded-full bg-gradient-to-r from-transparent via-surge-fg/40 to-transparent"
              />
            ) : null}

            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  strokeWidth="7"
                  className="fill-none stroke-surge-containerHigh"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="42"
                  strokeWidth="7"
                  strokeLinecap="round"
                  className="fill-none stroke-surge-fg"
                  initial={{ pathLength: staticMotion ? 0.94 : 0 }}
                  animate={{ pathLength: active || staticMotion ? 0.94 : 0 }}
                  transition={{ duration: staticMotion ? 0 : 0.85, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-surge-fg">94%</span>
                <span className="text-label-caps uppercase text-surge-muted">Total match</span>
              </div>
            </div>
            <p className="mt-3 text-body-sm font-medium text-surge-muted">
              Strong match for this role
            </p>
          </div>
        </div>

        {/* Right: Competency Alignment Bars */}
        <div className="space-y-4 md:col-span-7">
          {ALIGNMENT_BARS.map((bar, idx) => (
            <div key={bar.label} className="rounded-xl bg-surge-surface p-3.5 shadow-soft">
              <div className="mb-1.5 flex justify-between text-body-sm text-surge-fg">
                <span className="font-medium">{bar.label}</span>
                <span className="font-semibold">{bar.pct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-surge-containerHigh">
                <motion.div
                  className="h-full rounded-full bg-surge-fg"
                  initial={{ width: staticMotion ? `${bar.pct}%` : "0%" }}
                  animate={{ width: active || staticMotion ? `${bar.pct}%` : "0%" }}
                  transition={{
                    duration: staticMotion ? 0 : 0.65,
                    delay: staticMotion ? 0 : idx * 0.1,
                    ease: "easeOut",
                  }}
                />
              </div>
            </div>
          ))}
          <div className="pt-1">
            <button
              type="button"
              onClick={onNext}
              className="w-full rounded-full bg-surge-fg py-2.5 text-center text-label-md font-medium text-white shadow-soft transition-all hover:-translate-y-0.5 hover:opacity-90"
            >
              Review role-tailored CV version →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Stage 4: Layered Before/After Paper Comparison + Keyword Highlights ── */

export function TailoredCvStage({
  active,
  staticMotion,
  onNext,
}: {
  active: boolean;
  staticMotion: boolean;
  onNext: () => void;
}) {
  const [focusView, setFocusView] = useState<"split" | "tailored">("split");

  return (
    <div className="flex w-full flex-col">
      <StageHeader
        kicker="Stage 04 / CV Tailoring"
        title="Side-by-side narrative alignment"
        trailing={
          <div className="inline-flex rounded-full border border-surge-border bg-surge-containerLow p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setFocusView("split")}
              aria-pressed={focusView === "split"}
              className={`rounded-full px-3 py-1 font-medium transition-colors ${
                focusView === "split"
                  ? "bg-surge-surface text-surge-fg shadow-soft"
                  : "text-surge-muted hover:text-surge-fg"
              }`}
            >
              Compare
            </button>
            <button
              type="button"
              onClick={() => setFocusView("tailored")}
              aria-pressed={focusView === "tailored"}
              className={`rounded-full px-3 py-1 font-medium transition-colors ${
                focusView === "tailored"
                  ? "bg-surge-surface text-surge-fg shadow-soft"
                  : "text-surge-muted hover:text-surge-fg"
              }`}
            >
              Tailored view
            </button>
          </div>
        }
      />

      <div
        className={`grid grid-cols-1 gap-space-md ${
          focusView === "split" ? "md:grid-cols-2" : "md:grid-cols-1"
        }`}
      >
        {/* Baseline CV sheet */}
        <motion.div
          layout={!staticMotion}
          className={`flex flex-col justify-between rounded-2xl border border-dashed border-surge-borderStrong bg-surge-containerLow p-4 sm:p-5 ${
            focusView === "tailored" ? "hidden" : ""
          }`}
        >
          <div>
            <div className="mb-2 text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
              Original baseline CV
            </div>
            <h4 className="mb-2.5 text-headline-sm font-medium text-surge-fg">
              Senior Frontend Engineer
            </h4>
            <p className="mb-3.5 text-body-sm font-light leading-relaxed text-surge-fg">
              “Built React components and web apps; worked with backend teams on REST APIs —
              improved site speed (TTFB down ~40%, ~12M daily users) and helped close a ~$1.4M
              enterprise deal”
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-surge-surface p-2.5 text-body-sm text-surge-muted">
            <Icon name="info" className="h-4 w-4 shrink-0" />
            Impact buried, not aimed at this role
          </div>
        </motion.div>

        {/* Role-Tailored CV sheet */}
        <motion.div
          layout={!staticMotion}
          className="flex flex-col justify-between rounded-2xl bg-surge-surface p-4 shadow-medium ring-2 ring-surge-fg sm:p-5"
        >
          <div>
            <div className="mb-2 flex items-center justify-between">
              <div className="text-label-caps font-bold uppercase tracking-widest text-surge-fg">
                For: Staff Platform Architect, Vercel
              </div>
              <Icon name="verified" className="h-[18px] w-[18px] text-emerald-700" />
            </div>
            <p className="mb-3.5 text-body-sm leading-relaxed text-surge-fg">
              “Built{" "}
              <span className="border-b-2 border-surge-fg/40 font-semibold">React</span> components
              and web apps; worked with backend teams on{" "}
              <span className="border-b-2 border-surge-fg/40 font-semibold">REST APIs</span> —
              improved site speed across 12M DAU, cutting{" "}
              <span className="border-b-2 border-surge-fg/40 font-semibold">TTFB</span> by 41%, and
              helped close a ~$1.4M enterprise deal”
            </p>
          </div>
          <div className="flex flex-col gap-2 rounded-lg bg-surge-containerLow p-2.5 text-body-sm text-surge-fg sm:flex-row sm:items-center sm:justify-between">
            <motion.span
              initial={staticMotion ? false : { opacity: 0.4 }}
              animate={{ opacity: active || staticMotion ? 1 : 0.4 }}
              transition={{ duration: 0.35 }}
              className="font-semibold text-emerald-700"
            >
              ✓ Keywords matched: React, REST APIs, TTFB
            </motion.span>
            <button
              type="button"
              onClick={onNext}
              className="shrink-0 self-start rounded-full bg-surge-fg px-3.5 py-1 text-label-caps uppercase text-white sm:self-auto"
            >
              Select
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ── Stage 5: 4 Dossier Sheets Assembling with Sequential SVG Ticks ─────── */

export function AppPrepStage({
  active,
  staticMotion,
  onEdit,
  onNext,
}: {
  active: boolean;
  staticMotion: boolean;
  onEdit: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex w-full flex-col">
      <StageHeader
        kicker="Stage 05 / Assembly"
        title="Application ready for your review"
        trailing={<Pill tone="good">Human quality checked</Pill>}
      />

      <div className="rounded-2xl border border-surge-border bg-surge-containerLow/80 p-4">
        <div className="space-y-2.5">
          {PREP_ITEMS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={staticMotion ? false : { y: 12 }}
              animate={staticMotion ? undefined : { y: active ? 0 : 8 }}
              transition={{ duration: 0.3, delay: staticMotion ? 0 : idx * 0.08 }}
              className="flex flex-col gap-1 rounded-xl border border-surge-border bg-surge-surface p-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="inline-flex items-center gap-3 text-body-sm font-medium text-surge-fg">
                <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-emerald-600" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" opacity="0.25" />
                  <motion.path
                    d="m8.5 12.5 2.5 2.5 4.5-5.5"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: staticMotion ? 1 : 0 }}
                    animate={{ pathLength: active || staticMotion ? 1 : 0 }}
                    transition={{ duration: staticMotion ? 0 : 0.32, delay: staticMotion ? 0 : idx * 0.12 }}
                  />
                </svg>
                {item.label}
                {item.comingSoon ? <ComingSoonPill /> : null}
              </span>
              <span className="font-mono text-body-sm text-surge-muted sm:pl-6">{item.meta}</span>
            </motion.div>
          ))}
        </div>

        <div className="flex flex-col items-stretch justify-end gap-3 pt-5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onEdit}
            className="rounded-full bg-surge-containerHigh px-space-md py-2.5 text-label-md font-medium text-surge-fg transition-colors hover:bg-surge-borderStrong"
          >
            Edit dossier
          </button>
          <button
            type="button"
            onClick={onNext}
            className="rounded-full bg-surge-fg px-space-xl py-2.5 text-label-md font-medium text-white shadow-soft transition-all hover:-translate-y-0.5 hover:opacity-90"
          >
            Approve — we apply for you →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Stage 6: Paper Packet Travel Along SVG Delivery Path -> Check Seal ─── */

export function SubmissionStage({
  active,
  staticMotion,
  onNext,
}: {
  active: boolean;
  staticMotion: boolean;
  onNext: () => void;
}) {
  return (
    <div className="flex w-full flex-col items-center text-center">
      {/* Custom SVG delivery path + sealed confirmation */}
      <div className="mb-4 flex w-full max-w-md items-center justify-between gap-2 px-2">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-surge-border bg-surge-containerLow text-surge-fg">
          <Icon name="edit-note" className="h-5 w-5" />
        </div>
        <div aria-hidden="true" className="relative flex-1">
          <svg viewBox="0 0 220 36" fill="none" className="h-9 w-full overflow-visible">
            <path
              d="M 4 18 C 68 4, 152 32, 216 18"
              stroke="rgba(10,10,10,0.12)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <motion.path
              d="M 4 18 C 68 4, 152 32, 216 18"
              stroke="#0A0A0A"
              strokeWidth="2"
              strokeLinecap="round"
              initial={{ pathLength: staticMotion ? 1 : 0 }}
              animate={{ pathLength: active || staticMotion ? 1 : 0 }}
              transition={{ duration: staticMotion ? 0 : 0.7, ease: "easeOut" }}
            />
          </svg>
        </div>
        <motion.div
          initial={staticMotion ? false : { scale: 0.85 }}
          animate={{ scale: active || staticMotion ? 1 : 0.85 }}
          transition={{ duration: 0.35, delay: staticMotion ? 0 : 0.35 }}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surge-fg text-surge-bg shadow-medium"
        >
          <Icon name="task-alt" className="h-6 w-6" />
        </motion.div>
      </div>

      <span className="mb-1 text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
        Stage 06 / Applied for you
      </span>
      <h3 className="mb-2 font-serif text-headline-md font-normal text-surge-fg">
        Application submitted
      </h3>
      <p className="mb-4 max-w-lg text-body-md font-light text-surge-fg">
        Our team submitted your application on the company’s own site — your note to the recruiter
        is ready: send it yourself, or on the $1,999 plan we send it for you, with your OK
      </p>

      <div className="mb-4 w-full max-w-xl space-y-2 rounded-2xl border border-surge-border bg-surge-containerLow p-4 text-left shadow-soft">
        <div className="flex items-center justify-between gap-3 text-body-sm">
          <span className="text-surge-muted">Submission timestamp</span>
          <span className="font-mono text-surge-fg">Today, 09:42</span>
        </div>
        <div className="flex items-center justify-between gap-3 text-body-sm">
          <span className="text-surge-muted">Recruiter outreach status</span>
          <span className="font-medium text-emerald-700">
            Recruiter note ready: send it, or we send it for you
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 text-body-sm">
          <span className="text-surge-muted">Follow-up reminder</span>
          <span className="inline-flex items-center gap-2 font-medium text-surge-fg">
            In 3 days <ComingSoonPill />
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onNext}
        className="inline-flex items-center gap-2 rounded-full bg-surge-fg px-space-xl py-3 text-label-md font-medium text-white shadow-soft transition-all hover:-translate-y-0.5 hover:opacity-90"
      >
        View Application In Dashboard
        <Icon name="arrow-forward" className="h-4 w-4" />
      </button>
    </div>
  );
}

/* ── Stage 7: Layout-Reflowing Accessible Dashboard Table / Cards ───────── */

export function DashboardStage({
  filter,
  onFilterChange,
  staticMotion,
}: {
  filter: DashFilterKey;
  onFilterChange: (next: DashFilterKey) => void;
  staticMotion: boolean;
}) {
  const rows = DASH_ROWS.filter((row) => filter === "all" || row.category === filter);
  const countFor = (key: DashFilterKey) =>
    key === "all" ? DASH_ROWS.length : DASH_ROWS.filter((row) => row.category === key).length;

  return (
    <div className="flex w-full flex-col">
      <StageHeader
        kicker="Stage 07 / Your dashboard"
        title="Know where every application stands"
        trailing={<span className="text-body-sm text-surge-muted">Illustration</span>}
      />

      <div className="no-scrollbar mb-4 flex max-w-full items-center gap-1 self-start overflow-x-auto rounded-full border border-surge-border bg-surge-containerLow p-1">
        {DASH_FILTERS.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onFilterChange(tab.key)}
              aria-pressed={active}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg ${
                active
                  ? "bg-surge-surface font-semibold text-surge-fg shadow-soft"
                  : "text-surge-muted hover:text-surge-fg"
              }`}
            >
              {tab.label} ({countFor(tab.key)})
            </button>
          );
        })}
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 sm:hidden">
        {rows.map((row) => (
          <motion.div
            layout={!staticMotion}
            key={row.company}
            className="rounded-xl border border-surge-border bg-surge-surface p-space-md shadow-soft"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-surge-fg">{row.company}</div>
                <div className="mt-0.5 text-body-sm font-light text-surge-fg">{row.role}</div>
              </div>
              <Pill tone={row.statusTone}>{row.status}</Pill>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-body-sm">
              <div>
                <div className="text-label-caps uppercase tracking-widest text-surge-muted">
                  Target comp
                </div>
                <div className="mt-0.5 font-mono text-surge-fg">{row.comp}</div>
              </div>
              <div>
                <div className="text-label-caps uppercase tracking-widest text-surge-muted">
                  CV match
                </div>
                <div className="mt-0.5 inline-flex items-center gap-1 font-semibold text-emerald-800">
                  <Icon name="check-circle" className="h-4 w-4" />
                  {row.score}
                </div>
              </div>
              <div className="col-span-2">
                <div className="text-label-caps uppercase tracking-widest text-surge-muted">
                  Hiring contact
                </div>
                <div className="mt-0.5 text-surge-fg">{row.contact}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Desktop accessible table */}
      <div className="hidden w-full overflow-hidden rounded-xl border border-surge-border bg-surge-surface shadow-soft sm:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-body-sm">
            <thead className="bg-surge-containerLow text-label-caps uppercase tracking-widest text-surge-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Company &amp; role
                </th>
                <th scope="col" className="px-3 py-3 font-semibold">
                  Target comp
                </th>
                <th scope="col" className="px-3 py-3 font-semibold">
                  CV match
                </th>
                <th scope="col" className="px-3 py-3 font-semibold">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Hiring contact
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surge-border text-surge-fg">
              {rows.map((row) => (
                <motion.tr
                  layout={!staticMotion}
                  key={row.company}
                  className="transition-colors hover:bg-surge-containerLow/50"
                >
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-surge-fg">{row.company}</div>
                    <div className="mt-0.5 text-body-sm font-light text-surge-fg">{row.role}</div>
                  </td>
                  <td className="px-3 py-3.5 font-mono">{row.comp}</td>
                  <td className="px-3 py-3.5">
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                      <Icon name="check-circle" className="h-4 w-4" />
                      {row.score}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <Pill tone={row.statusTone}>{row.status}</Pill>
                  </td>
                  <td className="px-4 py-3.5 text-surge-muted">{row.contact}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ── Stage 8: 4-Column Journey with Decorative SVG Progression Curve ────── */

export function LiveTrackingStage({
  active,
  staticMotion,
  onRestart,
}: {
  active: boolean;
  staticMotion: boolean;
  onRestart: () => void;
}) {
  return (
    <div className="flex w-full flex-col">
      <StageHeader
        kicker="Stage 08 / Live Oversight"
        title="Where every application stands"
        trailing={
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 rounded-full border border-surge-border px-3 py-1.5 text-label-md text-surge-fg transition-colors hover:border-surge-fg"
          >
            <Icon name="refresh" className="h-4 w-4" />
            Restart demo
          </button>
        }
      />

      {/* Decorative progression curve across the 4 stages (never alters record counts) */}
      <div aria-hidden="true" className="mb-3 hidden lg:block">
        <svg viewBox="0 0 800 24" fill="none" className="h-6 w-full">
          <path
            d="M 80 12 L 720 12"
            stroke="rgba(10,10,10,0.12)"
            strokeWidth="1.5"
            strokeDasharray="4 5"
          />
          <motion.path
            d="M 80 12 L 720 12"
            stroke="#0A0A0A"
            strokeWidth="1.75"
            initial={{ pathLength: staticMotion ? 1 : 0 }}
            animate={{ pathLength: active || staticMotion ? 1 : 0 }}
            transition={{ duration: staticMotion ? 0 : 0.85, ease: "easeOut" }}
          />
          {[80, 293, 506, 720].map((cx) => (
            <circle key={cx} cx={cx} cy="12" r="4" fill="#0A0A0A" />
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TRACK_COLUMNS.map((column) => (
          <div
            key={column.title}
            className="rounded-xl border border-surge-border bg-surge-containerLow/80 p-3.5"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-label-caps font-semibold uppercase tracking-widest text-surge-fg">
                {column.title}
              </span>
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${column.dot}`} />
            </div>
            <div className="space-y-2">
              {column.cards.map((card) => (
                <div
                  key={card.company}
                  className={`rounded-lg bg-surge-surface p-3 shadow-soft ${
                    card.ring ? "ring-1 ring-surge-fg/20" : ""
                  }`}
                >
                  <div className="font-semibold text-surge-fg">{card.company}</div>
                  <div className="text-body-sm font-light text-surge-fg">{card.role}</div>
                  <div
                    className={`mt-2 font-mono text-[11px] ${card.noteTone ?? "text-surge-muted"}`}
                  >
                    {card.note}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
