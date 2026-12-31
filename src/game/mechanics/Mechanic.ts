import type * as THREE from 'three';
import type { Sfx } from '../../audio/Sfx';
import type { Level } from '../../course/catalog';
import type { WordSource } from '../../course/WordSource';
import type { Equipped, WordLanguage } from '../../profiles/Profile';
import type { RandomSource } from '../../random';
import type { Enemy } from '../Enemy';
import type { RewardBoost } from '../../course/powers';
import type { Phase } from '../RunPlan';
import type { Particles } from '../Particles';
import type { Player } from '../Player';
import type { SessionStats } from '../SessionStats';
import type { Theme } from '../themes';
import type { Release } from '../claims/Claims';

export type AnnounceStyle = 'callout' | 'banner' | 'warning' | 'victory';

export interface Mechanic {
  update?(delta: number, elapsed: number): void;
  onSpawn?(enemy: Enemy): void;
  onHit?(): void;
  onMistake?(): void;
  onWordComplete?(enemy: Enemy): void;
  onEnemyReached?(enemy: Enemy): void;
  onPhaseChange?(phase: Phase): void;
  onRunEnd?(won: boolean): void;
  dispose(): void;
}

export interface MechanicContext {
  readonly enemies: readonly Enemy[];
  readonly player: Pick<Player, 'object' | 'jump' | 'hurt' | 'cheer'>;
  readonly scene: THREE.Scene;
  readonly particles: Pick<Particles, 'burst'>;
  readonly stats: SessionStats;
  readonly phase: Phase;
  readonly playing: boolean;
  readonly shields: number;
  readonly guards: number;
  readonly lives: number;
  readonly maxLives: number;
  readonly theme: Theme;
  readonly sfx: Sfx;
  readonly words: WordSource;
  readonly level: Level;
  readonly allMechanicsUnlocked: boolean;
  readonly language: WordLanguage;
  readonly equipped: Readonly<Equipped>;
  readonly random: RandomSource;
  createLabel(): HTMLElement;
  addEnemy(enemy: Enemy, radius?: number): void;
  removeEnemy(enemy: Enemy): void;
  spawnWord(word?: string): Enemy;
  claimTimeScale(scale: number): Release;
  claimPageClass(name: string): Release;
  shakeCamera(strength: number, seconds: number): void;
  zoomToHero(seconds: number): void;
  announce(text: string, style: AnnounceStyle, accent?: string): void;
  holdResult(seconds: number): void;
  loseLife(): void;
  absorbNextHit(): void;
  guardNextHit(): void;
  restoreLife(): boolean;
  addCoins(amount: number): void;
  boostRewards(boost: RewardBoost): void;
}

export type MechanicType = new (context: MechanicContext) => Mechanic;
