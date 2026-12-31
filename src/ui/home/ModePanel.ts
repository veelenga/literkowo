import {
  DIFFICULTIES,
  isDifficultyOpen,
  presetOf,
  unlockingDifficulty,
  type ArenaDifficulty,
} from '../../arena/difficulty';
import type { ArenaChoice } from '../../arena/endlessPlan';
import { defaultKeySet, openKeySets, type KeySet } from '../../arena/keySets';
import { NO_MEDAL } from '../../arena/medals';
import { placementStages, STAGE_SECONDS } from '../../arena/placement';
import { startRegion } from '../../arena/placementProgress';
import { arenaKey, endlessBest } from '../../arena/record';
import type { ThemeId } from '../../course/catalog';
import { format } from '../../i18n/format';
import { i18n } from '../../i18n/i18n';
import type { Profile } from '../../profiles/Profile';
import { difficultyName, medalBadge } from '../arena/arenaParts';
import { dailyDetails, dailyKeySet, isDailyPinned, isDailyOver } from '../arena/dailyDetails';
import { el, toggleChip, type Child } from '../dom';
import { icon } from '../icons';
import { stepWithin } from '../overlay';
import { stageChips } from '../placement/placementParts';
import { primaryButton } from '../shortcutHint';
import { homePanel, panelField } from './homePanel';
import { regionOfPlayer } from './homeWorld';
import { modeName, type GameMode } from './modes';

const DEFAULT_DIFFICULTY_ID = 'normal';

interface ModePanelOptions {
  readonly mode: GameMode;
  readonly profile: Profile;
  readonly family: readonly Profile[];
  readonly today: string;
  readonly choice?: ArenaChoice;
}

interface ModePanelActions {
  readonly onClose: () => void;
  readonly onWorld: (theme: ThemeId) => void;
  readonly onEndless: (choice: ArenaChoice) => void;
  readonly onDaily: (choice: ArenaChoice) => void;
  readonly onTest: () => void;
}

export class ModePanel {
  readonly element: HTMLElement;
  private readonly body = el('div', { class: 'mode-body' });
  private choice: ArenaChoice;

  constructor(
    private readonly options: ModePanelOptions,
    private readonly actions: ModePanelActions,
  ) {
    const { mode, profile, choice } = options;
    this.choice = startingChoice(profile, choice);
    this.element = homePanel(
      { title: modeName(mode), className: 'mode-panel', onClose: actions.onClose },
      this.body,
    );
    this.element.dataset.mode = mode;
    this.refresh();
  }

  stepWorld(direction: number): void {
    if (!this.picksWorld()) return;
    const keySets = openKeySets(this.options.profile);
    const index = keySets.findIndex(({ id }) => id === this.choice.keySet.id);
    this.choose({ keySet: keySets[stepWithin(index, direction, keySets.length)] });
  }

  stepDifficulty(direction: number): void {
    if (this.options.mode !== 'endless') return;
    const open = DIFFICULTIES.filter((level) => isDifficultyOpen(level, this.options.profile));
    const index = open.findIndex(({ id }) => id === this.choice.difficulty.id);
    this.choose({ difficulty: open[stepWithin(index, direction, open.length)] });
  }

  play(): void {
    this.body.querySelector<HTMLButtonElement>('.mode-play')?.click();
  }

  private choose(choice: Partial<ArenaChoice>): void {
    this.choice = { ...this.choice, ...choice };
    this.refresh();
  }

  private refresh(): void {
    this.actions.onWorld(this.theme());
    this.body.replaceChildren(...this.content().filter((child) => child !== null));
  }

  private theme(): ThemeId {
    const { mode, profile } = this.options;
    return mode === 'test' ? regionOfPlayer(profile).theme : this.keySet().region.theme;
  }

  private keySet(): KeySet {
    const { mode, profile, today } = this.options;
    const { keySet } = this.choice;
    return mode === 'daily' ? dailyKeySet(profile, today, keySet) : keySet;
  }

  private picksWorld(): boolean {
    const { mode, profile, today } = this.options;
    if (mode === 'daily') return !isDailyPinned(profile, today);
    return mode === 'endless';
  }

  private content(): Array<HTMLElement | null> {
    switch (this.options.mode) {
      case 'endless':
        return this.endless();
      case 'daily':
        return this.daily();
      case 'test':
        return this.test();
    }
  }

