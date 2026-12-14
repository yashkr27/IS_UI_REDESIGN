"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  computeBlinkScale,
  computeRayPulseOffset,
  sampleJobbyCycle,
  type WorldPose,
} from "@/lib/motion-math";

export const JOBBY_MODEL_URL = "/models/Jobby.glb";
export const JOBBY_NORMALIZED_HEIGHT = 2.0;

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
  type: "none" | "shine" | "hop" | "nod" | "card-hover" | "celebrate";
  triggeredAtMs: number;
  tiltDir?: number;
}

export interface JobbyModelProps {
  syncEpochMs: number;
  reduceMotion: boolean;
  motionPaused: boolean;
  isMobile: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number; hovered: boolean }>;
  /** Optional world-pose ref for persistent single-canvas travel across sections. */
  worldPoseRef?: React.MutableRefObject<WorldPose>;
  /** Optional one-shot reaction signal from walkthrough stages, card hover, or trial entry. */
  reactionRef?: React.MutableRefObject<JobbyReactionSignal>;
  /** Optional static yaw override (e.g. for front vs 3/4 inspection). */
  staticYaw?: number;
  /** Fires once the GLTF model is mounted and ready to draw. */
  onLoaded?: () => void;
}

/**
 * Generates a soft radial monochrome shadow texture once for the grounded shadow disc
 * directly beneath Jobby's base (avoids expensive per-frame ContactShadows render passes).
 */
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
  grad.addColorStop(0.45, "rgba(10, 10, 10, 0.11)");
  grad.addColorStop(0.8, "rgba(10, 10, 10, 0.03)");
  grad.addColorStop(1, "rgba(10, 10, 10, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Authentic Jobby.glb rig:
 * - Preserves all 20 meshes and 5 original opaque ceramic/matte materials.
 * - Deep-clones materials per role so cached GLTF materials are never mutated.
 * - Animates neutral-white luminescence strictly on `Bulb body` only (leaving white bands,
 *   charcoal trim, glossy black eyes, highlights, cheeks, and wavy mouth crisp and untouched).
 * - Normalizes height to `JOBBY_NORMALIZED_HEIGHT` with bottom-centered pivot at local y = 0.
 * - Pulses the 5 actual named idea ray meshes radially outward during Shine Peak.
 * - Reparents eye + glint pairs into local eye-center pivot groups for artifact-free blinks.
 */
export function JobbyModel({
  syncEpochMs,
  reduceMotion,
  motionPaused,
  isMobile,
  pointerRef,
  worldPoseRef,
  reactionRef,
  staticYaw = 0,
  onLoaded,
}: JobbyModelProps) {
  const { scene } = useGLTF(JOBBY_MODEL_URL);

  const anchorGroupRef = useRef<THREE.Group>(null);
  const localRigRef = useRef<THREE.Group>(null);
  const shadowMeshRef = useRef<THREE.Mesh>(null);
  const shineRimLightRef = useRef<THREE.DirectionalLight>(null);

  // Active-clock accumulator so pausing motion freezes Jobby cleanly without jumping on resume
  const activeElapsedRef = useRef(0);
  const lastFrameTimeRef = useRef<number | null>(null);

  const shadowTexture = useMemo(() => createGroundShadowTexture(), []);

  useEffect(() => {
    return () => {
      shadowTexture?.dispose();
    };
  }, [shadowTexture]);

  const rig = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);

    // Compute exact bounds across all 20 meshes
    const bounds = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bounds.getSize(size);
    bounds.getCenter(center);

    const rawHeight = Math.max(size.y, 0.001);
    const scaleFactor = JOBBY_NORMALIZED_HEIGHT / rawHeight;

    // Bottom-centered offset in raw model coordinates
    const offsetX = -center.x;
    const offsetY = -bounds.min.y;
    const offsetZ = -center.z;

    const ownedMaterials = new Set<THREE.Material>();
    const roleMaterialCache = new Map<string, THREE.Material>();
    let bulbBodyMaterial: THREE.MeshStandardMaterial | null = null;
    const rays: RayRigItem[] = [];

    // Locate bulb body center in raw space for accurate radial ray outward vectors
    const bulbCenterRaw = new THREE.Vector3(0, 1.55, 0.02);

    const eyeMeshes: Record<string, THREE.Mesh> = {};

    clone.traverse((node) => {
      if (!(node as THREE.Mesh).isMesh) return;
      const mesh = node as THREE.Mesh;
      mesh.castShadow = false;
      mesh.receiveShadow = false;

      // Deep-clone material(s) per explicit role so shared Porcelain white on bands
      // is strictly separated from Bulb body illumination.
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

    // Reparent eye + glint pairs into eye-center pivot groups so scaling Y blinks both together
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

    // Wrap normalized scene in an inner alignment group with bottom-centered pivot at y = 0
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
    const clampedDelta = Math.min(delta, 0.05);

    // 1. Anchor placement (persistent single-canvas travel vs bounded hero)
    if (worldPoseRef) {
      const pose = worldPoseRef.current;
      const visible = pose.visibility > 0.02;
      anchorGroup.visible = visible;
      if (!visible) return;

      const followRate = reduceMotion ? 1 : Math.min(1, clampedDelta * 10);
      anchorGroup.position.x = THREE.MathUtils.lerp(anchorGroup.position.x, pose.x, followRate);
      anchorGroup.position.y = THREE.MathUtils.lerp(anchorGroup.position.y, pose.y, followRate);
      const targetScale = pose.scale * (0.85 + pose.visibility * 0.15);
      const nextScale = THREE.MathUtils.lerp(anchorGroup.scale.x, targetScale, followRate);
      anchorGroup.scale.setScalar(nextScale);
      anchorGroup.rotation.y = THREE.MathUtils.lerp(
        anchorGroup.rotation.y,
        pose.facingYaw + staticYaw,
        followRate,
      );
    } else {
      anchorGroup.visible = true;
      anchorGroup.position.set(0, -1.04, 0);
      anchorGroup.scale.setScalar(1);
      anchorGroup.rotation.y = staticYaw;
    }

    // 2. State priority: reducedMotion / motionPaused -> calm still pose
    if (reduceMotion || motionPaused) {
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
      lastFrameTimeRef.current = nowMs;
      return;
    }

    if (lastFrameTimeRef.current === null) {
      activeElapsedRef.current = Math.max(0, (nowMs - syncEpochMs) / 1000);
    } else {
      activeElapsedRef.current += clampedDelta;
    }
    lastFrameTimeRef.current = nowMs;

    const elapsedSec = activeElapsedRef.current;
    const sample = sampleJobbyCycle(elapsedSec);
    const amp = isMobile ? 0.65 : 1;

    // 3. One-shot reaction overlay (card hover, stage change, trial arrival)
    let reactionY = 0;
    let reactionGlow = 0;
    let reactionRay = 0;
    let reactionYaw = 0;
    let reactionPitch = 0;

    if (reactionRef && reactionRef.current.type !== "none") {
      const ageSec = (nowMs - reactionRef.current.triggeredAtMs) / 1000;
      const reactionDur = reactionRef.current.type === "celebrate" ? 0.9 : 0.65;
      if (ageSec >= 0 && ageSec <= reactionDur) {
        const u = ageSec / reactionDur;
        const bell = Math.sin(u * Math.PI);
        switch (reactionRef.current.type) {
          case "shine":
            reactionGlow = bell * 0.55;
            reactionRay = bell * 0.6;
            break;
          case "hop":
          case "celebrate":
            reactionY = bell * 0.22;
            reactionGlow = bell * 0.75;
            reactionRay = bell * 0.8;
            break;
          case "nod":
            reactionPitch = Math.sin(u * Math.PI * 2) * 0.08 * (1 - u);
            reactionGlow = bell * 0.35;
            break;
          case "card-hover":
            reactionYaw = (reactionRef.current.tiltDir ?? 1) * bell * 0.14;
            reactionGlow = bell * 0.32;
            reactionRay = bell * 0.35;
            break;
        }
      }
    }

    const totalY = (sample.y + reactionY) * amp;
    const totalGlow = Math.min(1, sample.glowIntensity + reactionGlow);
    const totalRay = Math.min(1, sample.rayPulse + reactionRay);

    // Apply local jump, anticipation/landing squash, and gentle sway
    localRig.position.y = totalY;
    if (typeof window !== "undefined") {
      (window as unknown as Record<string, unknown>).__JOBBY_RUNTIME__ = {
        phase: sample.phase,
        localY: totalY,
        glow: totalGlow,
        rayPulse: totalRay,
        worldX: anchorGroup.position.x,
        worldY: anchorGroup.position.y,
        scale: anchorGroup.scale.x,
        visible: anchorGroup.visible,
      };
    }
    localRig.scale.set(
      1 + (sample.scaleX - 1) * amp,
      1 + (sample.scaleY - 1) * amp,
      1 + (sample.scaleX - 1) * amp,
    );

    const targetYaw = (isMobile ? 0 : pointerRef.current.x * 0.24) + reactionYaw;
    const targetPitch = (isMobile ? 0 : -pointerRef.current.y * 0.1) + reactionPitch;
    const lerpRate = Math.min(1, clampedDelta * 5.5);

    localRig.rotation.y = THREE.MathUtils.lerp(localRig.rotation.y, targetYaw, lerpRate);
    localRig.rotation.x = THREE.MathUtils.lerp(localRig.rotation.x, targetPitch, lerpRate);
    localRig.rotation.z = sample.rotZ * amp;

    // Restrained neutral-white porcelain shine strictly on Bulb body only
    const hoverBoost = pointerRef.current.hovered ? 0.08 : 0;
    if (rig.bulbBodyMaterial) {
      rig.bulbBodyMaterial.emissiveIntensity = Math.min(0.32, (totalGlow + hoverBoost) * 0.28);
    }

    // Subtle specular rim accent during shine peak (neutral pure white, never amber)
    if (shineRimLightRef.current) {
      shineRimLightRef.current.intensity = 0.25 + totalGlow * 0.95;
      if (sample.shineProgress >= 0) {
        const sweepX = -3.2 + sample.shineProgress * 6.4;
        shineRimLightRef.current.position.set(sweepX, 3.2, 3.0);
      } else {
        shineRimLightRef.current.position.set(2.2, 3.0, 2.8);
      }
    }

    // Pulse the 5 actual idea ray meshes outward along their exact radial vectors
    for (const item of rig.rays) {
      const [ox, oy, oz] = computeRayPulseOffset(item.unitDir, totalRay * amp, 0.16);
      item.mesh.position.set(item.basePos.x + ox, item.basePos.y + oy, item.basePos.z + oz);
    }

    // Occasional gentle eye blink (eyes + glints scale together around eye centers)
    const blinkScale = computeBlinkScale(elapsedSec);
    for (const pivot of rig.eyePivots) {
      pivot.scale.y = blinkScale;
    }

    // Grounded floor shadow contracts & softens naturally as Jobby jumps upward
    if (shadowMeshRef.current) {
      const liftRatio = Math.max(0, totalY / 0.45);
      const shadowScale = Math.max(0.68, 1 - liftRatio * 0.28);
      shadowMeshRef.current.scale.set(shadowScale, shadowScale, 1);
      (shadowMeshRef.current.material as THREE.MeshBasicMaterial).opacity = Math.max(
        0.28,
        0.72 - liftRatio * 0.4,
      );
    }
  });

  return (
    <group ref={anchorGroupRef}>
      <directionalLight
        ref={shineRimLightRef}
        position={[2.2, 3.0, 2.8]}
        intensity={0.25}
        color="#ffffff"
      />
      <group ref={localRigRef}>
        <primitive object={rig.normalizedRoot} />
      </group>
      {shadowTexture ? (
        <mesh
          ref={shadowMeshRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.02, 0]}
        >
          <planeGeometry args={[1.65, 1.15]} />
          <meshBasicMaterial
            map={shadowTexture}
            transparent
            opacity={0.72}
            depthWrite={false}
          />
        </mesh>
      ) : null}
    </group>
  );
}
