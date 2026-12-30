import { FULL_TURN } from '../../../angles';
import { systemRandom } from '../../../random';
import { el } from '../../../ui/dom';
import type { LabelMode } from '../../Enemy';

export interface GlyphSpot {
  readonly x: number;
  readonly y: number;
}

const GLYPH_CLASS = 'swarm-glyph';
export const DONE_CLASS = 'is-done';
export const NEXT_CLASS = 'is-next';

const SPREAD = { x: 2.3, y: 1.15 };
const ANGLE_JITTER = 0.35;
const MASK_CHAR = '•';
const UNIT = 'em';
const GLYPH_X = '--glyph-x';
const GLYPH_Y = '--glyph-y';

export function scatterGlyphs(count: number): GlyphSpot[] {
  const angles = Array.from(
    { length: count },
    (_, index) => (index / count) * FULL_TURN + (Math.random() - 0.5) * ANGLE_JITTER,
  );
  return systemRandom()
    .shuffle(angles)
    .map((angle) => ({
      x: Math.cos(angle) * SPREAD.x,
      y: Math.sin(angle) * SPREAD.y,
    }));
}

export function glyphElements(
  word: string,
  popped: number,
  spots: readonly GlyphSpot[],
  mode: LabelMode,
): HTMLSpanElement[] {
  return [...word].map((char, index) => {
    const shown = mode === 'firstLetter' && index > popped ? MASK_CHAR : char;
    const glyph = el('span', { class: glyphClasses(index, popped), text: shown });
    const spot = spots[index];
    glyph.style.setProperty(GLYPH_X, `${spot.x.toFixed(2)}${UNIT}`);
    glyph.style.setProperty(GLYPH_Y, `${spot.y.toFixed(2)}${UNIT}`);
    return glyph;
  });
}

function glyphClasses(index: number, popped: number): string {
  if (index < popped) return `${GLYPH_CLASS} ${DONE_CLASS}`;
  if (index === popped) return `${GLYPH_CLASS} ${NEXT_CLASS}`;
  return GLYPH_CLASS;
}
