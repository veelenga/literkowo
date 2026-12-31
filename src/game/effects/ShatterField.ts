import * as THREE from 'three';
import { FULL_TURN } from '../../angles';
import { HIDDEN, cubePool } from './cubePool';
import { fly, flyingCube, randomSpin, type FlyingCube } from './flyingCube';
import { withLuminance, WHITE } from './luminance';

const MIN_SPEED = 4;
const MAX_SPEED = 8.5;
const UPWARD_BIAS = 0.35;
const MIN_SIZE = 0.08;
const MAX_SIZE = 0.2;
const MIN_LIFETIME = 0.8;
const MAX_LIFETIME = 1.3;
const SPIN_RANGE = 28;
const SPAWN_JITTER = 0.4;
const POP_IN_TIME = 0.06;
const SHRINK_START = 0.55;
const SPARKLE_CHANCE = 0.3;
const SPARKLE_WHITENESS = 0.65;
const FRAGMENT_LUMINANCE = 1.6;
const EMISSIVE_STRENGTH = 0.9;
const ROUGHNESS = 0.25;
const METALNESS = 0.15;
const EMISSIVE_CHUNK = '#include <emissivemap_fragment>';

interface Fragment extends FlyingCube {
  size: number;
  age: number;
  lifetime: number;
  alive: boolean;
}

const matrix = new THREE.Matrix4();
const quaternion = new THREE.Quaternion();
const scale = new THREE.Vector3();
const tint = new THREE.Color();

function createFragment(): Fragment {
  return {
    ...flyingCube(),
    size: 0,
    age: 0,
    lifetime: 1,
    alive: false,
  };
}

function createFragmentMaterial(): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    color: WHITE,
    emissive: WHITE,
    emissiveIntensity: EMISSIVE_STRENGTH,
    roughness: ROUGHNESS,
    metalness: METALNESS,
    flatShading: true,
  });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      EMISSIVE_CHUNK,
      `${EMISSIVE_CHUNK}\ntotalEmissiveRadiance *= vColor.rgb;`,
    );
  };
  return material;
}

export class ShatterField {
  readonly mesh: THREE.InstancedMesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  private readonly fragments: Fragment[];
  private cursor = 0;
  private aliveCount = 0;

  constructor(capacity: number) {
    this.mesh = cubePool(createFragmentMaterial(), capacity);
    this.fragments = Array.from({ length: capacity }, createFragment);
  }

  emit(origin: THREE.Vector3, color: THREE.Color, count: number): void {
    for (let spawned = 0; spawned < count; spawned += 1) this.spawn(this.nextSlot(), origin, color);
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.mesh.visible = true;
  }

  update(delta: number): void {
    if (this.aliveCount === 0) return;
    for (let index = 0; index < this.fragments.length; index += 1) {
      if (this.fragments[index].alive) this.step(index, delta);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.aliveCount === 0) this.mesh.visible = false;
  }

  private nextSlot(): number {
    const slot = this.cursor;
    this.cursor = (this.cursor + 1) % this.fragments.length;
    return slot;
  }

  private spawn(index: number, origin: THREE.Vector3, color: THREE.Color): void {
    const fragment = this.fragments[index];
    if (!fragment.alive) this.aliveCount += 1;
    fragment.alive = true;
    fragment.age = 0;
    fragment.lifetime = THREE.MathUtils.randFloat(MIN_LIFETIME, MAX_LIFETIME);
    fragment.size = THREE.MathUtils.randFloat(MIN_SIZE, MAX_SIZE);
    fragment.position.set(
      origin.x + THREE.MathUtils.randFloatSpread(SPAWN_JITTER),
      origin.y + THREE.MathUtils.randFloatSpread(SPAWN_JITTER),
      origin.z + THREE.MathUtils.randFloatSpread(SPAWN_JITTER),
    );
    this.launch(fragment);
    this.mesh.setColorAt(index, this.fragmentTint(color));
  }

  private launch(fragment: Fragment): void {
    fragment.velocity
      .set(Math.random() - 0.5, Math.random() + UPWARD_BIAS, Math.random() - 0.5)
      .normalize()
      .multiplyScalar(THREE.MathUtils.randFloat(MIN_SPEED, MAX_SPEED));
    fragment.rotation.set(
      Math.random() * FULL_TURN,
      Math.random() * FULL_TURN,
      Math.random() * FULL_TURN,
    );
    randomSpin(fragment.spin, SPIN_RANGE);
  }

  private fragmentTint(color: THREE.Color): THREE.Color {
    tint.copy(color);
    if (Math.random() < SPARKLE_CHANCE) tint.lerp(WHITE, SPARKLE_WHITENESS);
    return withLuminance(tint, FRAGMENT_LUMINANCE);
  }

  private step(index: number, delta: number): void {
    const fragment = this.fragments[index];
    fragment.age += delta;
    if (fragment.age >= fragment.lifetime) {
      this.retire(index);
      return;
    }
    fly(fragment, delta, fragment.size);
    this.mesh.setMatrixAt(index, this.composeMatrix(fragment));
  }

  private composeMatrix(fragment: Fragment): THREE.Matrix4 {
    const progress = fragment.age / fragment.lifetime;
    const popIn = Math.min(1, fragment.age / POP_IN_TIME);
    const shrink = 1 - THREE.MathUtils.smoothstep(progress, SHRINK_START, 1);
    scale.setScalar(fragment.size * popIn * shrink);
    quaternion.setFromEuler(fragment.rotation);
    return matrix.compose(fragment.position, quaternion, scale);
  }

  private retire(index: number): void {
    this.fragments[index].alive = false;
    this.aliveCount -= 1;
    this.mesh.setMatrixAt(index, HIDDEN);
  }
}
