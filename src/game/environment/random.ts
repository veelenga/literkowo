import { FULL_TURN } from '../../angles';
import { mulberry32 } from '../../mulberry32';

const UINT32_RANGE = 4294967296;

export class Rng {
  readonly next: () => number;

  constructor(seed: number) {
    this.next = mulberry32(seed);
  }

  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  int(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }

  chance(probability: number): boolean {
    return this.next() < probability;
  }

  angle(): number {
    return this.next() * FULL_TURN;
  }

  seed(): number {
    return Math.floor(this.next() * UINT32_RANGE);
  }

  fork(): Rng {
    return new Rng(this.seed());
  }
}
