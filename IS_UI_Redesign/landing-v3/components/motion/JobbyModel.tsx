"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  computeAntennaWiggle,
  computeBlinkScale,
  computeExpDamp,
  computeFlipperWave,
  projectAnchorToWorld,
  sampleJobbyCycle,
  type WorldPose,
} from "@/lib/motion-math";

export const JOBBY_MODEL_URL = "/models/Jobby_New_Mascot.glb";
export const JOBBY_NORMALIZED_HEIGHT = 2.0;

export type JobbySectionRole =
  | "hero"
  | "walkthrough"
  | "comparison"
  | "pricing"
  | "trial"
  | "faq"
  | "final-cta";

export type JobbyHeroIntroPhase = "entrance" | "wave" | "handoff" | "tour";
export type JobbyBookMode = "spotlight" | "docked";

const ROLE_FACING_YAW: Record<JobbySectionRole, number> = {
  hero: -0.04,
  walkthrough: 0.24,
  comparison: 0.06,
  pricing: 0.22,
  trial: 0.2,
  faq: 0.16,
  "final-cta": 0,
};

const ANTENNA_GROUPS: ReadonlyArray<{
  index: -1 | 0 | 1;
  name: string;
  pivot: readonly [number, number, number];
  meshes: readonly string[];
}> = [
  {
    index: -1,
    name: "Left antenna pivot",
    pivot: [-0.02, 1.97, 0.0],
    meshes: [
      "Antenna Left",
      "Left antenna tip - black rim",
      "Left front white inset",
      "Left front black center",
      "Left rear white inset",
      "Left rear black center",
    ],
  },
  {
    index: 0,
    name: "Middle antenna pivot",
    pivot: [0.0, 1.97, 0.01],
    meshes: [
      "Antenna Middle",
      "Middle antenna tip - black rim",
      "Middle front white inset",
      "Middle front black center",
      "Middle rear white inset",
      "Middle rear black center",
    ],
  },
  {
    index: 1,
    name: "Right antenna pivot",
    pivot: [0.02, 1.96, 0.01],
    meshes: [
      "Antenna Right",
      "Right antenna tip - black rim",
      "Right front white inset",
      "Right front black center",
      "Right rear white inset",
      "Right rear black center",
    ],
  },
];

const FLIPPER_GROUPS: ReadonlyArray<{
  side: -1 | 1;
  name: string;
  pivot: readonly [number, number, number];
  meshes: readonly string[];
}> = [
  {
    side: -1,
    name: "Left flipper pivot",
    pivot: [-0.46, 0.36, 0.45],
    meshes: [
      "Left flipper",
      "Left flipper outline",
      "Flipper -1 finger 0",
      "Flipper -1 finger 1",
      "Flipper -1 finger 2",
    ],
  },
  {
    side: 1,
    name: "Right flipper pivot",
    pivot: [0.46, 0.36, 0.45],
    meshes: [
      "Right flipper",
      "Right flipper outline",
      "Flipper 1 finger 0",
      "Flipper 1 finger 1",
      "Flipper 1 finger 2",
    ],
  },
];

function normalizeMeshKey(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();
}

const ANTENNA_INSET_KEYS = new Set(
  [
    "Left front white inset",
    "Left rear white inset",
    "Middle front white inset",
    "Middle rear white inset",
    "Right front white inset",
    "Right rear white inset",
  ].map(normalizeMeshKey),
);

const BODY_PORCELAIN_KEY = normalizeMeshKey("Body - porcelain");

interface AntennaRigItem {
  index: -1 | 0 | 1;
  pivot: THREE.Group;
}

