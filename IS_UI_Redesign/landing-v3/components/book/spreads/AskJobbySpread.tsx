"use client";

import { useState } from "react";
import Link from "next/link";
import { COMMON_FAQ_ITEMS } from "@/components/marketing/FaqSection";
import { Icon } from "@/components/marketing/Icon";
import { BookJobbySlot } from "@/components/book/BookJobbySlot";
import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";

/**
 * Sheet 6 — Conversational Ask-Jobby Desk + Compact Closing Strip:
 * - Replaces the tall 10-card vertical accordion wall with a true conversational agent interface:
 *   3D Jobby + live reply plate + instant search bar + scannable 2-column grid of all 10 topics.
 * - Zero clipping on 1280x650 laptops AND 360x640 mobile screens!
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
      className="flex w-full flex-col gap-2 sm:gap-3"
    >
      {/* Main Conversational Agent Split */}
      <div className="grid grid-cols-1 items-start gap-2 sm:gap-3 lg:grid-cols-12 lg:gap-5">
        {/* Left: 3D Jobby + Live Conversational Reply + Search Input */}
        <div className="flex flex-col gap-1.5 sm:gap-2.5 lg:col-span-6">
          <div className="flex items-center gap-3">
            <BookJobbySlot
              role="faq"
              ariaLabel="Jobby answering any question"
              className="h-12 w-12 sm:h-20 sm:w-20"
            />
            <div>
              <h2 className="font-serif text-xl font-normal tracking-tight text-surge-fg sm:text-3xl">
                Ask Jobby <em className="font-light italic">anything</em>
              </h2>
              <p className="text-[11px] font-light text-surge-fg sm:text-xs">
                Tap a common question or type your own below
              </p>
            </div>
          </div>

          {/* Search Input */}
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
              className="w-full rounded-xl border border-surge-borderStrong bg-white px-3 py-1.5 text-xs font-normal text-surge-fg placeholder:font-light placeholder:text-surge-fg focus:border-surge-fg focus:outline-none focus:ring-1 focus:ring-surge-fg sm:px-3.5 sm:py-2 sm:text-sm"
            />
          </div>

          {/* Jobby's Live Reply Plate */}
          <div
            data-jobby-speech="faq"
            data-active-faq-index={selectedIndex}
            className="rounded-2xl border border-surge-fg/20 bg-surge-containerLow/80 p-2.5 shadow-soft sm:p-3.5"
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
                <div className="mt-1.5 space-y-1 border-t border-surge-border pt-1.5 text-[11px] font-light leading-snug text-surge-fg sm:text-xs">
                  {activeFaq.answer.slice(0, 2).map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: Scannable Compact 10-Question Interactive Topic Grid (Zero Vertical Clipping!) */}
        <div className="grid grid-cols-2 gap-1.5 lg:col-span-6 lg:gap-2">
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
                className={`items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left text-[11px] leading-snug sm:px-3 sm:py-2 sm:text-xs ${
                  visible ? "flex" : "hidden"
                } ${
                  active
                    ? "border-2 border-surge-fg bg-surge-containerLow font-semibold text-surge-fg shadow-soft"
                    : "border-surge-border bg-white font-normal text-surge-fg hover:border-surge-fg"
                }`}
              >
                <span className="line-clamp-2">{item.question}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Slim Closing Call-to-Action & Footer Bar */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-surge-border pt-2 sm:pt-2.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-surge-fg">
          <span className="font-serif text-sm font-normal">
            Ready to start interviewing?
          </span>
          <span className="font-light">© {new Date().getFullYear()} InterviewSurge</span>
          <a href="mailto:support@interviewsurge.com" className="font-light underline-offset-4 hover:underline">
            support@interviewsurge.com
          </a>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/book-a-call"
            className="inline-flex items-center gap-1.5 rounded-full bg-surge-fg px-4 py-1.5 text-xs font-semibold text-surge-bg shadow-soft hover:-translate-y-0.5"
          >
            Book a call
            <Icon name="arrow-forward" className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center rounded-full border border-surge-borderStrong bg-white px-4 py-1.5 text-xs font-semibold text-surge-fg hover:border-surge-fg"
          >
            Sign in
          </Link>
        </div>
      </footer>
    </section>
  );
}
