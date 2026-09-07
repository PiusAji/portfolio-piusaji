"use client";
import React, { useEffect, useState, useRef, useMemo } from "react";
import { EncryptedText } from "./encrypted-text";
import { Compare } from "./compare";


interface SceneData {
  heading: string;
  subheading?: string;
  description?: string;
  imageFirst?: {
    url: string;
    alt?: string;
  } | null;
  imageSecond?: {
    url: string;
    alt?: string;
  } | null;
}

interface BlackholeHeroUIProps {
  initialData: any;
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

// Helper function to extract image data
const extractImageData = (imageObj: any) => {
  if (!imageObj || typeof imageObj !== "object") return null;
  
  const imageUrl =
    imageObj.cloudinaryUrl ||
    imageObj.url ||
    imageObj.thumbnailURL ||
    "";
  
  if (!imageUrl) return null;
  
  return {
    url: imageUrl,
    alt: imageObj.alt || "",
  };
};

export const BlackholeHeroUI: React.FC<BlackholeHeroUIProps> = ({
  initialData,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollProgress, setScrollProgress] = useState(0);
  const [smoothDecay, setSmoothDecay] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Process initial data immediately (no async fetch needed)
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

    // Extract both images for compare component
    const imageFirstData = extractImageData(scene.imageFirst);
    const imageSecondData = extractImageData(scene.imageSecond);

    return {
      heading: scene.heading,
      subheading: scene.subheading || "",
      description,
      imageFirst: imageFirstData,
      imageSecond: imageSecondData,
    };
  }, [initialData]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    const handleScroll = () => {
      const maxScroll = 32000 - window.innerHeight;
      const progress =
        Math.min(Math.max(window.scrollY / maxScroll, 0), 0.35) / 0.35;
      setScrollProgress(progress);
      
      // Mark as animated once user scrolls away (progress > 0.1)
      if (progress > 0.1 && !hasAnimated) {
        setHasAnimated(true);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("scroll", handleScroll, { passive: true });

    // Initial calculation
    handleScroll();

    // Smooth decay animation using lerp
    let animFrame: number;
    const smoothAnimation = () => {
      setSmoothDecay((prev) => {
        const target = scrollProgress / 0.45;
        const smoothTarget = Math.max(0, Math.min(1, target));
        // Lerp factor - lower = smoother/slower, higher = faster
        const lerpFactor = 0.08;
        return prev + (smoothTarget - prev) * lerpFactor;
      });
      animFrame = requestAnimationFrame(smoothAnimation);
    };
    animFrame = requestAnimationFrame(smoothAnimation);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(animFrame);
    };
  }, [scrollProgress, hasAnimated]);

  const handleClick = () => {
    setIsExpanded(!isExpanded);
  };

  // Don't show UI until data is processed
  if (!sceneData) {
    return null;
  }

  // Calculate text opacity based on scroll (fade out as we get closer)
  // Start fading at 15% progress, completely invisible at 45%
  const textOpacity = Math.max(
    0,
    Math.min(1, 1 - (scrollProgress - 0.15) / 0.3)
  );

  // Use smoothDecay instead of direct calculation for smoother transitions
  const decayIntensity = smoothDecay;

  // Simple, clean fade with subtle blur - no glitchy effects
  const particleEffect = {
    filter: `blur(${decayIntensity * 8}px)`,
    opacity: 1 - decayIntensity,
    transition: 'filter 0.05s linear, opacity 0.05s linear',
  };

  return (
    <>
      {/* Cursor follower label */}
      {!isExpanded && (
        <div
          className="fixed pointer-events-none z-50 transition-opacity duration-300"
          style={{
            left: `${mousePos.x}px`,
            top: `${mousePos.y}px`,
            transform: "translate(-50%, -50%)",
            opacity: textOpacity,
          }}
        >
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse"></div>
            <div className="relative px-4 py-2 border border-primary/50 bg-background/90 backdrop-blur-sm rounded-sm">
              <span className="text-xs font-mono text-primary tracking-wider uppercase">
                Click Everywhere
              </span>
              {/* Scanning line effect */}
              <div className="absolute inset-0 overflow-hidden rounded-sm">
                <div className="absolute w-full h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent animate-scan"></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main content area - clickable */}
      <div
        ref={containerRef}
        onClick={handleClick}
        className={`fixed inset-0 z-10 transition-all duration-700 ${
          isExpanded
            ? "pointer-events-auto cursor-pointer"
            : "pointer-events-auto cursor-pointer"
        }`}
      >
        {/* Heading - Top Right on desktop, Top Left on mobile with dark background */}
        <div
          className={`absolute top-16 left-4 md:top-32 md:left-auto md:right-32 transition-all duration-700 ${
            isExpanded
              ? "opacity-0 scale-95 pointer-events-none"
              : "opacity-100 scale-100"
          }`}
          style={{ opacity: isExpanded ? 0 : textOpacity }}
        >
          <div className="relative inline-block max-w-[calc(100vw-2rem)] md:max-w-2xl">
            {/* Corner borders with fade effect */}
            <div 
              className="absolute -top-1 -left-1 w-6 h-6 md:w-12 md:h-12 border-t-2 border-l-2 border-primary"
              style={particleEffect}
            ></div>
            <div 
              className="absolute -bottom-1 -right-1 w-6 h-6 md:w-12 md:h-12 border-b-2 border-r-2 border-primary"
              style={particleEffect}
            ></div>
            
            {/* Content with dark background */}
            <div 
              className="px-4 py-4 md:px-8 md:py-6 space-y-2 bg-black/40 backdrop-blur-sm"
              style={particleEffect}
            >
              {sceneData.subheading && (
                <p className="text-xs md:text-sm tracking-[0.2em] md:tracking-[0.3em] text-muted-foreground uppercase">
                  {hasAnimated ? (
                    sceneData.subheading
                  ) : (
                    <EncryptedText
                      text={sceneData.subheading}
                      revealDelayMs={20}
                      encryptedClassName="text-muted-foreground/30"
                      revealedClassName="text-muted-foreground"
                    />
                  )}
                </p>
              )}
              <h1 className="text-4xl md:text-7xl font-bold text-foreground">
                {hasAnimated ? (
                  sceneData.heading
                ) : (
                  <EncryptedText
                    text={sceneData.heading}
                    revealDelayMs={15}
                    encryptedClassName="text-muted-foreground"
                    revealedClassName="text-foreground"
                  />
                )}
              </h1>
            </div>
          </div>
        </div>

       {/* Description - Bottom Left on desktop, Bottom but above menu on mobile */}
       {sceneData.description && (
          <div
            className={`absolute bottom-32 right-4 md:bottom-24 md:right-auto md:left-32 transition-all duration-700 ${
              isExpanded
                ? "opacity-0 scale-95 pointer-events-none"
                : "opacity-100 scale-100"
            }`}
            style={{ opacity: isExpanded ? 0 : textOpacity }}
          >
            <div className="relative inline-block max-w-[calc(100vw-2rem)] md:max-w-md">
              {/* Corner borders with fade effect */}
              <div 
                className="absolute -top-1 -left-1 w-6 h-6 md:w-8 md:h-8 border-t border-l border-primary/50"
                style={particleEffect}
              ></div>
              <div 
                className="absolute -bottom-1 -right-1 w-6 h-6 md:w-8 md:h-8 border-b border-r border-primary/50"
                style={particleEffect}
              ></div>

              <div 
                className="flex items-start gap-3 md:gap-4 p-3 md:p-4 bg-black/40 backdrop-blur-sm"
                style={particleEffect}
              >
                <div className="flex-shrink-0 mt-1.5">
                  <div
                    className="w-2 h-2 rounded-full bg-primary"
                    style={particleEffect}
                  ></div>
                </div>

                <p className="text-sm md:text-base leading-relaxed font-mono text-foreground/90">
                  {hasAnimated ? (
                    sceneData.description
                  ) : (
                    <EncryptedText
                      text={sceneData.description}
                      revealDelayMs={20}
                      flipDelayMs={10}
                      encryptedClassName="text-muted-foreground/30"
                      revealedClassName="text-foreground/80"
                    />
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Expanded card (bottom center on mobile, left center on desktop) */}
        <div
          className={`absolute left-1/2 -translate-x-1/2 bottom-8 md:left-8 md:translate-x-0 md:top-1/2 md:-translate-y-1/2 md:bottom-auto w-[calc(100vw-2rem)] max-w-[500px] md:w-[500px] transition-all duration-700 ${
            isExpanded
              ? "opacity-100 scale-100"
              : "opacity-0 scale-95 pointer-events-none"
          }`}
        >
          {/* JARVIS-style wireframe card */}
          <div className="relative">
            {/* Outer glow */}
            <div className="absolute inset-0 bg-primary/10 blur-2xl rounded-lg"></div>

            {/* Main card container */}
            <div className="relative bg-background/40 backdrop-blur-md border border-primary/30">
              {/* Corner decorations */}
              <div className="absolute -top-1 -left-1 w-8 h-8 border-t-2 border-l-2 border-primary"></div>
              <div className="absolute -top-1 -right-1 w-8 h-8 border-t-2 border-r-2 border-primary"></div>
              <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-2 border-l-2 border-primary"></div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-2 border-r-2 border-primary"></div>

              {/* Scanning lines */}
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent animate-scan"></div>
              </div>

              {/* Card content */}
              <div className="p-6 space-y-4">
                {/* Compare Component - replaces static image */}
                {sceneData.imageFirst && sceneData.imageSecond && (
                  <div className="relative border border-primary/20 overflow-hidden">
                    <Compare
                      firstImage={sceneData.imageFirst.url}
                      secondImage={sceneData.imageSecond.url}
                      firstImageClassName="object-cover w-full h-full object-[center_25%]"
                      secondImageClassname="object-cover w-full h-full object-[center_20%]"
                      className="h-[300px] w-full"
                      autoplay={true}
                      autoplayDuration={6000}
                    />
                    {/* Image overlay effect */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent pointer-events-none"></div>
                  </div>
                )}

                {/* Fallback to single image if only one is provided */}
                {sceneData.imageFirst && !sceneData.imageSecond && (
                  <div className="relative aspect-video overflow-hidden border border-primary/20">
                    <img
                      src={sceneData.imageFirst.url}
                      alt={sceneData.imageFirst.alt || sceneData.heading}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent"></div>
                  </div>
                )}

                {/* Heading */}
                <div className="relative">
                  <div className="absolute left-0 top-0 w-1 h-full bg-primary"></div>
                  <h2 className="text-2xl font-bold text-foreground pl-4">
                    {sceneData.heading}
                  </h2>
                </div>

                {/* Additional Info */}
                <div className="space-y-2 text-xs md:text-sm font-mono">
                  <div className="flex items-center gap-2 text-muted-foreground/80">
                    <div className="w-1 h-1 rounded-full bg-primary/50"></div>
                    <span>Atma Jaya Yogyakarta University - IT</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground/80">
                    <div className="w-1 h-1 rounded-full bg-primary/50"></div>
                    <span>Based in Denpasar, Bali</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground/80">
                    <div className="w-1 h-1 rounded-full bg-primary/50"></div>
                    <span>Specializing in modern web experiences</span>
                  </div>
                </div>

                {/* Subheading */}
                {sceneData.subheading && (
                  <p className="text-sm text-muted-foreground tracking-wider uppercase font-mono">
                    {sceneData.subheading}
                  </p>
                )}

                {/* Description */}
                {sceneData.description && (
                  <div className="relative pl-4 border-l border-primary/30">
                    <p className="text-sm text-foreground/70 leading-relaxed font-mono">
                      {sceneData.description}
                    </p>
                  </div>
                )}

                {/* Data readout effect */}
                <div className="flex items-center gap-2 pt-2">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                  <span className="text-xs text-primary/60 font-mono tracking-wider">
                    SYSTEM ACTIVE
                  </span>
                </div>
              </div>

              {/* Grid pattern overlay */}
              <div className="absolute inset-0 opacity-5 pointer-events-none">
                <svg width="100%" height="100%">
                  <defs>
                    <pattern
                      id="grid"
                      width="20"
                      height="20"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 20 0 L 0 0 0 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.5"
                      />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add keyframes for animations */}
      <style jsx>{`
        @keyframes scan {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(1000%);
          }
        }
        .animate-scan {
          animation: scan 3s linear infinite;
        }
      `}</style>
    </>
  );
};