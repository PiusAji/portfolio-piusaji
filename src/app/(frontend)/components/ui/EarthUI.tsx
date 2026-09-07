"use client";
import React, { useEffect, useState, useMemo, useRef } from "react";
import { motion, AnimatePresence, useSpring } from "framer-motion";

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

// Encrypted text component
const EncryptedText: React.FC<{
  text: string;
  revealDelayMs?: number;
  encryptedClassName?: string;
  revealedClassName?: string;
}> = ({
  text,
  revealDelayMs = 20,
  encryptedClassName = "",
  revealedClassName = "",
}) => {
  const [displayText, setDisplayText] = useState("");
  const chars = "!@#$%^&*()_+-=[]{}|;:,.<>?";

  useEffect(() => {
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

interface Project {
  id: string;
  title: string;
  slug: string;
  year: number;
  mainImage: {
    url?: string;
    cloudinaryUrl?: string;
    alt?: string;
  };
  techStack: Array<{
    name: string;
    icon: {
      url?: string;
      cloudinaryUrl?: string;
    };
  }>;
  featured: boolean;
}

interface EarthUIProps {
  initialData: any;
  allProjects: Project[];
  scrollProgress: number;
}

export const EarthUI: React.FC<EarthUIProps> = ({
  initialData,
  allProjects,
  scrollProgress,
}) => {
  const lastLogRef = useRef(0);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Process scene data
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

    return {
      heading: scene.heading,
      subheading: scene.subheading || "",
      description,
    };
  }, [initialData]);

  // Separate featured and all projects
  const featuredProjects = useMemo(() => {
    return allProjects.filter((p) => p.featured).slice(0, 3);
  }, [allProjects]);

  // Debug logging
  useEffect(() => {
    const logThreshold = Math.floor(scrollProgress * 20);
    if (logThreshold !== lastLogRef.current) {
      console.log(`🌍 Earth: ${Math.round(scrollProgress * 100)}%`);
      lastLogRef.current = logThreshold;
    }
  }, [scrollProgress]);

  // Navigate to project detail in new tab
  const handleProjectClick = (slug: string) => {
    window.open(`/projects/${slug}`, "_blank");
  };

  if (!sceneData) return null;

  // Phase calculations
  const PHASE_1_END = 0.25;
  const PHASE_2_START = 0.25;
  const PHASE_2_END = 0.6;
  const PHASE_3_START = isMobile ? 0.25 : 0.6;

  const isPhase1 = scrollProgress < PHASE_1_END;
  const isPhase2 =
    !isMobile &&
    scrollProgress >= PHASE_2_START &&
    scrollProgress < PHASE_2_END;
  const isPhase3 = scrollProgress >= PHASE_3_START;

  // Phase 1 opacity (fade out from 20-25%)
  const phase1Opacity = isPhase1
    ? scrollProgress < 0.2
      ? 1
      : Math.max(0, 1 - (scrollProgress - 0.2) / 0.05)
    : 0;

  // Phase 2 progress and opacity (desktop only)
  const phase2Progress = isPhase2
    ? (scrollProgress - PHASE_2_START) / (PHASE_2_END - PHASE_2_START)
    : 0;
  const phase2Opacity = isPhase2
    ? scrollProgress < PHASE_2_START + 0.05
      ? (scrollProgress - PHASE_2_START) / 0.05
      : scrollProgress > PHASE_2_END - 0.05
        ? Math.max(0, 1 - (scrollProgress - (PHASE_2_END - 0.05)) / 0.05)
        : 1
    : 0;

  // Phase 3 opacity
  const phase3Opacity = isPhase3
    ? Math.min(1, (scrollProgress - PHASE_3_START) / 0.05)
    : 0;

  // Current featured project index
  const currentFeaturedIndex = Math.min(
    Math.floor(phase2Progress * featuredProjects.length * 1.5),
    featuredProjects.length - 1
  );

  return (
    <>
      {/* PHASE 1: Mission Briefing */}
      {isPhase1 && (
        <div
          className="fixed inset-0 pointer-events-none z-40"
          style={{ opacity: phase1Opacity }}
        >
          {/* DESKTOP & MOBILE CODE - UNCHANGED FROM YOUR ORIGINAL */}
          {!isMobile && (
            <>
              <div className="absolute top-32 left-32">
                <div className="relative inline-block">
                  <div className="absolute -top-2 -left-2 w-12 h-12 border-t-2 border-l-2 border-primary"></div>
                  <div className="absolute -bottom-2 -right-2 w-12 h-12 border-b-2 border-r-2 border-primary"></div>
                  <div className="px-8 py-6 space-y-2">
                    {sceneData.subheading && (
                      <p className="text-sm tracking-[0.3em] text-muted-foreground uppercase">
                        <EncryptedText
                          text={sceneData.subheading}
                          revealDelayMs={20}
                          encryptedClassName="text-muted-foreground/30"
                          revealedClassName="text-muted-foreground"
                        />
                      </p>
                    )}
                    <h1 className="text-7xl font-bold text-foreground whitespace-nowrap">
                      <EncryptedText
                        text={sceneData.heading}
                        revealDelayMs={15}
                        encryptedClassName="text-muted-foreground"
                        revealedClassName="text-foreground"
                      />
                    </h1>
                  </div>
                </div>
              </div>
              {sceneData.description && (
                <div className="absolute bottom-32 left-32">
                  <div className="flex items-start gap-4 max-w-xl">
                    <div className="flex-shrink-0 mt-1.5">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                    </div>
                    <p className="text-base leading-relaxed font-mono text-foreground/80">
                      <EncryptedText
                        text={sceneData.description}
                        revealDelayMs={20}
                        encryptedClassName="text-muted-foreground/30"
                        revealedClassName="text-foreground/80"
                      />
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
          {isMobile && (
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
              <div className="relative inline-block text-center max-w-full">
                <div className="absolute -top-2 -left-2 w-8 h-8 border-t-2 border-l-2 border-primary"></div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-2 border-r-2 border-primary"></div>
                <div className="px-6 py-4 space-y-2">
                  {sceneData.subheading && (
                    <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
                      <EncryptedText
                        text={sceneData.subheading}
                        revealDelayMs={20}
                        encryptedClassName="text-muted-foreground/30"
                        revealedClassName="text-muted-foreground"
                      />
                    </p>
                  )}
                  <h1 className="text-3xl font-bold text-foreground break-words">
                    <EncryptedText
                      text={sceneData.heading}
                      revealDelayMs={15}
                      encryptedClassName="text-muted-foreground"
                      revealedClassName="text-foreground"
                    />
                  </h1>
                </div>
              </div>
              {sceneData.description && (
                <div className="mt-8 max-w-md">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1.5">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                    </div>
                    <p className="text-sm leading-relaxed font-mono text-foreground/80 text-left">
                      <EncryptedText
                        text={sceneData.description}
                        revealDelayMs={20}
                        encryptedClassName="text-muted-foreground/30"
                        revealedClassName="text-foreground/80"
                      />
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
          {!isMobile && (
            <div className="absolute inset-0 overflow-hidden opacity-20">
              <motion.div
                className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent"
                animate={{ y: ["0vh", "100vh"] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              />
            </div>
          )}
        </div>
      )}

      {/* PHASE 2 & 3 - I'll continue in next message */}
      {/* PHASE 2: Featured Projects */}
      {isPhase2 && featuredProjects.length > 0 && (
        <div
          className="fixed inset-0 pointer-events-none z-40"
          style={{ opacity: phase2Opacity }}
        >
          <AnimatePresence mode="wait">
            {featuredProjects.map((project, idx) => {
              if (idx !== currentFeaturedIndex) return null;
              return (
                <motion.div
                  key={project.id}
                  className={`absolute pointer-events-auto cursor-pointer group ${
                    isMobile
                      ? "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                      : ""
                  }`}
                  style={
                    !isMobile
                      ? {
                          left: ["20%", "70%", "25%"][idx % 3],
                          top: ["25%", "40%", "70%"][idx % 3],
                        }
                      : {}
                  }
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: -20 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  onClick={() => handleProjectClick(project.slug)}
                >
                  <div
                    className={`relative ${isMobile ? "w-[90vw] max-w-[350px]" : "w-[400px]"}`}
                  >
                    <div className="absolute inset-0 bg-primary/10 blur-2xl"></div>
                    <div className="relative bg-background/40 backdrop-blur-md border border-primary/30 group-hover:border-primary transition-all">
                      <div className="absolute -top-1 -left-1 w-6 h-6 border-t-2 border-l-2 border-primary"></div>
                      <div className="absolute -top-1 -right-1 w-6 h-6 border-t-2 border-r-2 border-primary"></div>
                      <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-2 border-l-2 border-primary"></div>
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-2 border-r-2 border-primary"></div>
                      {!isMobile && (
                        <div className="absolute inset-0 overflow-hidden">
                          <motion.div
                            className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent"
                            animate={{ y: ["0%", "100%"] }}
                            transition={{
                              duration: 3,
                              repeat: Infinity,
                              ease: "linear",
                            }}
                          />
                        </div>
                      )}
                      <div className="p-4 space-y-3">
                        <div className="relative aspect-video overflow-hidden border border-primary/20 bg-background/20">
                          <img
                            src={
                              project.mainImage.cloudinaryUrl ||
                              project.mainImage.url
                            }
                            alt={project.mainImage.alt || project.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent"></div>
                        </div>
                        <div className="relative">
                          <div className="absolute left-0 top-0 w-1 h-full bg-primary"></div>
                          <div className="pl-4">
                            <h3 className="text-lg md:text-xl font-bold text-foreground line-clamp-2">
                              {project.title}
                            </h3>
                            <p className="text-xs text-muted-foreground font-mono">
                              {project.year}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          {project.techStack.slice(0, 5).map((tech, i) => (
                            <div
                              key={i}
                              className="w-7 h-7 rounded-full bg-white p-1.5 border border-primary/20"
                            >
                              <img
                                src={tech.icon.cloudinaryUrl || tech.icon.url}
                                alt={tech.name}
                                className="w-full h-full object-contain"
                              />
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                          <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                          <span className="text-xs text-primary/60 font-mono tracking-wider">
                            MISSION FILE #{idx + 1}
                          </span>
                        </div>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/60">
                        <div className="border-2 border-primary px-4 py-2 bg-background/90 backdrop-blur-sm">
                          <span className="text-foreground font-mono text-sm md:text-base tracking-wider uppercase font-bold">
                            VIEW MISSION
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* PHASE 3: Project Archive */}
      {isPhase3 && (
        <>
          {!isMobile ? (
            <HeroParallaxArchive
              projects={allProjects}
              scrollProgress={scrollProgress}
              opacity={phase3Opacity}
              onProjectClick={handleProjectClick}
            />
          ) : (
            <MobileProjectList
              projects={allProjects}
              scrollProgress={scrollProgress}
              opacity={phase3Opacity}
              onProjectClick={handleProjectClick}
            />
          )}
        </>
      )}
    </>
  );
};

// Mobile Project List - WITH SMOOTH LERP
const MobileProjectList: React.FC<{
  projects: Project[];
  scrollProgress: number;
  opacity: number;
  onProjectClick: (slug: string) => void;
}> = ({ projects, scrollProgress, opacity, onProjectClick }) => {
  const [smoothScrollOffset, setSmoothScrollOffset] = useState(0);

  const PHASE_3_START = 0.25;
  const FADE_IN_DURATION = 0.05;

  const phase3Progress =
    scrollProgress >= PHASE_3_START
      ? (scrollProgress - PHASE_3_START) / (1 - PHASE_3_START)
      : 0;

  const headerOpacity =
    phase3Progress < 0.05 ? 1 : Math.max(0, 1 - (phase3Progress - 0.05) / 0.03);

  const scrollProgress_normalized =
    phase3Progress <= FADE_IN_DURATION
      ? 0
      : Math.min(
          (phase3Progress - FADE_IN_DURATION) / (1 - FADE_IN_DURATION),
          1
        );

  const cardWidth = window.innerWidth * 0.85;
  const gap = 24;
  const totalWidth = (cardWidth + gap) * projects.length;
  const maxScroll = totalWidth - cardWidth;

  const scrollMultiplier = 2.5;
  const targetScrollOffset = Math.min(
    scrollProgress_normalized * maxScroll * scrollMultiplier,
    maxScroll
  );

  // SMOOTH LERP ANIMATION
  useEffect(() => {
    let animationFrameId: number;

    const animate = () => {
      setSmoothScrollOffset((current) => {
        const diff = targetScrollOffset - current;
        const lerpFactor = 0.05;

        // Much smaller snap threshold to avoid visible snapping
        // Use 0.05 or even 0.01 for ultra-smooth
        if (Math.abs(diff) < 0.05) {
          return targetScrollOffset;
        }

        return current + diff * lerpFactor;
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrameId);
  }, [targetScrollOffset]);

  const currentCardIndex = Math.min(
    Math.floor(smoothScrollOffset / (cardWidth + gap)),
    projects.length - 1
  );

  return (
    <div
      className="fixed inset-0 z-40 pointer-events-none overflow-hidden"
      style={{ opacity }}
    >
      <div
        className="absolute top-8 left-0 right-0 text-center z-50 px-4 pointer-events-none"
        style={{ opacity: headerOpacity }}
      >
        <div className="inline-block relative">
          <div className="absolute -top-2 -left-2 w-8 h-8 border-t-2 border-l-2 border-primary"></div>
          <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-2 border-r-2 border-primary"></div>
          <h2 className="text-2xl font-bold text-foreground px-6 py-3">
            FULL MISSION LOG
          </h2>
        </div>
        <p className="text-xs mt-2 text-muted-foreground tracking-widest uppercase font-mono">
          {projects.length} DEPLOYMENTS
        </p>
      </div>

      <div className="absolute inset-0 flex items-center pointer-events-auto overflow-hidden">
        <div
          className="flex gap-6 pl-[7.5vw]"
          style={{
            transform: `translateX(-${smoothScrollOffset}px)`,
          }}
        >
          {projects.map((project, idx) => (
            <div
              key={project.id}
              className="shrink-0 cursor-pointer"
              style={{ width: `${cardWidth}px` }}
              onClick={() => onProjectClick(project.slug)}
            >
              <div className="relative h-[480px] w-full overflow-hidden bg-background/60 backdrop-blur-md border-2 border-primary/40 hover:border-primary transition-all">
                <div className="absolute -top-1 -left-1 w-8 h-8 border-t-2 border-l-2 border-primary z-10"></div>
                <div className="absolute -top-1 -right-1 w-8 h-8 border-t-2 border-r-2 border-primary z-10"></div>
                <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-2 border-l-2 border-primary z-10"></div>
                <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-2 border-r-2 border-primary z-10"></div>

                <div className="relative h-3/5 w-full overflow-hidden border-b border-primary/20">
                  <img
                    src={
                      project.mainImage.cloudinaryUrl || project.mainImage.url
                    }
                    alt={project.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent"></div>
                </div>

                <div className="p-5 space-y-3">
                  <div className="relative">
                    <div className="absolute left-0 top-0 w-1 h-full bg-primary"></div>
                    <div className="pl-4">
                      <h2 className="text-white text-xl font-bold mb-1 line-clamp-2">
                        {project.title}
                      </h2>
                      <p className="text-muted-foreground text-sm font-mono">
                        YEAR: {project.year}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    {project.techStack.slice(0, 6).map((tech, i) => (
                      <div
                        key={i}
                        className="w-9 h-9 rounded-full bg-white p-2 border border-primary/30"
                      >
                        <img
                          src={tech.icon.cloudinaryUrl || tech.icon.url}
                          alt={tech.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ))}
                    {project.techStack.length > 6 && (
                      <div className="w-9 h-9 rounded-full bg-background/80 border border-primary/30 flex items-center justify-center">
                        <span className="text-xs text-primary font-mono font-bold">
                          +{project.techStack.length - 6}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                    <span className="text-xs text-primary/70 font-mono tracking-wider uppercase">
                      MISSION FILE #{idx + 1}
                    </span>
                  </div>

                  <div className="pt-2 text-center">
                    <div className="inline-block border border-primary/40 px-4 py-2">
                      <span className="text-primary/60 font-mono text-xs tracking-wider uppercase">
                        TAP TO VIEW
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-2 z-50 pointer-events-none">
        {projects.map((_, idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === currentCardIndex
                ? "w-8 bg-primary"
                : idx < currentCardIndex
                  ? "w-1.5 bg-primary/60"
                  : "w-1.5 bg-primary/20"
            }`}
          />
        ))}
      </div>

      <div className="absolute top-1/2 right-4 -translate-y-1/2 flex flex-col gap-1 z-50 pointer-events-none">
        <div className="text-xs text-primary/60 font-mono">
          {currentCardIndex + 1}/{projects.length}
        </div>
      </div>
    </div>
  );
};

// Desktop Hero Parallax (unchanged for desktop)
const HeroParallaxArchive: React.FC<{
  projects: Project[];
  scrollProgress: number;
  opacity: number;
  onProjectClick: (slug: string) => void;
}> = ({ projects, scrollProgress, opacity, onProjectClick }) => {
  const springConfig = { stiffness: 300, damping: 30, bounce: 100 };

  const phase3LocalProgress = Math.max(0, (scrollProgress - 0.6) / 0.4);

  const translateXValue = phase3LocalProgress * -200;
  const translateXReverseValue = phase3LocalProgress * 200;

  const earlyProgress = Math.min(phase3LocalProgress / 0.2, 1);
  const rotateXValue = 15 - earlyProgress * 15;
  const rotateZValue = 20 - earlyProgress * 20;
  const translateYValue = -700 + earlyProgress * 1200;
  const contentOpacityValue = 0.2 + earlyProgress * 0.8;

  const revealProgress = Math.max(
    0,
    Math.min(1, (phase3LocalProgress - 0.15) / 0.6)
  );
  const revealYValue = -revealProgress * 1300;

  const headerFadeProgress = Math.max(
    0,
    Math.min(1, (phase3LocalProgress - 0.2) / 0.15)
  );
  const headerOpacity = 1 - headerFadeProgress;

  const translateX = useSpring(0, springConfig);
  const translateXReverse = useSpring(0, springConfig);
  const rotateX = useSpring(15, springConfig);
  const rotateZ = useSpring(20, springConfig);
  const translateY = useSpring(-700, springConfig);
  const contentOpacity = useSpring(0.2, springConfig);
  const revealY = useSpring(0, springConfig);

  useEffect(() => {
    translateX.set(translateXValue);
    translateXReverse.set(translateXReverseValue);
    rotateX.set(rotateXValue);
    rotateZ.set(rotateZValue);
    translateY.set(translateYValue);
    contentOpacity.set(contentOpacityValue);
    revealY.set(revealYValue);
  }, [
    translateXValue,
    translateXReverseValue,
    rotateXValue,
    rotateZValue,
    translateYValue,
    contentOpacityValue,
    revealYValue,
    translateX,
    translateXReverse,
    rotateX,
    rotateZ,
    translateY,
    contentOpacity,
    revealY,
  ]);

  const firstRow = projects.slice(0, 3);
  const secondRow = projects.slice(3, 6);
  const thirdRow = projects.slice(6, 9);

  return (
    <div
      className="fixed inset-0 z-40 pointer-events-none"
      style={{
        opacity,
        perspective: "1000px",
      }}
    >
      <motion.div
        className="absolute top-16 left-0 right-0 text-center z-50 pointer-events-none"
        style={{
          opacity: headerOpacity,
        }}
      >
        <div className="inline-block relative">
          <div className="absolute -top-2 -left-2 w-12 h-12 border-t-2 border-l-2 border-primary"></div>
          <div className="absolute -bottom-2 -right-2 w-12 h-12 border-b-2 border-r-2 border-primary"></div>
          <h2 className="text-6xl font-bold text-foreground px-8 py-4">
            FULL MISSION LOG
          </h2>
        </div>
        <p className="text-base mt-4 text-muted-foreground tracking-widest uppercase font-mono">
          {projects.length} DEPLOYMENTS RECORDED
        </p>
      </motion.div>

      <motion.div
        style={{
          rotateX,
          rotateZ,
          translateY,
          opacity: contentOpacity,
        }}
        className="absolute inset-0 flex flex-col justify-center items-center gap-20 py-40"
      >
        <motion.div style={{ y: revealY }} className="flex flex-col gap-20">
          {firstRow.length > 0 && (
            <motion.div
              className="flex flex-row gap-20"
              style={{ x: translateXReverse }}
            >
              {firstRow.map((project) => (
                <ProductCard
                  key={project.id}
                  project={project}
                  onClick={() => onProjectClick(project.slug)}
                />
              ))}
            </motion.div>
          )}

          {secondRow.length > 0 && (
            <motion.div
              className="flex flex-row-reverse gap-20"
              style={{ x: translateX }}
            >
              {secondRow.map((project) => (
                <ProductCard
                  key={project.id}
                  project={project}
                  onClick={() => onProjectClick(project.slug)}
                />
              ))}
            </motion.div>
          )}

          {thirdRow.length > 0 && (
            <motion.div
              className="flex flex-row gap-20"
              style={{ x: translateXReverse }}
            >
              {thirdRow.map((project) => (
                <ProductCard
                  key={project.id}
                  project={project}
                  onClick={() => onProjectClick(project.slug)}
                />
              ))}
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};

const ProductCard: React.FC<{
  project: Project;
  onClick: () => void;
}> = ({ project, onClick }) => {
  return (
    <motion.div
      whileHover={{ y: -20, scale: 1.05 }}
      className="group/product h-80 w-[28rem] relative shrink-0 pointer-events-auto cursor-pointer"
      onClick={onClick}
    >
      <div className="relative h-full w-full overflow-hidden bg-background/60 backdrop-blur-md border-2 border-primary/40 group-hover/product:border-primary transition-all">
        <div className="absolute -top-1 -left-1 w-8 h-8 border-t-2 border-l-2 border-primary z-10"></div>
        <div className="absolute -top-1 -right-1 w-8 h-8 border-t-2 border-r-2 border-primary z-10"></div>
        <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-2 border-l-2 border-primary z-10"></div>
        <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-2 border-r-2 border-primary z-10"></div>

        <img
          src={project.mainImage.cloudinaryUrl || project.mainImage.url}
          alt={project.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/product:scale-110"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent"></div>

        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/product:opacity-100 transition-opacity duration-300"></div>

        <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
          <div className="relative mb-3">
            <div className="absolute left-0 top-0 w-1 h-full bg-primary"></div>
            <div className="pl-4">
              <h2 className="text-white text-2xl font-bold mb-1 line-clamp-2 group-hover/product:text-primary transition-colors">
                {project.title}
              </h2>
              <p className="text-muted-foreground text-sm font-mono">
                YEAR: {project.year}
              </p>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap mb-3">
            {project.techStack.slice(0, 5).map((tech, i) => (
              <div
                key={i}
                className="w-8 h-8 rounded-full bg-white p-1.5 border border-primary/30 group-hover/product:border-primary transition-colors"
              >
                <img
                  src={tech.icon.cloudinaryUrl || tech.icon.url}
                  alt={tech.name}
                  className="w-full h-full object-contain"
                />
              </div>
            ))}
            {project.techStack.length > 5 && (
              <div className="w-8 h-8 rounded-full bg-background/80 border border-primary/30 flex items-center justify-center">
                <span className="text-xs text-primary font-mono font-bold">
                  +{project.techStack.length - 5}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
            <span className="text-xs text-primary/70 font-mono tracking-wider uppercase">
              MISSION ACTIVE
            </span>
          </div>

          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/product:opacity-100 transition-opacity">
            <div className="border-2 border-primary px-6 py-3 bg-background/90 backdrop-blur-sm">
              <span className="text-foreground font-mono text-base tracking-wider uppercase font-bold">
                VIEW MISSION
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default EarthUI;
