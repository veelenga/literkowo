import { describe, expect, it } from 'vitest';
import { DynamicResolution, MIN_PIXEL_RATIO } from './DynamicResolution';
import { QUALITY_PRESETS } from './quality';

const SLOW_MS = 25;
const SLIGHTLY_SLOW_MS = 21;
const VERY_SLOW_MS = 50;
const UNEVEN_MS = 19;
const STEADY_MS = 16.7;
const FAST_MS = 8;
const WINDOW_MS = 2000;
const RECOVERY_MS = 10000;
const SMOOTH_RUN_MS = 30000;

function play(controller: DynamicResolution, frameMs: number, durationMs: number): number[] {
  const changes: number[] = [];
  for (let elapsed = 0; elapsed < durationMs; elapsed += frameMs) {
    if (controller.record(frameMs)) changes.push(controller.pixelRatio);
  }
  return changes;
}

describe('DynamicResolution', () => {
  it('starts at the cap', () => {
    expect(new DynamicResolution(1.5).pixelRatio).toBe(1.5);
  });

  it('drops after two slow seconds', () => {
    const controller = new DynamicResolution(1.5);
    expect(play(controller, SLOW_MS, WINDOW_MS - SLOW_MS)).toEqual([]);
    expect(play(controller, SLOW_MS, SLOW_MS)).toEqual([1]);
  });

  it('drops further at once the slower the frames are', () => {
    const slightly = new DynamicResolution(2);
    const badly = new DynamicResolution(2);
    play(slightly, SLIGHTLY_SLOW_MS, WINDOW_MS);
    play(badly, VERY_SLOW_MS, WINDOW_MS);
    expect(slightly.pixelRatio).toBe(1.75);
    expect(badly.pixelRatio).toBe(1);
  });

  it('keeps dropping while slow but never below the floor', () => {
    const controller = new DynamicResolution(1.5);
    expect(play(controller, SLOW_MS, WINDOW_MS * 6)).toEqual([1, 0.75]);
    expect(controller.pixelRatio).toBe(0.75);
  });

  it.each([FAST_MS, STEADY_MS])('climbs back to the cap at %d ms a frame', (frameMs) => {
    const controller = new DynamicResolution(1.25);
    play(controller, SLOW_MS, WINDOW_MS * 2);
    expect(controller.pixelRatio).toBe(0.75);
    expect(play(controller, frameMs, RECOVERY_MS - WINDOW_MS)).toEqual([]);
    expect(play(controller, frameMs, WINDOW_MS * 1.5)).toEqual([1]);
    expect(play(controller, frameMs, RECOVERY_MS * 3)).toEqual([1.25]);
  });

  it('restarts the recovery count after a window that is not steady', () => {
    const controller = new DynamicResolution(1);
    play(controller, SLOW_MS, WINDOW_MS);
    play(controller, FAST_MS, RECOVERY_MS - WINDOW_MS);
    play(controller, UNEVEN_MS, WINDOW_MS);
    expect(play(controller, FAST_MS, RECOVERY_MS - WINDOW_MS)).toEqual([]);
    expect(controller.pixelRatio).toBe(0.75);
  });

  it('does not try a ratio again once climbing to it proved too slow', () => {
    const controller = new DynamicResolution(1.25);
    play(controller, SLOW_MS, WINDOW_MS);
    expect(play(controller, STEADY_MS, RECOVERY_MS * 1.01)).toEqual([1.25]);
    play(controller, SLIGHTLY_SLOW_MS, WINDOW_MS * 1.5);
    expect(controller.pixelRatio).toBe(1);
    expect(play(controller, STEADY_MS, RECOVERY_MS * 3)).toEqual([]);
  });

  it('never goes above a cap that is already below the floor', () => {
    const controller = new DynamicResolution(0.5);
    expect(play(controller, SLOW_MS, WINDOW_MS * 2)).toEqual([]);
    expect(play(controller, FAST_MS, RECOVERY_MS * 2)).toEqual([]);
    expect(controller.pixelRatio).toBe(0.5);
  });
});

describe('DynamicResolution under the low preset', () => {
  it('starts at a pixel ratio of 1 and can still drop to the floor', () => {
    const controller = new DynamicResolution(QUALITY_PRESETS.low.maxPixelRatio);
    expect(controller.pixelRatio).toBe(1);
    play(controller, SLOW_MS, WINDOW_MS * 4);
    expect(controller.pixelRatio).toBe(MIN_PIXEL_RATIO);
  });
});

describe('run speed', () => {
  it('is smooth after half a steady minute at the cap', () => {
    const controller = new DynamicResolution(1.5);
    play(controller, STEADY_MS, SMOOTH_RUN_MS / 2);
    expect(controller.runSpeed).toBe('unclear');
    play(controller, STEADY_MS, SMOOTH_RUN_MS);
    expect(controller.runSpeed).toBe('smooth');
  });

  it('is slow when the run ends below full resolution', () => {
    const controller = new DynamicResolution(1.5);
    play(controller, SLOW_MS, WINDOW_MS * 4);
    expect(controller.runSpeed).toBe('slow');
  });

  it('is unclear when a smaller drop was enough', () => {
    const controller = new DynamicResolution(2);
    play(controller, SLIGHTLY_SLOW_MS, WINDOW_MS);
    expect(controller.runSpeed).toBe('unclear');
  });
});
