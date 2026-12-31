import * as THREE from 'three';

export interface FlyingCube {
  readonly position: THREE.Vector3;
  readonly velocity: THREE.Vector3;
  readonly rotation: THREE.Euler;
  readonly spin: THREE.Vector3;
}

const GRAVITY = -16;
const BOUNCE = 0.35;
const GROUND_FRICTION = 0.55;

export function flyingCube(): FlyingCube {
  return {
    position: new THREE.Vector3(),
    velocity: new THREE.Vector3(),
    rotation: new THREE.Euler(),
    spin: new THREE.Vector3(),
  };
}

export function randomSpin(spin: THREE.Vector3, range: number): void {
  spin.set(
    THREE.MathUtils.randFloatSpread(range),
    THREE.MathUtils.randFloatSpread(range),
    THREE.MathUtils.randFloatSpread(range),
  );
}

export function fly(cube: FlyingCube, delta: number, restHeight: number): void {
  const { position, velocity, rotation, spin } = cube;
  velocity.y += GRAVITY * delta;
  position.addScaledVector(velocity, delta);
  rotation.x += spin.x * delta;
  rotation.y += spin.y * delta;
  rotation.z += spin.z * delta;
  if (position.y < restHeight) bounce(cube, restHeight);
}

function bounce({ position, velocity, spin }: FlyingCube, restHeight: number): void {
  position.y = restHeight;
  velocity.set(
    velocity.x * GROUND_FRICTION,
    Math.abs(velocity.y) * BOUNCE,
    velocity.z * GROUND_FRICTION,
  );
  spin.multiplyScalar(GROUND_FRICTION);
}
