"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/components/marketing/Icon";
import { JobbyIdeaBubble } from "@/components/motion/JobbyIdeaBubble";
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

/**
 * V4 Strategic Shift:
 * - Visible on ALL devices (removes `hidden md:block`).
 * - Visual transformation: 5 manual search artifacts connected by tangled SVG curves
 *   untangle cleanly into 5 aligned concierge lanes feeding one organized dashboard stack.
 * - Preserves all 5 TRADITIONAL_POINTS and 5 SURGE_POINTS verbatim, with interactive
 *   compare/focus controls and Jobby's comparison anchor.
 */
export function StrategicShift() {
  const { reduceMotion, motionPaused, triggerReaction } = useLandingMotion();
  const staticMotion = reduceMotion || motionPaused;
  const [mode, setMode] = useState<"compare" | "manual" | "concierge">("compare");
  const [untangled, setUntangled] = useState(true);

  const handleModeChange = (next: "compare" | "manual" | "concierge") => {
    setMode(next);
    setUntangled(next !== "manual");
    triggerReaction(next === "manual" ? "shake" : "spin-hop");
  };

  return (
    <section
      id="strategic-shift"
      className="w-full scroll-mt-24 pb-space-3xl"
      aria-label="How the InterviewSurge search differs from a traditional search"
    >
      <div className="mx-auto mb-space-xl max-w-2xl text-center">
        <div className="mb-space-xs text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
          The strategic shift
        </div>
        <h2 className="font-serif text-headline-lg-mobile font-normal tracking-tight text-surge-fg lg:text-headline-lg">
          Your job search should not <br className="hidden sm:block" />
          <em className="italic text-surge-muted">feel like a second job.</em>
        </h2>
        <p className="mt-space-sm text-body-md text-surge-muted">
          Compare the nightly grind of a manual search against a quiet concierge team that does the
          work for you.
        </p>

        {/* Interactive transformation toggle */}
        <div
          role="group"
          aria-label="Comparison view"
          className="mt-6 inline-flex rounded-full border border-surge-border bg-surge-surface p-1 shadow-soft"
        >
          {(
            [
              { id: "manual", label: "Manual search" },
              { id: "compare", label: "Side by side" },
              { id: "concierge", label: "InterviewSurge" },
            ] as const
          ).map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleModeChange(item.id)}
                aria-pressed={active}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg ${
                  active
                    ? "bg-surge-fg text-surge-bg"
                    : "text-surge-muted hover:text-surge-fg"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Visual Transformation Canvas */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left: Traditional Manual Artifacts (5 scattered papers/tabs/forms) */}
        <div
          className={`flex flex-col justify-between rounded-2xl border border-surge-border bg-surge-containerLow p-6 shadow-soft transition-opacity duration-300 lg:col-span-5 ${
            mode === "concierge" ? "opacity-60" : "opacity-100"
          }`}
        >
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-surge-muted" />
                <h3 className="text-headline-sm font-semibold text-surge-fg">
                  The traditional search
                </h3>
              </div>
              <span className="rounded-full bg-surge-surface px-2.5 py-0.5 text-[11px] font-medium text-surge-muted">
                Fragmented
              </span>
            </div>
            <p className="mb-5 text-body-sm text-surge-muted">
              Manual, repetitive, and mentally draining hours after your real workday.
            </p>

            <ul className="space-y-2.5">
              {TRADITIONAL_POINTS.map((point, idx) => (
                <motion.li
                  key={point.detail}
                  initial={staticMotion ? false : { x: idx % 2 === 0 ? -6 : 6 }}
                  whileInView={staticMotion ? undefined : { x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="rounded-xl border border-dashed border-surge-borderStrong bg-surge-surface/80 p-3"
                >
                  <div className="flex items-start gap-2.5">
                    <Icon name="close" className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-surge-fg">
                        {point.short}
                      </p>
                      <p className="mt-0.5 text-body-sm text-surge-muted">{point.detail}</p>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="mt-5 rounded-xl bg-surge-surface p-4">
            <div className="text-body-md font-semibold text-surge-fg">Your nights and weekends</div>
            <div className="mt-0.5 text-body-sm text-surge-muted">
              Spent on administrative busywork, with no visibility into where your applications
              actually stand.
            </div>
          </div>
        </div>

        {/* Center: Tangled -> Untangled SVG Flow + Jobby Handoff Anchor */}
        <div className="flex flex-col items-center justify-center gap-3 py-2 lg:col-span-2 lg:py-4">
          <JobbyAnchorSlot
            id="comparison"
            showMobileBadge={true}
            ariaLabel="Jobby guiding the shift from manual search to concierge"
            className="h-24 w-24 shrink-0 lg:h-32 lg:w-32"
          />

          <JobbyIdeaBubble
            anchor="comparison"
            tag="Idea"
            text={
              mode === "manual"
                ? "Too many tabs — let's untangle this."
                : "A few minutes a day instead of nights."
            }
            className="max-w-[200px] text-center"
          />

          <div aria-hidden="true" className="hidden w-full lg:block">
            <svg viewBox="0 0 140 240" fill="none" className="mx-auto h-48 w-full overflow-visible">
              {[
                {
                  tangled: "M 4 24 C 52 120, 74 10, 136 24",
                  clean: "M 4 24 C 48 48, 92 108, 136 120",
                },
                {
                  tangled: "M 4 72 C 44 18, 86 196, 136 72",
                  clean: "M 4 72 C 52 84, 92 114, 136 120",
                },
                {
                  tangled: "M 4 120 C 56 210, 80 34, 136 120",
                  clean: "M 4 120 C 50 120, 90 120, 136 120",
                },
                {
                  tangled: "M 4 168 C 48 64, 92 216, 136 168",
                  clean: "M 4 168 C 52 156, 92 126, 136 120",
                },
                {
                  tangled: "M 4 216 C 60 110, 78 228, 136 216",
                  clean: "M 4 216 C 48 192, 92 132, 136 120",
                },
              ].map((lane, idx) => (
                <motion.path
                  key={idx}
                  d={untangled ? lane.clean : lane.tangled}
                  animate={{ d: untangled ? lane.clean : lane.tangled }}
                  transition={{ duration: staticMotion ? 0 : 0.6, ease: "easeInOut" }}
                  stroke={untangled ? "#0A0A0A" : "rgba(110,110,115,0.45)"}
                  strokeWidth={untangled ? 1.65 : 1.35}
                  strokeDasharray={untangled ? "none" : "4 4"}
                  strokeLinecap="round"
                />
              ))}
              {untangled ? <circle cx="136" cy="120" r="4" fill="#0A0A0A" /> : null}
            </svg>
          </div>
        </div>

        {/* Right: Organized Concierge System converging into one clean dashboard stack */}
        <div
          className={`relative flex flex-col justify-between overflow-hidden rounded-2xl bg-surge-surface p-6 shadow-xl ring-1 ring-surge-fg/12 transition-opacity duration-300 lg:col-span-5 ${
            mode === "manual" ? "opacity-60" : "opacity-100"
          }`}
        >
          <div className="absolute right-0 top-0 rounded-bl-xl bg-surge-fg px-3.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-surge-bg">
            Concierge standard
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              <h3 className="text-headline-sm font-semibold text-surge-fg">
                The InterviewSurge way
              </h3>
            </div>
            <p className="mb-5 text-body-sm text-surge-muted">
              Precise, delegated, and checked by a person before anything is sent.
            </p>

            <ul className="space-y-2.5">
              {SURGE_POINTS.map((point, idx) => (
                <motion.li
                  key={point.detail}
                  initial={staticMotion ? false : { y: 10 }}
                  whileInView={staticMotion ? undefined : { y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="rounded-xl border border-surge-border bg-surge-containerLow/60 p-3 shadow-soft"
                >
                  <div className="flex items-start gap-2.5">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-surge-fg">
                        {point.short}
                      </p>
                      <p className="mt-0.5 text-body-sm text-surge-fg/85">{point.detail}</p>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="mt-5 rounded-xl bg-surge-containerLow p-4">
            <div className="text-body-md font-semibold text-surge-fg">A few minutes a day</div>
            <div className="mt-0.5 text-body-sm text-surge-muted">
              Review pre-drafted dossiers; spend your energy preparing for actual interviews.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
