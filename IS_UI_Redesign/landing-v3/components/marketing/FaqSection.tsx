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
import { JobbyTourSpeech } from "@/components/motion/JobbyTourSpeech";
import {
  JobbyAnchorSlot,
  useLandingMotion,
} from "@/components/motion/LandingMotionProvider";

interface FaqItem {
  question: string;
  answer: readonly string[];
  jobbyAdvocacy: string;
  keywords: string;
}

export const COMMON_FAQ_ITEMS: FaqItem[] = [
  {
    question: "Do you really apply for me?",
    answer: [
      "Yes — that is the whole point",
      "You approve the roles you want, and your application goes in with a CV written for that specific job",
      "Where an employer insists it comes from your own account, we hand yours over finished, one click from sent",
      "Nothing goes anywhere without your say-so",
    ],
    jobbyAdvocacy:
      "Nothing ever goes out behind your back — you approve each role, and our team prepares and submits the finished application for you",
    keywords: "apply submit account approval manual human",
  },
  {
    question: "What do I get in the free trial?",
    answer: [
      `The real thing, not a demo — ${FREE_TRIAL_APPLICATIONS} job packages over ${FREE_TRIAL_DAYS} days, each with its own tailored CV prepared for you exactly as a paying client's would be`,
      "We take no card, and it never turns into a bill by itself",
      "If it is not for you, walk away and owe nothing",
    ],
    jobbyAdvocacy: `Try the full workflow free: ${FREE_TRIAL_APPLICATIONS} real job packages over ${FREE_TRIAL_DAYS} days, zero credit card, and zero surprise billing`,
    keywords: "trial free card demo packages 100 14 days",
  },
  {
    question: "Why do I have to book a call first?",
    answer: [
      "Because everything you see afterwards comes out of one conversation about what you are actually looking for — the titles, the level, the places, the things you will not consider",
      "Get that right and the list that lands every morning is worth reading",
      "It is also how we tell you honestly whether we can help at all, which is better to know at the start than in week three",
    ],
    jobbyAdvocacy:
      "One focused call dials in your exact titles, pay floor, and exclusions — and lets us tell you honestly up front if we are the right fit",
    keywords: "call book onboarding criteria conversation",
  },
  {
    question: "Is this a subscription?",
    answer: [
      "No — and there is nothing to cancel",
      `You buy once: three packages to choose from, from ${FROM_PRICE}, and each gives you ${ALLOWANCE_HEADLINE} to use at your own pace for ${PACKAGE_VALIDITY}`,
      "No monthly bill, no auto-renewal, no card sitting on file",
      `When the ${APPLICATION_ALLOWANCE} are used up it simply stops`,
    ],
    jobbyAdvocacy: `Zero subscriptions and nothing to cancel — one payment from ${FROM_PRICE} covers ${ALLOWANCE_HEADLINE} for ${PACKAGE_VALIDITY}, then stops cleanly`,
    keywords: "subscription cancel monthly bill pricing cost payment renewal",
  },
  {
    question: "What kind of roles will I see?",
    answer: [
      "Yours — you tell us the titles, the level, the locations, the salary you will not go below, and the companies you never want to hear from again, and that is the filter",
      "A short, relevant list every morning beats a hundred near-misses, so we would rather send you four roles you would genuinely take than forty you would not",
    ],
    jobbyAdvocacy:
      "Only roles matching your exact titles, seniority, location, and salary floor — four genuine fits beat forty near-misses",
    keywords: "roles jobs titles salary remote filter companies",
  },
  {
    question: "How soon does it start?",
    answer: [
      "Fast — your first set of roles is usually with you the day after you finish setting up, and applications go out from that very first batch",
      "You choose the pace from there — push hard for a fortnight, or keep it ticking over in the background",
    ],
    jobbyAdvocacy:
      "Your first curated batch usually lands the very next day after setup, and you set the pace from there",
    keywords: "fast start timeline speed soon tomorrow",
  },
  {
    question: "Can I pause?",
    answer: [
      "Any time, in one click, no phone call and no retention script",
      "A paused account sends nothing and spends nothing from your balance, and you pick up exactly where you left off",
      "Worth knowing: pausing does not extend the package's validity window — the full terms are in our Terms of Service",
    ],
    jobbyAdvocacy:
      "Pause in one click anytime with zero retention hoops — nothing goes out and your remaining balance stays untouched",
    keywords: "pause stop hold break balance terms",
  },
  {
    question: "Is my information safe?",
    answer: [
      "Yes — your CV and your search stay yours: encrypted, walled off from every other client, and never sold, not to recruiters and not to anyone",
      "Your current employer will not hear from us",
      "Ask us to delete everything and we will, no questions asked",
    ],
    jobbyAdvocacy:
      "Your CV and search stay encrypted, private, and completely invisible to your current employer — and we delete everything on request",
    keywords: "privacy safe security employer confidential data delete",
  },
  {
    question: "Do you guarantee interviews?",
    answer: [
      "Nobody honest can promise you a job — but we can promise the work",
      "Every role worth your time gets found, gets a CV written for it, and gets your name in front of the person who decides",
      "You get to spend your energy preparing instead of applying, which is where it was always better spent",
    ],
    jobbyAdvocacy:
      "No gimmicky promises — we guarantee the relentless craft of matching, tailoring, and submitting so your energy goes straight into interviews",
    keywords: "guarantee interviews promise offer results",
  },
  {
    question: "Who is behind this?",
    answer: [
      "A small team who have sat on both sides of the table — sent the hundreds of applications, and read them",
      "We built the thing we wanted back then: not a robot blasting one CV everywhere, and not a coach charging thousands to tell you what you already know",
    ],
    jobbyAdvocacy:
      "Built by people who have both applied and hired — combining thoughtful human judgment with sharp tooling instead of mass CV spam",
    keywords: "team founders who company humans behind",
  },
];

