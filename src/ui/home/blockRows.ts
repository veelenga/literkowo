const MAX_BLOCK_SIZE = 1.15;
const MAX_ROW_WIDTH = 5.4;
const LONGEST_SINGLE_ROW = 8;
const WORD_GAP = /\s+/;
const HALF = 2;

export interface BlockSpot {
  readonly char: string;
  readonly x: number;
  readonly y: number;
}

export interface BlockLayout {
  readonly spots: readonly BlockSpot[];
  readonly size: number;
  readonly width: number;
  readonly height: number;
}

export function blockLayout(name: string): BlockLayout {
  const rows = blockRows(name);
  const columns = Math.max(0, ...rows.map((row) => row.length));
  const size = Math.min(MAX_BLOCK_SIZE, MAX_ROW_WIDTH / Math.max(1, columns));
  const spots = rows.flatMap((row, index) =>
    row.map((char, column) => ({
      char,
      x: (column - (row.length - 1) / HALF) * size,
      y: (rows.length - 1 - index) * size,
    })),
  );
  return { spots, size, width: columns * size, height: rows.length * size };
}

function blockRows(name: string): string[][] {
  const words = name.toUpperCase().split(WORD_GAP).filter(Boolean);
  const letters = words.map((word) => [...word]);
  const joined = letters.flat();
  if (joined.length === 0) return [];
  return joined.length <= LONGEST_SINGLE_ROW ? [joined] : letters;
}
