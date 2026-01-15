import * as THREE from "three";
import { getLocalProgress } from "./scene.configs";

export class SceneUpdaters {
  static updateBlackHole(
    blackholeData: any,
    time: number,
    delta: number,
    scrollProgress: number
  ) {
    if (!blackholeData?.observer || !blackholeData?.uniforms) return;

    blackholeData.observer.update(delta);
    blackholeData.uniforms.time.value = time;

    // Get local progress for blackhole section
    const localProgress = getLocalProgress(scrollProgress, "blackhole");
    if (localProgress !== null) {
      blackholeData.uniforms.starRotation.value = localProgress * Math.PI * 4;
    }

    (blackholeData.uniforms.resolution.value as THREE.Vector2).set(
      window.innerWidth,
      window.innerHeight
    );

    blackholeData.uniforms.cam_pos.value = blackholeData.observer.position;
    blackholeData.uniforms.cam_dir.value = blackholeData.observer.direction;
    blackholeData.uniforms.cam_up.value = blackholeData.observer.up;
    blackholeData.uniforms.fov.value = blackholeData.observer.fov;
    blackholeData.uniforms.cam_vel.value = blackholeData.observer.velocity;

    blackholeData.uniforms.accretion_disk.value = true;
    blackholeData.uniforms.use_disk_texture.value = true;
    blackholeData.uniforms.lorentz_transform.value = true;
    blackholeData.uniforms.doppler_shift.value = true;
    blackholeData.uniforms.beaming.value = true;
  }

  static updateMars(
    scene: THREE.Scene,
    time: number,
    camera: THREE.PerspectiveCamera,
    scrollProgress: number
  ) {
    const mars = (scene as any).marsObject;
    if (mars) mars.rotation.y = time * 0.05;

    // Get local progress for mars section
    const localProgress = getLocalProgress(scrollProgress, "mars");
    if (localProgress === null) {
      camera.userData.marsTargetPos = null;
      camera.userData.marsTargetLookAt = null;
      return;
    }

    const distance = 30 - localProgress * 20;
    const angle = localProgress * Math.PI * 0.3;

    // Calculate target position
    const targetPos = new THREE.Vector3(
      Math.sin(angle) * distance,
      5 - localProgress * 3,
      Math.cos(angle) * distance
    );
    const targetLookAt = new THREE.Vector3(0, 0, 0);

    // Initialize userData if needed
    if (!camera.userData.marsTargetPos) {
      camera.userData.marsTargetPos = targetPos.clone();
      camera.userData.marsTargetLookAt = targetLookAt.clone();
    }

    // Smooth damping
    const dampingFactor = 0.05;
    camera.userData.marsTargetPos.lerp(targetPos, dampingFactor);
    camera.userData.marsTargetLookAt.lerp(targetLookAt, dampingFactor);

    camera.position.copy(camera.userData.marsTargetPos);
    camera.lookAt(camera.userData.marsTargetLookAt);
  }

