"use client";

import { useState } from "react";
import {
  ALLOWANCE_HEADLINE,
  APPLICATION_ALLOWANCE,
  FREE_TRIAL_APPLICATIONS,
  FREE_TRIAL_DAYS,
  PACKAGE_VALIDITY,
} from "@/lib/marketing/package-offer";
import { FROM_PRICE } from "@/lib/marketing/packages";
import { JobbyIdeaBubble } from "@/components/motion/JobbyIdeaBubble";
import {
  JobbyAnchorSlot,
  useLandingMotion,
} from "@/components/motion/LandingMotionProvider";

interface FaqItem {
  question: string;
  answer: string;
}

export const COMMON_FAQ_ITEMS: FaqItem[] = [
  {
    question: "Do you really apply for me?",
    answer:
      "Yes — that is the whole point. You approve the roles you want, and your application goes in with a CV written for that specific job. Where an employer insists it comes from your own account, we hand yours over finished, one click from sent. Nothing goes anywhere without your say-so.",
  },
  {
    question: "What do I get in the free trial?",
    answer: `The real thing, not a demo. ${FREE_TRIAL_APPLICATIONS} job packages over ${FREE_TRIAL_DAYS} days — each with its own tailored CV, prepared for you exactly as a paying client's would be. We take no card, and it never turns into a bill by itself. If it is not for you, walk away and owe nothing.`,
  },
  {
    question: "Why do I have to book a call first?",
    answer:
      "Because everything you see afterwards comes out of one conversation about what you are actually looking for — the titles, the level, the places, the things you will not consider. Get that right and the list that lands every morning is worth reading. It is also how we tell you honestly whether we can help at all, which is better to know at the start than in week three.",
  },
  {
    question: "Is this a subscription?",
    answer: `No — and there is nothing to cancel. You buy once: three packages to choose from, from ${FROM_PRICE}, and each gives you ${ALLOWANCE_HEADLINE} to use at your own pace for ${PACKAGE_VALIDITY}. No monthly bill, no auto-renewal, no card sitting on file. When the ${APPLICATION_ALLOWANCE} are used up it simply stops.`,
  },
  {
    question: "What kind of roles will I see?",
    answer:
      "Yours. You tell us the titles, the level, the locations, the salary you will not go below, and the companies you never want to hear from again — and that is the filter. A short, relevant list every morning beats a hundred near-misses, so we would rather send you four roles you would genuinely take than forty you would not.",
  },
  {
    question: "How soon does it start?",
    answer:
      "Fast. Your first set of roles is usually with you the day after you finish setting up, and applications go out from that very first batch. You choose the pace from there — push hard for a fortnight, or keep it ticking over in the background.",
  },
  {
    question: "Can I pause?",
    answer:
      "Any time, in one click, no phone call and no retention script. A paused account sends nothing and spends nothing from your balance, and you pick up exactly where you left off. Worth knowing: pausing does not extend the package's validity window — the full terms are in our Terms of Service.",
  },
  {
    question: "Is my information safe?",
    answer:
      "Yes. Your CV and your search stay yours: encrypted, walled off from every other client, and never sold — not to recruiters, not to anyone. Your current employer will not hear from us. Ask us to delete everything and we will, no questions asked.",
  },
  {
    question: "Do you guarantee interviews?",
    answer:
      "Nobody honest can promise you a job — but we can promise the work. Every role worth your time gets found, gets a CV written for it, and gets your name in front of the person who decides. You get to spend your energy preparing instead of applying, which is where it was always better spent.",
  },
  {
    question: "Who is behind this?",
    answer:
      "A small team who have sat on both sides of the table — sent the hundreds of applications, and read them. We built the thing we wanted back then: not a robot blasting one CV everywhere, and not a coach charging thousands to tell you what you already know.",
  },
];

/**
 * V4 Airy Editorial Split FAQ:
 * - Left sticky heading + quiet architectural mark; right 10 smooth disclosure rows.
 * - Full SSR HTML availability, CSS grid-template-rows smooth height expansion without
 *   clipping, instant open under reduced motion, keyboard & ARIA expanded semantics.
 */
export function FaqSection() {
  const { reduceMotion, motionPaused, triggerReaction } = useLandingMotion();
  const staticMotion = reduceMotion || motionPaused;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
    triggerReaction("nod");
  };

  return (
    <section id="faq" className="relative scroll-mt-24 pb-space-2xl">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial column */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--app-header-h)+2rem)]">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-surge-mutedStrong">
              Common questions
            </span>
            <h2 className="mt-3 font-serif text-3xl font-normal tracking-tight text-surge-fg sm:text-4xl lg:text-headline-lg">
              Straight <em className="italic text-surge-muted">answers.</em>
            </h2>
            <p className="mt-3 text-body-md leading-relaxed text-surge-muted">
              Plain details on how applications are prepared, how the trial works, and what you pay.
            </p>
            <div className="mt-6 flex flex-col items-start gap-2.5">
              <JobbyAnchorSlot
                id="faq"
                showMobileBadge={true}
                ariaLabel="Jobby ready to answer common questions"
                className="h-24 w-24 lg:h-32 lg:w-32"
              />
              <JobbyIdeaBubble
                anchor="faq"
                tag="FAQ"
                text={
                  openIndex !== null
                    ? `Reading #${openIndex + 1}: ${COMMON_FAQ_ITEMS[openIndex].question}`
                    : "Click any question for the plain answer."
                }
              />
            </div>
          </div>
        </div>

        {/* Right accessible disclosure rows */}
        <div className="space-y-3 lg:col-span-8">
          {COMMON_FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-trigger-${idx}`;
            return (
              <div
                key={item.question}
                className="rounded-2xl border border-surge-border bg-surge-surface/95 transition-colors hover:border-surge-borderStrong"
              >
                <h3 className="m-0 text-base font-semibold">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(idx)}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl px-6 py-5 text-left text-base font-semibold text-surge-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
                  >
                    <span>{item.question}</span>
                    <svg
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 text-surge-mutedStrong ${
                        staticMotion ? "" : "transition-transform duration-300"
                      } ${isOpen ? "rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                      />
                    </svg>
                  </button>
                </h3>

                {/* Smooth height transition without clipping; SSR content stays present */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid ${
                    staticMotion ? "" : "transition-[grid-template-rows] duration-300 ease-out"
                  } ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-surge-border px-6 py-5 text-sm leading-relaxed text-surge-muted">
                      {item.answer}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
