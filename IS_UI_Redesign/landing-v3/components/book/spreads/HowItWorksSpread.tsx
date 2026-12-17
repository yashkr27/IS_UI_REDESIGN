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

const AUTO_STEP_MS = 2400;

interface FlowStep {
  n: number;
  num: string;
  label: string;
  jobbyLine: string;
}

const FLOW_STEPS: readonly FlowStep[] = [
  { n: 1, num: "01", label: "Rules", jobbyLine: "Lock in your titles, pay floor, and exclusions once" },
  { n: 2, num: "02", label: "Matches", jobbyLine: "Verified fits surfaced alongside the hiring lead" },
  { n: 3, num: "03", label: "Align", jobbyLine: "Every requirement scored against your real experience" },
  { n: 4, num: "04", label: "Tailor", jobbyLine: "Your real story shaped for that exact opening" },
  { n: 5, num: "05", label: "Check", jobbyLine: "Complete dossier reviewed by a human before send" },
  { n: 6, num: "06", label: "Submit", jobbyLine: "One OK from you — our team submits every form" },
  { n: 7, num: "07", label: "Track", jobbyLine: "Every submission, reply, and offer in one view" },
  { n: 8, num: "08", label: "Offers", jobbyLine: "Spend your energy winning interviews, not forms" },
];

/**
 * Sheet 2 — Full-Height Visual 8-Stage Flow Machine Driven by Jobby:
 * - Expands cleanly across the full mobile screen (`min-h-full flex-1 justify-between`)
 *   so the interactive visual stage occupies the center with zero dead top/bottom gaps.
 * - Auto-drives steps 1 -> 8 every 2.4s while giving instant manual control via rail or step chevrons.
 */
export function HowItWorksSpread() {
  const book = useBookOrchestrator();
  const [step, setStep] = useState(1);
  const [stepsPaused, setStepsPaused] = useState(false);

  const motionPaused = book?.motionPaused ?? false;
  const autoRunning = !motionPaused && !stepsPaused;

  const fireStepReaction = useCallback(
    (next: number) => {
      if (next === 6 || next === 8) book?.triggerReaction("spin-hop");
      else if (next === 3) book?.triggerReaction("shine");
      else book?.triggerReaction("nod");
    },
    [book],
  );

  useEffect(() => {
    if (!autoRunning) return;
    const id = window.setInterval(() => {
      setStep((curr) => {
        const next = (curr % 8) + 1;
        fireStepReaction(next);
        return next;
      });
    }, AUTO_STEP_MS);
    return () => window.clearInterval(id);
  }, [autoRunning, fireStepReaction]);

  const selectStep = (next: number, manual: boolean) => {
    setStep(next);
    if (manual) setStepsPaused(true);
    fireStepReaction(next);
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
        return <VisualStage5HumanCheck {...props} />;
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
      className="flex min-h-full w-full flex-1 flex-col justify-between gap-3 sm:gap-3.5 lg:min-h-0 lg:flex-none"
    >
      {/* Top Header: 3D Jobby Narrating + Compact Step Controls */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <BookJobbySlot
            role="walkthrough"
            ariaLabel="Jobby narrating the 8-step product flow"
            className="h-16 w-16 sm:h-20 sm:w-20"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-surge-fg">
                Step {current.num} / 08 · {current.label}
              </span>
            </div>
            <div className="mt-1">
              <JobbyTourSpeech anchor="walkthrough" align="left" text={current.jobbyLine} />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setStepsPaused((p) => !p)}
          aria-pressed={stepsPaused}
          aria-label={stepsPaused ? "Play steps" : "Pause steps"}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-surge-borderStrong bg-white px-3 text-xs font-semibold text-surge-fg shadow-soft hover:border-surge-fg"
        >
          <Icon name={stepsPaused ? "play-arrow" : "pause"} className="h-3.5 w-3.5" />
          <span>{stepsPaused ? "Play" : "Pause"}</span>
        </button>
      </div>

      {/* Minimalist 8-Node Connected Visual Rail */}
      <div
        role="tablist"
        aria-label="Workflow steps"
        className="relative flex items-center justify-between px-1 py-1"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-[17px] h-[2px] bg-surge-border"
        >
          <div
            className="h-full bg-emerald-600 transition-[width] duration-300"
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
              className="group relative z-10 flex flex-col items-center gap-1 focus-visible:outline-none"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[11px] transition-transform sm:h-6 sm:w-6 sm:text-[10px] ${
                  active
                    ? "scale-110 border-surge-fg bg-surge-fg font-bold text-white shadow-soft"
                    : past
                      ? "border-emerald-600 bg-white font-semibold text-emerald-700"
                      : "border-surge-borderStrong bg-white font-normal text-surge-fg group-hover:border-surge-fg"
                }`}
              >
                {item.n}
              </span>
              <span
                className={`hidden text-[10px] sm:inline ${
                  active ? "font-semibold text-surge-fg" : "font-light text-surge-fg"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Kinetic Visual SVG Stage — Expands to Fill Available Mobile Height Cleanly */}
      <div className="relative flex min-h-[250px] w-full flex-1 items-center justify-center overflow-hidden rounded-2xl border border-surge-border bg-surge-bg/70 p-3.5 shadow-inner sm:min-h-[250px] sm:p-5 lg:min-h-[245px] lg:flex-none">
        <motion.div
          key={step}
          initial={motionPaused ? false : { opacity: 0.4, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="w-full"
        >
          {renderVisual()}
        </motion.div>
      </div>

      {/* Mobile Step Switcher Bar (Thumb-Friendly Prev/Next Step Below Stage) */}
      <div className="flex items-center justify-between gap-2 sm:hidden">
        <button
          type="button"
          onClick={() => cycleStep(-1)}
          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl border border-surge-borderStrong bg-white px-3 text-xs font-semibold text-surge-fg shadow-soft"
        >
          <span>←</span>
          <span>Prev step</span>
        </button>
        <button
          type="button"
          onClick={() => cycleStep(1)}
          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl border border-surge-fg bg-surge-containerLow px-3 text-xs font-semibold text-surge-fg shadow-soft"
        >
          <span>Next step</span>
          <span>→</span>
        </button>
      </div>
    </section>
  );
}
