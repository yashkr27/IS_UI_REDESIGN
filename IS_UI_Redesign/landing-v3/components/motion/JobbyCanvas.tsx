"use client";

import React, { Component, Suspense, useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import {
  JobbyModel,
  type JobbyReactionSignal,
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
  reactionRef?: React.MutableRefObject<JobbyReactionSignal>;
  cameraZ?: number;
  fov?: number;
  staticYaw?: number;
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
    if (process.env.NODE_ENV !== "production") {
      console.error("[JobbyCanvas] Failed to render /models/Jobby.glb:", error);
    }
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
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
 * Neutral studio WebGL renderer for the real `/models/Jobby.glb`.
 * - Zero `ProceduralJobbyModel` fallback — errors, missing WebGL, or context loss trigger
 *   `onWebglError` so `JobbyScene` renders the approved real-model still poster instead.
 * - Uses `frameloop="demand"` whenever offscreen, tab hidden, reduced motion, or paused so
 *   idle/hidden tabs consume zero GPU frames.
 */
export default function JobbyCanvas({
  syncEpochMs,
  reduceMotion,
  motionPaused,
  isMobile,
  isVisible,
  pointerRef,
  worldPoseRef,
  reactionRef,
  cameraZ = 5.4,
  fov = 34,
  staticYaw = 0,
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

  return (
    <ModelErrorBoundary
      onError={() => {
        setWebglOk(false);
        onWebglError?.();
      }}
    >
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        frameloop={shouldRunLoop ? "always" : "demand"}
        camera={{ position: [0, 0, cameraZ], fov }}
        gl={{
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: false,
          powerPreference: "high-performance",
        }}
        style={{ background: "transparent", width: "100%", height: "100%" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
        aria-label="Jobby, the InterviewSurge 3D mascot"
      >
        <ContextLossHandler
          onLost={() => {
            setWebglOk(false);
            onWebglError?.();
          }}
        />

        {/* Neutral editorial studio lighting — zero amber tint, zero external HDR fetches */}
        <ambientLight intensity={0.95} color="#ffffff" />
        <directionalLight position={[3.2, 5.2, 4.4]} intensity={1.15} color="#ffffff" />
        <directionalLight position={[-4.0, 2.2, 2.0]} intensity={0.45} color="#f4f4f6" />

        <Environment resolution={128} frames={1}>
          <Lightformer
            form="rect"
            intensity={1.7}
            position={[0, 5, 2]}
            scale={[6, 3, 1]}
            rotation={[Math.PI / 2.6, 0, 0]}
            color="#ffffff"
          />
          <Lightformer
            form="circle"
            intensity={1.1}
            position={[-4, 2, 3]}
            scale={3}
            color="#f7f7f8"
          />
          <Lightformer
            form="ring"
            intensity={0.8}
            position={[4, 1, -2]}
            scale={4}
            color="#f1f1f3"
          />
        </Environment>

        <Suspense fallback={null}>
          <JobbyModel
            syncEpochMs={syncEpochMs}
            reduceMotion={reduceMotion}
            motionPaused={motionPaused}
            isMobile={isMobile}
            pointerRef={pointerRef}
            worldPoseRef={worldPoseRef}
            reactionRef={reactionRef}
            staticYaw={staticYaw}
          />
        </Suspense>
      </Canvas>
    </ModelErrorBoundary>
  );
}
