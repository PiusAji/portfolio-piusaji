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
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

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

  // Animation variants for desktop
  const fadeInUp = {
    initial: { opacity: 0, y: 50 },
    animate: { opacity: 1, y: 0 },
  };

  const fadeInLeft = {
    initial: { opacity: 0, x: -50 },
    animate: { opacity: 1, x: 0 },
  };

  const fadeInRight = {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-black text-white overflow-x-hidden"
    >
      {/* Animated Grid Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] md:bg-[size:50px_50px] bg-[size:30px_30px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]" />
        {!isMobile && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-purple-500/5"
            animate={{
              backgroundPosition: ["0% 0%", "100% 100%"],
            }}
            transition={{ duration: 20, repeat: Infinity, repeatType: "reverse" }}
          />
        )}
      </div>

      {/* Scanning Lines - CSS animation on mobile */}
      <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
        {isMobile ? (
          <>
            <div className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-primary/30 to-transparent animate-scan-vertical" />
            <div className="absolute h-full w-[2px] bg-gradient-to-b from-transparent via-primary/20 to-transparent animate-scan-horizontal" />
          </>
        ) : (
          <>
            <motion.div
              className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-primary/30 to-transparent"
              animate={{ y: ["0vh", "100vh"] }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              className="absolute h-full w-[2px] bg-gradient-to-b from-transparent via-primary/20 to-transparent"
              animate={{ x: ["0vw", "100vw"] }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            />
          </>
        )}
      </div>

      {/* Main Content */}
      <div className="relative z-20 container mx-auto px-4 md:px-6 py-8 md:py-12 max-w-7xl">
        {/* Header Section - Mission Classification */}
        <motion.div
          {...(isMobile ? {} : fadeInUp)}
          transition={{ duration: 0.8 }}
          className={isMobile ? 'animate-fade-in mb-12 md:mb-16' : 'mb-16'}
        >
          <div className="relative inline-block w-full">
            {/* Corner Brackets - smaller on mobile */}
            <div className="absolute -top-2 md:-top-4 -left-2 md:-left-4 w-8 h-8 md:w-16 md:h-16 border-t-2 border-l-2 border-primary" />
            <div className="absolute -top-2 md:-top-4 -right-2 md:-right-4 w-8 h-8 md:w-16 md:h-16 border-t-2 border-r-2 border-primary" />
            <div className="absolute -bottom-2 md:-bottom-4 -left-2 md:-left-4 w-8 h-8 md:w-16 md:h-16 border-b-2 border-l-2 border-primary" />
            <div className="absolute -bottom-2 md:-bottom-4 -right-2 md:-right-4 w-8 h-8 md:w-16 md:h-16 border-b-2 border-r-2 border-primary" />

            <div className="px-4 md:px-12 py-4 md:py-8 border border-primary/30 bg-primary/5 backdrop-blur-sm">
              <motion.div
                {...(isMobile ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 } })}
                transition={{ delay: 0.3 }}
                className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-3 md:mb-4 ${isMobile ? 'animate-fade-in' : ''}`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-primary animate-pulse" />
                  <span className="text-[0.6rem] md:text-xs tracking-[0.2em] md:tracking-[0.3em] text-primary font-mono">
                    CLASSIFIED MISSION FILE
                  </span>
                </div>
                <div className="hidden sm:block h-4 w-px bg-primary/30" />
                <span className="text-[0.6rem] md:text-xs tracking-[0.15em] md:tracking-[0.2em] text-primary/60 font-mono">
                  YEAR: {project.year}
                </span>
              </motion.div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-3 md:mb-4 tracking-tight break-words">
                <EncryptedText
                  text={project.title}
                  revealDelayMs={15}
                  encryptedClassName="text-muted-foreground"
                  revealedClassName="text-foreground"
                />
              </h1>

              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-6 text-xs md:text-sm font-mono">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-purple-400" />
                  <span className="text-gray-400">ROLE:</span>
                  <span className="text-white">{project.role}</span>
                </div>
                {project.client && (
                  <>
                    <div className="hidden sm:block h-4 w-px bg-primary/30" />
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-pink-400" />
                      <span className="text-gray-400">CLIENT:</span>
                      <span className="text-white">{project.client}</span>
                    </div>
                  </>
                )}
                {project.duration && (
                  <>
                    <div className="hidden sm:block h-4 w-px bg-primary/30" />
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-yellow-400" />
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
          {...(isMobile ? {} : { initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 } })}
          transition={{ duration: 0.8, delay: 0.2 }}
          className={`relative mb-12 md:mb-20 group ${isMobile ? 'animate-fade-in-scale' : ''}`}
        >
          <div className="absolute -inset-2 md:-inset-4 bg-gradient-to-r from-primary/20 via-purple-500/20 to-pink-500/20 blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Corner Accents - moved outside overflow-hidden - smaller on mobile */}
          <div className="absolute top-0 left-0 w-10 h-10 md:w-20 md:h-20 border-t-4 border-l-4 border-primary z-20" />
          <div className="absolute top-0 right-0 w-10 h-10 md:w-20 md:h-20 border-t-4 border-r-4 border-primary z-20" />
          <div className="absolute bottom-0 left-0 w-10 h-10 md:w-20 md:h-20 border-b-4 border-l-4 border-primary z-20" />
          <div className="absolute bottom-0 right-0 w-10 h-10 md:w-20 md:h-20 border-b-4 border-r-4 border-primary z-20" />

          <div className="relative border-2 border-primary/40 overflow-hidden">
            {/* Scanning Effect */}
            {isMobile ? (
              <div className="absolute inset-0 bg-gradient-to-b from-primary/0 via-primary/20 to-primary/0 z-10 animate-scan-image" />
            ) : (
              <motion.div
                className="absolute inset-0 bg-gradient-to-b from-primary/0 via-primary/20 to-primary/0 z-10"
                animate={{ y: ["-100%", "200%"] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              />
            )}

            <img
              src={getImageUrl(project.mainImage)}
              alt={project.mainImage.alt || project.title}
              className="w-full h-auto object-cover aspect-video"
            />

            {/* Overlay Info */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-4 md:p-8 z-10">
              <div className="flex items-center gap-2 md:gap-3">
                <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-green-400 animate-pulse" />
                <span className="text-[0.6rem] md:text-xs tracking-[0.15em] md:tracking-[0.2em] text-green-400 font-mono">
                  SYSTEM STATUS: OPERATIONAL
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Two Column Layout */}
        <div className="grid lg:grid-cols-3 gap-8 md:gap-12 mb-12 md:mb-20">
          {/* Left Column - Mission Brief */}
          <motion.div
            {...(isMobile ? {} : fadeInLeft)}
            transition={{ duration: 0.8, delay: 0.4 }}
            className={`lg:col-span-2 space-y-8 md:space-y-12 ${isMobile ? 'animate-fade-in-left' : ''}`}
          >
            {/* Description Section */}
            <div className="relative">
              <div className="absolute -left-3 md:-left-6 top-0 w-0.5 md:w-1 h-full bg-gradient-to-b from-primary via-purple-400 to-pink-400" />

              <div className="border border-primary/30 bg-primary/5 backdrop-blur-sm p-4 md:p-8">
                <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
                  <div className="w-4 md:w-8 h-[2px] bg-primary" />
                  <h2 className="text-lg md:text-2xl font-bold text-primary font-mono tracking-wider">
                    MISSION BRIEF
                  </h2>
                  <div className="flex-1 h-[2px] bg-gradient-to-r from-primary to-transparent" />
                </div>

                <p className="text-sm md:text-base lg:text-lg text-gray-300 leading-relaxed">
                  {project.description}
                </p>
              </div>
            </div>

            {/* Gallery Section */}
            {project.gallery && project.gallery.length > 0 && (
              <div className="relative">
                <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
                  <div className="w-4 md:w-8 h-[2px] bg-purple-400" />
                  <h2 className="text-lg md:text-2xl font-bold text-purple-400 font-mono tracking-wider">
                    VISUAL LOGS
                  </h2>
                  <div className="flex-1 h-[2px] bg-gradient-to-r from-purple-400 to-transparent" />
                </div>

                {/* Main Gallery Display */}
                <div className="relative mb-4 md:mb-6 border-2 border-purple-400/40 overflow-hidden group">
                  <div className="absolute top-2 left-2 md:top-4 md:left-4 z-20 bg-black/80 border border-purple-400/50 px-2 md:px-4 py-1 md:py-2">
                    <span className="text-[0.6rem] md:text-xs text-purple-400 font-mono tracking-wider">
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
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/90 to-transparent p-3 md:p-4">
                      <p className="text-xs md:text-sm text-gray-300 font-mono">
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
                        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 w-8 h-8 md:w-12 md:h-12 border-2 border-purple-400 bg-black/80 hover:bg-purple-400/20 transition-all opacity-100 md:opacity-0 group-hover:opacity-100"
                      >
                        <span className="text-purple-400 text-lg md:text-2xl">←</span>
                      </button>
                      <button
                        onClick={() =>
                          setActiveGalleryIndex((prev) =>
                            prev === project.gallery!.length - 1 ? 0 : prev + 1
                          )
                        }
                        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 w-8 h-8 md:w-12 md:h-12 border-2 border-purple-400 bg-black/80 hover:bg-purple-400/20 transition-all opacity-100 md:opacity-0 group-hover:opacity-100"
                      >
                        <span className="text-purple-400 text-lg md:text-2xl">→</span>
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnail Strip */}
                <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {project.gallery.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveGalleryIndex(idx)}
                      className={`flex-shrink-0 w-20 h-16 md:w-32 md:h-24 border-2 transition-all ${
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
            {...(isMobile ? {} : fadeInRight)}
            transition={{ duration: 0.8, delay: 0.6 }}
            className={`space-y-6 md:space-y-8 ${isMobile ? 'animate-fade-in-right' : ''}`}
          >
            {/* Tech Stack */}
            <div className="border border-primary/30 bg-primary/5 backdrop-blur-sm p-4 md:p-6">
              <div className="flex items-center gap-2 mb-4 md:mb-6">
                <div className="w-4 md:w-6 h-[2px] bg-primary" />
                <h3 className="text-base md:text-lg font-bold text-primary font-mono tracking-wider">
                  TECH ARSENAL
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-2 md:gap-4">
                {project.techStack.map((tech, idx) => (
                  <motion.div
                    key={idx}
                    {...(isMobile ? {} : { initial: { opacity: 0, scale: 0 }, animate: { opacity: 1, scale: 1 } })}
                    transition={{ delay: 0.8 + idx * 0.1 }}
                    className={`relative group hover:z-50 ${isMobile ? 'animate-scale-in' : ''}`}
                    style={isMobile ? { animationDelay: `${idx * 100}ms` } : {}}
                  >
                    <div className="aspect-square border-2 border-primary/40 bg-white p-2 md:p-4 hover:border-primary transition-all hover:scale-110 relative overflow-hidden">
                      <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-all" />
                      <img
                        src={getImageUrl(tech.icon)}
                        alt={tech.name}
                        className="w-full h-full object-contain relative z-10"
                      />
                    </div>
                    <div className="absolute -bottom-6 md:-bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity bg-black border border-primary px-2 py-1 text-[0.6rem] md:text-xs text-primary font-mono pointer-events-none z-50">
                      {tech.name}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 md:space-y-4">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full border-2 border-cyan-400 bg-cyan-400/10 hover:bg-cyan-400/20 p-3 md:p-4 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm md:text-base text-cyan-400 font-mono font-bold tracking-wider">
                      LAUNCH MISSION
                    </span>
                    {isMobile ? (
                      <span className="text-cyan-400 text-lg md:text-xl">→</span>
                    ) : (
                      <motion.span
                        className="text-cyan-400 text-xl"
                        animate={{ x: [0, 5, 0] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        →
                      </motion.span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-green-400 animate-pulse" />
                    <span className="text-[0.6rem] md:text-xs text-gray-400 font-mono">
                      LIVE DEPLOYMENT
                    </span>
                  </div>
                </a>
              )}

              <button
                onClick={() => router.back()}
                className="block w-full border-2 border-purple-400/50 bg-purple-400/5 hover:bg-purple-400/10 p-3 md:p-4 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm md:text-base text-purple-400 font-mono font-bold tracking-wider">
                    RETURN TO BASE
                  </span>
                  <span className="text-purple-400 text-lg md:text-xl">↩</span>
                </div>
              </button>
            </div>

            {/* Mission Stats */}
            <div className="border border-pink-400/30 bg-pink-950/5 backdrop-blur-sm p-4 md:p-6">
              <div className="flex items-center gap-2 mb-4 md:mb-6">
                <div className="w-4 md:w-6 h-[2px] bg-pink-400" />
                <h3 className="text-base md:text-lg font-bold text-pink-400 font-mono tracking-wider">
                  MISSION DATA
                </h3>
              </div>

              <div className="space-y-3 md:space-y-4 font-mono text-xs md:text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">STATUS:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-green-400 rounded-full animate-pulse" />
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
          {...(isMobile ? {} : { initial: { opacity: 0, y: 50 }, animate: { opacity: 1, y: 0 } })}
          transition={{ duration: 0.8, delay: 1 }}
          className={`border-t-2 border-primary/40 pt-6 md:pt-8 ${isMobile ? 'animate-fade-in-up' : ''}`}
        >
          <div className="flex items-center justify-center gap-3 md:gap-4 text-xs md:text-sm font-mono text-gray-400">
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-primary animate-pulse" />
            <span>END OF MISSION FILE</span>
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-primary animate-pulse" />
          </div>
        </motion.div>
      </div>

      {/* Floating Particles */}
      <div className="fixed inset-0 pointer-events-none z-5">
        {particles.map((particle, i) => (
          isMobile ? (
            <div
              key={i}
              className="absolute w-1 h-1 bg-cyan-400/30 rounded-full animate-float"
              style={{
                left: `${particle.left}%`,
                top: `${particle.top}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${particle.duration}s`,
              }}
            />
          ) : (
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
        )
      ))}
    </div>
  </div>
);
};

export default ProjectDetailClient;

// Add CSS animations for mobile
const styles = `
@keyframes scan-vertical {
0% { transform: translateY(0); }
100% { transform: translateY(100vh); }
}

@keyframes scan-horizontal {
0% { transform: translateX(0); }
100% { transform: translateX(100vw); }
}

@keyframes scan-image {
0% { transform: translateY(-100%); }
100% { transform: translateY(200%); }
}

@keyframes fade-in {
from { opacity: 0; }
to { opacity: 1; }
}

@keyframes fade-in-up {
from { 
  opacity: 0;
  transform: translateY(30px);
}
to { 
  opacity: 1;
  transform: translateY(0);
}
}

@keyframes fade-in-left {
from { 
  opacity: 0;
  transform: translateX(-30px);
}
to { 
  opacity: 1;
  transform: translateX(0);
}
}

@keyframes fade-in-right {
from { 
  opacity: 0;
  transform: translateX(30px);
}
to { 
  opacity: 1;
  transform: translateX(0);
}
}

@keyframes fade-in-scale {
from { 
  opacity: 0;
  transform: scale(0.95);
}
to { 
  opacity: 1;
  transform: scale(1);
}
}

@keyframes scale-in {
from { 
  opacity: 0;
  transform: scale(0);
}
to { 
  opacity: 1;
  transform: scale(1);
}
}

@keyframes float {
0%, 100% { 
  transform: translateY(0);
  opacity: 0.3;
}
50% { 
  transform: translateY(-30px);
  opacity: 0.8;
}
}

.animate-scan-vertical {
animation: scan-vertical 8s linear infinite;
}

.animate-scan-horizontal {
animation: scan-horizontal 12s linear infinite;
}

.animate-scan-image {
animation: scan-image 3s linear infinite;
}

.animate-fade-in {
animation: fade-in 0.8s ease-out;
}

.animate-fade-in-up {
animation: fade-in-up 0.8s ease-out;
}

.animate-fade-in-left {
animation: fade-in-left 0.8s ease-out 0.4s both;
}

.animate-fade-in-right {
animation: fade-in-right 0.8s ease-out 0.6s both;
}

.animate-fade-in-scale {
animation: fade-in-scale 0.8s ease-out 0.2s both;
}

.animate-scale-in {
animation: scale-in 0.5s ease-out both;
}

.animate-float {
animation: float 3s ease-in-out infinite;
}

.scrollbar-hide::-webkit-scrollbar {
display: none;
}

.scrollbar-hide {
-ms-overflow-style: none;
scrollbar-width: none;
}
`;

if (typeof document !== 'undefined') {
const styleSheet = document.createElement("style");
styleSheet.textContent = styles;
document.head.appendChild(styleSheet);
}