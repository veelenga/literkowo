export type RandomSource = () => number;

export function chance(probability: number, random: RandomSource = Math.random): boolean {
  return random() < probability;
}

export function pick<T>(items: readonly T[], random: RandomSource = Math.random): T {
  return items[Math.floor(random() * items.length)];
}

export function between(min: number, max: number): number {
  return min + Math.random() * (max - min);
}
