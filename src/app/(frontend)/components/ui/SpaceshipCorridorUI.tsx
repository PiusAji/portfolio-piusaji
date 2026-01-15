"use client";
import React, { useEffect, useState, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Github,
  Instagram,
  Twitter,
  ExternalLink,
  Send,
  MessageCircle,
} from "lucide-react";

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

interface SpaceshipCorridorUIProps {
  initialData: any;
  scrollProgress: number;
}

// Contact links data - WhatsApp first!
const contactLinks = [
  {
    id: "whatsapp",
    label: "WHATSAPP",
    title: "Direct Message",
    value: "+62 XXX XXXX XXXX",
    href: "https://wa.me/62XXXXXXXXXX", // Replace with your WhatsApp number
    icon: MessageCircle,
    position: "top-left",
  },
  {
    id: "email",
    label: "EMAIL",
    title: "Direct Line",
    value: "piusaji995@gmail.com",
    href: "mailto:piusaji995@gmail.com",
    icon: Mail,
    position: "bottom-right",
  },
  {
    id: "github",
    label: "GITHUB",
    title: "Code Repository",
    value: "@PiusAji",
    href: "https://github.com/PiusAji",
    icon: Github,
    position: "top-right",
  },
  {
    id: "instagram",
    label: "INSTAGRAM",
    title: "Visual Feed",
    value: "@PiusAji",
    href: "https://instagram.com/PiusAji",
    icon: Instagram,
    position: "bottom-left",
  },
];

