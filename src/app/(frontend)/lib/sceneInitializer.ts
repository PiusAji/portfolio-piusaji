import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { SceneData } from "@/app/(frontend)/types/scenes.types";
import AssetPreloader from "./preloader";

export class SceneInitializers {
  static async initializeBlackHole(
    renderer: THREE.WebGLRenderer
  ): Promise<SceneData> {
    const { createBlackHoleScene } =
      await import("@/app/(frontend)/lib/createBlackHoleScene");
    const blackholeData = await createBlackHoleScene(renderer);

    return {
      scene: blackholeData.scene,
      camera: blackholeData.camera,
      additionalData: blackholeData,
    };
  }

  static initializeMars(): SceneData {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.FogExp2(0x000000, 0.002);

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 5, 30);

    const textureLoader = new THREE.TextureLoader();
    const starfieldTexture = textureLoader.load("/assets/milkyway.jpg");
    starfieldTexture.minFilter = THREE.LinearFilter;
    starfieldTexture.magFilter = THREE.LinearFilter;
    starfieldTexture.generateMipmaps = false;
    starfieldTexture.anisotropy = 1;

    const starfieldGeo = new THREE.SphereGeometry(300, 60, 40);
    const starfieldMat = new THREE.MeshBasicMaterial({
      map: starfieldTexture,
      side: THREE.BackSide,
      opacity: 0.3,
      transparent: true,
    });
    const starfield = new THREE.Mesh(starfieldGeo, starfieldMat);
    scene.add(starfield);

