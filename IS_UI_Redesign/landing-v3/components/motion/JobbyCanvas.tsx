"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { sampleJobbyCycle } from "@/lib/motion-math";

const JOBBY_MODEL_URL = "/models/Jobby.glb";

interface JobbyCanvasProps {
  syncEpochMs: number;
  reduceMotion: boolean;
  isMobile: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number; hovered: boolean }>;
}

/**
 * Error boundary around GLTF loading so a corrupt or missing `.glb` falls back
 * seamlessly to the procedural 3D Jobby mascot without crashing the hero.
 */
class ModelErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Loads the real `/models/Jobby.glb` asset, normalizes its scale & pivot, and
 * animates bulb/emissive materials in sync with the 4-phase living loop.
 */
function GltfJobbyModel({
  syncEpochMs,
  reduceMotion,
  isMobile,
  pointerRef,
}: JobbyCanvasProps) {
  const { scene } = useGLTF(JOBBY_MODEL_URL);
  const groupRef = useRef<THREE.Group>(null);
  const bulbLightRef = useRef<THREE.PointLight>(null);

  const { clonedScene, emissiveMaterials } = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const targetHeight = 2.15;
    const scaleFactor = targetHeight / maxDim;

    clone.scale.setScalar(scaleFactor);
    clone.position.set(-center.x * scaleFactor, -center.y * scaleFactor, -center.z * scaleFactor);

    const emissives: THREE.MeshStandardMaterial[] = [];
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          if (mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshPhysicalMaterial) {
            const nameLower = `${mesh.name} ${mat.name}`.toLowerCase();
            const isBulbPart =
              nameLower.includes("bulb") ||
              nameLower.includes("glass") ||
              nameLower.includes("glow") ||
              nameLower.includes("filament") ||
              nameLower.includes("light") ||
              mat.emissiveIntensity > 0;
            if (isBulbPart) {
              if (mat.emissive.getHex() === 0x000000) {
                mat.emissive = new THREE.Color("#ffd97a");
              }
              emissives.push(mat);
            }
          }
        }
      }
    });

    return { clonedScene: clone, emissiveMaterials: emissives };
  }, [scene]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (reduceMotion) {
      group.position.y = 0;
      group.scale.set(1, 1, 1);
      group.rotation.set(0, 0, 0);
      return;
    }

    const elapsedSec = (performance.now() - syncEpochMs) / 1000;
    const sample = sampleJobbyCycle(elapsedSec);

    const amp = isMobile ? 0.55 : 1;
    group.position.y = sample.y * amp;
    group.scale.set(
      1 + (sample.scaleX - 1) * amp,
      1 + (sample.scaleY - 1) * amp,
      1 + (sample.scaleX - 1) * amp,
    );

    const targetYaw = isMobile ? 0 : pointerRef.current.x * 0.22;
    const targetPitch = isMobile ? 0 : -pointerRef.current.y * 0.11;
    const lerpRate = Math.min(1, delta * 5.5);

    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetYaw, lerpRate);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetPitch, lerpRate);
    group.rotation.z = sample.rotZ * amp;

    const hoverBoost = pointerRef.current.hovered ? 0.15 : 0;
    const glow = Math.min(1.15, sample.glowIntensity + hoverBoost);

    for (const mat of emissiveMaterials) {
      mat.emissiveIntensity = 0.25 + glow * 1.15;
    }
    if (bulbLightRef.current) {
      bulbLightRef.current.intensity = 0.6 + glow * 2.2;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
      <pointLight
        ref={bulbLightRef}
        position={[0, 0.35, 0.45]}
        color="#ffe399"
        intensity={1.1}
        distance={5}
        decay={2}
      />
    </group>
  );
}

/**
 * Handcrafted procedural 3D glass-bulb Jobby mascot used until `public/models/Jobby.glb`
 * is provided. Designed in InterviewSurge's editorial monochrome + warm light palette:
 * - Sculpted frosted/glossy glass bulb dome
 * - Glowing warm filament arch inside
 * - Minimal matte charcoal screw base & collar
 * - Subtle friendly expressive eyes that animate with the jump & shine
 */
