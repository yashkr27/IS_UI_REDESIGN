"use client";

import React, { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  useBookOrchestrator,
  type BookChapterId,
} from "@/components/book/BookOrchestratorProvider";

interface BookStageProps {
  spreads: Record<BookChapterId, ReactNode>;
}

const TURN_COOLDOWN_MS = 580;
const WHEEL_THRESHOLD = 36;
const TOUCH_THRESHOLD = 40;
const EDGE_GUARD_PX = 20;

function canScrollElementInDirection(el: HTMLElement | null, deltaY: number): boolean {
  let cur = el;
  while (cur && cur !== document.body) {
    if (cur.hasAttribute("data-book-scrollable")) {
      const style = window.getComputedStyle(cur);
      const scrollable =
        (style.overflowY === "auto" || style.overflowY === "scroll") &&
        cur.scrollHeight > cur.clientHeight + 3;
      if (scrollable) {
        if (deltaY > 0 && cur.scrollTop + cur.clientHeight < cur.scrollHeight - 3) {
          return true;
        }
        if (deltaY < 0 && cur.scrollTop > 3) {
          return true;
        }
      }
    }
    cur = cur.parentElement;
  }
  return false;
}

function isInteractiveInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}

/**
 * Physical Tear-Away Paper Sheet Variants:
 * - Forward (scroll down): Top sheet peels/tears cleanly away to the upper-left (`-106% x, -8% y, -6.5deg Z, 14deg Y`)
 *   while the sheet sitting directly underneath rises gently (`scale 0.965 -> 1`) into focus!
 * - Backward (scroll up): Previously torn sheet sweeps cleanly back in from the upper-left
 *   and lands flat back on top of the paper stack!
 */
