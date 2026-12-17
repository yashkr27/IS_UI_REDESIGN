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
import { computeBookTransitionDecision } from "@/lib/motion-math";
import type {
  JobbyBookMode,
  JobbyReactionSignal,
  JobbySectionRole,
} from "@/components/motion/JobbyModel";
import {
  LandingMotionContext,
  type LandingMotionContextValue,
  type NavSectionId,
  type PageTurnSignal,
} from "@/components/motion/LandingMotionProvider";
import { DotField } from "@/components/motion/DotField";
import { BookJobbyLayer } from "@/components/book/BookJobbyLayer";

export type BookChapterId =
  | "welcome"
  | "how-it-works"
  | "the-shift"
  | "pricing"
  | "free-trial"
  | "ask-jobby";

export interface BookChapterMeta {
  readonly id: BookChapterId;
  readonly number: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly hash: string;
  readonly navSection: NavSectionId;
  readonly anchorRole: JobbySectionRole;
  readonly introLine: string;
}

export const BOOK_CHAPTERS: readonly BookChapterMeta[] = [
  {
    id: "welcome",
    number: "01",
    label: "Welcome",
    shortLabel: "Welcome",
    hash: "#welcome",
    navSection: "home",
    anchorRole: "hero",
    introLine: "Hey, I'm Jobby — I take care of your entire job search journey",
  },
  {
    id: "how-it-works",
    number: "02",
    label: "How It Works",
    shortLabel: "Flow",
    hash: "#how-it-works",
    navSection: "how-it-works",
    anchorRole: "walkthrough",
    introLine: "Eight visual steps from your rules to offers — watch how each piece flows",
  },
  {
    id: "the-shift",
    number: "03",
    label: "The Shift",
    shortLabel: "Shift",
    hash: "#the-shift",
    navSection: "how-it-works",
    anchorRole: "comparison",
    introLine: "Stop losing nights to job portals — watch the grind turn into one clean signal",
  },
  {
    id: "pricing",
    number: "04",
    label: "Pricing",
    shortLabel: "Pricing",
    hash: "#pricing",
    navSection: "pricing",
    anchorRole: "pricing",
    introLine: "One payment, zero subscriptions — every plan gives you 600 job packages for 12 months",
  },
  {
    id: "free-trial",
    number: "05",
    label: "Free Trial",
    shortLabel: "Trial",
    hash: "#free-trial",
    navSection: "pricing",
    anchorRole: "trial",
    introLine: "Try 100 real job packages over 14 days — zero credit card and zero auto-renewal",
  },
  {
    id: "ask-jobby",
    number: "06",
    label: "Ask Jobby",
    shortLabel: "FAQ",
    hash: "#faq",
    navSection: "faq",
    anchorRole: "faq",
    introLine: "These are the questions people ask most — or ask me anything right here",
  },
] as const;

export const BOOK_CHAPTER_IDS: readonly BookChapterId[] = BOOK_CHAPTERS.map((c) => c.id);

const PROLOGUE_BEATS = [
  "Hey, I'm Jobby — your job search agent",
  "I take care of your end-to-end job search journey",
] as const;

export interface BookOrchestratorContextValue {
  chapters: readonly BookChapterMeta[];
  activeChapterIndex: number;
  activeChapter: BookChapterMeta;
  direction: -1 | 1;
  visitedChapters: ReadonlySet<BookChapterId>;
  jobbyMode: JobbyBookMode;
  spotlightBeat: number;
  spotlightText: string;
  goToChapter: (index: number) => void;
  goToChapterById: (id: BookChapterId) => void;
  goToNavSection: (nav: NavSectionId) => void;
  stepChapter: (delta: -1 | 1) => void;
  dismissSpotlight: () => void;
  replayChapterIntro: () => void;
  motionPaused: boolean;
  toggleMotionPaused: () => void;
  triggerReaction: (type: JobbyReactionSignal["type"], tiltDir?: number) => void;
  jobbyLoaded: boolean;
  webglFailed: boolean;
  activeAnchorRef: React.MutableRefObject<JobbySectionRole | null>;
  bookModeRef: React.MutableRefObject<JobbyBookMode>;
  bookSpotlightBeatRef: React.MutableRefObject<number>;
  anchorsRef: React.MutableRefObject<Map<JobbySectionRole, HTMLElement>>;
  pointerRef: React.MutableRefObject<{ x: number; y: number; hovered: boolean }>;
  reactionRef: React.MutableRefObject<JobbyReactionSignal>;
  syncEpochMs: number;
  setJobbyLoaded: (loaded: boolean) => void;
  setWebglFailed: (failed: boolean) => void;
}

const BookOrchestratorContext = createContext<BookOrchestratorContextValue | null>(null);

export function useBookOrchestrator(): BookOrchestratorContextValue | null {
  return useContext(BookOrchestratorContext);
}

