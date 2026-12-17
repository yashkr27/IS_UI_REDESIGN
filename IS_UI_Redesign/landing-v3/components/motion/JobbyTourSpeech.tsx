"use client";

import { motion } from "framer-motion";
import {
  useLandingMotion,
  type JobbyAnchorId,
} from "@/components/motion/LandingMotionProvider";

interface JobbyTourSpeechProps {
  anchor: JobbyAnchorId;
  text: string;
  /** "whisper" = clean minimal editorial caption (no boxy pill); "advocate" = conversational FAQ bubble with pointer tail. */
  variant?: "whisper" | "advocate";
  align?: "left" | "center";
  className?: string;
}

/**
 * Clean editorial narration caption paired with Jobby across the guided tour.
 * Replaces all boxy black-bordered pills with quiet, readable typography (whisper)
 * or a warm conversational advocacy bubble with a subtle pointer tail (FAQ).
 */
export function JobbyTourSpeech({
  anchor,
  text,
  variant = "whisper",
  align = "center",
  className = "",
}: JobbyTourSpeechProps) {
  const { motionPaused } = useLandingMotion();

  if (variant === "advocate") {
    return (
      <motion.div
        key={`${anchor}:${text}`}
        initial={motionPaused ? false : { opacity: 0.4, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: motionPaused ? 0 : 0.22, ease: "easeOut" }}
        data-jobby-speech={anchor}
        className={`relative rounded-none border border-surge-fg/25 border-l-[3px] border-l-surge-fg bg-white px-4 py-3.5 text-left shadow-soft ${className}`}
      >
        {/* Crisp angled corner pointer toward Jobby */}
        <span
          aria-hidden="true"
          className="absolute -top-1.5 left-8 h-3 w-3 rotate-45 border-l border-t border-surge-fg/25 bg-white"
        />
        <p className="relative z-10 text-body-sm leading-relaxed text-surge-fg">{text}</p>
      </motion.div>
    );
  }

  return (
    <motion.p
      key={`${anchor}:${text}`}
      initial={motionPaused ? false : { opacity: 0.35, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: motionPaused ? 0 : 0.22, ease: "easeOut" }}
      data-jobby-speech={anchor}
      className={`text-xs font-normal leading-snug text-surge-fg sm:text-[13px] ${
        align === "left" ? "border-l-2 border-surge-fg/25 pl-2.5 text-left" : "text-center"
      } ${className}`}
    >
      {text}
    </motion.p>
  );
}
