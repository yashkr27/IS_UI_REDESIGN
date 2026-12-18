"use client";

import { useState } from "react";
import Link from "next/link";
import { COMMON_FAQ_ITEMS } from "@/components/marketing/FaqSection";
import { Icon } from "@/components/marketing/Icon";
import { BookJobbySlot } from "@/components/book/BookJobbySlot";
import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";

/**
 * Sheet 6 — Immediately Intuitive FAQ Desk (Sticky Header + Mobile Inline Accordion + Desktop Q -> A Console):
 * - Sticky top header announces "FAQ · Frequently asked questions" on both mobile and desktop.
 * - Mobile (< lg): True single-column inline accordion with unmistakable `+ / −` toggles and
 *   Question 01 open directly underneath itself on frame 1.
 * - Desktop (>= lg): Linked 2-column Master -> Detail Q&A Reader where the solid-black active
 *   question points (`→`) directly into the Answer Card echoing the selected Question + Prev/Next controls.
 */
export function AskJobbySpread() {
  const book = useBookOrchestrator();
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [mobileCollapsed, setMobileCollapsed] = useState<boolean>(false);
  const [query, setQuery] = useState("");

  const selectQuestion = (idx: number, allowMobileToggle: boolean = false) => {
    if (allowMobileToggle && idx === selectedIndex) {
      setMobileCollapsed((c) => !c);
    } else {
      setSelectedIndex(idx);
      setMobileCollapsed(false);
    }
    book?.triggerReaction("nod");
  };

  const stepQuestion = (delta: -1 | 1) => {
    setQuery("");
    setMobileCollapsed(false);
    setSelectedIndex((curr) => (curr + delta + COMMON_FAQ_ITEMS.length) % COMMON_FAQ_ITEMS.length);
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

    if (matchIdx !== -1) {
      setMobileCollapsed(false);
      if (matchIdx !== selectedIndex) {
        setSelectedIndex(matchIdx);
        book?.triggerReaction("shine");
      }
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
  const activeNum = String(selectedIndex + 1).padStart(2, "0");

  return (
    <section
      id="faq"
      aria-label="Frequently asked questions and closing call to action"
      className="flex min-h-full w-full flex-1 flex-col justify-between gap-2.5 sm:gap-3"
    >
      {/* Sticky Topic Header — Immediately Announces FAQ */}
      <div
        data-sticky-sheet-header="faq"
        className="sticky top-0 z-20 -mx-3.5 -mt-3 flex items-center justify-between gap-2 border-b-2 border-surge-fg bg-white px-3.5 py-2 sm:-mx-6 sm:-mt-4 sm:px-6 sm:py-2.5 lg:-mx-8 lg:-mt-4 lg:px-8"
      >
        <div className="flex items-center gap-2.5">
          <h2 className="font-serif text-lg font-normal tracking-tight text-surge-fg sm:text-xl">
            FAQ
          </h2>
          <span className="border-l-2 border-emerald-600 pl-2 font-mono text-[10px] font-bold uppercase tracking-widest text-surge-fg">
            Frequently asked questions
          </span>
        </div>

        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-surge-fg">
          {COMMON_FAQ_ITEMS.length} answers
        </span>
      </div>

      {/* Compact Jobby + Live Search Strip */}
      <div className="flex items-center gap-3">
        <BookJobbySlot
          role="faq"
          ariaLabel="Jobby answering any question"
          className="h-12 w-12 sm:h-14 sm:w-14"
        />
        <div className="relative flex-1">
          <label htmlFor="faq-ask-jobby-input" className="sr-only">
            Search questions or ask Jobby
          </label>
          <input
            id="faq-ask-jobby-input"
            type="search"
            value={query}
            onChange={(e) => handleAskChange(e.target.value)}
            placeholder="Search questions or ask Jobby — trial, subscription, privacy"
            className="w-full rounded-none border border-surge-fg/45 bg-white px-3 py-2 pr-14 text-xs font-normal text-surge-fg placeholder:font-light placeholder:text-surge-fg focus:border-surge-fg focus:outline-none focus:ring-1 focus:ring-surge-fg sm:text-sm"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-none border border-surge-fg/30 bg-surge-containerLow px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-surge-fg hover:border-surge-fg"
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      {/* Main Q&A Body: Inline Expandable Accordion on Mobile (< lg) + Linked Master -> Detail Console on Desktop (>= lg) */}
      <div className="flex flex-1 flex-col gap-2.5 lg:grid lg:grid-cols-12 lg:items-stretch lg:gap-4">
        {/* Left / Full-Width: All 10 Semantic Questions (Inline Accordion on Mobile, Selector Grid on Desktop) */}
        <div className="flex flex-1 flex-col lg:col-span-6">
          <div className="mb-1.5 hidden items-center justify-between lg:flex">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-surge-fg">
              01–10 · Select a question
            </span>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
              Click any topic →
            </span>
          </div>

          {noMatch ? (
            <div className="rounded-none border border-surge-fg/30 border-l-[3px] border-l-surge-fg bg-surge-containerLow/80 p-3 text-xs leading-relaxed text-surge-fg lg:hidden">
              I didn&apos;t spot that exact word — book a quick call and our team will answer it
              straight
            </div>
          ) : null}

          <div
            className={`flex flex-1 flex-col divide-y divide-surge-borderStrong border border-surge-fg/30 bg-white lg:grid lg:grid-cols-2 lg:gap-1.5 lg:divide-y-0 lg:border-0 lg:bg-transparent ${
              noMatch ? "hidden lg:grid" : ""
            }`}
          >
            {COMMON_FAQ_ITEMS.map((item, idx) => {
              const active = selectedIndex === idx && !noMatch;
              const mobileExpanded = active && !mobileCollapsed;
              const num = String(idx + 1).padStart(2, "0");
              const visible =
                !trimmedQuery ||
                item.question.toLowerCase().includes(trimmedQuery) ||
                item.answer.join(" ").toLowerCase().includes(trimmedQuery) ||
                item.keywords.toLowerCase().includes(trimmedQuery);

              return (
                <div
                  key={item.question}
                  hidden={!visible}
                  className={`${visible ? "flex" : "hidden"} flex-col`}
                >
                  <button
                    id={`faq-trigger-${idx}`}
                    type="button"
                    aria-expanded={active}
                    onClick={() => {
                      if (trimmedQuery) setQuery("");
                      selectQuestion(idx, true);
                    }}
                    className={`flex min-h-[38px] w-full items-center justify-between gap-2 rounded-none px-2.5 py-2 text-left text-xs leading-snug transition-colors lg:min-h-[46px] lg:border lg:px-2.5 ${
                      active
                        ? "border-l-[3px] border-l-emerald-500 bg-surge-fg font-semibold text-white lg:border-2 lg:border-surge-fg lg:border-l-[3px] lg:border-l-emerald-500 lg:geo-hard-shadow-sm"
                        : "bg-white font-medium text-surge-fg hover:bg-surge-containerLow lg:border-surge-fg/25 lg:hover:border-surge-fg"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`shrink-0 font-mono text-[10px] font-bold ${
                          active ? "text-white" : "text-surge-fg"
                        }`}
                      >
                        {num}
                      </span>
                      <span className="line-clamp-2">{item.question}</span>
                    </span>

                    {/* Mobile Inline Accordion + / − Indicator */}
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center border font-mono text-xs font-bold lg:hidden ${
                        mobileExpanded
                          ? "border-white/50 bg-white text-surge-fg"
                          : "border-surge-fg/35 bg-surge-containerLow text-surge-fg"
                      }`}
                    >
                      {mobileExpanded ? "−" : "+"}
                    </span>

                    {/* Desktop Master -> Detail Arrow Indicator */}
                    <span
                      aria-hidden="true"
                      className={`hidden shrink-0 font-mono text-xs font-bold lg:inline ${
                        active ? "text-white" : "text-surge-fg"
                      }`}
                    >
                      {active ? "→" : "›"}
                    </span>
                  </button>

                  {/* Mobile Inline Answer Panel Directly Beneath Active Question */}
                  {mobileExpanded ? (
                    <div
                      data-faq-mobile-answer={idx}
                      className="border-t border-surge-fg/15 border-l-[3px] border-l-emerald-600 bg-surge-containerLow/85 px-3 py-2.5 lg:hidden"
                    >
                      <div className="font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-700">
                        Jobby&apos;s answer
                      </div>
                      <p className="mt-1 text-xs font-semibold leading-snug text-surge-fg">
                        {item.jobbyAdvocacy}
                      </p>
                      <p className="mt-1 text-xs font-light leading-snug text-surge-fg">
                        {item.answer[0]}
                      </p>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right (Desktop >= lg): Dedicated Answer Reader Echoing Selected Question + Prev/Next */}
        <div
          data-faq-desktop-answer="true"
          data-jobby-speech="faq"
          data-active-faq-index={selectedIndex}
          className="hidden flex-col justify-between rounded-none border-2 border-surge-fg border-l-[4px] border-l-emerald-600 bg-white p-4 geo-hard-shadow-sm lg:col-span-6 lg:flex"
        >
          {noMatch ? (
            <div className="flex flex-1 flex-col justify-center gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-surge-fg">
                No direct match
              </span>
              <p className="text-sm font-semibold leading-relaxed text-surge-fg">
                I didn&apos;t spot that exact word — book a quick call and our team will answer it
                straight
              </p>
            </div>
          ) : (
            <>
              <div>
                {/* Question Index Header + Prev/Next Stepper */}
                <div className="flex items-center justify-between gap-2 border-b border-surge-borderStrong pb-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-surge-fg">
                    Question {activeNum} of {COMMON_FAQ_ITEMS.length}
                  </span>
                  <div className="inline-flex divide-x divide-surge-fg/35 border border-surge-fg/40 bg-white">
                    <button
                      type="button"
                      onClick={() => stepQuestion(-1)}
                      aria-label="Previous question"
                      className="px-2 py-0.5 font-mono text-[10px] font-bold text-surge-fg hover:bg-surge-containerLow"
                    >
                      ‹ Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => stepQuestion(1)}
                      aria-label="Next question"
                      className="px-2 py-0.5 font-mono text-[10px] font-bold text-surge-fg hover:bg-surge-containerLow"
                    >
                      Next ›
                    </button>
                  </div>
                </div>

                {/* Explicitly Echoed Question Title so the Q -> A Link is Instant on Frame 1 */}
                <h3
                  data-faq-active-question="true"
                  className="mt-2.5 font-serif text-xl font-semibold leading-snug tracking-tight text-surge-fg"
                >
                  {activeFaq.question}
                </h3>

                {/* Jobby's Straight Answer */}
                <div className="mt-3 border-t border-surge-border pt-2.5">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                    Jobby&apos;s answer
                  </span>
                  <p className="mt-1 text-sm font-semibold leading-snug text-surge-fg">
                    {activeFaq.jobbyAdvocacy}
                  </p>
                  <div className="mt-2 space-y-1.5 text-xs font-light leading-relaxed text-surge-fg">
                    {activeFaq.answer.slice(0, 2).map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-surge-border pt-2 font-mono text-[10px] font-normal uppercase tracking-wider text-surge-fg">
                <span>Click any question on the left to switch</span>
                <button
                  type="button"
                  onClick={() => stepQuestion(1)}
                  className="font-bold underline-offset-4 hover:underline"
                >
                  Next question →
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Sharp Closing Call-to-Action & Footer Bar */}
      <footer className="flex flex-col gap-2 border-t border-surge-fg/20 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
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
