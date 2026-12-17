"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { JobbyReactionSignal } from "@/components/motion/JobbyModel";
import { JobbyPosterFallback, PersistentJobbyOverlay } from "@/components/motion/JobbyScene";
import { DotField } from "@/components/motion/DotField";
import { TourChapterRail } from "@/components/motion/TourChapterRail";

export type JobbyAnchorId =
  | "hero"
  | "walkthrough"
  | "comparison"
  | "pricing"
  | "trial"
  | "faq"
  | "final-cta";

export type NavSectionId = "home" | "how-it-works" | "pricing" | "faq";

export type HeroIntroPhase = "entrance" | "wave" | "handoff" | "tour";

export interface PageTurnSignal {
  direction: 1 | -1;
  triggeredAtMs: number;
}

export interface LandingMotionContextValue {
  anchorsRef: React.MutableRefObject<Map<JobbyAnchorId, HTMLElement>>;
  registerAnchor: (id: JobbyAnchorId, el: HTMLElement | null) => void;
  activeAnchorId: JobbyAnchorId;
  setActiveAnchorId: (id: JobbyAnchorId) => void;
  activeSection: NavSectionId;
  activeWalkthroughStage: number;
  setActiveWalkthroughStage: (stage: number) => void;
  heroIntroPhase: HeroIntroPhase;
  heroSpotlightIndex: number;
  setHeroSpotlightIndex: React.Dispatch<React.SetStateAction<number>>;
  /** True only when the visitor explicitly pauses ambient motion via the always-visible toggle. */
  reduceMotion: boolean;
  motionPaused: boolean;
  toggleMotionPaused: () => void;
  syncEpochMs: number;
  pointerRef: React.MutableRefObject<{ x: number; y: number; hovered: boolean }>;
  reactionRef: React.MutableRefObject<JobbyReactionSignal>;
  pageTurnSignalRef?: React.MutableRefObject<PageTurnSignal>;
  triggerReaction: (type: JobbyReactionSignal["type"], tiltDir?: number) => void;
  webglFailed: boolean;
  setWebglFailed: (failed: boolean) => void;
  jobbyLoaded: boolean;
  setJobbyLoaded: (loaded: boolean) => void;
}

const DEFAULT_ANCHORS = new Map<JobbyAnchorId, HTMLElement>();

const DEFAULT_CONTEXT: LandingMotionContextValue = {
  anchorsRef: { current: DEFAULT_ANCHORS },
  registerAnchor: () => undefined,
  activeAnchorId: "hero",
  setActiveAnchorId: () => undefined,
  activeSection: "home",
  activeWalkthroughStage: 1,
  setActiveWalkthroughStage: () => undefined,
  heroIntroPhase: "entrance",
  heroSpotlightIndex: 0,
  setHeroSpotlightIndex: () => undefined,
  reduceMotion: false,
  motionPaused: false,
  toggleMotionPaused: () => undefined,
  syncEpochMs: 0,
  pointerRef: { current: { x: 0, y: 0, hovered: false } },
  reactionRef: { current: { type: "none", triggeredAtMs: 0 } },
  triggerReaction: () => undefined,
  webglFailed: false,
  setWebglFailed: () => undefined,
  jobbyLoaded: false,
  setJobbyLoaded: () => undefined,
};

export const LandingMotionContext = createContext<LandingMotionContextValue>(DEFAULT_CONTEXT);

export function useLandingMotion(): LandingMotionContextValue {
  return useContext(LandingMotionContext);
}

/**
 * Registers a bounded anchor zone where the single persistent desktop WebGL Jobby arrives.
 * On mobile (< 1024px) or when WebGL is unavailable, renders the authentic real-model poster.
 */
export function JobbyAnchorSlot({
  id,
  className = "",
  showMobileBadge = false,
  ariaLabel = "Jobby mascot guide",
}: {
  id: JobbyAnchorId;
  className?: string;
  showMobileBadge?: boolean;
  ariaLabel?: string;
}) {
  const { registerAnchor, webglFailed } = useLandingMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerAnchor(id, el);
    return () => registerAnchor(id, null);
  }, [id, registerAnchor]);

  return (
    <div
      ref={ref}
      data-jobby-anchor={id}
      className={`relative flex items-center justify-center ${className}`}
    >
      {showMobileBadge ? (
        <div
          className={`h-full w-full items-center justify-center ${
            webglFailed ? "flex" : "flex lg:hidden"
          }`}
        >
          <JobbyPosterFallback alt={ariaLabel} className="max-h-full max-w-full" />
        </div>
      ) : webglFailed ? (
        <div className="flex h-full w-full items-center justify-center">
          <JobbyPosterFallback alt={ariaLabel} className="max-h-full max-w-full" />
        </div>
      ) : null}
    </div>
  );
}

/**
 * V6 Living Guided Tour Motion Provider:
 * - Animations are ACTIVE BY DEFAULT across every desktop & mobile session (never silently
 *   killed by OS shell animation settings), paired with an always-visible one-click
 *   "Pause motion" / "Resume motion" control in the bottom-right corner.
 */
