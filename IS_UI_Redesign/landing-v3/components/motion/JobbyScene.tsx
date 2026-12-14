"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  interpolateWorldPose,
  projectAnchorToWorld,
  type ScreenAnchorRect,
  type WorldPose,
} from "@/lib/motion-math";
import { GlowHalo } from "@/components/motion/GlowHalo";
import { JobbyIdeaBubble } from "@/components/motion/JobbyIdeaBubble";
import {
  useLandingMotion,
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

const ANCHOR_FACING: Record<JobbyAnchorId, number> = {
  hero: -0.06,
  walkthrough: -0.16,
  comparison: 0.08,
  pricing: -0.14,
  trial: -0.1,
  faq: 0.14,
  "final-cta": 0,
};

const HERO_IDEAS = [
  "Drag to rotate me · click to hop!",
  "14 days free — no credit card required.",
  "Every CV tailored from your own record.",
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
 * Flies ONE Jobby.glb smoothly across all 7 section anchors (hero -> walkthrough ->
 * comparison -> pricing -> trial -> faq -> final-cta) and triggers an arrival hop/shine
 * whenever Jobby enters a new section!
 */
export function PersistentJobbyOverlay() {
  const {
    anchorsRef,
    setActiveAnchorId,
    syncEpochMs,
    reduceMotion,
    motionPaused,
    pointerRef,
    reactionRef,
    userSpinRef,
    triggerReaction,
    setWebglFailed,
    webglFailed,
    setJobbyLoaded,
  } = useLandingMotion();

  const [isDesktop, setIsDesktop] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hasVisibleAnchor, setHasVisibleAnchor] = useState(true);
  const lastActiveAnchorRef = useRef<JobbyAnchorId>("hero");

  const worldPoseRef = useRef<WorldPose>({
    x: 1.2,
    y: -0.5,
    scale: 0.65,
    facingYaw: -0.06,
    visibility: 1,
  });

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const recomputePose = useCallback(() => {
    if (typeof window === "undefined") return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw < 1024 || vh <= 0) return;

    const measured: Array<{
      id: JobbyAnchorId;
      rect: DOMRect;
      screenAnchor: ScreenAnchorRect;
      distFromFocus: number;
    }> = [];

    const focusY = vh * 0.46;

    for (const id of ANCHOR_ORDER) {
      const el = anchorsRef.current.get(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;

      const centerY = rect.top + rect.height / 2;
      const heightPx = Math.min(rect.height * 0.84, id === "hero" ? 320 : 165);
      const bottomY = rect.bottom - Math.max(10, rect.height * 0.1);

      measured.push({
        id,
        rect,
        screenAnchor: {
          centerX: rect.left + rect.width / 2,
          bottomY,
          heightPx,
          facingYaw: ANCHOR_FACING[id],
          visibility: 1,
        },
        distFromFocus: Math.abs(centerY - focusY),
      });
    }

    if (measured.length === 0) {
      worldPoseRef.current.visibility = 0;
      setHasVisibleAnchor(false);
      return;
    }

    const nearest = measured.reduce((best, cur) =>
      cur.distFromFocus < best.distFromFocus ? cur : best,
    );

    if (nearest.id !== lastActiveAnchorRef.current) {
      lastActiveAnchorRef.current = nearest.id;
      setActiveAnchorId(nearest.id);
      triggerReaction(nearest.id === "trial" ? "spin-hop" : "hop");
    }

    const sortedByTop = [...measured].sort((a, b) => a.rect.top - b.rect.top);
    let upper = sortedByTop[0];
    let lower = sortedByTop[sortedByTop.length - 1];

    for (let i = 0; i < sortedByTop.length - 1; i++) {
      const a = sortedByTop[i];
      const b = sortedByTop[i + 1];
      const aCenter = a.rect.top + a.rect.height / 2;
      const bCenter = b.rect.top + b.rect.height / 2;
      if (focusY >= aCenter && focusY <= bCenter) {
        upper = a;
        lower = b;
        break;
      }
    }

    const uCenter = upper.rect.top + upper.rect.height / 2;
    const lCenter = lower.rect.top + lower.rect.height / 2;
    const span = lCenter - uCenter;

    let nextPose: WorldPose;

    if (span > 20 && focusY >= uCenter && focusY <= lCenter) {
      const t = (focusY - uCenter) / span;
      const fromPose = projectAnchorToWorld(
        upper.screenAnchor,
        vw,
        vh,
        PERSISTENT_CAMERA_Z,
        PERSISTENT_FOV,
      );
      const toPose = projectAnchorToWorld(
        lower.screenAnchor,
        vw,
        vh,
        PERSISTENT_CAMERA_Z,
        PERSISTENT_FOV,
      );

      // Keep Jobby settled smoothly near each anchor, flying along an arc in between
      const travelT = t < 0.14 ? 0 : t > 0.86 ? 1 : (t - 0.14) / 0.72;
      nextPose = interpolateWorldPose(fromPose, toPose, travelT);
    } else {
      nextPose = projectAnchorToWorld(
        nearest.screenAnchor,
        vw,
        vh,
        PERSISTENT_CAMERA_Z,
        PERSISTENT_FOV,
      );
    }

    worldPoseRef.current = nextPose;
    setHasVisibleAnchor(nextPose.visibility > 0.02);
  }, [anchorsRef, setActiveAnchorId, triggerReaction]);

  useEffect(() => {
    if (!isDesktop || webglFailed) return;

    let rafId = 0;
    const schedule = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        recomputePose();
      });
    };

    recomputePose();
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
  }, [isDesktop, webglFailed, recomputePose, pointerRef]);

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
        worldPoseRef={worldPoseRef}
        reactionRef={reactionRef}
        userSpinRef={userSpinRef}
        cameraZ={PERSISTENT_CAMERA_Z}
        fov={PERSISTENT_FOV}
        onLoaded={() => {
          setJobbyLoaded(true);
          recomputePose();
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
 * Hero Interactive 3D Jobby Studio:
 * - Drag horizontally directly on Jobby to rotate him 360° with smooth inertia.
 * - Click Jobby to make him do a celebratory spin-hop + porcelain flash + 5-ray burst
 *   and cycle his Hero Idea Bubble!
 */
export function JobbyScene({ className = "" }: JobbySceneProps) {
  const {
    registerAnchor,
    syncEpochMs,
    reduceMotion,
    motionPaused,
    pointerRef,
    reactionRef,
    userSpinRef,
    triggerReaction,
    webglFailed,
    setWebglFailed,
    jobbyLoaded,
    setJobbyLoaded,
  } = useLandingMotion();

  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [heroIdeaIdx, setHeroIdeaIdx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const studioRef = useRef<HTMLDivElement>(null);
  const dragStartXRef = useRef(0);
  const dragMovedRef = useRef(false);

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

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartXRef.current = e.clientX;
    dragMovedRef.current = false;
    setIsDragging(true);
    userSpinRef.current.dragging = true;
    userSpinRef.current.velocity = 0;
    userSpinRef.current.lastInteractionMs = performance.now();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!userSpinRef.current.dragging) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 4) dragMovedRef.current = true;
    const deltaAngle = dx * 0.014;
    userSpinRef.current.angle += deltaAngle;
    userSpinRef.current.velocity = deltaAngle * 0.45;
    userSpinRef.current.lastInteractionMs = performance.now();
    dragStartXRef.current = e.clientX;
  };

  const endDrag = () => {
    if (!userSpinRef.current.dragging) return;
    userSpinRef.current.dragging = false;
    userSpinRef.current.lastInteractionMs = performance.now();
    setIsDragging(false);
    if (!dragMovedRef.current) {
      triggerReaction("spin-hop");
      setHeroIdeaIdx((i) => (i + 1) % HERO_IDEAS.length);
    }
  };

  const showPosterFallback = isDesktop === null || webglFailed || !jobbyLoaded;
  const showBoundedMobileCanvas = isDesktop === false && !webglFailed;

  return (
    <div className="flex flex-col items-center">
      <div
        ref={studioRef}
        data-jobby-anchor="hero"
        data-jobby-interactive="true"
        role="button"
        tabIndex={0}
        aria-label="Interactive 3D Jobby mascot — drag to rotate 360 degrees or click to make Jobby jump and shine"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={() => {
          pointerRef.current.hovered = true;
        }}
        onPointerLeave={() => {
          pointerRef.current.hovered = false;
          endDrag();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            triggerReaction("spin-hop");
            setHeroIdeaIdx((i) => (i + 1) % HERO_IDEAS.length);
          } else if (e.key === "ArrowLeft") {
            userSpinRef.current.angle -= 0.45;
            userSpinRef.current.lastInteractionMs = performance.now();
          } else if (e.key === "ArrowRight") {
            userSpinRef.current.angle += 0.45;
            userSpinRef.current.lastInteractionMs = performance.now();
          }
        }}
        className={`relative flex h-[310px] w-full select-none items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg sm:h-[360px] lg:h-[420px] ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        } ${className}`}
      >
        <GlowHalo syncEpochMs={syncEpochMs} paused={reduceMotion || motionPaused || !onScreen} />

        {showPosterFallback ? (
          <div className="relative z-10 h-[240px] w-[240px] sm:h-[280px] sm:w-[280px] lg:h-[310px] lg:w-[310px]">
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
              reactionRef={reactionRef}
              userSpinRef={userSpinRef}
              cameraZ={4.6}
              fov={34}
              onLoaded={() => setJobbyLoaded(true)}
              onWebglError={() => setWebglFailed(true)}
            />
          </div>
        ) : null}
      </div>

      {/* Crisp contextual Hero Idea Bubble + rotate hint right underneath Jobby */}
      <div className="relative z-20 -mt-3">
        <JobbyIdeaBubble anchor="hero" text={HERO_IDEAS[heroIdeaIdx]} />
      </div>
    </div>
  );
}