  static updateMarsSurface(
    scene: THREE.Scene,
    time: number,
    camera: THREE.PerspectiveCamera,
    scrollProgress: number
  ) {
    const dust = (scene as any).dust;
    if (dust) {
      dust.rotation.y += 0.0001;
      const positions = dust.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3] += Math.sin(time + i) * 0.0005;
        positions[i * 3 + 1] += Math.cos(time + i * 0.5) * 0.0005;
      }
      dust.geometry.attributes.position.needsUpdate = true;
    }

    // Get local progress for mars surface section
    const localProgress = getLocalProgress(scrollProgress, "marssurface");
    if (localProgress === null) {
      camera.userData.marsSurfaceTargetPos = null;
      camera.userData.marsSurfaceTargetLookAt = null;
      return;
    }

    const clampedProgress = Math.max(0, Math.min(1, localProgress));

    const eased =
      clampedProgress < 0.5
        ? 2 * clampedProgress * clampedProgress
        : 1 - Math.pow(-2 * clampedProgress + 2, 2) / 2;

    const path = [
      {
        pos: { x: -86.947, y: 10.093, z: 86.577 },
        look: { x: -80, y: 10, z: 60 },
      },
      { pos: { x: -70, y: 9, z: 70 }, look: { x: -50, y: 9, z: 50 } },
      { pos: { x: -50, y: 8, z: 40 }, look: { x: -30, y: 10, z: 10 } },
      { pos: { x: -30, y: 7, z: 10 }, look: { x: -20, y: 10, z: -20 } },
      { pos: { x: -20, y: 8, z: -10 }, look: { x: -20, y: 10, z: -35 } },
    ];

    const segmentCount = path.length - 1;
    const segment = Math.floor(eased * segmentCount);
    const nextSegment = Math.min(segment + 1, segmentCount);
    const segmentProgress = eased * segmentCount - segment;

    const start = path[segment];
    const end = path[nextSegment];

    // Calculate target position and look-at
    const targetPos = new THREE.Vector3(
      start.pos.x + (end.pos.x - start.pos.x) * segmentProgress,
      start.pos.y + (end.pos.y - start.pos.y) * segmentProgress,
      start.pos.z + (end.pos.z - start.pos.z) * segmentProgress
    );

    const targetLookAt = new THREE.Vector3(
      start.look.x + (end.look.x - start.look.x) * segmentProgress,
      start.look.y + (end.look.y - start.look.y) * segmentProgress,
      start.look.z + (end.look.z - start.look.z) * segmentProgress
    );

    // Initialize userData if needed
    if (!camera.userData.marsSurfaceTargetPos) {
      camera.userData.marsSurfaceTargetPos = targetPos.clone();
      camera.userData.marsSurfaceTargetLookAt = targetLookAt.clone();
    }

    // Smooth damping
    const dampingFactor = 0.05;
    camera.userData.marsSurfaceTargetPos.lerp(targetPos, dampingFactor);
    camera.userData.marsSurfaceTargetLookAt.lerp(targetLookAt, dampingFactor);

    camera.position.copy(camera.userData.marsSurfaceTargetPos);
    camera.lookAt(camera.userData.marsSurfaceTargetLookAt);
  }

  static updateEarth(
    scene: THREE.Scene,
    time: number,
    camera: THREE.PerspectiveCamera,
    scrollProgress: number
  ) {
    // Rotate Earth slowly
    const earth = (scene as any).earthObject;
    if (earth) {
      earth.rotation.y = time * 0.05;
    }

    // Rotate the cloud layer
    const cloud = scene.getObjectByName("Sphere001");
    if (cloud) {
      cloud.rotation.y = time * 0.06;
    }

    // Get warship base position for camera calculations
    const warship = scene.getObjectByName("Plane003");
    let warshipBasePos = new THREE.Vector3(0, 0.5, 1);

    if (warship) {
      // Store original position if not stored yet
      if (!warship.userData.originalPos) {
        warship.userData.originalPos = warship.position.clone();
      }

      const originalPos = warship.userData.originalPos;
      warshipBasePos = originalPos;

      // Subtle floating motion
      warship.position.y = originalPos.y + Math.sin(time * 0.5) * 0.02;
      warship.position.x = originalPos.x + Math.sin(time * 0.3) * 0.015;
      warship.position.z = originalPos.z + Math.cos(time * 0.4) * 0.01;

      // Subtle rotation for "banking" effect
      warship.rotation.z = Math.sin(time * 0.3) * 0.03;
      warship.rotation.x = Math.sin(time * 0.4) * 0.02;
    }

    // Get local progress for earth section
    const localProgress = getLocalProgress(scrollProgress, "earth");

    // 🔥 FIX: DON'T clear userData when outside Earth's range
    // This preserves the last camera position for smooth backward transitions
    if (localProgress === null) {
      // Still return early, but keep userData intact
      return;
    }

    const startPos = new THREE.Vector3(1.5763, 1.08928, 1.507);
    const startLookAt = new THREE.Vector3(0, 0.5, 1);
    const pos85 = new THREE.Vector3(0.930959, 1.024315, 1.798388);

    let targetPos: THREE.Vector3;
    let targetLookAt: THREE.Vector3;

    // Phase split at 42% of local progress (equivalent to old 85% global)
    const phaseSplitPoint = 0.42; // (85-74)/(100-74) = 11/26 ≈ 0.42

    if (localProgress < phaseSplitPoint) {
      // Phase 1: Start to waypoint
      const phase1Progress = localProgress / phaseSplitPoint;
      const eased =
        phase1Progress < 0.5
          ? 2 * phase1Progress * phase1Progress
          : 1 - Math.pow(-2 * phase1Progress + 2, 2) / 2;

      targetPos = new THREE.Vector3().lerpVectors(startPos, pos85, eased);
      targetLookAt = new THREE.Vector3().lerpVectors(
        startLookAt,
        warshipBasePos,
        eased
      );
    } else {
      // Phase 2: Waypoint to warship (straight approach)
      const phase2Progress =
        (localProgress - phaseSplitPoint) / (1 - phaseSplitPoint);
      const eased2 =
        phase2Progress < 0.5
          ? 2 * phase2Progress * phase2Progress
          : 1 - Math.pow(-2 * phase2Progress + 2, 2) / 2;

      const direction = new THREE.Vector3()
        .subVectors(warshipBasePos, pos85)
        .normalize();

      const finalPos = new THREE.Vector3()
        .copy(pos85)
        .add(direction.multiplyScalar(1.2));

      targetPos = new THREE.Vector3().lerpVectors(pos85, finalPos, eased2);
      targetLookAt = warshipBasePos.clone();
    }

    // Store target in camera userData for damping
    if (!camera.userData.earthTargetPos) {
      camera.userData.earthTargetPos = targetPos.clone();
      camera.userData.earthTargetLookAt = targetLookAt.clone();
    }

    // Smooth damping
    const dampingFactor = 0.05;
    camera.userData.earthTargetPos.lerp(targetPos, dampingFactor);
    camera.userData.earthTargetLookAt.lerp(targetLookAt, dampingFactor);

    // Apply the damped values
    camera.position.copy(camera.userData.earthTargetPos);
    camera.lookAt(camera.userData.earthTargetLookAt);
  }

  static updateSpaceshipCorridor(
    scene: THREE.Scene,
    time: number,
    camera: THREE.PerspectiveCamera,
    scrollProgress: number
  ) {
    // Get local progress for spaceship corridor section
    const localProgress = getLocalProgress(scrollProgress, "spaceshipcorridor");
    if (localProgress === null) {
      camera.userData.corridorTargetPos = null;
      camera.userData.corridorTargetLookAt = null;
      return;
    }

    // Starting position (from Blender)
    const startPos = new THREE.Vector3(-1.434, 1.9224, 24.438);

    // End position (move forward through corridor - adjust distance as needed)
    const endPos = new THREE.Vector3(-1.434, 1.9224, -30);

    // Smooth easing for camera movement
    const eased =
      localProgress < 0.5
        ? 2 * localProgress * localProgress
        : 1 - Math.pow(-2 * localProgress + 2, 2) / 2;

    // Calculate target position (moving straight through corridor)
    const targetPos = new THREE.Vector3().lerpVectors(startPos, endPos, eased);

    // Always look forward down the corridor
    const targetLookAt = new THREE.Vector3(
      -1.434,
      1.9224,
      targetPos.z - 10 // Look 10 units ahead
    );

    // Initialize userData if needed
    if (!camera.userData.corridorTargetPos) {
      camera.userData.corridorTargetPos = targetPos.clone();
      camera.userData.corridorTargetLookAt = targetLookAt.clone();
    }

    // Smooth damping
    const dampingFactor = 0.05;
    camera.userData.corridorTargetPos.lerp(targetPos, dampingFactor);
    camera.userData.corridorTargetLookAt.lerp(targetLookAt, dampingFactor);

    camera.position.copy(camera.userData.corridorTargetPos);
    camera.lookAt(camera.userData.corridorTargetLookAt);

    // Optional: Add subtle camera shake for ship vibration effect
    const shakeAmount = 0.005;
    camera.position.x += (Math.random() - 0.5) * shakeAmount;
    camera.position.y += (Math.random() - 0.5) * shakeAmount;
  }

  // Cleanup method to call when component unmounts
  static cleanup(camera: THREE.PerspectiveCamera) {
    if (camera.userData) {
      camera.userData.marsTargetPos = null;
      camera.userData.marsTargetLookAt = null;
      camera.userData.marsSurfaceTargetPos = null;
      camera.userData.marsSurfaceTargetLookAt = null;
      camera.userData.earthTargetPos = null;
      camera.userData.earthTargetLookAt = null;
      camera.userData.corridorTargetPos = null;
      camera.userData.corridorTargetLookAt = null;
    }
  }
}
