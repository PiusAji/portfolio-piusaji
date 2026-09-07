"use client";

import { useBlackHoleScrollControl } from "@/app/(frontend)/hooks/useBlackHoleScrollControll";
import AssetPreloader from "@/app/(frontend)/lib/preloader";
import {
  getLocalProgress,
  SCENE_CONFIGS,
  TOTAL_SCROLL_HEIGHT,
} from "@/app/(frontend)/lib/scene.configs";
import { SceneManager } from "@/app/(frontend)/lib/sceneManager";
import { SceneUpdaters } from "@/app/(frontend)/lib/sceneUpdater";
import { TransitionManager } from "@/app/(frontend)/lib/transitionManager";
import { SceneType } from "@/app/(frontend)/types/scenes.types";
import { useState, useEffect, useRef, useCallback } from "react";
import * as THREE from "three";
import { BlackholeHeroUI } from "./ui/BlackHoleUi";
import Preloader from "./Preloader";
import MarsHeroUI from "./ui/MarsHeroUi";
import { initializePayload } from "@/app/actions/init-payload";
import { MarsSurfaceUI } from "./ui/MarsSurfaceUI";
import EarthUI from "./ui/EarthUI";
import SpaceshipCorridorUI from "./ui/SpaceshipCorridorUI";
import SceneNav from "./ui/SceneNav";

AssetPreloader.initPreloading();

