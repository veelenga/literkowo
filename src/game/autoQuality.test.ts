import { describe, expect, it } from 'vitest';
import { afterRun, firstGuess } from './autoQuality';
import type { DeviceProbe } from './deviceProbe';

const DESKTOP: DeviceProbe = {
  pixelRatio: 1,
  cores: 16,
  memoryGb: 8,
  gpu: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3070 Direct3D11 vs_5_0 ps_5_0, D3D11)',
  coarsePointer: false,
};
const SOFTWARE_GPU =
  'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)';

const guess = (overrides: Partial<DeviceProbe>) => firstGuess({ ...DESKTOP, ...overrides });

describe('firstGuess', () => {
  it('starts high on a desktop with a discrete GPU', () => {
    expect(guess({})).toEqual({ level: 'high', ceiling: 'high' });
  });

  it('starts high when nothing is known about the device', () => {
    expect(guess({ cores: undefined, memoryGb: undefined, gpu: undefined }).level).toBe('high');
  });

  it('starts high on an Apple computer', () => {
    const gpu = 'ANGLE (Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)';
    expect(guess({ gpu, pixelRatio: 2 }).level).toBe('high');
  });

  it.each([
    'ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)',
    'Mali-G78',
    'Adreno (TM) 650',
  ])('starts the modest GPU %s at medium', (gpu) => {
    expect(guess({ gpu })).toEqual({ level: 'medium', ceiling: 'high' });
  });

  it('starts touch first devices at medium', () => {
    expect(guess({ coarsePointer: true })).toEqual({ level: 'medium', ceiling: 'high' });
  });

  it('keeps a software renderer at low', () => {
    expect(guess({ gpu: SOFTWARE_GPU })).toEqual({ level: 'low', ceiling: 'low' });
  });

  it.each([
    [2, 'low', 'low'],
    [4, 'medium', 'high'],
    [8, 'high', 'high'],
  ] as const)('maps %d GB of memory to %s', (memoryGb, level, ceiling) => {
    expect(guess({ memoryGb })).toEqual({ level, ceiling });
  });

  it.each([
    [2, 'low'],
    [6, 'medium'],
    [8, 'high'],
  ] as const)('maps %d cores to %s', (cores, level) => {
    expect(guess({ cores }).level).toBe(level);
  });

  it('takes the lowest of all hints', () => {
    expect(guess({ coarsePointer: true, memoryGb: 2 }).level).toBe('low');
  });
});

describe('afterRun', () => {
  it('climbs one level after a smooth run', () => {
    expect(afterRun({ level: 'low', ceiling: 'high' }, 'smooth').level).toBe('medium');
  });

  it('never climbs above the ceiling', () => {
    const settled = { level: 'medium', ceiling: 'medium' } as const;
    expect(afterRun(settled, 'smooth')).toEqual(settled);
  });

  it('steps down after a slow run and remembers not to climb back', () => {
    expect(afterRun({ level: 'high', ceiling: 'high' }, 'slow')).toEqual({
      level: 'medium',
      ceiling: 'medium',
    });
  });

  it('stays at the lowest level when even that is slow', () => {
    expect(afterRun({ level: 'low', ceiling: 'high' }, 'slow').level).toBe('low');
  });

  it('keeps the level after an unclear run', () => {
    const quality = { level: 'medium', ceiling: 'high' } as const;
    expect(afterRun(quality, 'unclear')).toBe(quality);
  });
});
