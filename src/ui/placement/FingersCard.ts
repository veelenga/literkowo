import { baseKey, fingerFor, needsRightAlt } from '../../course/fingers';
import { i18n } from '../../i18n/i18n';
import { el, fingerColor } from '../dom';
import { handsDiagram } from '../HandsDiagram';
import { KEY_ROWS, type KeyRow } from '../keyboardLayout';
import type { Overlay } from '../overlay';
import { cardHint, startCard, type StartCardActions } from '../startCard';

export function fingersCard(skippedKeys: string, actions: StartCardActions): Overlay {
  const copy = i18n.t.features.placement;
  return startCard(
    {
      ...actions,
      title: copy.fingersTitle,
      closeLabel: copy.close,
      className: 'fingers-panel',
    },
    fingerKeyboard(skippedKeys),
    handsDiagram(skippedKeys),
    cardHint(copy.fingersHint),
  );
}

function fingerKeyboard(keys: string): HTMLElement {
  return el(
    'div',
    { class: 'finger-keys', 'aria-label': [...keys].join(' ') },
    ...KEY_ROWS.map((row) => keyRow(row, keys)),
  );
}

function keyRow({ keys: rowKeys, offset }: KeyRow, skipped: string): HTMLElement {
  return el(
    'div',
    { class: 'key-row', style: `--offset: ${offset}` },
    ...rowKeys.map((key) => fingerKey(key, skipped)),
  );
}

function fingerKey(key: string, skipped: string): HTMLElement {
  const polish = [...skipped].filter((char) => needsRightAlt(char) && baseKey(char) === key);
  const lit = skipped.includes(key) || polish.length > 0;
  return el(
    'span',
    {
      class: lit ? 'key finger-key is-lit' : 'key finger-key',
      style: `--finger: ${fingerColor(fingerFor(key))}`,
    },
    key.toUpperCase(),
    polish.length ? el('span', { class: 'finger-key-alt', text: polish.join('') }) : null,
  );
}
