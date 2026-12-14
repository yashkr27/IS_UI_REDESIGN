"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ALLOWANCE_HEADLINE,
  FREE_TRIAL_LINE,
  PACKAGE_VALIDITY,
} from "@/lib/marketing/package-offer";
import { FROM_PRICE } from "@/lib/marketing/packages";
import { Icon } from "@/components/marketing/Icon";
import { JobbyIdeaBubble } from "@/components/motion/JobbyIdeaBubble";
import {
  JobbyAnchorSlot,
  useLandingMotion,
} from "@/components/motion/LandingMotionProvider";

/**
 * V4 Final CTA:
 * - Resolves the story calmly with Jobby's final anchor and an organized dossier emblem.
 * - One gentle final shine/settle when approached; never competes with CTA buttons.
 */
export function FinalCta() {
  const { triggerReaction } = useLandingMotion();
  const [shinedOnce, setShinedOnce] = useState(false);

  return (
    <motion.section
      viewport={{ once: true, amount: 0.4 }}
      onViewportEnter={() => {
        if (!shinedOnce) {
          setShinedOnce(true);
          triggerReaction("shine");
        }
      }}
      className="relative flex w-full flex-col items-center py-space-2xl text-center"
    >
      {/* Generous dedicated stage above eyebrow so Jobby never touches text */}
      <div className="mb-8 flex flex-col items-center gap-3">
        <div
          aria-hidden="true"
          className="h-8 w-px border-l border-dashed border-surge-borderStrong"
        />
        <JobbyAnchorSlot
          id="final-cta"
          showMobileBadge={true}
          ariaLabel="Jobby resting above the final call to action"
          className="h-32 w-32 lg:h-40 lg:w-40"
        />
        <JobbyIdeaBubble
          anchor="final-cta"
          tag="Ready"
          text="Ready when you are — let's get you interviewing!"
        />
      </div>

      <div className="mb-space-xs text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
        Ready to take control?
      </div>
      <h2 className="mb-space-md max-w-3xl font-serif text-display-mobile font-normal leading-[1.15] tracking-tight text-surge-fg lg:text-display">
        Stop spending your time applying. <br />
        <em className="italic text-surge-muted">Start preparing for your interviews.</em>
      </h2>
      <p className="mx-auto mb-space-xl max-w-xl text-body-lg leading-relaxed text-surge-muted">
        Book an admissions call today. Tell us your goals, and let InterviewSurge carry the
        busywork between discovery and offer.
      </p>
      <div className="flex w-full flex-col items-center justify-center gap-space-md sm:w-auto sm:flex-row">
        <Link
          href="/book-a-call"
          className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-surge-fg px-space-xl py-3.5 text-label-md font-medium text-surge-bg shadow-medium transition-all duration-300 hover:-translate-y-0.5 hover:shadow-large active:translate-y-0 active:scale-[0.98] sm:w-auto"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
          />
          Book a call now
          <Icon
            name="arrow-forward"
            className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1"
          />
        </Link>
        <Link
          href="/login"
          className="inline-flex w-full items-center justify-center rounded-full bg-surge-containerHigh px-space-xl py-3.5 text-label-md font-medium text-surge-fg transition-all duration-200 hover:-translate-y-0.5 hover:bg-surge-borderStrong active:scale-[0.98] sm:w-auto"
        >
          Candidate portal sign in
        </Link>
      </div>
      <p className="mt-space-xl max-w-lg text-body-sm font-medium text-surge-fg">{FREE_TRIAL_LINE}</p>
      <p className="mt-2 text-body-sm text-surge-muted">
        After that, three packages from {FROM_PRICE} — each {ALLOWANCE_HEADLINE}, good for{" "}
        {PACKAGE_VALIDITY}, bought once.
      </p>
    </motion.section>
  );
}
