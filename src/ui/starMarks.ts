import { MAX_STARS } from '../course/scoring';
import { el } from './dom';
import { icon } from './icons';

interface StarMarksOptions {
  readonly className: string;
  readonly delayMs: number;
  readonly staggerMs: number;
}

export function starMarks(
  earned: number,
  { className, delayMs, staggerMs }: StarMarksOptions,
): HTMLElement {
  return el(
    'span',
    { class: className, 'aria-label': `${earned} / ${MAX_STARS}` },
    ...Array.from({ length: MAX_STARS }, (_, index) => {
      const star = icon('star', index < earned ? 'star is-earned' : 'star');
      star.style.setProperty('--delay', `${delayMs + index * staggerMs}ms`);
      return star;
    }),
  );
}
