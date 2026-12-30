import { STAGE_SECONDS } from '../../arena/placement';
import type { Region } from '../../course/catalog';
import { format } from '../../i18n/format';
import { i18n } from '../../i18n/i18n';
import { el } from '../dom';
import type { Overlay } from '../overlay';
import { cardHint, startCard, type StartCardActions } from '../startCard';
import { stageChips } from './placementParts';

export function placementIntro(regions: readonly Region[], actions: StartCardActions): Overlay {
  const copy = i18n.t.features.placement;
  return startCard(
    {
      ...actions,
      title: copy.title,
      closeLabel: copy.close,
      className: 'placement-intro',
    },
    stageChips(regions),
    el('p', { class: 'placement-rule', text: format(copy.rule, { seconds: STAGE_SECONDS }) }),
    cardHint(i18n.t.placeFingers),
  );
}
