import { i18n } from '../../i18n/i18n';
import type { Profile } from '../../profiles/Profile';
import { characterAvatar } from '../CharacterAvatar';
import { el } from '../dom';
import { regionOfPlayer } from './homeWorld';

const IN_ROW: ScrollIntoViewOptions = { block: 'nearest', inline: 'center' };

interface PlayerPickerOptions {
  readonly profiles: readonly Profile[];
  readonly selected: Profile;
  readonly onSelect: (profile: Profile) => void;
  readonly onCreate: () => void;
}

export function playerPicker(options: PlayerPickerOptions): HTMLElement {
  const { profiles, selected, onSelect, onCreate } = options;
  const isMixed = new Set(profiles.map((profile) => profile.wordLanguage)).size > 1;
  const cards = profiles.map((profile) =>
    playerCard(profile, profile.id === selected.id, isMixed, () => onSelect(profile)),
  );
  queueMicrotask(() =>
    cards[profiles.findIndex(({ id }) => id === selected.id)]?.scrollIntoView(IN_ROW),
  );
  return el(
    'section',
    { class: 'player-picker' },
    el('h2', { class: 'section-title', text: i18n.t.whoPlays }),
    el('div', { class: 'player-row' }, ...cards, newPlayerCard(onCreate)),
  );
}

function playerCard(
  profile: Profile,
  isSelected: boolean,
  showsWords: boolean,
  onSelect: () => void,
): HTMLElement {
  const { name, avatar, wordLanguage } = profile;
  return el(
    'button',
    {
      class: isSelected ? 'profile-card is-selected' : 'profile-card',
      type: 'button',
      'aria-pressed': String(isSelected),
      onClick: onSelect,
    },
    el(
      'span',
      { class: 'profile-face', 'data-theme': regionOfPlayer(profile).theme },
      characterAvatar(avatar),
    ),
    showsWords &&
      el('span', {
        class: 'words-tag',
        title: i18n.t.wordsIn[wordLanguage],
        text: wordLanguage.toUpperCase(),
      }),
    el('strong', { class: 'profile-name', text: name }),
  );
}

function newPlayerCard(onCreate: () => void): HTMLElement {
  return el(
    'button',
    { class: 'profile-card profile-card-new', type: 'button', onClick: onCreate },
    el('span', { class: 'profile-face', 'aria-hidden': 'true', text: '+' }),
    el('strong', { class: 'profile-name', text: i18n.t.newProfile }),
  );
}
