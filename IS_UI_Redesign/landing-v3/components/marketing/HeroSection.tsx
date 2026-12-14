"use client";

import Link from "next/link";
import { motion, useReducedMotion, type MotionValue } from "framer-motion";
import { FREE_TRIAL_APPLICATIONS, FREE_TRIAL_DAYS } from "@/lib/marketing/package-offer";
import { Icon } from "@/components/marketing/Icon";
import { JobbyScene } from "@/components/motion/JobbyScene";
import { FloatingInfoCards } from "@/components/marketing/FloatingInfoCards";

interface HeroSectionProps {
  copyY?: MotionValue<number>;
  copyOpacity?: MotionValue<number>;
  mascotY?: MotionValue<number>;
  mascotScale?: MotionValue<number>;
  mascotOpacity?: MotionValue<number>;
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
  copyY,
  copyOpacity,
  mascotY,
  mascotScale,
  mascotOpacity,
  cardAY,
  cardBY,
  cardCY,
  cardOpacity,
  cueOpacity,
}: HeroSectionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-label="Hero"
      className="relative z-10 mx-auto w-full max-w-[1200px] px-gutter pb-space-xl pt-12 sm:pt-16 lg:px-gutter-lg lg:pb-space-2xl lg:pt-20"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
        {/* Left side: Editorial typography, black primary CTA, Sign in, and trust badges */}
        <motion.div
          style={reduceMotion ? undefined : { y: copyY, opacity: copyOpacity }}
          className="flex flex-col items-start text-left lg:col-span-6"
        >
          <span className="mb-space-lg inline-flex items-center gap-2 rounded-full border border-surge-border bg-surge-surface/90 px-4 py-1.5 shadow-soft">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-surge-fg" />
            <span className="text-label-caps font-semibold uppercase tracking-widest text-surge-fg">
              AI + Human job search concierge
            </span>
          </span>

          <h1 className="font-serif text-display-mobile font-normal leading-[1.1] tracking-tight text-surge-fg sm:text-[3.125rem] lg:text-display">
            Stop applying.{" "}
            <em className="block italic text-surge-muted">
              Start interviewing.
            </em>
          </h1>

          <p className="mt-space-md max-w-xl text-body-lg leading-relaxed text-surge-muted">
            Tell us the roles, locations, and salary you want. InterviewSurge
            curates the opportunities worth your time, tailors your CV for each,
            prepares the application, and drafts outreach to the people who
            decide — so you focus entirely on the interview.
          </p>

          <div className="mt-space-xl flex w-full flex-col items-stretch gap-3.5 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/book-a-call"
              className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full bg-surge-fg px-8 py-3.5 text-label-md font-semibold text-surge-bg shadow-medium transition-all duration-300 hover:-translate-y-0.5 hover:bg-surge-fg/92 hover:shadow-large active:translate-y-0 active:scale-[0.98]"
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
              className="group inline-flex items-center justify-center rounded-full border border-surge-borderStrong bg-surge-surface/90 px-7 py-3.5 text-label-md font-semibold text-surge-fg shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-surge-fg/45 hover:bg-surge-surface hover:shadow-medium active:translate-y-0 active:scale-[0.98]"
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
        </motion.div>

        {/* Right side: Open-space 3D Jobby mascot + warm glow halo + 3 floating UI cards */}
        <motion.div
          style={
            reduceMotion
              ? undefined
              : { y: mascotY, scale: mascotScale, opacity: mascotOpacity }
          }
          className="relative flex flex-col items-center justify-center lg:col-span-6"
        >
          <div className="relative w-full max-w-[540px]">
            <JobbyScene />
            <FloatingInfoCards
              cardAY={cardAY}
              cardBY={cardBY}
              cardCY={cardCY}
              cardOpacity={cardOpacity}
            />
          </div>
        </motion.div>
      </div>

      {/* Subtle continuity cue connecting Hero into the Platform Walkthrough */}
      <motion.div
        style={reduceMotion ? undefined : { opacity: cueOpacity }}
        className="mt-8 flex justify-center lg:mt-10"
      >
        <a
          href="#how-it-works"
          className="group inline-flex items-center gap-2 rounded-full border border-surge-border bg-surge-surface/85 px-4 py-1.5 text-label-caps font-semibold uppercase tracking-widest text-surge-muted shadow-soft transition-colors hover:border-surge-borderStrong hover:text-surge-fg"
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
