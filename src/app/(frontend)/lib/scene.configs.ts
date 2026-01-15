import { SceneConfig, SceneType } from "@/app/(frontend)/types/scenes.types";

export const SCENE_CONFIGS: Record<SceneType, SceneConfig> = {
  blackhole: {
    type: "blackhole",
    title: "The Singularity",
    subtitle: "Where spacetime bends",
    transitionStart: 0,
    transitionEnd: 0.11,
    shouldDispose: false,
  },
  mars: {
    type: "mars",
    title: "Journey to Mars",
    subtitle: "The Red Planet awaits",
    transitionStart: 0.11,
    transitionEnd: 0.43,
    preloadAt: 0.09,
    shouldDispose: true,
  },
  marssurface: {
    type: "marssurface",
    title: "Mars Surface",
    subtitle: "Standing on another world",
    transitionStart: 0.45,
    transitionEnd: 0.65,
    preloadAt: 0.39,
    shouldDispose: true,
  },
  earth: {
    type: "earth",
    title: "Earth Orbit",
    subtitle: "Approaching the Warship",
    transitionStart: 0.65,
    transitionEnd: 0.87,
    preloadAt: 0.61,
    shouldDispose: true,
  },
  spaceshipcorridor: {
    type: "spaceshipcorridor",
    title: "Inside the Warship",
    subtitle: "Navigating the corridor",
    transitionStart: 0.87,
    transitionEnd: 1.0,
    preloadAt: 0.83,
    shouldDispose: true,
  },
};

export const TOTAL_SCROLL_HEIGHT = 50000; // INCREASED!

export function getLocalProgress(
  scrollProgress: number,
  sceneType: SceneType
): number | null {
  const config = SCENE_CONFIGS[sceneType];
  if (
    scrollProgress < config.transitionStart ||
    scrollProgress >= config.transitionEnd
  ) {
    return null;
  }

  const range = config.transitionEnd - config.transitionStart;
  return (scrollProgress - config.transitionStart) / range;
}
