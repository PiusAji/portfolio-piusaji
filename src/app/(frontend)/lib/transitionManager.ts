import * as THREE from "three";
import { SceneType } from "@/app/(frontend)/types/scenes.types";
import { HexTransitionShader } from "../../../../public/shaders/HexTransitionShader";

export class TransitionManager {
  private static transitionScene: THREE.Scene | null = null;
  private static transitionCamera: THREE.OrthographicCamera | null = null;
  private static transitionMaterial: THREE.ShaderMaterial | null = null;
  private static renderTarget1: THREE.WebGLRenderTarget | null = null;
  private static renderTarget2: THREE.WebGLRenderTarget | null = null;
  private static isInitialized = false;

  // Lazy initialization - only create resources when needed
  static ensureInitialized(renderer: THREE.WebGLRenderer) {
    if (this.isInitialized) return;

    // In TransitionManager.ensureInitialized()
    const width = Math.floor(window.innerWidth * 0.75); // 75% resolution
    const height = Math.floor(window.innerHeight * 0.75);

    // Create render targets
    this.renderTarget1 = new THREE.WebGLRenderTarget(width, height, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
    });

    this.renderTarget2 = new THREE.WebGLRenderTarget(width, height, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
    });

    // Create transition scene
    this.transitionScene = new THREE.Scene();
    this.transitionCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Create shader material
    this.transitionMaterial = HexTransitionShader.createMaterial();

    // Create fullscreen quad
    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, this.transitionMaterial);
    this.transitionScene.add(mesh);

    this.isInitialized = true;
  }

  static resize(width: number, height: number) {
    // Only resize if initialized
    if (!this.isInitialized) return;

    if (this.renderTarget1) {
      this.renderTarget1.setSize(width, height);
    }
    if (this.renderTarget2) {
      this.renderTarget2.setSize(width, height);
    }
    if (this.transitionMaterial) {
      this.transitionMaterial.uniforms.resolution.value.set(width, height);
    }
  }

  static renderTransition(
    renderer: THREE.WebGLRenderer,
    scene1: THREE.Scene,
    camera1: THREE.PerspectiveCamera,
    scene2: THREE.Scene,
    camera2: THREE.PerspectiveCamera,
    progress: number,
    scene1Data?: any,
    scene2Data?: any
  ) {
    // Initialize on first use
    this.ensureInitialized(renderer);

    if (
      !this.renderTarget1 ||
      !this.renderTarget2 ||
      !this.transitionScene ||
      !this.transitionCamera ||
      !this.transitionMaterial
    ) {
      return;
    }

    // Render scene 1 to render target 1
    renderer.setRenderTarget(this.renderTarget1);
    renderer.clear();
    if (scene1Data?.useComposer) {
      scene1Data.composer.render();
    } else {
      renderer.render(scene1, camera1);
    }
    renderer.setRenderTarget(null);

    // Render scene 2 to render target 2
    renderer.setRenderTarget(this.renderTarget2);
    renderer.clear();
    if (scene2Data?.useComposer) {
      scene2Data.composer.render();
    } else {
      renderer.render(scene2, camera2);
    }
    renderer.setRenderTarget(null);

    // Update shader uniforms
    this.transitionMaterial.uniforms.tScene1.value = this.renderTarget1.texture;
    this.transitionMaterial.uniforms.tScene2.value = this.renderTarget2.texture;
    this.transitionMaterial.uniforms.progress.value = progress;

    // Render composited result
    renderer.render(this.transitionScene, this.transitionCamera);
  }

  // 🔥 NEW: Dispose transition resources when not in use
  static disposeTransitionResources() {
    if (!this.isInitialized) return;

    if (this.renderTarget1) {
      this.renderTarget1.dispose();
      this.renderTarget1 = null;
    }
    if (this.renderTarget2) {
      this.renderTarget2.dispose();
      this.renderTarget2 = null;
    }
    if (this.transitionMaterial) {
      this.transitionMaterial.dispose();
      this.transitionMaterial = null;
    }
    if (this.transitionScene) {
      this.transitionScene.clear();
      this.transitionScene = null;
    }
    this.transitionCamera = null;
    this.isInitialized = false;
  }

  static dispose() {
    this.disposeTransitionResources();
  }
}
