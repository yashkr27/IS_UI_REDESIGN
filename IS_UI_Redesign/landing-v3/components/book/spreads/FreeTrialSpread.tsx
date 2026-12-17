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
 * Sheet 5 — Sharp Architectural Free Trial Falling-Papers Studio:
 * - Zero curved pills or circular cards: ruled sharp metric index tiles (`01 / 02 / 03`),
 *   chamfered solid ink CTA, and crisp folded-corner falling paper sheets.
 */
export function FreeTrialSpread() {
  return (
    <section
      aria-label="Free trial"
      className="flex min-h-full w-full flex-1 flex-col justify-between gap-3.5 lg:grid lg:min-h-0 lg:flex-none lg:grid-cols-12 lg:items-center lg:gap-6"
    >
      {/* Left column (mobile uses `contents` so FallingPapersStage slots cleanly above the bottom CTA) */}
      <div className="contents lg:col-span-6 lg:flex lg:flex-col lg:items-start lg:gap-3">
        <div className="order-1 flex w-full flex-col items-start gap-3">
          <div className="flex items-center gap-3">
            <BookJobbySlot
              role="trial"
              ariaLabel="Jobby introducing your 14-day free trial"
              className="h-16 w-16 sm:h-20 sm:w-20"
            />
            <div>
              <h2 className="font-serif text-2xl font-normal leading-tight tracking-tight text-surge-fg sm:text-3xl lg:text-4xl">
                Try the full workflow{" "}
                <em className="block font-light italic text-surge-fg">before deciding</em>
              </h2>
            </div>
          </div>

          {/* Sharp Connected 3-Metric Architectural Ledger Strip */}
          <div className="grid w-full grid-cols-3 divide-x divide-surge-fg/25 border border-surge-fg/35 border-t-2 border-t-surge-fg bg-surge-containerLow/75 lg:max-w-md">
            <div className="px-2.5 py-3 text-center">
              <div className="font-mono text-[9px] font-semibold uppercase tracking-widest text-surge-fg">
                01
              </div>
              <div className="font-serif text-2xl font-normal text-surge-fg sm:text-3xl">
                {FREE_TRIAL_DAYS}
              </div>
              <div className="mt-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
                Free days
              </div>
            </div>
            <div className="px-2.5 py-3 text-center">
              <div className="font-mono text-[9px] font-semibold uppercase tracking-widest text-surge-fg">
                02
              </div>
              <div className="font-serif text-2xl font-normal text-surge-fg sm:text-3xl">
                {FREE_TRIAL_APPLICATIONS}
              </div>
              <div className="mt-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
                Job packages
              </div>
            </div>
            <div className="px-2.5 py-3 text-center">
              <div className="font-mono text-[9px] font-semibold uppercase tracking-widest text-emerald-700">
                03
              </div>
              <div className="font-serif text-2xl font-normal text-emerald-700 sm:text-3xl">$0</div>
              <div className="mt-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
                Card needed
              </div>
            </div>
          </div>

          <JobbyTourSpeech
            anchor="trial"
            align="left"
            text={`${FREE_TRIAL_LINE} — walk away free if it is not for you`}
            className="w-full lg:max-w-md"
          />
        </div>

        {/* Chamfered Primary CTA — Anchored Bottom on Mobile, Inline on Desktop */}
        <div className="order-3 flex w-full items-center pt-1 lg:w-auto">
          <Link
            href="/book-a-call"
            className="geo-chamfer group relative inline-flex min-h-[44px] w-full items-center justify-center gap-2 overflow-hidden rounded-none bg-surge-fg px-7 py-2.5 text-xs font-semibold text-surge-bg transition-transform duration-200 hover:-translate-y-0.5 sm:text-label-md lg:w-auto"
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

      {/* Middle / Right: Full-Width Expanding Falling Job-Package Papers Studio */}
      <div className="order-2 flex min-h-[220px] w-full flex-1 items-stretch justify-center lg:col-span-6 lg:min-h-0 lg:flex-none lg:items-center lg:justify-end">
        <FallingPapersStage />
      </div>
    </section>
  );
}
