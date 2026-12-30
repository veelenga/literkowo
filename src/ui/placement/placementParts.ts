import type { Region } from '../../course/catalog';
import { format } from '../../i18n/format';
import { i18n } from '../../i18n/i18n';
import { el } from '../dom';
import '../placement.css';

export function stageChips(regions: readonly Region[], passed?: number): HTMLElement {
  const copy = i18n.t.features.placement;
  const label =
    passed === undefined
      ? copy.title
      : format(copy.stagesPassed, { passed, count: regions.length });
  return el(
    'div',
    { class: 'stage-chips', role: 'list', 'aria-label': label },
    ...regions.map((region, index) =>
      el('span', {
        class: `stage-chip is-${region.theme} ${chipState(index, passed)}`,
        role: 'listitem',
        text: region.name[i18n.current],
      }),
    ),
  );
}

function chipState(index: number, passed: number | undefined): string {
  if (passed === undefined) return 'is-ahead';
  return index < passed ? 'is-lit' : 'is-dim';
}
