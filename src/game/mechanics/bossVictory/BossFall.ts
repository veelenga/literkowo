import * as THREE from 'three';
import type { Debris } from '../../bosses/BossModel';
import { cubePool } from '../../effects/cubePool';
import { fly, flyingCube, randomSpin, type FlyingCube } from '../../effects/flyingCube';
import { WHITE } from '../../effects/luminance';

export const CRACK_SECONDS = 0.35;
export const FALL_SECONDS = 4;

const SHRINK_SECONDS = 0.5;
const CRACK_SHAKE = 0.12;
const CRACK_GLOW = 1.4;
const COOLING_RATE = 5;
const ROUGHNESS = 0.7;
const PUSH = { min: 2.5, max: 7 };
const LIFT = { min: 2, max: 8 };
const SPIN_RANGE = 14;
const REST_SHARE = 0.4;

interface Block extends FlyingCube {
  readonly size: THREE.Vector3;
  readonly rest: number;
}

const matrix = new THREE.Matrix4();
const turn = new THREE.Quaternion();
const scale = new THREE.Vector3();
const spot = new THREE.Vector3();

export class BossFall {
  readonly object: THREE.InstancedMesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  private readonly blocks: readonly Block[];
  private age = 0;

  constructor(
    debris: readonly Debris[],
    readonly center: THREE.Vector3,
  ) {
    const material = new THREE.MeshStandardMaterial({ roughness: ROUGHNESS, emissive: WHITE });
    this.object = cubePool(material, debris.length);
    this.object.castShadow = true;
    this.object.visible = true;
    const color = new THREE.Color();
    debris.forEach((piece, index) => this.object.setColorAt(index, color.set(piece.color)));
    this.blocks = debris.map(({ box }) => createBlock(box));
    this.draw();
  }

  get isOver(): boolean {
    return this.age >= FALL_SECONDS;
  }

  update(delta: number): boolean {
    const wasWhole = this.isWhole;
    this.age += delta;
    const breaks = wasWhole && !this.isWhole;
    if (breaks) this.blocks.forEach((block) => launch(block, this.center));
    if (!this.isWhole) this.blocks.forEach((block) => fly(block, delta, block.rest));
    this.draw();
    return breaks;
  }

  private get isWhole(): boolean {
    return this.age < CRACK_SECONDS;
  }

  private get glow(): number {
    if (this.isWhole) return CRACK_GLOW;
    return CRACK_GLOW * Math.exp(-(this.age - CRACK_SECONDS) * COOLING_RATE);
  }

  private get size(): number {
    return Math.min(1, Math.max(0, FALL_SECONDS - this.age) / SHRINK_SECONDS);
  }

  private draw(): void {
    const { glow, size } = this;
    const shake = this.isWhole ? CRACK_SHAKE : 0;
    this.object.material.emissiveIntensity = glow;
    this.blocks.forEach((block, index) => {
      spot.randomDirection().multiplyScalar(shake).add(block.position);
      matrix.compose(
        spot,
        turn.setFromEuler(block.rotation),
        scale.copy(block.size).multiplyScalar(size),
      );
      this.object.setMatrixAt(index, matrix);
    });
    this.object.instanceMatrix.needsUpdate = true;
  }
}

function createBlock(box: THREE.Matrix4): Block {
  const cube = flyingCube();
  const size = new THREE.Vector3();
  box.decompose(cube.position, turn, size);
  cube.rotation.setFromQuaternion(turn);
  return { ...cube, size, rest: Math.min(size.x, size.y, size.z) * REST_SHARE };
}

function launch({ position, velocity, spin }: Block, center: THREE.Vector3): void {
  velocity
    .subVectors(position, center)
    .setY(0)
    .normalize()
    .multiplyScalar(THREE.MathUtils.randFloat(PUSH.min, PUSH.max))
    .setY(THREE.MathUtils.randFloat(LIFT.min, LIFT.max));
  randomSpin(spin, SPIN_RANGE);
}