  private endless(): Array<HTMLElement | null> {
    const copy = i18n.t.features.arena;
    return [
      rule(copy.rule),
      this.worldField(),
      panelField(
        copy.difficulty,
        el(
          'div',
          { class: 'difficulty-options' },
          ...DIFFICULTIES.map((difficulty) => this.difficultyOption(difficulty)),
        ),
      ),
      playButton(() => this.actions.onEndless(this.choice)),
    ];
  }

  private daily(): Array<HTMLElement | null> {
    const { profile, family, today } = this.options;
    const keySet = this.keySet();
    return [
      ...dailyDetails({ profile, family, today, keySet }),
      this.worldField(),
      isDailyOver(profile, today)
        ? el('p', { class: 'daily-tomorrow', text: i18n.t.features.daily.tomorrow })
        : playButton(() => this.actions.onDaily({ ...this.choice, keySet })),
    ];
  }

  private test(): Array<HTMLElement | null> {
    const copy = i18n.t.features.placement;
    const { profile } = this.options;
    const start = startRegion(profile);
    const regions = placementStages(profile.wordLanguage).map(({ keySet }) => keySet.region);
    return [
      rule(copy.purpose),
      stageChips(regions),
      start
        ? el('p', {
            class: 'mode-start',
            text: format(copy.startsHere, { region: start.name[i18n.current] }),
          })
        : null,
      rule(format(copy.rule, { seconds: STAGE_SECONDS })),
      el('p', { class: 'mode-hint', text: i18n.t.placeFingers }),
      playButton(this.actions.onTest),
    ];
  }

  private worldField(): HTMLElement | null {
    const keySets = openKeySets(this.options.profile);
    if (!this.picksWorld() || keySets.length === 1) return null;
    const label = i18n.t.features.arena.world;
    return panelField(
      label,
      el(
        'div',
        { class: 'segmented world-chips', 'aria-label': label },
        ...keySets.map((keySet) =>
          toggleChip(keySet.region.name[i18n.current], keySet.id === this.choice.keySet.id, () =>
            this.choose({ keySet }),
          ),
        ),
      ),
    );
  }

  private difficultyOption(difficulty: ArenaDifficulty): HTMLElement {
    const name = difficultyName(difficulty);
    const opener = unlockingDifficulty(difficulty);
    if (opener && !isDifficultyOpen(difficulty, this.options.profile)) {
      const note = format(i18n.t.features.arena.locked, { level: difficultyName(opener) });
      return option({ name, note, isLocked: true }, icon('lock', 'option-lock'));
    }
    const { arena } = this.options.profile;
    const best = endlessBest(arena, arenaKey(this.choice.keySet.id, difficulty.id));
    const copy = i18n.t.features.arena;
    return option(
      {
        name,
        note: best?.wave ? format(copy.best, { wave: best.wave }) : copy.noBest,
        isActive: difficulty.id === this.choice.difficulty.id,
        onPick: () => this.choose({ difficulty }),
      },
      best && best.medal > NO_MEDAL ? medalBadge(best.medal, 'medal medal-small') : null,
    );
  }
}

interface OptionView {
  readonly name: string;
  readonly note: string;
  readonly isActive?: boolean;
  readonly isLocked?: boolean;
  readonly onPick?: () => void;
}

function option({ name, note, isActive, isLocked, onPick }: OptionView, mark: Child): HTMLElement {
  return el(
    'button',
    {
      class: isActive ? 'difficulty-option is-active' : 'difficulty-option',
      type: 'button',
      disabled: isLocked,
      'aria-pressed': String(Boolean(isActive)),
      onClick: onPick,
    },
    el('strong', { text: name }),
    el('small', { text: note }),
    mark,
  );
}

function rule(text: string): HTMLElement {
  return el('p', { class: 'mode-rule', text });
}

function playButton(onPlay: () => void): HTMLElement {
  return primaryButton(i18n.t.play, onPlay, 'mode-play');
}

function startingChoice(profile: Profile, previous?: ArenaChoice): ArenaChoice {
  const keySet = openKeySets(profile).find(({ id }) => id === previous?.keySet.id);
  const wanted = previous?.difficulty ?? presetOf(DEFAULT_DIFFICULTY_ID);
  return {
    keySet: keySet ?? defaultKeySet(profile),
    difficulty: isDifficultyOpen(wanted, profile) ? wanted : DIFFICULTIES[0],
  };
}
