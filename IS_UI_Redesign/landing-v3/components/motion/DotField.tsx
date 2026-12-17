"use client";

import { useEffect, useRef } from "react";
import {
  computeAmbientLatticeWave,
  computeDotForce,
  computePageTurnBreeze,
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
 * V6 Full-Viewport Living Elastic Gravity-Well Lattice:
 * - Active by default on load (only pauses when the user clicks "Pause motion").
 * - Layer 1 (Ambient): a calm, continuous diagonal gravitational wave gently ripples
 *   through the ~1 cm (32px) lattice so the background always feels unmistakably alive.
 * - Layer 2 (Interactive Gravity Ball): hovering or dragging pulls surrounding lattice
 *   dots sharply inward, lifts/swells them (1.45px -> 4.4px+), darkens them, and draws
 *   bending elastic lattice hairlines across the well; drag release spawns an outward ripple.
 */
export function DotField({ className = "" }: DotFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { motionPaused, pageTurnSignalRef } = useLandingMotion();
  const pausedRef = useRef<boolean>(motionPaused);
  pausedRef.current = motionPaused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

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
    let lastFrameMs = 0;
    let ambientTimeSec = 0;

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
    } = DOT_FIELD_CONFIG;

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
      lastFrameMs = 0;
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
    }

    function drawStatic() {
      if (disposed || !context) return;
      context.clearRect(0, 0, width, height);
      context.fillStyle = `rgba(148, 152, 160, ${baseOpacity})`;
      for (const n of nodes) {
        context.beginPath();
        context.arc(n.homeX, n.homeY, baseRadius, 0, Math.PI * 2);
        context.fill();
      }
      clearFallbackBg();
    }

    function step(now: number) {
      if (disposed || !context) {
        running = false;
        return;
      }
      frameId = 0;

      if (pausedRef.current) {
        resetNodesToRest();
        drawStatic();
        running = false;
        lastFrameMs = 0;
        return;
      }

      if (!tabVisible) {
        running = false;
        lastFrameMs = 0;
        return;
      }

      const elapsedMs = lastFrameMs > 0 ? Math.min(200, Math.max(4, now - lastFrameMs)) : 16.67;
      lastFrameMs = now;
      ambientTimeSec += elapsedMs / 1000;

      // Frame-rate-independent bounded substeps (silky critically-damped feel on 10fps–144Hz)
      const dt60 = elapsedMs / 16.67;
      const substeps = Math.max(1, Math.ceil(dt60));
      const h = dt60 / substeps;
      const pointerEase = 1 - Math.pow(0.86, h);
      const isReturning = !pointer.active && ripples.length === 0;
      const damp = Math.pow(isReturning ? 0.78 : springDamping, h);
      const propEase = 1 - Math.pow(isReturning ? 0.82 : 0.86, h);
      const rippleDecay = Math.pow(0.92, h);

      context.clearRect(0, 0, width, height);

      const activeRadius = pointer.dragging ? dragInfluenceRadius : influenceRadius;
      const activePull = pointer.dragging ? dragMaxPull : maxPull;

      for (let s = 0; s < substeps; s++) {
        if (pointer.active) {
          pointer.x += (pointer.targetX - pointer.x) * pointerEase;
          pointer.y += (pointer.targetY - pointer.y) * pointerEase;
        }

        for (let i = ripples.length - 1; i >= 0; i--) {
          ripples[i].radius += 8.0 * h;
          ripples[i].strength *= rippleDecay;
          if (ripples[i].strength < 0.02 || ripples[i].radius > 340) {
            ripples.splice(i, 1);
          }
        }

        const turnSig = pageTurnSignalRef?.current;
        const turnAgeSec =
          turnSig && turnSig.triggeredAtMs > 0 ? (now - turnSig.triggeredAtMs) / 1000 : -1;

        // Update spring-damper physics + living ambient wave + gentle page-turn breeze
        for (const n of nodes) {
          const amb = computeAmbientLatticeWave(n.homeX, n.homeY, ambientTimeSec);
          let targetX = amb.ox;
          let targetY = amb.oy;
          let targetScale = 1 + amb.scaleBoost;
          let targetOpacity: number = baseOpacity + amb.opacityBoost;
          let targetEnergy = amb.energy;

          if (turnSig && turnAgeSec >= 0 && turnAgeSec <= 0.85) {
            const breeze = computePageTurnBreeze(n.homeX, width, turnSig.direction, turnAgeSec);
            targetX += breeze.ox;
            targetOpacity = Math.min(0.32, targetOpacity + breeze.opacityBoost);
            targetEnergy = Math.min(1, targetEnergy + breeze.energy);
          }

          if (pointer.active) {
            const res = computeDotForce(
              n.homeX - pointer.x,
              n.homeY - pointer.y,
              activeRadius,
              activePull,
            );
            if (res.force > 0) {
              targetX += res.targetX;
              targetY += res.targetY;
              targetScale = Math.max(targetScale, res.scale * (pointer.dragging ? 1.06 : 1));
              targetOpacity = Math.min(
                pointer.dragging ? 0.36 : 0.31,
                Math.max(targetOpacity, res.opacity + (pointer.dragging ? 0.04 : 0)),
              );
              targetEnergy = Math.min(1, Math.max(targetEnergy, res.force));
            }
          }

          for (const r of ripples) {
            const rip = computeRippleBoost(
              n.homeX - r.x,
              n.homeY - r.y,
              r.radius,
              r.strength,
            );
            if (rip.boost > 0) {
              targetX += rip.ox * 0.6;
              targetY += rip.oy * 0.6;
              targetScale += rip.boost * 0.45;
              targetOpacity = Math.min(0.46, targetOpacity + rip.boost * 0.14);
              targetEnergy = Math.min(1, targetEnergy + rip.boost * 0.55);
            }
          }

          const ax = (targetX - n.offsetX) * springStiffness * h;
          const ay = (targetY - n.offsetY) * springStiffness * h;
          n.vx = (n.vx + ax) * damp;
          n.vy = (n.vy + ay) * damp;
          n.offsetX += n.vx * h;
          n.offsetY += n.vy * h;

          n.scale += (targetScale - n.scale) * propEase;
          n.opacity += (targetOpacity - n.opacity) * propEase;
          n.energy += (targetEnergy - n.energy) * propEase;
        }
      }

      // Draw whisper-soft cool silver-grey bending lattice links inside active gravity well
      context.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        const rowStart = r * cols;
        for (let c = 0; c < cols; c++) {
          const a = nodes[rowStart + c];
          if (a.energy < 0.18) continue;

          const ax = a.homeX + a.offsetX;
          const ay = a.homeY + a.offsetY;

          if (c + 1 < cols) {
            const b = nodes[rowStart + c + 1];
            const linkEnergy = Math.max(a.energy, b.energy);
            if (linkEnergy > 0.2) {
              const alpha = Math.min(0.075, (linkEnergy - 0.16) * 0.095);
              context.beginPath();
              context.moveTo(ax, ay);
              context.lineTo(b.homeX + b.offsetX, b.homeY + b.offsetY);
              context.strokeStyle = `rgba(156, 160, 168, ${alpha.toFixed(3)})`;
              context.stroke();
            }
          }

          if (r + 1 < rows) {
            const d = nodes[rowStart + cols + c];
            const linkEnergy = Math.max(a.energy, d.energy);
            if (linkEnergy > 0.2) {
              const alpha = Math.min(0.075, (linkEnergy - 0.16) * 0.095);
              context.beginPath();
              context.moveTo(ax, ay);
              context.lineTo(d.homeX + d.offsetX, d.homeY + d.offsetY);
              context.strokeStyle = `rgba(156, 160, 168, ${alpha.toFixed(3)})`;
              context.stroke();
            }
          }
        }
      }

      // Draw calm, low-key silver-grey lattice dots (never distracting from foreground content)
      for (const n of nodes) {
        const radius = baseRadius * n.scale;
        context.beginPath();
        context.arc(n.homeX + n.offsetX, n.homeY + n.offsetY, radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(148, 152, 160, ${n.opacity.toFixed(3)})`;
        context.fill();
      }

      clearFallbackBg();

      // Continuous living ambient lattice loop while unpaused and tab visible
      frameId = requestAnimationFrame(step);
    }

    function startLoop() {
      if (disposed || pausedRef.current || !tabVisible) return;
      if (running || frameId) return;
      running = true;
      lastFrameMs = 0;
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

      stopLoop();
      if (!pausedRef.current && tabVisible) {
        startLoop();
      } else {
        drawStatic();
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === "touch" || pausedRef.current) return;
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
      if (event.pointerType === "touch" || pausedRef.current) return;
      const target = event.target as HTMLElement | null;
      if (target && target.closest("input, select, textarea")) return;
      pointer.dragging = true;
      pointer.targetX = event.clientX;
      pointer.targetY = event.clientY;
      pointer.active = true;
      startLoop();
    }

    function onPointerUp(event: PointerEvent) {
      if (event.pointerType === "touch" || pausedRef.current) return;
      if (pointer.dragging) {
        pointer.dragging = false;
        ripples.push({
          x: event.clientX,
          y: event.clientY,
          radius: 14,
          strength: 0.55,
        });
        if (ripples.length > 3) ripples.shift();
        startLoop();
      }
    }

    function onPointerLeave() {
      pointer.active = false;
      pointer.dragging = false;
    }

    function onVisibilityChange() {
      tabVisible = !document.hidden;
      if (!tabVisible) {
        pointer.active = false;
        pointer.dragging = false;
        stopLoop();
      } else if (!pausedRef.current) {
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
  }, [motionPaused, pageTurnSignalRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-gravity-lattice="true"
      className={`dot-field-mask pointer-events-none fixed inset-0 z-0 h-full w-full ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle, rgba(148, 152, 160, ${DOT_FIELD_CONFIG.baseOpacity}) ${DOT_FIELD_CONFIG.baseRadius}px, transparent ${DOT_FIELD_CONFIG.baseRadius + 0.08}px)`,
        backgroundSize: `${DOT_FIELD_CONFIG.spacing}px ${DOT_FIELD_CONFIG.spacing}px`,
      }}
    />
  );
}
