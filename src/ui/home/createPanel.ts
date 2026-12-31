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
import { el } from '../dom';
import { choiceChips } from '../settingsControls';
import { homePanel, panelField } from './homePanel';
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
  return homePanel(
    { title: t.newProfile, className: 'create-panel', onClose: actions.onCancel },
    input,
    panelField(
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
    panelField(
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
