import { music } from '../audio/Music';
import { sfx } from '../audio/Sfx';
import { QUALITY_CHOICES, readQualityChoice, saveQualityChoice } from '../game/quality';
import { format } from '../i18n/format';
import { i18n } from '../i18n/i18n';
import { UI_LANGUAGES } from '../i18n/languages';
import type { Profile } from '../profiles/Profile';
import { backupControls, type ProgressBackupActions } from './backupControls';
import { el } from './dom';
import {
  ON_SCREEN_KEYBOARD_CHOICES,
  readOnScreenKeyboard,
  saveOnScreenKeyboard,
} from './formFactor';
import { REDUCED_MOTION_CHOICES, readReducedMotion, saveReducedMotion } from './motionPreference';
import { claimEscapeKey, createOverlay, type Overlay } from './overlay';
import { choiceChips, switchToggle, type ChoiceChipsOptions } from './settingsControls';
import './settings.css';
import { screenHeader } from './shopParts';

interface ProfileSettings {
  readonly profile: Profile;
  readonly onDelete: () => void;
}

export interface SettingsActions {
  readonly onBack: () => void;
  readonly profile?: ProfileSettings;
  readonly backup?: ProgressBackupActions;
}

export class SettingsScreen {
  readonly element = el('div', { class: 'screen settings-screen' });
  private readonly stopEscape: () => void;

  constructor(private readonly actions: SettingsActions) {
    this.stopEscape = claimEscapeKey(actions.onBack);
    this.render();
  }

  dispose(): void {
    this.stopEscape();
  }

  private render(): void {
    const copy = i18n.t.features.settings;
    this.element.replaceChildren(
      this.header(),
      el(
        'main',
        { class: 'settings-layout' },
        el(
          'section',
          { class: 'panel settings-panel' },
          qualityRow(),
          soundRow(copy.effects, sfx),
          soundRow(copy.music, music),
          this.languageRow(),
          keyboardRow(),
          motionRow(),
          this.backupRow(),
          this.profileRow(),
        ),
      ),
    );
  }

  private header(): HTMLElement {
    const copy = i18n.t.features.settings;
    return screenHeader({
      backLabel: copy.back,
      onBack: this.actions.onBack,
      title: copy.title,
      className: 'settings-header',
    });
  }

  private backupRow(): HTMLElement | null {
    return this.actions.backup ? backupRow(this.actions.backup) : null;
  }

  private profileRow(): HTMLElement | null {
    return this.actions.profile ? profileRow(this.actions.profile) : null;
  }

  private languageRow(): HTMLElement {
    const copy = i18n.t.features.settings;
    return choiceRow({
      label: copy.language,
      choices: UI_LANGUAGES,
      current: i18n.current,
      names: copy.languages,
      onPick: (language) => {
        i18n.set(language);
        this.render();
      },
    });
  }
}

function backupRow(actions: ProgressBackupActions): HTMLElement {
  const copy = i18n.t.features.progressBackup;
  return settingRow(copy.title, backupControls(actions), copy.hint);
}

function profileRow(settings: ProfileSettings): HTMLElement {
  const copy = i18n.t.features.settings;
  const remove = () => {
    if (confirm(i18n.t.confirmDelete)) settings.onDelete();
  };
  return settingRow(
    copy.profile,
    el('button', {
      class: 'button button-danger delete-profile',
      type: 'button',
      text: i18n.t.deleteProfile,
      onClick: remove,
    }),
    format(copy.profileHint, { name: settings.profile.name }),
  );
}

export function settingsOverlay(actions: SettingsActions): Overlay {
  const screen = new SettingsScreen(actions);
  return createOverlay(el('div', { class: 'settings-layer' }, screen.element), () =>
    screen.dispose(),
  );
}

function qualityRow(): HTMLElement {
  const copy = i18n.t.features.quality;
  return choiceRow({
    label: copy.title,
    hint: copy.hint,
    choices: QUALITY_CHOICES,
    current: readQualityChoice(),
    names: copy.options,
    onPick: saveQualityChoice,
  });
}

function keyboardRow(): HTMLElement {
  const copy = i18n.t.features.settings.keyboard;
  return choiceRow({
    label: copy.title,
    hint: copy.hint,
    choices: ON_SCREEN_KEYBOARD_CHOICES,
    current: readOnScreenKeyboard(),
    names: copy.options,
    onPick: saveOnScreenKeyboard,
  });
}

function motionRow(): HTMLElement {
  const copy = i18n.t.features.settings.motion;
  return choiceRow({
    label: copy.title,
    hint: copy.hint,
    choices: REDUCED_MOTION_CHOICES,
    current: readReducedMotion(),
    names: copy.options,
    onPick: saveReducedMotion,
  });
}

function choiceRow<T extends string>({
  hint,
  ...options
}: ChoiceChipsOptions<T> & { readonly hint?: string }): HTMLElement {
  return settingRow(options.label, choiceChips(options), hint);
}

function soundRow(label: string, sound: typeof sfx | typeof music): HTMLElement {
  const toggle = switchToggle({
    label,
    enabled: sound.enabled,
    onChange: (on) => sound.setEnabled(on),
  });
  return el('div', { class: 'settings-row is-inline' }, rowText(label), toggle);
}

function settingRow(title: string, control: HTMLElement, hint?: string): HTMLElement {
  return el('div', { class: 'settings-row' }, rowText(title, hint), control);
}

function rowText(title: string, hint?: string): HTMLElement {
  return el(
    'div',
    { class: 'settings-text' },
    el('h2', { class: 'settings-label', text: title }),
    hint ? el('p', { class: 'settings-hint', text: hint }) : null,
  );
}
