"use client";

import React, { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useMotionValue, type Variants } from "framer-motion";
import {
  classifyWheelGesture,
  computeRubberBandOffset,
  createWheelGestureState,
} from "@/lib/motion-math";
import {
  useBookOrchestrator,
  type BookChapterId,
} from "@/components/book/BookOrchestratorProvider";

interface BookStageProps {
  spreads: Record<BookChapterId, ReactNode>;
}

const TOUCH_TURN_THRESHOLD = 44;
const TOUCH_FLICK_VELOCITY = 0.32;
const EDGE_GUARD_PX = 18;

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
 * V13 Silky Symmetrical Opaque Tear-Away Paper Variants (`mode="sync"`):
 * - BOTH entering and exiting sheets stay 100% solid opaque (`opacity: 1`) throughout
 *   the entire transition — eliminating translucent flicker, background bleed-through,
 *   and layout pop flashes on upward and downward scrolling.
 * - Forward (scroll down): Top sheet peels cleanly up-and-left (`-106% x, -18px y, -4.8deg Z`)
 *   while the opaque sheet sitting underneath lifts gently (`scale 0.975 -> 1`).
 * - Backward (scroll up): Previously torn opaque sheet sweeps smoothly back down from
 *   upper-left (`-106% -> 0%`) over the stationary opaque sheet below.
 */
