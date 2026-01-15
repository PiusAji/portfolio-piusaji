import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { CopyShader } from "three/examples/jsm/shaders/CopyShader.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Vector2 } from "three/src/math/Vector2.js";

import { Observer } from "./Observer";
import { CameraDragControls } from "./CameraDragControl";
import AssetPreloader from "./preloader";

export type ShaderUniforms = {
  [key: string]: {
    type: string;
    value:
      | THREE.Vector2
      | THREE.Vector3
      | THREE.Texture
      | number
      | boolean
      | null
      | undefined;
  };
};

const fragmentShaderPath = "/shaders/fragmentShader.glsl";
const starUrl = "/assets/star_noise.png";
const milkywayUrl = "/assets/milkyway.jpg";
const diskUrl = "/assets/accretion_disk.png";

// Default vertex shader
const DEFAULT_VERTEX_SHADER = `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

export function createRenderer(): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer();
  renderer.setClearColor(0x000000, 1.0);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.autoClear = false;
  return renderer;
}

export function createScene(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  camera.position.z = 1;

  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new Vector2(128, 128), 0.8, 2.0, 0.0);
  const shaderPass = new ShaderPass(CopyShader);
  shaderPass.renderToScreen = true;

  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(shaderPass);

  return {
    scene,
    composer,
    bloomPass,
  };
}

export function createCamera(renderer: THREE.WebGLRenderer) {
  const observer = new Observer(
    60.0,
    window.innerWidth / window.innerHeight,
    1,
    80000
  );
  const cameraControl = new CameraDragControls(observer, renderer.domElement);

  return {
    observer,
    cameraControl,
  };
}

export function loadTextures(): Map<string, THREE.Texture | null> {
  const cachedTextures = AssetPreloader.getBlackHoleTexturesCache();

  if (cachedTextures) {
    console.log("✅ Using cached BlackHole textures!");
    return cachedTextures;
  }

  const textures = new Map<string, THREE.Texture | null>();
  const textureLoader = new THREE.TextureLoader();

  function loadTexture(
    name: string,
    image: string,
    interpolation:
      | THREE.MagnificationTextureFilter
      | THREE.MinificationTextureFilter,
    wrap: THREE.Wrapping = THREE.ClampToEdgeWrapping
  ) {
    textures.set(name, null);
    textureLoader.load(image, (texture) => {
      texture.magFilter = interpolation as THREE.MagnificationTextureFilter;
      texture.minFilter = interpolation as THREE.MinificationTextureFilter;
      texture.wrapT = wrap;
      texture.wrapS = wrap;
      textures.set(name, texture);
      console.log(`🖼️ Loaded texture: ${name}`);
    });
  }

  loadTexture("bg1", milkywayUrl, THREE.NearestFilter);
  loadTexture("star", starUrl, THREE.LinearFilter);
  loadTexture("disk", diskUrl, THREE.LinearFilter);

  if (typeof window !== "undefined") {
    window.addEventListener("beforeunload", () => {
      for (const texture of textures.values()) {
        texture?.dispose();
      }
    });
  }

  return textures;
}

export async function createShaderProjectionPlane(uniforms: ShaderUniforms) {
  // Try to get vertex shader from DOM, use fallback if not found
  let vertexShader: string;

  if (typeof document !== "undefined") {
    const vertexShaderElement = document.getElementById("vertexShader");
    if (vertexShaderElement) {
      vertexShader = vertexShaderElement.textContent || DEFAULT_VERTEX_SHADER;
      console.log("✅ Using vertex shader from DOM");
    } else {
      vertexShader = DEFAULT_VERTEX_SHADER;
      console.log("⚠️ Using default vertex shader (no DOM element found)");
    }
  } else {
    vertexShader = DEFAULT_VERTEX_SHADER;
    console.log("⚠️ Using default vertex shader (server-side)");
  }

  // Fetch fragment shader
  console.log("🔄 Fetching fragment shader from:", fragmentShaderPath);
  const response = await fetch(fragmentShaderPath);

  if (!response.ok) {
    throw new Error(
      `Failed to load fragment shader: ${response.status} ${response.statusText}`
    );
  }

  const fragmentShader = await response.text();
  console.log("✅ Fragment shader loaded, length:", fragmentShader.length);

  const defines = getShaderDefineConstant("performance");
  const material = new THREE.ShaderMaterial({
    uniforms: uniforms,
    vertexShader,
    fragmentShader: defines + fragmentShader,
  });
  material.needsUpdate = true;

  console.log("✅ Shader material created");

  // Make sure plane fills entire view
  const geometry = new THREE.PlaneGeometry(2, 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 0, 0); // Ensure it's centered
  console.log("✅ mesh created");

  async function changePerformanceQuality(
    quality: "high" | "medium" | "low" | "performance"
  ) {
    const defines = getShaderDefineConstant(quality);
    const response = await fetch(fragmentShaderPath);
    const fragmentShader = await response.text();
    material.fragmentShader = defines + fragmentShader;
    material.needsUpdate = true;
  }

  function getShaderDefineConstant(
    quality: "high" | "medium" | "low" | "performance"
  ): string {
    let STEP: number, NSTEPS: number;

    switch (quality) {
      case "performance":
        STEP = 0.1;
        NSTEPS = 150;
        break;
      case "low":
        STEP = 0.1;
        NSTEPS = 300;
        break;
      case "medium":
        STEP = 0.05;
        NSTEPS = 600;
        break;
      case "high":
        STEP = 0.02;
        NSTEPS = 1000;
        break;
      default:
        STEP = 0.05;
        NSTEPS = 600;
    }

    return `
  #define STEP ${STEP} 
  #define NSTEPS ${NSTEPS} 
`;
  }

  return {
    mesh,
    changePerformanceQuality,
  };
}
