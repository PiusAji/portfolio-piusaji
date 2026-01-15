"use client";

import { useEffect, useState, useRef } from "react";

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
  const targetProgressRef = useRef(0); // Target for smooth fake progression

  // Update actual progress ref when props change
  useEffect(() => {
    let actualProgress = 0;
    if (isContentReady) actualProgress += 50;
    if (isSceneReady) actualProgress += 50;
    actualProgressRef.current = actualProgress;

    console.log(
      `📊 Actual Progress: ${actualProgress}% (Content: ${isContentReady}, Scene: ${isSceneReady})`
    );

    // Update debug state asynchronously
    setTimeout(() => {
      setDebugActualProgress(actualProgress);
    }, 0);
  }, [isContentReady, isSceneReady]);

  // Main animation loop
  useEffect(() => {
    if (hasCompletedRef.current) return;

    const actual = actualProgressRef.current;

    // Set target for fake progression
    if (actual === 0) {
      targetProgressRef.current = 45; // Start with fake progress to 45%
    } else if (actual === 50) {
      targetProgressRef.current = 95; // Fake progress to 95% while scene loads
    } else if (actual === 100) {
      targetProgressRef.current = 100; // Real 100%
    }

    const animate = () => {
      setDisplayProgress((prev) => {
        const actual = actualProgressRef.current;
        const target = targetProgressRef.current;

        // Smooth progression towards target
        const diff = target - prev;

        if (Math.abs(diff) < 0.1) {
          // Close enough to target
          if (actual === 100 && prev >= 99.9) {
            // Reached 100%, trigger completion
            if (!hasCompletedRef.current) {
              hasCompletedRef.current = true;

              // Use setTimeout to avoid synchronous setState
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

        // Speed varies based on where we are
        let speed;
        if (actual === 0 && prev < 45) {
          speed = 0.05; // Slower fake initial load
        } else if (actual === 50 && prev < 95) {
          // Very slow fake progression while scene loads
          const slowdownFactor = Math.max(0.15, 1 - (prev - 50) / 45);
          speed = 0.03 * slowdownFactor;
        } else if (actual === 100) {
          speed = 0.2; // Fast final jump to 100%
        } else {
          speed = 0.15; // Default catch-up speed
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

  // Don't render after complete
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
      {/* Animated background grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0 transition-transform duration-1000"
          style={{
            backgroundImage: `
              linear-gradient(to right, currentColor 1px, transparent 1px),
              linear-gradient(to bottom, currentColor 1px, transparent 1px)
            `,
            backgroundSize: "30px 30px",
            transform: isHiding ? "scale(1.2)" : "scale(1)",
            opacity: isHiding ? 0 : 1,
          }}
        />
      </div>

      {/* Logo */}
      <div
        className={`mb-12 transition-all duration-700 ${isHiding ? "scale-150 opacity-0" : "scale-100 opacity-100"}`}
      >
        <div className="relative w-16 h-16 border-2 border-primary rounded-lg flex items-center justify-center">
          {/* Corner accents */}
          <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-primary"></div>
          <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-primary"></div>

          {/* Spinning inner circle */}
          <div
            className={`w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full transition-all duration-500 ${
              showReady ? "" : "animate-spin"
            }`}
          ></div>

          {/* Checkmark when ready */}
          {showReady && (
            <div className="absolute inset-0 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-primary animate-scale-in"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          )}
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