function ProceduralJobbyModel({
  syncEpochMs,
  reduceMotion,
  isMobile,
  pointerRef,
}: JobbyCanvasProps) {
  const groupRef = useRef<THREE.Group>(null);
  const filamentMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const innerCoreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const glassMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const bulbLightRef = useRef<THREE.PointLight>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);

  const { bulbGeometry, filamentGeometry } = useMemo(() => {
    // Smooth pear/lightbulb lathe profile
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -0.52),
      new THREE.Vector2(0.32, -0.52),
      new THREE.Vector2(0.37, -0.34),
      new THREE.Vector2(0.49, -0.14),
      new THREE.Vector2(0.68, 0.12),
      new THREE.Vector2(0.79, 0.42),
      new THREE.Vector2(0.76, 0.72),
      new THREE.Vector2(0.60, 0.98),
      new THREE.Vector2(0.34, 1.15),
      new THREE.Vector2(0.0, 1.2),
    ];
    const bulb = new THREE.LatheGeometry(profile, 48);
    bulb.computeVertexNormals();

    // Classic friendly U-arch filament curve inside the glass
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.15, -0.32, 0),
      new THREE.Vector3(-0.19, 0.18, 0),
      new THREE.Vector3(-0.1, 0.56, 0),
      new THREE.Vector3(0, 0.64, 0),
      new THREE.Vector3(0.1, 0.56, 0),
      new THREE.Vector3(0.19, 0.18, 0),
      new THREE.Vector3(0.15, -0.32, 0),
    ]);
    const filament = new THREE.TubeGeometry(curve, 32, 0.028, 12, false);

    return { bulbGeometry: bulb, filamentGeometry: filament };
  }, []);

  useEffect(() => {
    return () => {
      bulbGeometry.dispose();
      filamentGeometry.dispose();
    };
  }, [bulbGeometry, filamentGeometry]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (reduceMotion) {
      group.position.y = -0.18;
      group.scale.set(1, 1, 1);
      group.rotation.set(0, 0, 0);
      if (filamentMatRef.current) filamentMatRef.current.emissiveIntensity = 1.2;
      if (innerCoreMatRef.current) innerCoreMatRef.current.opacity = 0.25;
      if (bulbLightRef.current) bulbLightRef.current.intensity = 1.0;
      return;
    }

    const elapsedSec = (performance.now() - syncEpochMs) / 1000;
    const sample = sampleJobbyCycle(elapsedSec);
    const amp = isMobile ? 0.55 : 1;

    group.position.y = -0.18 + sample.y * amp;
    group.scale.set(
      1 + (sample.scaleX - 1) * amp,
      1 + (sample.scaleY - 1) * amp,
      1 + (sample.scaleX - 1) * amp,
    );

    const targetYaw = isMobile ? 0 : pointerRef.current.x * 0.24;
    const targetPitch = isMobile ? 0 : -pointerRef.current.y * 0.11;
    const lerpRate = Math.min(1, delta * 5.5);

    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetYaw, lerpRate);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetPitch, lerpRate);
    group.rotation.z = sample.rotZ * amp;

    const hoverBoost = pointerRef.current.hovered ? 0.18 : 0;
    const glow = Math.min(1.18, sample.glowIntensity + hoverBoost);

    if (filamentMatRef.current) {
      filamentMatRef.current.emissiveIntensity = 0.75 + glow * 2.4;
    }
    if (innerCoreMatRef.current) {
      innerCoreMatRef.current.emissiveIntensity = 0.25 + glow * 1.4;
      innerCoreMatRef.current.opacity = 0.14 + glow * 0.34;
    }
    if (glassMatRef.current) {
      glassMatRef.current.emissiveIntensity = 0.04 + glow * 0.24;
    }
    if (bulbLightRef.current) {
      bulbLightRef.current.intensity = 0.75 + glow * 2.8;
    }

    // Subtle expressive eye lift during shine peak
    const eyeScaleY = sample.phase === "shine" ? 1.12 : sample.phase === "rise" ? 1.06 : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, eyeScaleY, lerpRate);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, eyeScaleY, lerpRate);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.18, 0]}>
      {/* Warm internal glow core */}
      <mesh position={[0, 0.42, 0]}>
        <sphereGeometry args={[0.46, 32, 32]} />
        <meshStandardMaterial
          ref={innerCoreMatRef}
          color="#fff4cc"
          emissive="#ffcf66"
          emissiveIntensity={0.7}
          transparent
          opacity={0.24}
          roughness={1}
          depthWrite={false}
        />
      </mesh>

      {/* Glowing tungsten filament */}
      <mesh geometry={filamentGeometry}>
        <meshStandardMaterial
          ref={filamentMatRef}
          color="#fff6d6"
          emissive="#ffbe42"
          emissiveIntensity={1.6}
          roughness={0.25}
          metalness={0.2}
        />
      </mesh>

      {/* Sculpted outer glass bulb */}
      <mesh geometry={bulbGeometry} castShadow>
        <meshPhysicalMaterial
          ref={glassMatRef}
          color="#fffdf8"
          emissive="#ffe299"
          emissiveIntensity={0.08}
          roughness={0.14}
          metalness={0.02}
          transmission={0.58}
          thickness={0.7}
          ior={1.45}
          clearcoat={1}
          clearcoatRoughness={0.08}
          transparent
          opacity={0.86}
        />
      </mesh>

      {/* Subtle friendly minimalist eyes on the bulb face */}
      <mesh ref={leftEyeRef} position={[-0.2, 0.36, 0.72]} rotation={[0, -0.22, 0]}>
        <capsuleGeometry args={[0.042, 0.06, 8, 16]} />
        <meshStandardMaterial color="#141414" roughness={0.25} metalness={0.1} />
      </mesh>
      <mesh ref={rightEyeRef} position={[0.2, 0.36, 0.72]} rotation={[0, 0.22, 0]}>
        <capsuleGeometry args={[0.042, 0.06, 8, 16]} />
        <meshStandardMaterial color="#141414" roughness={0.25} metalness={0.1} />
      </mesh>

      {/* Tiny specular eye highlights */}
      <mesh position={[-0.184, 0.395, 0.768]}>
        <sphereGeometry args={[0.014, 12, 12]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.216, 0.395, 0.768]}>
        <sphereGeometry args={[0.014, 12, 12]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Subtle warm smile curve */}
      <mesh position={[0, 0.22, 0.75]} rotation={[0.08, 0, Math.PI]}>
        <torusGeometry args={[0.075, 0.014, 10, 24, Math.PI * 0.78]} />
        <meshStandardMaterial color="#181818" roughness={0.3} />
      </mesh>

      {/* Minimalist matte-black collar & threaded screw base */}
      <mesh position={[0, -0.56, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.33, 0.14, 36]} />
        <meshStandardMaterial color="#1f1f22" roughness={0.35} metalness={0.6} />
      </mesh>
      <mesh position={[0, -0.69, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.3, 0.11, 36]} />
        <meshStandardMaterial color="#141416" roughness={0.4} metalness={0.55} />
      </mesh>
      <mesh position={[0, -0.8, 0]} castShadow>
        <cylinderGeometry args={[0.29, 0.26, 0.11, 36]} />
        <meshStandardMaterial color="#1c1c1f" roughness={0.38} metalness={0.62} />
      </mesh>
      {/* Subtle metallic thread rings */}
      <mesh position={[0, -0.635, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.325, 0.018, 12, 36]} />
        <meshStandardMaterial color="#52525b" roughness={0.28} metalness={0.85} />
      </mesh>
      <mesh position={[0, -0.745, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.298, 0.018, 12, 36]} />
        <meshStandardMaterial color="#52525b" roughness={0.28} metalness={0.85} />
      </mesh>
      {/* Bottom contact pin */}
      <mesh position={[0, -0.9, 0]}>
        <sphereGeometry args={[0.14, 24, 16, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.3} metalness={0.7} />
      </mesh>

      {/* Warm bulb point light illuminating nearby studio reflections */}
      <pointLight
        ref={bulbLightRef}
        position={[0, 0.45, 0.55]}
        color="#ffe296"
        intensity={1.5}
        distance={5.5}
        decay={2}
      />
    </group>
  );
}

