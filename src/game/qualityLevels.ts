export const QUALITY_LEVELS = ['high', 'medium', 'low'] as const;
export type QualityLevel = (typeof QUALITY_LEVELS)[number];

export function lowest(levels: readonly QualityLevel[]): QualityLevel {
  return levels.reduce((worst, level) => (rank(level) > rank(worst) ? level : worst));
}

export function levelBelow(level: QualityLevel): QualityLevel {
  return QUALITY_LEVELS[Math.min(QUALITY_LEVELS.length - 1, rank(level) + 1)];
}

export function levelAbove(level: QualityLevel): QualityLevel {
  return QUALITY_LEVELS[Math.max(0, rank(level) - 1)];
}

function rank(level: QualityLevel): number {
  return QUALITY_LEVELS.indexOf(level);
}
