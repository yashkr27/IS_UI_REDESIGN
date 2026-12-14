"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StruckPrice } from "@/components/marketing/StruckPrice";
import { PackageComparison } from "@/components/marketing/PackageComparison";
import {
  MARKETING_PACKAGES,
  PACKAGE_COMPARISON,
  type PackageKey,
} from "@/lib/marketing/packages";
import { ALLOWANCE_HEADLINE, PACKAGE_VALIDITY } from "@/lib/marketing/package-offer";
import { Icon } from "@/components/marketing/Icon";
import { JobbyTourSpeech } from "@/components/motion/JobbyTourSpeech";
import {
  JobbyAnchorSlot,
  useLandingMotion,
} from "@/components/motion/LandingMotionProvider";

function upgradeRows(key: Exclude<PackageKey, "starter">): string[] {
  const tierBelow: PackageKey = key === "end_to_end" ? "professional" : "starter";
  const labels: string[] = [];
  for (const section of PACKAGE_COMPARISON) {
    for (const row of section.rows) {
      const cell = row.cells[key];
      const below = row.cells[tierBelow];
      if (cell.kind === "no" || below.kind !== "no") continue;
      const note = cell.kind === "value" ? ` (${cell.display})` : "";
      labels.push(`${row.feature}${note}`);
    }
  }
  return labels;
}

function starterBullets(): string[] {
  const labels: string[] = [];
  for (const section of PACKAGE_COMPARISON) {
    for (const row of section.rows) {
      const cell = row.cells.starter;
      if (cell.kind === "no") continue;
      const note = cell.kind === "value" ? ` (${cell.display})` : "";
      labels.push(`${row.feature}${note}`);
    }
  }
  return labels;
}

const LEAD_INS: Record<Exclude<PackageKey, "starter">, string> = {
  professional: "Everything in Starter, plus:",
  end_to_end: "Everything in Professional, plus:",
};

const TIER_DEPTH: Record<PackageKey, { level: number; scopeLabel: string; note: string }> = {
  starter: {
    level: 1,
    scopeLabel: "Layer 1 · Core delivery",
    note: "Core 600 job packages: curated roles, per-role CVs, and manual submission.",
  },
  professional: {
    level: 2,
    scopeLabel: "Layer 2 · + Profile & outreach",
    note: "Most popular — adds CV & LinkedIn makeover, hiring contacts, and 100 Instant CVs.",
  },
  end_to_end: {
    level: 3,
    scopeLabel: "Layer 3 · + Interview & offer",
    note: "Full concierge — adds Top 100 advocacy, mock interviews, dossiers, and negotiation prep.",
  },
};

const TIER_ORDER: readonly PackageKey[] = ["starter", "professional", "end_to_end"];

/**
 * V7 Clean Pricing Showcase:
 * - Zero extra bars above the cards (removed the Shared Base top bar).
 * - Heading + compact Jobby tour guide -> 3 airy tier cards with visual 3-segment depth
 *   meters -> collapsed-by-default "Compare all 14 features" breakdown.
 * - Pure black (#0A0A0A) typography using bold/semibold vs. regular/light weight contrast.
 */