// Scanner frame with icon inside
const ScannerFrame: React.FC<{ icon: any; isHovered: boolean }> = ({
  icon: Icon,
  isHovered,
}) => {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Scanning grid background */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
          linear-gradient(to right, currentColor 1px, transparent 1px),
          linear-gradient(to bottom, currentColor 1px, transparent 1px)
        `,
          backgroundSize: "20px 20px",
        }}
      />

      {/* Corner brackets */}
      <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-primary"></div>
      <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-primary"></div>
      <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-primary"></div>
      <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-primary"></div>

      {/* Center icon with glow */}
      <div className="relative">
        <motion.div
          className="absolute inset-0 bg-primary/20 blur-3xl"
          animate={{
            scale: isHovered ? [1, 1.2, 1] : 1,
            opacity: isHovered ? [0.5, 0.8, 0.5] : 0.3,
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <Icon
          className="w-24 h-24 text-primary relative z-10"
          strokeWidth={1.5}
        />
      </div>

      {/* Crosshair overlay */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-full h-px bg-primary/30"></div>
        <div className="absolute w-px h-full bg-primary/30"></div>
      </div>

      {/* Scanning line effect */}
      <motion.div
        className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent"
        initial={{ top: "0%" }}
        animate={{ top: ["0%", "100%"] }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "linear",
          repeatType: "loop",
        }}
      />

      {/* Corner scan indicators */}
      {isHovered && (
        <>
          <motion.div
            className="absolute top-2 left-2 w-2 h-2 bg-primary rounded-full"
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1, repeat: Infinity, delay: 0 }}
          />
          <motion.div
            className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full"
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1, repeat: Infinity, delay: 0.25 }}
          />
          <motion.div
            className="absolute bottom-2 left-2 w-2 h-2 bg-primary rounded-full"
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1, repeat: Infinity, delay: 0.5 }}
          />
          <motion.div
            className="absolute bottom-2 right-2 w-2 h-2 bg-primary rounded-full"
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1, repeat: Infinity, delay: 0.75 }}
          />
        </>
      )}
    </div>
  );
};

// Contact card component
const ContactCard: React.FC<{
  contact: (typeof contactLinks)[0];
  opacity: number;
  position: string;
}> = ({ contact, opacity, position }) => {
  const [isHovered, setIsHovered] = useState(false);
  const Icon = contact.icon;

  const positionClasses = {
    "top-left": "top-24 left-24 md:top-32 md:left-32",
    "top-right": "top-24 right-24 md:top-32 md:right-32",
    "bottom-left": "bottom-24 left-24 md:bottom-32 md:left-32",
    "bottom-right": "bottom-24 right-24 md:bottom-32 md:right-32",
  };

  return (
    <motion.a
      href={contact.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`absolute ${positionClasses[position as keyof typeof positionClasses]} pointer-events-auto group`}
      style={{ opacity }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ scale: 0.8, rotateY: -90 }}
      animate={{ scale: 1, rotateY: 0 }}
      exit={{ scale: 0.8, rotateY: 90 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      <div className="relative w-[380px] bg-background/30 backdrop-blur-xl border-2 border-primary/40 group-hover:border-primary transition-all duration-500 overflow-hidden">
        {/* Corner brackets */}
        <div className="absolute -top-1 -left-1 w-12 h-12 border-t-2 border-l-2 border-primary z-10"></div>
        <div className="absolute -top-1 -right-1 w-12 h-12 border-t-2 border-r-2 border-primary z-10"></div>
        <div className="absolute -bottom-1 -left-1 w-12 h-12 border-b-2 border-l-2 border-primary z-10"></div>
        <div className="absolute -bottom-1 -right-1 w-12 h-12 border-b-2 border-r-2 border-primary z-10"></div>

        {/* Glowing edge effect */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <div className="absolute inset-0 bg-primary/5 blur-xl"></div>
        </div>

        {/* Content */}
        <div className="relative p-6 space-y-4">
          {/* Header with icon */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 border-2 border-primary/50 flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-xs tracking-[0.2em] text-muted-foreground/80 font-mono">
                  {contact.label}
                </p>
                <p className="text-sm font-bold text-foreground">
                  {contact.title}
                </p>
              </div>
            </div>
            <ExternalLink className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>

          {/* Scanner frame with icon */}
          <div className="relative h-48 bg-black/20 border border-primary/20">
            <ScannerFrame icon={Icon} isHovered={isHovered} />
          </div>

          {/* Contact value */}
          <div className="relative bg-black/40 border border-primary/30 p-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-mono text-primary tracking-wide">
                {contact.value}
              </p>
              <Send className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
            </div>
          </div>

          {/* Status indicator */}
          <div className="flex items-center gap-2 pt-2">
            <motion.div
              className="w-2 h-2 rounded-full bg-primary"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className="text-xs text-primary/70 font-mono tracking-wider uppercase">
              CHANNEL ACTIVE
            </span>
          </div>
        </div>

        {/* Animated scan line */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              className="absolute inset-0 overflow-hidden pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="absolute w-full h-[3px] bg-gradient-to-r from-transparent via-primary to-transparent"
                animate={{ y: ["0%", "100%"] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.a>
  );
};

export const SpaceshipCorridorUI: React.FC<SpaceshipCorridorUIProps> = ({
  initialData,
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

  // Debug logging
  useEffect(() => {
    const logThreshold = Math.floor(scrollProgress * 20);
    if (logThreshold !== lastLogRef.current) {
      console.log(`🚀 Spaceship: ${Math.round(scrollProgress * 100)}%`);
      lastLogRef.current = logThreshold;
    }
  }, [scrollProgress]);

  if (!sceneData) return null;

  // Phase calculations
  const PHASE_1_END = 0.35; // 0-35%: Text intro
  const PHASE_2_START = 0.35; // 35-100%: Contact cards

  const isPhase1 = scrollProgress <= PHASE_1_END;
  const isPhase2 = scrollProgress > PHASE_2_START;

  // Phase 1 opacity (fade out from 30-35%)
  const phase1Opacity = isPhase1
    ? scrollProgress < 0.3
      ? 1
      : Math.max(0, 1 - (scrollProgress - 0.3) / 0.05)
    : 0;

  // Phase 2 progress
  const phase2Progress = isPhase2
    ? (scrollProgress - PHASE_2_START) / (1 - PHASE_2_START)
    : 0;

  // Calculate current contact card (each takes 25% of remaining scroll)
  const contactInterval = 0.25;

  // Calculate opacity for current card with smooth transitions
  const contactOpacities = contactLinks.map((_, index) => {
    const cardStart = index * contactInterval;
    const cardEnd = (index + 1) * contactInterval;
    const fadeInDuration = 0.1;
    const fadeOutStart = cardEnd - 0.1;

    if (phase2Progress < cardStart) {
      return 0;
    } else if (phase2Progress < cardStart + fadeInDuration) {
      return (phase2Progress - cardStart) / fadeInDuration;
    } else if (phase2Progress < fadeOutStart) {
      return 1;
    } else if (phase2Progress < cardEnd) {
      return Math.max(0, 1 - (phase2Progress - fadeOutStart) / 0.1);
    } else {
      return 0;
    }
  });

  return (
    <div className="fixed inset-0 pointer-events-none z-40">
      {/* PHASE 1: Heading, Subheading, Description */}
      {isPhase1 && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center px-8"
          style={{ opacity: phase1Opacity }}
        >
          <div className="max-w-3xl text-center space-y-8">
            {/* Heading with decorative borders */}
            <div className="relative inline-block">
              <div className="absolute -top-3 -left-3 w-16 h-16 border-t-2 border-l-2 border-primary"></div>
              <div className="absolute -bottom-3 -right-3 w-16 h-16 border-b-2 border-r-2 border-primary"></div>

              <div className="px-12 py-8 space-y-3">
                {sceneData.subheading && (
                  <p className="text-sm md:text-base tracking-[0.3em] text-muted-foreground uppercase font-mono">
                    <EncryptedText
                      text={sceneData.subheading}
                      revealDelayMs={25}
                      encryptedClassName="text-muted-foreground/30"
                      revealedClassName="text-muted-foreground"
                    />
                  </p>
                )}

                <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-foreground">
                  <EncryptedText
                    text={sceneData.heading}
                    revealDelayMs={15}
                    encryptedClassName="text-muted-foreground"
                    revealedClassName="text-foreground"
                  />
                </h1>
              </div>
            </div>

            {/* Description */}
            {sceneData.description && (
              <div className="flex justify-center">
                <div className="flex items-start gap-4 max-w-2xl">
                  <div className="flex-shrink-0 mt-1.5">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                  </div>
                  <p className="text-base md:text-lg leading-relaxed font-mono text-foreground/80 text-left">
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
        </motion.div>
      )}

      {/* PHASE 2: Contact cards with scanner frames */}
      {isPhase2 && (
        <AnimatePresence mode="wait">
          {contactLinks.map((contact, index) => {
            const opacity = contactOpacities[index];
            if (opacity <= 0.01) return null;

            return (
              <ContactCard
                key={contact.id}
                contact={contact}
                opacity={opacity}
                position={contact.position}
              />
            );
          })}
        </AnimatePresence>
      )}

      {/* Corner frame decorations */}
      <div className="absolute top-8 left-8 w-20 h-20 border-t border-l border-primary/20"></div>
      <div className="absolute top-8 right-8 w-20 h-20 border-t border-r border-primary/20"></div>
      <div className="absolute bottom-8 left-8 w-20 h-20 border-b border-l border-primary/20"></div>
      <div className="absolute bottom-8 right-8 w-20 h-20 border-b border-r border-primary/20"></div>

      {/* Ambient grid overlay */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none text-primary"
        style={{
          backgroundImage: `
            linear-gradient(to right, currentColor 1px, transparent 1px),
            linear-gradient(to bottom, currentColor 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />
    </div>
  );
};

export default SpaceshipCorridorUI;
