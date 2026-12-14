"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  useLandingMotion,
  type JobbyAnchorId,
} from "@/components/motion/LandingMotionProvider";

interface JobbyIdeaBubbleProps {
  anchor: JobbyAnchorId;
  text: string;
  tag?: string;
  className?: string;
}

/**
 * Crisp editorial monochrome Idea Bubble shown beside Jobby at each section anchor
 * to actively call out what each InterviewSurge feature does.
 * Always claim-compliant, readable, and never obscures headings or CTAs.
 */
export function JobbyIdeaBubble({
  anchor,
  text,
  tag = "Jobby",
  className = "",
}: JobbyIdeaBubbleProps) {
  const { activeAnchorId, reduceMotion, motionPaused } = useLandingMotion();
  const isHighlighted = activeAnchorId === anchor;
  const staticMotion = reduceMotion || motionPaused;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${anchor}:${text}`}
        initial={staticMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={staticMotion ? undefined : { opacity: 0, y: -4, scale: 0.96 }}
        transition={{ duration: staticMotion ? 0 : 0.24, ease: "easeOut" }}
        data-jobby-idea={anchor}
        className={`inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs shadow-soft transition-colors ${
          isHighlighted
            ? "border-surge-fg bg-surge-surface text-surge-fg shadow-medium"
            : "border-surge-border bg-surge-surface/90 text-surge-muted"
        } ${className}`}
      >
        <span
          aria-hidden="true"
          className={`h-2 w-2 shrink-0 rounded-full ${
            isHighlighted ? "bg-surge-fg" : "bg-surge-borderStrong"
          }`}
        />
        <span className="font-semibold uppercase tracking-wider text-[10px] text-surge-muted">
          {tag}
        </span>
        <span className="font-medium text-surge-fg">{text}</span>
      </motion.div>
    </AnimatePresence>
  );
}