const tearSheetVariants: Variants = {
  enter: (direction: number) =>
    direction >= 0
      ? {
          x: "0%",
          y: 12,
          scale: 0.965,
          rotateZ: 0,
          rotateY: 0,
          opacity: 0.65,
          zIndex: 1,
        }
      : {
          x: "-104%",
          y: -26,
          scale: 0.98,
          rotateZ: -6,
          rotateY: 14,
          opacity: 0.25,
          zIndex: 10,
        },
  center: {
    x: "0%",
    y: 0,
    scale: 1,
    rotateZ: 0,
    rotateY: 0,
    opacity: 1,
    zIndex: 5,
    transition: {
      duration: 0.52,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: (direction: number) =>
    direction >= 0
      ? {
          x: "-106%",
          y: -30,
          scale: 0.96,
          rotateZ: -6.5,
          rotateY: 16,
          opacity: 0.12,
          zIndex: 10,
          transition: {
            duration: 0.52,
            ease: [0.32, 0, 0.24, 1],
          },
        }
      : {
          x: "0%",
          y: 10,
          scale: 0.965,
          rotateZ: 0,
          rotateY: 0,
          opacity: 0.55,
          zIndex: 1,
          transition: {
            duration: 0.44,
            ease: [0.22, 1, 0.36, 1],
          },
        },
};

const staticSheetVariants: Variants = {
  enter: { x: "0%", y: 0, scale: 1, rotateZ: 0, rotateY: 0, opacity: 1, zIndex: 5 },
  center: {
    x: "0%",
    y: 0,
    scale: 1,
    rotateZ: 0,
    rotateY: 0,
    opacity: 1,
    zIndex: 5,
    transition: { duration: 0.01 },
  },
  exit: { x: "0%", y: 0, scale: 1, opacity: 0, zIndex: 1, transition: { duration: 0.01 } },
};

/**
 * Full-Viewport Tear-Away Paper Pad Stage:
 * - Attaches wheel, touch, and keyboard listeners directly to `window` so scrolling down
 *   or up NEVER gets swallowed by any overlay, header, or cursor placement.
 * - Visual paper-pad edges underneath show depth of remaining sheets in the deck.
 * - Gracefully scales to short laptop viewports (1280x650, 1366x660) and short phones (360x640)
 *   with zero clipped content!
 */
export function BookStage({ spreads }: BookStageProps) {
  const book = useBookOrchestrator();
  const lastTurnMsRef = useRef<number>(0);
  const wheelAccumRef = useRef<number>(0);
  const wheelResetTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{
    x: number;
    y: number;
    target: HTMLElement | null;
    edgeBlocked: boolean;
  } | null>(null);

  const stepChapter = book?.stepChapter;

  useEffect(() => {
    if (!stepChapter) return;

    const tryTurn = (delta: -1 | 1) => {
      const now = performance.now();
      if (now - lastTurnMsRef.current < TURN_COOLDOWN_MS) return;
      lastTurnMsRef.current = now;
      wheelAccumRef.current = 0;
      stepChapter(delta);
    };

    const onWheel = (event: WheelEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-book-modal='true']")) return;

      const primaryDelta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (Math.abs(primaryDelta) < 2) return;

      if (canScrollElementInDirection(target, event.deltaY)) {
        wheelAccumRef.current = 0;
        return;
      }

      event.preventDefault();

      const normalized = event.deltaMode === 1 ? primaryDelta * 28 : primaryDelta;
      wheelAccumRef.current += normalized;

      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelAccumRef.current = 0;
      }, 220);

      if (wheelAccumRef.current >= WHEEL_THRESHOLD) {
        tryTurn(1);
      } else if (wheelAccumRef.current <= -WHEEL_THRESHOLD) {
        tryTurn(-1);
      }
    };

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      const t = event.touches[0];
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-book-modal='true']")) return;
      const edgeBlocked = t.clientX < EDGE_GUARD_PX || t.clientX > window.innerWidth - EDGE_GUARD_PX;
      touchStartRef.current = { x: t.clientX, y: t.clientY, target, edgeBlocked };
    };

    const onTouchEnd = (event: TouchEvent) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start || event.changedTouches.length === 0) return;

      const end = event.changedTouches[0];
      const dx = end.clientX - start.x;
      const dy = end.clientY - start.y;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (Math.max(absX, absY) < TOUCH_THRESHOLD) return;

      // Swipe left -> tear sheet away (+1); swipe right -> return sheet (-1)
      if (absX > absY * 1.15) {
        if (start.edgeBlocked) return;
        if (start.target?.closest("[data-book-hscroll='true']")) return;
        tryTurn(dx < 0 ? 1 : -1);
        return;
      }

      // Natural scroll down (swipe up) -> tear sheet away (+1); scroll up -> return sheet (-1)
      const scrollDir: -1 | 1 = dy < 0 ? 1 : -1;
      if (canScrollElementInDirection(start.target, scrollDir * 40)) return;
      tryTurn(scrollDir);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isInteractiveInput(event.target)) return;
      if (document.querySelector("[data-book-modal='true']")) return;

      if (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        tryTurn(1);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        tryTurn(-1);
      } else if (event.key === " ") {
        event.preventDefault();
        tryTurn(event.shiftKey ? -1 : 1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
    };
  }, [stepChapter]);

  if (!book) return null;

  const { activeChapter, activeChapterIndex, chapters, direction, motionPaused } = book;
  const remainingSheets = chapters.length - 1 - activeChapterIndex;

  return (
    <main
      data-book-stage="true"
      className="relative flex flex-1 items-center justify-center overflow-hidden px-2.5 pb-7 pt-2 sm:px-5 sm:pb-8 sm:pt-3 lg:px-8"
      style={{ perspective: "1800px" }}
    >
      {/* Paper Pad Outer Frame */}
      <div className="relative h-full w-full max-w-[1160px]">
        {/* Subtle physical paper-stack edges visible underneath when more sheets remain */}
        {remainingSheets >= 2 ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 -bottom-2 top-2 rounded-2xl border border-surge-border/75 bg-white/55 shadow-soft"
          />
        ) : null}
        {remainingSheets >= 1 ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1.5 -bottom-1 top-1 rounded-2xl border border-surge-border/90 bg-white/75 shadow-soft"
          />
        ) : null}

        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={activeChapter.id}
            custom={direction}
            variants={motionPaused ? staticSheetVariants : tearSheetVariants}
            initial="enter"
            animate="center"
            exit="exit"
            data-book-spread={activeChapter.id}
            style={{ transformOrigin: "top left" }}
            className="absolute inset-0 flex h-full w-full flex-col overflow-hidden rounded-2xl border border-surge-borderStrong/80 bg-white shadow-xl"
          >
            {/* Subtle perforated notebook tear-edge along the top of every paper sheet */}
            <div
              aria-hidden="true"
              className="pointer-events-none h-2 w-full shrink-0 border-b border-dashed border-surge-border/80 bg-gradient-to-b from-black/[0.02] to-transparent"
            />

            {/* Elastic responsive sheet interior — fits standard laptop & mobile without clipping; falls back gracefully on extreme short windows */}
            <div
              data-book-scrollable="true"
              data-sheet-body={activeChapter.id}
              className="no-scrollbar relative flex min-h-0 flex-1 flex-col justify-center overflow-y-auto px-3.5 py-2.5 sm:px-6 sm:py-4 lg:px-8 lg:py-4"
            >
              {spreads[activeChapter.id]}
            </div>

            {/* Subtle paper-corner peel hint on bottom-right when more sheets remain */}
            {remainingSheets > 0 ? (
              <button
                type="button"
                onClick={() => book.stepChapter(1)}
                aria-label="Tear page to next sheet"
                className="group absolute bottom-0 right-0 z-10 flex h-8 w-8 items-end justify-end overflow-hidden rounded-tl-xl bg-gradient-to-tl from-surge-containerHigh via-surge-containerLow to-transparent transition-all hover:h-10 hover:w-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
              >
                <span
                  aria-hidden="true"
                  className="mb-1 mr-1 block h-2 w-2 rotate-45 border-b border-r border-surge-fg/55 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                />
              </button>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
