"use client";

import { useEffect, useRef } from "react";
import {
  computeDotForce,
  computeRippleBoost,
  DOT_FIELD_CONFIG,
} from "@/lib/motion-math";
import { useLandingMotion } from "@/components/motion/LandingMotionProvider";

interface LatticeNode {
  homeX: number;
  homeY: number;
  offsetX: number;
  offsetY: number;
  vx: number;
  vy: number;
  scale: number;
  opacity: number;
  energy: number;
}

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  strength: number;
}

interface DotFieldProps {
  className?: string;
}

/**
 * V5 Full-Viewport Elastic Gravity-Well Lattice:
 * - Renders a clean ~1cm (32px) monochrome dot lattice across the entire viewport.
 * - Hovering or dragging acts like a tangible gravity ball: nearby nodes visibly pull
 *   inward, swell upward (1.35px -> 4.0px+), darken crisply, and reveal delicate bending
 *   elastic lattice hairlines inside the gravity well.
 * - True spring-damper physics (`vx, vy`) creates a silky elastic wake while dragging,
 *   plus a subtle expanding ripple wave on drag release or open-canvas click.
 * - Smoothly settles back to exact resting values when the pointer leaves and parks rAF
 *   automatically when stationary/idle.
 */
export function DotField({ className = "" }: DotFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reduceMotion, motionPaused } = useLandingMotion();
  const staticModeRef = useRef<boolean>(reduceMotion || motionPaused);
  staticModeRef.current = reduceMotion || motionPaused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const coarseOnlyMq = window.matchMedia("(hover: none) and (pointer: coarse)");

    let nodes: LatticeNode[] = [];
    let cols = 0;
    let rows = 0;
    const ripples: RippleWave[] = [];

    const pointer = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      active: false,
      dragging: false,
    };

    let width = 0;
    let height = 0;
    let frameId = 0;
    let running = false;
    let disposed = false;
    let tabVisible = !document.hidden;
    let hasEnergy = false;

    const {
      spacing,
      baseRadius,
      baseOpacity,
      influenceRadius,
      dragInfluenceRadius,
      maxPull,
      dragMaxPull,
      springStiffness,
      springDamping,
      settleEpsilon,
    } = DOT_FIELD_CONFIG;

    function isStaticOnly(): boolean {
      return staticModeRef.current || coarseOnlyMq.matches;
    }

    function clearFallbackBg() {
      if (canvas && canvas.style.backgroundImage !== "none") {
        canvas.style.backgroundImage = "none";
      }
    }

    function cancelPendingFrame() {
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    }

    function stopLoop() {
      running = false;
      cancelPendingFrame();
    }

    function resetNodesToRest() {
      for (const n of nodes) {
        n.offsetX = 0;
        n.offsetY = 0;
        n.vx = 0;
        n.vy = 0;
        n.scale = 1;
        n.opacity = baseOpacity;
        n.energy = 0;
      }
      ripples.length = 0;
      hasEnergy = false;
    }

    function drawStatic() {
      if (disposed || !context) return;
      context.clearRect(0, 0, width, height);
      context.fillStyle = `rgba(20, 21, 20, ${baseOpacity})`;
      for (const n of nodes) {
        context.beginPath();
        context.arc(n.homeX, n.homeY, baseRadius, 0, Math.PI * 2);
        context.fill();
      }
      clearFallbackBg();
    }

    function step() {
      if (disposed || !context) {
        running = false;
        return;
      }
      frameId = 0;

      if (isStaticOnly()) {
        resetNodesToRest();
        drawStatic();
        running = false;
        return;
      }

      if (!tabVisible) {
        running = false;
        return;
      }

      context.clearRect(0, 0, width, height);

      let pointerMoving = false;
      if (pointer.active) {
        const pdx = pointer.targetX - pointer.x;
        const pdy = pointer.targetY - pointer.y;
        pointer.x += pdx * 0.24;
        pointer.y += pdy * 0.24;
        if (Math.abs(pdx) > 0.25 || Math.abs(pdy) > 0.25) {
          pointerMoving = true;
        }
      }

      // Advance expanding gravity ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].radius += 7.5;
        ripples[i].strength *= 0.93;
        if (ripples[i].strength < 0.02 || ripples[i].radius > 320) {
          ripples.splice(i, 1);
        }
      }

      const activeRadius = pointer.dragging ? dragInfluenceRadius : influenceRadius;
      const activePull = pointer.dragging ? dragMaxPull : maxPull;

      let maxMotion = 0;
      let maxEnergy = 0;

      // 1. Update spring-damper physics for every lattice node
      for (const n of nodes) {
        let targetX = 0;
        let targetY = 0;
        let targetScale = 1;
        let targetOpacity: number = baseOpacity;
        let targetEnergy = 0;

        if (pointer.active) {
          const res = computeDotForce(
            n.homeX - pointer.x,
            n.homeY - pointer.y,
            activeRadius,
            activePull,
          );
          targetX = res.targetX;
          targetY = res.targetY;
          targetScale = res.scale * (pointer.dragging ? 1.12 : 1);
          targetOpacity = Math.min(0.68, res.opacity + (pointer.dragging ? 0.1 : 0));
          targetEnergy = res.force;
        }

        for (const r of ripples) {
          const rip = computeRippleBoost(
            n.homeX - r.x,
            n.homeY - r.y,
            r.radius,
            r.strength,
          );
          if (rip.boost > 0) {
            targetX += rip.ox;
            targetY += rip.oy;
            targetScale += rip.boost * 0.9;
            targetOpacity = Math.min(0.65, targetOpacity + rip.boost * 0.25);
            targetEnergy = Math.min(1, targetEnergy + rip.boost * 0.8);
          }
        }

        // Elastic spring-damper integration
        const ax = (targetX - n.offsetX) * springStiffness;
        const ay = (targetY - n.offsetY) * springStiffness;
        n.vx = (n.vx + ax) * springDamping;
        n.vy = (n.vy + ay) * springDamping;
        n.offsetX += n.vx;
        n.offsetY += n.vy;

        const dScale = (targetScale - n.scale) * 0.2;
        const dOp = (targetOpacity - n.opacity) * 0.2;
        const dEn = (targetEnergy - n.energy) * 0.2;
        n.scale += dScale;
        n.opacity += dOp;
        n.energy += dEn;

        const motionMag =
          Math.abs(n.vx) +
          Math.abs(n.vy) +
          Math.abs(targetX - n.offsetX) +
          Math.abs(targetY - n.offsetY) +
          Math.abs(dScale) * 8;
        if (motionMag > maxMotion) maxMotion = motionMag;

        const nodeEnergy =
          Math.abs(n.offsetX) + Math.abs(n.offsetY) + Math.abs(n.scale - 1) * 5 + n.energy * 5;
        if (nodeEnergy > maxEnergy) maxEnergy = nodeEnergy;
      }

      // 2. Draw delicate bending elastic lattice links inside active gravity well
      context.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        const rowStart = r * cols;
        for (let c = 0; c < cols; c++) {
          const a = nodes[rowStart + c];
          if (a.energy < 0.04) continue;

          const ax = a.homeX + a.offsetX;
          const ay = a.homeY + a.offsetY;

          // Horizontal neighbor link
          if (c + 1 < cols) {
            const b = nodes[rowStart + c + 1];
            const linkEnergy = Math.max(a.energy, b.energy);
            if (linkEnergy > 0.06) {
              context.beginPath();
              context.moveTo(ax, ay);
              context.lineTo(b.homeX + b.offsetX, b.homeY + b.offsetY);
              context.strokeStyle = `rgba(10, 10, 10, ${(linkEnergy * 0.17).toFixed(3)})`;
              context.stroke();
            }
          }

          // Vertical neighbor link
          if (r + 1 < rows) {
            const d = nodes[rowStart + cols + c];
            const linkEnergy = Math.max(a.energy, d.energy);
            if (linkEnergy > 0.06) {
              context.beginPath();
              context.moveTo(ax, ay);
              context.lineTo(d.homeX + d.offsetX, d.homeY + d.offsetY);
              context.strokeStyle = `rgba(10, 10, 10, ${(linkEnergy * 0.17).toFixed(3)})`;
              context.stroke();
            }
          }
        }
      }

      // 3. Draw elevated lattice dots
      for (const n of nodes) {
        const radius = baseRadius * n.scale;
        context.beginPath();
        context.arc(n.homeX + n.offsetX, n.homeY + n.offsetY, radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(16, 17, 16, ${n.opacity.toFixed(3)})`;
        context.fill();
      }

      clearFallbackBg();
      hasEnergy = maxEnergy > settleEpsilon || ripples.length > 0;

      if (pointerMoving || ripples.length > 0 || maxMotion > settleEpsilon) {
        frameId = requestAnimationFrame(step);
      } else {
        if (!pointer.active) {
          resetNodesToRest();
          drawStatic();
        }
        running = false;
      }
    }

    function startLoop() {
      if (disposed || isStaticOnly() || !tabVisible) return;
      if (running || frameId) return;
      running = true;
      frameId = requestAnimationFrame(step);
    }

    function rebuildLattice() {
      if (!canvas || !context) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / spacing) + 1;
      rows = Math.ceil(height / spacing) + 1;
      nodes = [];

      for (let r = 0; r < rows; r++) {
        const y = r * spacing + spacing / 2;
        for (let c = 0; c < cols; c++) {
          const x = c * spacing + spacing / 2;
          nodes.push({
            homeX: x,
            homeY: y,
            offsetX: 0,
            offsetY: 0,
            vx: 0,
            vy: 0,
            scale: 1,
            opacity: baseOpacity,
            energy: 0,
          });
        }
      }
      hasEnergy = false;

      stopLoop();
      if (!isStaticOnly() && pointer.active && tabVisible) {
        startLoop();
      } else {
        drawStatic();
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === "touch" || isStaticOnly()) return;
      const localX = event.clientX;
      const localY = event.clientY;

      if (!pointer.active) {
        pointer.x = localX;
        pointer.y = localY;
      }
      pointer.targetX = localX;
      pointer.targetY = localY;
      pointer.active = true;
      startLoop();
    }

    function onPointerDown(event: PointerEvent) {
      if (event.pointerType === "touch" || isStaticOnly()) return;
      const target = event.target as HTMLElement | null;
      if (target && target.closest("input, select, textarea")) return;
      pointer.dragging = true;
      pointer.targetX = event.clientX;
      pointer.targetY = event.clientY;
      pointer.active = true;
      startLoop();
    }

    function onPointerUp(event: PointerEvent) {
      if (event.pointerType === "touch" || isStaticOnly()) return;
      if (pointer.dragging) {
        pointer.dragging = false;
        ripples.push({
          x: event.clientX,
          y: event.clientY,
          radius: 14,
          strength: 0.9,
        });
        if (ripples.length > 3) ripples.shift();
        startLoop();
      }
    }

    function onPointerLeave() {
      pointer.active = false;
      pointer.dragging = false;
      if (hasEnergy && !isStaticOnly()) {
        startLoop();
      }
    }

    function onVisibilityChange() {
      tabVisible = !document.hidden;
      if (!tabVisible) {
        pointer.active = false;
        pointer.dragging = false;
        stopLoop();
      } else if (hasEnergy && !isStaticOnly()) {
        startLoop();
      } else {
        drawStatic();
      }
    }

    rebuildLattice();

    window.addEventListener("resize", rebuildLattice, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      stopLoop();
      window.removeEventListener("resize", rebuildLattice);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [reduceMotion, motionPaused]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-gravity-lattice="true"
      className={`dot-field-mask pointer-events-none fixed inset-0 z-0 h-full w-full ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle, rgba(20, 21, 20, ${DOT_FIELD_CONFIG.baseOpacity}) ${DOT_FIELD_CONFIG.baseRadius}px, transparent ${DOT_FIELD_CONFIG.baseRadius + 0.08}px)`,
        backgroundSize: `${DOT_FIELD_CONFIG.spacing}px ${DOT_FIELD_CONFIG.spacing}px`,
      }}
    />
  );
}
