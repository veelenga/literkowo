import { describe, expect, it } from 'vitest';
import { liftLabels, type LabelBox } from './labelSpread';

const TOP = 100;
const SIZE = { width: 80, height: 40 };

const label = (x: number, bottom: number, size = SIZE): LabelBox => ({ x, bottom, ...size });

function overlaps(first: LabelBox, second: LabelBox): boolean {
  const apart = Math.abs(first.x - second.x) >= (first.width + second.width) / 2;
  const above = first.bottom <= second.bottom - second.height;
  const below = second.bottom <= first.bottom - first.height;
  return !apart && !above && !below;
}

function placed(boxes: readonly LabelBox[]): LabelBox[] {
  const lifts = liftLabels(boxes, TOP);
  return boxes.map((box, index) => ({ ...box, bottom: box.bottom - lifts[index] }));
}

function clashes(boxes: readonly LabelBox[]): number {
  return boxes.flatMap((box, index) =>
    boxes.slice(index + 1).filter((other) => overlaps(box, other)),
  ).length;
}

describe('liftLabels', () => {
  it('leaves labels alone when they have room', () => {
    expect(liftLabels([label(100, 400), label(300, 400), label(100, 300)], TOP)).toEqual([0, 0, 0]);
  });

  it('lifts the higher label of an overlapping pair and keeps the lower one in place', () => {
    const [far, near] = liftLabels([label(110, 385), label(100, 400)], TOP);
    expect(near).toBe(0);
    expect(far).toBeGreaterThan(0);
  });

  it('separates a crowd', () => {
    const crowd = [label(200, 400), label(230, 390), label(180, 380), label(260, 400)];
    expect(clashes(crowd)).toBeGreaterThan(0);
    expect(clashes(placed(crowd))).toBe(0);
  });

  it('puts a row of twins on two lines instead of a staircase', () => {
    const row = [0, 50, 100, 150].map((x) => label(200 + x, 400));
    const lines = new Set(placed(row).map((box) => box.bottom));
    expect(lines.size).toBe(2);
  });

  it('never lifts a label over the top edge or pushes it down', () => {
    const lifts = liftLabels([label(100, 120), label(100, 115), label(100, 90)], TOP);
    expect(lifts[1]).toBe(15);
    expect(lifts[2]).toBe(0);
  });

  it('ignores hidden labels', () => {
    const hidden = { width: 0, height: 0 };
    expect(liftLabels([label(100, 400, hidden), label(100, 390)], TOP)).toEqual([0, 0]);
  });
});
