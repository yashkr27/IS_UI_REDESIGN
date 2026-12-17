"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StruckPrice } from "@/components/marketing/StruckPrice";
import { MARKETING_PACKAGES, type PackageKey } from "@/lib/marketing/packages";
import { ALLOWANCE_HEADLINE, PACKAGE_VALIDITY } from "@/lib/marketing/package-offer";
import { Icon } from "@/components/marketing/Icon";
import { JobbyTourSpeech } from "@/components/motion/JobbyTourSpeech";
import { BookJobbySlot } from "@/components/book/BookJobbySlot";
import { CapabilityBoardModal } from "@/components/book/CapabilityBoardModal";
import { useBookOrchestrator } from "@/components/book/BookOrchestratorProvider";

const TIER_META: Record<
  PackageKey,
  {
    level: number;
    stagesUnlocked: number;
    jobbyVoice: string;
  }
> = {
  starter: {
    level: 1,
    stagesUnlocked: 2,
    jobbyVoice:
      "Core delivery — 600 curated roles, 600 tailored CVs, and manual submissions for 12 months",
  },
  professional: {
    level: 2,
    stagesUnlocked: 2,
    jobbyVoice:
      "Most popular — adds CV & LinkedIn makeover, hiring contacts, outreach drafts, and 100 Instant CVs",
  },
  end_to_end: {
    level: 3,
    stagesUnlocked: 5,
    jobbyVoice:
      "Full concierge — unlocks Top 100 advocacy, expert mock interviews, dossiers, and offer negotiation",
  },
};

interface BlueprintStage {
  num: string;
  title: string;
  minTier: PackageKey;
  items: ReadonlyArray<{ label: string; minTier: PackageKey }>;
}

const BLUEPRINT_STAGES: readonly BlueprintStage[] = [
  {
    num: "01",
    title: "Pre-app",
    minTier: "starter",
    items: [
      { label: "600 curated jobs", minTier: "starter" },
      { label: "600 tailored CVs", minTier: "starter" },
      { label: "CV & LinkedIn makeover", minTier: "professional" },
      { label: "Hiring contacts + draft", minTier: "professional" },
    ],
  },
  {
    num: "02",
    title: "Apply",
    minTier: "starter",
    items: [
      { label: "600 human submissions", minTier: "starter" },
      { label: "Ad-hoc cover letters", minTier: "starter" },
      { label: "100 Instant CVs", minTier: "professional" },
      { label: "Top 100 advocacy", minTier: "end_to_end" },
    ],
  },
  {
    num: "03",
    title: "Pre-interview",
    minTier: "end_to_end",
    items: [{ label: "Industry expert mock", minTier: "end_to_end" }],
  },
  {
    num: "04",
    title: "Interview",
    minTier: "end_to_end",
    items: [
      { label: "Company dossier", minTier: "end_to_end" },
      { label: "Presentation deck", minTier: "end_to_end" },
      { label: "Mock-interview AI", minTier: "end_to_end" },
    ],
  },
  {
    num: "05",
    title: "Offer",
    minTier: "end_to_end",
    items: [{ label: "Salary-negotiation AI", minTier: "end_to_end" }],
  },
];

const TIER_RANK: Record<PackageKey, number> = {
  starter: 1,
  professional: 2,
  end_to_end: 3,
};

const TIER_ORDER: readonly PackageKey[] = ["starter", "professional", "end_to_end"];

/**
 * Sheet 4 — Sharp Architectural 5-Stage Pricing Blueprint + Portal 14-Capability Board:
 * - Zero curved pills or squishy cards: razor-sharp spec tier plates with top ink rules and
 *   hard offset active shadows, square rail waypoints, and a portal-mounted 3-column Visual
 *   Capability Board for inspecting all 14 features cleanly on both desktop and mobile.
 */
