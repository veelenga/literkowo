import { describe, expect, it } from 'vitest';
import { frameInSlot } from './homeFraming';

const VIEW = { width: 400, height: 800 };
const SUBJECT = { width: 4, height: 4 };
const DISTANCE = 10;

describe('frameInSlot', () => {
  it('keeps the camera centered on a slot in the middle of the view', () => {
    const { offsetX, offsetY } = frameInSlot(VIEW, { x: 0, y: 0, ...VIEW }, SUBJECT, DISTANCE);
    expect([offsetX, offsetY]).toEqual([0, 0]);
  });

  it('moves the picture up for a slot in the upper half', () => {
    const slot = { x: 0, y: 0, width: 400, height: 400 };
    expect(frameInSlot(VIEW, slot, SUBJECT, DISTANCE).offsetY).toBe(200);
  });

  it('fits the subject into the tighter side of the slot', () => {
    const wide = frameInSlot(VIEW, { x: 0, y: 0, width: 400, height: 200 }, SUBJECT, DISTANCE);
    const tall = frameInSlot(VIEW, { x: 0, y: 0, width: 200, height: 400 }, SUBJECT, DISTANCE);
    const unitsInView = 2 * DISTANCE * Math.tan((wide.fov * Math.PI) / 360);
    expect(unitsInView).toBeCloseTo((SUBJECT.height * VIEW.height) / 200);
    expect(tall.fov).toBeCloseTo(wide.fov);
  });
});
