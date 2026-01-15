import * as THREE from "three";
import { SceneType } from "@/app/(frontend)/types/scenes.types";
import { SceneInitializers } from "./sceneInitializer";
import { SCENE_CONFIGS } from "./scene.configs";

export class SceneManager {
  private scenes: Map<SceneType, any> = new Map();
  private cameras: Map<SceneType, any> = new Map();
  private additionalData: Map<SceneType, any> = new Map();
  private initializingScenes: Set<SceneType> = new Set();

  async initScene(sceneType: SceneType, renderer: THREE.WebGLRenderer) {
    if (this.scenes.has(sceneType) || this.initializingScenes.has(sceneType)) {
      return;
    }

    this.initializingScenes.add(sceneType);

    switch (sceneType) {
      case "blackhole":
        const bhData = await SceneInitializers.initializeBlackHole(renderer);
        this.scenes.set(sceneType, bhData.scene);
        this.cameras.set(sceneType, bhData.camera);
        this.additionalData.set(sceneType, bhData.additionalData);
        break;
      case "mars":
        const marsData = SceneInitializers.initializeMars();
        this.scenes.set(sceneType, marsData.scene);
        this.cameras.set(sceneType, marsData.camera);
        break;
      case "marssurface":
        const surfaceData = SceneInitializers.initializeMarsSurface();
        this.scenes.set(sceneType, surfaceData.scene);
        this.cameras.set(sceneType, surfaceData.camera);
        this.additionalData.set(sceneType, surfaceData.additionalData);
        break;
      case "earth":
        const earthData = await SceneInitializers.initializeEarth();
        this.scenes.set(sceneType, earthData.scene);
        this.cameras.set(sceneType, earthData.camera);
        this.additionalData.set(sceneType, earthData.additionalData);
        break;
      case "spaceshipcorridor":
        const corridorData = SceneInitializers.initializeSpaceshipCorridor();
        this.scenes.set(sceneType, corridorData.scene);
        this.cameras.set(sceneType, corridorData.camera);
        break;
    }

    this.initializingScenes.delete(sceneType);
    console.log(`✅ ${sceneType} scene initialized successfully`);

    // 🔥 ADD THIS - Force initial render after scene is initialized
    requestAnimationFrame(() => {
      const scene = this.getScene(sceneType);
      const camera = this.getCamera(sceneType);

      if (scene && camera) {
        renderer.render(scene, camera);
        console.log(`🎨 Forced initial render for ${sceneType}`);
      }
    });
  }

  getScene(sceneType: SceneType) {
    return this.scenes.get(sceneType);
  }

  getCamera(sceneType: SceneType) {
    return this.cameras.get(sceneType);
  }

  getAdditionalData(sceneType: SceneType) {
    return this.additionalData.get(sceneType);
  }

  disposeScene(sceneType: SceneType) {
    const config = SCENE_CONFIGS[sceneType];
    if (!config.shouldDispose) {
      console.log(
        `⏭️ Skipping disposal of ${sceneType} (shouldDispose: false)`
      );
      return;
    }

    const scene = this.scenes.get(sceneType);
    const camera = this.cameras.get(sceneType);

    if (!scene) {
      console.log(`⚠️ Scene ${sceneType} not found for disposal`);
      return;
    }

    console.log(`🗑️ Disposing ${sceneType} scene...`);

    // 🔥 FIX: Save Earth camera state before disposal for smooth backward transitions
    if (sceneType === "earth" && camera) {
      (window as any).__lastEarthCameraState = {
        position: camera.position.clone(),
        quaternion: camera.quaternion.clone(),
        userData: {
          earthTargetPos: camera.userData.earthTargetPos?.clone(),
          earthTargetLookAt: camera.userData.earthTargetLookAt?.clone(),
        },
      };
      console.log("💾 Saved Earth camera state for backward transition");
    }

    let disposedMeshes = 0;
    let disposedMaterials = 0;
    let disposedTextures = 0;
    let disposedGeometries = 0;

    // Deep disposal
    scene.traverse((object: any) => {
      if (object instanceof THREE.Mesh) {
        // Dispose geometry
        if (object.geometry) {
          object.geometry.dispose();
          disposedGeometries++;
        }

        // Dispose materials
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach((material: any) => {
          // Dispose all texture maps
          const textureMaps = [
            "map",
            "normalMap",
            "roughnessMap",
            "metalnessMap",
            "emissiveMap",
            "aoMap",
            "bumpMap",
            "displacementMap",
            "alphaMap",
            "lightMap",
            "envMap",
          ];

          textureMaps.forEach((mapName) => {
            if (material[mapName]) {
              material[mapName].dispose();
              disposedTextures++;
            }
          });

          material.dispose();
          disposedMaterials++;
        });

        disposedMeshes++;
      }

      if (object instanceof THREE.Points) {
        if (object.geometry) {
          object.geometry.dispose();
          disposedGeometries++;
        }
        if (object.material) {
          const mat = object.material as any;
          if (mat.map) {
            mat.map.dispose();
            disposedTextures++;
          }
          mat.dispose();
          disposedMaterials++;
        }
      }

      if (object instanceof THREE.Light && (object as any).dispose) {
        (object as any).dispose();
      }
    });

    // Dispose additional data (composers, render targets, etc.)
    const additionalData = this.additionalData.get(sceneType);
    if (additionalData) {
      if (additionalData.composer) {
        additionalData.composer.dispose?.();
      }
      if (additionalData.renderTarget) {
        additionalData.renderTarget.dispose();
      }
      if (additionalData.bloomPass) {
        additionalData.bloomPass.dispose?.();
      }
    }

    // Clear scene
    scene.clear();

    // Remove from maps
    this.scenes.delete(sceneType);
    this.cameras.delete(sceneType);
    this.additionalData.delete(sceneType);

    console.log(
      `✅ Disposed ${sceneType}: ${disposedMeshes} meshes, ${disposedMaterials} materials, ${disposedTextures} textures, ${disposedGeometries} geometries`
    );

    // 🔥 FORCE GARBAGE COLLECTION (if available in dev tools)
    if (typeof window !== "undefined" && (window as any).gc) {
      console.log("🧹 Running garbage collection...");
      (window as any).gc();
    } else {
      console.log(
        '💡 Tip: Run Chrome with --js-flags="--expose-gc" to enable manual GC'
      );
    }
  }

  hasScene(sceneType: SceneType): boolean {
    return this.scenes.has(sceneType);
  }
}
