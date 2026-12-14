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
  "trial",
  "final-cta",
];

const ANCHOR_FACING: Record<JobbyAnchorId, number> = {
  hero: -0.08,
  walkthrough: -0.14,
  comparison: 0.08,
  trial: -0.06,
  "final-cta": 0,
};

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
 * Measures all registered `[data-jobby-anchor]` DOM slots and flies ONE Jobby.glb
 * instance smoothly across hero -> walkthrough -> comparison -> trial -> final CTA,
 * hiding cleanly while passing over dense Pricing/FAQ tables so content is never obscured.
 */
export function PersistentJobbyOverlay() {
  const {
    anchorsRef,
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
  const worldPoseRef = useRef<WorldPose>({
    x: 1.4,
    y: -0.8,
    scale: 1,
    facingYaw: -0.08,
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

    const focusY = vh * 0.48;

    for (const id of ANCHOR_ORDER) {
      const el = anchorsRef.current.get(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;

      const centerY = rect.top + rect.height / 2;
      const onScreen = rect.bottom > -vh * 0.25 && rect.top < vh * 1.25;
      const heightPx = Math.min(rect.height * 0.82, id === "hero" ? 320 : 190);
      const bottomY = rect.bottom - Math.max(8, rect.height * 0.08);

      // Compute clean visibility fade near viewport edges so Jobby never collides with navbar
      const topClear = Math.max(0, Math.min(1, (rect.bottom - 90) / 140));
      const bottomClear = Math.max(0, Math.min(1, (vh + 40 - rect.top) / 160));
      const visibility = onScreen ? topClear * bottomClear : 0;

      measured.push({
        id,
        rect,
        screenAnchor: {
          centerX: rect.left + rect.width / 2,
          bottomY,
          heightPx,
          facingYaw: ANCHOR_FACING[id],
          visibility,
        },
        distFromFocus: Math.abs(centerY - focusY),
      });
    }

    if (measured.length === 0) {
      worldPoseRef.current.visibility = 0;
      setHasVisibleAnchor(false);
      return;
    }

    // Find the two anchors bracketing the viewport focus line for smooth travel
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

      // Hide gracefully across huge gaps (e.g. Pricing / FAQ where no anchor sits on screen)
      const gapTooLarge = span > vh * 1.45 && t > 0.22 && t < 0.78;
      if (gapTooLarge) {
        const edgeFade =
          t <= 0.5 ? Math.max(0, 1 - (t - 0.22) / 0.12) : Math.max(0, (t - 0.66) / 0.12);
        nextPose = interpolateWorldPose(fromPose, toPose, t);
        nextPose.visibility = Math.min(nextPose.visibility, edgeFade);
      } else {
        // Keep Jobby locked on the active anchor near endpoints, smoothly arcing in between
        const travelT = t < 0.12 ? 0 : t > 0.88 ? 1 : (t - 0.12) / 0.76;
        nextPose = interpolateWorldPose(fromPose, toPose, travelT);
      }
    } else {
      const nearest = measured.reduce((best, cur) =>
        cur.distFromFocus < best.distFromFocus ? cur : best,
      );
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
  }, [anchorsRef]);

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
 * Hero studio anchor for Jobby:
 * - On desktop (>= 1024px): registers the `hero` anchor for the single persistent WebGL
 *   canvas so the exact same 3D Jobby instance travels smoothly to the Walkthrough & down-page
 *   anchors. If WebGL is unavailable/fails or before client mount, renders the authentic
 *   real-model `/models/jobby-poster.png` fallback cleanly inside the bounded hero studio.
 * - On mobile (< 1024px): mounts a bounded local WebGL canvas inside the hero studio so a
 *   full-screen overlay never obscures mobile reading content.
 */
export function JobbyScene({ className = "" }: JobbySceneProps) {
  const {
    registerAnchor,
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

  return (
    <div
      ref={studioRef}
      data-jobby-anchor="hero"
      onPointerEnter={() => {
        pointerRef.current.hovered = true;
      }}
      onPointerLeave={() => {
        pointerRef.current.hovered = false;
      }}
      className={`relative flex h-[310px] w-full items-center justify-center sm:h-[360px] lg:h-[430px] ${className}`}
    >
      <GlowHalo syncEpochMs={syncEpochMs} paused={reduceMotion || motionPaused || !onScreen} />

      {showPosterFallback ? (
        <div className="relative z-10 h-[240px] w-[240px] sm:h-[280px] sm:w-[280px] lg:h-[320px] lg:w-[320px]">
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
            cameraZ={4.6}
            fov={34}
            onLoaded={() => setJobbyLoaded(true)}
            onWebglError={() => setWebglFailed(true)}
          />
        </div>
      ) : null}
    </div>
  );
}
