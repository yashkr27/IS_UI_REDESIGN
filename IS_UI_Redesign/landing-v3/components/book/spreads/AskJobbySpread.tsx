"use client";

import { useState } from "react";
import Link from "next/link";
import { COMMON_FAQ_ITEMS } from "@/components/marketing/FaqSection";
import { Icon } from "@/components/marketing/Icon";
import { BookJobbySlot } from "@/components/book/BookJobbySlot";
import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";

/**
 * Sheet 6 — Sharp Architectural Ask-Jobby Desk + Closing Strip:
 * - Zero curved pills or circular cards: sharp rectangular search input, left-ink-barred
 *   reply docket, razor-sharp 2x5 topic grid with hard offset active shadow, chamfered
 *   Book a call CTA, and crisp rectangular Sign in button.
 */
export function AskJobbySpread() {
  const book = useBookOrchestrator();
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [query, setQuery] = useState("");

  const selectQuestion = (idx: number) => {
    setSelectedIndex(idx);
    book?.triggerReaction("nod");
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

    if (matchIdx !== -1 && matchIdx !== selectedIndex) {
      setSelectedIndex(matchIdx);
      book?.triggerReaction("shine");
    }
  };

  const trimmedQuery = query.trim().toLowerCase();
  const matchedList = trimmedQuery
    ? COMMON_FAQ_ITEMS.map((item, idx) => ({ item, idx })).filter(
        ({ item }) =>
          item.question.toLowerCase().includes(trimmedQuery) ||
          item.answer.join(" ").toLowerCase().includes(trimmedQuery) ||
          item.keywords.toLowerCase().includes(trimmedQuery),
      )
    : null;

  const activeFaq = COMMON_FAQ_ITEMS[selectedIndex] ?? COMMON_FAQ_ITEMS[0];
  const noMatch = Boolean(trimmedQuery && matchedList && matchedList.length === 0);

  return (
    <section
      id="faq"
      aria-label="Ask Jobby anything and closing call to action"
      className="flex min-h-full w-full flex-1 flex-col justify-between gap-2.5 sm:gap-3 lg:min-h-0 lg:flex-none"
    >
      {/* Main Conversational Agent Split */}
      <div className="flex flex-1 flex-col gap-2.5 sm:gap-3 lg:grid lg:flex-none lg:grid-cols-12 lg:items-start lg:gap-5">
        {/* Top / Left: 3D Jobby + Sharp Search Input + Left-Barred Reply Docket */}
        <div className="flex flex-col gap-2 sm:gap-2.5 lg:col-span-6">
          <div className="flex items-center gap-3">
            <BookJobbySlot
              role="faq"
              ariaLabel="Jobby answering any question"
              className="h-14 w-14 sm:h-20 sm:w-20"
            />
            <div>
              <h2 className="font-serif text-2xl font-normal tracking-tight text-surge-fg sm:text-3xl">
                Ask Jobby <em className="font-light italic">anything</em>
              </h2>
              <p className="text-xs font-light text-surge-fg">
                Tap a common question or type your own below
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="faq-ask-jobby-input" className="sr-only">
              Ask Jobby a question
            </label>
            <input
              id="faq-ask-jobby-input"
              type="search"
              value={query}
              onChange={(e) => handleAskChange(e.target.value)}
              placeholder="Ask Jobby — trial, subscription, privacy, apply"
              className="w-full rounded-none border border-surge-fg/40 bg-white px-3.5 py-2 text-xs font-normal text-surge-fg placeholder:font-light placeholder:text-surge-fg focus:border-surge-fg focus:outline-none focus:ring-1 focus:ring-surge-fg sm:text-sm"
            />
          </div>

          <div
            data-jobby-speech="faq"
            data-active-faq-index={selectedIndex}
            className="rounded-none border border-surge-fg/25 border-l-[3px] border-l-surge-fg bg-surge-containerLow/80 p-3 sm:p-3.5"
          >
            {noMatch ? (
              <p className="text-xs font-normal leading-relaxed text-surge-fg sm:text-sm">
                I didn&apos;t spot that exact word — book a quick call and our team will answer it
                straight
              </p>
            ) : (
              <>
                <p className="text-xs font-semibold text-surge-fg sm:text-sm">
                  {activeFaq.jobbyAdvocacy}
                </p>
                <div className="mt-1.5 space-y-1 border-t border-surge-borderStrong pt-1.5 text-xs font-light leading-snug text-surge-fg">
                  {activeFaq.answer.slice(0, 2).map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Middle / Right: Sharp Geometric 10-Question Interactive Grid */}
        <div className="grid flex-1 grid-cols-2 auto-rows-fr gap-2 lg:col-span-6 lg:flex-none lg:auto-rows-auto">
          {COMMON_FAQ_ITEMS.map((item, idx) => {
            const active = selectedIndex === idx && !noMatch;
            const visible =
              !trimmedQuery ||
              item.question.toLowerCase().includes(trimmedQuery) ||
              item.answer.join(" ").toLowerCase().includes(trimmedQuery) ||
              item.keywords.toLowerCase().includes(trimmedQuery);
            return (
              <button
                key={item.question}
                id={`faq-trigger-${idx}`}
                type="button"
                aria-expanded={active}
                hidden={!visible}
                onClick={() => {
                  setQuery("");
                  selectQuestion(idx);
                }}
                className={`min-h-[42px] items-center justify-between gap-2 rounded-none border px-3 py-2 text-left text-xs leading-snug ${
                  visible ? "flex" : "hidden"
                } ${
                  active
                    ? "border-2 border-surge-fg border-l-[3px] border-l-emerald-600 bg-surge-containerLow font-semibold text-surge-fg geo-hard-shadow-sm"
                    : "border-surge-fg/25 bg-white font-normal text-surge-fg hover:border-surge-fg"
                }`}
              >
                <span className="line-clamp-2">{item.question}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sharp Closing Call-to-Action & Footer Bar */}
      <footer className="flex flex-col gap-2 border-t border-surge-fg/20 pt-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-surge-fg">
          <span className="font-serif text-sm font-normal">
            Ready to start interviewing?
          </span>
          <span className="font-light">© {new Date().getFullYear()} InterviewSurge</span>
          <a href="mailto:support@interviewsurge.com" className="font-light underline-offset-4 hover:underline">
            support@interviewsurge.com
          </a>
        </div>

        <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:shrink-0">
          <Link
            href="/book-a-call"
            className="geo-chamfer inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-none bg-surge-fg px-5 py-1.5 text-xs font-semibold text-surge-bg transition-transform hover:-translate-y-0.5 sm:min-h-0"
          >
            Book a call
            <Icon name="arrow-forward" className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-[40px] items-center justify-center rounded-none border border-surge-fg bg-white px-4 py-1.5 text-xs font-semibold text-surge-fg transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:geo-hard-shadow-sm sm:min-h-0"
          >
            Sign in
          </Link>
        </div>
      </footer>
    </section>
  );
}
