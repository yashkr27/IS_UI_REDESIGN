"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/components/marketing/Icon";
import { JobbyTourSpeech } from "@/components/motion/JobbyTourSpeech";
import { BookJobbySlot } from "@/components/book/BookJobbySlot";
import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";
import {
  VisualStage1Rules,
  VisualStage2Matches,
  VisualStage3Alignment,
  VisualStage4Tailoring,
  VisualStage5HumanCheck,
  VisualStage6Submission,
  VisualStage7Dashboard,
  VisualStage8Interviews,
} from "@/components/book/spreads/VisualStageCanvases";

/** Calm, readable auto-advance cadence so visitors can read the bold step title comfortably. */
const AUTO_STEP_MS = 4200;

interface FlowStep {
  n: number;
  num: string;
  label: string;
  title: string;
  jobbyLine: string;
}

const FLOW_STEPS: readonly FlowStep[] = [
  {
    n: 1,
    num: "01",
    label: "Rules",
    title: "Set your rules",
    jobbyLine: "Lock in your titles, pay floor, and exclusions once",
  },
  {
    n: 2,
    num: "02",
    label: "Matches",
    title: "Curated matches",
    jobbyLine: "Verified fits surfaced alongside the hiring lead",
  },
  {
    n: 3,
    num: "03",
    label: "Align",
    title: "Role alignment",
    jobbyLine: "Every requirement scored against your real experience",
  },
  {
    n: 4,
    num: "04",
    label: "Tailor",
    title: "Per-role tailoring",
    jobbyLine: "Your real story shaped for that exact opening",
  },
  {
    n: 5,
    num: "05",
    label: "Check",
    title: "Human quality check",
    jobbyLine: "Complete dossier reviewed by a human before send",
  },
  {
    n: 6,
    num: "06",
    label: "Submit",
    title: "Handled submission",
    jobbyLine: "One OK from you — our team submits every form",
  },
  {
    n: 7,
    num: "07",
    label: "Track",
    title: "Live dashboard",
    jobbyLine: "Every submission, reply, and offer in one view",
  },
  {
    n: 8,
    num: "08",
    label: "Offers",
    title: "Focus on offers",
    jobbyLine: "Spend your energy winning interviews, not forms",
  },
];

/**
 * Sheet 2 — Sticky "How It Works" Header + Bold Step Lead + Calmed Supporting Visuals:
 * - Pinned sticky top bar makes "How it works" unmistakable on mobile and desktop.
 * - Bold solid-black step number (`03 / 08`) + large bold full step title (`Role alignment`)
 *   lead the visual hierarchy, while slowed, subtle stage visuals support without distracting.
 */
