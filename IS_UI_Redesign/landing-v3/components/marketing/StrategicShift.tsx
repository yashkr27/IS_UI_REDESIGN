"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Icon } from "@/components/marketing/Icon";

const TRADITIONAL_POINTS = [
  "Browsing dozens of job boards every night with broken filters",
  "Sending the same generic CV into corporate ATS black holes",
  "Re-typing your work history into yet another Workday form",
  "Cold-messaging recruiters who never open your LinkedIn message",
  "Messy, unmaintained spreadsheets with forgotten follow-up deadlines",
] as const;

const SURGE_POINTS = [
  "Verified roles surfaced for your exact compensation and culture rules",
  "Every CV tailored specifically to mirror the role's key qualifications",
  "Complete form submission handled by our team after your approval",
  "Outreach drafted to the people who decide, and on the $1,999 plan sent for you with your OK",
  "One private dashboard for every application",
] as const;

export function StrategicShift() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="strategic-shift"
      className="hidden w-full pb-space-3xl md:block"
      aria-label="How the InterviewSurge search differs from a traditional search"
    >
      <div className="mx-auto mb-space-2xl max-w-2xl text-center">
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
      </div>

      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col justify-between rounded-2xl bg-surge-containerLow p-space-xl shadow-soft"
        >
          <div>
            <div className="mb-space-md flex items-center gap-2">
              <span aria-hidden="true" className="h-3 w-3 rounded-full bg-surge-muted" />
              <h3 className="text-headline-sm font-semibold text-surge-fg">The traditional search</h3>
            </div>
            <p className="mb-space-lg text-body-sm text-surge-muted">
              Manual, repetitive, and mentally draining hours after your real workday.
            </p>
            <ul className="space-y-3.5 text-body-sm text-surge-muted">
              {TRADITIONAL_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <Icon name="close" className="mt-0.5 h-[18px] w-[18px] shrink-0 text-red-600" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-space-xl rounded-xl bg-surge-surface/75 p-space-md">
            <div className="mb-1 text-headline-sm font-semibold text-surge-fg">
              Your nights and weekends
            </div>
            <div className="text-body-sm text-surge-muted">
              Spent on administrative busywork, with no visibility into where your applications
              actually stand.
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
          className="relative overflow-hidden rounded-2xl bg-surge-surface p-space-xl shadow-xl ring-1 ring-surge-fg/10"
        >
          <div className="absolute right-0 top-0 rounded-bl-lg bg-surge-fg px-space-md py-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-surge-bg">
            Concierge standard
          </div>
          <div>
            <div className="mb-space-md flex items-center gap-2">
              <span aria-hidden="true" className="h-3 w-3 rounded-full bg-emerald-600" />
              <h3 className="text-headline-sm font-semibold text-surge-fg">The InterviewSurge way</h3>
            </div>
            <p className="mb-space-lg text-body-sm text-surge-muted">
              Precise, delegated, and checked by a person before anything is sent.
            </p>
            <ul className="space-y-3.5 text-body-sm text-surge-fg">
              {SURGE_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <Icon name="check" className="mt-0.5 h-[18px] w-[18px] shrink-0 text-emerald-600" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-space-xl rounded-xl bg-surge-containerLow p-space-md">
            <div className="mb-1 text-headline-sm font-semibold text-surge-fg">A few minutes a day</div>
            <div className="text-body-sm text-surge-muted">
              Review pre-drafted dossiers; spend your energy preparing for actual interviews.
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
