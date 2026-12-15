"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { GlowHalo } from "@/components/motion/GlowHalo";
import { JobbyTourSpeech } from "@/components/motion/JobbyTourSpeech";
import {
  useLandingMotion,
  type HeroIntroPhase,
  type JobbyAnchorId,
} from "@/components/motion/LandingMotionProvider";

const JobbyCanvas = dynamic(() => import("./JobbyCanvas"), {
  ssr: false,
  loading: () => null,
});

const ANCHOR_ORDER: readonly JobbyAnchorId[] = [
  "hero",
  "walkthrough",
  "comparison",
  "pricing",
  "trial",
  "faq",
  "final-cta",
];

const HERO_INTRO_LINES: Record<Exclude<HeroIntroPhase, "tour">, string> = {
  entrance: "Hi, I'm Jobby.",
  wave: "Hi, I'm Jobby — your job search concierge guide.",
  handoff: "Here's how we take applying off your plate:",
};

const HERO_TOUR_LINES = [
  "1. We curate roles matched to your exact rules.",
  "2. We tailor a dedicated CV from your own record.",
  "3. You approve once — our team submits for you.",
] as const;

const PERSISTENT_CAMERA_Z = 6.0;
const PERSISTENT_FOV = 34;

export function JobbyPosterFallback({
  className = "",
  alt = "Jobby, the InterviewSurge mascot",
}: {
  className?: string;
  alt?: string;
}) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/models/jobby-poster.png"
      alt={alt}
      width={520}
      height={520}
      className={`h-full w-full select-none object-contain ${className}`}
    />
  );
}

/**
 * Single persistent transparent WebGL canvas for desktop (>= 1024px).
 * Locks ONE authentic Jobby_New_Mascot.glb strictly 1:1 into whichever section slot is visibly
 * inside the viewport, popping neatly into each stop of the guided product tour.
 */
export function PersistentJobbyOverlay() {
  const {
    anchorsRef,
    setActiveAnchorId,
    heroIntroPhase,
    heroSpotlightIndex,
    syncEpochMs,
    reduceMotion,
    motionPaused,
    pointerRef,
    reactionRef,
    setWebglFailed,
    webglFailed,
    setJobbyLoaded,
  } = useLandingMotion();

  const [isDesktop, setIsDesktop] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hasVisibleAnchor, setHasVisibleAnchor] = useState(true);
  const activeAnchorRef = useRef<JobbyAnchorId | null>("hero");
  const heroIntroPhaseRef = useRef<HeroIntroPhase>(heroIntroPhase);
  heroIntroPhaseRef.current = heroIntroPhase;
  const heroSpotlightRef = useRef<number>(heroSpotlightIndex);
  heroSpotlightRef.current = heroSpotlightIndex;

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const recomputeActiveAnchor = useCallback(() => {
    if (typeof window === "undefined") return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw < 1024 || vh <= 0) return;

    const focusY = vh * 0.48;
    let bestId: JobbyAnchorId | null = null;
    let bestDist = Infinity;

    for (const id of ANCHOR_ORDER) {
      const el = anchorsRef.current.get(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;

      if (rect.bottom <= 70 || rect.top >= vh - 12) continue;

      const centerY = rect.top + rect.height / 2;
      const dist = Math.abs(centerY - focusY);
      if (dist < bestDist) {
        bestDist = dist;
        bestId = id;
      }
    }

    if (bestId !== activeAnchorRef.current) {
      activeAnchorRef.current = bestId;
      if (bestId) {
        setActiveAnchorId(bestId);
      }
    }
    setHasVisibleAnchor(bestId !== null);
  }, [anchorsRef, setActiveAnchorId]);

  useEffect(() => {
    if (!isDesktop || webglFailed) return;

    let rafId = 0;
    const schedule = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        recomputeActiveAnchor();
      });
    };

    recomputeActiveAnchor();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) schedule();
      });
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [isDesktop, webglFailed, recomputeActiveAnchor, pointerRef]);

  if (!mounted || !isDesktop || webglFailed) return null;

  return (
    <div
      aria-hidden="true"
      data-jobby-persistent-layer="true"
      className="pointer-events-none fixed inset-0 z-20 [&_*]:!pointer-events-none"
    >
      <JobbyCanvas
        syncEpochMs={syncEpochMs}
        reduceMotion={reduceMotion}
        motionPaused={motionPaused}
        isMobile={false}
        isVisible={hasVisibleAnchor}
        pointerRef={pointerRef}
        anchorsRef={anchorsRef}
        activeAnchorRef={activeAnchorRef}
        heroIntroPhaseRef={heroIntroPhaseRef}
        heroSpotlightRef={heroSpotlightRef}
        reactionRef={reactionRef}
        cameraZ={PERSISTENT_CAMERA_Z}
        fov={PERSISTENT_FOV}
        onLoaded={() => {
          setJobbyLoaded(true);
          recomputeActiveAnchor();
        }}
        onWebglError={() => setWebglFailed(true)}
      />
    </div>
  );
}