export function HowItWorksSpread() {
  const book = useBookOrchestrator();
  const [step, setStep] = useState(1);
  const [stepsPaused, setStepsPaused] = useState(false);

  const motionPaused = book?.motionPaused ?? false;
  const autoRunning = !motionPaused && !stepsPaused;

  const fireStepReaction = useCallback(
    (manual: boolean) => {
      book?.triggerReaction(manual ? "shine" : "nod");
    },
    [book],
  );

  useEffect(() => {
    if (!autoRunning) return;
    const id = window.setInterval(() => {
      setStep((curr) => {
        const next = (curr % 8) + 1;
        fireStepReaction(false);
        return next;
      });
    }, AUTO_STEP_MS);
    return () => window.clearInterval(id);
  }, [autoRunning, fireStepReaction]);

  const selectStep = (next: number, manual: boolean) => {
    setStep(next);
    if (manual) setStepsPaused(true);
    fireStepReaction(manual);
  };

  const cycleStep = (delta: -1 | 1) => {
    const next = ((step - 1 + delta + 8) % 8) + 1;
    selectStep(next, true);
  };

  const current = FLOW_STEPS[step - 1] ?? FLOW_STEPS[0];

  const renderVisual = () => {
    const props = {
      staticMotion: motionPaused,
      onUserInteract: () => setStepsPaused(true),
    };
    switch (step) {
      case 1:
        return <VisualStage1Rules {...props} />;
      case 2:
        return <VisualStage2Matches {...props} />;
      case 3:
        return <VisualStage3Alignment {...props} />;
      case 4:
        return <VisualStage4Tailoring {...props} />;
      case 5:
        return <VisualStage5HumanCheck />;
      case 6:
        return <VisualStage6Submission {...props} />;
      case 7:
        return <VisualStage7Dashboard {...props} />;
      case 8:
        return <VisualStage8Interviews {...props} />;
      default:
        return null;
    }
  };

  return (
    <section
      id="how-it-works"
      aria-label="How InterviewSurge works"
      data-flow-step={step}
      data-flow-paused={stepsPaused ? "true" : "false"}
      className="flex min-h-full w-full flex-1 flex-col justify-between gap-2.5 sm:gap-3"
    >
      {/* Sticky Topic Header — Always Announces "How it works" on Phone & Laptop */}
      <div
        data-sticky-sheet-header="how-it-works"
        className="sticky top-0 z-20 -mx-3.5 -mt-3 flex items-center justify-between gap-2 border-b-2 border-surge-fg bg-white px-3.5 py-2 sm:-mx-6 sm:-mt-4 sm:px-6 sm:py-2.5 lg:-mx-8 lg:-mt-4 lg:px-8"
      >
        <div className="flex items-center gap-2.5">
          <h2 className="font-serif text-lg font-normal tracking-tight text-surge-fg sm:text-xl">
            How it works
          </h2>
          <span className="border-l-2 border-emerald-600 pl-2 font-mono text-[10px] font-bold uppercase tracking-widest text-surge-fg">
            8-step workflow
          </span>
        </div>

        <button
          type="button"
          onClick={() => setStepsPaused((p) => !p)}
          aria-pressed={stepsPaused}
          aria-label={stepsPaused ? "Play steps" : "Pause steps"}
          className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-none border border-surge-fg bg-white px-2.5 text-[11px] font-semibold uppercase tracking-wider text-surge-fg transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:geo-hard-shadow-sm sm:h-8 sm:px-3"
        >
          <Icon name={stepsPaused ? "play-arrow" : "pause"} className="h-3.5 w-3.5" />
          <span>{stepsPaused ? "Play" : "Pause"}</span>
        </button>
      </div>

      {/* Dominant Bold Step Number + Full Step Name + Calm Explanation (Visual Focal Lead) */}
      <div className="flex items-center gap-3 pt-1 sm:gap-4">
        <BookJobbySlot
          role="walkthrough"
          ariaLabel="Jobby narrating the 8-step product flow"
          className="h-14 w-14 sm:h-[72px] sm:w-[72px]"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-flow-step-number="true"
              className="inline-flex items-center rounded-none bg-surge-fg px-2 py-0.5 font-mono text-xs font-extrabold tracking-wider text-white sm:px-2.5 sm:text-sm"
            >
              STEP {current.num} / 08
            </span>
            <h3
              data-flow-step-title="true"
              className="text-lg font-extrabold leading-tight tracking-tight text-surge-fg sm:text-2xl"
            >
              {current.title}
            </h3>
          </div>
          <div className="mt-1">
            <JobbyTourSpeech anchor="walkthrough" align="left" text={current.jobbyLine} />
          </div>
        </div>
      </div>

      {/* Sharp Rotated-Diamond 8-Node Architectural Track */}
      <div
        role="tablist"
        aria-label="Workflow steps"
        className="relative flex items-center justify-between px-2 py-1"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 top-[16px] h-[2px] bg-surge-border"
        >
          <div
            className="h-full bg-emerald-600 transition-[width] duration-500"
            style={{ width: `${((step - 1) / 7) * 100}%` }}
          />
        </div>

        {FLOW_STEPS.map((item) => {
          const active = item.n === step;
          const past = item.n < step;
          return (
            <button
              key={item.n}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`${item.num} ${item.label}`}
              onClick={() => selectStep(item.n, true)}
              className="group relative z-10 flex flex-col items-center gap-1.5 rounded-none focus-visible:outline-none"
            >
              <span
                className={`flex h-6 w-6 rotate-45 items-center justify-center rounded-none border font-mono text-[11px] transition-transform ${
                  active
                    ? "scale-110 border-2 border-surge-fg bg-surge-fg font-extrabold text-white shadow-soft"
                    : past
                      ? "border-emerald-600 bg-white font-bold text-emerald-700"
                      : "border-surge-fg/40 bg-white font-semibold text-surge-fg group-hover:border-surge-fg"
                }`}
              >
                <span className="-rotate-45">{item.n}</span>
              </span>
              <span
                className={`hidden font-mono text-[10px] uppercase tracking-wider sm:inline ${
                  active ? "font-extrabold text-surge-fg" : "font-normal text-surge-fg"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Supporting Visual Stage — Calm Crossfade (Supports the Bold Step Without Stealing Focus) */}
      <div className="relative flex min-h-[225px] w-full flex-1 items-center justify-center overflow-hidden rounded-none border border-surge-fg/20 bg-surge-bg/60 p-3.5 sm:min-h-[235px] sm:p-4">
        <motion.div
          key={step}
          initial={motionPaused ? false : { opacity: 0.78 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.34, ease: "easeOut" }}
          className="w-full"
        >
          {renderVisual()}
        </motion.div>
      </div>

      {/* Mobile Sharp Segmented Step Switcher Bar */}
      <div className="grid grid-cols-2 divide-x divide-surge-fg border border-surge-fg sm:hidden">
        <button
          type="button"
          onClick={() => cycleStep(-1)}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-none bg-white px-3 font-mono text-xs font-semibold uppercase tracking-wider text-surge-fg"
        >
          <span>←</span>
          <span>Prev step</span>
        </button>
        <button
          type="button"
          onClick={() => cycleStep(1)}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-none bg-surge-containerLow px-3 font-mono text-xs font-bold uppercase tracking-wider text-surge-fg"
        >
          <span>Next step</span>
          <span>→</span>
        </button>
      </div>
    </section>
  );
}
