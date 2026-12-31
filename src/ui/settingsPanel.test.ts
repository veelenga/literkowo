import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { music } from '../audio/Music';
import { sfx } from '../audio/Sfx';
import { readQualityChoice } from '../game/quality';
import { i18n } from '../i18n/i18n';
import { createProfile, type Profile } from '../profiles/Profile';
import { removeStorage } from '../storage';
import type { ProgressBackupActions } from './backupControls';
import { ON_SCREEN_KEYBOARD_KEY, readOnScreenKeyboard } from './formFactor';
import { readReducedMotion, REDUCED_MOTION_KEY } from './motionPreference';
import { onWindowKey } from './overlay';
import { settingsOverlay, settingsPanel } from './settingsPanel';

const QUALITY_KEY = 'literkowo.quality';

function setup(profile?: Profile, backup?: ProgressBackupActions) {
  const onClose = vi.fn();
  const onLanguage = vi.fn();
  const onDelete = vi.fn();
  const element = settingsPanel({
    onClose,
    onLanguage,
    profile: profile && { profile, onDelete },
    backup,
  });
  const rows = () => [...element.querySelectorAll<HTMLElement>('.settings-row')];
  const row = (title: string) => {
    const found = rows().find(
      (item) => item.querySelector('.settings-label')?.textContent === title,
    );
    if (!found) throw new Error(`Missing row ${title}`);
    return found;
  };
  const chips = (title: string) => [...row(title).querySelectorAll<HTMLButtonElement>('.chip')];
  const chip = (title: string, label: string) => {
    const found = chips(title).find((item) => item.textContent === label);
    if (!found) throw new Error(`Missing chip ${label}`);
    return found;
  };
  const toggle = (title: string) => {
    const found = row(title).querySelector<HTMLButtonElement>('[role="switch"]');
    if (!found) throw new Error(`Missing switch ${title}`);
    return found;
  };
  const active = (title: string) =>
    chips(title)
      .filter((item) => item.classList.contains('is-active'))
      .map((item) => item.textContent);
  return { element, onClose, onLanguage, onDelete, rows, row, chips, chip, toggle, active };
}

function pressEscape(): void {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
}

