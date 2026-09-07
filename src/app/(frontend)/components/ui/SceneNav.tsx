"use client";

import { SceneType } from "@/app/(frontend)/types/scenes.types";
import { SCENE_CONFIGS } from "@/app/(frontend)/lib/scene.configs";
import { Home, Cpu, GitBranch, FolderKanban, Mail, ChevronUp, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";

interface SceneNavProps {
  currentScene: SceneType;
  scrollProgress: number;
  onSceneClick: (scene: SceneType) => void;
}

const SCENE_LABELS: Record<SceneType, string> = {
  blackhole: "Introduction",
  mars: "Tech Stack",
  marssurface: "Process",
  earth: "Projects",
  spaceshipcorridor: "Contact",
};

const SCENE_ICONS: Record<SceneType, any> = {
  blackhole: Home,
  mars: Cpu,
  marssurface: GitBranch,
  earth: FolderKanban,
  spaceshipcorridor: Mail,
};

export default function SceneNav({
  currentScene,
  scrollProgress,
  onSceneClick,
}: SceneNavProps) {
  const sceneOrder: SceneType[] = [
    "blackhole",
    "mars",
    "marssurface",
    "earth",
    "spaceshipcorridor",
  ];

  // Mobile menu state
  const [isMobileMenuVisible, setIsMobileMenuVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Auto-hide menu on scroll
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        // Scrolling down - hide menu
        setIsMobileMenuVisible(false);
      } else {
        // Scrolling up - show menu
        setIsMobileMenuVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  // Total number of lines to display
  const totalLines = 50;

  // Scroll to top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Scroll to bottom
  const scrollToBottom = () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
  };

  // Get scene markers - map to specific line indices
  const sceneLineIndices = new Map<number, { scene: SceneType; label: string }>();
  
  sceneOrder.forEach(scene => {
    const position = SCENE_CONFIGS[scene].transitionStart;
    const lineIndex = Math.round(position * totalLines);
    sceneLineIndices.set(lineIndex, {
      scene,
      label: SCENE_LABELS[scene]
    });
  });

  // Get scene info for a specific line index
  const getLineScene = (index: number) => {
    return sceneLineIndices.get(index) || null;
  };

  // Check if line should be highlighted (current scroll position)
  const isLineActive = (index: number) => {
    const linePosition = index / totalLines;
    return Math.abs(linePosition - scrollProgress) < 0.015;
  };

  return (
    <>
      {/* Desktop Navigation - Scrollbar with Lines */}
      <nav className="hidden md:flex fixed right-6 top-0 h-screen flex-col items-end justify-center z-50 py-12 gap-[2px]">
        {/* Scroll to top arrow */}
        <button
          onClick={scrollToTop}
          className="mb-4 p-1 text-primary/40 hover:text-primary transition-colors flex items-center justify-end w-full"
        >
          <ChevronUp className="w-5 h-5" />
        </button>

        {/* Lines container */}
        <div className="flex-1 flex flex-col justify-between items-end gap-[3px] py-2">
          {Array.from({ length: totalLines }).map((_, index) => {
            const sceneMarker = getLineScene(index);
            const isActive = isLineActive(index);
            const hasLabel = sceneMarker !== null;
            const isCurrentScene = hasLabel && sceneMarker.scene === currentScene;

            return (
              <div
                key={index}
                className="relative flex items-center justify-end gap-2 group"
              >
                {/* Scene label - only show if this is a scene marker */}
                {hasLabel && (
                  <span
                    className={`
                      font-mono text-xs font-bold uppercase tracking-[0.15em] whitespace-nowrap transition-all duration-300
                      ${
                        isCurrentScene
                          ? "text-primary opacity-100 drop-shadow-[0_0_8px_rgba(99,179,87,0.6)]"
                          : "text-gray-400 opacity-0 group-hover:opacity-100"
                      }
                    `}
                  >
                    {sceneMarker.label}
                  </span>
                )}

                {/* Horizontal line */}
                <div
                  className={`
                    h-[2px] transition-all duration-300
                    ${hasLabel ? 'cursor-pointer' : ''}
                    ${
                      hasLabel
                        ? isCurrentScene
                          ? "w-12 bg-primary shadow-[0_0_12px_rgba(99,179,87,0.8)]"
                          : "w-8 bg-gray-500/50 hover:bg-gray-400/70"
                        : isActive
                        ? "w-4 bg-primary/70"
                        : "w-4 bg-gray-500/50"
                    }
                  `}
                  onClick={() => {
                    if (hasLabel) {
                      onSceneClick(sceneMarker.scene);
                    }
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Scroll to bottom arrow */}
        <button
          onClick={scrollToBottom}
          className="mt-4 p-1 text-primary/40 hover:text-primary transition-colors flex items-center justify-end w-full"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      </nav>

      {/* Mobile Navigation - Auto-hide on scroll */}
      <nav className={`md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
        isMobileMenuVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'
      }`}>
        <div className="flex items-center gap-6 px-8 py-4 rounded-full bg-black/40 backdrop-blur-md border border-primary/20">
          {sceneOrder.map((scene) => {
            const Icon = SCENE_ICONS[scene];
            const isActive = currentScene === scene;

            return (
              <button
                key={scene}
                onClick={() => onSceneClick(scene)}
                className={`
                  relative p-2 rounded-full transition-all duration-300
                  ${
                    isActive
                      ? "text-primary"
                      : "text-primary/40 hover:text-primary/70"
                  }
                `}
              >
                <Icon
                  className={`
                    w-5 h-5 transition-all duration-300
                    ${isActive ? "drop-shadow-[0_0_8px_rgba(99,179,87,0.8)]" : ""}
                  `}
                />
                
                {/* Active indicator dot */}
                {isActive && (
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary shadow-[0_0_8px_rgba(99,179,87,0.8)]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}