interface FlipperRigItem {
  side: -1 | 1;
  pivot: THREE.Group;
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
  heroIntroPhaseRef?: React.MutableRefObject<JobbyHeroIntroPhase>;
  heroSpotlightRef?: React.MutableRefObject<number>;
  bookModeRef?: React.MutableRefObject<JobbyBookMode>;
  bookSpotlightBeatRef?: React.MutableRefObject<number>;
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
 * Computes a BookJobbySlot's exact resting viewport coordinates INDEPENDENT of its
 * parent paper sheet's CSS translate/rotate animation. Prevents 3D Jobby from whipping
 * off-screen to the left when scrolling upward brings the previous sheet in from -106%.
 */
function measureSettledSlotRect(el: HTMLElement): {
  left: number;
  top: number;
  width: number;
  height: number;
  bottom: number;
} {
  const width = el.offsetWidth;
  const height = el.offsetHeight;
  const spread = el.closest("[data-book-spread]") as HTMLElement | null;
  const frame = el.closest("[data-book-pad-frame]") as HTMLElement | null;

  if (spread && frame && width > 0 && height > 0) {
    let offsetLeft = 0;
    let offsetTop = 0;
    let node: HTMLElement | null = el;
    let steps = 0;

    while (node && node !== spread && steps < 24) {
      const parent = node.offsetParent as HTMLElement | null;
      offsetLeft += node.offsetLeft - (parent ? parent.scrollLeft : 0);
      offsetTop += node.offsetTop - (parent ? parent.scrollTop : 0);
      node = parent;
      steps += 1;
    }

    if (node === spread) {
      const frameRect = frame.getBoundingClientRect();
      const left = frameRect.left + spread.clientLeft + offsetLeft;
      const top = frameRect.top + spread.clientTop + offsetTop;
      return { left, top, width, height, bottom: top + height };
    }
  }

  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height, bottom: r.bottom };
}

