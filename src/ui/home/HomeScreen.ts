import type { ArenaChoice } from '../../arena/endlessPlan';
import { todayOf } from '../../arena/week';
import type { ThemeId } from '../../course/catalog';
import { i18n } from '../../i18n/i18n';
import { UI_LANGUAGE_LABELS, UI_LANGUAGES, type UiLanguage } from '../../i18n/languages';
import { AVATARS, totalStars, type Profile } from '../../profiles/Profile';
import type { ProfileStore } from '../../profiles/ProfileStore';
import type { ProgressBackupActions } from '../backupControls';
import { releasePortraits } from '../CharacterPortraits';
import { el, toggleChip } from '../dom';
import { icon } from '../icons';
import { outfitOf } from '../outfitOf';
import { onShortcutKeys } from '../overlay';
import { levelBadge } from '../progression';
import { settingsPanel } from '../settingsPanel';
import { shopButton } from '../shopParts';
import { ShopPanel, type ShopTab } from '../ShopPanel';
import { primaryButton, primaryHint } from '../shortcutHint';
import { createPanel } from './createPanel';
import { HomeStage } from './HomeStage';
import { regionOfPlayer } from './homeWorld';
import { ModePanel } from './ModePanel';
import { modeTiles, type GameMode } from './modes';
import { playerPicker } from './playerPicker';
import { sourceLink } from './sourceLink';
import { wordmark } from './wordmark';
import './homeScreen.css';

const FIRST_THEME: ThemeId = 'meadow';
const WELCOME_BLOCKS = 'Liter kowo';
const PANEL_CLASS = 'has-panel';
const WELCOME_CLASS = 'is-welcome';
const PREVIOUS = -1;
const NEXT = 1;

type PanelId = GameMode | 'shop' | 'settings' | 'create';

export interface HomeOpening {
  readonly panel: GameMode | 'shop';
  readonly choice?: ArenaChoice;
  readonly tab?: ShopTab;
  readonly onClose?: (profile: Profile) => void;
}

interface HomeActions {
  readonly backup: ProgressBackupActions;
  readonly onPlay: (profile: Profile) => void;
  readonly onEndless: (profile: Profile, choice: ArenaChoice) => void;
  readonly onDaily: (profile: Profile, choice: ArenaChoice) => void;
  readonly onTest: (profile: Profile) => void;
  readonly onDailyOpen: (profile: Profile) => Profile;
}

export class HomeScreen {
  readonly element = el('div', { class: 'screen home-screen' });
  private readonly stage = new HomeStage();
  private readonly view = el('main', { class: 'home-view' });
  private selected: Profile | undefined;
  private panel: PanelId | undefined;
  private mode: ModePanel | undefined;
  private shop: ShopPanel | undefined;
  private readonly stopKeys: () => void;
  private readonly stopSync: () => void;

  constructor(
    private readonly store: ProfileStore,
    private readonly actions: HomeActions,
    private opening?: HomeOpening,
  ) {
    this.selected = store.active() ?? store.all()[0];
    this.panel = this.selected && opening?.panel;
    this.element.append(this.stage.element, this.view);
    this.stopKeys = onShortcutKeys(this.element, {
      ArrowLeft: () => this.step(PREVIOUS),
      ArrowRight: () => this.step(NEXT),
      ArrowUp: () => this.mode?.stepDifficulty(NEXT),
      ArrowDown: () => this.mode?.stepDifficulty(PREVIOUS),
      Enter: () => this.proceed(),
      Escape: () => this.close(),
    });
    this.stopSync = store.onExternalChange(() => this.refresh());
    this.render();
  }

  dispose(): void {
    this.stopKeys();
    this.stopSync();
    this.shop?.dispose();
    this.stage.dispose();
    releasePortraits();
  }

  private render(): void {
    this.shop?.dispose();
    this.shop = undefined;
    this.mode = undefined;
    this.element.classList.toggle(PANEL_CLASS, this.panel !== undefined);
    this.element.classList.toggle(WELCOME_CLASS, !this.panel && !this.selected);
    this.view.dataset.panel = this.panel;
    this.view.replaceChildren(this.topBar(), this.stage.slot, ...this.controls());
  }

  private refresh(): void {
    const profiles = this.store.all();
    const kept = profiles.find(({ id }) => id === this.selected?.id);
    const isPlayerGone = kept === undefined && this.selected !== undefined;
    this.selected = kept ?? profiles[0];
    if (this.panel === 'create') return;
    if (isPlayerGone) this.panel = undefined;
    if (!this.panel) this.render();
  }

  private open(panel: PanelId): void {
    this.panel = panel;
    this.render();
  }

  private close(): void {
    if (!this.panel) return;
    const { selected, opening } = this;
    this.opening = undefined;
    if (selected && opening?.onClose) return opening.onClose(selected);
    this.panel = undefined;
    this.render();
  }

  private controls(): HTMLElement[] {
    const profile = this.selected;
    if (this.panel === 'create') return [this.createPanel()];
    if (this.panel === 'settings') return [this.settingsPanel()];
    if (!profile) return this.welcome();
    if (this.panel === 'shop') return [this.shopPanel(profile)];
    if (this.panel) return [this.modePanel(this.panel, profile)];
    return this.playerControls(profile);
  }

