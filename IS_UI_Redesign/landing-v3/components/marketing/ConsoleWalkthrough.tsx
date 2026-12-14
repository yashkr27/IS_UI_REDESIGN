"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/marketing/Icon";
import { JobbyTourSpeech } from "@/components/motion/JobbyTourSpeech";
import {
  JobbyAnchorSlot,
  useLandingMotion,
} from "@/components/motion/LandingMotionProvider";
import {
  STAGE_COPY,
  STAGES,
  type DashFilterKey,
} from "@/components/marketing/walkthrough/data";
import {
  AppPrepStage,
  CvAnalyzerStage,
  DashboardStage,
  LiveTrackingStage,
  MatchedJobsStage,
  PreferencesStage,
  SubmissionStage,
  TailoredCvStage,
} from "@/components/marketing/walkthrough/StageViews";

const AUTOPLAY_MS = 4200;

const STAGE_NARRATION: Record<number, string> = {
  1: "Step 1 of 8 — Lock in your target titles, level, and pay rules.",
  2: "Step 2 of 8 — Matched roles surfaced alongside the decision-maker.",
  3: "Step 3 of 8 — Deep alignment check against every role requirement.",
  4: "Step 4 of 8 — Your real experience, tailored for that specific job.",
  5: "Step 5 of 8 — Human-checked dossier waiting for your approval.",
  6: "Step 6 of 8 — Approve once and our team handles the entire submission.",
  7: "Step 7 of 8 — Track every application cleanly in one private view.",
  8: "Step 8 of 8 — Spend your energy preparing for interviews, not forms.",
};

/**
 * V4 Guided Product Showcase:
 * - Replaces the monolithic browser-chrome box with an editorial 8-step vertical rail
 *   (desktop) / compact horizontal rail (mobile) paired with distinct stage visuals.
 * - Full WAI-ARIA tablist with roving tabindex and Arrow/Home/End keyboard navigation.
 * - Single `performance.now()` delta clock that preserves elapsed progress on hover/focus
 *   instead of resetting every 50ms, inspects `relatedTarget` on `onBlurCapture`, stops
 *   autoplay on deliberate manual interaction, and respects global `motionPaused` and
 *   `prefers-reduced-motion`.
 * - Stable panel keys (no remounting), inactive panels `hidden` (zero tabbable elements),
 *   and Stage 7 filter preserved in controller state.
 */
