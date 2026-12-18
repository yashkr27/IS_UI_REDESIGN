"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Icon } from "@/components/marketing/Icon";
import { StruckPrice } from "@/components/marketing/StruckPrice";
import {
  MARKETING_PACKAGES,
  PACKAGE_COMPARISON,
  type ComparisonCell,
  type ComparisonRow,
  type PackageKey,
} from "@/lib/marketing/packages";
import { ALLOWANCE_HEADLINE, PACKAGE_VALIDITY } from "@/lib/marketing/package-offer";

type PhaseGroupKey = "pre-app" | "apply" | "interview" | "all";

interface BoardCapability {
  index: string;
  feature: string;
  phaseKey: Exclude<PhaseGroupKey, "all">;
  phaseTag: string;
  cells: ComparisonRow["cells"];
  minTier: PackageKey;
}

const TIER_SHORT: Record<PackageKey, string> = {
  starter: "S",
  professional: "P",
  end_to_end: "E",
};

const TIER_KEYS: readonly PackageKey[] = ["starter", "professional", "end_to_end"];

function isIncluded(cell: ComparisonCell): boolean {
  return cell.kind !== "no";
}

function cellLabel(cell: ComparisonCell): string {
  if (cell.kind === "yes") return "✓";
  if (cell.kind === "no") return "—";
  return cell.display;
}

function getMinTier(cells: ComparisonRow["cells"]): PackageKey {
  if (isIncluded(cells.starter)) return "starter";
  if (isIncluded(cells.professional)) return "professional";
  return "end_to_end";
}

function buildBoardCapabilities(): readonly BoardCapability[] {
  const out: BoardCapability[] = [];
  let counter = 1;

  for (const section of PACKAGE_COMPARISON) {
    const headingLower = section.heading.toLowerCase();
    const phaseKey: Exclude<PhaseGroupKey, "all"> = headingLower.startsWith("pre-application")
      ? "pre-app"
      : headingLower === "application"
        ? "apply"
        : "interview";
    const phaseTag = headingLower.startsWith("pre-application")
      ? "PRE-APP"
      : headingLower === "application"
        ? "APPLY"
        : headingLower.startsWith("pre-interview")
          ? "PRE-INT"
          : headingLower.startsWith("during")
            ? "INTERVIEW"
            : "OFFER";

    for (const row of section.rows) {
      out.push({
        index: String(counter).padStart(2, "0"),
        feature: row.feature,
        phaseKey,
        phaseTag,
        cells: row.cells,
        minTier: getMinTier(row.cells),
      });
      counter += 1;
    }
  }
  return out;
}

const ALL_CAPABILITIES = buildBoardCapabilities();

const PHASE_COLUMNS: ReadonlyArray<{
  key: Exclude<PhaseGroupKey, "all">;
  num: string;
  title: string;
  shortTitle: string;
}> = [
  { key: "pre-app", num: "01", title: "Pre-application", shortTitle: "Pre-app" },
  { key: "apply", num: "02", title: "Application", shortTitle: "Apply" },
  { key: "interview", num: "03–05", title: "Interview & Offer", shortTitle: "Interview" },
];

interface CapabilityBoardModalProps {
  open: boolean;
  selectedTier: PackageKey;
  onSelectTier: (tier: PackageKey) => void;
  onClose: () => void;
}

/**
 * Portal-Mounted 3-Column Visual 14-Capability Architectural Board:
 * - Mounts directly onto `document.body` at `z-[100]` — completely escapes `BookStage`'s
 *   transformed `motion.div` stacking context so Jobby never overlaps it and nothing clips.
 * - Replaces the awkward horizontal-scroll HTML table/list with a scannable 5 / 4(+Base) / 5
 *   geometric Bento Spec Board on desktop and clean phase-tabbed Bento cards on mobile.
 */
