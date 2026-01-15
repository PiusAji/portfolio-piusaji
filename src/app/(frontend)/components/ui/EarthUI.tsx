"use client";
import React, { useEffect, useState, useMemo, useRef } from "react";
import { motion, AnimatePresence, useSpring, MotionValue } from "framer-motion";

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
  const PHASE_3_START = 0.6;

  const isPhase1 = scrollProgress < PHASE_1_END;
  const isPhase2 =
    scrollProgress >= PHASE_2_START && scrollProgress < PHASE_2_END;
  const isPhase3 = scrollProgress >= PHASE_3_START;

  // Phase 1 opacity (fade out from 20-25%)
  const phase1Opacity = isPhase1
    ? scrollProgress < 0.2
      ? 1
      : Math.max(0, 1 - (scrollProgress - 0.2) / 0.05)
    : 0;

  // Phase 2 progress and opacity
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

  // Phase 3 opacity (fade in from 60-65%)
  const phase3Opacity = isPhase3
    ? Math.min(1, (scrollProgress - PHASE_3_START) / 0.05)
    : 0;

  // Featured project positions for Phase 2
  const featuredPositions = [
    { x: "20%", y: "25%" },
    { x: "70%", y: "40%" },
    { x: "25%", y: "70%" },
  ];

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
          {/* Heading - Top Left */}
          <div className="absolute top-24 left-24 md:top-32 md:left-32">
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
                <h1 className="text-5xl md:text-7xl font-bold text-foreground whitespace-nowrap">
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

          {/* Description - Bottom Left */}
          {sceneData.description && (
            <div className="absolute bottom-24 left-24 md:bottom-32 md:left-32">
              <div className="flex items-start gap-4 max-w-xl">
                <div className="flex-shrink-0 mt-1.5">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                </div>
                <p className="text-sm md:text-base leading-relaxed font-mono text-foreground/80">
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

          {/* Scanning line */}
          <div className="absolute inset-0 overflow-hidden opacity-20">
            <motion.div
              className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent"
              animate={{ y: ["0vh", "100vh"] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />
          </div>
        </div>
      )}

      {/* PHASE 2: Featured Projects Holographic Display */}
      {isPhase2 && featuredProjects.length > 0 && (
        <div
          className="fixed inset-0 pointer-events-none z-40"
          style={{ opacity: phase2Opacity }}
        >
          <AnimatePresence mode="wait">
            {featuredProjects.map((project, idx) => {
              if (idx !== currentFeaturedIndex) return null;

              const position =
                featuredPositions[idx % featuredPositions.length];

              return (
                <motion.div
                  key={project.id}
                  className="absolute pointer-events-auto cursor-pointer group"
                  style={{ left: position.x, top: position.y }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.8 }}
                  onClick={() => handleProjectClick(project.slug)}
                >
                  <div className="relative w-[400px]">
                    <div className="absolute inset-0 bg-primary/10 blur-2xl"></div>

                    <div className="relative bg-background/40 backdrop-blur-md border border-primary/30 group-hover:border-primary transition-all">
                      <div className="absolute -top-1 -left-1 w-8 h-8 border-t-2 border-l-2 border-primary"></div>
                      <div className="absolute -top-1 -right-1 w-8 h-8 border-t-2 border-r-2 border-primary"></div>
                      <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-2 border-l-2 border-primary"></div>
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-2 border-r-2 border-primary"></div>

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
                            <h3 className="text-xl font-bold text-foreground">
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
                              className="w-8 h-8 rounded-full bg-white p-1.5 border border-primary/20"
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

                      {/* View CTA - shows on hover */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/60">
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
            })}
          </AnimatePresence>
        </div>
      )}

      {/* PHASE 3: Hero Parallax Archive */}
      {isPhase3 && (
        <HeroParallaxArchive
          projects={allProjects}
          scrollProgress={scrollProgress}
          opacity={phase3Opacity}
          onProjectClick={handleProjectClick}
        />
      )}
    </>
  );
};

// Hero Parallax Archive Component for Phase 3
const HeroParallaxArchive: React.FC<{
  projects: Project[];
  scrollProgress: number;
  opacity: number;
  onProjectClick: (slug: string) => void;
}> = ({ projects, scrollProgress, opacity, onProjectClick }) => {
  const springConfig = { stiffness: 300, damping: 30, bounce: 100 };

  // Calculate progress within Phase 3 (60% to 100%)
  const phase3LocalProgress = Math.max(0, (scrollProgress - 0.6) / 0.4);

  // Horizontal movement - reduced to keep cards visible
  // Much smaller movement so cards don't slide off-screen
  const translateXValue = phase3LocalProgress * -200; // Subtle left movement
  const translateXReverseValue = phase3LocalProgress * 200; // Subtle right movement

  // Rotations and Y movement happen early, in first 20% of scroll [0, 0.2]
  const earlyProgress = Math.min(phase3LocalProgress / 0.2, 1);
  const rotateXValue = 15 - earlyProgress * 15; // 15 to 0
  const rotateZValue = 20 - earlyProgress * 20; // 20 to 0
  const translateYValue = -700 + earlyProgress * 1200; // -700 to 500
  const contentOpacityValue = 0.2 + earlyProgress * 0.8; // 0.2 to 1

  // Additional upward movement to reveal hidden rows (starts earlier and more aggressive)
  // This happens starting at 15% of phase3 and continues through the rest
  const revealProgress = Math.max(
    0,
    Math.min(1, (phase3LocalProgress - 0.15) / 0.6)
  );
  const revealYValue = -revealProgress * 1300; // Move up by 1300px - very aggressive upward movement

  // Header fade out after cards are straight (after 20% of phase3)
  const headerFadeProgress = Math.max(
    0,
    Math.min(1, (phase3LocalProgress - 0.2) / 0.15)
  );
  const headerOpacity = 1 - headerFadeProgress;

  // Create springs and update them
  const translateX = useSpring(0, springConfig);
  const translateXReverse = useSpring(0, springConfig);
  const rotateX = useSpring(15, springConfig);
  const rotateZ = useSpring(20, springConfig);
  const translateY = useSpring(-700, springConfig);
  const contentOpacity = useSpring(0.2, springConfig);
  const revealY = useSpring(0, springConfig);

  // Update springs when values change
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

  // Split projects into 3 rows with 3 cards per row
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
      {/* Header - Fixed position with simple fade out */}
      <motion.div
        className="absolute top-8 md:top-16 left-0 right-0 text-center z-50 pointer-events-none"
        style={{
          opacity: headerOpacity,
        }}
      >
        <div className="inline-block relative">
          <div className="absolute -top-2 -left-2 w-12 h-12 border-t-2 border-l-2 border-primary"></div>
          <div className="absolute -bottom-2 -right-2 w-12 h-12 border-b-2 border-r-2 border-primary"></div>
          <h2 className="text-3xl md:text-6xl font-bold text-foreground px-8 py-4">
            FULL MISSION LOG
          </h2>
        </div>
        <p className="text-sm md:text-base mt-2 md:mt-4 text-muted-foreground tracking-widest uppercase font-mono">
          {projects.length} DEPLOYMENTS RECORDED
        </p>
      </motion.div>

      {/* Parallax Rows Container */}
      <motion.div
        style={{
          rotateX,
          rotateZ,
          translateY,
          opacity: contentOpacity,
        }}
        className="absolute inset-0 flex flex-col justify-center items-center gap-12 md:gap-20 py-40"
      >
        <motion.div
          style={{ y: revealY }}
          className="flex flex-col gap-12 md:gap-20"
        >
          {/* First Row - moves left */}
          {firstRow.length > 0 && (
            <motion.div
              className="flex flex-row gap-10 md:gap-20"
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

          {/* Second Row - moves right */}
          {secondRow.length > 0 && (
            <motion.div
              className="flex flex-row-reverse gap-10 md:gap-20"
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

          {/* Third Row - moves left */}
          {thirdRow.length > 0 && (
            <motion.div
              className="flex flex-row gap-10 md:gap-20"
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

// Product Card Component styled for mission theme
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
        {/* Corner brackets */}
        <div className="absolute -top-1 -left-1 w-8 h-8 border-t-2 border-l-2 border-primary z-10"></div>
        <div className="absolute -top-1 -right-1 w-8 h-8 border-t-2 border-r-2 border-primary z-10"></div>
        <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-2 border-l-2 border-primary z-10"></div>
        <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-2 border-r-2 border-primary z-10"></div>

        {/* Image */}
        <img
          src={project.mainImage.cloudinaryUrl || project.mainImage.url}
          alt={project.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/product:scale-110"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent"></div>

        {/* Dark overlay on hover */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/product:opacity-100 transition-opacity duration-300"></div>

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
          <div className="relative mb-3">
            <div className="absolute left-0 top-0 w-1 h-full bg-primary"></div>
            <div className="pl-4">
              <h2 className="text-white text-xl md:text-2xl font-bold mb-1 line-clamp-2 group-hover/product:text-primary transition-colors">
                {project.title}
              </h2>
              <p className="text-muted-foreground text-sm font-mono">
                YEAR: {project.year}
              </p>
            </div>
          </div>

          {/* Tech stack icons */}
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

          {/* Status indicator */}
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
            <span className="text-xs text-primary/70 font-mono tracking-wider uppercase">
              MISSION ACTIVE
            </span>
          </div>

          {/* View CTA - shows on hover */}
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
