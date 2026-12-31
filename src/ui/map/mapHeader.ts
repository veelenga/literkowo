import { levelProgress } from '../../course/xp';
import { i18n } from '../../i18n/i18n';
import { totalStars, type Profile } from '../../profiles/Profile';
import { characterAvatar } from '../CharacterAvatar';
import { el } from '../dom';
import { wordmark } from '../home/wordmark';
import { icon } from '../icons';
import { levelDisc, rankName, xpBar } from '../progression';
import { shopButton } from '../shopParts';
import { soundToggle } from '../SoundToggle';

interface HeaderActions {
  onSwitchPlayer: () => void;
  onShop: () => void;
}

export function mapHeader(profile: Profile, actions: HeaderActions): HTMLElement {
  return el(
    'header',
    { class: 'map-header' },
    playerChip(profile, actions.onSwitchPlayer),
    wordmark(),
    el(
      'div',
      { class: 'map-stats' },
      starPill(totalStars(profile)),
      shopButton(profile, actions.onShop),
      soundToggle(),
    ),
  );
}

function playerChip(profile: Profile, onSwitchPlayer: () => void): HTMLElement {
  const t = i18n.t;
  const { level, fraction } = levelProgress(profile.xp);
  return el(
    'button',
    {
      class: 'profile-chip',
      title: t.switchPlayer,
      'aria-label': `${t.switchPlayer}: ${profile.name}`,
      onClick: onSwitchPlayer,
    },
    icon('chevron', 'profile-chip-back'),
    el(
      'span',
      { class: 'map-avatar' },
      characterAvatar(profile.avatar),
      levelDisc(level, 'map-level'),
    ),
    el(
      'span',
      { class: 'profile-chip-text' },
      el('strong', { class: 'profile-chip-name', text: profile.name }),
      el('small', { class: 'profile-chip-rank', text: rankName(level) }),
      xpBar(fraction, 'xp-bar xp-bar-thin map-xp').element,
    ),
  );
}

function starPill(stars: number): HTMLElement {
  const label = i18n.t.stars;
  return el(
    'div',
    { class: 'stat-pill', title: label, 'aria-label': `${label}: ${stars}` },
    icon('star', 'stat-icon stat-icon-star'),
    el('strong', { text: String(stars) }),
  );
}
