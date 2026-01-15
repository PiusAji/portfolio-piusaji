import * as THREE from "three";

export class Observer extends THREE.PerspectiveCamera {
  time: number;
  theta: number;
  angularVelocity: number;
  maxAngularVelocity: number;
  velocity: THREE.Vector3;
  direction: THREE.Vector3;
  moving: boolean;
  timeDilation: boolean;
  incline: number;
  r: number;
  delta: number;

  constructor(fov: number, ratio: number, near: number, far: number) {
    super(fov, ratio, near, far);

    // For orbit
    this.time = 0;
    this.theta = 0;
    this.angularVelocity = 0;
    this.maxAngularVelocity = 0;
    this.velocity = new THREE.Vector3();
    this.r = 0;
    this.delta = 0;

    this.position.set(0, 0, 1);
    this.direction = new THREE.Vector3();

    // Options
    this.moving = false;
    this.timeDilation = false;
    this.incline = (-5 * Math.PI) / 180;
  }

  // Sets position, r vector, direction by supplying distance from center
  set distance(r: number) {
    this.r = r;
    // w
    this.maxAngularVelocity = 1 / Math.sqrt(2.0 * (r - 1.0)) / this.r;
    // p
    this.position.normalize().multiplyScalar(r);
  }

  get distance(): number {
    return this.r;
  }

  setDirection(pitch: number, yaw: number): void {
    const originalDirection = new THREE.Vector3(0, 0, -1);
    const rotation = new THREE.Euler(0, 0, 0, "YXZ");
    rotation.set(pitch, yaw, 0);

    const newDirection = new THREE.Vector3();
    newDirection.copy(originalDirection).applyEuler(rotation);

    this.direction = newDirection.normalize();
  }

  update(delta: number): void {
    // Apply time dilation to delta time
    if (this.timeDilation) {
      this.delta = Math.sqrt(
        (delta * delta * (1.0 - this.angularVelocity * this.angularVelocity)) /
          (1 - 1.0 / this.r)
      );
    } else {
      this.delta = delta;
    }

    // Normal Observer behavior - always runs
    // Update angle of the camera, orbits around
    this.theta += this.angularVelocity * this.delta;
    const cos = Math.cos(this.theta);
    const sin = Math.sin(this.theta);

    // Set position according to the angle above
    this.position.set(this.r * sin, 0, this.r * cos);

    // Change direction of movement
    this.velocity.set(
      cos * this.angularVelocity,
      0,
      -sin * this.angularVelocity
    );

    // Give some incline to camera (tilt)
    const inclineMatrix = new THREE.Matrix4().makeRotationX(this.incline);
    this.position.applyMatrix4(inclineMatrix);
    this.velocity.applyMatrix4(inclineMatrix);

    if (this.moving) {
      // Accel - only when moving flag is true
      if (this.angularVelocity < this.maxAngularVelocity) {
        this.angularVelocity += this.delta / this.r;
      } else {
        this.angularVelocity = this.maxAngularVelocity;
      }
    } else {
      // Not accelerating, but maintain current velocity if > 0
      // Don't decelerate if we have velocity set
      if (this.angularVelocity > 0.0) {
        // Keep current velocity (don't decelerate)
        // this.angularVelocity -= this.delta / this.r;
      } else {
        this.angularVelocity = 0;
        this.velocity.set(0.0, 0.0, 0.0);
      }
    }

    this.time += this.delta;
  }
}
