"use client";
import React, { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";

// Encrypted text component
const EncryptedText: React.FC<{
  text: string;
  revealDelayMs?: number;
  flipDelayMs?: number;
  encryptedClassName?: string;
  revealedClassName?: string;
}> = ({
  text,
  revealDelayMs = 20,
  flipDelayMs = 10,
  encryptedClassName = "",
  revealedClassName = "",
}) => {
  const [displayText, setDisplayText] = React.useState("");
  const chars = "!@#$%^&*()_+-=[]{}|;:,.<>?";

  React.useEffect(() => {
    let mounted = true;
    const reveal = async () => {
      for (let i = 0; i <= text.length; i++) {
        if (!mounted) return;

        const revealed = text.slice(0, i);
        const encrypted = Array.from({ length: text.length - i })
          .map(() => chars[Math.floor(Math.random() * chars.length)])
          .join("");

        setDisplayText(revealed + encrypted);
        await new Promise((resolve) => setTimeout(resolve, revealDelayMs));
      }
    };

    reveal();
    return () => {
      mounted = false;
    };
  }, [text, revealDelayMs]);

  return (
    <span>
      {displayText.split("").map((char, i) => (
        <span
          key={i}
          className={
            i < text.length && displayText[i] === text[i]
              ? revealedClassName
              : encryptedClassName
          }
        >
          {char}
        </span>
      ))}
    </span>
  );
};

// Flip words component
const ScrollFlipWords: React.FC<{
  sentences: string[];
  scrollProgress: number;
  interval: number;
  className?: string;
}> = ({ sentences, scrollProgress, interval, className = "" }) => {
  const currentIndex = Math.min(
    Math.floor((scrollProgress * 100) / interval),
    sentences.length - 1
  );

  return (
    <div className={className}>
      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5 }}
      >
        {sentences[currentIndex]}
      </motion.div>
    </div>
  );
};

interface SceneData {
  heading: string;
  subheading?: string;
  description?: string;
  flipSentences?: Array<{
    text: string;
    order: number;
  }>;
  scrollTriggerInterval?: number;
}

interface MarsSurfaceUIProps {
  initialData: any;
  scrollProgress: number;
}

// Helper function to extract text from Lexical JSON
const extractTextFromLexical = (lexicalData: any): string => {
  if (!lexicalData || !lexicalData.root) return "";

  const extractText = (node: any): string => {
    if (!node) return "";
    if (node.type === "text") {
      return node.text || "";
    }
    if (node.children && Array.isArray(node.children)) {
      return node.children.map(extractText).join(" ");
    }
    return "";
  };

  return extractText(lexicalData.root);
};

