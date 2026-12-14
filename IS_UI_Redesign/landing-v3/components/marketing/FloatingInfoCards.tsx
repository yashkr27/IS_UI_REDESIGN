"use client";

import type { MotionValue } from "framer-motion";
import { FloatingCard } from "@/components/motion/FloatingCard";
import { Icon } from "@/components/marketing/Icon";

interface FloatingInfoCardsProps {
  cardAY?: MotionValue<number>;
  cardBY?: MotionValue<number>;
  cardCY?: MotionValue<number>;
  cardOpacity?: MotionValue<number>;
}

/**
 * Three subtle, claim-compliant product cue cards orbiting Jobby.
 * Copy strictly follows InterviewSurge's marketing discipline:
 * - No fabricated metrics, no real company names tied to outcomes,
 *   no banned machinery vocabulary, and no "live" badges.
 */
export function FloatingInfoCards({
  cardAY,
  cardBY,
  cardCY,
  cardOpacity,
}: FloatingInfoCardsProps) {
  return (
    <>
      {/* Desktop: delicately arranged in open space around Jobby */}
      <FloatingCard
        duration={4.6}
        delay={0}
        hoverRotate={-1}
        scrollY={cardAY}
        scrollOpacity={cardOpacity}
        className="pointer-events-auto absolute -left-2 top-5 z-20 hidden w-[216px] lg:block"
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
            <p className="mt-0.5 text-xs text-surge-muted">
              Curated to your criteria
            </p>
          </div>
        </div>
      </FloatingCard>

      <FloatingCard
        duration={5.2}
        delay={0.9}
        hoverRotate={1}
        scrollY={cardBY}
        scrollOpacity={cardOpacity}
        className="pointer-events-auto absolute -left-4 bottom-8 z-20 hidden w-[224px] lg:block"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-label-caps font-semibold uppercase tracking-wider text-surge-muted">
            Role-tailored CV
          </span>
          <Icon name="verified" className="h-4 w-4 text-emerald-700" />
        </div>
        <p className="mt-1 text-body-sm font-semibold text-surge-fg">
          Grounded in your record
        </p>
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

      <FloatingCard
        duration={4.9}
        delay={1.6}
        hoverRotate={-0.8}
        scrollY={cardCY}
        scrollOpacity={cardOpacity}
        className="pointer-events-auto absolute -right-2 bottom-16 z-20 hidden w-[214px] lg:block"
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
            <p className="mt-0.5 text-xs text-surge-muted">
              Approve once — we submit
            </p>
          </div>
        </div>
      </FloatingCard>

      {/* Mobile / Tablet: compact 3-card strip cleanly tucked below Jobby */}
      <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:hidden">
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
