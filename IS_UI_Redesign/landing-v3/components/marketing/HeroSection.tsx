"use client";

import Link from "next/link";
import { motion, type MotionValue } from "framer-motion";
import { FREE_TRIAL_APPLICATIONS, FREE_TRIAL_DAYS } from "@/lib/marketing/package-offer";
import { Icon } from "@/components/marketing/Icon";
import { JobbyScene } from "@/components/motion/JobbyScene";
import { FloatingInfoCards } from "@/components/marketing/FloatingInfoCards";
import { useLandingMotion } from "@/components/motion/LandingMotionProvider";

interface HeroSectionProps {
  cardAY?: MotionValue<number>;
  cardBY?: MotionValue<number>;
  cardCY?: MotionValue<number>;
  cardOpacity?: MotionValue<number>;
  cueOpacity?: MotionValue<number>;
}

const TRUST_BADGES = [
  `${FREE_TRIAL_DAYS}-day free trial`,
  `${FREE_TRIAL_APPLICATIONS} free job packages`,
  "No credit card required",
  "No auto-renewal",
] as const;

export function HeroSection({
  cardAY,
  cardBY,
  cardCY,
  cardOpacity,
  cueOpacity,
}: HeroSectionProps) {
  const { reduceMotion, motionPaused } = useLandingMotion();

  return (
    <section
      aria-label="Hero"
      className="relative z-10 mx-auto w-full max-w-[1200px] px-gutter pb-space-lg pt-10 sm:pt-14 lg:px-gutter-lg lg:pb-space-xl lg:pt-16"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-6">
        {/* Left side: Always full opacity & contrast while in viewport */}
        <div className="flex flex-col items-start text-left lg:col-span-6">
          <span className="mb-space-lg inline-flex items-center gap-2 rounded-full border border-surge-border bg-surge-surface/95 px-4 py-1.5 shadow-soft">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-surge-fg" />
            <span className="text-label-caps font-semibold uppercase tracking-widest text-surge-fg">
              AI + Human job search concierge
            </span>
          </span>

          <h1 className="font-serif text-display-mobile font-normal leading-[1.1] tracking-tight text-surge-fg sm:text-[3.125rem] lg:text-display">
            Stop applying.{" "}
            <em className="block italic text-surge-muted">Start interviewing.</em>
          </h1>

          <p className="mt-space-md max-w-xl text-body-lg leading-relaxed text-surge-muted">
            Tell us the roles, locations, and salary you want. InterviewSurge curates the
            opportunities worth your time, tailors your CV for each, prepares the application, and
            drafts outreach to the people who decide — so you focus entirely on the interview.
          </p>

          <div className="mt-space-xl flex w-full flex-col items-stretch gap-3.5 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/book-a-call"
              className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full bg-surge-fg px-8 py-3.5 text-label-md font-semibold text-surge-bg shadow-medium transition-all duration-300 hover:-translate-y-0.5 hover:bg-surge-fg/92 hover:shadow-large active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg focus-visible:ring-offset-2"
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

            <Link
              href="/login"
              className="group inline-flex items-center justify-center rounded-full border border-surge-borderStrong bg-surge-surface/95 px-7 py-3.5 text-label-md font-semibold text-surge-fg shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-surge-fg/45 hover:bg-surge-surface hover:shadow-medium active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg focus-visible:ring-offset-2"
            >
              Sign in
            </Link>
          </div>

          <div className="mt-space-xl grid grid-cols-1 gap-x-6 gap-y-2.5 text-body-sm font-medium text-surge-fg sm:grid-cols-2">
            {TRUST_BADGES.map((badge) => (
              <span key={badge} className="inline-flex items-center gap-2">
                <Icon name="check-circle" className="h-[18px] w-[18px] shrink-0 text-surge-fg" />
                {badge}
              </span>
            ))}
          </div>
        </div>

        {/* Right side: Open studio with reserved central Jobby safe zone + peripheral cards */}
        <div className="relative flex flex-col items-center justify-center lg:col-span-6">
          <div className="relative w-full max-w-[580px] lg:px-10 xl:px-14">
            {/* Reserved central Jobby studio (~65% height) so cards never cross eyes/mouth */}
            <div className="mx-auto w-full max-w-[300px] sm:max-w-[320px]">
              <JobbyScene />
            </div>

            <FloatingInfoCards
              cardAY={cardAY}
              cardBY={cardBY}
              cardCY={cardCY}
              cardOpacity={cardOpacity}
            />
          </div>
        </div>
      </div>

      {/* Continuity cue guiding into the Guided Product Showcase */}
      <motion.div
        style={reduceMotion || motionPaused ? undefined : { opacity: cueOpacity }}
        className="mt-6 flex justify-center lg:mt-8"
      >
        <a
          href="#how-it-works"
          className="group inline-flex items-center gap-2 rounded-full border border-surge-border bg-surge-surface/90 px-4 py-1.5 text-label-caps font-semibold uppercase tracking-widest text-surge-muted shadow-soft transition-colors hover:border-surge-borderStrong hover:text-surge-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
        >
          See how it works
          <Icon
            name="arrow-down"
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
          />
        </a>
      </motion.div>
    </section>
  );
}
