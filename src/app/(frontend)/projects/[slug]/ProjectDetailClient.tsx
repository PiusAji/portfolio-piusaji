"use client";
import React, { useEffect, useState, useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { useRouter } from "next/navigation";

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

interface ProjectDetailClientProps {
  project: {
    title: string;
    slug: string;
    year: number;
    description: string;
    mainImage: {
      url?: string;
      cloudinaryUrl?: string;
      alt?: string;
    };
    gallery?: Array<{
      image: {
        url?: string;
        cloudinaryUrl?: string;
      };
      caption?: string;
    }>;
    liveUrl?: string;
    githubUrl?: string;
    techStack: Array<{
      name: string;
      icon: {
        url?: string;
        cloudinaryUrl?: string;
      };
    }>;
    role: string;
    client?: string;
    duration?: string;
  };
}

const ProjectDetailClient: React.FC<ProjectDetailClientProps> = ({
  project,
}) => {
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Pre-compute random values for particles using lazy initializer
  const [particles] = useState(() =>
    Array.from({ length: 20 }).map(() => ({
      left: Math.random() * 100,
      top: Math.random() * 100,
      duration: 3 + Math.random() * 2,
      delay: Math.random() * 2,
    }))
  );

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const headerOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 0.3], [100, 0]);

  const getImageUrl = (image: { url?: string; cloudinaryUrl?: string }) => {
    return image.cloudinaryUrl || image.url || "";
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-black text-white overflow-x-hidden"
    >
      {/* Animated Grid Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]" />
        <motion.div
          className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-purple-500/5"
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{ duration: 20, repeat: Infinity, repeatType: "reverse" }}
        />
      </div>

      {/* Scanning Lines */}
      <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent"
          animate={{ y: ["0vh", "100vh"] }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute h-full w-[2px] bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent"
          animate={{ x: ["0vw", "100vw"] }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-20 container mx-auto px-6 py-12 max-w-7xl">
        {/* Header Section - Mission Classification */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-16"
        >
          <div className="relative inline-block">
            {/* Corner Brackets */}
            <div className="absolute -top-4 -left-4 w-16 h-16 border-t-2 border-l-2 border-cyan-400" />
            <div className="absolute -top-4 -right-4 w-16 h-16 border-t-2 border-r-2 border-cyan-400" />
            <div className="absolute -bottom-4 -left-4 w-16 h-16 border-b-2 border-l-2 border-cyan-400" />
            <div className="absolute -bottom-4 -right-4 w-16 h-16 border-b-2 border-r-2 border-cyan-400" />

            <div className="px-12 py-8 border border-cyan-400/30 bg-cyan-950/10 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-4 mb-4"
              >
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="text-xs tracking-[0.3em] text-cyan-400 font-mono">
                    CLASSIFIED MISSION FILE
                  </span>
                </div>
                <div className="h-4 w-px bg-cyan-400/30" />
                <span className="text-xs tracking-[0.2em] text-cyan-400/60 font-mono">
                  YEAR: {project.year}
                </span>
              </motion.div>

              <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 tracking-tight">
                <EncryptedText
                  text={project.title}
                  revealDelayMs={15}
                  encryptedClassName="text-muted-foreground"
                  revealedClassName="text-foreground"
                />
              </h1>

              <div className="flex flex-wrap gap-6 text-sm font-mono">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-400" />
                  <span className="text-gray-400">ROLE:</span>
                  <span className="text-white">{project.role}</span>
                </div>
                {project.client && (
                  <>
                    <div className="h-4 w-px bg-cyan-400/30" />
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-pink-400" />
                      <span className="text-gray-400">CLIENT:</span>
                      <span className="text-white">{project.client}</span>
                    </div>
                  </>
                )}
                {project.duration && (
                  <>
                    <div className="h-4 w-px bg-cyan-400/30" />
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-yellow-400" />
                      <span className="text-gray-400">DURATION:</span>
                      <span className="text-white">{project.duration}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Hero Image with Holographic Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative mb-20 group"
        >
          <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/20 blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-500" />

          <div className="relative border-2 border-cyan-400/40 overflow-hidden">
            {/* Corner Accents */}
            <div className="absolute top-0 left-0 w-20 h-20 border-t-4 border-l-4 border-cyan-400 z-10" />
            <div className="absolute top-0 right-0 w-20 h-20 border-t-4 border-r-4 border-cyan-400 z-10" />
            <div className="absolute bottom-0 left-0 w-20 h-20 border-b-4 border-l-4 border-cyan-400 z-10" />
            <div className="absolute bottom-0 right-0 w-20 h-20 border-b-4 border-r-4 border-cyan-400 z-10" />

            {/* Scanning Effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-b from-cyan-400/0 via-cyan-400/20 to-cyan-400/0 z-10"
              animate={{ y: ["-100%", "200%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />

            <img
              src={getImageUrl(project.mainImage)}
              alt={project.mainImage.alt || project.title}
              className="w-full h-auto object-cover aspect-video"
            />

            {/* Overlay Info */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-8 z-10">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-400 animate-pulse" />
                <span className="text-xs tracking-[0.2em] text-green-400 font-mono">
                  SYSTEM STATUS: OPERATIONAL
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Two Column Layout */}
        <div className="grid lg:grid-cols-3 gap-12 mb-20">
          {/* Left Column - Mission Brief */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="lg:col-span-2 space-y-12"
          >
            {/* Description Section */}
            <div className="relative">
              <div className="absolute -left-6 top-0 w-1 h-full bg-gradient-to-b from-cyan-400 via-purple-400 to-pink-400" />

              <div className="border border-cyan-400/30 bg-cyan-950/5 backdrop-blur-sm p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-[2px] bg-cyan-400" />
                  <h2 className="text-2xl font-bold text-cyan-400 font-mono tracking-wider">
                    MISSION BRIEF
                  </h2>
                  <div className="flex-1 h-[2px] bg-gradient-to-r from-cyan-400 to-transparent" />
                </div>

                <p className="text-gray-300 leading-relaxed text-lg">
                  {project.description}
                </p>
              </div>
            </div>

            {/* Gallery Section */}
            {project.gallery && project.gallery.length > 0 && (
              <div className="relative">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-[2px] bg-purple-400" />
                  <h2 className="text-2xl font-bold text-purple-400 font-mono tracking-wider">
                    VISUAL LOGS
                  </h2>
                  <div className="flex-1 h-[2px] bg-gradient-to-r from-purple-400 to-transparent" />
                </div>

                {/* Main Gallery Display */}
                <div className="relative mb-6 border-2 border-purple-400/40 overflow-hidden group">
                  <div className="absolute top-4 left-4 z-20 bg-black/80 border border-purple-400/50 px-4 py-2">
                    <span className="text-xs text-purple-400 font-mono tracking-wider">
                      LOG {activeGalleryIndex + 1} / {project.gallery.length}
                    </span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeGalleryIndex}
                      src={getImageUrl(
                        project.gallery[activeGalleryIndex].image
                      )}
                      alt={
                        project.gallery[activeGalleryIndex].caption ||
                        `Gallery ${activeGalleryIndex + 1}`
                      }
                      initial={{ opacity: 0, x: 100 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ duration: 0.5 }}
                      className="w-full aspect-video object-cover"
                    />
                  </AnimatePresence>

                  {project.gallery[activeGalleryIndex].caption && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/90 to-transparent p-4">
                      <p className="text-sm text-gray-300 font-mono">
                        {project.gallery[activeGalleryIndex].caption}
                      </p>
                    </div>
                  )}

                  {/* Navigation Arrows */}
                  {project.gallery.length > 1 && (
                    <>
                      <button
                        onClick={() =>
                          setActiveGalleryIndex((prev) =>
                            prev === 0 ? project.gallery!.length - 1 : prev - 1
                          )
                        }
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 border-2 border-purple-400 bg-black/80 hover:bg-purple-400/20 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <span className="text-purple-400 text-2xl">←</span>
                      </button>
                      <button
                        onClick={() =>
                          setActiveGalleryIndex((prev) =>
                            prev === project.gallery!.length - 1 ? 0 : prev + 1
                          )
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 border-2 border-purple-400 bg-black/80 hover:bg-purple-400/20 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <span className="text-purple-400 text-2xl">→</span>
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnail Strip */}
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {project.gallery.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveGalleryIndex(idx)}
                      className={`flex-shrink-0 w-32 h-24 border-2 transition-all ${
                        idx === activeGalleryIndex
                          ? "border-purple-400 opacity-100"
                          : "border-purple-400/30 opacity-50 hover:opacity-75"
                      }`}
                    >
                      <img
                        src={getImageUrl(item.image)}
                        alt={`Thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Right Column - Tech Stack & Actions */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="space-y-8"
          >
            {/* Tech Stack */}
            <div className="border border-cyan-400/30 bg-cyan-950/5 backdrop-blur-sm p-6">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-6 h-[2px] bg-cyan-400" />
                <h3 className="text-lg font-bold text-cyan-400 font-mono tracking-wider">
                  TECH ARSENAL
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {project.techStack.map((tech, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8 + idx * 0.1 }}
                    className="relative group hover:z-50"
                  >
                    <div className="aspect-square border-2 border-cyan-400/40 bg-white p-4 hover:border-cyan-400 transition-all hover:scale-110 relative overflow-hidden">
                      <div className="absolute inset-0 bg-cyan-400/0 group-hover:bg-cyan-400/10 transition-all" />
                      <img
                        src={getImageUrl(tech.icon)}
                        alt={tech.name}
                        className="w-full h-full object-contain relative z-10"
                      />
                    </div>
                    <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity bg-black border border-cyan-400 px-2 py-1 text-xs text-cyan-400 font-mono pointer-events-none">
                      {tech.name}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full border-2 border-cyan-400 bg-cyan-400/10 hover:bg-cyan-400/20 p-4 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-cyan-400 font-mono font-bold tracking-wider">
                      LAUNCH MISSION
                    </span>
                    <motion.span
                      className="text-cyan-400 text-xl"
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      →
                    </motion.span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-2 h-2 bg-green-400 animate-pulse" />
                    <span className="text-xs text-gray-400 font-mono">
                      LIVE DEPLOYMENT
                    </span>
                  </div>
                </a>
              )}

              <button
                onClick={() => router.back()}
                className="block w-full border-2 border-purple-400/50 bg-purple-400/5 hover:bg-purple-400/10 p-4 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-purple-400 font-mono font-bold tracking-wider">
                    RETURN TO BASE
                  </span>
                  <span className="text-purple-400 text-xl">↩</span>
                </div>
              </button>
            </div>

            {/* Mission Stats */}
            <div className="border border-pink-400/30 bg-pink-950/5 backdrop-blur-sm p-6">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-6 h-[2px] bg-pink-400" />
                <h3 className="text-lg font-bold text-pink-400 font-mono tracking-wider">
                  MISSION DATA
                </h3>
              </div>

              <div className="space-y-4 font-mono text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">STATUS:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <span className="text-green-400">OPERATIONAL</span>
                  </div>
                </div>
                <div className="h-px bg-pink-400/20" />
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">YEAR:</span>
                  <span className="text-white">{project.year}</span>
                </div>
                <div className="h-px bg-pink-400/20" />
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">TECH COUNT:</span>
                  <span className="text-white">{project.techStack.length}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="border-t-2 border-cyan-400/30 pt-8"
        >
          <div className="flex items-center justify-center gap-4 text-sm font-mono text-gray-400">
            <div className="w-2 h-2 bg-cyan-400 animate-pulse" />
            <span>END OF MISSION FILE</span>
            <div className="w-2 h-2 bg-cyan-400 animate-pulse" />
          </div>
        </motion.div>
      </div>

      {/* Floating Particles */}
      <div className="fixed inset-0 pointer-events-none z-5">
        {particles.map((particle, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400/30 rounded-full"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              delay: particle.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default ProjectDetailClient;