export function CapabilityBoardModal({
  open,
  selectedTier,
  onSelectTier,
  onClose,
}: CapabilityBoardModalProps) {
  const [mounted, setMounted] = useState(false);
  const [mobilePhase, setMobilePhase] = useState<PhaseGroupKey>("pre-app");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const unlockedCounts = useMemo(() => {
    const counts: Record<PackageKey, number> = { starter: 0, professional: 0, end_to_end: 0 };
    for (const cap of ALL_CAPABILITIES) {
      for (const k of TIER_KEYS) {
        if (isIncluded(cap.cells[k])) counts[k] += 1;
      }
    }
    return counts;
  }, []);

  const activePkg =
    MARKETING_PACKAGES.find((p) => p.key === selectedTier) ?? MARKETING_PACKAGES[1];

  if (!open || !mounted) return null;

  const content = (
    <div
      data-book-modal="true"
      data-capability-board-portal="true"
      data-selected-tier={selectedTier}
      data-unlocked-count={unlockedCounts[selectedTier]}
      role="dialog"
      aria-modal="true"
      aria-label="Full 14-capability visual comparison board"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-2 backdrop-blur-[2px] sm:p-4 lg:p-5"
    >
      <div
        id="full-package-comparison-matrix"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[94dvh] w-full max-w-[1180px] flex-col overflow-hidden rounded-none border-2 border-surge-fg bg-white shadow-2xl"
      >
        {/* Top Architectural Header Bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-surge-fg/20 bg-surge-bg px-3.5 py-2 sm:px-5 sm:py-2.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif text-lg font-normal tracking-tight text-surge-fg sm:text-xl">
                All 14 capabilities
              </h3>
              <span className="border-l-2 border-emerald-600 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-surge-fg">
                {unlockedCounts[selectedTier]} / 14 in {activePkg.name}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] font-light text-surge-fg sm:text-xs">
              {activePkg.identity}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-none border border-surge-fg bg-white px-3 text-xs font-semibold uppercase tracking-wider text-surge-fg transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:geo-hard-shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
          >
            <span>Close</span>
            <Icon name="close" className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Interactive 3-Tier Architectural Selector Bar (Zero Repetition, Instant Live Illumination) */}
        <div className="grid shrink-0 grid-cols-3 divide-x divide-surge-borderStrong border-b border-surge-fg/20 bg-white">
          {MARKETING_PACKAGES.map((pkg) => {
            const active = pkg.key === selectedTier;
            const count = unlockedCounts[pkg.key];
            return (
              <button
                key={pkg.key}
                type="button"
                data-board-tier={pkg.key}
                aria-pressed={active}
                onClick={() => onSelectTier(pkg.key)}
                className={`relative flex flex-col items-start justify-between px-2 py-2 text-left sm:px-4 sm:py-2 ${
                  active
                    ? "bg-surge-containerLow/90 text-surge-fg"
                    : "bg-white text-surge-fg hover:bg-surge-bg/80"
                }`}
              >
                {/* Top 3px indicator edge */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[3px] ${
                    active ? "bg-surge-fg" : "bg-transparent"
                  }`}
                />

                <div className="flex w-full items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap text-[10px] font-bold uppercase tracking-tight text-surge-fg sm:gap-1.5 sm:text-xs sm:tracking-wider">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 sm:h-2 sm:w-2 ${
                        active ? "bg-emerald-600" : "hidden border border-surge-fg/40 bg-transparent sm:inline-block"
                      }`}
                    />
                    <span>{pkg.name}</span>
                  </span>
                  <span className="hidden font-mono text-[11px] font-bold text-surge-fg sm:inline">
                    {count}/14
                  </span>
                </div>

                <div className="mt-0.5 flex w-full flex-wrap items-baseline justify-between gap-1">
                  <div className="flex flex-wrap items-baseline gap-x-1">
                    <StruckPrice
                      listPrice={pkg.listPrice}
                      price={pkg.price}
                      listPriceClassName="text-[10px] font-light text-surge-fg sm:text-xs"
                      priceClassName="text-sm font-bold tracking-tight text-surge-fg sm:text-lg"
                    />
                  </div>
                  <span className="font-mono text-[10px] font-bold text-surge-fg sm:hidden">
                    {count}/14
                  </span>
                  {pkg.mostPopular ? (
                    <span className="hidden font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-700 sm:inline">
                      ★ Popular
                    </span>
                  ) : null}
                </div>

                {/* 14-Block Geometric Capability Coverage Meter */}
                <div
                  aria-hidden="true"
                  className="mt-1 grid w-full gap-[2px]"
                  style={{ gridTemplateColumns: "repeat(14, minmax(0, 1fr))" }}
                >
                  {Array.from({ length: 14 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-1 ${
                        i < count
                          ? active
                            ? "bg-emerald-600"
                            : "bg-surge-fg"
                          : "bg-surge-border"
                      }`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Mobile Phase Switcher Tabs (< lg) — Cleanly Switches 5 / 4 / 5 Cards Without Long List Scroll */}
        <div
          role="tablist"
          aria-label="Filter capabilities by career phase"
          className="grid shrink-0 grid-cols-4 divide-x divide-surge-borderStrong border-b border-surge-borderStrong bg-surge-bg lg:hidden"
        >
          {[
            { key: "pre-app" as const, label: "Pre-app", count: 5 },
            { key: "apply" as const, label: "Apply", count: 4 },
            { key: "interview" as const, label: "Interview", count: 5 },
            { key: "all" as const, label: "All", count: 14 },
          ].map((tab) => {
            const active = mobilePhase === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                data-board-phase-tab={tab.key}
                aria-selected={active}
                onClick={() => setMobilePhase(tab.key)}
                className={`flex min-h-[38px] items-center justify-center gap-1 px-1.5 py-2 text-[11px] uppercase tracking-wider ${
                  active
                    ? "bg-surge-fg font-bold text-white"
                    : "bg-white font-medium text-surge-fg hover:bg-surge-containerLow"
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[10px]">({tab.count})</span>
              </button>
            );
          })}
        </div>

        {/* Main 3-Column Visual Bento Capability Board (5 · 4+Base · 5 on Desktop; Phase-Filtered on Mobile) */}
        <div className="min-h-0 flex-1 overflow-y-auto bg-surge-bg/55 p-2.5 sm:p-3">
          <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-3">
            {PHASE_COLUMNS.map((col) => {
              const colItems = ALL_CAPABILITIES.filter((c) => c.phaseKey === col.key);
              const showOnMobile = mobilePhase === "all" || mobilePhase === col.key;

              return (
                <div
                  key={col.key}
                  data-board-column={col.key}
                  className={`${showOnMobile ? "flex" : "hidden lg:flex"} flex-col gap-1.5`}
                >
                  {/* Column Architectural Header */}
                  <div className="flex items-center justify-between border-b-2 border-surge-fg pb-1">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-surge-fg">
                      {col.num} · {col.title}
                    </span>
                    <span className="font-mono text-[10px] font-semibold text-surge-fg">
                      {colItems.filter((c) => isIncluded(c.cells[selectedTier])).length} / {colItems.length}
                    </span>
                  </div>

                  {/* Geometric Capability Tiles */}
                  <div className="flex flex-col gap-1.5">
                    {colItems.map((cap) => {
                      const unlocked = isIncluded(cap.cells[selectedTier]);
                      return (
                        <button
                          key={cap.index}
                          type="button"
                          data-capability-tile="true"
                          data-capability-index={cap.index}
                          data-capability-unlocked={unlocked ? "true" : "false"}
                          onClick={() => {
                            if (!unlocked) onSelectTier(cap.minTier);
                          }}
                          className={`group flex w-full flex-col justify-between rounded-none border text-left transition-all ${
                            unlocked
                              ? "border-surge-fg/75 border-l-[3px] border-l-emerald-600 bg-white shadow-soft"
                              : "border-dashed border-surge-borderStrong bg-white/65 hover:border-solid hover:border-surge-fg"
                          }`}
                        >
                          <div className="px-2.5 py-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-surge-fg">
                                {cap.index} · {cap.phaseTag}
                              </span>
                              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-surge-fg">
                                {unlocked ? (
                                  <>
                                    <span aria-hidden="true" className="h-1.5 w-1.5 bg-emerald-600" />
                                    <span className="text-emerald-700">
                                      {cellLabel(cap.cells[selectedTier])}
                                    </span>
                                  </>
                                ) : (
                                  <span className="font-light text-surge-fg">
                                    {cap.minTier === "professional" ? "Pro+" : "End-to-end"} →
                                  </span>
                                )}
                              </span>
                            </div>

                            <p
                              className={`mt-0.5 text-[11px] leading-snug text-surge-fg sm:text-xs ${
                                unlocked ? "font-semibold" : "font-light"
                              }`}
                            >
                              {cap.feature}
                            </p>
                          </div>

                          {/* Inline 3-Segment Tier Availability Strip (S | P | E) */}
                          <div className="grid w-full grid-cols-3 divide-x divide-surge-border border-t border-surge-border font-mono text-[10px]">
                            {TIER_KEYS.map((tierKey) => {
                              const cell = cap.cells[tierKey];
                              const inc = isIncluded(cell);
                              const isCurrent = tierKey === selectedTier;
                              return (
                                <span
                                  key={tierKey}
                                  className={`flex items-center justify-between px-2 py-0.5 ${
                                    isCurrent && inc
                                      ? "bg-surge-fg font-bold text-white"
                                      : isCurrent && !inc
                                        ? "bg-surge-containerHigh font-normal text-surge-fg"
                                        : inc
                                          ? "bg-surge-containerLow/60 font-semibold text-surge-fg"
                                          : "bg-transparent font-light text-surge-fg"
                                  }`}
                                >
                                  <span>{TIER_SHORT[tierKey]}</span>
                                  <span>{cellLabel(cell)}</span>
                                </span>
                              );
                            })}
                          </div>
                        </button>
                      );
                    })}

                    {/* Column 2 Architectural Balance Anchor (aligns 4 Application tiles cleanly with 5+5) */}
                    {col.key === "apply" ? (
                      <div className="mt-auto border border-surge-fg/30 border-l-[3px] border-l-surge-fg bg-surge-containerLow/80 px-2.5 py-2">
                        <div className="font-mono text-[9px] font-bold uppercase tracking-widest text-surge-fg">
                          Shared across all 3 tiers
                        </div>
                        <p className="mt-0.5 text-[11px] font-medium leading-snug text-surge-fg">
                          {ALLOWANCE_HEADLINE} · Valid {PACKAGE_VALIDITY} · One-time payment with
                          zero auto-renewal
                        </p>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Clean Footer Action Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-surge-fg/20 bg-white px-3.5 py-2 sm:px-5">
          <div className="flex items-center gap-2 text-xs text-surge-fg">
            <span className="font-bold uppercase tracking-wider">{activePkg.name}</span>
            <span className="font-mono font-bold">{activePkg.price}</span>
            <span className="hidden font-light sm:inline">
              · {ALLOWANCE_HEADLINE} · Valid {PACKAGE_VALIDITY}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="hidden h-9 items-center rounded-none border border-surge-fg bg-white px-4 text-xs font-semibold text-surge-fg hover:geo-hard-shadow-sm sm:inline-flex"
            >
              Back to sheet
            </button>
            <Link
              href="/book-a-call"
              onClick={onClose}
              className="geo-chamfer inline-flex h-9 items-center gap-1.5 rounded-none bg-surge-fg px-5 text-xs font-semibold text-surge-bg transition-transform hover:-translate-y-0.5"
            >
              Book a call
              <Icon name="arrow-forward" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
