import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { CopyShader } from "three/examples/jsm/shaders/CopyShader.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { createShaderProjectionPlane, type ShaderUniforms } from "./render";
import { Observer } from "./Observer";
import AssetPreloader from "./preloader";

function loadTexturesAsync(): Promise<Map<string, THREE.Texture>> {
  return new Promise((resolve) => {
    const cachedTextures = AssetPreloader.getBlackHoleTexturesCache();

    if (cachedTextures) {
      const validTextures = new Map<string, THREE.Texture>();
      cachedTextures.forEach((texture, key) => {
        if (texture) validTextures.set(key, texture);
      });
      resolve(validTextures);
      return;
    }

    const textures = new Map<string, THREE.Texture>();
    const textureLoader = new THREE.TextureLoader();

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
          if (key === "bg1") {
            texture.magFilter = THREE.NearestFilter;
            texture.minFilter = THREE.NearestFilter;
          } else {
            texture.magFilter = THREE.LinearFilter;
            texture.minFilter = THREE.LinearFilter;
          }
          texture.wrapS = THREE.ClampToEdgeWrapping;
          texture.wrapT = THREE.ClampToEdgeWrapping;

          textures.set(key, texture);
          loadedCount++;
          if (loadedCount === totalTextures) {
            resolve(textures);
          }
        },
        undefined,
        (error) => {
          console.error(`Failed to load texture ${key}:`, error);
          loadedCount++;
          if (loadedCount === totalTextures) {
            resolve(textures);
          }
        }
      );
    });
  });
}

export async function createBlackHoleScene(renderer: THREE.WebGLRenderer) {
  const textures = await loadTexturesAsync();
  const scene = new THREE.Scene();

  const observer = new Observer(
    60.0,
    window.innerWidth / window.innerHeight,
    1,
    80000
  );

  observer.distance = 8;
  observer.position.set(0, 0, 8);
  observer.lookAt(0, 0, 0);
  observer.updateProjectionMatrix();

  observer.moving = false;
  observer.angularVelocity = 0;
  observer.maxAngularVelocity = 0;
  observer.velocity.set(0, 0, 0);
  observer.theta = 0;
  observer.incline = (-5 * Math.PI) / 180;

  const shaderCamera = new THREE.Camera();
  shaderCamera.position.z = 1;

  const composer = new EffectComposer(renderer);
  composer.setSize(window.innerWidth, window.innerHeight);
  composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const renderPass = new RenderPass(scene, shaderCamera);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth * 0.5, window.innerHeight * 0.5),
    1.2,
    0.5,
    0.6
  );
  const copyPass = new ShaderPass(CopyShader);

  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(copyPass);

  const uniforms: ShaderUniforms = {
    time: { type: "f", value: 0.0 },
    starRotation: { type: "f", value: 0.0 },
    resolution: {
      type: "v2",
      value: new THREE.Vector2(window.innerWidth, window.innerHeight),
    },
    accretion_disk: { type: "b", value: true },
    use_disk_texture: { type: "b", value: true },
    lorentz_transform: { type: "b", value: true },
    doppler_shift: { type: "b", value: true },
    beaming: { type: "b", value: true },
    cam_pos: { type: "v3", value: observer.position.clone() },
    cam_vel: { type: "v3", value: observer.velocity.clone() },
    cam_dir: { type: "v3", value: observer.direction.clone() },
    cam_up: { type: "v3", value: observer.up.clone() },
    fov: { type: "f", value: 90.0 },
    bg_texture: { type: "t", value: textures.get("bg1") || null },
    star_texture: { type: "t", value: textures.get("star") || null },
    disk_texture: { type: "t", value: textures.get("disk") || null },
  };

  const { mesh } = await createShaderProjectionPlane(uniforms);
  scene.add(mesh);

  if (typeof window !== "undefined") {
    (window as any).__blackhole_observer = observer;
  }

  return {
    scene,
    camera: observer,
    uniforms,
    textures,
    observer,
    composer,
    bloomPass,
    useComposer: true,
  };
}
