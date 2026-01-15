"use client";
import React, { useEffect, useState, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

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

  // Navigate to project detail
  const handleProjectClick = (slug: string) => {
    window.open(`/projects/${slug}`, "_self");
  };

  return (
    <>
      {/* PHASE 1: Mission Briefing - SIMPLIFIED BORDERS */}
      {isPhase1 && (
        <div
          className="fixed inset-0 pointer-events-none z-40"
          style={{ opacity: phase1Opacity }}
        >
          {/* Heading - Top Left with only 2 corner borders */}
          <div className="absolute top-24 left-24 md:top-32 md:left-32">
            <div className="relative inline-block">
              {/* Only top-left and bottom-right borders */}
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

      {/* PHASE 2: Featured Projects Holographic Display - FIXED IMAGE COVER */}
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
                  className="absolute"
                  style={{ left: position.x, top: position.y }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.8 }}
                >
                  <div className="relative w-[400px]">
                    <div className="absolute inset-0 bg-primary/10 blur-2xl"></div>

                    <div className="relative bg-background/40 backdrop-blur-md border border-primary/30">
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
                        {/* FIXED IMAGE - aspect-video with proper fit */}
                        <div className="relative aspect-video overflow-hidden border border-primary/20 bg-background/20">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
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
                              {/* eslint-disable-next-line @next/next/no-img-element */}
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
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* PHASE 3: Full Archive Grid - FIXED SCROLLING with wheel event capture */}
      {isPhase3 && (
        <div
          className="fixed inset-0 z-40"
          style={{ opacity: phase3Opacity }}
          onWheel={(e) => {
            // Prevent the wheel event from bubbling up to parent
            e.stopPropagation();
          }}
        >
          {/* Scrollable container */}
          <div
            className="w-full h-full overflow-y-auto pointer-events-auto"
            style={{
              scrollbarGutter: "stable",
              overscrollBehavior: "contain",
            }}
          >
            <div className="min-h-screen p-8 md:p-16 pb-32">
              {/* Header */}
              <div className="mb-12 text-center">
                <div className="inline-block relative">
                  <div className="absolute -top-2 -left-2 w-12 h-12 border-t-2 border-l-2 border-primary"></div>
                  <div className="absolute -bottom-2 -right-2 w-12 h-12 border-b-2 border-r-2 border-primary"></div>
                  <h2 className="text-4xl md:text-6xl font-bold text-foreground px-8 py-4">
                    FULL MISSION LOG
                  </h2>
                </div>
                <p className="text-sm text-muted-foreground tracking-widest uppercase mt-4 font-mono">
                  {allProjects.length} DEPLOYMENTS RECORDED
                </p>
              </div>

              {/* Projects Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
                {allProjects.map((project, idx) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    index={idx}
                    onClick={() => handleProjectClick(project.slug)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Project Card Component - FIXED IMAGE COVER
const ProjectCard: React.FC<{
  project: Project;
  index: number;
  onClick: () => void;
}> = ({ project, index, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className="relative cursor-pointer group"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      {isHovered && (
        <div className="absolute inset-0 bg-primary/20 blur-xl -z-10"></div>
      )}

      <div className="relative bg-background/40 backdrop-blur-sm border border-primary/30 transition-all duration-300 hover:border-primary/60">
        <div className="absolute -top-1 -left-1 w-6 h-6 border-t-2 border-l-2 border-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div className="absolute -top-1 -right-1 w-6 h-6 border-t-2 border-r-2 border-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-2 border-l-2 border-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-2 border-r-2 border-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>

        <div className="p-4 space-y-3">
          {/* FIXED THUMBNAIL - proper aspect and fit */}
          <div className="relative aspect-video overflow-hidden border border-primary/20 bg-background/20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.mainImage.cloudinaryUrl || project.mainImage.url}
              alt={project.mainImage.alt || project.title}
              className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="text-foreground font-mono text-sm tracking-wider uppercase border border-primary px-4 py-2 bg-background/80">
                ACCESS DETAILS
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute left-0 top-0 w-1 h-full bg-primary opacity-50 group-hover:opacity-100 transition-opacity"></div>
            <div className="pl-3">
              <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                {project.title}
              </h3>
              <p className="text-xs text-muted-foreground font-mono">
                {project.year}
              </p>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            {project.techStack.slice(0, 4).map((tech, i) => (
              <div
                key={i}
                className="w-7 h-7 rounded-full bg-white p-1.5 border border-primary/20 group-hover:border-primary/40 transition-colors"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tech.icon.cloudinaryUrl || tech.icon.url}
                  alt={tech.name}
                  className="w-full h-full object-contain"
                />
              </div>
            ))}
            {project.techStack.length > 4 && (
              <div className="w-7 h-7 rounded-full bg-background/60 p-1.5 border border-primary/20 flex items-center justify-center">
                <span className="text-[10px] text-muted-foreground font-mono">
                  +{project.techStack.length - 4}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default EarthUI;
