"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { DotField } from "@/components/motion/DotField";
import { HeroSection } from "@/components/marketing/HeroSection";
import { useLandingMotion } from "@/components/motion/LandingMotionProvider";

interface HeroScrollBridgeProps {
  /** The next section (ConsoleWalkthrough) rendered at full opacity 1 at all times. */
  nextSection: ReactNode;
}

/**
 * V4 Hero-to-Walkthrough bridge:
 * - GUARANTEES `nextSection` (ConsoleWalkthrough) ALWAYS stays at `opacity: 1` and
 *   `transform: none` so direct anchor links (`#how-it-works`), fast/slow/reverse scrolls,
 *   SSR, and reduced motion are never dimmed or washed out.
 * - Hero headline, body copy, and CTAs stay at full `opacity: 1` while visible.
 * - Interactive `DotField` spans the hero and dissolves seamlessly across the bridge
 *   into a custom SVG guide path that draws itself as the single WebGL Jobby travels
 *   down from the Hero studio anchor to the Walkthrough guide anchor.
 */
export function HeroScrollBridge({ nextSection }: HeroScrollBridgeProps) {
  const bridgeRef = useRef<HTMLDivElement>(null);
  const { reduceMotion, motionPaused } = useLandingMotion();
  const staticMotion = reduceMotion || motionPaused;

  const { scrollYProgress } = useScroll({
    target: bridgeRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.3,
  });

  // Only decorative peripheral artifacts peel gently as Hero exits
  const cardAY = useTransform(smoothProgress, [0, 0.85], [0, -24]);
  const cardBY = useTransform(smoothProgress, [0, 0.85], [0, -14]);
  const cardCY = useTransform(smoothProgress, [0, 0.85], [0, -20]);
  const cardOpacity = useTransform(smoothProgress, [0.15, 0.8], [1, 0.35]);
  const cueOpacity = useTransform(smoothProgress, [0, 0.25], [1, 0]);
  const guidePathLength = useTransform(smoothProgress, [0.05, 0.65], [0, 1]);

  return (
    <div className="relative overflow-x-clip">
      {/* Bounded Hero + Bridge zone sharing one interactive DotField */}
      <div ref={bridgeRef} data-dot-host className="relative">
        <div className="pointer-events-none absolute inset-x-0 -bottom-24 top-0 z-0">
          <DotField />
        </div>

        <HeroSection
          cardAY={staticMotion ? undefined : cardAY}
          cardBY={staticMotion ? undefined : cardBY}
          cardCY={staticMotion ? undefined : cardCY}
          cardOpacity={staticMotion ? undefined : cardOpacity}
          cueOpacity={staticMotion ? undefined : cueOpacity}
        />

        {/* Editorial SVG trajectory guide path connecting Hero studio -> Walkthrough anchor */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative z-10 mx-auto hidden h-20 w-full max-w-[1200px] px-gutter lg:block lg:px-gutter-lg"
        >
          <svg
            viewBox="0 0 1120 84"
            fill="none"
            className="h-full w-full overflow-visible"
            preserveAspectRatio="none"
          >
            {/* Subtle base dashed guide */}
            <path
              d="M 820 4 C 820 46, 200 28, 172 80"
              stroke="rgba(10, 10, 10, 0.1)"
              strokeWidth="1.5"
              strokeDasharray="4 6"
            />
            {/* Scroll-drawn crisp editorial ink line */}
            <motion.path
              d="M 820 4 C 820 46, 200 28, 172 80"
              stroke="rgba(10, 10, 10, 0.38)"
              strokeWidth="1.75"
              strokeLinecap="round"
              pathLength={1}
              style={staticMotion ? undefined : { pathLength: guidePathLength }}
            />
            <circle cx="820" cy="4" r="3" fill="rgba(10, 10, 10, 0.28)" />
            <circle cx="172" cy="80" r="3.5" fill="rgba(10, 10, 10, 0.48)" />
          </svg>
        </div>
      </div>

      {/* Walkthrough foreground — strictly full opacity 1, transform none */}
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-gutter pt-4 lg:px-gutter-lg">
        {nextSection}
      </div>
    </div>
  );
}
