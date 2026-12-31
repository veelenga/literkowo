import * as THREE from 'three';
import { Sfx } from '../audio/Sfx';
import { LEVEL_LIVES } from '../game/LevelPlan';
import type { Phase } from '../game/RunPlan';
import type { MechanicContext } from '../game/mechanics/Mechanic';
import { SessionStats } from '../game/SessionStats';
import { systemRandom } from '../random';
import { themeFor } from '../game/themes';
import { levelWords, requireLevel } from './levels';

const FAKE_LEVEL = 'polana-1';
const FAKE_PHASE: Phase = { kind: 'words', count: 10, speed: 1, spawnInterval: 2 };

function unavailable(name: string): () => never {
  return () => {
    throw new Error(`${name} needs a real game, pass a fake in the overrides`);
  };
}

function noop(): void {}

export function fakeMechanicContext(overrides: Partial<MechanicContext> = {}): MechanicContext {
  return {
    enemies: [],
    player: { object: new THREE.Group(), jump: noop, hurt: noop, cheer: noop },
    scene: new THREE.Scene(),
    particles: { burst: noop },
    stats: new SessionStats(),
    phase: FAKE_PHASE,
    playing: true,
    shields: 0,
    guards: 0,
    lives: LEVEL_LIVES,
    maxLives: LEVEL_LIVES,
    theme: themeFor('meadow'),
    sfx: new Sfx(),
    words: levelWords(requireLevel(FAKE_LEVEL), 'pl'),
    level: requireLevel(FAKE_LEVEL),
    allMechanicsUnlocked: false,
    language: 'pl',
    equipped: {},
    random: systemRandom(),
    createLabel: unavailable('createLabel'),
    addEnemy: noop,
    removeEnemy: noop,
    spawnWord: unavailable('spawnWord'),
    claimTimeScale: () => noop,
    claimPageClass: () => noop,
    shakeCamera: noop,
    zoomToHero: noop,
    announce: noop,
    holdResult: noop,
    loseLife: noop,
    absorbNextHit: noop,
    guardNextHit: noop,
    restoreLife: () => false,
    addCoins: noop,
    boostRewards: noop,
    ...overrides,
  };
}
