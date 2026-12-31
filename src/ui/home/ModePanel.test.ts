import { describe, expect, it, vi } from 'vitest';
import type { DifficultyId } from '../../arena/difficulty';
import type { ArenaChoice } from '../../arena/endlessPlan';
import { SILVER, type Medal } from '../../arena/medals';
import { arenaKey, withEndlessRun } from '../../arena/record';
import { LEVELS, type ThemeId } from '../../course/catalog';
import { createProfile, type Profile } from '../../profiles/Profile';
import { ModePanel } from './ModePanel';
import type { GameMode } from './modes';

const TODAY = '2026-10-16';
const STAR = { stars: 2, score: 10, accuracy: 0.95, wpm: 10 };

function profileUpTo(levelId: string): Profile {
  const profile = createProfile('Ola', 'a');
  const last = LEVELS.findIndex((level) => level.id === levelId);
  for (const level of LEVELS.slice(0, last + 1)) profile.levelResults[level.id] = STAR;
  return profile;
}

function withBest(profile: Profile, keySet: string, id: DifficultyId, medal: Medal): Profile {
  const run = {
    key: arenaKey(keySet, id),
    wavesCleared: 7,
    score: 900,
    accuracy: 0.95,
    medal,
    date: '2026-10-15',
  };
  return { ...profile, arena: withEndlessRun(profile.arena, run) };
}

function setup(mode: GameMode, profile: Profile, choice?: ArenaChoice) {
  const actions = {
    onClose: vi.fn(),
    onWorld: vi.fn<(theme: ThemeId) => void>(),
    onEndless: vi.fn<(choice: ArenaChoice) => void>(),
    onDaily: vi.fn<(choice: ArenaChoice) => void>(),
    onTest: vi.fn(),
  };
  const panel = new ModePanel({ mode, profile, family: [profile], today: TODAY, choice }, actions);
  const buttons = (selector: string) => [
    ...panel.element.querySelectorAll<HTMLButtonElement>(selector),
  ];
  const worlds = () => buttons('.world-chips .chip');
  const levels = () => buttons('.difficulty-option');
  const active = (options: HTMLButtonElement[]) =>
    options.find((option) => option.classList.contains('is-active'))?.firstChild?.textContent;
  const text = (selector: string) => panel.element.querySelector(selector)?.textContent;
  return { panel, worlds, levels, active, text, ...actions };
}

describe('ModePanel', () => {
  describe('the arena', () => {
    it('offers a fresh profile two open levels and says what opens the others', () => {
      const { worlds, levels } = setup('endless', createProfile('Ola', 'a'));
      expect(worlds()).toHaveLength(0);
      expect(
        levels().map((level) => [
          level.querySelector('strong')?.textContent,
          level.querySelector('small')?.textContent,
          level.disabled,
        ]),
      ).toEqual([
        ['Spokojnie', 'Jeszcze bez rekordu', false],
        ['Normalnie', 'Jeszcze bez rekordu', false],
        ['Szybko', 'Srebro: Normalnie', true],
        ['Szaleństwo', 'Srebro: Szybko', true],
      ]);
    });

    it('starts on the last open world and Normalnie, and plays the choice', () => {
      const { panel, worlds, levels, active, onEndless, onWorld } = setup(
        'endless',
        profileUpTo('wyspa-25'),
      );
      expect(worlds()).toHaveLength(5);
      expect(active(worlds())).toBe('Wyspa Ogonków');
      expect(active(levels())).toBe('Normalnie');
      worlds()[1].click();
      levels()[0].click();
      expect(onWorld).toHaveBeenLastCalledWith('forest');
      panel.play();
      expect(onEndless.mock.lastCall?.[0]).toMatchObject({
        keySet: { id: 'las' },
        difficulty: { id: 'calm' },
      });
    });

    it('shows the record and the medal on the level they belong to', () => {
      const profile = withBest(profileUpTo('las-16'), 'las', 'normal', SILVER);
      const { levels } = setup('endless', profile);
      expect(levels()[1].querySelector('small')?.textContent).toBe('Rekord: fala 7');
      expect(levels()[1].querySelector('.medal.is-silver')).not.toBeNull();
      expect(levels()[2].disabled).toBe(false);
    });

    it('keeps the choice of the last run', () => {
      const profile = profileUpTo('gory-17');
      const first = setup('endless', profile);
      first.worlds()[0].click();
      first.levels()[0].click();
      first.panel.play();
      const back = setup('endless', profile, first.onEndless.mock.lastCall?.[0]);
      expect([back.active(back.worlds()), back.active(back.levels())]).toEqual([
        'Polana',
        'Spokojnie',
      ]);
    });

    it('steps through the worlds and the open levels without leaving the ends', () => {
      const { panel, worlds, levels, active } = setup('endless', profileUpTo('gory-17'));
      panel.stepWorld(1);
      expect(active(worlds())).toBe('Góry');
      panel.stepWorld(-1);
      expect(active(worlds())).toBe('Las');
      panel.stepDifficulty(1);
      expect(active(levels())).toBe('Normalnie');
      panel.stepDifficulty(-1);
      expect(active(levels())).toBe('Spokojnie');
    });
  });

  describe('the daily challenge', () => {
    it('plays the picked world', () => {
      const { panel, worlds, levels, onDaily } = setup('daily', profileUpTo('gory-17'));
      expect(levels()).toHaveLength(0);
      worlds()[1].click();
      panel.play();
      expect(onDaily.mock.lastCall?.[0].keySet.id).toBe('las');
    });

    it('keeps the world of the first try and closes for today after the third', () => {
      const profile = profileUpTo('gory-17');
      const daily = {
        date: TODAY,
        keySet: 'las',
        tries: 1,
        stamps: [TODAY],
        chests: [],
        weekStreak: 0,
        bestWeekStreak: 0,
        totalStamps: 1,
      };
      const after = (tries: number) => ({
        ...profile,
        arena: { ...profile.arena, daily: { ...daily, tries } },
      });
      const second = setup('daily', after(1));
      expect(second.worlds()).toHaveLength(0);
      second.panel.stepWorld(1);
      second.panel.play();
      expect(second.onDaily.mock.lastCall?.[0].keySet.id).toBe('las');
      const closed = setup('daily', after(3));
      expect(closed.text('.daily-tomorrow')).toBe('Nowe wyzwanie jutro');
      closed.panel.play();
      expect(closed.onDaily).not.toHaveBeenCalled();
    });
  });

  describe('the test', () => {
    it('shows the stages of the word language and starts', () => {
      const { panel, text, onTest } = setup('test', { ...createProfile('Ola', 'a', 'en') });
      expect(panel.element.querySelectorAll('.stage-chip')).toHaveLength(4);
      expect(text('.mode-start')).toBeUndefined();
      panel.play();
      expect(onTest).toHaveBeenCalledOnce();
    });

    it('names where a placed child starts', () => {
      const profile = profileUpTo('polana-17');
      profile.arena.placement = { regionId: 'las', date: '2026-10-15' };
      expect(setup('test', profile).text('.mode-start')).toBe('Zaczynasz tutaj: Góry');
    });
  });
});
