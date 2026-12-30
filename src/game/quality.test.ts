import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DeviceProbe } from './deviceProbe';
import {
  QUALITY_PRESETS,
  currentQuality,
  learnFromRun,
  readQualityChoice,
  saveQualityChoice,
} from './quality';

const STORAGE_KEY = 'literkowo.quality';

const DESKTOP: DeviceProbe = {
  pixelRatio: 1,
  cores: 16,
  memoryGb: 8,
  gpu: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3070 Direct3D11 vs_5_0 ps_5_0, D3D11)',
  coarsePointer: false,
};

const probe = (overrides: Partial<DeviceProbe>): DeviceProbe => ({ ...DESKTOP, ...overrides });

describe('quality choice', () => {
  afterEach(() => {
    localStorage.removeItem(STORAGE_KEY);
  });

  it('defaults to auto', () => {
    expect(readQualityChoice()).toBe('auto');
  });

  it('ignores unknown stored values', () => {
    localStorage.setItem(STORAGE_KEY, 'ultra');
    expect(readQualityChoice()).toBe('auto');
  });

  it('persists an explicit choice', () => {
    saveQualityChoice('low');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('low');
    expect(readQualityChoice()).toBe('low');
  });

  it('uses the explicit preset without probing the device', () => {
    const readProbe = vi.fn(() => DESKTOP);
    saveQualityChoice('medium');
    expect(currentQuality(readProbe)).toBe(QUALITY_PRESETS.medium);
    expect(readProbe).not.toHaveBeenCalled();
  });

  it('probes once and reuses the detected preset for auto', () => {
    const readProbe = vi.fn(() => probe({ coarsePointer: true }));
    expect(currentQuality(readProbe)).toBe(QUALITY_PRESETS.medium);
    expect(currentQuality(readProbe)).toBe(QUALITY_PRESETS.medium);
    expect(readProbe).toHaveBeenCalledOnce();
  });
});

describe('learnFromRun', () => {
  const start = () => currentQuality(() => DESKTOP).level;

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('starts one level higher after a smooth run and keeps it', () => {
    expect(start()).toBe('medium');
    learnFromRun('medium', 'smooth');
    expect(start()).toBe('high');
  });

  it('goes back for good when the higher level proves slow', () => {
    learnFromRun('medium', 'smooth');
    learnFromRun('high', 'slow');
    learnFromRun('medium', 'smooth');
    expect(start()).toBe('medium');
  });

  it('measures afresh when Auto is picked again', () => {
    learnFromRun('medium', 'slow');
    expect(start()).toBe('low');
    saveQualityChoice('auto');
    learnFromRun('medium', 'smooth');
    expect(start()).toBe('high');
  });

  it('learns nothing from an unclear run or from a level that Auto did not pick', () => {
    learnFromRun('medium', 'unclear');
    learnFromRun('high', 'slow');
    expect(start()).toBe('medium');
  });

  it('learns nothing while a preset is chosen by hand', () => {
    saveQualityChoice('medium');
    learnFromRun('medium', 'slow');
    localStorage.removeItem(STORAGE_KEY);
    expect(start()).toBe('medium');
  });
});

describe('quality presets', () => {
  it('step down in cost from high to low', () => {
    const { high, medium, low } = QUALITY_PRESETS;
    expect([high, medium, low].map((preset) => preset.maxPixelRatio)).toEqual([2, 1.5, 1]);
    expect([high, medium, low].map((preset) => preset.msaaSamples)).toEqual([4, 2, 0]);
    expect([high, medium, low].map((preset) => preset.shadow.mapSize)).toEqual([2048, 1024, 512]);
    expect(low.bloom.enabled).toBe(false);
    expect(low.detail.extras).toBe(false);
  });
});
