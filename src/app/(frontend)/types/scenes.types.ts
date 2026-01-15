import * as THREE from "three";

export type SceneType =
  | "blackhole"
  | "mars"
  | "marssurface"
  | "earth"
  | "spaceshipcorridor";

export interface SceneConfig {
  type: SceneType;
  title: string;
  subtitle: string;
  transitionStart: number;
  transitionEnd: number;
  preloadAt?: number;
  shouldDispose?: boolean;
}

export interface SceneData {
  scene: THREE.Scene | any;
  camera: THREE.PerspectiveCamera | any;
  additionalData?: any;
}