    const starsGeo = new THREE.BufferGeometry();
    const starCount = 1000;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const radius = 100 + Math.random() * 200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    starsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const starsMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.3,
      opacity: 0.6,
      transparent: true,
    });
    const stars = new THREE.Points(starsGeo, starsMat);
    scene.add(stars);

    const marsPlanetCache = AssetPreloader.getMarsPlanetCache();
    if (marsPlanetCache) {
      const mars = marsPlanetCache.clone();
      mars.position.set(0, 0, 0);
      mars.scale.set(5, 5, 5);
      scene.add(mars);
      (scene as any).marsObject = mars;
    } else {
      const loader = new GLTFLoader();
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath("https://www.gstatic.com/draco/v1/decoders/");
      loader.setDRACOLoader(dracoLoader);

      loader.load(
        "/3dmodel/Mars.glb",
        (gltf) => {
          const mars = gltf.scene;
          mars.position.set(0, 0, 0);
          mars.scale.set(5, 5, 5);
          scene.add(mars);
          (scene as any).marsObject = mars;
          dracoLoader.dispose();
        },
        undefined,
        () => {
          const marsGeo = new THREE.SphereGeometry(5, 64, 64);
          const marsMat = new THREE.MeshStandardMaterial({ color: 0xcc6644 });
          const mars = new THREE.Mesh(marsGeo, marsMat);
          scene.add(mars);
          (scene as any).marsObject = mars;
          dracoLoader.dispose();
        }
      );
    }

    const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
    sunLight.position.set(15, 10, 15);
    scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0x202020, 0.2);
    scene.add(ambientLight);

    return { scene, camera };
  }

  static initializeMarsSurface(): SceneData {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x4d3820);
    scene.fog = new THREE.Fog(0x4d3820, 70, 220);

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(-86.947, 10.093, 86.577);

    const ambientLight = new THREE.AmbientLight(0x8d7050, 1.2);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffd090, 2.0);
    sunLight.position.set(-30, 20, -40);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x4d3820, 0.3);
    fillLight.position.set(20, 10, 30);
    scene.add(fillLight);

    const hemiLight = new THREE.HemisphereLight(0x6d5040, 0x2d1810, 0.5);
    scene.add(hemiLight);

    const marsSurfaceCache = AssetPreloader.getMarsSurfaceCache();
    if (marsSurfaceCache) {
      const terrain = marsSurfaceCache.clone();
      this.applyTerrainMaterials(terrain);
      scene.add(terrain);
    } else {
      const loader = new GLTFLoader();
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath("https://www.gstatic.com/draco/v1/decoders/");
      loader.setDRACOLoader(dracoLoader);

      loader.load(
        "/3dmodel/scene3-v2.glb",
        (gltf) => {
          const terrain = gltf.scene;
          this.applyTerrainMaterials(terrain);
          scene.add(terrain);
          dracoLoader.dispose();
        },
        undefined,
        () => dracoLoader.dispose()
      );
    }

    const dustCount = 500;
    const dustGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 250;
      positions[i * 3 + 1] = Math.random() * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 250;
    }
    dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const dustMat = new THREE.PointsMaterial({
      color: 0x8d7050,
      size: 0.25,
      transparent: true,
      opacity: 0.35,
      sizeAttenuation: true,
      blending: THREE.NormalBlending,
      map: AssetPreloader.getCircleTexture(),
    });

    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);
    (scene as any).dust = dust;

    return { scene, camera };
  }

  static initializeEarth(): SceneData {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(
      40,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    // 🔥 FIX: Try to restore last camera position from a previously disposed camera
    // This is stored in a singleton-like pattern via the SceneManager
    const lastEarthCameraState = (window as any).__lastEarthCameraState;

    if (lastEarthCameraState) {
      // Restore from last known position (when scrolling backward from corridor)
      camera.position.copy(lastEarthCameraState.position);
      camera.quaternion.copy(lastEarthCameraState.quaternion);
      camera.userData.earthTargetPos =
        lastEarthCameraState.userData.earthTargetPos?.clone();
      camera.userData.earthTargetLookAt =
        lastEarthCameraState.userData.earthTargetLookAt?.clone();
    } else {
      // First initialization - use Blender default position
      camera.position.set(1.5763, 1.08928, 1.507);
      camera.lookAt(0, 0.5, 1);
    }

    // Minimal ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.05);
    scene.add(ambientLight);

    // Strong directional sunlight from top-left diagonal
    const sunLight = new THREE.DirectionalLight(0xffffff, 10);
    sunLight.position.set(-5, 5, 3);
    scene.add(sunLight);

    const earthCache = AssetPreloader.getEarthCache();
    if (earthCache) {
      const model = earthCache.clone();
      this.setupEarthModel(model, scene);
    } else {
      const loader = new GLTFLoader();
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath("https://www.gstatic.com/draco/v1/decoders/");
      loader.setDRACOLoader(dracoLoader);

      loader.load(
        "/3dmodel/Earth2.glb",
        (gltf) => {
          const model = gltf.scene;
          this.setupEarthModel(model, scene);
          dracoLoader.dispose();
        },
        undefined,
        () => dracoLoader.dispose()
      );
    }

    return { scene, camera };
  }

  static initializeSpaceshipCorridor(): SceneData {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    // Blender coordinates converted to Three.js
    // Blender: X: -1.434m, Y: -24.438m, Z: 1.9224m
    // Three.js: X stays same, Y = Blender Z, Z = -Blender Y
    camera.position.set(-1.434, 1.9224, 24.438);

    // Camera looks straight down the corridor (negative Z direction in Three.js)
    camera.lookAt(-1.434, 1.9224, 0);

    // Ambient light for overall illumination
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    // Main corridor lighting (simulate the purple/magenta lights visible in your screenshot)
    const purpleLight1 = new THREE.PointLight(0xff00ff, 2, 50);
    purpleLight1.position.set(-1.434, 1.9224, 10);
    scene.add(purpleLight1);

    const purpleLight2 = new THREE.PointLight(0xff00ff, 2, 50);
    purpleLight2.position.set(-1.434, 1.9224, -10);
    scene.add(purpleLight2);

    // White strip light (visible in ceiling)
    const stripLight = new THREE.SpotLight(0xffffff, 3, 100, Math.PI / 6);
    stripLight.position.set(-1.434, 3, 0);
    stripLight.target.position.set(-1.434, 1.9224, 0);
    scene.add(stripLight);
    scene.add(stripLight.target);

    // Load the spaceship corridor model
    const corridorCache = AssetPreloader.getSpaceshipCorridorCache();
    if (corridorCache) {
      const corridor = corridorCache.clone();
      scene.add(corridor);

      // Store reference to the Corridor mesh for material manipulation
      corridor.traverse((child) => {
        if (child.name === "Corridor" && child instanceof THREE.Mesh) {
          (scene as any).corridorMesh = child;
        }
      });
    } else {
      const loader = new GLTFLoader();
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath("https://www.gstatic.com/draco/v1/decoders/");
      loader.setDRACOLoader(dracoLoader);

      loader.load(
        "/3dmodel/Spaceshipcorridor-v1.glb",
        (gltf) => {
          const corridor = gltf.scene;
          scene.add(corridor);

          // Store reference to the Corridor mesh
          corridor.traverse((child) => {
            if (child.name === "Corridor" && child instanceof THREE.Mesh) {
              (scene as any).corridorMesh = child;
            }
          });

          dracoLoader.dispose();
        },
        undefined,
        () => dracoLoader.dispose()
      );
    }

    return { scene, camera };
  }

  private static setupEarthModel(model: THREE.Object3D, scene: THREE.Scene) {
    let earth: THREE.Object3D | null = null;
    let warship: THREE.Object3D | null = null;

    model.traverse((child) => {
      if (
        child.name.toLowerCase().includes("earth") ||
        child.name === "Sphere"
      ) {
        if (!earth) earth = child;
      }
      if (child.name.toLowerCase().includes("plane")) {
        warship = child;
      }
    });

    // DON'T set warship position/rotation/scale - use Blender's values!
    // The GLTF export already has the correct transforms

    // Store earth reference for rotation
    if (earth) {
      (scene as any).earthObject = earth;
    } else if (model) {
      (scene as any).earthObject = model;
    }

    scene.add(model);
  }

  private static applyTerrainMaterials(terrain: THREE.Object3D) {
    terrain.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        if (child.material) {
          if (child.material.map) {
            child.material.map.minFilter = THREE.LinearFilter;
            child.material.map.anisotropy = 1;
            child.material.map.generateMipmaps = false;
          }
          if (child.material.normalMap) {
            child.material.normalMap.minFilter = THREE.LinearMipmapLinearFilter;
            child.material.normalMap.anisotropy = 2;
          }
          child.material = child.material.clone();
          child.material.fog = true;
          child.material.needsUpdate = true;

          if (child.material.color) {
            const color = child.material.color;
            color.r = Math.max(color.r * 0.7, 0);
            color.g = Math.max(color.g * 0.7, 0);
            color.b = Math.max(color.b * 0.7, 0);
          }
        }
      }
    });
  }
}