export const MarsSurfaceUI: React.FC<MarsSurfaceUIProps> = ({
  initialData,
  scrollProgress,
}) => {
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Process initial data
  const sceneData = useMemo(() => {
    if (!initialData) return null;

    const scene = initialData;

    let description = "";
    if (scene.description) {
      if (typeof scene.description === "string") {
        description = scene.description;
      } else {
        description = extractTextFromLexical(scene.description);
      }
    }

    const flipSentences =
      scene.flipSentences
        ?.sort((a: any, b: any) => a.order - b.order)
        .map((s: any) => s.text) || [];

    return {
      heading: scene.heading,
      subheading: scene.subheading || "",
      description,
      flipSentences,
      scrollTriggerInterval: 20,
    };
  }, [initialData]);

  if (!sceneData) {
    return null;
  }

  const progress = Math.max(0, Math.min(1, scrollProgress || 0));

  const PHASE_1_END = 0.3;

  const isPhase1 = progress <= PHASE_1_END;
  const isPhase2 = progress > PHASE_1_END;

  const phase1Opacity = isPhase1
    ? Math.max(0, Math.min(1, (PHASE_1_END - progress) / 0.05))
    : 0;

  const flipWordsProgress = isPhase2
    ? (progress - PHASE_1_END) / (1 - PHASE_1_END)
    : 0;

  const phase2Opacity = isPhase2
    ? Math.min(1, (progress - PHASE_1_END) / 0.05)
    : 0;

  const currentSentenceIndex = isPhase2
    ? Math.min(
        Math.floor((flipWordsProgress * 100) / sceneData.scrollTriggerInterval),
        sceneData.flipSentences.length - 1
      ) % sceneData.flipSentences.length
    : 0;

  // Position classes for desktop only
  const getPositionClasses = (index: number) => {
    if (isMobile) {
      return "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%]";
    }

    switch (index) {
      case 0:
        return "top-24 left-24 md:top-32 md:left-32";
      case 1:
        return "bottom-24 right-24 md:bottom-32 md:right-32";
      case 2:
        return "bottom-24 left-24 md:bottom-32 md:left-32";
      default:
        return "bottom-24 left-24 md:bottom-32 md:left-32";
    }
  };

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* Phase 1: Heading & Description */}
      {progress <= PHASE_1_END && (
        <>
          {/* Heading - Responsive */}
          <div
            className="absolute top-16 left-4 md:top-24 md:right-24 md:left-auto md:top-32 md:right-32 transition-opacity duration-300"
            style={{ opacity: phase1Opacity }}
          >
            <div className="max-w-2xl">
              <div className="relative inline-block">
                <div className="absolute -top-1 -left-1 w-8 h-8 md:w-12 md:h-12 border-t-2 border-l-2 border-primary"></div>
                <div className="absolute -bottom-1 -right-1 w-8 h-8 md:w-12 md:h-12 border-b-2 border-r-2 border-primary"></div>

                <h1 className="text-3xl md:text-4xl lg:text-6xl font-bold px-6 py-3 md:px-8 md:py-4 text-foreground whitespace-nowrap">
                  <EncryptedText
                    text={sceneData.heading}
                    revealDelayMs={20}
                    flipDelayMs={10}
                    encryptedClassName="text-muted-foreground"
                    revealedClassName="text-foreground"
                  />
                </h1>
              </div>

              {sceneData.subheading && (
                <p className="text-xs md:text-base lg:text-lg tracking-widest uppercase mt-3 md:mt-4 px-6 md:px-8 text-muted-foreground whitespace-nowrap">
                  <EncryptedText
                    text={sceneData.subheading}
                    revealDelayMs={20}
                    flipDelayMs={15}
                    encryptedClassName="text-muted-foreground/50"
                    revealedClassName="text-muted-foreground"
                  />
                </p>
              )}
            </div>
          </div>

          {/* Description - Responsive */}
          {sceneData.description && (
            <div
              className="absolute bottom-32 left-4 right-4 md:bottom-24 md:left-24 md:bottom-32 md:left-32 md:right-auto transition-opacity duration-300"
              style={{ opacity: phase1Opacity }}
            >
              <div className="flex items-start gap-3 md:gap-4 max-w-xl">
                <div className="flex-shrink-0 mt-1.5">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                </div>

                <p className="text-sm md:text-base leading-relaxed font-mono text-foreground/80">
                  <EncryptedText
                    text={sceneData.description}
                    revealDelayMs={20}
                    flipDelayMs={10}
                    encryptedClassName="text-muted-foreground/30"
                    revealedClassName="text-foreground/80"
                  />
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {/* Phase 2: Flip Words */}
      {isPhase2 && sceneData.flipSentences.length > 0 && (
        <div
          className={`absolute transition-all duration-700 ${getPositionClasses(currentSentenceIndex)} ${isMobile ? "w-full flex justify-center items-center" : ""}`}
          style={{ opacity: phase2Opacity }}
          key={currentSentenceIndex}
        >
          {isMobile ? (
            // Mobile: Just centered text, no dot
            <div className="px-6">
              <ScrollFlipWords
                sentences={sceneData.flipSentences}
                scrollProgress={flipWordsProgress}
                interval={sceneData.scrollTriggerInterval}
                className="text-xl font-medium text-foreground leading-snug text-center"
              />
            </div>
          ) : (
            // Desktop: Dot + text with decorative line
            <div className="inline-flex items-start gap-4">
              <div className="flex-shrink-0 mt-2">
                <motion.div
                  className="w-3 h-3 rounded-full bg-primary"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [1, 0.7, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </div>

              <div className="relative">
                <div className="absolute -left-8 top-0 w-px h-full bg-gradient-to-b from-transparent via-primary/50 to-transparent" />
                <ScrollFlipWords
                  sentences={sceneData.flipSentences}
                  scrollProgress={flipWordsProgress}
                  interval={sceneData.scrollTriggerInterval}
                  className="text-2xl md:text-4xl font-medium text-foreground leading-snug"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Scanning line effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <motion.div
          className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent"
          animate={{
            y: ["0vh", "100vh"],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>
    </div>
  );
};