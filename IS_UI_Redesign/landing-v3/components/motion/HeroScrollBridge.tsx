"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { DotField } from "@/components/motion/DotField";
import { HeroSection } from "@/components/marketing/HeroSection";

interface HeroScrollBridgeProps {
  /** The next section (ConsoleWalkthrough) revealed seamlessly out of the hero. */
  nextSection: ReactNode;
}

/**
 * Continuous scroll choreography bridging the Hero into the Platform Walkthrough:
 * - No scroll-jacking or pinned traps; pure smooth scroll-linked transforms.
 * - The interactive dot field spans the hero and dissolves smoothly into the next section.
 * - As the visitor scrolls past the hero, copy lifts softly, Jobby scales down and glides
 *   slightly downward to guide the eye, floating cards peel subtly with parallax, and the
 *   walkthrough reveals cleanly in place.
 */
export function HeroScrollBridge({ nextSection }: HeroScrollBridgeProps) {
  const heroTrackRef = useRef<HTMLDivElement>(null);
  const walkthroughRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress: heroExitProgress } = useScroll({
    target: heroTrackRef,
    offset: ["start start", "end start"],
  });

  const smoothHeroExit = useSpring(heroExitProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.3,
  });

  const { scrollYProgress: walkthroughEnterProgress } = useScroll({
    target: walkthroughRef,
    offset: ["start 92%", "start 38%"],
  });

  const smoothWalkthroughEnter = useSpring(walkthroughEnterProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.3,
  });

  // Hero exit choreography
  const copyY = useTransform(smoothHeroExit, [0, 1], [0, -34]);
  const copyOpacity = useTransform(smoothHeroExit, [0, 0.85], [1, 0.55]);

  const mascotY = useTransform(smoothHeroExit, [0, 1], [0, 44]);
  const mascotScale = useTransform(smoothHeroExit, [0, 1], [1, 0.88]);
  const mascotOpacity = useTransform(smoothHeroExit, [0, 0.9], [1, 0.7]);

  const cardAY = useTransform(smoothHeroExit, [0, 1], [0, -26]);
  const cardBY = useTransform(smoothHeroExit, [0, 1], [0, -14]);
  const cardCY = useTransform(smoothHeroExit, [0, 1], [0, -22]);
  const cardOpacity = useTransform(smoothHeroExit, [0, 0.72], [1, 0.2]);

  const cueOpacity = useTransform(smoothHeroExit, [0, 0.25], [1, 0]);
  const dotY = useTransform(smoothHeroExit, [0, 1], [0, 26]);

  // Next section reveal choreography
  const nextY = useTransform(smoothWalkthroughEnter, [0, 1], [32, 0]);
  const nextOpacity = useTransform(smoothWalkthroughEnter, [0, 1], [0.45, 1]);
  const nextScale = useTransform(smoothWalkthroughEnter, [0, 1], [0.985, 1]);

  return (
    <div className="relative overflow-x-clip">
      {/* Shared interactive dotted canvas covering the Hero + bleeding softly into the Walkthrough */}
      <div
        ref={heroTrackRef}
        data-dot-host
        className="relative"
      >
        <motion.div
          style={reduceMotion ? undefined : { y: dotY }}
          className="pointer-events-none absolute inset-x-0 -bottom-28 top-0 z-0"
        >
          <DotField />
        </motion.div>

        <HeroSection
          copyY={copyY}
          copyOpacity={copyOpacity}
          mascotY={mascotY}
          mascotScale={mascotScale}
          mascotOpacity={mascotOpacity}
          cardAY={cardAY}
          cardBY={cardBY}
          cardCY={cardCY}
          cardOpacity={cardOpacity}
          cueOpacity={cueOpacity}
        />
      </div>

      {/* Walkthrough container rises seamlessly out of the fading dot lattice */}
      <motion.div
        ref={walkthroughRef}
        style={
          reduceMotion
            ? undefined
            : { y: nextY, opacity: nextOpacity, scale: nextScale }
        }
        className="relative z-10 mx-auto w-full max-w-[1200px] px-gutter pt-4 lg:px-gutter-lg"
      >
        {nextSection}
      </motion.div>
    </div>
  );
}