const QUICK_TOPICS: ReadonlyArray<{ label: string; faqIndex: number }> = [
  { label: "Free trial", faqIndex: 1 },
  { label: "No subscription", faqIndex: 3 },
  { label: "How we apply", faqIndex: 0 },
  { label: "Privacy", faqIndex: 7 },
];

/**
 * V6 "Ask Jobby Anything" Mascot Advocate FAQ:
 * - Left sticky column is Jobby's live Q&A desk: 3D Jobby + conversational advocacy speech
 *   bubble (with upward pointer tail) + interactive "Ask me anything..." quick-matcher +
 *   topic shortcuts.
 * - Right column preserves all 10 canonical FAQ items verbatim in smooth SSR-accessible accordions.
 */
export function FaqSection() {
  const { motionPaused, triggerReaction } = useLandingMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [query, setQuery] = useState("");

  const selectQuestion = (idx: number) => {
    setOpenIndex(idx);
    triggerReaction("nod");
  };

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
    triggerReaction("nod");
  };

  const handleAskChange = (value: string) => {
    setQuery(value);
    const trimmed = value.trim().toLowerCase();
    if (!trimmed) return;

    const matchIdx = COMMON_FAQ_ITEMS.findIndex(
      (item) =>
        item.question.toLowerCase().includes(trimmed) ||
        item.answer.join(" ").toLowerCase().includes(trimmed) ||
        item.keywords.toLowerCase().includes(trimmed),
    );

    if (matchIdx !== -1 && matchIdx !== openIndex) {
      setOpenIndex(matchIdx);
      triggerReaction("shine");
    }
  };

  const activeFaq = openIndex !== null ? COMMON_FAQ_ITEMS[openIndex] : null;
  const trimmedQuery = query.trim().toLowerCase();
  const matchedIndices = trimmedQuery
    ? COMMON_FAQ_ITEMS.map((item, idx) => ({ item, idx })).filter(
        ({ item }) =>
          item.question.toLowerCase().includes(trimmedQuery) ||
          item.answer.join(" ").toLowerCase().includes(trimmedQuery) ||
          item.keywords.toLowerCase().includes(trimmedQuery),
      )
    : null;

  const speechText =
    trimmedQuery && matchedIndices && matchedIndices.length === 0
      ? "I didn't spot that exact word below — book a quick call and our team will answer it straight"
      : activeFaq
        ? activeFaq.jobbyAdvocacy
        : "Ask me anything about how we apply, the 14-day free trial, or one-time pricing";

  return (
    <section id="faq" className="relative scroll-mt-24 pb-10 lg:pb-12">
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-9">
        {/* Left: Jobby's "Ask Me Anything" Advocacy Desk */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--app-header-h)+1.5rem)]">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-surge-fg">
              Ask Jobby anything
            </span>
            <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight text-surge-fg sm:text-4xl lg:text-headline-lg">
              Straight <em className="font-light italic text-surge-fg">answers</em>
            </h2>
            <p className="mt-2 text-body-md font-light leading-relaxed text-surge-fg">
              Plain details on how applications go out, how the free trial works, and what you pay
            </p>

            {/* Grounded 3D Jobby + Conversational Advocacy Speech Bubble */}
            <div className="mt-4 flex flex-col items-start gap-2.5">
              <JobbyAnchorSlot
                id="faq"
                showMobileBadge={true}
                ariaLabel="Jobby advocating and answering your questions"
                className="h-28 w-28 lg:h-32 lg:w-32"
              />

              <JobbyTourSpeech
                anchor="faq"
                variant="advocate"
                text={speechText}
                className="w-full"
              />
            </div>

            {/* Interactive "Ask me anything" quick-matcher */}
            <div className="mt-3.5">
              <label htmlFor="faq-ask-jobby-input" className="sr-only">
                Ask Jobby a question
              </label>
              <div className="relative">
                <input
                  id="faq-ask-jobby-input"
                  type="search"
                  value={query}
                  onChange={(e) => handleAskChange(e.target.value)}
                  placeholder="Ask me anything — trial, subscription, privacy"
                  className="w-full rounded-xl border border-surge-borderStrong bg-white/95 px-4 py-2.5 text-sm font-normal text-surge-fg placeholder:font-light placeholder:text-surge-fg focus:border-surge-fg focus:outline-none focus:ring-1 focus:ring-surge-fg"
                />
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-surge-fg">
                <span className="font-light">Popular:</span>
                {QUICK_TOPICS.map((topic) => {
                  const active = openIndex === topic.faqIndex && !trimmedQuery;
                  return (
                    <button
                      key={topic.label}
                      type="button"
                      onClick={() => {
                        setQuery("");
                        selectQuestion(topic.faqIndex);
                      }}
                      className={`text-surge-fg underline-offset-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg ${
                        active
                          ? "font-semibold underline"
                          : "font-normal hover:font-medium hover:underline"
                      }`}
                    >
                      {topic.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Clean Accessible Disclosure Rows (all 10 preserved in SSR HTML) */}
        <div className="space-y-2 lg:col-span-7">
          {COMMON_FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const isMatch =
              !trimmedQuery ||
              item.question.toLowerCase().includes(trimmedQuery) ||
              item.answer.join(" ").toLowerCase().includes(trimmedQuery) ||
              item.keywords.toLowerCase().includes(trimmedQuery);
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-trigger-${idx}`;

            return (
              <div
                key={item.question}
                hidden={!isMatch}
                className={`rounded-2xl border bg-white/92 backdrop-blur-[2px] transition-colors ${
                  isOpen
                    ? "border-surge-fg/45 shadow-soft"
                    : "border-surge-border hover:border-surge-borderStrong"
                }`}
              >
                <h3 className="m-0 text-base font-semibold">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(idx)}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-3.5 text-left text-base font-semibold text-surge-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
                  >
                    <span>{item.question}</span>
                    <svg
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 text-surge-fg ${
                        motionPaused ? "" : "transition-transform duration-300"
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
                    motionPaused ? "" : "transition-[grid-template-rows] duration-300 ease-out"
                  } ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-1.5 border-t border-surge-border px-5 py-3.5 text-sm font-light leading-relaxed text-surge-fg">
                      {item.answer.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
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
