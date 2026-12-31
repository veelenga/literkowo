// @vitest-environment jsdom
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeClaims } from '../../testing/claims';
import { requireLevel } from '../../testing/levels';
import { fakeMechanicContext } from '../../testing/mechanicContext';
import { REDUCED_MOTION_KEY } from '../../ui/motionPreference';
import { Boss } from '../Boss';
import { bossDesign } from '../bosses';
import { Enemy, themedLook } from '../Enemy';
import type { Phase } from '../RunPlan';
import { themeFor } from '../themes';
import { CRACK_SECONDS, FALL_SECONDS } from './bossVictory/BossFall';
import { BOSS_BEATEN_CLASS, BossVictory, MINI_PARTY_SECONDS, PARTY_SECONDS } from './BossVictory';
import type { MechanicContext } from './Mechanic';

const STEP = 0.05;
const HITS = 2;
const BOSS_PHASE: Phase = { kind: 'boss', count: HITS, speed: 0.4, spawnInterval: 0 };
const VICTORY_TEXT = 'Strażnik Lasu pokonany!';

function label(): HTMLElement {
  return document.createElement('div');
}

function setup(phase: Phase = BOSS_PHASE) {
  const theme = themeFor('forest');
  const boss = new Boss(label(), 1, bossDesign(theme.id), () => 'kotek', HITS);
  const minion = new Enemy('kot', label(), 1, themedLook(theme));
  const enemies: Enemy[] = [minion];
  const claims = fakeClaims();
  const scene = new THREE.Scene();
  const calls = {
    announce: vi.fn<MechanicContext['announce']>(),
    holdResult: vi.fn<MechanicContext['holdResult']>(),
    zoomToHero: vi.fn<MechanicContext['zoomToHero']>(),
    cheer: vi.fn<() => void>(),
  };
  const context = fakeMechanicContext({
    ...claims.context,
    ...calls,
    player: { object: new THREE.Group(), jump: vi.fn(), hurt: vi.fn(), cheer: calls.cheer },
    level: requireLevel('las-16'),
    theme,
    scene,
    phase,
    enemies,
    removeEnemy: (enemy) => enemies.splice(enemies.indexOf(enemy), 1),
  });
  const victory = new BossVictory(context);
  const hit = () => {
    victory.onWordComplete(boss);
    boss.takeHit();
  };
  const run = (seconds: number) => {
    for (let step = 0; step < Math.round(seconds / STEP); step += 1) victory.update(STEP);
  };
  const beat = () => {
    for (let index = 0; index < HITS; index += 1) hit();
  };
  const shown = () => scene.children[0].children.length;
  const isKeyboardHidden = () => claims.hasPageClass(BOSS_BEATEN_CLASS);
  return { ...calls, victory, enemies, scene, hit, beat, run, shown, isKeyboardHidden };
}

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  window.matchMedia = vi.fn().mockReturnValue({ matches: false });
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('BossVictory', () => {
  it('breaks the boss into blocks on the last hit only and clears them later', () => {
    const { hit, run, shown } = setup();
    hit();
    expect(shown()).toBe(0);
    hit();
    expect(shown()).toBe(1);
    run(FALL_SECONDS + STEP);
    expect(shown()).toBe(0);
  });

  it('celebrates a region boss that ends the run', () => {
    const { victory, beat, run, enemies, isKeyboardHidden, ...calls } = setup();
    beat();
    victory.onRunEnd(true);
    expect(calls.holdResult).toHaveBeenCalledWith(PARTY_SECONDS);
    expect(calls.cheer).toHaveBeenCalledOnce();
    expect(calls.announce).not.toHaveBeenCalled();
    run(CRACK_SECONDS + STEP);
    expect(calls.announce).toHaveBeenCalledWith(VICTORY_TEXT, 'victory', expect.any(String));
    expect(calls.zoomToHero).toHaveBeenCalledOnce();
    expect(isKeyboardHidden()).toBe(true);
    expect(enemies).toEqual([]);
  });

  it('keeps the party of a mini boss short', () => {
    const { victory, beat, run, ...calls } = setup({ ...BOSS_PHASE, miniBoss: true });
    beat();
    victory.onRunEnd(true);
    run(CRACK_SECONDS + STEP);
    expect(calls.holdResult).toHaveBeenCalledWith(MINI_PARTY_SECONDS);
    expect(calls.cheer).toHaveBeenCalledOnce();
    expect(calls.announce).not.toHaveBeenCalled();
    expect(calls.zoomToHero).not.toHaveBeenCalled();
  });

  it('does not celebrate a run that ends without a fallen boss', () => {
    const { victory, hit, cheer, holdResult } = setup();
    hit();
    victory.onRunEnd(true);
    hit();
    victory.onRunEnd(false);
    victory.onPhaseChange();
    victory.onRunEnd(true);
    expect(cheer).not.toHaveBeenCalled();
    expect(holdResult).not.toHaveBeenCalled();
  });

  it('keeps the camera still for reduced motion', () => {
    localStorage.setItem(REDUCED_MOTION_KEY, 'always');
    const { victory, beat, run, announce, zoomToHero } = setup();
    beat();
    victory.onRunEnd(true);
    run(CRACK_SECONDS + STEP);
    expect(announce).toHaveBeenCalledOnce();
    expect(zoomToHero).not.toHaveBeenCalled();
  });

  it('leaves nothing behind', () => {
    const { victory, beat, run, scene, isKeyboardHidden } = setup();
    beat();
    victory.onRunEnd(true);
    run(CRACK_SECONDS + STEP);
    victory.dispose();
    expect(scene.children).toEqual([]);
    expect(isKeyboardHidden()).toBe(false);
  });
});
