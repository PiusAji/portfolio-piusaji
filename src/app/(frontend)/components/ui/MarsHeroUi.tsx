import React, { useState, useEffect, useMemo, useRef } from "react";

// Helper to extract text from Lexical JSON
const extractTextFromLexical = (lexicalData: any): string => {
  if (!lexicalData) return "";

  try {
    const data =
      typeof lexicalData === "string" ? JSON.parse(lexicalData) : lexicalData;

    if (!data.root?.children) return "";

    let text = "";
    const traverse = (node: any) => {
      if (node.type === "text") {
        text += node.text + " ";
      }
      if (node.children) {
        node.children.forEach(traverse);
      }
    };

    data.root.children.forEach(traverse);
    return text.trim();
  } catch {
    return "";
  }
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

interface MarsHeroUIProps {
  initialData: any;
}

export const MarsHeroUI: React.FC<MarsHeroUIProps> = ({ initialData }) => {
  const [localProgress, setLocalProgress] = useState(0);
  const [hoveredTech, setHoveredTech] = useState<string | null>(null);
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

    // Process tech stack items
    let techItems: any[] = [];
    if (scene.techStackItems && Array.isArray(scene.techStackItems)) {
      techItems = scene.techStackItems
        .map((item: any) => {
          if (typeof item === "string") return null;
          if (!item || typeof item !== "object") return null;

          let iconUrl = "";
          if (item.icon && typeof item.icon === "object") {
            iconUrl =
              item.icon.cloudinaryUrl ||
              item.icon.url ||
              item.icon.thumbnailURL ||
              "";
          }

          if (!iconUrl) return null;

          return {
            id: item.id,
            name: item.name,
            category: item.category,
            icon: iconUrl,
          };
        })
        .filter(Boolean);
    }

    return {
      heading: scene.heading,
      subheading: scene.subheading || "",
      description,
      techItems,
    };
  }, [initialData]);

  // Group tech items by category
  const techByCategory = useMemo(() => {
    if (!sceneData?.techItems) return {};
    return sceneData.techItems.reduce((acc: any, item: any) => {
      const cat = item.category || "other";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {});
  }, [sceneData]);

  // Improved tech positions with better distribution
  const techPositions = useMemo(() => {
    if (!sceneData?.techItems) return [];

    const seededRandom = (seed: string, index: number) => {
      const hash = seed.split("").reduce((acc, char) => {
        return (acc << 5) - acc + char.charCodeAt(0);
      }, index * 1000);
      const x = Math.sin(hash) * 10000;
      return x - Math.floor(x);
    };

    // Create positions with minimum distance enforcement
    const positions: Array<{ x: number; y: number; [key: string]: any }> = [];
    const MIN_DISTANCE = 15;

    sceneData.techItems.forEach((item: any, itemIndex: number) => {
      const seed = item.id || item.name || String(itemIndex);
      let attempts = 0;
      let x: number = 0;
      let y: number = 0;
      let validPosition: boolean = false;

      do {
        const angle = seededRandom(seed, attempts + 1) * Math.PI * 2;
        const distance = 30 + seededRandom(seed, attempts + 2) * 25;

        x = 50 + Math.cos(angle) * distance;
        y = 50 + Math.sin(angle) * distance;

        if (y < 35) y = y + 25;
        x = Math.max(15, Math.min(85, x));
        y = Math.max(35, Math.min(85, y));

        validPosition = positions.every((pos) => {
          const dx: number = pos.x - x;
          const dy: number = pos.y - y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          return dist >= MIN_DISTANCE;
        });

        attempts++;
      } while (!validPosition && attempts < 20);

      positions.push({
        ...item,
        x,
        y,
        delay: itemIndex * 0.15,
        size: 56,
      });
    });

    return positions;
  }, [sceneData]);

  // Current category with smoother transitions
  const { currentCategory, categoryTransitionProgress } = useMemo(() => {
    const categories = Object.keys(techByCategory);
    if (categories.length === 0)
      return { currentCategory: null, categoryTransitionProgress: 0 };

    if (localProgress < 0.15)
      return { currentCategory: null, categoryTransitionProgress: 0 };

    const categoryProgress = (localProgress - 0.15) / 0.85;
    const perCategory = 1 / categories.length;
    const transitionZone = 0.25;

    const categoryIndex = Math.floor(categoryProgress / perCategory);
    const clampedIndex = Math.min(categoryIndex, categories.length - 1);

    const progressInCategory = (categoryProgress % perCategory) / perCategory;
    let transitionProg = 0;

    if (progressInCategory < transitionZone) {
      transitionProg = Math.pow(progressInCategory / transitionZone, 0.6);
    } else if (progressInCategory > 1 - transitionZone) {
      transitionProg = Math.pow(
        1 - (progressInCategory - (1 - transitionZone)) / transitionZone,
        0.6
      );
    } else {
      transitionProg = 1;
    }

    return {
      currentCategory: categories[clampedIndex],
      categoryTransitionProgress: transitionProg,
    };
  }, [techByCategory, localProgress]);

  // Visible tech icons - simplified without complex fade tracking
  const visibleTechIcons = useMemo(() => {
    if (!currentCategory || localProgress < 0.15 || !techPositions.length)
      return [];

    const categoryIcons = techPositions.filter(
      (tech: any) => tech.category === currentCategory
    );
    const categories = Object.keys(techByCategory);
    const categoryIndex = categories.indexOf(currentCategory);
    const categoriesCount = categories.length;

    const categoryProgress = (localProgress - 0.15) / 0.85;
    const perCategoryRange = 1 / categoriesCount;
    const categoryStart = categoryIndex * perCategoryRange;

    const localCategoryProgress = Math.max(
      0,
      Math.min(1, (categoryProgress - categoryStart) / perCategoryRange)
    );

    const MAX_VISIBLE = 4;
    const totalIcons = categoryIcons.length;
    const slowedProgress = Math.pow(localCategoryProgress, 0.5);
    const currentIconIndex = slowedProgress * (totalIcons + MAX_VISIBLE - 1);

    return categoryIcons
      .map((icon: any, idx: number) => {
        const appearAt = idx;
        const disappearAt = idx + MAX_VISIBLE;

        let opacity = 0;
        const fadeInRange = 1.5;
        const fadeOutRange = 1.5;

        if (currentIconIndex < appearAt) {
          opacity = 0;
        } else if (currentIconIndex < appearAt + fadeInRange) {
          opacity = (currentIconIndex - appearAt) / fadeInRange;
        } else if (currentIconIndex < disappearAt) {
          opacity = 1;
        } else if (currentIconIndex < disappearAt + fadeOutRange) {
          opacity = 1 - (currentIconIndex - disappearAt) / fadeOutRange;
        } else {
          opacity = 0;
        }

        const finalOpacity = opacity * categoryTransitionProgress;

        return {
          ...icon,
          opacity: Math.max(0, Math.min(1, finalOpacity)),
          scale: 0.7 + finalOpacity * 0.3,
        };
      })
      .filter((icon: any) => icon.opacity > 0.01);
  }, [
    currentCategory,
    localProgress,
    techByCategory,
    techPositions,
    categoryTransitionProgress,
  ]);

  // Scroll handling
  useEffect(() => {
    const handleScroll = () => {
      const maxScroll = 50000 - window.innerHeight;
      const globalProgress = window.scrollY / maxScroll;

      const MARS_START = 0.13;
      const MARS_END = 0.43;

      let local = 0;

      if (globalProgress < MARS_START) {
        local = 0;
      } else if (globalProgress > MARS_END) {
        local = 1;
      } else {
        local = (globalProgress - MARS_START) / (MARS_END - MARS_START);
      }

      setLocalProgress(local);

      const logThreshold = Math.floor(local * 20);
      if (logThreshold !== lastLogRef.current) {
        console.log(`🔴 Mars: ${Math.round(local * 100)}%`);
        lastLogRef.current = logThreshold;
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!sceneData) return null;

  const showText = localProgress >= 0 && localProgress < 0.18;
  const textOpacity =
    localProgress < 0.04
      ? localProgress / 0.04
      : localProgress >= 0.13 && localProgress < 0.18
        ? Math.pow(1 - (localProgress - 0.13) / 0.05, 0.7)
        : localProgress >= 0.04 && localProgress < 0.13
          ? 1
          : 0;

  const showTechLabel = localProgress >= 0.15;
  const techLabelOpacity = showTechLabel
    ? Math.min(1, categoryTransitionProgress * 1.2)
    : 0;

  const categoryLabels: Record<string, string> = {
    "frontend-framework": "Frontend Frameworks",
    styling: "Styling",
    animation: "Animation",
    "3d-graphics": "3D & Graphics",
    "backend-database": "Backend & Database",
    "cms-tools": "CMS & Tools",
    deployment: "Deployment",
    "payment-ecommerce": "Payment",
  };

  return (
    <>
      {/* TEXT PHASE */}
      {showText && (
        <div
          className="fixed inset-0 pointer-events-none z-40 transition-opacity duration-700 ease-out"
          style={{ opacity: textOpacity }}
        >
          {/* Heading - Top Left */}
          <div className="absolute top-32 left-32 max-w-xl">
            <div className="relative">
              <div className="absolute -top-2 -left-2 w-12 h-12 border-t-2 border-l-2 border-red-500" />
              <div className="absolute -bottom-2 -right-2 w-12 h-12 border-b-2 border-r-2 border-red-500" />

              <div className="p-6 space-y-2">
                {sceneData.subheading && (
                  <p className="text-sm tracking-[0.3em] text-gray-400 uppercase">
                    {sceneData.subheading}
                  </p>
                )}
                <h1 className="text-6xl font-bold text-white">
                  <EncryptedText
                    text={sceneData.heading}
                    revealDelayMs={15}
                    encryptedClassName="text-gray-500"
                    revealedClassName="text-white"
                  />
                </h1>
              </div>
            </div>
          </div>

          {/* Description - Bottom Right */}
          {sceneData.description && (
            <div className="absolute bottom-32 right-32 max-w-md">
              <div className="relative">
                <div className="absolute -top-2 -left-2 w-8 h-8 border-t border-l border-red-500/50" />
                <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b border-r border-red-500/50" />
                <p className="text-base text-gray-300 leading-relaxed p-4 bg-black/20 backdrop-blur-sm">
                  {sceneData.description}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TECH PHASE */}
      {showTechLabel && currentCategory && (
        <div className="fixed inset-0 pointer-events-none z-40">
          {/* Category Label */}
          <div
            className="absolute top-20 left-1/2 -translate-x-1/2"
            style={{
              opacity: techLabelOpacity,
              transition: "opacity 1200ms ease-in-out",
            }}
          >
            <div className="relative px-8 py-4 bg-black/30 backdrop-blur-md border border-red-500/40">
              <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-red-500" />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-red-500" />
              <h2 className="text-2xl font-bold tracking-wider text-white uppercase">
                {categoryLabels[currentCategory] || currentCategory}
              </h2>
            </div>
          </div>

          {/* Tech Icons */}
          {visibleTechIcons.map((tech: any) => (
            <div
              key={tech.id}
              className="absolute pointer-events-auto cursor-pointer"
              style={{
                left: `${tech.x}%`,
                top: `${tech.y}%`,
                transform: `translate(-50%, -50%) scale(${tech.scale})`,
                opacity: tech.opacity,
                animation: `float ${3 + tech.delay}s ease-in-out infinite`,
                animationDelay: `${tech.delay}s`,
              }}
              onMouseEnter={() => setHoveredTech(tech.id)}
              onMouseLeave={() => setHoveredTech(null)}
            >
              <div
                className="relative rounded-full bg-white p-3 shadow-2xl ring-2 ring-red-500/20"
                style={{ width: tech.size, height: tech.size }}
              >
                <img
                  src={tech.icon}
                  alt={tech.name}
                  className="w-full h-full object-contain"
                />
                {hoveredTech === tech.id && (
                  <div className="absolute inset-0 rounded-full bg-red-500/20 animate-pulse" />
                )}
              </div>

              {hoveredTech === tech.id && (
                <div className="absolute top-full mt-3 left-1/2 -translate-x-1/2 whitespace-nowrap z-50">
                  <div className="px-4 py-2 bg-black border-2 border-red-500/60 shadow-2xl rounded">
                    <p className="text-sm font-bold text-white">{tech.name}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes float {
          0%, 100% { transform: translate(-50%, -50%) translateY(0); }
          50% { transform: translate(-50%, -50%) translateY(-12px); }
        }
      `}</style>
    </>
  );
};

export default MarsHeroUI;
