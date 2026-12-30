import * as THREE from 'three';
import type { NumberRange } from '../../../../random';
import { Motes, type MoteStyle } from './Motes';

export interface EmberSpeed {
  readonly spread: number;
  readonly rise: NumberRange;
}

export class Embers {
  private readonly motes: Motes;
  private readonly origin = new THREE.Vector3();
  private readonly velocity = new THREE.Vector3();
  private due = 0;

  constructor(
    capacity: number,
    style: MoteStyle,
    private readonly speed: EmberSpeed,
  ) {
    this.motes = new Motes(capacity, style);
  }

  get points(): THREE.Points {
    return this.motes.points;
  }

  throw(count: number, place: (origin: THREE.Vector3) => void): void {
    const { spread, rise } = this.speed;
    this.due += count;
    while (this.due >= 1) {
      this.due -= 1;
      place(this.origin);
      this.velocity.set(
        THREE.MathUtils.randFloatSpread(spread),
        THREE.MathUtils.randFloat(rise.min, rise.max),
        THREE.MathUtils.randFloatSpread(spread),
      );
      this.motes.spawn(this.origin, this.velocity);
    }
  }

  update(delta: number): void {
    this.motes.update(delta);
  }
}