interface JobbySceneProps {
  className?: string;
}

/**
 * V6 Hero Tour Host Studio:
 * - Zero drag-to-spin or click-to-hop gimmicks.
 * - Jobby autonomously turns toward each of the 3 orbiting InterviewSurge pillars as
 *   they spotlight in sequence, accompanied by a clean whisper-light tour line below.
 */
export function JobbyScene({ className = "" }: JobbySceneProps) {
  const {
    registerAnchor,
    heroIntroPhase,
    heroSpotlightIndex,
    syncEpochMs,
    reduceMotion,
    motionPaused,
    pointerRef,
    reactionRef,
    webglFailed,
    setWebglFailed,
    jobbyLoaded,
    setJobbyLoaded,
  } = useLandingMotion();

  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  const [onScreen, setOnScreen] = useState(true);
  const studioRef = useRef<HTMLDivElement>(null);
  const heroIntroPhaseRef = useRef<HeroIntroPhase>(heroIntroPhase);
  heroIntroPhaseRef.current = heroIntroPhase;
  const heroSpotlightRef = useRef<number>(heroSpotlightIndex);
  heroSpotlightRef.current = heroSpotlightIndex;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = studioRef.current;
    if (!el) return;
    registerAnchor("hero", el);
    return () => registerAnchor("hero", null);
  }, [registerAnchor]);

  useEffect(() => {
    const el = studioRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const showPosterFallback = isDesktop === null || webglFailed || !jobbyLoaded;
  const showBoundedMobileCanvas = isDesktop === false && !webglFailed;

  const speechText =
    heroIntroPhase === "tour"
      ? (HERO_TOUR_LINES[heroSpotlightIndex] ?? HERO_TOUR_LINES[0])
      : HERO_INTRO_LINES[heroIntroPhase];

  return (
    <div className="flex flex-col items-center" data-hero-intro-phase={heroIntroPhase}>
      <div
        ref={studioRef}
        data-jobby-anchor="hero"
        className={`relative flex h-[300px] w-full select-none items-center justify-center sm:h-[340px] lg:h-[400px] ${className}`}
      >
        <GlowHalo syncEpochMs={syncEpochMs} paused={reduceMotion || motionPaused || !onScreen} />

        {showPosterFallback ? (
          <div className="relative z-10 h-[230px] w-[230px] sm:h-[265px] sm:w-[265px] lg:h-[300px] lg:w-[300px]">
            <JobbyPosterFallback />
          </div>
        ) : null}

        {showBoundedMobileCanvas ? (
          <div className="absolute inset-0 z-10 h-full w-full [&_*]:!pointer-events-none">
            <JobbyCanvas
              syncEpochMs={syncEpochMs}
              reduceMotion={reduceMotion}
              motionPaused={motionPaused}
              isMobile={true}
              isVisible={onScreen}
              pointerRef={pointerRef}
              heroIntroPhaseRef={heroIntroPhaseRef}
              heroSpotlightRef={heroSpotlightRef}
              reactionRef={reactionRef}
              cameraZ={4.6}
              fov={34}
              onLoaded={() => setJobbyLoaded(true)}
              onWebglError={() => setWebglFailed(true)}
            />
          </div>
        ) : null}
      </div>

      {/* Whisper-clean self-introduction & tour caption synced with Jobby */}
      <div className="relative z-20 mt-2 max-w-[320px]">
        <JobbyTourSpeech anchor="hero" text={speechText} />
      </div>
    </div>
  );
}