function resolveHashToChapterIndex(hash: string): number | null {
  const clean = hash.replace(/^#/, "").trim().toLowerCase();
  if (!clean) return null;
  if (clean === "faq" || clean === "ask-jobby") return 5;
  if (clean === "free-trial" || clean === "trial") return 4;
  if (clean === "pricing") return 3;
  if (clean === "strategic-shift" || clean === "the-shift") return 2;
  if (clean === "how-it-works") return 1;
  if (clean === "welcome" || clean === "home") return 0;
  return null;
}

/**
 * V11 Agentic Book Orchestrator:
 * - Drives the 6-spread horizontal folio book unified across desktop & mobile.
 * - Enforces the first-visit-only Jobby pop-forward rule: Jobby comes forward to center stage
 *   on initial load and when advancing forward into an unvisited chapter, NEVER on backward
 *   navigation or revisiting an already-seen chapter.
 * - Bridges seamlessly into `LandingMotionContext` so `Navbar`, `DotField`, and shared motion
 *   components remain 100% compatible.
 */
export function BookOrchestratorProvider({ children }: { children: ReactNode }) {
  const anchorsRef = useRef<Map<JobbySectionRole, HTMLElement>>(new Map());
  const pointerRef = useRef({ x: 0, y: 0, hovered: false });
  const reactionRef = useRef<JobbyReactionSignal>({ type: "none", triggeredAtMs: 0 });
  const pageTurnSignalRef = useRef<PageTurnSignal>({ direction: 1, triggeredAtMs: 0 });

  const [syncEpochMs] = useState<number>(() =>
    typeof performance !== "undefined" ? performance.now() : 0,
  );
  const [activeChapterIndex, setActiveChapterIndex] = useState<number>(0);
  const [direction, setDirection] = useState<-1 | 1>(1);
  const [visitedChapters, setVisitedChapters] = useState<Set<BookChapterId>>(() => new Set());
  const [jobbyMode, setJobbyMode] = useState<JobbyBookMode>("spotlight");
  const [spotlightBeat, setSpotlightBeat] = useState<number>(0);
  const [spotlightText, setSpotlightText] = useState<string>(PROLOGUE_BEATS[0]);
  const [motionPaused, setMotionPaused] = useState<boolean>(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [jobbyLoaded, setJobbyLoaded] = useState<boolean>(false);
  const [activeWalkthroughStage, setActiveWalkthroughStage] = useState<number>(1);
  const [heroSpotlightIndex, setHeroSpotlightIndex] = useState<number>(0);

  const visitedRef = useRef<Set<BookChapterId>>(visitedChapters);
  visitedRef.current = visitedChapters;
  const activeChapterIndexRef = useRef<number>(activeChapterIndex);
  activeChapterIndexRef.current = activeChapterIndex;
  const motionPausedRef = useRef<boolean>(motionPaused);
  motionPausedRef.current = motionPaused;

  const activeChapter = BOOK_CHAPTERS[activeChapterIndex] ?? BOOK_CHAPTERS[0];
  const activeAnchorRef = useRef<JobbySectionRole | null>(activeChapter.anchorRole);
  activeAnchorRef.current = activeChapter.anchorRole;
  const bookModeRef = useRef<JobbyBookMode>(jobbyMode);
  bookModeRef.current = jobbyMode;
  const bookSpotlightBeatRef = useRef<number>(spotlightBeat);
  bookSpotlightBeatRef.current = spotlightBeat;

  const timersRef = useRef<number[]>([]);
  const clearSpotlightTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const markVisited = useCallback((id: BookChapterId) => {
    setVisitedChapters((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      visitedRef.current = next;
      return next;
    });
  }, []);

  const triggerReaction = useCallback(
    (type: JobbyReactionSignal["type"], tiltDir?: number) => {
      if (motionPausedRef.current) return;
      reactionRef.current = {
        type,
        triggeredAtMs: typeof performance !== "undefined" ? performance.now() : Date.now(),
        tiltDir,
      };
    },
    [],
  );

  const dismissSpotlight = useCallback(() => {
    clearSpotlightTimers();
    const currentId = BOOK_CHAPTERS[activeChapterIndexRef.current]?.id ?? "welcome";
    markVisited(currentId);
    setJobbyMode("docked");
    setSpotlightBeat(0);
    triggerReaction("nod");
  }, [clearSpotlightTimers, markVisited, triggerReaction]);

  // Honor initial URL deep-link hash AND live hashchange events (e.g. /#pricing or /#faq)
  const initialHashHandledRef = useRef(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncFromHash = () => {
      const hashIdx = resolveHashToChapterIndex(window.location.hash);
      if (hashIdx === null) return;
      if (hashIdx === activeChapterIndexRef.current && initialHashHandledRef.current) return;
      const target = BOOK_CHAPTERS[hashIdx];
      setActiveChapterIndex(hashIdx);
      activeChapterIndexRef.current = hashIdx;
      activeAnchorRef.current = target.anchorRole;
      markVisited("welcome");
      markVisited(target.id);
      if (hashIdx > 0 || initialHashHandledRef.current) {
        setJobbyMode("docked");
      }
    };
    if (!initialHashHandledRef.current) {
      syncFromHash();
      initialHashHandledRef.current = true;
    }
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [markVisited]);

  // Run the Prologue 2-beat center-stage Jobby self-introduction once 3D Jobby loads on Spread 0
  const prologueStartedRef = useRef(false);
  useEffect(() => {
    if (prologueStartedRef.current) return;
    if (activeChapterIndex !== 0 || jobbyMode !== "spotlight") return;
    if (!jobbyLoaded && !webglFailed) return;
    prologueStartedRef.current = true;

    if (motionPaused) {
      markVisited("welcome");
      setJobbyMode("docked");
      return;
    }

    clearSpotlightTimers();
    setSpotlightBeat(0);
    setSpotlightText(PROLOGUE_BEATS[0]);

    const tBeat2 = window.setTimeout(() => {
      setSpotlightBeat(1);
      setSpotlightText(PROLOGUE_BEATS[1]);
      triggerReaction("nod");
    }, 2000);

    const tDock = window.setTimeout(() => {
      markVisited("welcome");
      setJobbyMode("docked");
      setSpotlightBeat(0);
      triggerReaction("shine");
    }, 4200);

    timersRef.current = [tBeat2, tDock];
    return clearSpotlightTimers;
  }, [
    activeChapterIndex,
    jobbyMode,
    jobbyLoaded,
    webglFailed,
    motionPaused,
    clearSpotlightTimers,
    markVisited,
    triggerReaction,
  ]);

  const goToChapter = useCallback(
    (targetIndex: number) => {
      const decision = computeBookTransitionDecision(
        activeChapterIndexRef.current,
        targetIndex,
        BOOK_CHAPTER_IDS,
        visitedRef.current,
        motionPausedRef.current,
      );

      if (!decision.changed) {
        return;
      }

      clearSpotlightTimers();

      // Mark the chapter we are leaving as visited so backtracking to it never pops Jobby forward
      const leavingId = BOOK_CHAPTERS[activeChapterIndexRef.current]?.id;
      if (leavingId) {
        markVisited(leavingId);
      }

      const nextChapter = BOOK_CHAPTERS[decision.nextIndex];
      setDirection(decision.direction as -1 | 1);
      setActiveChapterIndex(decision.nextIndex);
      activeChapterIndexRef.current = decision.nextIndex;
      activeAnchorRef.current = nextChapter.anchorRole;

      // Trigger subtle horizontal breeze ripple in DotField
      pageTurnSignalRef.current = {
        direction: decision.direction as -1 | 1,
        triggeredAtMs: typeof performance !== "undefined" ? performance.now() : Date.now(),
      };

      // Sync URL hash quietly without triggering native scroll jumps
      if (typeof window !== "undefined" && window.history?.replaceState) {
        const nextHash = decision.nextIndex === 0 ? window.location.pathname : nextChapter.hash;
        window.history.replaceState(null, "", nextHash);
      }

      if (decision.shouldSpotlight) {
        // First-time forward visit: Jobby leans forward & waves right inside this sheet's host slot
        markVisited(nextChapter.id);
        setJobbyMode("spotlight");
        setSpotlightBeat(0);
        setSpotlightText(nextChapter.introLine);
        const tDock = window.setTimeout(() => {
          setJobbyMode("docked");
          triggerReaction("nod");
        }, 1650);
        timersRef.current = [tDock];
      } else {
        // Backward scroll OR revisiting an already-seen spread: ZERO pop-forward!
        markVisited(nextChapter.id);
        setJobbyMode("docked");
        setSpotlightBeat(0);
        triggerReaction(decision.direction === 1 ? "shine" : "nod");
      }
    },
    [clearSpotlightTimers, markVisited, triggerReaction],
  );

  const goToChapterById = useCallback(
    (id: BookChapterId) => {
      const idx = BOOK_CHAPTER_IDS.indexOf(id);
      if (idx !== -1) goToChapter(idx);
    },
    [goToChapter],
  );

  const goToNavSection = useCallback(
    (nav: NavSectionId) => {
      const map: Record<NavSectionId, BookChapterId> = {
        home: "welcome",
        "how-it-works": "how-it-works",
        pricing: "pricing",
        faq: "ask-jobby",
      };
      goToChapterById(map[nav]);
    },
    [goToChapterById],
  );

  const stepChapter = useCallback(
    (delta: -1 | 1) => {
      // Never swallow a scroll/swipe! Always tear directly to the next or previous sheet.
      goToChapter(activeChapterIndexRef.current + delta);
    },
    [goToChapter],
  );

  const replayChapterIntro = useCallback(() => {
    if (motionPausedRef.current) return;
    clearSpotlightTimers();
    const curr = BOOK_CHAPTERS[activeChapterIndexRef.current] ?? BOOK_CHAPTERS[0];
    setJobbyMode("spotlight");
    setSpotlightBeat(0);
    setSpotlightText(curr.introLine);
    const tDock = window.setTimeout(() => {
      setJobbyMode("docked");
      triggerReaction("nod");
    }, 2200);
    timersRef.current = [tDock];
  }, [clearSpotlightTimers, triggerReaction]);

  const toggleMotionPaused = useCallback(() => {
    setMotionPaused((prev) => {
      const next = !prev;
      if (next && bookModeRef.current === "spotlight") {
        clearSpotlightTimers();
        const currId = BOOK_CHAPTERS[activeChapterIndexRef.current]?.id ?? "welcome";
        markVisited(currId);
        setJobbyMode("docked");
      }
      return next;
    });
  }, [clearSpotlightTimers, markVisited]);

  const registerAnchor = useCallback((id: JobbySectionRole, el: HTMLElement | null) => {
    if (el) {
      anchorsRef.current.set(id, el);
    } else {
      anchorsRef.current.delete(id);
    }
  }, []);

  // Global pointer tracking for subtle 3D Jobby eye/head glance on desktop
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  const bookValue = useMemo<BookOrchestratorContextValue>(
    () => ({
      chapters: BOOK_CHAPTERS,
      activeChapterIndex,
      activeChapter,
      direction,
      visitedChapters,
      jobbyMode,
      spotlightBeat,
      spotlightText,
      goToChapter,
      goToChapterById,
      goToNavSection,
      stepChapter,
      dismissSpotlight,
      replayChapterIntro,
      motionPaused,
      toggleMotionPaused,
      triggerReaction,
      jobbyLoaded,
      webglFailed,
      activeAnchorRef,
      bookModeRef,
      bookSpotlightBeatRef,
      anchorsRef,
      pointerRef,
      reactionRef,
      syncEpochMs,
      setJobbyLoaded,
      setWebglFailed,
    }),
    [
      activeChapterIndex,
      activeChapter,
      direction,
      visitedChapters,
      jobbyMode,
      spotlightBeat,
      spotlightText,
      goToChapter,
      goToChapterById,
      goToNavSection,
      stepChapter,
      dismissSpotlight,
      replayChapterIntro,
      motionPaused,
      toggleMotionPaused,
      triggerReaction,
      jobbyLoaded,
      webglFailed,
      syncEpochMs,
    ],
  );

  const landingMotionBridge = useMemo<LandingMotionContextValue>(
    () => ({
      anchorsRef,
      registerAnchor,
      activeAnchorId: activeChapter.anchorRole,
      setActiveAnchorId: () => undefined,
      activeSection: activeChapter.navSection,
      activeWalkthroughStage,
      setActiveWalkthroughStage,
      heroIntroPhase: jobbyMode === "spotlight" ? "wave" : "tour",
      heroSpotlightIndex,
      setHeroSpotlightIndex,
      reduceMotion: motionPaused,
      motionPaused,
      toggleMotionPaused,
      syncEpochMs,
      pointerRef,
      reactionRef,
      pageTurnSignalRef,
      triggerReaction,
      webglFailed,
      setWebglFailed,
      jobbyLoaded,
      setJobbyLoaded,
    }),
    [
      registerAnchor,
      activeChapter,
      activeWalkthroughStage,
      jobbyMode,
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
    <BookOrchestratorContext.Provider value={bookValue}>
      <LandingMotionContext.Provider value={landingMotionBridge}>
        <div
          data-book-experience="true"
          data-active-chapter={activeChapter.id}
          data-chapter-index={activeChapterIndex}
          data-jobby-mode={jobbyMode}
          data-turn-direction={direction}
          data-visited-chapters={Array.from(visitedChapters).join(",")}
          data-motion-paused={motionPaused ? "true" : "false"}
          className="relative h-[100dvh] w-full overflow-hidden overscroll-none bg-surge-bg font-display text-surge-fg antialiased"
        >
          {/* Low-key silver-grey living background lattice with subtle page-turn breeze */}
          <DotField />

          {/* Main Book UI Shell (Navbar + Active Spread + Bottom Book Dock) */}
          <div className="relative z-10 flex h-full w-full flex-col">{children}</div>

          {/* Unified Desktop + Mobile 3D WebGL Jobby Orchestrator & Spotlight Plate */}
          <BookJobbyLayer />
        </div>
      </LandingMotionContext.Provider>
    </BookOrchestratorContext.Provider>
  );
}
