"use client";

import { motion, useReducedMotion, type MotionValue } from "framer-motion";
import type { ReactNode } from "react";

interface FloatingCardProps {
  children: ReactNode;
  className?: string;
  /** Gentle idle bobbing amplitude in pixels (default 5px). */
  floatDistance?: number;
  /** Loop duration in seconds (default 4.6s). */
  duration?: number;
  /** Phase offset in seconds so cards never move in mechanical lockstep. */
  delay?: number;
  /** Subtle tilt angle in degrees on hover. */
  hoverRotate?: number;
  /** Optional scroll-linked parallax Y motion value from HeroScrollBridge. */
  scrollY?: MotionValue<number>;
  /** Optional scroll-linked opacity motion value from HeroScrollBridge. */
  scrollOpacity?: MotionValue<number>;
}

export function FloatingCard({
  children,
  className = "",
  floatDistance = 5,
  duration = 4.6,
  delay = 0,
  hoverRotate = 0.8,
  scrollY,
  scrollOpacity,
}: FloatingCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      style={reduceMotion ? undefined : { y: scrollY, opacity: scrollOpacity }}
      className={className}
    >
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                y: [0, -floatDistance, 0],
              }
        }
        transition={
          reduceMotion
            ? undefined
            : {
                duration,
                delay,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
        whileHover={
          reduceMotion
            ? undefined
            : {
                y: -4,
                rotate: hoverRotate,
                transition: { type: "spring", stiffness: 280, damping: 22 },
              }
        }
        className="rounded-2xl border border-surge-border bg-surge-surface/95 p-3.5 shadow-medium transition-shadow duration-300 hover:border-surge-borderStrong hover:shadow-large"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
