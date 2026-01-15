import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

class AssetPreloader {
  private static marsSurfaceCache: THREE.Object3D | null = null;
  private static marsPlanetCache: THREE.Object3D | null = null;
  private static earthCache: THREE.Object3D | null = null;
  private static spaceshipCorridorCache: THREE.Object3D | null = null;
  private static blackHoleTexturesCache: Map<string, THREE.Texture> | null =
    null;
  private static circleTextureCache: THREE.Texture | null = null;
  private static loadingFlags = {
    marsSurface: false,
    marsPlanet: false,
    earth: false,
    spaceshipCorridor: false,
    blackHoleTextures: false,
  };

  static preloadBlackHoleTextures() {
    if (this.blackHoleTexturesCache || this.loadingFlags.blackHoleTextures)
      return;
    this.loadingFlags.blackHoleTextures = true;

    const textureLoader = new THREE.TextureLoader();
    const textures = new Map<string, THREE.Texture>();
    const texturePaths = {
      bg1: "/assets/milkyway.jpg",
      star: "/assets/star_noise.png",
      disk: "/assets/accretion_disk.png",
    };

    let loadedCount = 0;
    const totalTextures = Object.keys(texturePaths).length;

    Object.entries(texturePaths).forEach(([key, path]) => {
      textureLoader.load(
        path,
        (texture) => {
          texture.minFilter = THREE.LinearFilter;
          texture.magFilter = THREE.LinearFilter;
          texture.generateMipmaps = false;
          texture.anisotropy = 1;
          textures.set(key, texture);
          loadedCount++;
          if (loadedCount === totalTextures) {
            this.blackHoleTexturesCache = textures;
            this.loadingFlags.blackHoleTextures = false;
          }
        },
        undefined,
        () => {
          loadedCount++;
          if (loadedCount === totalTextures)
            this.loadingFlags.blackHoleTextures = false;
        }
      );
    });
  }

  static preloadMarsSurfaceModel() {
    if (this.marsSurfaceCache || this.loadingFlags.marsSurface) return;
    this.loadingFlags.marsSurface = true;

    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/v1/decoders/");
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      "/3dmodel/scene3-v-1.glb",
      (gltf) => {
        this.marsSurfaceCache = gltf.scene;
        this.loadingFlags.marsSurface = false;
        dracoLoader.dispose();
      },
      undefined,
      () => {
        this.loadingFlags.marsSurface = false;
      }
    );
  }

  static preloadMarsPlanetModel() {
    if (this.marsPlanetCache || this.loadingFlags.marsPlanet) return;
    this.loadingFlags.marsPlanet = true;

    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/v1/decoders/");
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      "/3dmodel/Mars.glb",
      (gltf) => {
        this.marsPlanetCache = gltf.scene;
        this.loadingFlags.marsPlanet = false;
        dracoLoader.dispose();
      },
      undefined,
      () => {
        this.loadingFlags.marsPlanet = false;
      }
    );
  }

  static preloadEarthModel() {
    if (this.earthCache || this.loadingFlags.earth) return;
    this.loadingFlags.earth = true;

    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/v1/decoders/");
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      "/3dmodel/Earth.glb",
      (gltf) => {
        this.earthCache = gltf.scene;
        this.loadingFlags.earth = false;
        dracoLoader.dispose();
      },
      undefined,
      () => {
        this.loadingFlags.earth = false;
      }
    );
  }
  private static sceneDataCache: Map<string, any> = new Map();

  static cacheSceneData(sceneType: string, data: any) {
    this.sceneDataCache.set(sceneType, data);
  }

  static getSceneData(sceneType: string) {
    return this.sceneDataCache.get(sceneType);
  }

  static preloadSpaceshipCorridorModel() {
    if (this.spaceshipCorridorCache || this.loadingFlags.spaceshipCorridor)
      return;
    this.loadingFlags.spaceshipCorridor = true;

    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/v1/decoders/");
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      "/3dmodel/Spaceshipcorridor-v1.glb",
      (gltf) => {
        this.spaceshipCorridorCache = gltf.scene;
        this.loadingFlags.spaceshipCorridor = false;
        dracoLoader.dispose();
      },
      undefined,
      () => {
        this.loadingFlags.spaceshipCorridor = false;
      }
    );
  }

  static getMarsSurfaceCache = () => this.marsSurfaceCache;
  static getMarsPlanetCache = () => this.marsPlanetCache;
  static getEarthCache = () => this.earthCache;
  static getSpaceshipCorridorCache = () => this.spaceshipCorridorCache;
  static getBlackHoleTexturesCache = () => this.blackHoleTexturesCache;

  static getCircleTexture() {
    if (!this.circleTextureCache) {
      const canvas = document.createElement("canvas");
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext("2d")!;

      const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
      gradient.addColorStop(0.5, "rgba(255, 255, 255, 0.5)");
      gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 32, 32);

      this.circleTextureCache = new THREE.CanvasTexture(canvas);
    }
    return this.circleTextureCache;
  }

  static initPreloading() {
    if (typeof window !== "undefined") {
      setTimeout(() => {
        this.preloadBlackHoleTextures();
        this.preloadMarsPlanetModel();
      }, 100);
    }
  }
}

export default AssetPreloader;
