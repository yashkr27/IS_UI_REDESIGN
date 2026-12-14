"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { StruckPrice } from "@/components/marketing/StruckPrice";
import { PackageComparison } from "@/components/marketing/PackageComparison";
import {
  MARKETING_PACKAGES,
  PACKAGE_COMPARISON,
  PACKAGES_AXIS_LINE,
  type PackageKey,
} from "@/lib/marketing/packages";
import { ALLOWANCE_HEADLINE, PACKAGE_VALIDITY } from "@/lib/marketing/package-offer";
import { Icon } from "@/components/marketing/Icon";
import { JobbyIdeaBubble } from "@/components/motion/JobbyIdeaBubble";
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

const TIER_LAYERS: Record<PackageKey, ReadonlyArray<{ title: string; subtitle: string }>> = {
  starter: [
    { title: ALLOWANCE_HEADLINE, subtitle: "Curated matches + per-role CVs + manual submission" },
  ],
  professional: [
    { title: ALLOWANCE_HEADLINE, subtitle: "Curated matches + per-role CVs + manual submission" },
    {
      title: "Profile + Recruiter Layer",
      subtitle: "CV & LinkedIn makeover · Hiring contacts · 100 Instant CVs",
    },
  ],
  end_to_end: [
    { title: ALLOWANCE_HEADLINE, subtitle: "Curated matches + per-role CVs + manual submission" },
    {
      title: "Profile + Recruiter Layer",
      subtitle: "CV & LinkedIn makeover · Hiring contacts · 100 Instant CVs",
    },
    {
      title: "Interview & Offer Layer",
      subtitle: "Top 100 network advocacy · Mock interviews · Dossiers · Negotiation prep",
    },
  ],
};

/**
 * V4 Pricing Composition:
 * - Visual tier progression: shows the shared 600-job-package document foundation with
 *   service layers stacking cleanly as the user selects Starter / Professional / End-to-end.
 * - Prices, struck list prices, and CTAs stay flat, crisp, and accessible (never tilted).
 * - Full 14-row semantic comparison matrix available on BOTH desktop and mobile via
 *   accessible disclosure (expanded by default so all 14 rows remain immediately readable & SSR-verifiable).
 */
const TIER_IDEAS: Record<PackageKey, string> = {
  starter: "600 job packages + tailored CVs + manual submission.",
  professional: "Most popular — adds makeover, contacts & 100 Instant CVs.",
  end_to_end: "Full interview prep, dossiers, and recruiter advocacy.",
};