const tearSheetVariants: Variants = {
  enter: (direction: number) =>
    direction >= 0
      ? {
          x: "0%",
          y: 8,
          scale: 0.975,
          rotateZ: 0,
          opacity: 1,
          zIndex: 1,
        }
      : {
          x: "-106%",
          y: -18,
          scale: 0.99,
          rotateZ: -4.5,
          opacity: 1,
          zIndex: 10,
        },
  center: {
    x: "0%",
    y: 0,
    scale: 1,
    rotateZ: 0,
    opacity: 1,
    zIndex: 5,
    transition: {
      duration: 0.44,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: (direction: number) =>
    direction >= 0
      ? {
          x: "-106%",
          y: -18,
          scale: 0.985,
          rotateZ: -4.8,
          opacity: 1,
          zIndex: 10,
          transition: {
            duration: 0.42,
            ease: [0.32, 0, 0.22, 1],
          },
        }
      : {
          x: "0%",
          y: 8,
          scale: 0.975,
          rotateZ: 0,
          opacity: 1,
          zIndex: 1,
          transition: {
            duration: 0.42,
            ease: [0.22, 1, 0.36, 1],
          },
        },
};

const staticSheetVariants: Variants = {
  enter: { x: "0%", y: 0, scale: 1, rotateZ: 0, opacity: 1, zIndex: 5 },
  center: {
    x: "0%",
    y: 0,
    scale: 1,
    rotateZ: 0,
    opacity: 1,
    zIndex: 5,
    transition: { duration: 0.01 },
  },
  exit: { x: "0%", y: 0, scale: 1, rotateZ: 0, opacity: 0, zIndex: 1, transition: { duration: 0.01 } },
};

/**
 * Full-Viewport V13 Tear-Away Paper Pad Stage:
 * - Prevents accidental mobile pull-to-refresh reloads via non-passive `touchmove` handling
 *   and CSS `overscroll-behavior: none`.
 * - Gives immediate 1:1 live tactile drag feedback while dragging a sheet, plus smooth
 *   rubber-band resistance at Sheet 1 & Sheet 6.
 * - Uses an inertia-aware wheel gesture classifier so trackpad flicks turn exactly 1 sheet
 *   and directional reversals respond instantaneously.
 */
export function BookStage({ spreads }: BookStageProps) {
  const book = useBookOrchestrator();
  const wheelStateRef = useRef(createWheelGestureState());
  const lastTouchTurnMsRef = useRef<number>(0);

  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const dragRotate = useMotionValue(0);

  const chapterInfoRef = useRef<{ index: number; total: number; paused: boolean }>({
    index: 0,
    total: 6,
    paused: false,
  });
  if (book) {
    chapterInfoRef.current = {
      index: book.activeChapterIndex,
      total: book.chapters.length,
      paused: book.motionPaused,
    };
  }

  const touchStateRef = useRef<{
    x: number;
    y: number;
    startMs: number;
    target: HTMLElement | null;
    edgeBlocked: boolean;
    axis: "none" | "x" | "y";
    dragging: boolean;
  } | null>(null);

  const stepChapter = book?.stepChapter;

  useEffect(() => {
    if (!stepChapter) return;

    const resetDragSmoothly = (immediate: boolean) => {
      if (immediate) {
        dragX.set(0);
        dragY.set(0);
        dragRotate.set(0);
        return;
      }
      animate(dragX, 0, { type: "spring", stiffness: 440, damping: 34 });
      animate(dragY, 0, { type: "spring", stiffness: 440, damping: 34 });
      animate(dragRotate, 0, { type: "spring", stiffness: 440, damping: 34 });
    };

    const onWheel = (event: WheelEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-book-modal='true']")) return;

      const primaryDelta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (Math.abs(primaryDelta) < 1.5) return;

      if (canScrollElementInDirection(target, event.deltaY)) {
        wheelStateRef.current = createWheelGestureState();
        return;
      }

      event.preventDefault();

      const normalized = event.deltaMode === 1 ? primaryDelta * 28 : primaryDelta;
      const res = classifyWheelGesture(wheelStateRef.current, normalized, performance.now());
      wheelStateRef.current = res.nextState;

      if (res.turn !== 0) {
        stepChapter(res.turn);
      }
    };

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      const t = event.touches[0];
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-book-modal='true']")) return;
      if (isInteractiveInput(target)) return;

      const edgeBlocked = t.clientX < EDGE_GUARD_PX || t.clientX > window.innerWidth - EDGE_GUARD_PX;
      touchStateRef.current = {
        x: t.clientX,
        y: t.clientY,
        startMs: performance.now(),
        target,
        edgeBlocked,
        axis: "none",
        dragging: false,
      };
    };

    const onTouchMove = (event: TouchEvent) => {
      const st = touchStateRef.current;
      if (!st || event.touches.length !== 1) return;

      const t = event.touches[0];
      const dx = t.clientX - st.x;
      const dy = t.clientY - st.y;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (st.axis === "none") {
        if (Math.max(absX, absY) < 8) return;
        st.axis = absX > absY * 1.15 ? "x" : "y";
      }

      if (st.axis === "x") {
        if (st.edgeBlocked || st.target?.closest("[data-book-hscroll='true']")) return;
        event.preventDefault();
        st.dragging = true;
        if (chapterInfoRef.current.paused) return;

        const { index, total } = chapterInfoRef.current;
        const goingForward = dx < 0;
        const atBoundary = (goingForward && index >= total - 1) || (!goingForward && index <= 0);
        if (atBoundary) {
          dragX.set(computeRubberBandOffset(dx, 16));
          dragY.set(0);
          dragRotate.set(computeRubberBandOffset(dx, 1.2) * 0.5);
        } else if (goingForward) {
          const pull = Math.max(-90, dx * 0.36);
          dragX.set(pull);
          dragY.set(pull * 0.1);
          dragRotate.set(pull * 0.032);
        } else {
          dragX.set(computeRubberBandOffset(dx, 22));
          dragY.set(0);
          dragRotate.set(0);
        }
        return;
      }

      // Vertical drag: scrollDir = 1 when swiping up (next sheet), -1 when swiping down (prev sheet)
      const scrollDir: -1 | 1 = dy < 0 ? 1 : -1;
      if (canScrollElementInDirection(st.target, scrollDir * 16)) {
        return;
      }

      // CRITICAL: Prevent native mobile browser pull-to-refresh reload when swiping down!
      event.preventDefault();
      st.dragging = true;
      if (chapterInfoRef.current.paused) return;

      const { index, total } = chapterInfoRef.current;
      const atBoundary = (scrollDir === 1 && index >= total - 1) || (scrollDir === -1 && index <= 0);

      if (atBoundary) {
        dragX.set(0);
        dragY.set(computeRubberBandOffset(dy, 16));
        dragRotate.set(0);
      } else if (scrollDir === 1) {
        // Swiping up -> top sheet lifts & begins peeling toward upper-left in real time
        const lift = Math.max(-72, dy * 0.34);
        dragX.set(lift * 0.72);
        dragY.set(lift * 0.24);
        dragRotate.set(lift * 0.038);
      } else {
        // Swiping down -> gentle tactile downward yield before laying previous sheet back on top
        dragX.set(0);
        dragY.set(computeRubberBandOffset(dy, 18));
        dragRotate.set(0);
      }
    };

    const onTouchEnd = (event: TouchEvent) => {
      const st = touchStateRef.current;
      touchStateRef.current = null;
      if (!st || event.changedTouches.length === 0) {
        resetDragSmoothly(false);
        return;
      }

      const end = event.changedTouches[0];
      const dx = end.clientX - st.x;
      const dy = end.clientY - st.y;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      const elapsedMs = Math.max(16, performance.now() - st.startMs);

      const primaryDist = st.axis === "x" ? absX : absY;
      const velocity = primaryDist / elapsedMs;
      const enoughGesture =
        primaryDist >= TOUCH_TURN_THRESHOLD ||
        (primaryDist >= 22 && velocity >= TOUCH_FLICK_VELOCITY);

      if (!enoughGesture) {
        resetDragSmoothly(false);
        return;
      }

      const now = performance.now();
      if (now - lastTouchTurnMsRef.current < 340) {
        resetDragSmoothly(false);
        return;
      }

      let turn: -1 | 0 | 1 = 0;
      if (st.axis === "x" || (st.axis === "none" && absX > absY * 1.15)) {
        if (!st.edgeBlocked && !st.target?.closest("[data-book-hscroll='true']")) {
          turn = dx < 0 ? 1 : -1;
        }
      } else {
        const scrollDir: -1 | 1 = dy < 0 ? 1 : -1;
        if (!canScrollElementInDirection(st.target, scrollDir * 40)) {
          turn = scrollDir;
        }
      }

      const { index, total } = chapterInfoRef.current;
      const canAdvance =
        (turn === 1 && index < total - 1) || (turn === -1 && index > 0);

      if (turn !== 0 && canAdvance) {
        lastTouchTurnMsRef.current = now;
        resetDragSmoothly(true);
        stepChapter(turn);
      } else {
        resetDragSmoothly(false);
      }
    };

    const onTouchCancel = () => {
      touchStateRef.current = null;
      resetDragSmoothly(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isInteractiveInput(event.target)) return;
      if (document.querySelector("[data-book-modal='true']")) return;

      if (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        stepChapter(1);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        stepChapter(-1);
      } else if (event.key === " ") {
        event.preventDefault();
        stepChapter(event.shiftKey ? -1 : 1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchCancel, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchCancel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [stepChapter, dragX, dragY, dragRotate]);

  if (!book) return null;

  const { activeChapter, activeChapterIndex, chapters, direction, motionPaused } = book;
  const remainingSheets = chapters.length - 1 - activeChapterIndex;

  return (
    <main
      data-book-stage="true"
      className="relative flex flex-1 items-center justify-center overflow-hidden overscroll-none px-2 pb-12 pt-1.5 sm:px-5 sm:pb-12 sm:pt-3 lg:px-8"
    >
      {/* Static Untransformed Paper Pad Outer Frame (also serves as Jobby's transform-independent coordinate origin) */}
      <div
        data-book-pad-frame="true"
        className="relative h-full w-full max-w-[1160px]"
      >
        {/* Physical paper-stack edges visible underneath when more sheets remain */}
        {remainingSheets >= 2 ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 -bottom-2 top-2 rounded-2xl border border-surge-border/80 bg-white shadow-soft"
          />
        ) : null}
        {remainingSheets >= 1 ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1.5 -bottom-1 top-1 rounded-2xl border border-surge-borderStrong/65 bg-white shadow-soft"
          />
        ) : null}

        {/* Live 1:1 Tactile Drag Wrapper */}
        <motion.div
          style={{ x: dragX, y: dragY, rotate: dragRotate, transformOrigin: "top left" }}
          className="relative h-full w-full will-change-transform"
        >
          <AnimatePresence initial={false} custom={direction} mode="sync">
            <motion.div
              key={activeChapter.id}
              custom={direction}
              variants={motionPaused ? staticSheetVariants : tearSheetVariants}
              initial="enter"
              animate="center"
              exit="exit"
              data-book-spread={activeChapter.id}
              style={{ transformOrigin: "top left" }}
              className="absolute inset-0 flex h-full w-full flex-col overflow-hidden rounded-2xl border border-surge-borderStrong/80 bg-white shadow-xl will-change-transform"
            >
              {/* Subtle perforated notebook tear-edge along the top of every paper sheet */}
              <div
                aria-hidden="true"
                className="pointer-events-none h-2 w-full shrink-0 border-b border-dashed border-surge-border/80 bg-gradient-to-b from-black/[0.02] to-transparent"
              />

              {/* Full-height responsive sheet interior: stretches cleanly across mobile screens, centers crisply on desktop */}
              <div
                data-book-scrollable="true"
                data-sheet-body={activeChapter.id}
                className="no-scrollbar relative flex min-h-0 flex-1 flex-col items-stretch overflow-y-auto overscroll-contain px-3.5 py-3 sm:px-6 sm:py-4 lg:justify-center lg:px-8 lg:py-4"
              >
                {spreads[activeChapter.id]}
              </div>

              {/* Subtle paper-corner peel button cleanly clear of the bottom HUD strip */}
              {remainingSheets > 0 ? (
                <button
                  type="button"
                  data-paper-peel-corner="true"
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
        </motion.div>
      </div>
    </main>
  );
}
