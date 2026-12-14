"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  computeBlinkScale,
  computeRayPulseOffset,
  projectAnchorToWorld,
  sampleJobbyCycle,
  type WorldPose,
} from "@/lib/motion-math";

export const JOBBY_MODEL_URL = "/models/Jobby.glb";
export const JOBBY_NORMALIZED_HEIGHT = 2.0;

export type JobbySectionRole =
  | "hero"
  | "walkthrough"
  | "comparison"
  | "pricing"
  | "trial"
  | "faq"
  | "final-cta";

const ROLE_FACING_YAW: Record<JobbySectionRole, number> = {
  hero: -0.04,
  walkthrough: 0.24,
  comparison: 0.06,
  pricing: 0.22,
  trial: 0.2,
  faq: 0.16,
  "final-cta": 0,
};

const IDEA_RAY_NAMES = new Set([
  "Top idea ray",
  "Upper left idea ray",
  "Upper right idea ray",
  "Left idea ray",
  "Right idea ray",
]);

interface RayRigItem {
  mesh: THREE.Mesh;
  basePos: THREE.Vector3;
  unitDir: [number, number, number];
}

export interface JobbyReactionSignal {
  type: "none" | "shine" | "hop" | "nod" | "shake" | "card-hover" | "celebrate" | "spin-hop";
  triggeredAtMs: number;
  tiltDir?: number;
}

export interface JobbyModelProps {
  syncEpochMs: number;
  reduceMotion: boolean;
  motionPaused: boolean;
  isMobile: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number; hovered: boolean }>;
  worldPoseRef?: React.MutableRefObject<WorldPose>;
  anchorsRef?: React.MutableRefObject<Map<JobbySectionRole, HTMLElement>>;
  activeAnchorRef?: React.MutableRefObject<JobbySectionRole | null>;
  heroSpotlightRef?: React.MutableRefObject<number>;
  cameraZ?: number;
  fov?: number;
  reactionRef?: React.MutableRefObject<JobbyReactionSignal>;
  staticYaw?: number;
  onLoaded?: () => void;
}

function createGroundShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(10, 10, 10, 0.24)");
  grad.addColorStop(0.45, "rgba(10, 10, 10, 0.1)");
  grad.addColorStop(0.8, "rgba(10, 10, 10, 0.03)");
  grad.addColorStop(1, "rgba(10, 10, 10, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * V6 Authentic Jobby.glb Tour Host Rig:
 * - Preserves all 20 original meshes & 5 porcelain/charcoal materials (no glass/filament).
 * - Strict 1:1 DOM-grounded placement inside each visible section slot (never chases scroll).
 * - Autonomous per-section tour choreography active by default (no clicks/drag required):
 *   Hero pillar presenter, Walkthrough console co-pilot, Strategic Shift signal conductor,
 *   Pricing depth guide, Trial paper-watcher, FAQ empathetic advocate, Final CTA host.
 */
export function JobbyModel({
  syncEpochMs,
  reduceMotion,
  motionPaused,
  isMobile,
  pointerRef,
  worldPoseRef,
  anchorsRef,
  activeAnchorRef,
  heroSpotlightRef,
  cameraZ = 6.0,
  fov = 34,
  reactionRef,
  staticYaw = 0,
  onLoaded,
}: JobbyModelProps) {
  const { scene } = useGLTF(JOBBY_MODEL_URL);

  const anchorGroupRef = useRef<THREE.Group>(null);
  const localRigRef = useRef<THREE.Group>(null);
  const shadowMeshRef = useRef<THREE.Mesh>(null);
  const shineRimLightRef = useRef<THREE.DirectionalLight>(null);

  const activeElapsedRef = useRef(0);
  const lastWallMsRef = useRef<number | null>(null);
  const lastMountedAnchorRef = useRef<JobbySectionRole | null>(null);
  const arrivalStartMsRef = useRef<number>(0);

  const shadowTexture = useMemo(() => createGroundShadowTexture(), []);

  useEffect(() => {
    return () => {
      shadowTexture?.dispose();
    };
  }, [shadowTexture]);

  const rig = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);

    const bounds = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bounds.getSize(size);
    bounds.getCenter(center);

    const rawHeight = Math.max(size.y, 0.001);
    const scaleFactor = JOBBY_NORMALIZED_HEIGHT / rawHeight;

    const offsetX = -center.x;
    const offsetY = -bounds.min.y;
    const offsetZ = -center.z;

    const ownedMaterials = new Set<THREE.Material>();
    const roleMaterialCache = new Map<string, THREE.Material>();
    let bulbBodyMaterial: THREE.MeshStandardMaterial | null = null;
    const rays: RayRigItem[] = [];
    const bulbCenterRaw = new THREE.Vector3(0, 1.55, 0.02);
    const eyeMeshes: Record<string, THREE.Mesh> = {};

    clone.traverse((node) => {
      if (!(node as THREE.Mesh).isMesh) return;
      const mesh = node as THREE.Mesh;
      mesh.castShadow = false;
      mesh.receiveShadow = false;

      const cloneMatForRole = (mat: THREE.Material): THREE.Material => {
        const isBulbBody = mesh.name === "Bulb body";
        const roleKey = isBulbBody ? "role:bulb-body" : `role:${mat.name || mat.uuid}`;
        const cached = roleMaterialCache.get(roleKey);
        if (cached) return cached;

        const cloned = mat.clone();
        ownedMaterials.add(cloned);

        if (isBulbBody && cloned instanceof THREE.MeshStandardMaterial) {
          cloned.emissive = new THREE.Color("#ffffff");
          cloned.emissiveIntensity = 0;
          bulbBodyMaterial = cloned;
        }
        roleMaterialCache.set(roleKey, cloned);
        return cloned;
      };

      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map(cloneMatForRole);
      } else if (mesh.material) {
        mesh.material = cloneMatForRole(mesh.material);
      }

      if (IDEA_RAY_NAMES.has(mesh.name)) {
        const rayBox = new THREE.Box3().setFromObject(mesh);
        const rayCenter = new THREE.Vector3();
        rayBox.getCenter(rayCenter);
        const dir = rayCenter.clone().sub(bulbCenterRaw);
        dir.z = 0;
        if (dir.lengthSq() > 1e-6) {
          dir.normalize();
        } else {
          dir.set(0, 1, 0);
        }
        rays.push({
          mesh,
          basePos: mesh.position.clone(),
          unitDir: [dir.x, dir.y, dir.z],
        });
      }

      if (
        mesh.name === "Left eye" ||
        mesh.name === "Left eye glint" ||
        mesh.name === "Right eye" ||
        mesh.name === "Right eye glint"
      ) {
        eyeMeshes[mesh.name] = mesh;
      }
    });

    const eyePivots: THREE.Group[] = [];
    const buildEyePivot = (eyeName: string, glintName: string) => {
      const eye = eyeMeshes[eyeName];
      const glint = eyeMeshes[glintName];
      if (!eye || !eye.parent) return;

      const parent = eye.parent;
      const eyeBox = new THREE.Box3().setFromObject(eye);
      const eyeCenter = new THREE.Vector3();
      eyeBox.getCenter(eyeCenter);

      const pivot = new THREE.Group();
      pivot.name = `${eyeName} pivot`;
      pivot.position.copy(eyeCenter);

      const offsetGroup = new THREE.Group();
      offsetGroup.position.copy(eyeCenter).negate();
      pivot.add(offsetGroup);

      parent.add(pivot);
      offsetGroup.add(eye);
      if (glint) {
        offsetGroup.add(glint);
      }
      eyePivots.push(pivot);
    };

    buildEyePivot("Left eye", "Left eye glint");
    buildEyePivot("Right eye", "Right eye glint");

    const normalizedRoot = new THREE.Group();
    normalizedRoot.scale.setScalar(scaleFactor);
    clone.position.set(offsetX, offsetY, offsetZ);
    normalizedRoot.add(clone);

    return {
      normalizedRoot,
      ownedMaterials: Array.from(ownedMaterials),
      bulbBodyMaterial: bulbBodyMaterial as THREE.MeshStandardMaterial | null,
      rays,
      eyePivots,
    };
  }, [scene]);

  useEffect(() => {
    onLoaded?.();
  }, [onLoaded]);

  useEffect(() => {
    return () => {
      for (const mat of rig.ownedMaterials) {
        mat.dispose();
      }
    };
  }, [rig]);

  useFrame((_, delta) => {
    const anchorGroup = anchorGroupRef.current;
    const localRig = localRigRef.current;
    if (!anchorGroup || !localRig) return;

    const nowMs = performance.now();
    const realDt =
      lastWallMsRef.current === null
        ? 0.016
        : Math.min(0.45, Math.max(0, (nowMs - lastWallMsRef.current) / 1000));
    lastWallMsRef.current = nowMs;

    const currentRole: JobbySectionRole = activeAnchorRef?.current ?? "hero";
    const isPaused = reduceMotion || motionPaused;

    // 1. Strict 1:1 DOM-grounded anchor placement (zero scroll-chasing, never oversized)
    let arrivalPopScale = 1;
    let arrivalPopY = 0;
    let arrivalGlow = 0;
    let arrivalRay = 0;

    if (anchorsRef && activeAnchorRef) {
      const activeId = activeAnchorRef.current;
      const el = activeId ? anchorsRef.current.get(activeId) : null;
      const vw = typeof window !== "undefined" ? window.innerWidth : 0;
      const vh = typeof window !== "undefined" ? window.innerHeight : 0;

      if (!activeId || !el || vw < 1024 || vh <= 0) {
        anchorGroup.visible = false;
        return;
      }

      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0 || rect.bottom <= 68 || rect.top >= vh - 8) {
        anchorGroup.visible = false;
        return;
      }

      if (activeId !== lastMountedAnchorRef.current) {
        lastMountedAnchorRef.current = activeId;
        arrivalStartMsRef.current = nowMs;
      }

      if (!isPaused && arrivalStartMsRef.current > 0) {
        const age = (nowMs - arrivalStartMsRef.current) / 420;
        if (age >= 0 && age < 1) {
          const easeOut = 1 - Math.pow(1 - age, 3);
          const overshoot = Math.sin(age * Math.PI) * 0.1;
          arrivalPopScale = 0.58 + easeOut * 0.42 + overshoot;
          arrivalPopY = Math.sin(age * Math.PI) * 0.24;
          arrivalGlow = Math.sin(age * Math.PI) * 0.72;
          arrivalRay = Math.sin(age * Math.PI) * 0.85;
        }
      }

      const maxSlotHeight = activeId === "hero" ? 300 : activeId === "faq" ? 124 : 108;
      const heightPx = Math.min(rect.height * (activeId === "hero" ? 0.78 : 0.86), maxSlotHeight);
      const bottomY = rect.bottom - Math.max(6, rect.height * 0.08);

      const pose = projectAnchorToWorld(
        {
          centerX: rect.left + rect.width / 2,
          bottomY,
          heightPx,
          facingYaw: ROLE_FACING_YAW[activeId],
          visibility: 1,
        },
        vw,
        vh,
        cameraZ,
        fov,
      );

      anchorGroup.visible = true;
      anchorGroup.position.set(pose.x, pose.y, 0);
      anchorGroup.scale.setScalar(pose.scale * arrivalPopScale);
      anchorGroup.rotation.y = THREE.MathUtils.lerp(
        anchorGroup.rotation.y,
        pose.facingYaw + staticYaw,
        Math.min(1, Math.max(delta, realDt) * 10),
      );
    } else if (worldPoseRef) {
      const pose = worldPoseRef.current;
      const visible = pose.visibility > 0.02;
      anchorGroup.visible = visible;
      if (!visible) return;
      anchorGroup.position.set(pose.x, pose.y, 0);
      anchorGroup.scale.setScalar(pose.scale);
      anchorGroup.rotation.y = pose.facingYaw + staticYaw;
    } else {
      anchorGroup.visible = true;
      anchorGroup.position.set(0, -1.04, 0);
      anchorGroup.scale.setScalar(1);
      anchorGroup.rotation.y = staticYaw;
    }

    // 2. Calm crisp still pose ONLY when visitor explicitly clicks "Pause motion"
    if (isPaused) {
      localRig.position.set(0, 0, 0);
      localRig.scale.set(1, 1, 1);
      localRig.rotation.set(0, 0, 0);
      if (rig.bulbBodyMaterial) {
        rig.bulbBodyMaterial.emissiveIntensity = 0;
      }
      if (shineRimLightRef.current) {
        shineRimLightRef.current.intensity = 0.25;
      }
      for (const item of rig.rays) {
        item.mesh.position.copy(item.basePos);
      }
      for (const pivot of rig.eyePivots) {
        pivot.scale.y = 1;
      }
      if (shadowMeshRef.current) {
        shadowMeshRef.current.scale.set(1, 1, 1);
        (shadowMeshRef.current.material as THREE.MeshBasicMaterial).opacity = 0.72;
      }
      return;
    }

    if (activeElapsedRef.current === 0 && syncEpochMs > 0) {
      activeElapsedRef.current = Math.max(0.45, ((nowMs - syncEpochMs) / 1000) % 3.2);
    } else {
      activeElapsedRef.current += realDt;
    }

    const elapsedSec = activeElapsedRef.current;
    const sample = sampleJobbyCycle(elapsedSec);

    // 3. Autonomous per-section tour choreography (active by default without clicks!)
    let roleBounceScale = isMobile ? 0.72 : 1;
    let roleYaw = 0;
    let rolePitch = 0;
    let roleRoll = 0;
    let roleGlowBoost = 0;
    let roleRayBoost = 0;

    switch (currentRole) {
      case "hero": {
        // Hero tour presenter: looks directly toward whichever of the 3 pillars is spotlighted!
        roleBounceScale = isMobile ? 0.72 : 0.92;
        const idx = heroSpotlightRef?.current ?? 0;
        roleYaw = idx === 0 ? -0.26 : idx === 1 ? -0.22 : 0.28;
        rolePitch = idx === 0 ? -0.07 : 0.06;
        roleRoll = idx === 0 ? 0.05 : idx === 1 ? 0.04 : -0.05;
        break;
      }
      case "walkthrough":
        // Console co-pilot: attentive lean toward the auto-advancing walkthrough stage
        roleBounceScale = 0.44;
        rolePitch = Math.sin(elapsedSec * 1.8) * 0.045;
        break;
      case "comparison":
        // Live Signal Conductor: sweeps gaze left (problem) -> right (InterviewSurge) in rhythm
        roleBounceScale = 0.48;
        roleYaw = Math.sin(elapsedSec * 1.45) * 0.36;
        rolePitch = Math.max(0, Math.sin(elapsedSec * 1.45)) * 0.07;
        roleGlowBoost = Math.max(0, Math.sin(elapsedSec * 1.45)) * 0.36;
        roleRayBoost = Math.max(0, Math.sin(elapsedSec * 1.45)) * 0.46;
        break;
      case "pricing":
        // One-time package tour guide scanning cleanly left-to-right across the 3 tiers
        roleBounceScale = 0.56;
        roleYaw = Math.sin(elapsedSec * 0.95) * 0.24;
        roleRoll = Math.sin(elapsedSec * 1.6) * 0.05;
        break;
      case "trial":
        // Falling papers watcher: glances playfully upward at fluttering sheets & nods warmly
        roleBounceScale = 0.72;
        roleYaw = 0.14 + Math.sin(elapsedSec * 1.4) * 0.14;
        rolePitch = -0.1 + Math.sin(elapsedSec * 2.1) * 0.09;
        roleGlowBoost = 0.18;
        roleRayBoost = 0.22;
        break;
      case "faq":
        // Empathetic Q&A advocate: attentive inquisitive head-tilt while listening
        roleBounceScale = 0.38;
        roleRoll = 0.12 + Math.sin(elapsedSec * 1.25) * 0.035;
        roleGlowBoost = 0.12;
        break;
      case "final-cta":
        // Warm tour finale host with welcoming tilt-wave & radiant rays
        roleBounceScale = 0.76;
        roleRoll = Math.sin(elapsedSec * 2.1) * 0.1;
        roleRayBoost = 0.28;
        break;
    }

    const amp = roleBounceScale;

    // 4. Expressive tour-beat reactions (automatic stage changes, FAQ selections, etc.)
    let reactionY = 0;
    let reactionGlow = 0;
    let reactionRay = 0;
    let reactionYaw = 0;
    let reactionPitch = 0;

    if (reactionRef && reactionRef.current.type !== "none") {
      const ageSec = (nowMs - reactionRef.current.triggeredAtMs) / 1000;
      const isSpinHop = reactionRef.current.type === "spin-hop";
      const reactionDur = isSpinHop ? 0.95 : reactionRef.current.type === "celebrate" ? 0.9 : 0.7;
      if (ageSec >= 0 && ageSec <= reactionDur) {
        const u = ageSec / reactionDur;
        const bell = Math.sin(u * Math.PI);
        switch (reactionRef.current.type) {
          case "shine":
            reactionY = bell * 0.14;
            reactionGlow = bell * 0.85;
            reactionRay = bell * 0.9;
            break;
          case "hop":
          case "celebrate":
            reactionY = bell * 0.32;
            reactionGlow = bell * 0.95;
            reactionRay = bell * 1.0;
            reactionYaw = Math.sin(u * Math.PI * 2) * 0.24;
            break;
          case "spin-hop": {
            const easeSpin = 1 - Math.pow(1 - u, 3);
            reactionY = bell * 0.38;
            reactionGlow = bell * 1.0;
            reactionRay = bell * 1.0;
            reactionYaw = easeSpin * Math.PI * 2;
            break;
          }
          case "nod":
            reactionPitch = Math.sin(u * Math.PI * 4) * 0.14 * (1 - u);
            reactionGlow = bell * 0.62;
            reactionRay = bell * 0.58;
            break;
          case "shake":
            reactionYaw = Math.sin(u * Math.PI * 4) * 0.26 * (1 - u);
            break;
          case "card-hover":
            reactionYaw = (reactionRef.current.tiltDir ?? 1) * bell * 0.24;
            reactionGlow = bell * 0.52;
            reactionRay = bell * 0.52;
            break;
        }
      }
    }

    const totalY = sample.y * amp + reactionY + arrivalPopY;
    const totalGlow = Math.min(1, sample.glowIntensity + roleGlowBoost + reactionGlow + arrivalGlow);
    const totalRay = Math.min(1, sample.rayPulse + roleRayBoost + reactionRay + arrivalRay);

    localRig.position.y = totalY;
    localRig.scale.set(
      1 + (sample.scaleX - 1) * amp,
      1 + (sample.scaleY - 1) * amp,
      1 + (sample.scaleX - 1) * amp,
    );

    const pointerScale = currentRole === "hero" ? 0.55 : 0.35;
    const pointerYaw = isMobile ? 0 : pointerRef.current.x * 0.22 * pointerScale;
    const pointerPitch = isMobile ? 0 : -pointerRef.current.y * 0.1 * pointerScale;
    const targetYaw = pointerYaw + sample.glanceYaw * amp * 0.6 + roleYaw + reactionYaw;
    const targetPitch = pointerPitch + rolePitch + reactionPitch;
    const lerpRate = Math.min(1, realDt * 7.5);

    localRig.rotation.y =
      reactionRef?.current.type === "spin-hop"
        ? targetYaw
        : THREE.MathUtils.lerp(localRig.rotation.y, targetYaw, lerpRate);
    localRig.rotation.x = THREE.MathUtils.lerp(localRig.rotation.x, targetPitch, lerpRate);
    localRig.rotation.z = THREE.MathUtils.lerp(
      localRig.rotation.z,
      sample.rotZ * amp + roleRoll,
      lerpRate,
    );

    // Crisp neutral-white porcelain shine strictly on Bulb body only
    if (rig.bulbBodyMaterial) {
      rig.bulbBodyMaterial.emissiveIntensity = Math.min(0.42, totalGlow * 0.38);
    }

    if (shineRimLightRef.current) {
      shineRimLightRef.current.intensity = 0.28 + totalGlow * 1.25;
      if (sample.shineProgress >= 0) {
        const sweepX = -3.4 + sample.shineProgress * 6.8;
        shineRimLightRef.current.position.set(sweepX, 3.3, 3.0);
      } else {
        shineRimLightRef.current.position.set(2.2, 3.0, 2.8);
      }
    }

    // Pulse all 5 real sculpted charcoal idea rays outward
    for (const item of rig.rays) {
      const [ox, oy, oz] = computeRayPulseOffset(item.unitDir, totalRay * amp, 0.22);
      item.mesh.position.set(item.basePos.x + ox, item.basePos.y + oy, item.basePos.z + oz);
    }

    const blinkScale = computeBlinkScale(elapsedSec);
    for (const pivot of rig.eyePivots) {
      pivot.scale.y = blinkScale;
    }

    if (shadowMeshRef.current) {
      const liftRatio = Math.max(0, totalY / 0.5);
      const shadowScale = Math.max(0.62, 1 - liftRatio * 0.34);
      shadowMeshRef.current.scale.set(shadowScale, shadowScale, 1);
      (shadowMeshRef.current.material as THREE.MeshBasicMaterial).opacity = Math.max(
        0.22,
        0.74 - liftRatio * 0.45,
      );
    }

    if (typeof window !== "undefined") {
      (window as unknown as Record<string, unknown>).__JOBBY_RUNTIME__ = {
        activeAnchor: currentRole,
        phase: sample.phase,
        localY: totalY,
        glow: totalGlow,
        rayPulse: totalRay,
        yaw: localRig.rotation.y,
        worldX: anchorGroup.position.x,
        worldY: anchorGroup.position.y,
        scale: anchorGroup.scale.x,
        visible: anchorGroup.visible,
      };
    }
  });

  return (
    <group ref={anchorGroupRef}>
      <directionalLight
        ref={shineRimLightRef}
        position={[2.2, 3.0, 2.8]}
        intensity={0.28}
        color="#ffffff"
      />
      <group ref={localRigRef}>
        <primitive object={rig.normalizedRoot} />
      </group>
      {shadowTexture ? (
        <mesh ref={shadowMeshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
          <planeGeometry args={[1.65, 1.15]} />
          <meshBasicMaterial
            map={shadowTexture}
            transparent
            opacity={0.74}
            depthWrite={false}
          />
        </mesh>
      ) : null}
    </group>
  );
}
