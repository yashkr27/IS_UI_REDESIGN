"use client";

import Link from "next/link";
import {
  FREE_TRIAL_APPLICATIONS,
  FREE_TRIAL_DAYS,
  FREE_TRIAL_LINE,
} from "@/lib/marketing/package-offer";
import { Icon } from "@/components/marketing/Icon";
import { FallingPapersStage } from "@/components/motion/FallingPapersStage";
import { JobbyTourSpeech } from "@/components/motion/JobbyTourSpeech";
import { JobbyAnchorSlot } from "@/components/motion/LandingMotionProvider";

/**
 * V6 Living Free Trial Studio:
 * - Translucent editorial card letting the live DotField breathe across the viewport
 *   (removes the dead static CSS radial-gradient dot overlay).
 * - Continuous falling-papers animation active by default (zero clicks, zero "Replay"
 *   button clutter, zero boxed "FREE" pill, zero opacity: 0.25 hydration trap).
 */
export function TrialBanner() {
  return (
    <section className="w-full pb-space-3xl" aria-label="Free trial">
      <div className="relative overflow-hidden rounded-3xl border border-surge-border bg-white/92 p-6 shadow-large backdrop-blur-[2px] sm:p-10 lg:p-12">
        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left: Clean editorial terms & primary CTA */}
          <div className="lg:col-span-6">
            <p className="text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
              {FREE_TRIAL_DAYS}-day free evaluation
            </p>

            <h2 className="mt-2 font-serif text-headline-lg-mobile font-normal tracking-tight text-surge-fg lg:text-headline-lg">
              Experience the entire workflow{" "}
              <em className="italic text-surge-muted">before deciding.</em>
            </h2>

            <p className="mt-3 max-w-xl text-body-md font-medium text-surge-fg">
              {FREE_TRIAL_LINE}
            </p>

            <p className="mt-2 max-w-lg text-body-sm leading-relaxed text-surge-muted">
              Every role matched to your criteria, every CV written from your real experience, and
              every dossier prepared for your review — walk away free if it is not for you.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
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
              <span className="text-xs font-medium text-surge-muted">
                {FREE_TRIAL_APPLICATIONS} real packages · Zero card on file
              </span>
            </div>
          </div>

          {/* Right: Grounded Jobby + Continuous Falling Job-Package Papers */}
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center lg:col-span-6 lg:justify-end">
            <div className="flex flex-col items-center gap-2">
              <JobbyAnchorSlot
                id="trial"
                showMobileBadge={true}
                ariaLabel="Jobby watching your free trial job packages arrive"
                className="h-28 w-28 shrink-0 lg:h-32 lg:w-32"
              />
              <JobbyTourSpeech
                anchor="trial"
                text="100 real job packages — zero card needed."
                className="max-w-[170px]"
              />
            </div>

            <FallingPapersStage />
          </div>
        </div>
      </div>
    </section>
  );
}
