import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { ArenaChoice } from '../../arena/endlessPlan';
import { regionsFor } from '../../course/catalog';
import { createProfile, type Profile } from '../../profiles/Profile';
import { PROFILES_KEY, ProfileStore } from '../../profiles/ProfileStore';
import { SOURCE_URL } from '../../seo/site';
import { removeStorage } from '../../storage';
import type { HomeLook } from './HomeScene';
import { HomeScreen, type HomeOpening } from './HomeScreen';

const show = vi.hoisted(() => vi.fn<(look: HomeLook) => void>());

vi.mock('../ItemPreviews', () => ({
  itemPreview: () => document.createElement('span'),
  releaseItemPreviews: () => undefined,
}));

vi.mock('./HomeStage', () => ({
  HomeStage: class {
    readonly element = document.createElement('div');
    readonly slot = document.createElement('div');
    readonly show = show;
    dispose(): void {}
  },
}));

const ACTIVE_KEY = 'literkowo.activeProfile';
const NAMES = ['Ola', 'Kuba', 'Zosia'];
const backup = { onExport: () => undefined, onImport: () => Promise.resolve() };

function setup(profiles: Profile[], opening?: HomeOpening) {
  const store = new ProfileStore();
  profiles.forEach((profile) => store.add(profile));
  if (profiles[0]) store.setActive(profiles[0]);
  const actions = {
    onPlay: vi.fn<(profile: Profile) => void>(),
    onEndless: vi.fn<(profile: Profile, choice: ArenaChoice) => void>(),
    onDaily: vi.fn<(profile: Profile, choice: ArenaChoice) => void>(),
    onTest: vi.fn<(profile: Profile) => void>(),
    onDailyOpen: vi.fn((profile: Profile) => profile),
  };
  const screen = new HomeScreen(store, { ...actions, backup }, opening);
  return { store, screen, ...actions };
}

