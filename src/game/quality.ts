import { readChoice, writeStorage } from '../storage';
import {
  afterRun,
  firstGuess,
  forgetAutoQuality,
  recallAutoQuality,
  rememberAutoQuality,
  type AutoQuality,
} from './autoQuality';
import { readDeviceProbe, type DeviceProbe } from './deviceProbe';
import type { RunSpeed } from './DynamicResolution';
import { QUALITY_LEVELS, type QualityLevel } from './qualityLevels';

export const AUTO_QUALITY = 'auto';
export const QUALITY_CHOICES = [AUTO_QUALITY, ...QUALITY_LEVELS] as const;
export type QualityChoice = (typeof QUALITY_CHOICES)[number];

export interface SceneDetail {
  readonly particles: number;
  readonly props: number;
  readonly extras: boolean;
}

export interface BloomSetting {
  readonly enabled: boolean;
  readonly scale: number;
}

export interface ShadowSetting {
  readonly mapSize: number;
}

export interface QualityPreset {
  readonly level: QualityLevel;
  readonly maxPixelRatio: number;
  readonly msaaSamples: number;
  readonly bloom: BloomSetting;
  readonly shadow: ShadowSetting;
  readonly detail: SceneDetail;
}

export const QUALITY_PRESETS: Readonly<Record<QualityLevel, QualityPreset>> = {
  high: {
    level: 'high',
    maxPixelRatio: 2,
    msaaSamples: 4,
    bloom: { enabled: true, scale: 0.5 },
    shadow: { mapSize: 2048 },
    detail: { particles: 1, props: 1, extras: true },
  },
  medium: {
    level: 'medium',
    maxPixelRatio: 1.5,
    msaaSamples: 2,
    bloom: { enabled: true, scale: 0.5 },
    shadow: { mapSize: 1024 },
    detail: { particles: 0.6, props: 0.75, extras: true },
  },
  low: {
    level: 'low',
    maxPixelRatio: 1,
    msaaSamples: 0,
    bloom: { enabled: false, scale: 0.5 },
    shadow: { mapSize: 512 },
    detail: { particles: 0.35, props: 0.5, extras: false },
  },
};

const STORAGE_KEY = 'literkowo.quality';

let guess: AutoQuality | undefined;

export function readQualityChoice(): QualityChoice {
  return readChoice(STORAGE_KEY, QUALITY_CHOICES, AUTO_QUALITY);
}

export function saveQualityChoice(choice: QualityChoice): void {
  writeStorage(STORAGE_KEY, choice);
  if (choice === AUTO_QUALITY) forgetAutoQuality();
}

export function currentQuality(probe: () => DeviceProbe = readDeviceProbe): QualityPreset {
  const choice = readQualityChoice();
  return QUALITY_PRESETS[choice === AUTO_QUALITY ? autoQuality(probe).level : choice];
}

export function learnFromRun(
  played: QualityLevel,
  speed: RunSpeed,
  probe: () => DeviceProbe = readDeviceProbe,
): void {
  if (speed === 'unclear' || readQualityChoice() !== AUTO_QUALITY) return;
  const quality = autoQuality(probe);
  if (quality.level === played) rememberAutoQuality(afterRun(quality, speed));
}

function autoQuality(probe: () => DeviceProbe): AutoQuality {
  guess ??= firstGuess(probe());
  return recallAutoQuality(guess);
}
