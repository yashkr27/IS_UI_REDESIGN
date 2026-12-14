"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, type MotionValue } from "framer-motion";
import { useLandingMotion } from "@/components/motion/LandingMotionProvider";

interface FloatingCardProps {
  children: ReactNode;
  className?: string;
  /** Subtle idle bobbing amplitude in pixels (3-6px). */
  floatDistance?: number;
  /** Loop duration in seconds. */
  duration?: number;
  /** Phase offset in seconds so cards move organically. */
  delay?: number;
  /** Optional scroll-linked parallax Y motion value from HeroScrollBridge. */
  scrollY?: MotionValue<number>;
  /** Optional scroll-linked opacity motion value from HeroScrollBridge. */
  scrollOpacity?: MotionValue<number>;
  /** Optional callback when hovered/focused so Jobby acknowledges with a subtle tilt. */
  onEngage?: () => void;
  /** Highlights the card during Jobby's autonomous Hero tour spotlight. */
  active?: boolean;
}

export function FloatingCard({
  children,
  className = "",
  floatDistance = 4,
  duration = 5.0,
  delay = 0,
  scrollY,
  scrollOpacity,
  onEngage,
  active = false,
}: FloatingCardProps) {
  const { reduceMotion, motionPaused } = useLandingMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const staticMotion = reduceMotion || motionPaused || !onScreen;

  return (
    <motion.div
      ref={wrapperRef}
      style={reduceMotion || motionPaused ? undefined : { y: scrollY, opacity: scrollOpacity }}
      className={className}
    >
      <motion.div
        animate={staticMotion ? { y: 0 } : { y: [0, -floatDistance, 0] }}
        transition={
          staticMotion
            ? { duration: 0.2 }
            : {
                duration,
                delay,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
        whileHover={
          reduceMotion || motionPaused
            ? undefined
            : {
                y: -3,
                scale: 1.015,
                transition: { type: "spring", stiffness: 280, damping: 24 },
              }
        }
        onMouseEnter={onEngage}
        onFocus={onEngage}
        className={`rounded-2xl border p-3.5 backdrop-blur-[2px] transition-all duration-300 ${
          active
            ? "border-surge-fg/65 bg-white/96 shadow-large ring-1 ring-surge-fg/20"
            : "border-surge-border bg-white/88 shadow-medium hover:border-surge-borderStrong hover:shadow-large"
        }`}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
