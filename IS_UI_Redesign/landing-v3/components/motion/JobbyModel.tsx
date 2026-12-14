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
  type: "none" | "shine" | "hop" | "nod" | "shake" | "card-hover" | "celebrate" | "spin-hop";
  triggeredAtMs: number;
  tiltDir?: number;
}

export interface JobbySpinState {
  angle: number;
  velocity: number;
  dragging: boolean;
  lastInteractionMs: number;
}

export interface JobbyModelProps {
  syncEpochMs: number;
  reduceMotion: boolean;
  motionPaused: boolean;
  isMobile: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number; hovered: boolean }>;
  worldPoseRef?: React.MutableRefObject<WorldPose>;
  reactionRef?: React.MutableRefObject<JobbyReactionSignal>;
  userSpinRef?: React.MutableRefObject<JobbySpinState>;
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
  grad.addColorStop(0, "rgba(10, 10, 10, 0.25)");
  grad.addColorStop(0.45, "rgba(10, 10, 10, 0.11)");
  grad.addColorStop(0.8, "rgba(10, 10, 10, 0.03)");
  grad.addColorStop(1, "rgba(10, 10, 10, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function wrapAngleRad(angle: number): number {
  let a = angle % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * V5 Authentic Jobby.glb Rig:
 * - Preserves all 20 original meshes & 5 porcelain/charcoal materials (no glass/filament).
 * - Uses real monotonic wall-clock timing (never slows down on lower-FPS GPUs).
 * - Supports interactive 360° drag-to-spin with smooth inertia + gentle return-to-front.
 * - Expressive repertoire: energetic hop, neutral porcelain Bulb-body shine, 5 real idea
 *   rays popping radially outward, eye-center blinks, curious glances, mid-flight travel
 *   banking, and rich reaction impulses (`spin-hop`, `celebrate`, `nod`, `shake`, `shine`).
 */
export function JobbyModel({
  syncEpochMs,
  reduceMotion,
  motionPaused,
  isMobile,
  pointerRef,
  worldPoseRef,
  reactionRef,
  userSpinRef,
  staticYaw = 0,
  onLoaded,
}: JobbyModelProps) {
  const { scene } = useGLTF(JOBBY_MODEL_URL);

  const anchorGroupRef = useRef<THREE.Group>(null);
  const localRigRef = useRef<THREE.Group>(null);
  const shadowMeshRef = useRef<THREE.Mesh>(null);
  const shineRimLightRef = useRef<THREE.DirectionalLight>(null);

  // Real monotonic wall-clock accumulator (pauses cleanly when hidden/paused)
  const activeElapsedRef = useRef(0);
  const lastWallMsRef = useRef<number | null>(null);
  const prevAnchorXRef = useRef<number>(0);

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
    // Real monotonic wall-clock delta (capped only against background-tab multi-second jumps)
    const realDt =
      lastWallMsRef.current === null
        ? 0.016
        : Math.min(0.45, Math.max(0, (nowMs - lastWallMsRef.current) / 1000));
    lastWallMsRef.current = nowMs;

    const smoothStep = Math.min(1, Math.max(delta, realDt) * 9.5);

    // 1. Anchor placement across all 7 sections + mid-flight bank roll
    let flightRoll = 0;
    if (worldPoseRef) {
      const pose = worldPoseRef.current;
      const visible = pose.visibility > 0.02;
      anchorGroup.visible = visible;
      if (!visible) return;

      const followRate = reduceMotion ? 1 : smoothStep;
      const nextX = THREE.MathUtils.lerp(anchorGroup.position.x, pose.x, followRate);
      const vx = nextX - prevAnchorXRef.current;
      prevAnchorXRef.current = nextX;
      flightRoll = pose.traveling ? THREE.MathUtils.clamp(-vx * 1.4, -0.22, 0.22) : 0;

      anchorGroup.position.x = nextX;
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

    // 2. Interactive 360° user drag-to-spin physics (works even while paused if user drags!)
    let userSpinAngle = 0;
    if (userSpinRef) {
      const spin = userSpinRef.current;
      if (!spin.dragging) {
        spin.angle += spin.velocity * Math.min(1, realDt * 60);
        spin.velocity *= Math.pow(0.91, Math.min(3, realDt * 60));
        if (Math.abs(spin.velocity) < 0.0008) spin.velocity = 0;

        // Gently return to front-facing 2.6s after user releases drag
        const idleSinceSpin = nowMs - spin.lastInteractionMs;
        if (idleSinceSpin > 2600 && Math.abs(spin.velocity) < 0.005) {
          const wrapped = wrapAngleRad(spin.angle);
          spin.angle = THREE.MathUtils.lerp(wrapped, 0, Math.min(1, realDt * 3.5));
          if (Math.abs(spin.angle) < 0.002) spin.angle = 0;
        }
      }
      userSpinAngle = spin.angle;
    }

    // 3. State priority: reducedMotion / motionPaused -> calm still pose (still allows drag spin)
    if (reduceMotion || motionPaused) {
      localRig.position.set(0, 0, 0);
      localRig.scale.set(1, 1, 1);
      localRig.rotation.set(0, userSpinAngle, 0);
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
      // Seed slightly ahead so visitors immediately see Jobby wake up and hop!
      activeElapsedRef.current = Math.max(0.45, ((nowMs - syncEpochMs) / 1000) % 3.2);
    } else {
      activeElapsedRef.current += realDt;
    }

    const elapsedSec = activeElapsedRef.current;
    const sample = sampleJobbyCycle(elapsedSec);
    const amp = isMobile ? 0.72 : 1;

    // 4. Expressive one-shot reaction impulses (spin-hop, celebrate, nod, shake, card-hover, shine)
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
            reactionY = bell * 0.34;
            reactionGlow = bell * 0.95;
            reactionRay = bell * 1.0;
            reactionYaw = Math.sin(u * Math.PI * 2) * 0.25;
            break;
          case "spin-hop": {
            const easeSpin = 1 - Math.pow(1 - u, 3);
            reactionY = bell * 0.42;
            reactionGlow = bell * 1.0;
            reactionRay = bell * 1.0;
            reactionYaw = easeSpin * Math.PI * 2;
            break;
          }
          case "nod":
            reactionPitch = Math.sin(u * Math.PI * 4) * 0.12 * (1 - u);
            reactionGlow = bell * 0.5;
            reactionRay = bell * 0.45;
            break;
          case "shake":
            reactionYaw = Math.sin(u * Math.PI * 4) * 0.22 * (1 - u);
            break;
          case "card-hover":
            reactionYaw = (reactionRef.current.tiltDir ?? 1) * bell * 0.22;
            reactionGlow = bell * 0.45;
            reactionRay = bell * 0.45;
            break;
        }
      }
    }

    const totalY = (sample.y + reactionY) * amp;
    const totalGlow = Math.min(1, sample.glowIntensity + reactionGlow);
    const totalRay = Math.min(1, sample.rayPulse + reactionRay);

    localRig.position.y = totalY;
    localRig.scale.set(
      1 + (sample.scaleX - 1) * amp,
      1 + (sample.scaleY - 1) * amp,
      1 + (sample.scaleX - 1) * amp,
    );

    const pointerYaw = isMobile ? 0 : pointerRef.current.x * 0.28;
    const pointerPitch = isMobile ? 0 : -pointerRef.current.y * 0.12;
    const targetYaw = pointerYaw + sample.glanceYaw + userSpinAngle + reactionYaw;
    const targetPitch = pointerPitch + reactionPitch;
    const lerpRate = Math.min(1, realDt * 7.5);

    localRig.rotation.y =
      userSpinRef?.current.dragging || reactionRef?.current.type === "spin-hop"
        ? targetYaw
        : THREE.MathUtils.lerp(localRig.rotation.y, targetYaw, lerpRate);
    localRig.rotation.x = THREE.MathUtils.lerp(localRig.rotation.x, targetPitch, lerpRate);
    localRig.rotation.z = THREE.MathUtils.lerp(
      localRig.rotation.z,
      sample.rotZ * amp + flightRoll,
      lerpRate,
    );

    // Bright, unmistakable neutral-white porcelain shine strictly on Bulb body only
    const hoverBoost = pointerRef.current.hovered ? 0.12 : 0;
    if (rig.bulbBodyMaterial) {
      rig.bulbBodyMaterial.emissiveIntensity = Math.min(0.42, (totalGlow + hoverBoost) * 0.38);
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