/**
 * V8 Authentic `Jobby_New_Mascot.glb` 39-Mesh Articulated Tour Host Rig:
 * - Preserves all 39 sculpted meshes including crisp inverted-hull ink outlines,
 *   jet-black eyes with white catchlights, blush cheeks, smile, 3 bullseye antennae,
 *   and 2 side flippers with finger lines.
 * - Articulates all 3 antennae from their crown roots (spring wiggle + white-inset pulse),
 *   both flippers from their shoulder hinges (waves + directional section gestures),
 *   and eye-center blinks.
 * - Strict 1:1 DOM-grounded placement inside each visible section slot.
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
  heroIntroPhaseRef,
  heroSpotlightRef,
  bookModeRef,
  bookSpotlightBeatRef,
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
  const introMountMsRef = useRef<number | null>(null);
  const waveStartMsRef = useRef<number | null>(null);
  const lastBookModeRef = useRef<JobbyBookMode | null>(null);
  const spotlightEnterMsRef = useRef<number>(0);
  const smoothWorldRef = useRef<{
    x: number;
    y: number;
    z: number;
    scale: number;
    initialized: boolean;
  }>({ x: 0, y: -1, z: -1.35, scale: 0.85, initialized: false });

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
    let porcelainBodyMaterial: THREE.MeshStandardMaterial | null = null;
    const antennaInsetMaterials: THREE.MeshStandardMaterial[] = [];
    const meshesByName = new Map<string, THREE.Mesh>();

    clone.traverse((node) => {
      if (!(node as THREE.Mesh).isMesh) return;
      const mesh = node as THREE.Mesh;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      const meshKey = normalizeMeshKey(mesh.name);
      meshesByName.set(meshKey, mesh);

      const cloneMat = (mat: THREE.Material): THREE.Material => {
        const cloned = mat.clone();
        ownedMaterials.add(cloned);

        if (cloned instanceof THREE.MeshStandardMaterial) {
          if (meshKey === BODY_PORCELAIN_KEY) {
            cloned.emissive = new THREE.Color("#ffffff");
            cloned.emissiveIntensity = 0;
            porcelainBodyMaterial = cloned;
          } else if (ANTENNA_INSET_KEYS.has(meshKey)) {
            cloned.emissive = new THREE.Color("#ffffff");
            cloned.emissiveIntensity = 0;
            antennaInsetMaterials.push(cloned);
          } else if (
            cloned.color.r < 0.2 &&
            cloned.color.g < 0.2 &&
            cloned.color.b < 0.2
          ) {
            // Preserve crisp jet-black cel outlines, eyes, smile, and antennae matching 360 preview
            cloned.color.setHex(0x0f0f10);
            cloned.envMapIntensity = 0.16;
            cloned.roughness = Math.max(cloned.roughness, 0.55);
          }
        }
        return cloned;
      };

      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map(cloneMat);
      } else if (mesh.material) {
        mesh.material = cloneMat(mesh.material);
      }
    });

    const reparentAroundPivot = (
      groupName: string,
      pivotPos: THREE.Vector3,
      meshNames: readonly string[],
    ): THREE.Group | null => {
      const members: THREE.Mesh[] = [];
      for (const name of meshNames) {
        const m = meshesByName.get(normalizeMeshKey(name));
        if (m) members.push(m);
      }
      if (members.length === 0 || !members[0].parent) return null;

      const parent = members[0].parent;
      const pivot = new THREE.Group();
      pivot.name = groupName;
      pivot.position.copy(pivotPos);

      const offsetGroup = new THREE.Group();
      offsetGroup.position.copy(pivotPos).negate();
      pivot.add(offsetGroup);

      parent.add(pivot);
      for (const m of members) {
        offsetGroup.add(m);
      }
      return pivot;
    };

    // 1. Build 3 articulated crown-pivoted antenna assemblies
    const antennae: AntennaRigItem[] = [];
    for (const def of ANTENNA_GROUPS) {
      const pivot = reparentAroundPivot(
        def.name,
        new THREE.Vector3(def.pivot[0], def.pivot[1], def.pivot[2]),
        def.meshes,
      );
      if (pivot) {
        antennae.push({ index: def.index, pivot });
      }
    }

    // 2. Build 2 articulated shoulder-pivoted flipper assemblies
    const flippers: FlipperRigItem[] = [];
    for (const def of FLIPPER_GROUPS) {
      const pivot = reparentAroundPivot(
        def.name,
        new THREE.Vector3(def.pivot[0], def.pivot[1], def.pivot[2]),
        def.meshes,
      );
      if (pivot) {
        flippers.push({ side: def.side, pivot });
      }
    }

    // 3. Build 2 eye-center blink pivots (eye + catchlight move together)
    const eyePivots: THREE.Group[] = [];
    const buildEyePivot = (eyeName: string, catchlightName: string) => {
      const eye = meshesByName.get(normalizeMeshKey(eyeName));
      if (!eye) return;
      const eyeBox = new THREE.Box3().setFromObject(eye);
      const eyeCenter = new THREE.Vector3();
      eyeBox.getCenter(eyeCenter);
      const pivot = reparentAroundPivot(`${eyeName} pivot`, eyeCenter, [eyeName, catchlightName]);
      if (pivot) eyePivots.push(pivot);
    };
    buildEyePivot("Left eye", "Left eye catchlight");
    buildEyePivot("Right eye", "Right eye catchlight");

    const normalizedRoot = new THREE.Group();
    normalizedRoot.scale.setScalar(scaleFactor);
    clone.position.set(offsetX, offsetY, offsetZ);
    normalizedRoot.add(clone);

    return {
      normalizedRoot,
      ownedMaterials: Array.from(ownedMaterials),
      porcelainBodyMaterial: porcelainBodyMaterial as THREE.MeshStandardMaterial | null,
      antennaInsetMaterials,
      antennae,
      flippers,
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

    // 1. Unified Book-Mode OR Legacy Scroll-Mode DOM-grounded placement
    let arrivalPopScale = 1;
    let arrivalPopY = 0;
    let arrivalGlow = 0;
    let arrivalEnergy = 0;
    const bookMode: JobbyBookMode | null = bookModeRef ? bookModeRef.current : null;

    if (bookMode !== null && anchorsRef && activeAnchorRef) {
      const vw = typeof window !== "undefined" ? window.innerWidth : 0;
      const vh = typeof window !== "undefined" ? window.innerHeight : 0;
      if (vw <= 0 || vh <= 0) {
        anchorGroup.visible = false;
        return;
      }

      const activeId = activeAnchorRef.current ?? "hero";
      const isCompact = vw < 768;

      if (bookMode !== lastBookModeRef.current) {
        lastBookModeRef.current = bookMode;
        if (bookMode === "spotlight") {
          spotlightEnterMsRef.current = nowMs;
          // Start slightly further back in Z so Jobby confidently glides forward toward the viewer
          smoothWorldRef.current.z = -0.85;
        }
      }

      if (activeId !== lastMountedAnchorRef.current) {
        lastMountedAnchorRef.current = activeId;
        arrivalStartMsRef.current = nowMs;
      }

      let targetPose: WorldPose | null = null;
      const targetZ = bookMode === "spotlight" ? 0.38 : 0;

      const el = anchorsRef.current.get(activeId);
      if (el) {
        const rect = measureSettledSlotRect(el);
        if (rect.width > 12 && rect.height > 12) {
          const spotMult = bookMode === "spotlight" ? 1.08 : 1.0;
          const maxSlotH = isCompact
            ? activeId === "hero"
              ? 184
              : 104
            : activeId === "hero"
              ? 240
              : 118;
          const heightPx = Math.min(rect.height * 0.9, maxSlotH) * spotMult;
          const bottomY = rect.bottom - Math.max(4, rect.height * 0.06);
          targetPose = projectAnchorToWorld(
            {
              centerX: rect.left + rect.width / 2,
              bottomY,
              heightPx,
              facingYaw: bookMode === "spotlight" ? 0 : ROLE_FACING_YAW[activeId],
              visibility: 1,
            },
            vw,
            vh,
            cameraZ,
            fov,
          );
        }
      }

      if (targetPose) {
        const sw = smoothWorldRef.current;
        const dt = Math.min(0.1, Math.max(delta, realDt));
        if (!sw.initialized || isPaused) {
          sw.x = targetPose.x;
          sw.y = targetPose.y;
          sw.z = targetZ;
          sw.scale = targetPose.scale;
          sw.initialized = true;
        } else {
          const posAlpha = computeExpDamp(bookMode === "spotlight" ? 7.5 : 10.5, dt);
          const zAlpha = computeExpDamp(bookMode === "spotlight" ? 6.5 : 9.0, dt);
          sw.x = THREE.MathUtils.lerp(sw.x, targetPose.x, posAlpha);
          sw.y = THREE.MathUtils.lerp(sw.y, targetPose.y, posAlpha);
          sw.z = THREE.MathUtils.lerp(sw.z, targetZ, zAlpha);
          sw.scale = THREE.MathUtils.lerp(sw.scale, targetPose.scale, posAlpha);
        }

        const travelDist = Math.hypot(targetPose.x - sw.x, targetPose.y - sw.y);
        const arcLift = !isPaused ? Math.min(0.14, travelDist * 0.055) : 0;

        anchorGroup.visible = true;
        anchorGroup.position.set(sw.x, sw.y + arcLift, sw.z);
        anchorGroup.scale.setScalar(sw.scale);
        anchorGroup.rotation.y = THREE.MathUtils.lerp(
          anchorGroup.rotation.y,
          targetPose.facingYaw + staticYaw,
          computeExpDamp(9.5, dt),
        );
      } else if (smoothWorldRef.current.initialized) {
        anchorGroup.visible = true;
      } else {
        anchorGroup.visible = false;
        return;
      }
    } else if (anchorsRef && activeAnchorRef) {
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
          arrivalPopY = Math.sin(age * Math.PI) * 0.22;
          arrivalGlow = Math.sin(age * Math.PI) * 0.72;
          arrivalEnergy = Math.sin(age * Math.PI) * 0.85;
        }
      }

      const maxSlotHeight = activeId === "hero" ? 310 : activeId === "faq" ? 128 : 112;
      const heightPx = Math.min(rect.height * (activeId === "hero" ? 0.8 : 0.88), maxSlotHeight);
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

    // 2. Calm crisp resting pose ONLY when visitor clicks "Pause motion"
    if (isPaused) {
      localRig.position.set(0, 0, 0);
      localRig.scale.set(1, 1, 1);
      localRig.rotation.set(0, 0, 0);
      if (rig.porcelainBodyMaterial) {
        rig.porcelainBodyMaterial.emissiveIntensity = 0;
      }
      for (const mat of rig.antennaInsetMaterials) {
        mat.emissiveIntensity = 0;
      }
      if (shineRimLightRef.current) {
        shineRimLightRef.current.intensity = 0.25;
      }
      for (const ant of rig.antennae) {
        ant.pivot.rotation.set(0, 0, 0);
      }
      for (const fl of rig.flippers) {
        fl.pivot.rotation.set(0, 0, 0);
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
    const heroIntro: JobbyHeroIntroPhase = heroIntroPhaseRef?.current ?? "tour";

    if (introMountMsRef.current === null) {
      introMountMsRef.current = nowMs;
    }
    if (heroIntro === "wave" && waveStartMsRef.current === null) {
      waveStartMsRef.current = nowMs;
    }

    // 3. Autonomous per-section tour choreography tailored to 3 antennae + 2 flippers
    let roleBounceScale = isMobile ? 0.72 : 1;
    let roleYaw = 0;
    let rolePitch = 0;
    let roleRoll = 0;
    let roleGlowBoost = 0;
    let roleAntennaBoost = 0;
    let flipperGestureBias = 0;
    let flipperEnergyBoost = 0;
    let introYOffset = 0;
    let introScaleMult = 1;
    let isHeroIntroWave = false;
    let introBlinkOverride: number | null = null;

    if (bookMode === "spotlight") {
      // Confident front-center orchestrator wave + happy double-blink
      const spotBeat = bookSpotlightBeatRef?.current ?? 0;
      const spotAgeSec = (nowMs - spotlightEnterMsRef.current) / 1000;
      isHeroIntroWave = spotBeat === 0;
      roleBounceScale = 0.4;
      roleYaw = spotBeat === 0 ? Math.sin(elapsedSec * 2.2) * 0.06 : -0.14;
      rolePitch = spotBeat === 0 ? -0.04 : Math.sin(elapsedSec * 4.8) * 0.06;
      roleRoll = spotBeat === 0 ? -0.085 + Math.sin(elapsedSec * 3.1) * 0.025 : 0.05;
      roleGlowBoost = 0.42;
      roleAntennaBoost = 0.78;
      flipperGestureBias = spotBeat === 0 ? 0.9 : -0.8;
      flipperEnergyBoost = 0.75;
      if (spotAgeSec > 0.45 && spotAgeSec < 0.61) {
        introBlinkOverride = 1 - Math.sin(((spotAgeSec - 0.45) / 0.16) * Math.PI) * 0.88;
      } else if (spotAgeSec > 0.76 && spotAgeSec < 0.92) {
        introBlinkOverride = 1 - Math.sin(((spotAgeSec - 0.76) / 0.16) * Math.PI) * 0.88;
      }
    } else switch (currentRole) {
      case "hero": {
        if (heroIntro === "entrance") {
          const age = Math.min(1, Math.max(0, (nowMs - introMountMsRef.current) / 1100));
          const easeOut = 1 - Math.pow(1 - age, 3);
          const hop = Math.sin(age * Math.PI);
          introScaleMult = 0.68 + easeOut * 0.32 + hop * 0.06;
          introYOffset = hop * 0.28;
          roleBounceScale = 0.3;
          roleYaw = 0;
          rolePitch = -0.04;
          roleGlowBoost = hop * 0.65;
          roleAntennaBoost = 0.85;
          flipperEnergyBoost = 0.55;
        } else if (heroIntro === "wave") {
          // Enthusiastic self-introduction: face visitor, warm tilt, lively right-flipper wave & happy double-blink
          isHeroIntroWave = true;
          roleBounceScale = 0.42;
          roleYaw = Math.sin(elapsedSec * 2.2) * 0.06;
          rolePitch = -0.05;
          roleRoll = -0.095 + Math.sin(elapsedSec * 3.4) * 0.025;
          roleGlowBoost = 0.35;
          roleAntennaBoost = 0.72;
          flipperEnergyBoost = 0.75;
          const waveAge = waveStartMsRef.current !== null ? (nowMs - waveStartMsRef.current) / 1000 : 0;
          if (waveAge > 0.35 && waveAge < 0.51) {
            introBlinkOverride = 1 - Math.sin(((waveAge - 0.35) / 0.16) * Math.PI) * 0.88;
          } else if (waveAge > 0.66 && waveAge < 0.82) {
            introBlinkOverride = 1 - Math.sin(((waveAge - 0.66) / 0.16) * Math.PI) * 0.88;
          }
        } else if (heroIntro === "handoff") {
          // Eager welcoming nod & turn toward Card 1 (Matched roles)
          roleBounceScale = 0.6;
          roleYaw = -0.26;
          rolePitch = Math.sin(elapsedSec * 5.2) * 0.07;
          roleRoll = 0.05;
          roleGlowBoost = 0.45;
          roleAntennaBoost = 0.6;
          flipperGestureBias = -0.95;
          flipperEnergyBoost = 0.5;
        } else {
          roleBounceScale = isMobile ? 0.72 : 0.9;
          const idx = heroSpotlightRef?.current ?? 0;
          roleYaw = idx === 0 ? -0.26 : idx === 1 ? -0.22 : 0.28;
          rolePitch = idx === 0 ? -0.06 : 0.05;
          roleRoll = idx === 0 ? 0.045 : idx === 1 ? 0.035 : -0.045;
          flipperGestureBias = idx === 2 ? 0.9 : -0.85;
          flipperEnergyBoost = 0.35;
        }
        break;
      }
      case "walkthrough":
        roleBounceScale = 0.44;
        rolePitch = Math.sin(elapsedSec * 1.8) * 0.045;
        flipperGestureBias = 0.65;
        roleAntennaBoost = 0.25;
        break;
      case "comparison":
        // Live signal conductor: antennae wiggle in rhythm & right flipper gestures toward InterviewSurge
        roleBounceScale = 0.48;
        roleYaw = Math.sin(elapsedSec * 1.45) * 0.34;
        rolePitch = Math.max(0, Math.sin(elapsedSec * 1.45)) * 0.06;
        roleGlowBoost = Math.max(0, Math.sin(elapsedSec * 1.45)) * 0.35;
        roleAntennaBoost = 0.45;
        flipperGestureBias = Math.sin(elapsedSec * 1.45) * 0.85;
        flipperEnergyBoost = 0.3;
        break;
      case "pricing":
        roleBounceScale = 0.56;
        roleYaw = Math.sin(elapsedSec * 0.95) * 0.24;
        roleRoll = Math.sin(elapsedSec * 1.6) * 0.05;
        flipperGestureBias = Math.sin(elapsedSec * 0.95) * 0.6;
        break;
      case "trial":
        // Cheerful falling-paper watcher: looks up & flutters both flippers
        roleBounceScale = 0.72;
        roleYaw = 0.14 + Math.sin(elapsedSec * 1.4) * 0.14;
        rolePitch = -0.1 + Math.sin(elapsedSec * 2.1) * 0.08;
        roleGlowBoost = 0.18;
        roleAntennaBoost = 0.35;
        flipperEnergyBoost = 0.55;
        break;
      case "faq":
        // Empathetic Q&A advocate: attentive listening tilt & right flipper gesture
        roleBounceScale = 0.38;
        roleRoll = 0.11 + Math.sin(elapsedSec * 1.25) * 0.03;
        roleGlowBoost = 0.14;
        flipperGestureBias = 0.5;
        break;
      case "final-cta":
        // Warm tour finale host: welcoming double-flipper wave & playful antenna bounce
        roleBounceScale = 0.76;
        roleRoll = Math.sin(elapsedSec * 2.1) * 0.09;
        roleAntennaBoost = 0.35;
        flipperEnergyBoost = 0.6;
        break;
    }

    const amp = roleBounceScale;

    // 4. Expressive tour-beat reactions
    let reactionY = 0;
    let reactionGlow = 0;
    let reactionEnergy = 0;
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
            reactionEnergy = bell * 0.85;
            break;
          case "hop":
          case "celebrate":
            reactionY = bell * 0.32;
            reactionGlow = bell * 0.95;
            reactionEnergy = bell * 1.0;
            reactionYaw = Math.sin(u * Math.PI * 2) * 0.22;
            break;
          case "spin-hop": {
            const easeSpin = 1 - Math.pow(1 - u, 3);
            reactionY = bell * 0.38;
            reactionGlow = bell * 1.0;
            reactionEnergy = bell * 1.0;
            reactionYaw = easeSpin * Math.PI * 2;
            break;
          }
          case "nod":
            reactionPitch = Math.sin(u * Math.PI * 4) * 0.14 * (1 - u);
            reactionGlow = bell * 0.62;
            reactionEnergy = bell * 0.65;
            break;
          case "shake":
            reactionYaw = Math.sin(u * Math.PI * 4) * 0.24 * (1 - u);
            break;
          case "card-hover":
            reactionYaw = (reactionRef.current.tiltDir ?? 1) * bell * 0.24;
            reactionGlow = bell * 0.52;
            reactionEnergy = bell * 0.55;
            flipperGestureBias = reactionRef.current.tiltDir ?? flipperGestureBias;
            break;
        }
      }
    }

    const totalY = sample.y * amp + reactionY + arrivalPopY + introYOffset;
    const totalGlow = Math.min(1, sample.glowIntensity + roleGlowBoost + reactionGlow + arrivalGlow);
    const totalAntennaPulse = Math.min(
      1,
      sample.rayPulse + roleAntennaBoost + reactionEnergy + arrivalEnergy,
    );
    const totalFlipperEnergy = Math.min(
      1,
      0.25 + sample.rayPulse * 0.45 + flipperEnergyBoost + reactionEnergy * 0.6,
    );

    localRig.position.y = totalY;
    localRig.scale.set(
      (1 + (sample.scaleX - 1) * amp) * introScaleMult,
      (1 + (sample.scaleY - 1) * amp) * introScaleMult,
      (1 + (sample.scaleX - 1) * amp) * introScaleMult,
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

    // Subtle porcelain sheen on Body - porcelain & crisp neutral-white signal pulse on the 3 bullseye insets
    if (rig.porcelainBodyMaterial) {
      rig.porcelainBodyMaterial.emissiveIntensity = Math.min(0.22, totalGlow * 0.19);
    }
    for (const mat of rig.antennaInsetMaterials) {
      mat.emissiveIntensity = Math.min(0.55, totalAntennaPulse * 0.48);
    }

    if (shineRimLightRef.current) {
      shineRimLightRef.current.intensity = 0.28 + totalGlow * 1.1;
      if (sample.shineProgress >= 0) {
        const sweepX = -3.4 + sample.shineProgress * 6.8;
        shineRimLightRef.current.position.set(sweepX, 3.3, 3.0);
      } else {
        shineRimLightRef.current.position.set(2.2, 3.0, 2.8);
      }
    }

    // Articulate all 3 springy antennae from crown root
    let maxAntWiggle = 0;
    for (const ant of rig.antennae) {
      const [rotZ, rotX] = computeAntennaWiggle(elapsedSec, ant.index, totalAntennaPulse);
      ant.pivot.rotation.set(rotX, 0, rotZ);
      const mag = Math.abs(rotZ) + Math.abs(rotX);
      if (mag > maxAntWiggle) maxAntWiggle = mag;
    }

    // Articulate both expressive side flippers (with dedicated enthusiastic right-flipper wave during Hero self-intro)
    let maxFlipWave = 0;
    for (const fl of rig.flippers) {
      let rotZ: number;
      let rotX: number;
      if (isHeroIntroWave && fl.side === 1) {
        rotZ = 0.34 + Math.sin(elapsedSec * 12.5) * 0.14;
        rotX = -0.18;
      } else if (isHeroIntroWave && fl.side === -1) {
        rotZ = -0.06 - Math.sin(elapsedSec * 3.2) * 0.03;
        rotX = -0.04;
      } else {
        [rotZ, rotX] = computeFlipperWave(
          elapsedSec,
          fl.side,
          totalFlipperEnergy,
          flipperGestureBias,
        );
      }
      fl.pivot.rotation.set(rotX, 0, rotZ);
      const mag = Math.abs(rotZ) + Math.abs(rotX);
      if (mag > maxFlipWave) maxFlipWave = mag;
    }

    const blinkScale = introBlinkOverride ?? computeBlinkScale(elapsedSec);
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
        bookMode,
        heroIntroPhase: heroIntro,
        phase: sample.phase,
        localY: totalY,
        glow: totalGlow,
        rayPulse: totalAntennaPulse,
        antennaWiggle: maxAntWiggle,
        flipperWave: maxFlipWave,
        yaw: localRig.rotation.y,
        worldX: anchorGroup.position.x,
        worldY: anchorGroup.position.y,
        worldZ: anchorGroup.position.z,
        scale: anchorGroup.scale.x,
        visible: anchorGroup.visible,
        isMobile,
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
