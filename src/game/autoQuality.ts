import { readChoice, removeStorage, writeStorage } from '../storage';
import type { DeviceProbe } from './deviceProbe';
import type { RunSpeed } from './DynamicResolution';
import { levelAbove, levelBelow, lowest, QUALITY_LEVELS, type QualityLevel } from './qualityLevels';

export interface AutoQuality {
  readonly level: QualityLevel;
  readonly ceiling: QualityLevel;
}

const LEVEL_KEY = 'literkowo.measuredQuality';
const CEILING_KEY = 'literkowo.qualityCeiling';
const SOFTWARE_GPU = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const MODEST_GPU = /intel|mali|adreno|powervr/i;
const LOW_MEMORY_GB = 4;
const MEDIUM_MEMORY_GB = 8;
const LOW_CORES = 4;
const MEDIUM_CORES = 8;

export function firstGuess(probe: DeviceProbe): AutoQuality {
  const { gpu, memoryGb, cores, coarsePointer } = probe;
  const isSoftware = matches(SOFTWARE_GPU, gpu);
  const hasLittleMemory = countLimit(memoryGb, LOW_MEMORY_GB, MEDIUM_MEMORY_GB) === 'low';
  return {
    level: lowest([
      isSoftware ? 'low' : 'high',
      coarsePointer || matches(MODEST_GPU, gpu) ? 'medium' : 'high',
      countLimit(memoryGb, LOW_MEMORY_GB, MEDIUM_MEMORY_GB),
      countLimit(cores, LOW_CORES, MEDIUM_CORES),
    ]),
    ceiling: isSoftware || hasLittleMemory ? 'low' : 'high',
  };
}

export function afterRun(quality: AutoQuality, speed: RunSpeed): AutoQuality {
  if (speed === 'slow') {
    const level = levelBelow(quality.level);
    return { level, ceiling: level };
  }
  if (speed === 'unclear') return quality;
  return { ...quality, level: lowest([levelAbove(quality.level), quality.ceiling]) };
}

export function recallAutoQuality(guess: AutoQuality): AutoQuality {
  return {
    level: readChoice(LEVEL_KEY, QUALITY_LEVELS, guess.level),
    ceiling: readChoice(CEILING_KEY, QUALITY_LEVELS, guess.ceiling),
  };
}

export function rememberAutoQuality({ level, ceiling }: AutoQuality): void {
  writeStorage(LEVEL_KEY, level);
  writeStorage(CEILING_KEY, ceiling);
}

export function forgetAutoQuality(): void {
  removeStorage(LEVEL_KEY);
  removeStorage(CEILING_KEY);
}

function matches(pattern: RegExp, gpu: string | undefined): boolean {
  return gpu !== undefined && pattern.test(gpu);
}

function countLimit(
  value: number | undefined,
  lowBelow: number,
  mediumBelow: number,
): QualityLevel {
  if (value === undefined) return 'high';
  if (value < lowBelow) return 'low';
  return value < mediumBelow ? 'medium' : 'high';
}
