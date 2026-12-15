"use client";

import { useEffect, useState } from "react";
import type { MotionValue } from "framer-motion";
import { FloatingCard } from "@/components/motion/FloatingCard";
import { Icon } from "@/components/marketing/Icon";
import { useLandingMotion } from "@/components/motion/LandingMotionProvider";

interface FloatingInfoCardsProps {
  cardAY?: MotionValue<number>;
  cardBY?: MotionValue<number>;
  cardCY?: MotionValue<number>;
  cardOpacity?: MotionValue<number>;
}

/**
 * V6 Auto-Touring Hero Product Artifacts:
 * - Automatically spotlights the 3 core InterviewSurge pillars in sequence (2.8s cadence)
 *   right on load—no click or hover required—while Jobby turns his head toward the active
 *   card and narrates that step below.
 * - Hovering any card pauses the cycle on that card; moving away resumes smoothly.
 * - Positioned in measured peripheral safe zones with translucent surfaces so the live
 *   background lattice breathes through and Jobby's face & rays stay 100% unobstructed.
 */
export function FloatingInfoCards({
  cardAY,
  cardBY,
  cardCY,
  cardOpacity,
}: FloatingInfoCardsProps) {
  const {
    motionPaused,
    heroIntroPhase,
    heroSpotlightIndex,
    setHeroSpotlightIndex,
    triggerReaction,
  } = useLandingMotion();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    if (motionPaused || hoveredIdx !== null || heroIntroPhase !== "tour") return;
    const id = window.setInterval(() => {
      setHeroSpotlightIndex((curr) => (curr + 1) % 3);
      triggerReaction("shine");
    }, 2800);
    return () => window.clearInterval(id);
  }, [motionPaused, hoveredIdx, heroIntroPhase, setHeroSpotlightIndex, triggerReaction]);

  // Hold cards calm while Jobby waves & introduces himself, gently cue Card 1 on handoff, then spotlight 0->1->2
  const activeIdx =
    hoveredIdx !== null
      ? hoveredIdx
      : heroIntroPhase === "tour"
        ? heroSpotlightIndex
        : heroIntroPhase === "handoff"
          ? 0
          : -1;

  const focusCard = (idx: number, tiltDir: number) => {
    setHoveredIdx(idx);
    setHeroSpotlightIndex(idx);
    triggerReaction("card-hover", tiltDir);
  };

  return (
    <div data-hero-spotlight={activeIdx}>
      {/* Card 1: Top-left peripheral safe zone (lg+) */}
      <FloatingCard
        floatDistance={4}
        duration={4.8}
        delay={0}
        scrollY={cardAY}
        scrollOpacity={cardOpacity}
        onEngage={() => focusCard(0, -1)}
        active={activeIdx === 0}
        className="pointer-events-auto absolute left-0 top-2 z-10 hidden w-[198px] lg:block xl:w-[208px]"
      >
        <div
          onMouseLeave={() => setHoveredIdx(null)}
          className="flex items-start gap-2.5"
        >
          <span
            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
              activeIdx === 0 ? "bg-surge-fg text-surge-bg" : "bg-surge-containerHigh text-surge-fg"
            }`}
          >
            <Icon name="contacts" className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-label-caps font-medium uppercase tracking-wider text-surge-fg">
              Matched roles
            </p>
            <p className="mt-0.5 text-body-sm font-bold leading-snug text-surge-fg">
              Staff Frontend Engineer
            </p>
            <p className="mt-0.5 text-xs font-light text-surge-fg">Curated to your criteria</p>
          </div>
        </div>
      </FloatingCard>

      {/* Card 2: Bottom-left peripheral safe zone on xl+ only */}
      <FloatingCard
        floatDistance={5}
        duration={5.4}
        delay={0.9}
        scrollY={cardBY}
        scrollOpacity={cardOpacity}
        onEngage={() => focusCard(1, -0.8)}
        active={activeIdx === 1}
        className="pointer-events-auto absolute bottom-14 left-0 z-10 hidden w-[204px] xl:block"
      >
        <div onMouseLeave={() => setHoveredIdx(null)}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-caps font-medium uppercase tracking-wider text-surge-fg">
              Role-tailored CV
            </span>
            <Icon
              name="verified"
              className={`h-4 w-4 transition-colors ${
                activeIdx === 1 ? "text-emerald-600" : "text-emerald-700/70"
              }`}
            />
          </div>
          <p className="mt-1 text-body-sm font-bold text-surge-fg">Grounded in your record</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {["React", "Platform", "Scale"].map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-surge-containerLow px-2 py-0.5 text-[11px] font-medium text-surge-fg"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </FloatingCard>

      {/* Card 3: Bottom-right peripheral safe zone (lg+) */}
      <FloatingCard
        floatDistance={4}
        duration={5.1}
        delay={1.5}
        scrollY={cardCY}
        scrollOpacity={cardOpacity}
        onEngage={() => focusCard(2, 1)}
        active={activeIdx === 2}
        className="pointer-events-auto absolute bottom-16 right-0 z-10 hidden w-[198px] lg:block xl:w-[208px]"
      >
        <div
          onMouseLeave={() => setHoveredIdx(null)}
          className="flex items-start gap-2.5"
        >
          <span
            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
              activeIdx === 2
                ? "bg-emerald-600 text-white"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            <Icon name="task-alt" className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-label-caps font-medium uppercase tracking-wider text-surge-fg">
              Application prepared
            </p>
            <p className="mt-0.5 text-body-sm font-bold leading-snug text-surge-fg">
              Ready for your review
            </p>
            <p className="mt-0.5 text-xs font-light text-surge-fg">Approve once — we submit</p>
          </div>
        </div>
      </FloatingCard>

      {/* 1024-1279px (lg only): third card cleanly in-flow below studio */}
      <div className="mt-3 hidden lg:block xl:hidden">
        <div className="mx-auto flex max-w-sm items-center justify-between gap-3 rounded-2xl border border-surge-border bg-white/92 px-4 py-3 shadow-soft backdrop-blur-[2px]">
          <div>
            <p className="text-label-caps font-medium uppercase tracking-wider text-surge-fg">
              Role-tailored CV
            </p>
            <p className="mt-0.5 text-body-sm font-bold text-surge-fg">
              Grounded in your record
            </p>
          </div>
          <div className="flex gap-1.5">
            {["React", "Platform"].map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-surge-containerLow px-2.5 py-0.5 text-[11px] font-medium text-surge-fg"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile / Tablet (< 1024px): clean 3-card row beneath bounded studio */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:hidden">
        {[
          { label: "Matched roles", desc: "Curated to your criteria" },
          { label: "Role-tailored CV", desc: "Grounded in your record" },
          { label: "Application prepared", desc: "Approve once — we submit" },
        ].map((card, idx) => (
          <div
            key={card.label}
            className={`rounded-xl border p-3 shadow-soft transition-colors ${
              activeIdx === idx
                ? "border-surge-fg/50 bg-white/95"
                : "border-surge-border bg-white/88"
            }`}
          >
            <p className="text-label-caps font-medium uppercase tracking-wider text-surge-fg">
              {card.label}
            </p>
            <p className="mt-0.5 text-body-sm font-bold text-surge-fg">{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