export function PricingSpread() {
  const book = useBookOrchestrator();
  const [selectedTier, setSelectedTier] = useState<PackageKey>("professional");
  const [userLocked, setUserLocked] = useState(false);
  const [showMatrixModal, setShowMatrixModal] = useState(false);

  const motionPaused = book?.motionPaused ?? false;

  useEffect(() => {
    if (motionPaused || userLocked || showMatrixModal) return;
    const id = window.setInterval(() => {
      setSelectedTier((curr) => {
        const nextIdx = (TIER_ORDER.indexOf(curr) + 1) % TIER_ORDER.length;
        return TIER_ORDER[nextIdx];
      });
    }, 3600);
    return () => window.clearInterval(id);
  }, [motionPaused, userLocked, showMatrixModal]);

  const selectTier = (key: PackageKey) => {
    setUserLocked(true);
    setSelectedTier(key);
    book?.triggerReaction(key === "end_to_end" ? "spin-hop" : "nod");
  };

  const selectedRank = TIER_RANK[selectedTier];
  const meta = TIER_META[selectedTier];

  return (
    <section
      id="pricing"
      aria-label="Pricing packages"
      className="flex min-h-full w-full flex-1 flex-col justify-between gap-2.5 sm:gap-3 lg:min-h-0 lg:flex-none"
    >
      {/* Top Header + Docked 3D Jobby Narrating Active Tier */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <BookJobbySlot
            role="pricing"
            ariaLabel="Jobby explaining each one-time package"
            className="h-16 w-16 sm:h-20 sm:w-20"
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-2xl font-normal tracking-tight text-surge-fg sm:text-3xl">
              One payment — <em className="font-light italic">no subscription</em>
            </h2>
            <div className="mt-1">
              <JobbyTourSpeech anchor="pricing" align="left" text={meta.jobbyVoice} className="max-w-xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Sharp Architectural 3-Tier Spec Selector Plates */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {MARKETING_PACKAGES.map((pkg) => {
          const active = pkg.key === selectedTier;
          const depth = TIER_META[pkg.key].level;
          return (
            <button
              key={pkg.key}
              type="button"
              onMouseEnter={() => selectTier(pkg.key)}
              onClick={() => selectTier(pkg.key)}
              aria-pressed={active}
              className={`relative flex flex-col items-start justify-between rounded-none border px-2.5 py-2.5 text-left sm:p-3.5 ${
                active
                  ? "border-2 border-surge-fg bg-surge-containerLow/80 text-surge-fg geo-hard-shadow"
                  : "border-surge-fg/25 bg-white text-surge-fg hover:border-surge-fg"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-[3px] ${
                  active ? "bg-emerald-600" : "bg-transparent"
                }`}
              />

              <div className="flex w-full items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-bold uppercase tracking-tight text-surge-fg sm:text-xs">
                  {active ? (
                    <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-none bg-emerald-600" />
                  ) : null}
                  {pkg.name}
                </span>
                {pkg.mostPopular ? (
                  <span className="hidden font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-700 sm:inline">
                    ★ Popular
                  </span>
                ) : null}
              </div>

              <div className="mt-1 flex flex-wrap items-baseline gap-x-1 gap-y-0 sm:gap-x-1.5">
                <StruckPrice
                  listPrice={pkg.listPrice}
                  price={pkg.price}
                  listPriceClassName="text-[11px] font-light text-surge-fg sm:text-sm"
                  priceClassName="text-base font-bold tracking-tight text-surge-fg sm:text-2xl"
                />
              </div>

              <div className="mt-2 flex w-full items-center justify-between gap-1">
                <div className="flex gap-1" aria-hidden="true">
                  {[1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={`h-1.5 w-3.5 rounded-none sm:w-5 ${
                        step <= depth
                          ? active
                            ? "bg-emerald-600"
                            : "bg-surge-fg"
                          : "bg-surge-border"
                      }`}
                    />
                  ))}
                </div>
                <span className="hidden font-mono text-[10px] font-light text-surge-fg md:inline">
                  {ALLOWANCE_HEADLINE}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Sharp Architectural 5-Stage Career-Journey Blueprint */}
      <div className="flex flex-1 flex-col justify-between rounded-none border border-surge-fg/25 bg-surge-bg/70 p-3 sm:p-4 lg:flex-none">
        {/* Horizontal SVG signal bar with sharp square/diamond waypoints on md+ */}
        <div aria-hidden="true" className="mb-2.5 hidden px-6 md:block">
          <svg viewBox="0 0 600 18" fill="none" className="h-4 w-full overflow-visible">
            <path d="M 24 9 L 576 9" stroke="rgba(10,10,10,0.16)" strokeWidth="2" strokeDasharray="5 4" />
            <path
              d={`M 24 9 L ${selectedRank === 3 ? 576 : 210} 9`}
              stroke="#059669"
              strokeWidth="2.4"
            />
            {!motionPaused ? (
              <rect x="-3.5" y="-3.5" width="7" height="7" transform="rotate(45)" fill="#059669">
                <animateMotion
                  dur="2s"
                  repeatCount="indefinite"
                  path={`M 24 9 L ${selectedRank === 3 ? 576 : 210} 9`}
                />
              </rect>
            ) : null}
            {[24, 162, 300, 438, 576].map((cx, i) => {
              const unlocked = i < 2 || selectedRank === 3;
              const size = unlocked ? 8 : 6;
              return (
                <rect
                  key={cx}
                  x={cx - size / 2}
                  y={9 - size / 2}
                  width={size}
                  height={size}
                  transform={`rotate(45 ${cx} 9)`}
                  fill={unlocked ? "#0A0A0A" : "#D4D4D8"}
                />
              );
            })}
          </svg>
        </div>

        <div className="grid flex-1 grid-cols-2 gap-2 md:grid-cols-5 lg:flex-none">
          {BLUEPRINT_STAGES.map((stage, stageIdx) => {
            const stageUnlocked = selectedRank >= TIER_RANK[stage.minTier];
            const isOfferFooter = stageIdx === 4;
            return (
              <div
                key={stage.title}
                data-blueprint-stage={stage.num}
                className={`flex flex-col justify-start rounded-none border p-2.5 transition-all ${
                  isOfferFooter ? "col-span-2 md:col-span-1" : ""
                } ${
                  stageUnlocked
                    ? "border-surge-fg/40 border-t-2 border-t-emerald-600 bg-white"
                    : "border-dashed border-surge-borderStrong bg-white/55 opacity-55"
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-1">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-surge-fg">
                    {stage.num} · {stage.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 rounded-none ${
                      stageUnlocked ? "bg-emerald-600" : "bg-surge-borderStrong"
                    }`}
                  />
                </div>
                <ul className="space-y-1.5 md:space-y-1">
                  {stage.items.map((item) => {
                    const included = selectedRank >= TIER_RANK[item.minTier];
                    return (
                      <li
                        key={item.label}
                        data-blueprint-item="true"
                        className={`flex items-start gap-1.5 text-[11px] leading-snug ${
                          included ? "font-medium text-surge-fg" : "font-light text-surge-fg line-through opacity-55"
                        }`}
                      >
                        <Icon
                          name={included ? "check" : "close"}
                          className={`mt-0.5 h-3 w-3 shrink-0 ${
                            included ? "text-emerald-600" : "text-surge-fg/50"
                          }`}
                        />
                        <span>{item.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sharp Bottom Action Bar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <span className="font-mono text-[11px] font-light text-surge-fg sm:text-xs">
          One-time · {ALLOWANCE_HEADLINE} · Valid {PACKAGE_VALIDITY}
        </span>

        <div className="grid grid-cols-2 items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => setShowMatrixModal(true)}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-none border border-surge-fg bg-white px-3.5 py-2 text-xs font-semibold text-surge-fg transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:geo-hard-shadow-sm sm:min-h-0"
          >
            Compare all 14 features
          </button>
          <Link
            href="/book-a-call"
            className="geo-chamfer inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-none bg-surge-fg px-6 py-2 text-xs font-semibold text-surge-bg transition-transform hover:-translate-y-0.5 sm:min-h-0"
          >
            Book a call
            <Icon name="arrow-forward" className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* True Portal-Mounted Visual 14-Capability Architectural Board (Zero Clipping, Zero List Clutter) */}
      <CapabilityBoardModal
        open={showMatrixModal}
        selectedTier={selectedTier}
        onSelectTier={selectTier}
        onClose={() => setShowMatrixModal(false)}
      />
    </section>
  );
}
