"use client";

import { useEffect, useRef } from "react";
import { computeDotForce, DOT_FIELD_CONFIG } from "@/lib/motion-math";
import { useLandingMotion } from "@/components/motion/LandingMotionProvider";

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
 * Interactive proximity dot field (24px spacing, 120px influence radius, max 8px repulsion).
 *
 * V4 lifecycle fixes:
 * - Parks rAF automatically whenever stationary/settled (even while pointer stays inside the host)
 *   and wakes instantaneously on the next pointer move.
 * - Handles `pointerleave`, `pointercancel`, offscreen reentry, visibility restore, resize,
 *   dynamic `prefers-reduced-motion`, and global `motionPaused` without freezing displaced dots.
 * - Supports hybrid touch/mouse devices cleanly via `event.pointerType !== "touch"`.
 */
export function DotField({ className = "" }: DotFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reduceMotion, motionPaused } = useLandingMotion();
  const staticModeRef = useRef<boolean>(reduceMotion || motionPaused);
  staticModeRef.current = reduceMotion || motionPaused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const sizeHost = canvas?.parentElement;
    const pointerHost = (canvas?.closest("[data-dot-host]") as HTMLElement | null) ?? sizeHost;
    const context = canvas?.getContext("2d");
    if (!canvas || !sizeHost || !pointerHost || !context) return;

    const coarseOnlyMq = window.matchMedia("(hover: none) and (pointer: coarse)");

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
    let hasDisplacement = false;

    const { spacing, baseRadius, baseOpacity, pointerLerp, dotLerp, settleEpsilon } =
      DOT_FIELD_CONFIG;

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

    function resetDotsToRest() {
      for (const dot of dots) {
        dot.offsetX = 0;
        dot.offsetY = 0;
        dot.scale = 1;
        dot.opacity = baseOpacity;
      }
      hasDisplacement = false;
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

      if (isStaticOnly()) {
        resetDotsToRest();
        drawStatic();
        running = false;
        return;
      }

      if (!onScreen || !tabVisible) {
        running = false;
        return;
      }

      context.clearRect(0, 0, width, height);

      let pointerMoving = false;
      if (pointer.active) {
        const pdx = pointer.targetX - pointer.x;
        const pdy = pointer.targetY - pointer.y;
        pointer.x += pdx * pointerLerp;
        pointer.y += pdy * pointerLerp;
        if (Math.abs(pdx) > 0.2 || Math.abs(pdy) > 0.2) {
          pointerMoving = true;
        }
      }

      let maxDelta = 0;
      let maxDisplacement = 0;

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

        const dxStep = (targetX - dot.offsetX) * dotLerp;
        const dyStep = (targetY - dot.offsetY) * dotLerp;
        const dsStep = (targetScale - dot.scale) * dotLerp;
        const doStep = (targetOpacity - dot.opacity) * dotLerp;

        dot.offsetX += dxStep;
        dot.offsetY += dyStep;
        dot.scale += dsStep;
        dot.opacity += doStep;

        const deltaMag =
          Math.abs(dxStep) + Math.abs(dyStep) + Math.abs(dsStep) * 10 + Math.abs(doStep) * 10;
        if (deltaMag > maxDelta) maxDelta = deltaMag;

        const dispMag = Math.abs(dot.offsetX) + Math.abs(dot.offsetY);
        if (dispMag > maxDisplacement) maxDisplacement = dispMag;

        const radius = baseRadius * dot.scale;
        context.beginPath();
        context.arc(dot.homeX + dot.offsetX, dot.homeY + dot.offsetY, radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(20, 21, 20, ${dot.opacity.toFixed(3)})`;
        context.fill();
      }

      clearFallbackBg();
      hasDisplacement = maxDisplacement > settleEpsilon;

      // Park rAF as soon as pointer is stationary and dots converged to their target state
      if (pointerMoving || maxDelta > settleEpsilon) {
        frameId = requestAnimationFrame(step);
      } else {
        if (!pointer.active) {
          resetDotsToRest();
          drawStatic();
        }
        running = false;
      }
    }

    function startLoop() {
      if (disposed || isStaticOnly() || !onScreen || !tabVisible) return;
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
      hasDisplacement = false;

      stopLoop();
      if (!isStaticOnly() && pointer.active && onScreen && tabVisible) {
        startLoop();
      } else {
        drawStatic();
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === "touch" || isStaticOnly() || !canvas || !pointerHost) return;
      const hostRect = pointerHost.getBoundingClientRect();
      const insideHost =
        event.clientX >= hostRect.left &&
        event.clientX <= hostRect.right &&
        event.clientY >= hostRect.top &&
        event.clientY <= hostRect.bottom;

      if (!insideHost) {
        if (pointer.active) {
          onPointerLeave();
        }
        return;
      }

      const bounds = canvas.getBoundingClientRect();
      const localX = event.clientX - bounds.left;
      const localY = event.clientY - bounds.top;

      if (!pointer.active) {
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
      if (hasDisplacement && !isStaticOnly()) {
        startLoop();
      }
    }

    function onVisibilityChange() {
      tabVisible = !document.hidden;
      if (!tabVisible) {
        pointer.active = false;
        stopLoop();
      } else if (hasDisplacement && !isStaticOnly() && onScreen) {
        // Finish easing displaced dots cleanly back to rest on tab restore
        startLoop();
      } else {
        drawStatic();
      }
    }

    rebuildLattice();

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => rebuildLattice()) : null;
    resizeObserver?.observe(sizeHost);
    window.addEventListener("resize", rebuildLattice, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("pointercancel", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    let intersectionObserver: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      intersectionObserver = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (!onScreen) {
          pointer.active = false;
          stopLoop();
        } else if (hasDisplacement && !isStaticOnly() && tabVisible) {
          startLoop();
        } else {
          drawStatic();
        }
      });
      intersectionObserver.observe(pointerHost);
    }

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("resize", rebuildLattice);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointercancel", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [reduceMotion, motionPaused]);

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