export function ConsoleWalkthrough() {
  const {
    reduceMotion,
    motionPaused,
    setActiveWalkthroughStage,
    triggerReaction,
  } = useLandingMotion();

  const [stage, setStageState] = useState(1);
  const [userPaused, setUserPaused] = useState(false);
  const [dashboardFilter, setDashboardFilter] = useState<DashFilterKey>("all");

  const hoveringRef = useRef(false);
  const focusingRef = useRef(false);
  const visibleRef = useRef(false);
  const elapsedRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const mobileRailRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  const staticMotion = reduceMotion || motionPaused;

  const fireStageReaction = useCallback(
    (next: number) => {
      if (next === 6 || next === 8) {
        triggerReaction("spin-hop");
      } else if (next === 3) {
        triggerReaction("shine");
      } else if (next === 4 || next === 5) {
        triggerReaction("nod");
      } else {
        triggerReaction("hop");
      }
    },
    [triggerReaction],
  );

  const commitStage = useCallback(
    (next: number, manual: boolean) => {
      setStageState(next);
      setActiveWalkthroughStage(next);
      elapsedRef.current = 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.width = "0%";
      }
      if (manual) {
        setUserPaused(true);
      }
      fireStageReaction(next);
    },
    [setActiveWalkthroughStage, fireStageReaction],
  );

  // IntersectionObserver visibility gate (threshold 0.35)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) {
      visibleRef.current = true;
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.35 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Single performance.now() delta clock for 4.5s autoplay
  useEffect(() => {
    if (staticMotion || userPaused) {
      lastTickRef.current = null;
      return;
    }

    let frameId = 0;
    let active = true;

    const tick = (now: number) => {
      if (!active) return;

      const blocked =
        document.hidden || !visibleRef.current || hoveringRef.current || focusingRef.current;

      if (blocked) {
        lastTickRef.current = null;
      } else {
        if (lastTickRef.current !== null) {
          elapsedRef.current += Math.min(100, now - lastTickRef.current);
        }
        lastTickRef.current = now;

        if (elapsedRef.current >= AUTOPLAY_MS) {
          elapsedRef.current = 0;
          setStageState((curr) => {
            const next = (curr % 8) + 1;
            setActiveWalkthroughStage(next);
            fireStageReaction(next);
            return next;
          });
        }

        if (progressBarRef.current) {
          const pct = Math.min(100, (elapsedRef.current / AUTOPLAY_MS) * 100);
          progressBarRef.current.style.width = `${pct.toFixed(1)}%`;
        }
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      active = false;
      lastTickRef.current = null;
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [staticMotion, userPaused, setActiveWalkthroughStage, fireStageReaction]);

  // Center active pill inside mobile rail without scrolling the page
  useEffect(() => {
    const rail = mobileRailRef.current;
    const btn = tabRefs.current[stage];
    if (!rail || !btn) return;
    if (typeof window === "undefined" || window.matchMedia("(min-width: 1024px)").matches) return;

    const targetLeft = btn.offsetLeft - rail.clientWidth / 2 + btn.clientWidth / 2;
    rail.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: staticMotion ? "auto" : "smooth",
    });
  }, [stage, staticMotion]);

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, currentStage: number) => {
    let nextStage: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextStage = (currentStage % 8) + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextStage = ((currentStage - 2 + 8) % 8) + 1;
    } else if (event.key === "Home") {
      nextStage = 1;
    } else if (event.key === "End") {
      nextStage = 8;
    }

    if (nextStage !== null) {
      event.preventDefault();
      commitStage(nextStage, true);
      tabRefs.current[nextStage]?.focus();
    }
  };

  const { kicker, title } = STAGE_COPY[stage] ?? STAGE_COPY[1];

  const renderPanel = (n: number, isActive: boolean) => {
    switch (n) {
      case 1:
        return (
          <PreferencesStage
            active={isActive}
            staticMotion={staticMotion}
            onNext={() => commitStage(2, true)}
          />
        );
      case 2:
        return (
          <MatchedJobsStage
            active={isActive}
            staticMotion={staticMotion}
            onNext={() => commitStage(3, true)}
            onSelectRole={() => triggerReaction("card-hover", 1)}
          />
        );
      case 3:
        return (
          <CvAnalyzerStage
            active={isActive}
            staticMotion={staticMotion}
            onNext={() => commitStage(4, true)}
          />
        );
      case 4:
        return (
          <TailoredCvStage
            active={isActive}
            staticMotion={staticMotion}
            onNext={() => commitStage(5, true)}
          />
        );
      case 5:
        return (
          <AppPrepStage
            active={isActive}
            staticMotion={staticMotion}
            onEdit={() => commitStage(4, true)}
            onNext={() => commitStage(6, true)}
          />
        );
      case 6:
        return (
          <SubmissionStage
            active={isActive}
            staticMotion={staticMotion}
            onNext={() => commitStage(7, true)}
          />
        );
      case 7:
        return (
          <DashboardStage
            filter={dashboardFilter}
            onFilterChange={(next) => {
              setUserPaused(true);
              setDashboardFilter(next);
            }}
            staticMotion={staticMotion}
          />
        );
      case 8:
        return (
          <LiveTrackingStage
            active={isActive}
            staticMotion={staticMotion}
            onRestart={() => commitStage(1, true)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="w-full scroll-mt-24 pb-space-3xl"
      aria-label="Interactive platform walkthrough"
    >
      {/* Editorial header paired with Jobby's Walkthrough arrival anchor */}
      <div className="mb-space-lg flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex items-center gap-4">
          <JobbyAnchorSlot
            id="walkthrough"
            showMobileBadge={true}
            ariaLabel="Jobby guiding the platform walkthrough"
            className="h-20 w-20 shrink-0 sm:h-24 sm:w-24 lg:h-28 lg:w-28"
          />
          <div>
            <p
              className="mb-1 text-label-caps font-semibold uppercase tracking-widest text-surge-muted"
              aria-live="polite"
            >
              {kicker}
            </p>
            <h2 className="font-serif text-2xl font-normal tracking-tight text-surge-fg sm:text-headline-md">
              {title}
            </h2>
            <div className="mt-1.5">
              <JobbyTourSpeech
                anchor="walkthrough"
                align="left"
                text={STAGE_NARRATION[stage] ?? STAGE_NARRATION[1]}
              />
            </div>
          </div>
        </div>

        {/* Dedicated Play/Pause control cleanly outside role="tablist" */}
        {!staticMotion ? (
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? "Play walkthrough" : "Pause walkthrough"}
            aria-pressed={userPaused}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-surge-border bg-surge-surface px-3.5 py-2 text-xs font-medium text-surge-fg shadow-soft transition-colors hover:border-surge-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
          >
            <Icon name={userPaused ? "play-arrow" : "pause"} className="h-3.5 w-3.5" />
            {userPaused ? "Resume tour" : "Pause tour"}
          </button>
        ) : null}
      </div>

      {/* Guided Product Showcase Frame (no fake browser chrome) */}
      <div
        onMouseEnter={() => {
          hoveringRef.current = true;
        }}
        onMouseLeave={() => {
          hoveringRef.current = false;
        }}
        onFocusCapture={() => {
          focusingRef.current = true;
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            focusingRef.current = false;
          }
        }}
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        {/* Mobile/Tablet horizontal step rail + Desktop vertical step rail */}
        <div className="min-w-0 lg:col-span-3">
          <div
            ref={mobileRailRef}
            role="tablist"
            aria-label="Walkthrough stages"
            className="no-scrollbar flex flex-row gap-1.5 overflow-x-auto rounded-2xl border border-surge-border bg-white/92 p-2 shadow-soft backdrop-blur-[2px] lg:flex-col lg:overflow-visible"
          >
            {STAGES.map((item) => {
              const active = item.n === stage;
              return (
                <button
                  key={item.n}
                  type="button"
                  ref={(el) => {
                    tabRefs.current[item.n] = el;
                  }}
                  role="tab"
                  tabIndex={active ? 0 : -1}
                  aria-selected={active}
                  aria-controls={`walkthrough-stage-panel-${item.n}`}
                  id={`walkthrough-stage-tab-${item.n}`}
                  onClick={() => commitStage(item.n, true)}
                  onKeyDown={(e) => handleTabKeyDown(e, item.n)}
                  className={`relative flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-left text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg lg:w-full ${
                    active
                      ? "bg-surge-fg font-semibold text-surge-bg shadow-soft"
                      : "text-surge-muted hover:bg-surge-containerLow hover:text-surge-fg"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && !staticMotion && !userPaused ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-1 h-0.5 overflow-hidden rounded-full bg-white/25"
                    >
                      <span
                        ref={progressBarRef}
                        className="block h-full w-0 rounded-full bg-white"
                      />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Central Stage Showcase Surface */}
        <div className="min-w-0 rounded-2xl border border-surge-border bg-white/92 p-5 shadow-medium backdrop-blur-[2px] sm:p-7 lg:col-span-9 lg:min-h-[470px]">
          {STAGES.map(({ n }) => {
            const active = n === stage;
            return (
              <div
                key={`stage-panel-${n}`}
                role="tabpanel"
                id={`walkthrough-stage-panel-${n}`}
                aria-labelledby={`walkthrough-stage-tab-${n}`}
                hidden={!active}
                className={active ? "block" : "hidden"}
              >
                {renderPanel(n, active)}
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-space-md text-center text-body-sm text-surge-muted">
        Illustrative product preview — the people, companies and numbers above are an example, not a
        live feed.
      </p>
    </section>
  );
}
