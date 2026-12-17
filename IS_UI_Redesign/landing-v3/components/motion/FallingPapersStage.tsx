"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FREE_TRIAL_APPLICATIONS, FREE_TRIAL_DAYS } from "@/lib/marketing/package-offer";

interface FallingSheetSpec {
  id: string;
  tag: string;
  title: string;
  accent?: string;
  leftPct: number;
  durationSec: number;
  delaySec: number;
  swayStart: number;
  swayMid: number;
  swayLow: number;
  landX: number;
  rotStart: number;
  rotMid: number;
  rotLow: number;
  rotEnd: number;
  depth: "back" | "front";
}

const FALLING_SHEETS: readonly FallingSheetSpec[] = [
  {
    id: "cv-1",
    tag: "Tailored CV",
    title: "Staff Frontend · Stripe",
    accent: "94% fit",
    leftPct: 12,
    durationSec: 5.2,
    delaySec: -0.6,
    swayStart: -12,
    swayMid: 18,
    swayLow: -8,
    landX: 4,
    rotStart: -14,
    rotMid: 9,
    rotLow: -5,
    rotEnd: -2,
    depth: "front",
  },
  {
    id: "role-1",
    tag: "Curated Role",
    title: "Principal UI · Linear",
    leftPct: 52,
    durationSec: 5.8,
    delaySec: -2.1,
    swayStart: 14,
    swayMid: -16,
    swayLow: 10,
    landX: -6,
    rotStart: 12,
    rotMid: -10,
    rotLow: 6,
    rotEnd: 2,
    depth: "front",
  },
  {
    id: "dossier-1",
    tag: "Prepared Dossier",
    title: "Ready for your OK",
    accent: "Checked",
    leftPct: 30,
    durationSec: 4.9,
    delaySec: -3.4,
    swayStart: -8,
    swayMid: 15,
    swayLow: -12,
    landX: 2,
    rotStart: -9,
    rotMid: 11,
    rotLow: -6,
    rotEnd: 0,
    depth: "front",
  },
  {
    id: "outreach-1",
    tag: "Hiring Contact",
    title: "VP Engineering Draft",
    leftPct: 62,
    durationSec: 6.1,
    delaySec: -1.3,
    swayStart: 10,
    swayMid: -14,
    swayLow: 8,
    landX: -4,
    rotStart: 15,
    rotMid: -8,
    rotLow: 5,
    rotEnd: 1,
    depth: "back",
  },
  {
    id: "cv-2",
    tag: "Tailored CV",
    title: "Design Systems · Figma",
    accent: "92% fit",
    leftPct: 20,
    durationSec: 5.5,
    delaySec: -4.2,
    swayStart: -15,
    swayMid: 12,
    swayLow: -6,
    landX: 0,
    rotStart: -12,
    rotMid: 7,
    rotLow: -4,
    rotEnd: -1,
    depth: "front",
  },
  {
    id: "brief-1",
    tag: "Role Criteria",
    title: "Remote · $195k+ Verified",
    leftPct: 4,
    durationSec: 6.4,
    delaySec: -2.8,
    swayStart: 8,
    swayMid: -12,
    swayLow: 14,
    landX: 6,
    rotStart: 10,
    rotMid: -12,
    rotLow: 4,
    rotEnd: 2,
    depth: "back",
  },
  {
    id: "cover-1",
    tag: "Cover Note",
    title: "Role-Specific Story",
    leftPct: 44,
    durationSec: 5.0,
    delaySec: -0.1,
    swayStart: -10,
    swayMid: 16,
    swayLow: -9,
    landX: -2,
    rotStart: -11,
    rotMid: 8,
    rotLow: -4,
    rotEnd: 0,
    depth: "front",
  },
  {
    id: "dossier-2",
    tag: "Package #48",
    title: "Human-Checked Form",
    accent: "Ready",
    leftPct: 26,
    durationSec: 6.0,
    delaySec: -4.9,
    swayStart: 12,
    swayMid: -15,
    swayLow: 9,
    landX: 3,
    rotStart: 13,
    rotMid: -9,
    rotLow: 5,
    rotEnd: -1,
    depth: "back",
  },
  {
    id: "cv-3",
    tag: "Tailored CV",
    title: "Lead Frontend · Vercel",
    accent: "96% fit",
    leftPct: 58,
    durationSec: 5.3,
    delaySec: -3.9,
    swayStart: -6,
    swayMid: -18,
    swayLow: 11,
    landX: -5,
    rotStart: 11,
    rotMid: -11,
    rotLow: 6,
    rotEnd: 1,
    depth: "front",
  },
  {
    id: "match-2",
    tag: "Curated Role",
    title: "Staff Platform · Ramp",
    leftPct: 36,
    durationSec: 6.6,
    delaySec: -1.7,
    swayStart: -14,
    swayMid: 14,
    swayLow: -10,
    landX: 1,
    rotStart: -15,
    rotMid: 10,
    rotLow: -5,
    rotEnd: 0,
    depth: "back",
  },
];