export function LandingMotionProvider({ children }: { children: ReactNode }) {
  const anchorsRef = useRef<Map<JobbyAnchorId, HTMLElement>>(new Map());
  const pointerRef = useRef({ x: 0, y: 0, hovered: false });
  const reactionRef = useRef<JobbyReactionSignal>({ type: "none", triggeredAtMs: 0 });

  const [syncEpochMs] = useState<number>(() =>
    typeof performance !== "undefined" ? performance.now() : 0,
  );
  const [activeAnchorId, setActiveAnchorId] = useState<JobbyAnchorId>("hero");
  const [activeSection, setActiveSection] = useState<NavSectionId>("home");
  const [activeWalkthroughStage, setActiveWalkthroughStage] = useState<number>(1);
  const [heroIntroPhase, setHeroIntroPhase] = useState<HeroIntroPhase>("entrance");
  const [heroSpotlightIndex, setHeroSpotlightIndex] = useState<number>(0);
  const [motionPaused, setMotionPaused] = useState<boolean>(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [jobbyLoaded, setJobbyLoaded] = useState<boolean>(false);

  // Autonomous 5.0s Hero self-introduction sequence starting right when 3D Jobby is ready
  useEffect(() => {
    if (motionPaused) {
      setHeroIntroPhase("tour");
      return;
    }
    if (!jobbyLoaded && !webglFailed) return;
    setHeroIntroPhase("entrance");
    const tWave = window.setTimeout(() => setHeroIntroPhase("wave"), 1200);
    const tHandoff = window.setTimeout(() => setHeroIntroPhase("handoff"), 3500);
    const tTour = window.setTimeout(() => setHeroIntroPhase("tour"), 5000);
    return () => {
      window.clearTimeout(tWave);
      window.clearTimeout(tHandoff);
      window.clearTimeout(tTour);
    };
  }, [motionPaused, jobbyLoaded, webglFailed]);

  useEffect(() => {
    const ids: Array<{ id: string; nav: NavSectionId }> = [
      { id: "how-it-works", nav: "how-it-works" },
      { id: "pricing", nav: "pricing" },
      { id: "faq", nav: "faq" },
    ];

    const onScroll = () => {
      const headerOffset = 110;
      let current: NavSectionId = "home";
      for (const item of ids) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= headerOffset + 120) {
          current = item.nav;
        }
      }
      setActiveSection(current);

      // Keep active tour chapter synced on scroll regardless of WebGL state
      const vh = window.innerHeight;
      if (vh > 0) {
        const focusY = vh * 0.48;
        let bestId: JobbyAnchorId | null = null;
        let bestDist = Infinity;
        anchorsRef.current.forEach((el, id) => {
          const rect = el.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          if (rect.bottom <= 60 || rect.top >= vh) return;
          const dist = Math.abs(rect.top + rect.height / 2 - focusY);
          if (dist < bestDist) {
            bestDist = dist;
            bestId = id;
          }
        });
        if (bestId) {
          setActiveAnchorId(bestId);
        }
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const registerAnchor = useCallback((id: JobbyAnchorId, el: HTMLElement | null) => {
    if (el) {
      anchorsRef.current.set(id, el);
    } else {
      anchorsRef.current.delete(id);
    }
  }, []);

  const triggerReaction = useCallback(
    (type: JobbyReactionSignal["type"], tiltDir?: number) => {
      if (motionPaused) return;
      reactionRef.current = {
        type,
        triggeredAtMs: typeof performance !== "undefined" ? performance.now() : Date.now(),
        tiltDir,
      };
    },
    [motionPaused],
  );

  const toggleMotionPaused = useCallback(() => {
    setMotionPaused((prev) => !prev);
  }, []);

  const value = useMemo<LandingMotionContextValue>(
    () => ({
      anchorsRef,
      registerAnchor,
      activeAnchorId,
      setActiveAnchorId,
      activeSection,
      activeWalkthroughStage,
      setActiveWalkthroughStage,
      heroIntroPhase,
      heroSpotlightIndex,
      setHeroSpotlightIndex,
      reduceMotion: motionPaused,
      motionPaused,
      toggleMotionPaused,
      syncEpochMs,
      pointerRef,
      reactionRef,
      triggerReaction,
      webglFailed,
      setWebglFailed,
      jobbyLoaded,
      setJobbyLoaded,
    }),
    [
      registerAnchor,
      activeAnchorId,
      activeSection,
      activeWalkthroughStage,
      heroIntroPhase,
      heroSpotlightIndex,
      motionPaused,
      toggleMotionPaused,
      syncEpochMs,
      triggerReaction,
      webglFailed,
      jobbyLoaded,
    ],
  );

  return (
    <LandingMotionContext.Provider value={value}>
      <div data-motion-paused={motionPaused ? "true" : "false"}>
        {/* Full-viewport living ambient + gravity-well dot lattice */}
        <DotField />

        <div className="relative z-10">{children}</div>

        {/* Single persistent desktop 3D Jobby grounded strictly inside each active tour section */}
        <PersistentJobbyOverlay />

        {/* Subtle 7-stop guided tour rail (xl+ desktop) */}
        <TourChapterRail />

        {/* Always-visible one-click pause/resume motion control */}
        <div className="fixed bottom-4 right-4 z-40">
          <button
            type="button"
            onClick={toggleMotionPaused}
            aria-pressed={motionPaused}
            aria-label={motionPaused ? "Resume ambient animations" : "Pause ambient animations"}
            className="inline-flex items-center gap-2 rounded-full border border-surge-borderStrong bg-surge-surface/95 px-3.5 py-2 text-xs font-medium text-surge-fg shadow-medium backdrop-blur transition-colors hover:border-surge-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg focus-visible:ring-offset-2"
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                motionPaused ? "bg-surge-borderStrong" : "bg-emerald-600"
              }`}
            />
            {motionPaused ? "Resume motion" : "Pause motion"}
          </button>
        </div>
      </div>
    </LandingMotionContext.Provider>
  );
}
