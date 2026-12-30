import type { ArenaGoal } from '../arena/goals';
import { availableItems } from '../course/inventory';
import type { Unlock } from '../course/shop';
import { rankStartLevel } from '../course/xp';
import { i18n } from '../i18n/i18n';
import type { Profile } from '../profiles/Profile';
import { el, type Child } from './dom';
import { headerButton } from './headerButton';
import { icon } from './icons';
import { coinIcon, coinPill } from './progression';
import { unlockHint } from './shopCopy';
import { ESCAPE_LABEL, shortcutHint } from './shortcutHint';
import './shop.css';

const HEADER_CLASS = 'shop-header';

export interface ScreenHeaderOptions {
  readonly backLabel: string;
  readonly onBack: () => void;
  readonly title: string;
  readonly trailing?: HTMLElement;
  readonly className?: string;
}

export function screenHeader({
  backLabel,
  onBack,
  title,
  trailing,
  className,
}: ScreenHeaderOptions): HTMLElement {
  return el(
    'header',
    { class: className ? `${HEADER_CLASS} ${className}` : HEADER_CLASS },
    el(
      'button',
      { class: 'button button-ghost shop-back', type: 'button', onClick: onBack },
      icon('back', 'shop-back-icon'),
      backLabel,
      shortcutHint(ESCAPE_LABEL),
    ),
    el('h1', { class: 'logo logo-small shop-title', text: title }),
    trailing,
  );
}

export function headerCoins(coins: number): HTMLElement {
  return coinPill(String(coins), 'stat-pill shop-coin-pill');
}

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

export function hintedLockBadge(hint: string): HTMLElement {
  return badge('lock-badge', hint);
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
  return headerButton({
    symbol: 'bag',
    name: copy.open,
    news: hasNews && { text: copy.newInShop, dotClass: 'header-button-dot' },
    onOpen,
  });
}
