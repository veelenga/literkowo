import { fingerFor, needsRightAlt } from '../course/fingers';
import type { KeyStat, KeyStats } from '../course/keyStats';
import type { Level } from '../course/catalog';
import { i18n } from '../i18n/i18n';
import { el, fingerColor } from './dom';
import { handsDiagram } from './HandsDiagram';
import { levelKindLabel } from './levelKind';
import { keyStatus } from './mastery';
import type { Overlay } from './overlay';
import { cardHint, startCard, type StartCardActions } from './startCard';

const KEY_STAGGER_MS = 90;
const ALT_LABEL = 'Alt';

export function learnCard(level: Level, keyStats: KeyStats, actions: StartCardActions): Overlay {
  return startCard(
    { ...actions, title: levelKindLabel(level), closeLabel: i18n.t.features.course.backToMap },
    el(
      'div',
      { class: 'keycaps' },
      ...[...level.focusKeys].map((char, index) => keycap(char, index, keyStats[char])),
    ),
    ...guidance(level),
  );
}

function guidance(level: Level): Element[] {
  if (level.kind === 'learn') return [handsDiagram(level.newKeys), cardHint(i18n.t.placeFingers)];
  if (level.kind !== 'practice' && level.kind !== 'review') return [];
  return [cardHint(i18n.t.features.course.hints[level.kind])];
}

function keycap(char: string, index: number, stat: KeyStat | undefined): HTMLElement {
  return el(
    'div',
    {
      class: 'keycap-column',
      style: `--finger: ${fingerColor(fingerFor(char))}; --delay: ${index * KEY_STAGGER_MS}ms`,
    },
    el(
      'div',
      { class: 'keycap' },
      needsRightAlt(char) ? el('span', { class: 'keycap-mod', text: ALT_LABEL }) : null,
      el('span', { class: 'keycap-letter', text: char.toUpperCase() }),
    ),
    el('span', { class: 'keycap-caption', text: fingerCaption(char) }),
    keyStatus(char, stat),
  );
}

function fingerCaption(char: string): string {
  const t = i18n.t;
  const finger = fingerFor(char);
  const name = finger ? t.fingers[finger] : '';
  return needsRightAlt(char) ? `${t.rightAlt} + ${name}` : name;
}