export default function JobbyCanvas(props: JobbyCanvasProps) {
  const [hasGlb, setHasGlb] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    fetch(JOBBY_MODEL_URL, { method: "HEAD" })
      .then((res) => {
        if (!cancelled && res.ok) {
          setHasGlb(true);
        }
      })
      .catch(() => {
        // Asset not present yet — stay on procedural 3D Jobby fallback.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const fallback = <ProceduralJobbyModel {...props} />;

  return (
    <Canvas
      dpr={props.isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0.15, 4.35], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
      aria-label="Jobby, the InterviewSurge 3D bulb mascot"
    >
      {/* Clean editorial studio lighting — zero external HDR network fetches */}
      <ambientLight intensity={0.85} />
      <directionalLight position={[3.5, 5, 4]} intensity={1.35} color="#ffffff" />
      <directionalLight position={[-4, 2.5, -2]} intensity={0.55} color="#f5f0e6" />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2}
          position={[0, 5, 2]}
          scale={[6, 3, 1]}
          rotation={[Math.PI / 2.6, 0, 0]}
          color="#ffffff"
        />
        <Lightformer
          form="circle"
          intensity={1.4}
          position={[-4, 2, 3]}
          scale={3}
          color="#fff7e6"
        />
        <Lightformer
          form="ring"
          intensity={0.9}
          position={[4, 1, -2]}
          scale={4}
          color="#f4f4f5"
        />
      </Environment>

      {hasGlb ? (
        <ModelErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <GltfJobbyModel {...props} />
          </Suspense>
        </ModelErrorBoundary>
      ) : (
        fallback
      )}

      {/* Soft grounded studio shadow directly beneath Jobby */}
      <ContactShadows
        position={[0, -1.24, 0]}
        opacity={0.28}
        scale={4.2}
        blur={2.4}
        far={2.6}
        resolution={256}
        frames={props.isMobile || props.reduceMotion ? 1 : Infinity}
        color="#111111"
      />
    </Canvas>
  );
}
