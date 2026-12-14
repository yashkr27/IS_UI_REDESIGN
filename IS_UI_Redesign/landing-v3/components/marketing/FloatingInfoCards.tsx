"use client";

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
 * Measured safe-zone hero product artifacts orbiting Jobby without crossing
 * his face, eyes, mouth, or 5 idea rays at any animation phase or desktop width:
 * - xl+ (>= 1280px): 3 compact peripheral cards in outer safe zones, layered cleanly
 *   at z-10 behind the persistent Jobby layer (z-20) so nothing ever clips his face.
 * - lg (1024-1279px): 2 peripheral cards (top-left + bottom-right), with the 3rd
 *   rendered in-flow directly beneath the studio so zero crowding occurs.
 * - < 1024px: clean 3-card row below the bounded mobile studio.
 */
export function FloatingInfoCards({
  cardAY,
  cardBY,
  cardCY,
  cardOpacity,
}: FloatingInfoCardsProps) {
  const { triggerReaction } = useLandingMotion();

  return (
    <>
      {/* Card 1: Top-left peripheral safe zone (lg+) */}
      <FloatingCard
        floatDistance={4}
        duration={4.8}
        delay={0}
        scrollY={cardAY}
        scrollOpacity={cardOpacity}
        onEngage={() => triggerReaction("card-hover", -1)}
        className="pointer-events-auto absolute left-0 top-2 z-10 hidden w-[196px] lg:block xl:w-[206px]"
      >
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surge-fg text-surge-bg">
            <Icon name="contacts" className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-label-caps font-semibold uppercase tracking-wider text-surge-muted">
              Matched roles
            </p>
            <p className="mt-0.5 text-body-sm font-semibold leading-snug text-surge-fg">
              Staff Frontend Engineer
            </p>
            <p className="mt-0.5 text-xs text-surge-muted">Curated to your criteria</p>
          </div>
        </div>
      </FloatingCard>

      {/* Card 2: Bottom-left peripheral safe zone on xl+ only (moves in-flow on 1024-1279px) */}
      <FloatingCard
        floatDistance={5}
        duration={5.4}
        delay={0.9}
        scrollY={cardBY}
        scrollOpacity={cardOpacity}
        onEngage={() => triggerReaction("card-hover", -0.8)}
        className="pointer-events-auto absolute bottom-2 left-0 z-10 hidden w-[204px] xl:block"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-label-caps font-semibold uppercase tracking-wider text-surge-muted">
            Role-tailored CV
          </span>
          <Icon name="verified" className="h-4 w-4 text-emerald-700" />
        </div>
        <p className="mt-1 text-body-sm font-semibold text-surge-fg">Grounded in your record</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {["React", "Platform", "Scale"].map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-surge-containerLow px-2 py-0.5 text-[11px] font-medium text-surge-fg"
            >
              {tag}
            </span>
          ))}
        </div>
      </FloatingCard>

      {/* Card 3: Bottom-right peripheral safe zone (lg+) */}
      <FloatingCard
        floatDistance={4}
        duration={5.1}
        delay={1.5}
        scrollY={cardCY}
        scrollOpacity={cardOpacity}
        onEngage={() => triggerReaction("card-hover", 1)}
        className="pointer-events-auto absolute bottom-4 right-0 z-10 hidden w-[198px] lg:block xl:w-[206px]"
      >
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <Icon name="task-alt" className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-label-caps font-semibold uppercase tracking-wider text-surge-muted">
              Application prepared
            </p>
            <p className="mt-0.5 text-body-sm font-semibold leading-snug text-surge-fg">
              Ready for your review
            </p>
            <p className="mt-0.5 text-xs text-surge-muted">Approve once — we submit</p>
          </div>
        </div>
      </FloatingCard>

      {/* 1024-1279px (lg only): third card cleanly in-flow below studio so zero crowding */}
      <div className="mt-3 hidden lg:block xl:hidden">
        <div className="mx-auto flex max-w-sm items-center justify-between gap-3 rounded-2xl border border-surge-border bg-surge-surface/95 px-4 py-3 shadow-soft">
          <div>
            <p className="text-label-caps font-semibold uppercase tracking-wider text-surge-muted">
              Role-tailored CV
            </p>
            <p className="mt-0.5 text-body-sm font-semibold text-surge-fg">
              Grounded in your record
            </p>
          </div>
          <div className="flex gap-1.5">
            {["React", "Platform"].map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-surge-containerLow px-2.5 py-0.5 text-[11px] font-medium text-surge-fg"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile / Tablet (< 1024px): clean 3-card row beneath bounded studio */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:hidden">
        <div className="rounded-xl border border-surge-border bg-surge-surface/95 p-3 shadow-soft">
          <p className="text-label-caps font-semibold uppercase tracking-wider text-surge-muted">
            Matched roles
          </p>
          <p className="mt-0.5 text-body-sm font-semibold text-surge-fg">
            Curated to your criteria
          </p>
        </div>
        <div className="rounded-xl border border-surge-border bg-surge-surface/95 p-3 shadow-soft">
          <p className="text-label-caps font-semibold uppercase tracking-wider text-surge-muted">
            Role-tailored CV
          </p>
          <p className="mt-0.5 text-body-sm font-semibold text-surge-fg">
            Grounded in your record
          </p>
        </div>
        <div className="rounded-xl border border-surge-border bg-surge-surface/95 p-3 shadow-soft">
          <p className="text-label-caps font-semibold uppercase tracking-wider text-surge-muted">
            Application prepared
          </p>
          <p className="mt-0.5 text-body-sm font-semibold text-surge-fg">
            Approve once — we submit
          </p>
        </div>
      </div>
    </>
  );
}
