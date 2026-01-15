"use client";
import React, { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "../../lib/utils";

interface ScrollFlipWordsProps {
  sentences: string[];
  scrollProgress: number; // 0 to 1 (local scene progress)
  interval?: number; // percentage (e.g., 33 means flip every 33%)
  className?: string;
}

export const ScrollFlipWords = ({
  sentences,
  scrollProgress,
  interval = 33,
  className,
}: ScrollFlipWordsProps) => {
  // Calculate index directly during render - no useState/useEffect needed!
  const currentIndex = useMemo(() => {
    const progressPercent = scrollProgress * 100;
    return Math.min(
      Math.floor(progressPercent / interval),
      sentences.length - 1
    );
  }, [scrollProgress, interval, sentences.length]);

  const currentSentence = sentences[currentIndex] || sentences[0];

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentIndex} // Key change triggers animation
        initial={{
          opacity: 0,
          y: 10,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        exit={{
          opacity: 0,
          y: -40,
          x: 40,
          filter: "blur(8px)",
          scale: 2,
          position: "absolute",
        }}
        transition={{
          type: "spring",
          stiffness: 100,
          damping: 10,
        }}
        className={cn(
          "z-10 inline-block relative text-left text-neutral-900 dark:text-neutral-100 px-2",
          className
        )}
      >
        {currentSentence.split(" ").map((word, wordIndex) => (
          <motion.span
            key={word + wordIndex}
            initial={{ opacity: 0, y: 10, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              delay: wordIndex * 0.05, // Reduced from 0.3 to 0.05
              duration: 0.15, // Reduced from 0.3 to 0.15
            }}
            className="inline-block whitespace-nowrap"
          >
            {word.split("").map((letter, letterIndex) => (
              <motion.span
                key={word + letterIndex}
                initial={{ opacity: 0, y: 10, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{
                  delay: wordIndex * 0.05 + letterIndex * 0.01, // Reduced from letterIndex * 0.05
                  duration: 0.1, // Reduced from 0.2 to 0.1
                }}
                className="inline-block"
              >
                {letter}
              </motion.span>
            ))}
            <span className="inline-block">&nbsp;</span>
          </motion.span>
        ))}
      </motion.div>
    </AnimatePresence>
  );
};