export function PricingTeaser() {
  const { reduceMotion, motionPaused, triggerReaction } = useLandingMotion();
  const staticMotion = reduceMotion || motionPaused;
  const [selectedTier, setSelectedTier] = useState<PackageKey>("professional");
  const [showMatrix, setShowMatrix] = useState<boolean>(true);

  const selectTier = (key: PackageKey) => {
    setSelectedTier(key);
    triggerReaction(key === "end_to_end" ? "spin-hop" : "hop");
  };

  const activeLayers = TIER_LAYERS[selectedTier];

  return (
    <section id="pricing" className="w-full scroll-mt-24 pb-space-3xl">
      <div className="mx-auto mb-space-xl max-w-2xl text-center">
        <div className="mb-space-xs text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
          Transparent investment
        </div>
        <h2 className="font-serif text-headline-lg-mobile font-normal tracking-tight text-surge-fg lg:text-headline-lg">
          One payment. <em className="italic text-surge-muted">No subscription.</em>
        </h2>
        <p className="mt-space-sm text-body-md text-surge-muted">{PACKAGES_AXIS_LINE}</p>
      </div>

      {/* Shared 600-package visual layer diagram + Jobby Pricing Anchor */}
      <div className="mx-auto mb-8 max-w-4xl rounded-2xl border border-surge-border bg-surge-surface/95 p-5 shadow-soft">
        <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
          <div className="flex flex-col items-center gap-2 lg:col-span-3">
            <JobbyAnchorSlot
              id="pricing"
              showMobileBadge={true}
              ariaLabel="Jobby highlighting the three one-time packages"
              className="h-24 w-24 lg:h-32 lg:w-32"
            />
            <JobbyIdeaBubble
              anchor="pricing"
              tag="Tip"
              text={TIER_IDEAS[selectedTier]}
              className="text-center"
            />
          </div>

          <div className="lg:col-span-9">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
                  Same core foundation · Layered concierge support
                </p>
                <p className="mt-1 text-body-sm text-surge-muted">
                  Select a package below to see which layers stack onto your {ALLOWANCE_HEADLINE}.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Preview tier layers">
                {MARKETING_PACKAGES.map((pkg) => {
                  const active = selectedTier === pkg.key;
                  return (
                    <button
                      key={pkg.key}
                      type="button"
                      onClick={() => selectTier(pkg.key)}
                      aria-pressed={active}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg ${
                        active
                          ? "bg-surge-fg text-surge-bg"
                          : "bg-surge-containerLow text-surge-muted hover:text-surge-fg"
                      }`}
                    >
                      {pkg.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Layered visual blocks (subtle depth, flat readable labels) */}
            <div className="mt-4 space-y-2" style={{ perspective: "900px" }}>
              {activeLayers.map((layer, idx) => (
                <motion.div
                  key={layer.title}
                  layout={!staticMotion}
                  initial={staticMotion ? false : { y: -8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: staticMotion ? 0 : 0.28, delay: idx * 0.05 }}
                  className={`flex flex-col justify-between gap-1 rounded-xl border px-4 py-3 sm:flex-row sm:items-center ${
                    idx === activeLayers.length - 1
                      ? "border-surge-fg bg-surge-containerLow/90 shadow-soft"
                      : "border-surge-border bg-surge-surface"
                  }`}
                >
                  <span className="inline-flex items-center gap-2 text-body-sm font-semibold text-surge-fg">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surge-fg text-[11px] text-surge-bg">
                      {idx + 1}
                    </span>
                    {layer.title}
                  </span>
                  <span className="text-xs text-surge-muted">{layer.subtitle}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Three selectable tier columns (all breakpoints) */}
      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-3">
        {MARKETING_PACKAGES.map((pkg) => {
          const bullets = pkg.key === "starter" ? starterBullets() : upgradeRows(pkg.key);
          const leadIn = pkg.key === "starter" ? null : LEAD_INS[pkg.key];
          const isSelected = selectedTier === pkg.key;
          return (
            <div
              key={pkg.key}
              onClick={() => selectTier(pkg.key)}
              className={`flex cursor-pointer flex-col justify-between rounded-2xl bg-surge-surface/95 p-6 transition-all duration-200 ${
                isSelected
                  ? "shadow-xl ring-2 ring-surge-fg"
                  : "border border-surge-border shadow-soft hover:border-surge-borderStrong"
              }`}
            >
              <div>
                <div className="mb-space-sm flex items-center justify-between gap-2">
                  <h3 className="text-headline-sm font-semibold text-surge-fg">{pkg.name}</h3>
                  {pkg.mostPopular ? (
                    <span className="rounded-full bg-surge-fg px-3 py-1 text-label-caps font-semibold uppercase tracking-wider text-surge-bg">
                      Most popular
                    </span>
                  ) : null}
                </div>
                <p className="mb-space-md text-body-sm text-surge-muted">{pkg.identity}</p>
                <div className="mb-space-lg">
                  <StruckPrice
                    listPrice={pkg.listPrice}
                    price={pkg.price}
                    priceClassName="text-4xl font-semibold tracking-tight text-surge-fg"
                  />
                  <div className="mt-1 text-body-sm text-surge-muted">{pkg.payment}</div>
                </div>
                <ul className="mb-space-lg space-y-2.5 text-body-sm">
                  {leadIn ? (
                    <li className="flex items-start gap-2 font-medium text-surge-fg">
                      <Icon
                        name="check"
                        className="mt-0.5 h-[18px] w-[18px] shrink-0 text-emerald-600"
                      />
                      <span>{leadIn}</span>
                    </li>
                  ) : null}
                  {bullets.map((label) => (
                    <li key={pkg.key + label} className="flex items-start gap-2 text-surge-fg">
                      <Icon
                        name="check"
                        className="mt-0.5 h-[18px] w-[18px] shrink-0 text-emerald-600"
                      />
                      <span>{label}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/book-a-call"
                onClick={(e) => e.stopPropagation()}
                className={`mt-2 inline-flex w-full items-center justify-center rounded-full px-space-md py-3 text-label-md font-medium transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${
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

      {/* Accessible "Compare all 14 features" disclosure (works on desktop AND mobile) */}
      <div className="mt-8">
        <div className="mb-4 flex justify-center">
          <button
            type="button"
            onClick={() => setShowMatrix((prev) => !prev)}
            aria-expanded={showMatrix}
            aria-controls="full-package-comparison-matrix"
            className="inline-flex items-center gap-2 rounded-full border border-surge-borderStrong bg-surge-surface px-5 py-2.5 text-label-md font-semibold text-surge-fg shadow-soft transition-colors hover:border-surge-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
          >
            {showMatrix ? "Hide full feature comparison" : "Compare all 14 features"}
            <Icon
              name="expand-more"
              className={`h-4 w-4 transition-transform duration-200 ${showMatrix ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        <div id="full-package-comparison-matrix" hidden={!showMatrix}>
          <PackageComparison highlightedKey={selectedTier} />
        </div>
      </div>

      <div className="mt-space-lg text-center">
        <p className="mx-auto max-w-xl text-body-sm text-surge-muted">
          Yours for {PACKAGE_VALIDITY}, bought once — never a subscription.
        </p>
      </div>
    </section>
  );
}
