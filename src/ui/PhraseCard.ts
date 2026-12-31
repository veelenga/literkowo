import { fingerFor } from '../course/fingers';
import { SPACE } from '../course/letters';
import { i18n } from '../i18n/i18n';
import { el, fingerColor } from './dom';
import { handsDiagram } from './HandsDiagram';
import type { Overlay } from './overlay';
import { cardHint, startCard, type StartCardActions } from './startCard';
import './phrases.css';

export function phraseCard(actions: StartCardActions): Overlay {
  const t = i18n.t;
  const { title, hint } = t.features.phrases;
  return startCard(
    { ...actions, title, closeLabel: t.features.course.backToMap },
    el('div', { class: 'keycaps' }, spaceKeycap()),
    handsDiagram(SPACE),
    cardHint(hint),
  );
}

function spaceKeycap(): HTMLElement {
  const t = i18n.t;
  return el(
    'div',
    { class: 'keycap-column', style: `--finger: ${fingerColor(fingerFor(SPACE))}` },
    el(
      'div',
      { class: 'keycap keycap-space' },
      el('span', { class: 'keycap-letter', text: t.features.phrases.space }),
    ),
    el('span', { class: 'keycap-caption', text: t.fingers.thumb }),
  );
}
