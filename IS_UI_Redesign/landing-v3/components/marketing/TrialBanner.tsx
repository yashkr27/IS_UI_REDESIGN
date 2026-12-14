"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FREE_TRIAL_APPLICATIONS,
  FREE_TRIAL_DAYS,
  FREE_TRIAL_LINE,
} from "@/lib/marketing/package-offer";
import { Icon } from "@/components/marketing/Icon";
import { JobbyIdeaBubble } from "@/components/motion/JobbyIdeaBubble";
import {
  JobbyAnchorSlot,
  useLandingMotion,
} from "@/components/motion/LandingMotionProvider";

const TRIAL_PACK_SHEETS = [
  { tag: "Curated role", title: "Verified match to your salary & remote rules" },
  { tag: "Tailored CV", title: "Written for that exact role from your record" },
  { tag: "Prepared dossier", title: "Ready for your approval — zero card on file" },
] as const;

/**
 * V4 White Editorial Trial Studio:
 * - Replaces the solid full-black rectangle with a crisp white/off-white studio card,
 *   subtle dotted floor, black CTA accent, and a dimensional stack of illustrative job
 *   package sheets that settles neatly on entry (or on deliberate Replay click) as Jobby
 *   arrives and celebrates with one hop + shine.
 */
export function TrialBanner() {
  const { reduceMotion, motionPaused, triggerReaction } = useLandingMotion();
  const staticMotion = reduceMotion || motionPaused;
  const [stackReplayKey, setStackReplayKey] = useState(0);
  const [settledOnce, setSettledOnce] = useState(false);

  const replayPreview = () => {
    setStackReplayKey((k) => k + 1);
    triggerReaction("spin-hop");
  };

  return (
    <section className="w-full pb-space-3xl" aria-label="Free trial">
      <div
        className="relative overflow-hidden rounded-3xl border border-surge-border bg-surge-surface p-6 shadow-large sm:p-10 lg:p-12"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(20, 21, 20, 0.08) 1px, transparent 1.1px)",
          backgroundSize: "24px 24px",
        }}
      >
        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left: Trial terms & black CTA */}
          <div className="lg:col-span-7">
            <span className="mb-space-sm inline-flex items-center gap-2 rounded-full border border-surge-border bg-surge-surface px-3.5 py-1 text-label-caps font-semibold uppercase tracking-widest text-surge-fg shadow-soft">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-surge-fg" />
              {FREE_TRIAL_DAYS}-day free evaluation
            </span>

            <h2 className="mt-2 font-serif text-headline-lg-mobile font-normal tracking-tight text-surge-fg lg:text-headline-lg">
              Experience the entire workflow{" "}
              <em className="italic text-surge-muted">before deciding.</em>
            </h2>

            <p className="mt-3 max-w-xl text-body-md font-medium text-surge-fg">
              {FREE_TRIAL_LINE}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/book-a-call"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-surge-fg px-space-xl py-3.5 text-label-md font-semibold text-surge-bg shadow-medium transition-all duration-300 hover:-translate-y-0.5 hover:shadow-large active:translate-y-0 active:scale-[0.98]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                />
                Book a call
                <Icon
                  name="arrow-forward"
                  className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

              {!staticMotion ? (
                <button
                  type="button"
                  onClick={replayPreview}
                  className="inline-flex items-center gap-1.5 rounded-full border border-surge-borderStrong bg-surge-surface px-4 py-3 text-xs font-semibold text-surge-fg transition-colors hover:border-surge-fg"
                >
                  <Icon name="refresh" className="h-3.5 w-3.5" />
                  Replay pack stack
                </button>
              ) : null}
            </div>
          </div>

          {/* Right: Jobby Trial Anchor + Dimensional Settling Job-Package Stack */}
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:col-span-5 lg:justify-end">
            <div className="flex flex-col items-center gap-2">
              <JobbyAnchorSlot
                id="trial"
                showMobileBadge={true}
                ariaLabel="Jobby celebrating the 14-day free evaluation"
                className="h-28 w-28 shrink-0 lg:h-40 lg:w-36"
              />
              <JobbyIdeaBubble
                anchor="trial"
                tag="Free"
                text="100 job packages — zero card needed."
                className="max-w-[190px] text-center"
              />
            </div>

            <motion.div
              key={stackReplayKey}
              viewport={{ once: true, amount: 0.4 }}
              onViewportEnter={() => {
                if (!settledOnce) {
                  setSettledOnce(true);
                  triggerReaction("celebrate");
                }
              }}
              className="w-full max-w-[260px] space-y-2.5"
              style={{ perspective: "900px" }}
            >
              <div className="flex items-center justify-between px-1 text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
                <span>Trial pack</span>
                <span className="font-mono text-surge-fg">{FREE_TRIAL_APPLICATIONS} packages</span>
              </div>

              {TRIAL_PACK_SHEETS.map((sheet, idx) => (
                <motion.div
                  key={sheet.tag}
                  initial={
                    staticMotion
                      ? false
                      : {
                          y: -22 - idx * 10,
                          rotate: idx === 0 ? -4 : idx === 1 ? 3 : -2,
                          opacity: 0.25,
                        }
                  }
                  whileInView={
                    staticMotion
                      ? undefined
                      : {
                          y: 0,
                          rotate: 0,
                          opacity: 1,
                        }
                  }
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    duration: staticMotion ? 0 : 0.5,
                    delay: staticMotion ? 0 : idx * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="rounded-xl border border-surge-border bg-surge-surface p-3 shadow-soft"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-surge-muted">
                    {sheet.tag}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-surge-fg">{sheet.title}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