describe('HomeScreen', () => {
  let dispose: (() => void) | undefined;

  beforeAll(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => undefined }));
    Element.prototype.scrollIntoView = () => undefined;
  });

  afterEach(() => {
    dispose?.();
    dispose = undefined;
    document.body.replaceChildren();
    removeStorage(PROFILES_KEY);
    removeStorage(ACTIVE_KEY);
  });

  function open(profiles: Profile[] = [], opening?: HomeOpening) {
    const parts = setup(profiles, opening);
    dispose = () => parts.screen.dispose();
    const click = (selector: string) =>
      parts.screen.element.querySelector<HTMLButtonElement>(selector)?.click();
    const panel = () => parts.screen.element.querySelector('.home-panel');
    const panelTitle = () => panel()?.querySelector('.section-title')?.textContent;
    return { ...parts, click, panel, panelTitle };
  }

  function openWithKeys() {
    const parts = open(NAMES.map((name) => createProfile(name, 'a')));
    document.body.append(parts.screen.element);
    const press = (key: string, target: EventTarget = window) =>
      target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    const selectedName = () =>
      parts.screen.element.querySelector('.profile-card.is-selected .profile-name')?.textContent;
    const nameField = () =>
      parts.screen.element.querySelector<HTMLInputElement>('.create-panel input');
    const openCreatePanel = () =>
      parts.screen.element.querySelector<HTMLButtonElement>('.profile-card-new')?.click();
    return { ...parts, press, selectedName, nameField, openCreatePanel };
  }

  it('keeps the language switch in the corner until there is a player', () => {
    const languages = ({ element }: HomeScreen) => element.querySelector('.language-switch');
    expect(languages(open().screen)).not.toBeNull();
    dispose?.();
    expect(languages(open([createProfile('Ola', 'a')]).screen)).toBeNull();
  });

  it('links to the source code in a new tab, with and without a player', () => {
    const link = ({ element }: HomeScreen) =>
      element.querySelector<HTMLAnchorElement>('.home-corner .source-link');
    [[], [createProfile('Ola', 'a')]].forEach((profiles) => {
      const found = link(open(profiles).screen);
      expect(found?.href).toBe(SOURCE_URL);
      expect(found?.target).toBe('_blank');
      expect(found?.getAttribute('aria-label')).toBe('Kod gry na GitHubie');
      dispose?.();
    });
  });

  it('opens the settings from the gear and deletes the selected player there', () => {
    vi.stubGlobal('confirm', () => true);
    const { store, click, panel, panelTitle, screen } = open([
      createProfile('Ola', 'a'),
      createProfile('Kuba', 'b'),
    ]);
    click('.settings-gear');
    expect(panelTitle()).toBe('Ustawienia');
    click('.delete-profile');
    expect(panel()).toBeNull();
    expect(store.all().map(({ name }) => name)).toEqual(['Kuba']);
    expect(screen.element.querySelector('.is-selected .profile-name')?.textContent).toBe('Kuba');
  });

  it('opens every mode by its name next to the hero', () => {
    const { screen, click, panelTitle } = open([createProfile('Ola', 'a')]);
    const tiles = [...screen.element.querySelectorAll('.mode-tile')];
    expect(tiles.map((tile) => tile.textContent)).toEqual(['Arena', 'Wyzwanie dnia', 'Sprawdzian']);
    ['endless', 'daily', 'test'].forEach((mode, index) => {
      click(`.mode-tile[data-mode='${mode}']`);
      expect(panelTitle()).toBe(tiles[index].textContent);
      click('.close-button');
    });
    expect(screen.element.querySelectorAll('.mode-tile')).toHaveLength(tiles.length);
  });

  it('starts each mode with its Play button', () => {
    const ola = createProfile('Ola', 'a');
    const { click, onEndless, onDaily, onTest } = open([ola]);
    const play = (mode: string) => {
      click(`.mode-tile[data-mode='${mode}']`);
      click('.mode-play');
      click('.close-button');
    };
    ['endless', 'daily', 'test'].forEach(play);
    expect(onEndless.mock.lastCall?.[1]).toMatchObject({ difficulty: { id: 'normal' } });
    expect(onDaily.mock.lastCall?.[1].keySet.id).toBe('polana');
    expect(onTest).toHaveBeenCalledWith(ola);
  });

  it('dresses the same hero in the shop and saves the purchase', () => {
    const { store, click, screen } = open([{ ...createProfile('Ola', 'a'), coins: 200 }]);
    click('.shop-button');
    click('[data-item="pet:cube-cat"] .shop-action');
    expect(show.mock.lastCall?.[0].outfit.pet?.id).toBe('cube-cat');
    expect(store.all()[0].coins).toBe(40);
    click('.close-button');
    expect(screen.element.querySelector('.shop-button .fact')?.textContent).toBe('40');
  });

  it('goes back to where the shop was opened from', () => {
    const onClose = vi.fn<(profile: Profile) => void>();
    const { click, panelTitle } = open([createProfile('Ola', 'a')], {
      panel: 'shop',
      tab: 'trophy',
      onClose,
    });
    expect(panelTitle()).toBe('Sklep');
    click('.close-button');
    expect(onClose.mock.lastCall?.[0].name).toBe('Ola');
  });

  it('plays the selected player with the Play button', () => {
    const ola = createProfile('Ola', 'a');
    const { screen, onPlay } = open([ola]);
    screen.element.querySelector<HTMLButtonElement>('.play-button')?.click();
    expect(onPlay).toHaveBeenCalledWith(ola);
  });

  it('puts the hero of the selected player in the world they reached', () => {
    const levelResults = Object.fromEntries(
      regionsFor('pl')[0].levels.map(({ id }) => [id, { stars: 3, score: 1, accuracy: 1, wpm: 9 }]),
    );
    const { screen } = open([{ ...createProfile('Ola', 'b'), levelResults }]);
    expect(show.mock.lastCall?.[0]).toMatchObject({
      theme: 'forest',
      name: 'Ola',
      outfit: { character: 'b' },
    });
    expect(screen.element.dataset.theme).toBe('forest');
  });

  it('welcomes a new device with one button that opens the create panel', () => {
    const { screen } = open();
    expect(screen.element.querySelector('.player-picker')).toBeNull();
    screen.element.querySelector<HTMLButtonElement>('.welcome .button')?.click();
    expect(screen.element.querySelector('.create-panel')).not.toBeNull();
  });

  it('tags the players with the language of their words only when it differs', () => {
    const tags = (screen: HomeScreen) =>
      [...screen.element.querySelectorAll('.words-tag')].map((tag) => tag.textContent);
    const ola = createProfile('Ola', 'a');
    expect(tags(open([ola]).screen)).toEqual([]);
    dispose?.();
    removeStorage(PROFILES_KEY);
    expect(tags(open([ola, createProfile('Kuba', 'b', 'en')]).screen)).toEqual(['PL', 'EN']);
  });

  it('spells the typed name in the world while a profile is created', () => {
    const { nameField, openCreatePanel } = openWithKeys();
    openCreatePanel();
    const field = nameField();
    if (field) field.value = 'Ada ';
    field?.dispatchEvent(new Event('input'));
    expect(show.mock.lastCall?.[0]).toMatchObject({ theme: 'meadow', name: 'Ada' });
  });

  it('creates a profile with the chosen word language', () => {
    const { screen, store } = open();
    screen.element.querySelector<HTMLButtonElement>('.profile-card-new')?.click();
    const panel = screen.element.querySelector('.create-panel');
    const chips = [...(panel?.querySelectorAll<HTMLButtonElement>('.settings-chips .chip') ?? [])];
    expect(chips.map((chip) => chip.textContent)).toEqual(['Polski', 'Angielski']);
    chips[1].click();
    const input = panel?.querySelector('input');
    if (input) input.value = 'Ola';
    panel?.querySelector<HTMLButtonElement>('.create-actions .button-primary')?.click();
    expect(store.all()[0]).toMatchObject({ name: 'Ola', wordLanguage: 'en' });
  });

  it('creates a profile and starts learning or the placement test', () => {
    const { screen, store, panelTitle } = open();
    const panel = () => screen.element.querySelector('.create-panel');
    screen.element.querySelector<HTMLButtonElement>('.profile-card-new')?.click();
    const buttons = [
      ...(panel()?.querySelectorAll<HTMLButtonElement>('.create-actions .button') ?? []),
    ];
    expect(buttons.map((button) => button.textContent)).toEqual([
      'Umiem już pisać',
      'Zacznij naukę',
    ]);
    const input = panel()?.querySelector('input');
    if (input) input.value = 'Ola';
    buttons[0].click();
    const [created] = store.all();
    expect(created.name).toBe('Ola');
    expect(panelTitle()).toBe('Sprawdzian');
  });

  describe('with another tab', () => {
    const otherTabSaves = (change: (other: ProfileStore) => void) => {
      change(new ProfileStore());
      window.dispatchEvent(new StorageEvent('storage', { key: PROFILES_KEY }));
    };
    const names = (screen: HomeScreen) =>
      [
        ...screen.element.querySelectorAll('.profile-card:not(.profile-card-new) .profile-name'),
      ].map((name) => name.textContent);

    it('shows a profile created in the other tab', () => {
      const { screen } = open([createProfile('Ola', 'a')]);
      otherTabSaves((other) => other.add(createProfile('Kuba', 'b')));
      expect(names(screen)).toEqual(['Ola', 'Kuba']);
    });

    it('plays the selected profile with the progress saved in the other tab', () => {
      const ola = createProfile('Ola', 'a');
      const { screen, onPlay } = open([ola]);
      otherTabSaves((other) => other.update({ ...ola, coins: 50 }));
      screen.element.querySelector<HTMLButtonElement>('.play-button')?.click();
      expect(onPlay.mock.lastCall?.[0].coins).toBe(50);
    });

    it('moves on to the first player when the selected one is removed in the other tab', () => {
      const ola = createProfile('Ola', 'a');
      const { screen } = open([ola, createProfile('Kuba', 'b')]);
      otherTabSaves((other) => other.remove(ola.id));
      expect(names(screen)).toEqual(['Kuba']);
      expect(screen.element.querySelector('.is-selected .profile-name')?.textContent).toBe('Kuba');
    });

    it('keeps the name being typed in the create panel', () => {
      const { nameField, openCreatePanel } = openWithKeys();
      openCreatePanel();
      const field = nameField();
      if (field) field.value = 'Ada';
      otherTabSaves((other) => other.add(createProfile('Kuba', 'b')));
      expect(nameField()).toBe(field);
      expect(field?.value).toBe('Ada');
    });
  });

  describe('keys', () => {
    it('picks the next and the previous profile with the arrow keys', () => {
      const { store, press, selectedName } = openWithKeys();
      press('ArrowRight');
      expect(selectedName()).toBe('Kuba');
      expect(store.active()?.name).toBe('Kuba');
      press('ArrowLeft');
      press('ArrowLeft');
      expect(selectedName()).toBe('Zosia');
    });

    it('plays the selected profile with Enter', () => {
      const { onPlay, press } = openWithKeys();
      press('ArrowRight');
      press('Enter');
      expect(onPlay).toHaveBeenCalledOnce();
      expect(onPlay.mock.lastCall?.[0].name).toBe('Kuba');
    });

    it('closes the create panel with Escape, also from the name field', () => {
      const { press, nameField, openCreatePanel } = openWithKeys();
      openCreatePanel();
      const field = nameField();
      expect(field).not.toBeNull();
      press('Escape', field ?? window);
      expect(nameField()).toBeNull();
    });

    it('leaves the arrows and Enter to the name field while it has focus', () => {
      const { onPlay, press, nameField, openCreatePanel } = openWithKeys();
      openCreatePanel();
      const field = nameField() ?? window;
      press('ArrowRight', field);
      press('Enter', field);
      expect(nameField()).not.toBeNull();
      expect(onPlay).not.toHaveBeenCalled();
    });

    it('plays the open mode with Enter and closes it with Escape', () => {
      const { screen, press, onPlay, onEndless } = openWithKeys();
      screen.element.querySelector<HTMLButtonElement>(".mode-tile[data-mode='endless']")?.click();
      press('Enter');
      expect(onEndless).toHaveBeenCalledOnce();
      expect(onPlay).not.toHaveBeenCalled();
      press('Escape');
      expect(screen.element.querySelector('.home-panel')).toBeNull();
    });

    it('stops listening once the screen is gone', () => {
      const { screen, onPlay, press } = openWithKeys();
      screen.dispose();
      press('Enter');
      expect(onPlay).not.toHaveBeenCalled();
    });
  });
});
