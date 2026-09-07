"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { SparklesCore } from "@/app/(frontend)/components/ui/sparkles";
import { AnimatePresence, motion } from "motion/react";

import { IconDotsVertical } from "@tabler/icons-react";
import { cn } from "../../lib/utils";

interface CompareProps {
  firstImage?: string;
  secondImage?: string;
  className?: string;
  firstImageClassName?: string;
  secondImageClassname?: string;
  initialSliderPercentage?: number;
  slideMode?: "hover" | "drag";
  showHandlebar?: boolean;
  autoplay?: boolean;
  autoplayDuration?: number;
}
export const Compare = ({
  firstImage = "",
  secondImage = "",
  className,
  firstImageClassName,
  secondImageClassname,
  initialSliderPercentage = 50,
  slideMode = "hover",
  showHandlebar = true,
  autoplay = false,
  autoplayDuration = 5000,
}: CompareProps) => {
  const [sliderYPercent, setSliderYPercent] = useState(initialSliderPercentage);
  const [isDragging, setIsDragging] = useState(false);

  const sliderRef = useRef<HTMLDivElement>(null);

  const [isMouseOver, setIsMouseOver] = useState(false);

  const autoplayRef = useRef<NodeJS.Timeout | null>(null);

  const startAutoplay = useCallback(() => {
    if (!autoplay) return;

    const startTime = Date.now();
    const animate = () => {
      const elapsedTime = Date.now() - startTime;
      const progress =
        (elapsedTime % (autoplayDuration * 2)) / autoplayDuration;
      const percentage = progress <= 1 ? progress * 100 : (2 - progress) * 100;

      setSliderYPercent(percentage);
      autoplayRef.current = setTimeout(animate, 16); // ~60fps
    };

    animate();
  }, [autoplay, autoplayDuration]);

  const stopAutoplay = useCallback(() => {
    if (autoplayRef.current) {
      clearTimeout(autoplayRef.current);
      autoplayRef.current = null;
    }
  }, []);

  useEffect(() => {
    startAutoplay();
    return () => stopAutoplay();
  }, [startAutoplay, stopAutoplay]);

  function mouseEnterHandler() {
    if (!autoplay) {
      setIsMouseOver(true);
      stopAutoplay();
    }
  }

  function mouseLeaveHandler() {
    if (!autoplay) {
      setIsMouseOver(false);
      if (slideMode === "hover") {
        setSliderYPercent(initialSliderPercentage);
      }
      if (slideMode === "drag") {
        setIsDragging(false);
      }
      startAutoplay();
    }
  }

  const handleStart = useCallback(
    (clientY: number) => {
      if (!autoplay && slideMode === "drag") {
        setIsDragging(true);
      }
    },
    [slideMode, autoplay]
  );

  const handleEnd = useCallback(() => {
    if (slideMode === "drag") {
      setIsDragging(false);
    }
  }, [slideMode]);

  const handleMove = useCallback(
    (clientY: number) => {
      if (!autoplay && sliderRef.current) {
        if (slideMode === "hover" || (slideMode === "drag" && isDragging)) {
          const rect = sliderRef.current.getBoundingClientRect();
          const y = clientY - rect.top;
          const percent = (y / rect.height) * 100;
          requestAnimationFrame(() => {
            setSliderYPercent(Math.max(0, Math.min(100, percent)));
          });
        }
      }
    },
    [slideMode, isDragging, autoplay]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => handleStart(e.clientY),
    [handleStart]
  );
  const handleMouseUp = useCallback(() => handleEnd(), [handleEnd]);
  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => handleMove(e.clientY),
    [handleMove]
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (!autoplay) {
        handleStart(e.touches[0].clientY);
      }
    },
    [handleStart, autoplay]
  );

  const handleTouchEnd = useCallback(() => {
    if (!autoplay) {
      handleEnd();
    }
  }, [handleEnd, autoplay]);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!autoplay) {
        handleMove(e.touches[0].clientY);
      }
    },
    [handleMove, autoplay]
  );

  return (
    <div
      ref={sliderRef}
      className={cn("w-[400px] h-[400px] overflow-hidden", className)}
      style={{
        position: "relative",
        cursor: autoplay ? "default" : (slideMode === "drag" ? "grab" : "row-resize"),
        pointerEvents: autoplay ? "none" : "auto",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={mouseLeaveHandler}
      onMouseEnter={mouseEnterHandler}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchMove={handleTouchMove}
    >
      <AnimatePresence initial={false}>
        <motion.div
          className="w-full h-px absolute left-0 m-auto z-30 bg-gradient-to-r from-transparent from-[5%] to-[95%] via-indigo-500 to-transparent"
          style={{
            top: `${sliderYPercent}%`,
            left: "0",
            zIndex: 40,
          }}
          transition={{ duration: 0 }}
        >
          <div className="h-36 w-full [mask-image:radial-gradient(100px_at_top,white,transparent)] absolute left-1/2 -translate-x-1/2 top-0 bg-gradient-to-b from-indigo-400 via-transparent to-transparent z-20 opacity-50" />
          <div className="h-10 w-1/2 [mask-image:radial-gradient(50px_at_top,white,transparent)] absolute left-1/2 -translate-x-1/2 top-0 bg-gradient-to-b from-cyan-400 via-transparent to-transparent z-10 opacity-100" />
          <div className="h-10 w-3/4 left-1/2 -translate-x-1/2 absolute -bottom-10 [mask-image:radial-gradient(100px_at_top,white,transparent)]">
            <MemoizedSparklesCore
              background="transparent"
              minSize={0.4}
              maxSize={1}
              particleDensity={1200}
              className="w-full h-full"
              particleColor="#FFFFFF"
            />
          </div>
          {showHandlebar && (
            <div className="h-5 w-5 rounded-md left-1/2 -translate-x-1/2 bg-white z-30 -bottom-2.5 absolute flex items-center justify-center shadow-[0px_-1px_0px_0px_#FFFFFF40]">
              <IconDotsVertical className="h-4 w-4 text-black rotate-90" />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="overflow-hidden w-full h-full relative z-20 pointer-events-none">
        <AnimatePresence initial={false}>
          {firstImage ? (
            <motion.div
              className={cn(
                "absolute inset-0 z-20 shrink-0 w-full h-full select-none overflow-hidden",
                firstImageClassName
              )}
              style={{
                clipPath: `inset(0 0 ${100 - sliderYPercent}% 0)`,
              }}
              transition={{ duration: 0 }}
            >
              <img
                alt="first image"
                src={firstImage}
                className={cn(
                  "absolute inset-0 z-20 shrink-0 w-full h-full select-none",
                  firstImageClassName
                )}
                draggable={false}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {secondImage ? (
          <motion.img
            className={cn(
              "absolute top-0 left-0 z-[19] w-full h-full select-none",
              secondImageClassname
            )}
            alt="second image"
            src={secondImage}
            draggable={false}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
};

const MemoizedSparklesCore = React.memo(SparklesCore);