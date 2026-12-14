"use client";

import { useEffect, useRef } from "react";
import { computeDotForce, DOT_FIELD_CONFIG } from "@/lib/motion-math";

interface DotState {
  homeX: number;
  homeY: number;
  offsetX: number;
  offsetY: number;
  scale: number;
  opacity: number;
}

interface DotFieldProps {
  className?: string;
}

/**
 * Lightweight interactive canvas dot field.
 *
 * - Dots within 120px of the cursor gently push away (up to 8px), scale up to 1.2x,
 *   and subtly darken.
 * - On pointer leave, the loop keeps easing every displaced dot smoothly back to its
 *   resting position before stopping automatically (zero idle CPU).
 * - Touch devices and `prefers-reduced-motion: reduce` draw a crisp static lattice once.
 */
export function DotField({ className = "" }: DotFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const sizeHost = canvas?.parentElement;
    const pointerHost = (canvas?.closest("[data-dot-host]") as HTMLElement | null) ?? sizeHost;
    const context = canvas?.getContext("2d");
    if (!canvas || !sizeHost || !pointerHost || !context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const staticOnly = reduceMotion || touchDevice;

    const dots: DotState[] = [];
    const pointer = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      active: false,
    };

    let width = 0;
    let height = 0;
    let frameId = 0;
    let running = false;
    let disposed = false;
    let onScreen = true;
    let tabVisible = !document.hidden;

    const { spacing, baseRadius, baseOpacity, pointerLerp, dotLerp, settleEpsilon } =
      DOT_FIELD_CONFIG;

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

    function drawStatic() {
      if (disposed || !context) return;
      context.clearRect(0, 0, width, height);
      context.fillStyle = `rgba(20, 21, 20, ${baseOpacity})`;
      for (const dot of dots) {
        context.beginPath();
        context.arc(dot.homeX, dot.homeY, baseRadius, 0, Math.PI * 2);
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

      if (staticOnly || !onScreen || !tabVisible) {
        running = false;
        return;
      }

      context.clearRect(0, 0, width, height);

      if (pointer.active) {
        pointer.x += (pointer.targetX - pointer.x) * pointerLerp;
        pointer.y += (pointer.targetY - pointer.y) * pointerLerp;
      }

      let maxResidual = 0;

      for (const dot of dots) {
        let targetX = 0;
        let targetY = 0;
        let targetScale = 1;
        let targetOpacity: number = baseOpacity;

        if (pointer.active) {
          const result = computeDotForce(dot.homeX - pointer.x, dot.homeY - pointer.y);
          targetX = result.targetX;
          targetY = result.targetY;
          targetScale = result.scale;
          targetOpacity = result.opacity;
        }

        dot.offsetX += (targetX - dot.offsetX) * dotLerp;
        dot.offsetY += (targetY - dot.offsetY) * dotLerp;
        dot.scale += (targetScale - dot.scale) * dotLerp;
        dot.opacity += (targetOpacity - dot.opacity) * dotLerp;

        const residual =
          Math.abs(dot.offsetX) +
          Math.abs(dot.offsetY) +
          Math.abs(dot.scale - 1) * 10 +
          Math.abs(dot.opacity - baseOpacity) * 10;
        if (residual > maxResidual) maxResidual = residual;

        const radius = baseRadius * dot.scale;
        context.beginPath();
        context.arc(dot.homeX + dot.offsetX, dot.homeY + dot.offsetY, radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(20, 21, 20, ${dot.opacity.toFixed(3)})`;
        context.fill();
      }

      clearFallbackBg();

      if (pointer.active || maxResidual > settleEpsilon) {
        frameId = requestAnimationFrame(step);
      } else {
        // Snap tiny sub-pixel remainder cleanly and park the rAF loop.
        for (const dot of dots) {
          dot.offsetX = 0;
          dot.offsetY = 0;
          dot.scale = 1;
          dot.opacity = baseOpacity;
        }
        drawStatic();
        running = false;
      }
    }

    function startLoop() {
      if (disposed || staticOnly || !onScreen || !tabVisible) return;
      if (running || frameId) return;
      running = true;
      frameId = requestAnimationFrame(step);
    }

    function rebuildLattice() {
      if (!canvas || !sizeHost || !context) return;
      const bounds = sizeHost.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots.length = 0;
      for (let y = spacing / 2; y < height + spacing; y += spacing) {
        for (let x = spacing / 2; x < width + spacing; x += spacing) {
          dots.push({
            homeX: x,
            homeY: y,
            offsetX: 0,
            offsetY: 0,
            scale: 1,
            opacity: baseOpacity,
          });
        }
      }

      stopLoop();
      if (!staticOnly && pointer.active && onScreen && tabVisible) {
        startLoop();
      } else {
        drawStatic();
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (!canvas) return;
      const bounds = canvas.getBoundingClientRect();
      const localX = event.clientX - bounds.left;
      const localY = event.clientY - bounds.top;

      if (!pointer.active) {
        // Seed pointer at entry point so dots don't drag in from (-1000, -1000).
        pointer.x = localX;
        pointer.y = localY;
      }
      pointer.targetX = localX;
      pointer.targetY = localY;
      pointer.active = true;
      startLoop();
    }

    function onPointerLeave() {
      pointer.active = false;
      // Keep running so dots ease smoothly back to their home lattice, then auto-park.
      startLoop();
    }

    function onVisibilityChange() {
      tabVisible = !document.hidden;
      if (!tabVisible) {
        stopLoop();
      } else if (pointer.active) {
        startLoop();
      }
    }

    rebuildLattice();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => rebuildLattice())
        : null;
    resizeObserver?.observe(sizeHost);
    window.addEventListener("resize", rebuildLattice, { passive: true });

    let intersectionObserver: IntersectionObserver | null = null;
    if (!staticOnly) {
      pointerHost.addEventListener("pointermove", onPointerMove, { passive: true });
      pointerHost.addEventListener("pointerleave", onPointerLeave, { passive: true });
      document.addEventListener("visibilitychange", onVisibilityChange);

      if ("IntersectionObserver" in window) {
        intersectionObserver = new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting;
          if (!onScreen) stopLoop();
          else if (pointer.active && tabVisible) startLoop();
        });
        intersectionObserver.observe(pointerHost);
      }
    }

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("resize", rebuildLattice);
      if (!staticOnly) {
        pointerHost.removeEventListener("pointermove", onPointerMove);
        pointerHost.removeEventListener("pointerleave", onPointerLeave);
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`dot-field-mask pointer-events-none absolute inset-0 z-0 h-full w-full ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle, rgba(20, 21, 20, ${DOT_FIELD_CONFIG.baseOpacity}) ${DOT_FIELD_CONFIG.baseRadius}px, transparent ${DOT_FIELD_CONFIG.baseRadius + 0.05}px)`,
        backgroundSize: `${DOT_FIELD_CONFIG.spacing}px ${DOT_FIELD_CONFIG.spacing}px`,
      }}
    />
  );
}
