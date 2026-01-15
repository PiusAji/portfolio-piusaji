"use client";
import React, { useEffect, useState, useRef, useMemo } from "react";
import { EncryptedText } from "./encrypted-text";

interface SceneData {
  heading: string;
  subheading?: string;
  description?: string;
  image?: {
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

export const BlackholeHeroUI: React.FC<BlackholeHeroUIProps> = ({
  initialData,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollProgress, setScrollProgress] = useState(0);
  const [smoothDecay, setSmoothDecay] = useState(0);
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

    let imageData = null;
    if (scene.image && typeof scene.image === "object") {
      const imageUrl =
        scene.image.cloudinaryUrl ||
        scene.image.url ||
        scene.image.thumbnailURL ||
        "";
      if (imageUrl) {
        imageData = {
          url: imageUrl,
          alt: scene.image.alt || scene.heading,
        };
      }
    }

    return {
      heading: scene.heading,
      subheading: scene.subheading || "",
      description,
      image: imageData,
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
  }, [scrollProgress]);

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

  // Calculate color shift - from white to darker as we approach
  const colorValue = Math.floor(255 * textOpacity);
  const textColor = `rgb(${colorValue}, ${colorValue}, ${colorValue})`;

  // Clip-path animation for decay effect - creates fragmenting appearance
  const clipPathValue =
    decayIntensity > 0.2
      ? `polygon(
        ${Math.max(0, 5 + decayIntensity * 20)}% ${Math.max(0, 10 - decayIntensity * 10)}%,
        ${Math.min(100, 95 - decayIntensity * 30)}% ${Math.max(0, 5 + decayIntensity * 15)}%,
        ${Math.min(100, 100 - decayIntensity * 25)}% ${Math.min(100, 90 - decayIntensity * 40)}%,
        ${Math.max(0, 10 + decayIntensity * 15)}% ${Math.min(100, 95 - decayIntensity * 35)}%
      )`
      : "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";

  // Mask for pixel dissolution effect - starts more gradually
  const maskImage =
    decayIntensity > 0.3
      ? `linear-gradient(
        ${45 + decayIntensity * 90}deg,
        transparent ${Math.min(50, decayIntensity * 60)}%,
        black ${Math.min(60, decayIntensity * 60 + 10)}%,
        black ${Math.max(40, 100 - decayIntensity * 40)}%,
        transparent ${Math.max(50, 100 - decayIntensity * 40 + 10)}%
      )`
      : "linear-gradient(0deg, black 0%, black 100%)";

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
        {/* Heading - Top Right (but not too far) */}
        <div
          className={`absolute top-24 right-24 md:top-32 md:right-32 transition-all duration-700 ${
            isExpanded
              ? "opacity-0 scale-95 pointer-events-none"
              : "opacity-100 scale-100"
          }`}
          style={{ opacity: isExpanded ? 0 : textOpacity }}
        >
          <div className="max-w-2xl">
            {/* Heading with corner borders */}
            <div className="relative inline-block">
              <div className="absolute -top-2 -left-2 w-12 h-12 border-t-2 border-l-2 border-primary"></div>
              <div className="absolute -bottom-2 -right-2 w-12 h-12 border-b-2 border-r-2 border-primary"></div>

              <h1
                className="text-5xl md:text-7xl font-bold px-8 py-4"
                style={{
                  color: textColor,
                  opacity: textOpacity,
                  clipPath: clipPathValue,
                  maskImage: maskImage,
                  WebkitMaskImage: maskImage,
                }}
              >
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
              <p
                className="text-lg md:text-xl tracking-widest uppercase mt-4 px-8"
                style={{
                  color: textColor,
                  opacity: textOpacity * 0.8,
                  clipPath: clipPathValue,
                  maskImage: maskImage,
                  WebkitMaskImage: maskImage,
                }}
              >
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

        {/* Description - Bottom Left (but not too far) */}
        {sceneData.description && (
          <div
            className={`absolute bottom-24 left-24 md:bottom-32 md:left-32 transition-all duration-700 ${
              isExpanded
                ? "opacity-0 scale-95 pointer-events-none"
                : "opacity-100 scale-100"
            }`}
            style={{ opacity: isExpanded ? 0 : textOpacity }}
          >
            <div className="flex items-start gap-4 max-w-md">
              <div className="flex-shrink-0 mt-1.5">
                <div
                  className="w-2 h-2 rounded-full bg-primary"
                  style={{ opacity: textOpacity }}
                ></div>
              </div>

              <p
                className="text-sm md:text-base leading-relaxed font-mono"
                style={{
                  color: textColor,
                  opacity: textOpacity * 0.7,
                  clipPath: clipPathValue,
                  maskImage: maskImage,
                  WebkitMaskImage: maskImage,
                }}
              >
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

        {/* Expanded card (left side) */}
        <div
          className={`absolute left-8 top-1/2 -translate-y-1/2 w-[500px] transition-all duration-700 ${
            isExpanded
              ? "opacity-100 translate-x-0"
              : "opacity-0 -translate-x-full pointer-events-none"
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
                {/* Image */}
                {sceneData.image && (
                  <div className="relative aspect-video overflow-hidden border border-primary/20">
                    <img
                      src={sceneData.image.url}
                      alt={sceneData.image.alt || sceneData.heading}
                      className="w-full h-full object-cover"
                    />
                    {/* Image overlay effect */}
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