  private topBar(): HTMLElement {
    const isFocused = this.panel !== undefined && this.selected !== undefined;
    return el('header', { class: 'home-bar' }, wordmark(), isFocused ? null : this.corner());
  }

  private corner(): HTMLElement {
    const profile = this.selected;
    const label = i18n.t.features.settings.open;
    return el(
      'div',
      { class: 'home-corner' },
      profile ? shopButton(profile, () => this.open('shop')) : languageSwitch(() => this.render()),
      el(
        'button',
        {
          class: 'corner-button settings-gear',
          type: 'button',
          title: label,
          'aria-label': label,
          onClick: () => this.open('settings'),
        },
        icon('gear', 'corner-icon'),
      ),
      sourceLink(),
    );
  }

  private welcome(): HTMLElement[] {
    const t = i18n.t;
    this.setLook(FIRST_THEME, AVATARS[0], WELCOME_BLOCKS);
    return [
      el(
        'section',
        { class: 'welcome' },
        el('p', { class: 'tagline', text: t.tagline }),
        primaryButton(t.letsGo, () => this.open('create'), 'profile-card-new'),
      ),
    ];
  }

  private playerControls(profile: Profile): HTMLElement[] {
    const t = i18n.t;
    const stars = totalStars(profile);
    this.showPlayer(profile);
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
      ),
      playerPicker({
        profiles: this.store.all(),
        selected: profile,
        onSelect: (picked) => this.select(picked),
        onCreate: () => this.open('create'),
      }),
      modeTiles(profile, todayOf(), (mode) => this.open(mode)),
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

  private modePanel(mode: GameMode, shown: Profile): HTMLElement {
    const profile = mode === 'daily' ? this.actions.onDailyOpen(shown) : shown;
    this.selected = profile;
    this.mode = new ModePanel(
      {
        mode,
        profile,
        family: this.store.all(),
        today: todayOf(),
        choice: this.opening?.choice,
      },
      {
        onClose: () => this.close(),
        onWorld: (theme) => this.showPlayer(profile, theme),
        onEndless: (choice) => this.actions.onEndless(profile, choice),
        onDaily: (choice) => this.actions.onDaily(profile, choice),
        onTest: () => this.actions.onTest(profile),
      },
    );
    return this.mode.element;
  }

  private shopPanel(profile: Profile): HTMLElement {
    this.showPlayer(profile);
    this.shop = new ShopPanel(
      profile,
      {
        onClose: () => this.close(),
        onChange: (changed) => {
          this.selected = changed;
          this.store.update(changed);
          this.showPlayer(changed);
        },
      },
      this.opening?.tab,
    );
    return this.shop.element;
  }

  private settingsPanel(): HTMLElement {
    const profile = this.selected;
    if (profile) this.showPlayer(profile);
    return settingsPanel({
      onClose: () => this.close(),
      onLanguage: () => this.render(),
      backup: this.actions.backup,
      profile: profile && { profile, onDelete: () => this.remove(profile) },
    });
  }

  private createPanel(): HTMLElement {
    return createPanel({
      onPreview: (avatar, name) => this.setLook(FIRST_THEME, avatar, name),
      onCreate: (profile) => this.create(profile),
      onPlacement: (profile) => {
        this.create(profile);
        this.open('test');
      },
      onCancel: () => this.close(),
    });
  }

  private showPlayer(
    { avatar, equipped, name }: Profile,
    theme = this.selected && regionOfPlayer(this.selected).theme,
  ): void {
    this.setLook(theme ?? FIRST_THEME, avatar, name, equipped);
  }

  private setLook(
    theme: ThemeId,
    avatar: string,
    name: string,
    equipped?: Profile['equipped'],
  ): void {
    this.element.dataset.theme = theme;
    void this.stage.show({ theme, outfit: outfitOf(avatar, equipped), name });
  }

  private step(direction: number): void {
    if (this.mode) return this.mode.stepWorld(direction);
    const profiles = this.store.all();
    if (this.panel || profiles.length === 0) return;
    const current = profiles.findIndex((profile) => profile.id === this.selected?.id);
    this.select(profiles[(current + direction + profiles.length) % profiles.length]);
  }

  private proceed(): void {
    if (this.mode) return this.mode.play();
    if (this.panel) return;
    if (this.selected) this.actions.onPlay(this.selected);
    else this.open('create');
  }

  private create(profile: Profile): void {
    this.store.add(profile);
    this.select(profile);
  }

  private remove(profile: Profile): void {
    this.store.remove(profile.id);
    this.selected = this.store.active() ?? this.store.all()[0];
    this.close();
  }

  private select(profile: Profile): void {
    this.selected = profile;
    this.panel = undefined;
    this.store.setActive(profile);
    this.render();
  }
}

function languageSwitch(onSwitch: () => void): HTMLElement {
  const option = (language: UiLanguage) =>
    toggleChip(UI_LANGUAGE_LABELS[language], i18n.current === language, () => {
      i18n.set(language);
      onSwitch();
    });
  return el('div', { class: 'language-switch segmented' }, ...UI_LANGUAGES.map(option));
}
