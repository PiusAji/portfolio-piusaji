import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

export interface SceneConfig {
  modelPath?: string;
  cameraPosition: THREE.Vector3;
  lightingPreset?: "space" | "default";
  enableBloom?: boolean;
}

export class SceneRenderer {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  gltfLoader: GLTFLoader;
  textureLoader: THREE.TextureLoader;

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;

    // Create scene
    this.scene = new THREE.Scene();

    // Create camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    // Setup post-processing
    this.composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    // Setup loaders
    this.gltfLoader = new GLTFLoader();
    this.textureLoader = new THREE.TextureLoader();

    // Setup Draco loader for compressed models
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/v1/decoders/");
    this.gltfLoader.setDRACOLoader(dracoLoader);
  }

  async createMarsScene(): Promise<THREE.Scene> {
    this.scene.clear();

    // 1. Load starfield background (reuse your milkyway asset)
    const starfieldTexture = this.textureLoader.load("/assets/milkyway.jpg");
    const starfieldGeo = new THREE.SphereGeometry(500, 60, 40);
    const starfieldMat = new THREE.MeshBasicMaterial({
      map: starfieldTexture,
      side: THREE.BackSide,
    });
    const starfield = new THREE.Mesh(starfieldGeo, starfieldMat);
    this.scene.add(starfield);

    // 2. Add ambient stars using star_noise
    const starsGeo = new THREE.BufferGeometry();
    const starCount = 3000;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const radius = 100 + Math.random() * 400;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      colors[i * 3] = 0.8 + Math.random() * 0.2;
      colors[i * 3 + 1] = 0.8 + Math.random() * 0.2;
      colors[i * 3 + 2] = 1.0;
    }

    starsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starsGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const starsMat = new THREE.PointsMaterial({
      size: 0.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
    });

    const stars = new THREE.Points(starsGeo, starsMat);
    this.scene.add(stars);

    // 3. Load Mars model
    const gltf = await this.gltfLoader.loadAsync("/3dmodel/Mars.glb");
    const mars = gltf.scene;

    // Position and scale Mars
    mars.position.set(0, 0, 0);
    mars.scale.set(1, 1, 1);

    this.scene.add(mars);

    // 4. Add lighting for Mars
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
    sunLight.position.set(10, 5, 10);
    this.scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
    this.scene.add(ambientLight);

    // Add subtle rim light
    const rimLight = new THREE.DirectionalLight(0xff8844, 0.3);
    rimLight.position.set(-10, 0, -10);
    this.scene.add(rimLight);

    // 5. Add bloom effect for space glow
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.4, // strength
      0.5, // radius
      0.85 // threshold
    );
    this.composer.addPass(bloomPass);

    return this.scene;
  }

  updateCamera(position: THREE.Vector3, lookAt: THREE.Vector3) {
    this.camera.position.copy(position);
    this.camera.lookAt(lookAt);
  }

  render() {
    this.composer.render();
  }

  resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.composer.setSize(window.innerWidth, window.innerHeight);
  }

  dispose() {
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        if (Array.isArray(object.material)) {
          object.material.forEach((mat) => mat.dispose());
        } else {
          object.material.dispose();
        }
      }
    });
  }
}