/**
 * Continuous Falling Job-Package Papers Stage:
 * - Active by default with staggered negative delays so crisp miniature CV & dossier
 *   sheets are immediately fluttering down from frame 1 and settling neatly onto the
 *   prepared 100-package tray at the bottom.
 * - Zero clicks required; pauses cleanly in place if the visitor clicks "Pause motion".
 */
export function FallingPapersStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageHeight, setStageHeight] = useState<number>(255);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const sync = () => {
      const h = el.clientHeight;
      if (h > 100) setStageHeight(Math.round(h));
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={stageRef}
      data-falling-papers="true"
      aria-label="Illustrated job package sheets fluttering down into your free trial stack"
      style={{ "--stage-h": `${stageHeight}px` } as CSSProperties}
      className="relative h-full min-h-[220px] w-full overflow-hidden rounded-none border border-surge-fg/25 bg-surge-bg/75 lg:h-[275px] lg:max-w-[340px]"
    >
      {/* Subtle top fade vignette so papers enter cleanly from above */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-10 bg-gradient-to-b from-surge-bg via-surge-bg/70 to-transparent"
      />

      {/* Falling animated job-package papers */}
      {FALLING_SHEETS.map((sheet) => {
        const isFront = sheet.depth === "front";
        const style = {
          left: `${sheet.leftPct}%`,
          animationDuration: `${sheet.durationSec}s`,
          animationDelay: `${sheet.delaySec}s`,
          "--sway-start": `${sheet.swayStart}px`,
          "--sway-mid": `${sheet.swayMid}px`,
          "--sway-low": `${sheet.swayLow}px`,
          "--land-x": `${sheet.landX}px`,
          "--rot-start": `${sheet.rotStart}deg`,
          "--rot-mid": `${sheet.rotMid}deg`,
          "--rot-low": `${sheet.rotLow}deg`,
          "--rot-end": `${sheet.rotEnd}deg`,
          "--sheet-opacity": isFront ? "0.98" : "0.68",
        } as CSSProperties;

        return (
          <div
            key={sheet.id}
            data-falling-sheet="true"
            style={style}
            className={`falling-paper-sheet geo-cut-tr-sm pointer-events-none absolute top-0 rounded-none border bg-white p-2 shadow-soft ${
              isFront
                ? "z-10 w-[124px] border-surge-fg/35 shadow-medium"
                : "z-0 w-[110px] border-surge-borderStrong"
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="font-mono text-[8px] font-semibold uppercase tracking-wider text-surge-fg">
                {sheet.tag}
              </span>
              {sheet.accent ? (
                <span className="rounded-none border border-emerald-600/30 bg-emerald-50 px-1 py-0.5 font-mono text-[8px] font-bold text-emerald-700">
                  {sheet.accent}
                </span>
              ) : null}
            </div>
            <p className="mt-1 truncate text-[10px] font-semibold text-surge-fg">{sheet.title}</p>
            <div className="mt-1.5 space-y-1" aria-hidden="true">
              <div className="h-1 w-4/5 bg-surge-border" />
              <div className="h-1 w-3/5 bg-surge-border/70" />
            </div>
          </div>
        );
      })}

      {/* Sharp Grounded Landing Tray at Bottom (100 Free Packages Stack) */}
      <div className="absolute inset-x-4 bottom-3 z-20">
        {/* Stacked sharp paper depth edges */}
        <div
          aria-hidden="true"
          className="mx-3 h-1.5 rounded-none border-x border-t border-surge-borderStrong bg-white/85"
        />
        <div
          aria-hidden="true"
          className="mx-1.5 h-1.5 rounded-none border-x border-t border-surge-fg/25 bg-white"
        />
        <div className="rounded-none border border-surge-fg bg-white px-3.5 py-2.5 geo-hard-shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-surge-fg">
              <span aria-hidden="true" className="h-2 w-2 rounded-none bg-emerald-600" />
              Trial stack ready
            </span>
            <span className="font-mono text-xs font-bold text-surge-fg">
              {FREE_TRIAL_APPLICATIONS} packages
            </span>
          </div>
          <p className="mt-0.5 text-[11px] font-light text-surge-fg">
            {FREE_TRIAL_DAYS} days · Tailored CVs &amp; dossiers prepared for your OK
          </p>
        </div>
      </div>
    </div>
  );
}
