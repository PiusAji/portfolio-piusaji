"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";

interface PreloaderProps {
  isContentReady: boolean;
  isSceneReady: boolean;
  onComplete: () => void;
}

export default function Preloader({
  isContentReady,
  isSceneReady,
  onComplete,
}: PreloaderProps) {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [isHiding, setIsHiding] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [showReady, setShowReady] = useState(false);
  const [debugActualProgress, setDebugActualProgress] = useState(0);

  const hasCompletedRef = useRef(false);
  const actualProgressRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const targetProgressRef = useRef(0);

  // Update actual progress ref when props change
  useEffect(() => {
    let actualProgress = 0;
    if (isContentReady) actualProgress += 50;
    if (isSceneReady) actualProgress += 50;
    actualProgressRef.current = actualProgress;

    console.log(
      `📊 Actual Progress: ${actualProgress}% (Content: ${isContentReady}, Scene: ${isSceneReady})`
    );

    setTimeout(() => {
      setDebugActualProgress(actualProgress);
    }, 0);
  }, [isContentReady, isSceneReady]);

  // Main animation loop
  useEffect(() => {
    if (hasCompletedRef.current) return;

    const actual = actualProgressRef.current;

    if (actual === 0) {
      targetProgressRef.current = 45;
    } else if (actual === 50) {
      targetProgressRef.current = 95;
    } else if (actual === 100) {
      targetProgressRef.current = 100;
    }

    const animate = () => {
      setDisplayProgress((prev) => {
        const actual = actualProgressRef.current;
        const target = targetProgressRef.current;

        const diff = target - prev;

        if (Math.abs(diff) < 0.1) {
          if (actual === 100 && prev >= 99.9) {
            if (!hasCompletedRef.current) {
              hasCompletedRef.current = true;

              setTimeout(() => {
                console.log("✅ 100% reached - starting transition sequence");
                setShowReady(true);
                console.log("✨ Showing READY message");

                setTimeout(() => {
                  setIsHiding(true);
                  console.log("🌅 Starting fade out");

                  setTimeout(() => {
                    setIsComplete(true);
                    onComplete();
                    console.log("🎬 Transition complete!");
                  }, 1000);
                }, 600);
              }, 200);
            }
            return 100;
          }
          return target;
        }

        let speed;
        if (actual === 0 && prev < 45) {
          speed = 0.05;
        } else if (actual === 50 && prev < 95) {
          const slowdownFactor = Math.max(0.15, 1 - (prev - 50) / 45);
          speed = 0.03 * slowdownFactor;
        } else if (actual === 100) {
          speed = 0.2;
        } else {
          speed = 0.15;
        }

        return prev + diff * speed;
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isContentReady, isSceneReady, onComplete]);

  if (isComplete) {
    return null;
  }

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-all duration-1000 ease-in-out ${
        isHiding ? "opacity-0 scale-95" : "opacity-100 scale-100"
      }`}
      style={{
        pointerEvents: isHiding ? "none" : "auto",
        backdropFilter: isHiding ? "blur(20px)" : "blur(0px)",
      }}
    >
      {/* Corner Bracket Decorations */}
      {/* Top Center - T shape pointing down */}
      <div
        className={`absolute top-6 left-1/2 -translate-x-1/2 transition-all duration-700 ${
          isHiding ? "opacity-0 -translate-y-8" : "opacity-100"
        }`}
      >
        <div className="flex flex-col items-center">
          <div className="w-8 h-[2px] bg-primary/60"></div>
          <div className="w-[2px] h-4 bg-primary/60"></div>
        </div>
      </div>

      {/* Bottom Center - T shape pointing up */}
      <div
        className={`absolute bottom-6 left-1/2 -translate-x-1/2 transition-all duration-700 ${
          isHiding ? "opacity-0 translate-y-8" : "opacity-100"
        }`}
      >
        <div className="flex flex-col items-center">
          <div className="w-[2px] h-4 bg-primary/60"></div>
          <div className="w-8 h-[2px] bg-primary/60"></div>
        </div>
      </div>

      {/* Left Center - T shape pointing right */}
      <div
        className={`absolute left-6 top-1/2 -translate-y-1/2 transition-all duration-700 ${
          isHiding ? "opacity-0 -translate-x-8" : "opacity-100"
        }`}
      >
        <div className="flex items-center">
          <div className="w-[2px] h-8 bg-primary/60"></div>
          <div className="w-4 h-[2px] bg-primary/60"></div>
        </div>
      </div>

      {/* Right Center - T shape pointing left */}
      <div
        className={`absolute right-6 top-1/2 -translate-y-1/2 transition-all duration-700 ${
          isHiding ? "opacity-0 translate-x-8" : "opacity-100"
        }`}
      >
        <div className="flex items-center">
          <div className="w-4 h-[2px] bg-primary/60"></div>
          <div className="w-[2px] h-8 bg-primary/60"></div>
        </div>
      </div>

      {/* Logo */}
      <div
        className={`mb-6 transition-all duration-700 ${
          isHiding ? "scale-150 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        <div className="relative flex items-center justify-center">
          {/* PA Logo - Bigger */}
          <div className={`relative transition-all duration-500 ${showReady ? "scale-110" : ""}`}>
            <Image
              src="/icons/icons-512.png"
              alt="PA Logo"
              width={120}
              height={120}
              className="object-contain"
              priority
            />
          </div>
        </div>
      </div>

      {/* Progress bar container */}
      <div
        className={`relative w-64 h-[2px] bg-border overflow-hidden transition-all duration-700 ${
          isHiding ? "w-96 opacity-0" : "w-64 opacity-100"
        }`}
      >
        {/* Progress bar - grows from center */}
        <div
          className="absolute top-0 h-full bg-primary transition-all duration-200"
          style={{
            width: `${displayProgress}%`,
            left: `${(100 - displayProgress) / 2}%`,
            boxShadow: showReady
              ? "0 0 20px currentColor"
              : "0 0 10px currentColor",
          }}
        />

        {/* Glow effect when complete */}
        {showReady && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/50 to-transparent animate-pulse" />
        )}
      </div>

      {/* Progress percentage */}
      <div
        className={`mt-4 text-sm text-muted-foreground font-mono tabular-nums transition-all duration-500 ${
          isHiding ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
        }`}
      >
        {Math.round(displayProgress)}%
      </div>

      {/* Loading text with status */}
      <div
        className={`mt-2 text-xs font-mono tracking-wider uppercase transition-all duration-500 ${
          isHiding ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
        } ${showReady ? "text-primary scale-110" : "text-primary/60"}`}
      >
        {showReady ? (
          <span className="animate-pulse-fast">[ SYSTEM READY ]</span>
        ) : (
          "[ INITIALIZING ]"
        )}
      </div>

      <style jsx>{`
        @keyframes scale-in {
          0% {
            transform: scale(0) rotate(-180deg);
            opacity: 0;
          }
          50% {
            transform: scale(1.2) rotate(0deg);
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }

        @keyframes pulse-fast {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.6;
          }
        }

        .animate-scale-in {
          animation: scale-in 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        .animate-pulse-fast {
          animation: pulse-fast 1s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}