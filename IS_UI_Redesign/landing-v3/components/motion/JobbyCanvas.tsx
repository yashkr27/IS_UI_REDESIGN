"use client";

import React, { Component, Suspense, useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  JobbyModel,
  type JobbyBookMode,
  type JobbyHeroIntroPhase,
  type JobbyReactionSignal,
  type JobbySectionRole,
} from "@/components/motion/JobbyModel";
import type { WorldPose } from "@/lib/motion-math";

export interface JobbyCanvasProps {
  syncEpochMs: number;
  reduceMotion: boolean;
  motionPaused: boolean;
  isMobile: boolean;
  isVisible: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number; hovered: boolean }>;
  worldPoseRef?: React.MutableRefObject<WorldPose>;
  anchorsRef?: React.MutableRefObject<Map<JobbySectionRole, HTMLElement>>;
  activeAnchorRef?: React.MutableRefObject<JobbySectionRole | null>;
  heroIntroPhaseRef?: React.MutableRefObject<JobbyHeroIntroPhase>;
  heroSpotlightRef?: React.MutableRefObject<number>;
  bookModeRef?: React.MutableRefObject<JobbyBookMode>;
  bookSpotlightBeatRef?: React.MutableRefObject<number>;
  reactionRef?: React.MutableRefObject<JobbyReactionSignal>;
  cameraZ?: number;
  fov?: number;
  staticYaw?: number;
  onLoaded?: () => void;
  onWebglError?: () => void;
}

class ModelErrorBoundary extends Component<
  { onError?: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { onError?: () => void; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("[JobbyCanvas] Failed to render /models/Jobby_New_Mascot.glb:", error);
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/**
 * Self-contained neutral studio IBL using Three.js RoomEnvironment + PMREMGenerator:
 * - Zero external HDR network requests
 * - Zero Suspense/CubeCamera issues under software or hardware WebGL
 * - Matches the exact lighting verified in `jobby-front.png` and `jobby-three-quarter.png`
 */
function NeutralStudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    scene.environment = target.texture;
    if ("environmentIntensity" in scene) {
      (scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity = 0.55;
    }

    return () => {
      scene.environment = null;
      target.dispose();
      room.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

function ScrollInvalidator({ active }: { active: boolean }) {
  const { invalidate } = useThree();

  useEffect(() => {
    if (!active) return;
    const onScroll = () => invalidate();
    invalidate();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [active, invalidate]);

  return null;
}

function ContextLossHandler({ onLost }: { onLost: () => void }) {
  const { gl } = useThree();

  useEffect(() => {
    const dom = gl.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      onLost();
    };
    dom.addEventListener("webglcontextlost", handleLost);
    return () => {
      dom.removeEventListener("webglcontextlost", handleLost);
    };
  }, [gl, onLost]);

  return null;
}

function supportsWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

/**
 * Neutral studio WebGL renderer for the real `/models/Jobby_New_Mascot.glb`.
 * - No procedural bulb fallback — errors, missing WebGL, or context loss trigger
 *   `onWebglError` so `JobbyScene` renders the approved real-model still poster instead.
 * - Forces `pointerEvents: "none"` on the R3F canvas container so clicks and hover events
 *   always reach interactive HTML controls and `DotField` underneath.
 */
export default function JobbyCanvas({
  syncEpochMs,
  reduceMotion,
  motionPaused,
  isMobile,
  isVisible,
  pointerRef,
  worldPoseRef,
  anchorsRef,
  activeAnchorRef,
  heroIntroPhaseRef,
  heroSpotlightRef,
  bookModeRef,
  bookSpotlightBeatRef,
  reactionRef,
  cameraZ = 6.0,
  fov = 34,
  staticYaw = 0,
  onLoaded,
  onWebglError,
}: JobbyCanvasProps) {
  const [webglOk, setWebglOk] = useState<boolean>(true);
  const [tabVisible, setTabVisible] = useState<boolean>(true);

  useEffect(() => {
    if (!supportsWebGL()) {
      setWebglOk(false);
      onWebglError?.();
    }
  }, [onWebglError]);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  if (!webglOk) return null;

  const shouldRunLoop = isVisible && tabVisible && !reduceMotion && !motionPaused;

  const handleFatal = () => {
    setWebglOk(false);
    onWebglError?.();
  };

  return (
    <ModelErrorBoundary onError={handleFatal}>
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        frameloop={shouldRunLoop ? "always" : "demand"}
        camera={{ position: [0, 0, cameraZ], fov }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
          powerPreference: "high-performance",
        }}
        style={{
          background: "transparent",
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
        aria-label="Jobby, the InterviewSurge 3D mascot"
      >
        <ContextLossHandler onLost={handleFatal} />
        <ScrollInvalidator active={!shouldRunLoop && isVisible} />
        <NeutralStudioEnvironment />

        {/* Neutral editorial studio lighting — zero amber tint */}
        <ambientLight intensity={0.92} color="#ffffff" />
        <directionalLight position={[3.2, 5.2, 4.4]} intensity={1.15} color="#ffffff" />
        <directionalLight position={[-4.0, 2.2, 2.0]} intensity={0.45} color="#f4f4f6" />

        <ModelErrorBoundary onError={handleFatal}>
          <Suspense fallback={null}>
            <JobbyModel
              syncEpochMs={syncEpochMs}
              reduceMotion={reduceMotion}
              motionPaused={motionPaused}
              isMobile={isMobile}
              pointerRef={pointerRef}
              worldPoseRef={worldPoseRef}
              anchorsRef={anchorsRef}
              activeAnchorRef={activeAnchorRef}
              heroIntroPhaseRef={heroIntroPhaseRef}
              heroSpotlightRef={heroSpotlightRef}
              bookModeRef={bookModeRef}
              bookSpotlightBeatRef={bookSpotlightBeatRef}
              cameraZ={cameraZ}
              fov={fov}
              reactionRef={reactionRef}
              staticYaw={staticYaw}
              onLoaded={onLoaded}
            />
          </Suspense>
        </ModelErrorBoundary>
      </Canvas>
    </ModelErrorBoundary>
  );
}
