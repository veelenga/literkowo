import type { ArenaGoal } from '../arena/goals';
import { availableItems } from '../course/inventory';
import type { Unlock } from '../course/shop';
import { rankStartLevel } from '../course/xp';
import { i18n } from '../i18n/i18n';
import type { Profile } from '../profiles/Profile';
import { el, type Child } from './dom';
import { icon } from './icons';
import { coinIcon, coinPill } from './progression';
import { unlockHint } from './shopCopy';
import './shop.css';

export function lockBadge(unlock: Unlock): HTMLElement | null {
  if (unlock.by === 'free') return null;
  return badge(`lock-badge is-${unlock.by}`, unlockHint(unlock), ...badgeValue(unlock));
}

function badgeValue(unlock: Exclude<Unlock, { by: 'free' }>): Child[] {
  switch (unlock.by) {
    case 'coins':
      return [coinIcon('lock-badge-coin'), String(unlock.price)];
    case 'rank':
      return [el('span', { class: 'lock-badge-level', text: String(rankStartLevel(unlock.rank)) })];
    case 'arena':
      return [arenaGoalMark(unlock.goal)];
  }
}

function arenaGoalMark(goal: ArenaGoal): HTMLElement {
  if (goal.kind === 'gold')
    return el('span', { class: 'lock-badge-arena' }, icon('star', 'lock-badge-star'));
  return el('span', { class: 'lock-badge-arena', text: String(goal.wave) });
}

function badge(className: string, hint: string | undefined, ...value: Child[]): HTMLElement {
  return el(
    'span',
    { class: className, title: hint, 'aria-label': hint },
    icon('lock', 'lock-badge-icon'),
    ...value,
  );
}

export function shopButton(profile: Profile, onOpen: () => void): HTMLElement {
  const copy = i18n.t.features.shop;
  const hasNews = availableItems(profile).length > 0;
  const label = hasNews ? `${copy.title}. ${copy.newInShop}` : copy.title;
  return el(
    'button',
    { class: 'shop-button', type: 'button', title: label, 'aria-label': label, onClick: onOpen },
    icon('bag', 'shop-button-icon'),
    el('span', { class: 'shop-button-label', text: copy.title }),
    coinPill(String(profile.coins), 'fact'),
    hasNews && el('span', { class: 'news-dot', 'aria-hidden': 'true' }),
  );
}