describe('settingsPanel', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
  });

  afterEach(() => {
    [QUALITY_KEY, ON_SCREEN_KEYBOARD_KEY, REDUCED_MOTION_KEY].forEach(removeStorage);
    document.documentElement.removeAttribute('data-reduced-motion');
    sfx.setEnabled(true);
    music.setEnabled(true);
    i18n.set('pl');
    vi.unstubAllGlobals();
  });

  it('lists every setting under a title', () => {
    const { element, rows } = setup();
    expect(element.querySelector('.section-title')?.textContent).toBe('Ustawienia');
    expect(rows().map((item) => item.querySelector('.settings-label')?.textContent)).toEqual([
      'Jakość grafiki',
      'Efekty dźwiękowe',
      'Muzyka',
      'Język gry',
      'Klawiatura na ekranie',
      'Mniej animacji',
    ]);
  });

  it('offers the quality presets with auto active and the next level note', () => {
    const { row, chips, active } = setup();
    expect(chips('Jakość grafiki').map((item) => item.textContent)).toEqual([
      'Auto',
      'Wysoka',
      'Średnia',
      'Niska',
    ]);
    expect(active('Jakość grafiki')).toEqual(['Auto']);
    expect(row('Jakość grafiki').querySelector('.settings-hint')?.textContent).toBe(
      'Nowa jakość zadziała od następnego poziomu',
    );
  });

  it('saves the picked quality and moves the highlight', () => {
    const { chip, active } = setup();
    const low = chip('Jakość grafiki', 'Niska');
    low.click();
    expect(readQualityChoice()).toBe('low');
    expect(active('Jakość grafiki')).toEqual(['Niska']);
    expect(low.getAttribute('aria-pressed')).toBe('true');
    expect(chip('Jakość grafiki', 'Auto').getAttribute('aria-pressed')).toBe('false');
  });

  it('switches sound effects and music on their own', () => {
    const { toggle } = setup();
    const effects = toggle('Efekty dźwiękowe');
    expect(effects.getAttribute('aria-checked')).toBe('true');
    effects.click();
    expect(sfx.enabled).toBe(false);
    expect(music.enabled).toBe(true);
    expect(effects.getAttribute('aria-checked')).toBe('false');
    toggle('Muzyka').click();
    expect(music.enabled).toBe(false);
  });

  it('switches the interface language and asks for a redraw in it', () => {
    const { chip, onLanguage } = setup();
    chip('Język gry', 'Українська').click();
    expect(i18n.current).toBe('uk');
    expect(onLanguage).toHaveBeenCalledOnce();
  });

  it('saves the on screen keyboard choice', () => {
    const { chip, active } = setup();
    expect(active('Klawiatura na ekranie')).toEqual(['Auto']);
    chip('Klawiatura na ekranie', 'Nigdy').click();
    expect(readOnScreenKeyboard()).toBe('never');
  });

  it('forces reduced motion on', () => {
    const { chip } = setup();
    chip('Mniej animacji', 'Zawsze').click();
    expect(readReducedMotion()).toBe('always');
    expect(document.documentElement.hasAttribute('data-reduced-motion')).toBe(true);
  });

  it('deletes the profile it was opened for, after a confirmation', () => {
    const { row, rows, onDelete } = setup(createProfile('Ola', 'a'));
    expect(rows().at(-1)?.querySelector('.settings-label')?.textContent).toBe('Profil');
    expect(row('Profil').querySelector('.settings-hint')?.textContent).toBe(
      'Ola. Usunięcie kasuje cały postęp na tym urządzeniu',
    );
    const button = row('Profil').querySelector<HTMLButtonElement>('.delete-profile');
    expect(button?.textContent).toBe('Usuń profil');
    vi.stubGlobal('confirm', () => false);
    button?.click();
    expect(onDelete).not.toHaveBeenCalled();
    vi.stubGlobal('confirm', () => true);
    button?.click();
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it('offers a quiet progress backup before the profile row', () => {
    const backup = { onExport: vi.fn(), onImport: vi.fn() };
    const { row, rows } = setup(createProfile('Ola', 'a'), backup);
    const labels = rows().map((item) => item.querySelector('.settings-label')?.textContent);
    expect(labels.slice(-2)).toEqual(['Kopia postępu', 'Profil']);
    expect(row('Kopia postępu').querySelector('.settings-hint')?.textContent).toBe(
      'Postęp wszystkich profili w jednym pliku. Profile z pliku zastąpią te same profile tutaj',
    );
    const buttons = [...row('Kopia postępu').querySelectorAll<HTMLButtonElement>('button')];
    expect(buttons.map((button) => button.textContent)).toEqual([
      'Zapisz do pliku',
      'Wczytaj z pliku',
    ]);
    expect(buttons.every((button) => button.classList.contains('button-ghost'))).toBe(true);
    buttons[0]?.click();
    expect(backup.onExport).toHaveBeenCalledOnce();
  });

  it('imports the JSON file picked from the import button', () => {
    const backup = { onExport: vi.fn(), onImport: vi.fn() };
    const { row } = setup(undefined, backup);
    const picker = row('Kopia postępu').querySelector<HTMLInputElement>('input[type="file"]');
    if (!picker) throw new Error('Missing file picker');
    expect(picker.hidden).toBe(true);
    expect(picker.accept).toBe('.json,application/json');
    const pick = vi.spyOn(picker, 'click').mockReturnValue();
    row('Kopia postępu').querySelector<HTMLButtonElement>('.backup-import')?.click();
    expect(pick).toHaveBeenCalledOnce();
    const file = new File(['[]'], 'literkowo-2026-10-17.json', { type: 'application/json' });
    Object.defineProperty(picker, 'files', { value: [file], configurable: true });
    picker.dispatchEvent(new Event('change'));
    expect(backup.onImport).toHaveBeenCalledWith(file);
  });

  it('has no backup and no profile row when opened from the pause card', () => {
    const { element } = setup();
    expect(element.querySelector('.backup-actions')).toBeNull();
    expect(element.querySelector('.delete-profile')).toBeNull();
  });

  it('closes from the close button', () => {
    const { element, onClose } = setup();
    element.querySelector<HTMLButtonElement>('.close-button')?.click();
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('settingsOverlay', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
  });

  afterEach(() => {
    i18n.set('pl');
    vi.unstubAllGlobals();
  });

  it('switches its own language', () => {
    const { element, dispose } = settingsOverlay(vi.fn());
    const chips = [...element.querySelectorAll<HTMLButtonElement>('.chip')];
    chips.find((chip) => chip.textContent === 'Українська')?.click();
    expect(element.querySelector('.section-title')?.textContent).toBe('Налаштування');
    dispose();
  });

  it('closes on Escape before a paused level can see the key, until it is disposed', () => {
    const level = vi.fn();
    const onClose = vi.fn();
    const stopLevel = onWindowKey(level);
    const overlay = settingsOverlay(onClose);
    pressEscape();
    expect(onClose).toHaveBeenCalledOnce();
    expect(level).not.toHaveBeenCalled();
    overlay.dispose();
    pressEscape();
    stopLevel();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
