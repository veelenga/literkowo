import * as THREE from 'three';
import { FULL_TURN } from '../../../angles';
import { cubePool } from '../../effects/cubePool';

const COUNT = 140;
const COLORS = [0xff4f6d, 0xffd23f, 0x3da5ff, 0x5cf28a, 0xff7ad9, 0xffffff];
const PIECE = new THREE.Vector3(0.13, 0.02, 0.08);
const AREA = { width: 13, depth: 7, front: 2.5 };
const HEIGHT = { min: 5.5, max: 11 };
const FALL_SPEED = { min: 1.6, max: 2.8 };
const SWAY = { speed: 2.4, width: 0.35 };
const SPIN = 5;

interface Flake {
  readonly start: THREE.Vector3;
  readonly speed: number;
  readonly phase: number;
}

const matrix = new THREE.Matrix4();
const spot = new THREE.Vector3();
const rotation = new THREE.Euler();
const turn = new THREE.Quaternion();

export class Confetti {
  readonly object = cubePool(new THREE.MeshBasicMaterial(), COUNT);
  private readonly flakes = Array.from({ length: COUNT }, createFlake);
  private age = 0;

  constructor() {
    const color = new THREE.Color();
    this.flakes.forEach((_, index) =>
      this.object.setColorAt(index, color.set(COLORS[index % COLORS.length])),
    );
    this.object.visible = true;
    this.update(0);
  }

  update(delta: number): void {
    this.age += delta;
    this.flakes.forEach((flake, index) => this.object.setMatrixAt(index, this.place(flake)));
    this.object.instanceMatrix.needsUpdate = true;
  }

  private place({ start, speed, phase }: Flake): THREE.Matrix4 {
    const sway = Math.sin(this.age * SWAY.speed + phase) * SWAY.width;
    const height = Math.max(PIECE.y, start.y - this.age * speed);
    const angle = height > PIECE.y ? this.age * SPIN + phase : 0;
    rotation.set(angle, phase, 0);
    spot.set(start.x + sway, height, start.z);
    return matrix.compose(spot, turn.setFromEuler(rotation), PIECE);
  }
}

function createFlake(): Flake {
  return {
    start: new THREE.Vector3(
      THREE.MathUtils.randFloatSpread(AREA.width),
      THREE.MathUtils.randFloat(HEIGHT.min, HEIGHT.max),
      AREA.front - Math.random() * AREA.depth,
    ),
    speed: THREE.MathUtils.randFloat(FALL_SPEED.min, FALL_SPEED.max),
    phase: Math.random() * FULL_TURN,
  };
}
