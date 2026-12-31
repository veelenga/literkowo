import { hasCoarsePointer } from '../../game/deviceProbe';
import { i18n } from '../../i18n/i18n';
import {
  AVATARS,
  createProfile,
  DEFAULT_WORD_LANGUAGE,
  STARTER_SKINS,
  WORD_LANGUAGES,
  type Profile,
} from '../../profiles/Profile';
import { avatarPicker } from '../AvatarPicker';
import { closeButton } from '../closeButton';
import { el } from '../dom';
import { choiceChips } from '../settingsControls';
import './createPanel.css';

const MAX_NAME_LENGTH = 16;

interface CreatePanelActions {
  readonly onPreview: (avatar: string, name: string) => void;
  readonly onCreate: (profile: Profile) => void;
  readonly onPlacement: (profile: Profile) => void;
  readonly onCancel: () => void;
}

export function createPanel(actions: CreatePanelActions): HTMLElement {
  const t = i18n.t;
  let avatar = AVATARS[0];
  let wordLanguage = DEFAULT_WORD_LANGUAGE;
  const input = el('input', {
    class: 'input',
    type: 'text',
    placeholder: t.profileName,
    maxlength: MAX_NAME_LENGTH,
    autocomplete: 'off',
    'data-1p-ignore': 'true',
    'aria-label': t.profileName,
  });
  const preview = () => actions.onPreview(avatar, input.value.trim());
  const submitTo = (next: (profile: Profile) => void) => () => {
    const name = input.value.trim();
    if (name) next(createProfile(name, avatar, wordLanguage));
    else input.focus();
  };
  const submit = submitTo(actions.onCreate);
  input.addEventListener('input', preview);
  input.addEventListener('keydown', (event) => event.key === 'Enter' && submit());
  if (!hasCoarsePointer()) queueMicrotask(() => input.focus({ preventScroll: true }));
  return el(
    'section',
    { class: 'create-panel' },
    closeButton(t.cancel, actions.onCancel),
    el('h2', { class: 'section-title', text: t.newProfile }),
    input,
    field(
      t.wordLanguage,
      choiceChips({
        label: t.wordLanguage,
        choices: WORD_LANGUAGES,
        current: wordLanguage,
        names: { pl: t.polish, en: t.english },
        onPick: (picked) => {
          wordLanguage = picked;
        },
      }),
    ),
    field(
      t.chooseAvatar,
      avatarPicker(avatar, STARTER_SKINS, (picked) => {
        avatar = picked;
        preview();
      }),
    ),
    el(
      'div',
      { class: 'create-actions' },
      el('button', {
        class: 'button knows-typing',
        type: 'button',
        text: t.features.placement.knowsTyping,
        onClick: submitTo(actions.onPlacement),
      }),
      el('button', {
        class: 'button button-primary button-large',
        type: 'button',
        text: t.create,
        onClick: submit,
      }),
    ),
  );
}

function field(label: string, control: HTMLElement): HTMLElement {
  return el(
    'div',
    { class: 'create-field' },
    el('p', { class: 'field-label', text: label }),
    control,
  );
}
