"use client";
import React, { useMemo } from "react";
import { EncryptedText } from "./encrypted-text";
import { ScrollFlipWords } from "./ScrollFlipWords";
import { motion, AnimatePresence } from "framer-motion";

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
  scrollProgress: number; // 0 to 1 for the Mars Surface scene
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
      scrollTriggerInterval: 20, // Static 15% for testing
    };
  }, [initialData]);

  if (!sceneData) {
    return null;
  }

  // Ensure scrollProgress is a valid number
  const progress = Math.max(0, Math.min(1, scrollProgress || 0));

  // Phase 1: 0-30% = Heading & Description
  // Phase 2: 30-100% = Flip Words (70% of scene)
  const PHASE_1_END = 0.3;

  const isPhase1 = progress <= PHASE_1_END;
  const isPhase2 = progress > PHASE_1_END;

  // Calculate opacity for phase 1 (fade out as we approach 30%)
  // Starts fading at 25%, fully gone by 30%
  const phase1Opacity = isPhase1
    ? Math.max(0, Math.min(1, (PHASE_1_END - progress) / 0.05))
    : 0;

  // Calculate flip words progress (0-1) within phase 2
  const flipWordsProgress = isPhase2
    ? (progress - PHASE_1_END) / (1 - PHASE_1_END)
    : 0;

  // Calculate opacity for phase 2 (fade in from 30-35%)
  const phase2Opacity = isPhase2
    ? Math.min(1, (progress - PHASE_1_END) / 0.05)
    : 0;

  // Calculate which sentence index to show
  const currentSentenceIndex = isPhase2
    ? Math.min(
        Math.floor((flipWordsProgress * 100) / sceneData.scrollTriggerInterval),
        sceneData.flipSentences.length - 1
      ) % sceneData.flipSentences.length
    : 0;

  // Define positions for each sentence
  // Sentence 0: top-left, Sentence 1: bottom-right, Sentence 2: bottom-left
  const getPositionClasses = (index: number) => {
    switch (index) {
      case 0:
        return "top-24 left-24 md:top-32 md:left-32"; // Top left
      case 1:
        return "bottom-24 right-24 md:bottom-32 md:right-32"; // Bottom right
      case 2:
        return "bottom-24 left-24 md:bottom-32 md:left-32"; // Bottom left
      default:
        return "bottom-24 left-24 md:bottom-32 md:left-32"; // Default bottom left
    }
  };

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* Phase 1: Heading & Description (0-15% scroll) */}
      {progress <= PHASE_1_END && (
        <>
          {/* Heading - Top Right */}
          <div
            className="absolute top-24 right-24 md:top-32 md:right-32 transition-opacity duration-300"
            style={{ opacity: phase1Opacity }}
          >
            <div className="max-w-2xl">
              {/* Heading with corner borders */}
              <div className="relative inline-block">
                <div className="absolute -top-2 -left-2 w-12 h-12 border-t-2 border-l-2 border-primary"></div>
                <div className="absolute -bottom-2 -right-2 w-12 h-12 border-b-2 border-r-2 border-primary"></div>

                <h1 className="text-4xl md:text-6xl font-bold px-8 py-4 text-foreground">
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
                <p className="text-base md:text-lg tracking-widest uppercase mt-4 px-8 text-muted-foreground">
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

          {/* Description - Bottom Left */}
          {sceneData.description && (
            <div
              className="absolute bottom-24 left-24 md:bottom-32 md:left-32 transition-opacity duration-300"
              style={{ opacity: phase1Opacity }}
            >
              <div className="flex items-start gap-4 max-w-xl">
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

      {/* Phase 2: Flip Words (30-100% scroll) */}
      {isPhase2 && sceneData.flipSentences.length > 0 && (
        <div
          className={`absolute transition-all duration-700 ${getPositionClasses(currentSentenceIndex)}`}
          style={{ opacity: phase2Opacity }}
          key={currentSentenceIndex} // Force re-render on position change
        >
          <div className="flex items-start gap-4 max-w-2xl">
            {/* Animated dot indicator */}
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

            {/* Flip words container */}
            <div className="relative">
              {/* Decorative line */}
              <div className="absolute -left-8 top-0 w-px h-full bg-gradient-to-b from-transparent via-primary/50 to-transparent" />

              <ScrollFlipWords
                sentences={sceneData.flipSentences}
                scrollProgress={flipWordsProgress}
                interval={sceneData.scrollTriggerInterval}
                className="text-2xl md:text-4xl font-medium text-foreground"
              />
            </div>
          </div>
        </div>
      )}

      {/* Scanning line effect for atmosphere */}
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
