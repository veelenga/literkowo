import { describe, expect, it } from 'vitest';
import { blockLayout } from './blockRows';

function rows(name: string): string[] {
  const { spots } = blockLayout(name);
  const heights = [...new Set(spots.map(({ y }) => y))].sort((low, high) => high - low);
  return heights.map((height) =>
    spots
      .filter(({ y }) => y === height)
      .map(({ char }) => char)
      .join(''),
  );
}

describe('blockLayout', () => {
  it('puts a short name in one centered row', () => {
    const { spots } = blockLayout('Ola');
    expect(rows('Ola')).toEqual(['OLA']);
    expect(spots[0].x).toBeCloseTo(-spots[2].x);
    expect(spots[1].x).toBeCloseTo(0);
  });

  it('stacks the words of a long name with the first word on top', () => {
    expect(rows('Aleksandra Maria')).toEqual(['ALEKSANDRA', 'MARIA']);
  });

  it('shrinks the blocks of a long word instead of growing the row', () => {
    const long = blockLayout('Konstantynopoli');
    expect(long.size).toBeLessThan(blockLayout('Ola').size);
    expect(long.width).toBeLessThanOrEqual(5.4 + Number.EPSILON);
  });

  it('has no blocks and no height without a name', () => {
    expect(blockLayout('  ')).toMatchObject({ spots: [], width: 0, height: 0 });
  });
});
