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
import { BookJobbySlot } from "@/components/book/BookJobbySlot";

/**
 * Sheet 5 — Compact Free Trial Falling-Papers Studio:
 * - Minimal text (3 visual stat tiles + Jobby's 1-line spoken promise) paired with continuous
 *   fluttering job-package sheets landing onto the 100-package tray.
 * - Sized cleanly to fit 1280x650 laptops AND 360x640 mobile screens with zero clipping.
 */
export function FreeTrialSpread() {
  return (
    <section
      aria-label="Free trial"
      className="grid w-full grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-6"
    >
      {/* Left: Visual Stat Trio + Jobby Promise + Primary CTA */}
      <div className="flex flex-col items-start gap-3 lg:col-span-6">
        <div className="flex items-center gap-3">
          <BookJobbySlot
            role="trial"
            ariaLabel="Jobby introducing your 14-day free trial"
            className="h-14 w-14 sm:h-20 sm:w-20"
          />
          <div>
            <h2 className="font-serif text-2xl font-normal leading-tight tracking-tight text-surge-fg sm:text-3xl lg:text-4xl">
              Try the full workflow{" "}
              <em className="block font-light italic text-surge-fg">before deciding</em>
            </h2>
          </div>
        </div>

        {/* Visual 3-Metric Stat Strip (replaces multi-line body paragraphs!) */}
        <div className="grid w-full max-w-md grid-cols-3 gap-2">
          <div className="rounded-xl border border-surge-border bg-surge-containerLow/75 p-2.5 text-center sm:p-3">
            <div className="font-serif text-2xl font-normal text-surge-fg sm:text-3xl">
              {FREE_TRIAL_DAYS}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
              Free days
            </div>
          </div>
          <div className="rounded-xl border border-surge-border bg-surge-containerLow/75 p-2.5 text-center sm:p-3">
            <div className="font-serif text-2xl font-normal text-surge-fg sm:text-3xl">
              {FREE_TRIAL_APPLICATIONS}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
              Job packages
            </div>
          </div>
          <div className="rounded-xl border border-surge-border bg-surge-containerLow/75 p-2.5 text-center sm:p-3">
            <div className="font-serif text-2xl font-normal text-emerald-700 sm:text-3xl">$0</div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
              Card needed
            </div>
          </div>
        </div>

        <JobbyTourSpeech
          anchor="trial"
          align="left"
          text={`${FREE_TRIAL_LINE} — walk away free if it is not for you`}
          className="max-w-md"
        />

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/book-a-call"
            className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-surge-fg px-6 py-2.5 text-xs font-semibold text-surge-bg shadow-medium transition-all duration-300 hover:-translate-y-0.5 sm:py-3 sm:text-label-md"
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
        </div>
      </div>

      {/* Right: Continuous Falling Job-Package Papers Studio */}
      <div className="flex items-center justify-center lg:col-span-6 lg:justify-end">
        <FallingPapersStage />
      </div>
    </section>
  );
}