export default function MultiScenePortfolio() {
  const [isLoading, setIsLoading] = useState(true);
  const [isContentReady, setIsContentReady] = useState(false);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [contentData, setContentData] = useState<any>(null);
  const currentSceneRef = useRef<SceneType>("blackhole");
  const scrollProgressRef = useRef<number>(0);
  const wasTransitioningRef = useRef<boolean>(false);
  const lastActiveSceneRef = useRef<SceneType>("blackhole");
  const isBlackholeInitialized = useRef<boolean>(false);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentScene, setCurrentScene] = useState<SceneType>("blackhole");
  const [fps, setFps] = useState(0);
  const [memoryUsage, setMemoryUsage] = useState<{
    used: number;
    total: number;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const sceneManagerRef = useRef<SceneManager>(new SceneManager());

  useEffect(() => {
    if (isLoading) {
      document.body.style.overflow = "hidden";
      document.body.style.height = "100vh";
    } else {
      document.body.style.overflow = "";
      document.body.style.height = "";
    }

    return () => {
      document.body.style.overflow = "";
      document.body.style.height = "";
    };
  }, [isLoading]);

  useEffect(() => {
    currentSceneRef.current = currentScene;
  }, [currentScene]);

  useEffect(() => {
    if (isLoading) {
      // Prevent scrolling
      document.body.style.overflow = "hidden";
      document.body.style.height = "100vh";
    } else {
      // Re-enable scrolling
      document.body.style.overflow = "";
      document.body.style.height = "";
    }

    return () => {
      document.body.style.overflow = "";
      document.body.style.height = "";
    };
  }, [isLoading]);

  useEffect(() => {
    const preloadAllContent = async () => {
      try {
        console.log("🔄 Initializing Payload...");
        const healthResponse = await fetch("/api/health");
        const healthData = await healthResponse.json();

        if (healthData.status !== "ok") {
          console.warn("⚠️ Health check failed, retrying...");
          await new Promise((resolve) => setTimeout(resolve, 1500));
          await fetch("/api/health");
        }

        console.log("✅ Payload initialized successfully");
        await new Promise((resolve) => setTimeout(resolve, 300));

        // ✅ USE NEW CUSTOM API ENDPOINT
        const sceneTypes = [
          "blackhole",
          "mars",
          "mars-surface",
          "earth-orbit",
          "warship",
        ];

        const promises = sceneTypes.map(async (sceneType) => {
          // Use custom endpoint that properly populates relationships
          const response = await fetch(
            `/api/scenes-full?sceneType=${sceneType}`
          );
          const data = await response.json();

          console.log(`🔍 Fetching ${sceneType}:`, data);

          if (data.docs?.[0]) {
            console.log(`📸 Image data for ${sceneType}:`, {
              hasImage: !!data.docs[0].image,
              imageType: typeof data.docs[0].image,
              imageData: data.docs[0].image,
              cloudinaryUrl: data.docs[0].image?.cloudinaryUrl,
              url: data.docs[0].image?.url,
              filename: data.docs[0].image?.filename,
            });

            if (sceneType === "mars" && data.docs[0].techStackItems) {
              console.log(
                `🔧 Tech stack for ${sceneType}:`,
                data.docs[0].techStackItems.map((item: any) => ({
                  name: item.name,
                  hasIcon: !!item.icon,
                  iconType: typeof item.icon,
                  iconData: item.icon,
                  cloudinaryUrl: item.icon?.cloudinaryUrl,
                  url: item.icon?.url,
                  filename: item.icon?.filename,
                }))
              );
            }

            AssetPreloader.cacheSceneData(sceneType, data.docs[0]);
          }
          return { sceneType, data: data.docs?.[0] };
        });

        const results = await Promise.all(promises);

        console.log("📦 All results:", results);

        const allContent: Record<string, any> = {};
        const keyMapping: Record<string, string> = {
          blackhole: "blackhole",
          mars: "mars",
          "mars-surface": "marssurface",
          "earth-orbit": "earth",
          warship: "spaceshipcorridor",
        };

        results.forEach(({ sceneType, data }) => {
          if (data) {
            const mappedKey = keyMapping[sceneType] || sceneType;
            allContent[mappedKey] = data;
            console.log(`✅ Mapped ${sceneType} → ${mappedKey}:`, data.heading);
          }
        });

        // ⭐ ADD THIS - Fetch projects
        console.log("📦 Fetching projects...");
        // ⭐ CHANGE THIS LINE
        const projectsResponse = await fetch("/api/projects-full"); // ← Changed from '/api/projects?limit=100'
        const projectsData = await projectsResponse.json();
        allContent.projects = projectsData.docs || [];
        console.log(`✅ Loaded ${allContent.projects.length} projects`);

        console.log("🗂️ Final contentData keys:", Object.keys(allContent));

        setContentData(allContent);
        setIsContentReady(true);
      } catch (error) {
        console.error("❌ Content preload error:", error);
        setIsContentReady(true);
      }
    };

    preloadAllContent();
  }, []);

  useEffect(() => {
    if (isSceneReady && isContentReady) {
      setIsLoading(false);
    }
  }, [isSceneReady, isContentReady]);

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
  }, [scrollProgress]);

  useBlackHoleScrollControl(currentScene);

  const getActiveScene = (progress: number): SceneType => {
    if (progress < SCENE_CONFIGS.mars.transitionStart) return "blackhole";
    if (progress < SCENE_CONFIGS.marssurface.transitionStart) return "mars";
    if (progress < SCENE_CONFIGS.earth.transitionStart) return "marssurface";
    if (progress < SCENE_CONFIGS.spaceshipcorridor.transitionStart)
      return "earth";
    return "spaceshipcorridor";
  };

  const getTransitionState = (
    progress: number
  ): {
    isTransitioning: boolean;
    fromScene: SceneType | null;
    toScene: SceneType | null;
    transitionProgress: number;
    direction: "forward" | "backward";
  } => {
    const sceneOrder: SceneType[] = [
      "blackhole",
      "mars",
      "marssurface",
      "earth",
      "spaceshipcorridor",
    ];

    for (let i = 0; i < sceneOrder.length - 1; i++) {
      const currentSceneType = sceneOrder[i];
      const nextSceneType = sceneOrder[i + 1];
      const nextConfig = SCENE_CONFIGS[nextSceneType];

      const transitionZone = 0.04;
      const transitionStart = nextConfig.transitionStart - transitionZone;
      const transitionEnd = nextConfig.transitionStart + transitionZone;

      if (progress >= transitionStart && progress <= transitionEnd) {
        const transitionProgress =
          (progress - transitionStart) / (transitionZone * 2);
        return {
          isTransitioning: true,
          fromScene: currentSceneType,
          toScene: nextSceneType,
          transitionProgress: Math.max(0, Math.min(1, transitionProgress)),
          direction: "forward",
        };
      }
    }

    // Check for backward transitions
    for (let i = sceneOrder.length - 1; i > 0; i--) {
      const currentSceneType = sceneOrder[i];
      const prevSceneType = sceneOrder[i - 1];
      const currentConfig = SCENE_CONFIGS[currentSceneType];

      const transitionZone = 0.04;
      const transitionStart = currentConfig.transitionStart - transitionZone;
      const transitionEnd = currentConfig.transitionStart + transitionZone;

      if (progress >= transitionStart && progress <= transitionEnd) {
        const transitionProgress =
          (progress - transitionStart) / (transitionZone * 2);
        return {
          isTransitioning: true,
          fromScene: currentSceneType,
          toScene: prevSceneType,
          transitionProgress: 1 - Math.max(0, Math.min(1, transitionProgress)),
          direction: "backward",
        };
      }
    }

    return {
      isTransitioning: false,
      fromScene: null,
      toScene: null,
      transitionProgress: 0,
      direction: "forward",
    };
  };

  useEffect(() => {
    let rafId: number | null = null;
    let lastProgress = -1;

    const handleScroll = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);

      rafId = requestAnimationFrame(() => {
        const maxScroll = TOTAL_SCROLL_HEIGHT - window.innerHeight;
        const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);

        if (Math.abs(progress - lastProgress) > 0.001) {
          setScrollProgress(progress);
          lastProgress = progress;
        }

        const marsSurfaceConfig = SCENE_CONFIGS.marssurface;
        if (
          progress >= (marsSurfaceConfig.preloadAt || 0) &&
          !AssetPreloader.getMarsSurfaceCache()
        ) {
          AssetPreloader.preloadMarsSurfaceModel();
        }

        const earthConfig = SCENE_CONFIGS.earth;
        if (
          progress >= (earthConfig.preloadAt || 0) &&
          !AssetPreloader.getEarthCache()
        ) {
          AssetPreloader.preloadEarthModel();
        }

        const spaceshipCorridorConfig = SCENE_CONFIGS.spaceshipcorridor;
        if (
          progress >= (spaceshipCorridorConfig.preloadAt || 0) &&
          !AssetPreloader.getSpaceshipCorridorCache()
        ) {
          AssetPreloader.preloadSpaceshipCorridorModel();
        }

        const activeScene = getActiveScene(progress);
        if (activeScene !== currentSceneRef.current) {
          setCurrentScene(activeScene);
        }

        rafId = null;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!containerRef.current || rendererRef.current) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const initScenes = async () => {
      try {
        await sceneManagerRef.current.initScene("blackhole", renderer);
        isBlackholeInitialized.current = true;

        // Wait for 2 frames to ensure scene is rendered
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setIsSceneReady(true);
          });
        });
      } catch (error) {
        console.error("Scene initialization error:", error);
        setIsSceneReady(true);
      }
    };
    initScenes();

    let time = 0;
    let delta = 0;
    let lastFrame = Date.now();

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);

      const now = Date.now();
      delta = (now - lastFrame) / 1000;
      time += delta;
      lastFrame = now;

      const currentScrollProgress = scrollProgressRef.current;
      const transitionState = getTransitionState(currentScrollProgress);
      const activeScene = getActiveScene(currentScrollProgress);

      if (activeScene === "blackhole" && !isBlackholeInitialized.current) {
        return;
      }

      const updateScene = (sceneType: SceneType) => {
        const scene = sceneManagerRef.current.getScene(sceneType);
        const camera = sceneManagerRef.current.getCamera(sceneType);
        if (!scene || !camera) return;

        if (sceneType === "blackhole") {
          const blackholeData =
            sceneManagerRef.current.getAdditionalData("blackhole");
          if (blackholeData) {
            SceneUpdaters.updateBlackHole(
              blackholeData,
              time,
              delta,
              currentScrollProgress
            );
          }
        } else if (sceneType === "mars") {
          SceneUpdaters.updateMars(scene, time, camera, currentScrollProgress);
        } else if (sceneType === "marssurface") {
          SceneUpdaters.updateMarsSurface(
            scene,
            time,
            camera,
            currentScrollProgress
          );
        } else if (sceneType === "earth") {
          SceneUpdaters.updateEarth(scene, time, camera, currentScrollProgress);
        } else if (sceneType === "spaceshipcorridor") {
          SceneUpdaters.updateSpaceshipCorridor(
            scene,
            time,
            camera,
            currentScrollProgress
          );
        }
      };

      if (
        transitionState.isTransitioning &&
        transitionState.fromScene &&
        transitionState.toScene
      ) {
        wasTransitioningRef.current = true;

        // Ensure both scenes are initialized
        if (!sceneManagerRef.current.getScene(transitionState.fromScene)) {
          sceneManagerRef.current.initScene(
            transitionState.fromScene,
            renderer
          );
        }
        if (!sceneManagerRef.current.getScene(transitionState.toScene)) {
          sceneManagerRef.current.initScene(transitionState.toScene, renderer);
        }

        updateScene(transitionState.fromScene);
        updateScene(transitionState.toScene);

        const scene1 = sceneManagerRef.current.getScene(
          transitionState.fromScene
        );
        const camera1 = sceneManagerRef.current.getCamera(
          transitionState.fromScene
        );
        const scene2 = sceneManagerRef.current.getScene(
          transitionState.toScene
        );
        const camera2 = sceneManagerRef.current.getCamera(
          transitionState.toScene
        );

        if (scene1 && camera1 && scene2 && camera2) {
          const data1 =
            transitionState.fromScene === "blackhole"
              ? sceneManagerRef.current.getAdditionalData("blackhole")
              : undefined;
          const data2 =
            transitionState.toScene === "blackhole"
              ? sceneManagerRef.current.getAdditionalData("blackhole")
              : undefined;

          // Render transition with correct scene order based on direction
          if (transitionState.direction === "forward") {
            TransitionManager.renderTransition(
              renderer,
              scene1,
              camera1,
              scene2,
              camera2,
              transitionState.transitionProgress,
              data1,
              data2
            );
          } else {
            // Backward: swap scenes and invert progress
            TransitionManager.renderTransition(
              renderer,
              scene2,
              camera2,
              scene1,
              camera1,
              transitionState.transitionProgress,
              data2,
              data1
            );
          }
        }

        lastActiveSceneRef.current = activeScene;
      } else {
        if (wasTransitioningRef.current) {
          TransitionManager.disposeTransitionResources();

          const sceneOrder: SceneType[] = [
            "blackhole",
            "mars",
            "marssurface",
            "earth",
            "spaceshipcorridor",
          ];

          sceneOrder.forEach((sceneType) => {
            const isActive = sceneType === activeScene;
            const isBlackhole = sceneType === "blackhole";

            if (!isActive && !isBlackhole) {
              const config = SCENE_CONFIGS[sceneType];
              if (
                config.shouldDispose &&
                sceneManagerRef.current.hasScene(sceneType)
              ) {
                sceneManagerRef.current.disposeScene(sceneType);
              }
            }
          });

          wasTransitioningRef.current = false;
        }

        // Ensure current scene is initialized
        if (!sceneManagerRef.current.getScene(activeScene)) {
          sceneManagerRef.current.initScene(activeScene, renderer);
        }

        updateScene(activeScene);

        const scene = sceneManagerRef.current.getScene(activeScene);
        const camera = sceneManagerRef.current.getCamera(activeScene);

        if (scene && camera) {
          if (activeScene === "blackhole") {
            const blackholeData =
              sceneManagerRef.current.getAdditionalData("blackhole");
            if (blackholeData?.useComposer) {
              blackholeData.composer.setSize(
                window.innerWidth,
                window.innerHeight
              );
              blackholeData.bloomPass.strength = 1.0;
              blackholeData.bloomPass.radius = 0.5;
              blackholeData.bloomPass.threshold = 0.6;
              blackholeData.composer.render();
            }
          } else {
            renderer.render(scene, camera);
          }
        }

        lastActiveSceneRef.current = activeScene;
      }
    };
    animate();

    const handleResize = () => {
      // Resize all loaded scenes
      const sceneOrder: SceneType[] = [
        "blackhole",
        "mars",
        "marssurface",
        "earth",
        "spaceshipcorridor",
      ];
      sceneOrder.forEach((sceneType) => {
        const camera = sceneManagerRef.current.getCamera(sceneType);
        if (camera) {
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.updateProjectionMatrix();
        }
      });

      renderer.setSize(window.innerWidth, window.innerHeight);
      TransitionManager.resize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationIdRef.current) cancelAnimationFrame(animationIdRef.current);

      // Dispose all scenes on unmount
      [
        "blackhole",
        "mars",
        "marssurface",
        "earth",
        "spaceshipcorridor",
      ].forEach((sceneType) => {
        if (sceneManagerRef.current.hasScene(sceneType as SceneType)) {
          sceneManagerRef.current.disposeScene(sceneType as SceneType);
        }
      });

      TransitionManager.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (containerRef.current?.contains(renderer.domElement)) {
        containerRef.current.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    let frameCount = 0;
    let lastTime = performance.now();

    const measureFPS = () => {
      frameCount++;
      const currentTime = performance.now();

      if (currentTime >= lastTime + 1000) {
        const currentFps = Math.round(
          (frameCount * 1000) / (currentTime - lastTime)
        );
        setFps(currentFps);
        frameCount = 0;
        lastTime = currentTime;

        // Memory monitoring
        if ((performance as any).memory) {
          const memory = (performance as any).memory;
          setMemoryUsage({
            used: Math.round(memory.usedJSHeapSize / 1048576), // MB
            total: Math.round(memory.totalJSHeapSize / 1048576), // MB
          });
        }
      }

      requestAnimationFrame(measureFPS);
    };

    const rafId = requestAnimationFrame(measureFPS);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const config = SCENE_CONFIGS[currentScene];
  const transitionState = getTransitionState(scrollProgress);

  const handleSceneNavigation = (targetScene: SceneType) => {
    const config = SCENE_CONFIGS[targetScene];
    const targetScroll = config.transitionStart * (TOTAL_SCROLL_HEIGHT - window.innerHeight);
    window.scrollTo({ top: targetScroll, behavior: 'smooth' });
  };
   

  return (
    <>
      {/* Preloader - shows while loading */}
      {/* Keep preloader visible during fade transition */}
      <Preloader
        isContentReady={isContentReady}
        isSceneReady={isSceneReady}
        onComplete={() => {
          // This gets called AFTER the fade animation completes
          console.log("🎬 Transition complete!");
        }}
      />

      <div
        style={{
          height: `${TOTAL_SCROLL_HEIGHT}px`,
          width: "100%",
          position: "relative",
        }}
      />

      <div
        ref={containerRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          opacity: isLoading ? 0 : 1,
          transition: "opacity 1s ease-in-out",
        }}
      />

      {!isLoading && (
        <SceneNav
          currentScene={currentScene}
          scrollProgress={scrollProgress}
          onSceneClick={handleSceneNavigation}
        />
      )}

      {/* BlackholeHeroUI Component */}
      {!isLoading &&
        currentScene === "blackhole" &&
        !transitionState.isTransitioning &&
        contentData?.blackhole && (
          <BlackholeHeroUI initialData={contentData.blackhole} />
        )}

      {/* MarsHeroUI Component */}
      {!isLoading &&
        currentScene === "mars" &&
        !transitionState.isTransitioning &&
        contentData?.mars && <MarsHeroUI initialData={contentData.mars} />}

      {/* MarsSurfaceUI Component */}
      {!isLoading &&
        currentScene === "marssurface" &&
        !transitionState.isTransitioning &&
        contentData?.marssurface && (
          <MarsSurfaceUI
            initialData={contentData.marssurface}
            scrollProgress={
              getLocalProgress(scrollProgress, "marssurface") || 0
            } // ← LOCAL PROGRESS!
          />
        )}
      {/* EarthUI Component */}
      {!isLoading &&
        currentScene === "earth" &&
        !transitionState.isTransitioning &&
        contentData?.earth && (
          <EarthUI
            initialData={contentData.earth}
            allProjects={contentData.projects || []}
            scrollProgress={getLocalProgress(scrollProgress, "earth") || 0}
          />
        )}
      {/* SpaceshipCorridorUI Component */}
      {!isLoading &&
        currentScene === "spaceshipcorridor" &&
        !transitionState.isTransitioning &&
        contentData?.spaceshipcorridor && (
          <SpaceshipCorridorUI
            initialData={contentData.spaceshipcorridor}
            scrollProgress={
              getLocalProgress(scrollProgress, "spaceshipcorridor") || 0
            }
          />
        )}

      {/* Debug UI */}
      <div
        style={{
          position: "fixed",
          bottom: "2rem",
          left: "2rem",
          color: "white",
          fontFamily: "monospace",
          fontSize: "0.9rem",
          opacity: 0.6,
          pointerEvents: "none",
          zIndex: 20,
        }}
      >
        {Math.round(scrollProgress * 100)}% • {currentScene.toUpperCase()}
        {process.env.NODE_ENV === "development" && (
          <>
            {transitionState.isTransitioning && (
              <>
                <br />
                <span style={{ color: "#44ff88" }}>
                  {transitionState.direction.toUpperCase()}{" "}
                  {Math.round(transitionState.transitionProgress * 100)}%
                </span>
              </>
            )}
            <br />
            <span
              style={{
                color: fps < 30 ? "#ff4444" : fps < 50 ? "#ffaa00" : "#44ff44",
                fontWeight: "bold",
              }}
            >
              {fps} FPS
            </span>
            {memoryUsage && (
              <>
                <br />
                <span
                  style={{
                    color: memoryUsage.used > 1500 ? "#ff4444" : "#44ff88",
                  }}
                >
                  JS: {memoryUsage.used}MB
                </span>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
