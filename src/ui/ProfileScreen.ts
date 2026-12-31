import type { ThemeId } from '../course/catalog';
import { i18n } from '../i18n/i18n';
import { UI_LANGUAGE_LABELS, UI_LANGUAGES, type UiLanguage } from '../i18n/languages';
import { AVATARS, totalStars, type Profile } from '../profiles/Profile';
import type { ProfileStore } from '../profiles/ProfileStore';
import { dailyMedalDot } from './arena/arenaParts';
import { releasePortraits } from './CharacterPortraits';
import { el, toggleChip } from './dom';
import { createPanel } from './home/createPanel';
import { HomeStage } from './home/HomeStage';
import { regionOfPlayer } from './home/homeWorld';
import { playerPicker } from './home/playerPicker';
import { wordmark } from './home/wordmark';
import { icon } from './icons';
import { outfitOf } from './LivePreview';
import { onShortcutKeys } from './overlay';
import { coinPill, levelBadge } from './progression';
import { settingsGearButton } from './settingsParts';
import { primaryButton, primaryHint } from './shortcutHint';
import './profileScreen.css';

const FIRST_THEME: ThemeId = 'meadow';
const WELCOME_BLOCKS = 'Liter kowo';
const CREATING_CLASS = 'is-creating';
const WELCOME_CLASS = 'is-welcome';
const PREVIOUS = -1;
const NEXT = 1;

interface Actions {
  onPlay: (profile: Profile) => void;
  onSettings: () => void;
  onPlacement: (profile: Profile) => void;
}

export class ProfileScreen {
  readonly element = el('div', { class: 'screen profile-screen' });
  private readonly stage = new HomeStage();
  private readonly view = el('main', { class: 'home-view' });
  private selected: Profile | undefined;
  private creating = false;
  private readonly stopKeys: () => void;
  private readonly stopSync: () => void;

  constructor(
    private readonly store: ProfileStore,
    private readonly actions: Actions,
  ) {
    this.selected = store.active() ?? store.all()[0];
    this.element.append(this.stage.element, this.view);
    this.stopKeys = onShortcutKeys(this.element, {
      ArrowLeft: () => this.step(PREVIOUS),
      ArrowRight: () => this.step(NEXT),
      Enter: () => this.proceed(),
      Escape: () => this.setCreating(false),
    });
    this.stopSync = store.onExternalChange(() => this.refresh());
    this.render();
  }

  dispose(): void {
    this.stopKeys();
    this.stopSync();
    this.stage.dispose();
    releasePortraits();
  }

  private render(): void {
    this.element.classList.toggle(CREATING_CLASS, this.creating);
    this.element.classList.toggle(WELCOME_CLASS, !this.creating && !this.selected);
    this.view.replaceChildren(this.topBar(), this.stage.slot, ...this.controls());
  }

  private refresh(): void {
    const profiles = this.store.all();
    this.selected = profiles.find(({ id }) => id === this.selected?.id) ?? profiles[0];
    if (!this.creating) this.render();
  }

  private controls(): HTMLElement[] {
    if (this.creating) return [this.createPanel()];
    return this.selected ? this.playerControls(this.selected) : this.welcome();
  }

  private topBar(): HTMLElement {
    return el(
      'header',
      { class: 'home-bar' },
      wordmark(),
      el(
        'div',
        { class: 'profile-corner' },
        this.languageSwitch(),
        settingsGearButton(this.actions.onSettings),
      ),
    );
  }

  private languageSwitch(): HTMLElement {
    const option = (language: UiLanguage) =>
      toggleChip(UI_LANGUAGE_LABELS[language], i18n.current === language, () => {
        i18n.set(language);
        this.render();
      });
    return el('div', { class: 'language-switch segmented' }, ...UI_LANGUAGES.map(option));
  }

  private welcome(): HTMLElement[] {
    const t = i18n.t;
    this.setLook(FIRST_THEME, AVATARS[0], WELCOME_BLOCKS);
    return [
      el(
        'section',
        { class: 'welcome' },
        el('p', { class: 'tagline', text: t.tagline }),
        primaryButton(t.letsGo, () => this.setCreating(true), 'profile-card-new'),
      ),
    ];
  }

  private playerControls(profile: Profile): HTMLElement[] {
    const t = i18n.t;
    const region = regionOfPlayer(profile);
    const stars = totalStars(profile);
    this.element.dataset.theme = region.theme;
    void this.stage.show({
      theme: region.theme,
      outfit: outfitOf(profile.avatar, profile.equipped),
      name: profile.name,
    });
    return [
      el(
        'section',
        { class: 'player-facts' },
        levelBadge(profile.xp),
        el(
          'span',
          { class: 'fact', title: t.stars, 'aria-label': `${t.stars}: ${stars}` },
          icon('star', 'fact-star'),
          el('strong', { text: String(stars) }),
        ),
        coinPill(String(profile.coins), 'fact'),
        dailyMedalDot(profile),
        el(
          'p',
          { class: 'player-place' },
          el('strong', { text: region.name[i18n.current] }),
          el('span', { text: t.wordsIn[profile.wordLanguage] }),
        ),
      ),
      playerPicker({
        profiles: this.store.all(),
        selected: profile,
        onSelect: (picked) => this.select(picked),
        onCreate: () => this.setCreating(true),
      }),
      el(
        'button',
        {
          class: 'button button-primary button-large play-button',
          type: 'button',
          onClick: () => this.actions.onPlay(profile),
        },
        icon('play', 'play-icon'),
        t.play,
        primaryHint(),
      ),
    ];
  }

  private createPanel(): HTMLElement {
    return createPanel({
      onPreview: (avatar, name) => this.setLook(FIRST_THEME, avatar, name),
      onCreate: (profile) => this.create(profile),
      onPlacement: (profile) => {
        this.create(profile);
        this.actions.onPlacement(profile);
      },
      onCancel: () => this.setCreating(false),
    });
  }

  private setLook(theme: ThemeId, avatar: string, name: string): void {
    this.element.dataset.theme = theme;
    void this.stage.show({ theme, outfit: outfitOf(avatar), name });
  }

  private step(direction: number): void {
    const profiles = this.store.all();
    if (this.creating || profiles.length === 0) return;
    const current = profiles.findIndex((profile) => profile.id === this.selected?.id);
    this.select(profiles[(current + direction + profiles.length) % profiles.length]);
  }

  private proceed(): void {
    if (this.creating) return;
    if (this.selected) this.actions.onPlay(this.selected);
    else this.setCreating(true);
  }

  private setCreating(creating: boolean): void {
    if (this.creating === creating) return;
    this.creating = creating;
    this.render();
  }

  private create(profile: Profile): void {
    this.store.add(profile);
    this.select(profile);
  }

  private select(profile: Profile): void {
    this.selected = profile;
    this.creating = false;
    this.store.setActive(profile);
    this.render();
  }
}