export function PricingTeaser() {
  const { motionPaused, triggerReaction } = useLandingMotion();
  const [selectedTier, setSelectedTier] = useState<PackageKey>("professional");
  const [userLocked, setUserLocked] = useState(false);
  const [showMatrix, setShowMatrix] = useState<boolean>(false);

  // Subtle auto-tour spotlight across Starter -> Professional -> End-to-end until user interacts
  useEffect(() => {
    if (motionPaused || userLocked) return;
    const id = window.setInterval(() => {
      setSelectedTier((curr) => {
        const nextIdx = (TIER_ORDER.indexOf(curr) + 1) % TIER_ORDER.length;
        return TIER_ORDER[nextIdx];
      });
    }, 3600);
    return () => window.clearInterval(id);
  }, [motionPaused, userLocked]);

  const selectTier = (key: PackageKey) => {
    setUserLocked(true);
    setSelectedTier(key);
    triggerReaction(key === "end_to_end" ? "spin-hop" : "nod");
  };

  return (
    <section id="pricing" className="w-full scroll-mt-24 pb-space-3xl">
      {/* Editorial Header + Compact Grounded Jobby Guide */}
      <div className="mx-auto mb-space-xl flex max-w-3xl flex-col items-center text-center">
        <h2 className="font-serif text-headline-lg-mobile font-normal tracking-tight text-surge-fg lg:text-headline-lg">
          One payment. <em className="font-light italic text-surge-fg">No subscription.</em>
        </h2>

        <div className="mt-5 flex flex-col items-center gap-1.5 sm:flex-row sm:gap-4">
          <JobbyAnchorSlot
            id="pricing"
            showMobileBadge={true}
            ariaLabel="Jobby introducing the three one-time packages"
            className="h-24 w-24 shrink-0 lg:h-28 lg:w-28"
          />
          <JobbyTourSpeech
            anchor="pricing"
            align="left"
            text={TIER_DEPTH[selectedTier].note}
            className="max-w-sm"
          />
        </div>
      </div>

      {/* Three Clean, Uncluttered Tier Cards */}
      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-3">
        {MARKETING_PACKAGES.map((pkg) => {
          const bullets = pkg.key === "starter" ? starterBullets() : upgradeRows(pkg.key);
          const leadIn = pkg.key === "starter" ? null : LEAD_INS[pkg.key];
          const depth = TIER_DEPTH[pkg.key];
          const isSelected = selectedTier === pkg.key;

          return (
            <div
              key={pkg.key}
              onMouseEnter={() => selectTier(pkg.key)}
              onClick={() => selectTier(pkg.key)}
              className={`flex cursor-pointer flex-col justify-between rounded-2xl bg-white/92 p-6 backdrop-blur-[2px] transition-all duration-300 ${
                isSelected
                  ? "-translate-y-0.5 shadow-xl ring-2 ring-surge-fg"
                  : "border border-surge-border shadow-soft hover:border-surge-borderStrong"
              }`}
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="text-headline-sm font-bold text-surge-fg">{pkg.name}</h3>
                  {pkg.mostPopular ? (
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-surge-fg">
                      ★ Most popular
                    </span>
                  ) : null}
                </div>

                {/* Crisp 3-segment visual depth meter */}
                <div className="mb-4 flex items-center gap-2">
                  <div className="flex gap-1" aria-hidden="true">
                    {[1, 2, 3].map((step) => (
                      <span
                        key={step}
                        className={`h-1.5 w-6 rounded-full transition-colors duration-300 ${
                          step <= depth.level ? "bg-surge-fg" : "bg-surge-border"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-light text-surge-fg">{depth.scopeLabel}</span>
                </div>

                <p className="mb-space-md text-body-sm font-light text-surge-fg">{pkg.identity}</p>

                <div className="mb-space-lg border-y border-surge-border/70 py-4">
                  <StruckPrice
                    listPrice={pkg.listPrice}
                    price={pkg.price}
                    priceClassName="text-4xl font-bold tracking-tight text-surge-fg"
                  />
                  <div className="mt-1 text-xs font-light text-surge-fg">
                    {pkg.payment} · {ALLOWANCE_HEADLINE}
                  </div>
                </div>

                <ul className="mb-space-lg space-y-2 text-body-sm">
                  {leadIn ? <li className="font-semibold text-surge-fg">{leadIn}</li> : null}
                  {bullets.map((label) => (
                    <li key={pkg.key + label} className="flex items-start gap-2 font-normal text-surge-fg">
                      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/book-a-call"
                onClick={(e) => e.stopPropagation()}
                className={`mt-2 inline-flex w-full items-center justify-center rounded-full px-space-md py-3 text-label-md font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${
                  isSelected || pkg.mostPopular
                    ? "bg-surge-fg text-surge-bg shadow-medium hover:opacity-90"
                    : "bg-surge-containerHigh text-surge-fg hover:bg-surge-borderStrong"
                }`}
              >
                Book a call
                <span className="sr-only"> — {pkg.name}</span>
              </Link>
            </div>
          );
        })}
      </div>

      {/* Full 14-Row Matrix: Cleanly Collapsed by Default, One Click Away */}
      <div className="mt-8">
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMatrix((prev) => !prev)}
            aria-expanded={showMatrix}
            aria-controls="full-package-comparison-matrix"
            className="inline-flex items-center gap-2 rounded-full border border-surge-borderStrong bg-white/92 px-5 py-2.5 text-label-md font-semibold text-surge-fg shadow-soft transition-colors hover:border-surge-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
          >
            {showMatrix ? "Hide full 14-feature breakdown" : "Compare all 14 features"}
            <Icon
              name="expand-more"
              className={`h-4 w-4 transition-transform duration-200 ${showMatrix ? "rotate-180" : ""}`}
            />
          </button>
          <p className="text-center text-body-sm font-light text-surge-fg">
            Yours for {PACKAGE_VALIDITY}, bought once — never a subscription.
          </p>
        </div>

        <div id="full-package-comparison-matrix" hidden={!showMatrix} className="mt-6">
          <PackageComparison highlightedKey={selectedTier} />
        </div>
      </div>
    </section>
  );
}
