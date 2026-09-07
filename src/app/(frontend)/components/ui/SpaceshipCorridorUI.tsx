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

// Detect mobile device
const isMobileDevice = () => {
  if (typeof window === 'undefined') return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;
};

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

// Encrypted text component with height stabilization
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
  const isMobile = useMemo(() => isMobileDevice(), []);
  const [displayText, setDisplayText] = useState(() => isMobile ? text : "");
  const chars = "!@#$%^&*()_+-=[]{}|;:,.<>?";

  useEffect(() => {
    // Skip animation on mobile for better performance
    if (isMobile) {
      return;
    }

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
  }, [text, revealDelayMs, isMobile]);

  // On mobile, just show the text without animation
  if (isMobile) {
    return <span className={revealedClassName}>{text}</span>;
  }

  // Show placeholder until animation starts
  if (!displayText) {
    return <span className={revealedClassName} style={{ opacity: 0 }}>{text}</span>;
  }

  return (
    <span style={{ display: 'inline-block', minHeight: '1em' }}>
      {displayText.split("").map((char, i) => (
        <span
          key={i}
          className={
            i < text.length && displayText[i] === text[i]
              ? revealedClassName
              : encryptedClassName
          }
          style={{ display: 'inline-block', minWidth: char === ' ' ? '0.25em' : '0.1em' }}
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
    href: "https://wa.me/62XXXXXXXXXX",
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

// Scanner frame with icon inside (mobile optimized)
const ScannerFrame: React.FC<{ icon: any; isHovered: boolean; isMobile: boolean }> = ({
  icon: Icon,
  isHovered,
  isMobile,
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
        {isMobile ? (
          // Simple static glow on mobile
          <div className="absolute inset-0 bg-primary/20 blur-3xl opacity-30" />
        ) : (
          // Animated glow on desktop
          <motion.div
            className="absolute inset-0 bg-primary/20 blur-3xl"
            animate={{
              scale: isHovered ? [1, 1.2, 1] : 1,
              opacity: isHovered ? [0.5, 0.8, 0.5] : 0.3,
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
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

      {/* Scanning line effect - only on desktop */}
      {!isMobile && (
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
      )}

      {/* Corner scan indicators - only on desktop when hovered */}
      {!isMobile && isHovered && (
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

// Contact card component (mobile optimized)
const ContactCard: React.FC<{
  contact: (typeof contactLinks)[0];
  opacity: number;
  position: string;
  isMobile: boolean;
}> = ({ contact, opacity, position, isMobile }) => {
  const [isHovered, setIsHovered] = useState(false);
  const Icon = contact.icon;

  const positionClasses = {
    "top-left": "top-12 left-12 md:top-24 md:left-24 lg:top-32 lg:left-32",
    "top-right": "top-12 right-12 md:top-24 md:right-24 lg:top-32 lg:right-32",
    "bottom-left": "bottom-12 left-12 md:bottom-24 md:left-24 lg:bottom-32 lg:left-32",
    "bottom-right": "bottom-12 right-12 md:bottom-24 md:right-24 lg:bottom-32 lg:right-32",
  };

  const cardContent = (
    <div className="relative w-[300px] md:w-[380px] bg-background/30 backdrop-blur-xl border-2 border-primary/40 group-hover:border-primary transition-all duration-500 overflow-hidden">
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
      <div className="relative p-4 md:p-6 space-y-3 md:space-y-4">
        {/* Header with icon */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-primary/10 border-2 border-primary/50 flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
              <Icon className="w-5 h-5 md:w-6 md:h-6 text-primary" />
            </div>
            <div>
              <p className="text-[10px] md:text-xs tracking-[0.2em] text-muted-foreground/80 font-mono">
                {contact.label}
              </p>
              <p className="text-xs md:text-sm font-bold text-foreground">
                {contact.title}
              </p>
            </div>
          </div>
          <ExternalLink className="w-4 h-4 md:w-5 md:h-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        {/* Scanner frame with icon */}
        <div className="relative h-36 md:h-48 bg-black/20 border border-primary/20">
          <ScannerFrame icon={Icon} isHovered={isHovered} isMobile={isMobile} />
        </div>

        {/* Contact value */}
        <div className="relative bg-black/40 border border-primary/30 p-2 md:p-3">
          <div className="flex items-center justify-between">
            <p className="text-xs md:text-sm font-mono text-primary tracking-wide">
              {contact.value}
            </p>
            <Send className="w-3 h-3 md:w-4 md:h-4 text-primary opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
          </div>
        </div>

        {/* Status indicator */}
        <div className="flex items-center gap-2 pt-2">
          {isMobile ? (
            <div className="w-2 h-2 rounded-full bg-primary opacity-70" />
          ) : (
            <motion.div
              className="w-2 h-2 rounded-full bg-primary"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}
          <span className="text-[10px] md:text-xs text-primary/70 font-mono tracking-wider uppercase">
            CHANNEL ACTIVE
          </span>
        </div>
      </div>

      {/* Animated scan line - only on desktop */}
      {!isMobile && (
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
      )}
    </div>
  );

  // On mobile, use simple div with CSS transitions
  if (isMobile) {
    return (
      <a
        href={contact.href}
        target="_blank"
        rel="noopener noreferrer"
        className={`absolute ${positionClasses[position as keyof typeof positionClasses]} pointer-events-auto group`}
        style={{ 
          opacity,
          transition: 'opacity 0.3s ease-out',
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {cardContent}
      </a>
    );
  }

  // On desktop, use Framer Motion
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
      {cardContent}
    </motion.a>
  );
};

export const SpaceshipCorridorUI: React.FC<SpaceshipCorridorUIProps> = ({
  initialData,
  scrollProgress,
}) => {
  const lastLogRef = useRef(0);
  const isMobile = useMemo(() => isMobileDevice(), []);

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

  // Phase calculations - 45% Phase 1, 55% Phase 2
  const PHASE_1_END = 0.45; // 0-45%: Text intro
  const PHASE_2_START = 0.45; // 45-100%: Contact cards

  const isPhase1 = scrollProgress <= PHASE_1_END;
  const isPhase2 = scrollProgress > PHASE_2_START;

  // Phase 1 opacity (fade out from 40-45%)
  const phase1Opacity = isPhase1
    ? scrollProgress < 0.40
      ? 1
      : Math.max(0, 1 - (scrollProgress - 0.40) / 0.05)
    : 0;

  // Phase 2 progress (0 to 1 over the 45-100% range = 55% total)
  const phase2Progress = isPhase2
    ? (scrollProgress - PHASE_2_START) / (1 - PHASE_2_START)
    : 0;

  // Calculate which card should be showing based on progress
  const totalCards = contactLinks.length; // 4 cards
  const cardsToShow = contactLinks.map((_, index) => {
    // Each card occupies 1/4 of phase 2
    const cardStartProgress = index / totalCards;
    const cardEndProgress = (index + 1) / totalCards;
    
    // Check if we're in this card's range
    if (phase2Progress >= cardStartProgress && phase2Progress < cardEndProgress) {
      // We're in this card's time slot
      const cardProgress = (phase2Progress - cardStartProgress) / (1 / totalCards);
      
      // Fade in first 10%, fade out last 10%
      if (cardProgress < 0.1) {
        return cardProgress / 0.1; // Fade in
      } else if (cardProgress > 0.9) {
        return 1 - ((cardProgress - 0.9) / 0.1); // Fade out
      } else {
        return 1; // Full opacity
      }
    } else if (phase2Progress < cardStartProgress) {
      // Haven't reached this card yet
      return 0;
    } else {
      // Already passed this card
      return 0;
    }
  });

  const contactOpacities = cardsToShow;

  const phase1Content = (
    <div className="max-w-4xl mx-auto text-center space-y-6 md:space-y-8 px-4">
      {/* Heading with decorative borders - ONLY CORNERS */}
      <div className="relative inline-block">
        {/* Top left corner */}
        <div className="absolute -top-1 -left-1 md:-top-2 md:-left-2 w-6 h-6 md:w-10 md:h-10 border-t-2 border-l-2 border-primary"></div>
        {/* Bottom right corner */}
        <div className="absolute -bottom-1 -right-1 md:-bottom-2 md:-right-2 w-6 h-6 md:w-10 md:h-10 border-b-2 border-r-2 border-primary"></div>

        <div className="px-4 py-4 md:px-8 md:py-6 space-y-1 md:space-y-2">
          {sceneData.subheading && (
            <p className="text-xs md:text-sm lg:text-base tracking-[0.3em] text-muted-foreground uppercase font-mono whitespace-nowrap">
              <EncryptedText
                text={sceneData.subheading}
                revealDelayMs={25}
                encryptedClassName="text-muted-foreground/30"
                revealedClassName="text-muted-foreground"
              />
            </p>
          )}

          <h1 className="text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-foreground leading-tight whitespace-nowrap">
            <EncryptedText
              text={sceneData.heading}
              revealDelayMs={15}
              encryptedClassName="text-muted-foreground"
              revealedClassName="text-foreground"
            />
          </h1>
        </div>
      </div>

      {/* Description - centered and constrained width */}
      {sceneData.description && (
        <div className="flex justify-center px-4">
          <div className="flex items-start gap-3 md:gap-4 max-w-full md:max-w-2xl">
            <div className="flex-shrink-0 mt-1.5">
              {isMobile ? (
                <div className="w-2 h-2 rounded-full bg-primary opacity-70"></div>
              ) : (
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
              )}
            </div>
            <p className="text-sm md:text-base lg:text-lg leading-relaxed font-mono text-foreground/80 text-center">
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
  );

  return (
    <div className="fixed inset-0 pointer-events-none z-40">
      {/* PHASE 1: Heading, Subheading, Description */}
      {isPhase1 && (
        isMobile ? (
          // Simple div with CSS transition on mobile
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ 
              opacity: phase1Opacity,
              transition: 'opacity 0.3s ease-out',
            }}
          >
            {phase1Content}
          </div>
        ) : (
          // Framer Motion on desktop
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            style={{ opacity: phase1Opacity }}
          >
            {phase1Content}
          </motion.div>
        )
      )}

      {/* PHASE 2: Contact cards with scanner frames */}
      {isPhase2 && (
        <>
          {contactLinks.map((contact, index) => {
            const opacity = contactOpacities[index];
            // Show card if opacity is greater than 0
            if (opacity <= 0) return null;

            return (
              <ContactCard
                key={contact.id}
                contact={contact}
                opacity={opacity}
                position={contact.position}
                isMobile={isMobile}
              />
            );
          })}
        </>
      )}

      {/* Corner frame decorations */}
      <div className="absolute top-4 left-4 md:top-8 md:left-8 w-12 h-12 md:w-20 md:h-20 border-t border-l border-primary/20"></div>
      <div className="absolute top-4 right-4 md:top-8 md:right-8 w-12 h-12 md:w-20 md:h-20 border-t border-r border-primary/20"></div>
      <div className="absolute bottom-4 left-4 md:bottom-8 md:left-8 w-12 h-12 md:w-20 md:h-20 border-b border-l border-primary/20"></div>
      <div className="absolute bottom-4 right-4 md:bottom-8 md:right-8 w-12 h-12 md:w-20 md:h-20 border-b border-r border-primary/20"></div>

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