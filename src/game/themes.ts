import type { ThemeId } from '../course/catalog';
import type { AmbientSpec } from './AmbientParticles';
import { cave } from './environment/biomes/cave';
import { forest } from './environment/biomes/forest';
import { island } from './environment/biomes/island';
import { meadow } from './environment/biomes/meadow';
import { mountains } from './environment/biomes/mountains';
import type { CloudShadowSpec } from './environment/materials';
import type { SkySpec } from './environment/SkyDome';
import type { Biome } from './environment/types';

export type EnemyShape = 'crystal' | 'wisp' | 'shard' | 'orb' | 'shell';

export interface LightSpec {
  hemisphere: { sky: number; ground: number; intensity: number };
  sun: { color: number; intensity: number; direction: [x: number, y: number, z: number] };
  rim: { color: number; intensity: number };
}

export interface FogSpec {
  color: number;
  near: number;
  far: number;
}

export interface Theme {
  id: ThemeId;
  enemyColors: number[];
  enemyShape: EnemyShape;
  seed: number;
  landscape: Biome;
  sky: SkySpec;
  fog: FogSpec;
  light: LightSpec;
  clouds?: CloudShadowSpec;
  ambient: AmbientSpec[];
}

const THEMES: Record<ThemeId, Theme> = {
  meadow: {
    id: 'meadow',
    enemyColors: [0x9b5de5, 0xf15bb5, 0x00bbf9, 0x00f5d4],
    enemyShape: 'crystal',
    seed: 1207,
    landscape: meadow,
    sky: {
      top: 0x2f8dff,
      horizon: 0xcfeaff,
      bottom: 0xcfe6f5,
      clouds: 0.9,
    },
    fog: { color: 0xcfe6f5, near: 34, far: 74 },
    light: {
      hemisphere: { sky: 0xa9c8ff, ground: 0x7fae5a, intensity: 1.5 },
      sun: { color: 0xffe2b0, intensity: 3.6, direction: [-0.62, 0.62, 0.42] },
      rim: { color: 0xa9c8ff, intensity: 2 },
    },
    clouds: { strength: 0.5, scale: 0.045, speed: 1.1 },
    ambient: [
      {
        count: 110,
        colors: [0xfff1a8, 0xffd36b],
        size: 0.26,
        glow: 1.7,
        motion: 'drift',
        height: [0.4, 3.2],
        additive: true,
        speed: 0.8,
      },
    ],
  },
  forest: {
    id: 'forest',
    enemyColors: [0x7cf5a8, 0xb8ff7a, 0x5ee6d9],
    enemyShape: 'wisp',
    seed: 2203,
    landscape: forest,
    sky: { top: 0x0d1530, horizon: 0x2c3f6e, bottom: 0x1a2648 },
    fog: { color: 0x1a2648, near: 18, far: 48 },
    light: {
      hemisphere: { sky: 0x6a82c8, ground: 0x1d2e2c, intensity: 1.5 },
      sun: { color: 0xb8ccff, intensity: 2.4, direction: [0.55, 0.65, 0.4] },
      rim: { color: 0x6a82c8, intensity: 1.3 },
    },
    ambient: [
      {
        count: 170,
        colors: [0xd8ff6a, 0xfff07a, 0x9dffb0],
        size: 0.42,
        glow: 3.2,
        motion: 'blink',
        height: [0.4, 3.6],
        additive: true,
        speed: 0.9,
      },
    ],
  },
  mountains: {
    id: 'mountains',
    enemyColors: [0x2f7bff, 0x7c4dff, 0x00a8d6],
    enemyShape: 'shard',
    seed: 3301,
    landscape: mountains,
    sky: { top: 0x2f74e0, horizon: 0xbfdcff, bottom: 0xb9d4f2, clouds: 0.9 },
    fog: { color: 0xb9d4f2, near: 34, far: 74 },
    light: {
      hemisphere: { sky: 0xb4d0ff, ground: 0xd8e4f5, intensity: 1.45 },
      sun: { color: 0xffefd6, intensity: 2.7, direction: [-0.6, 0.6, 0.42] },
      rim: { color: 0xb4d0ff, intensity: 1.5 },
    },
    clouds: { strength: 0.35, scale: 0.04, speed: 1.6 },
    ambient: [
      {
        count: 650,
        colors: [0xffffff, 0xeaf4ff],
        size: 0.17,
        glow: 1,
        motion: 'fall',
        height: [0, 13],
        opacity: 0.9,
        speed: 1.3,
      },
    ],
  },
  cave: {
    id: 'cave',
    enemyColors: [0xc084fc, 0xf472b6, 0x60a5fa],
    enemyShape: 'orb',
    seed: 4409,
    landscape: cave,
    sky: { top: 0x05070f, horizon: 0x0c0f22, bottom: 0x0c0f22 },
    fog: { color: 0x0c0f22, near: 20, far: 50 },
    light: {
      hemisphere: { sky: 0x7078d0, ground: 0x1a1f3c, intensity: 1.9 },
      sun: { color: 0xb0b8ff, intensity: 1.9, direction: [0.4, 0.8, 0.45] },
      rim: { color: 0x7078d0, intensity: 0.3 },
    },
    ambient: [
      {
        count: 140,
        colors: [0x5ef2d8, 0xb98cff, 0x7ab8ff],
        size: 0.22,
        glow: 2.6,
        motion: 'rise',
        height: [0.2, 8],
        additive: true,
        speed: 0.35,
      },
    ],
  },
  island: {
    id: 'island',
    enemyColors: [0xff4f8b, 0x8f5cff, 0x00b894],
    enemyShape: 'shell',
    seed: 5503,
    landscape: island,
    sky: {
      top: 0x7a6cc9,
      horizon: 0xffa27a,
      bottom: 0xffb994,
      clouds: 0.6,
      sun: { color: 0xffa050, size: 0.005, glow: 0.35, direction: [0.3, 0.09, -0.95] },
    },
    fog: { color: 0xffb994, near: 36, far: 84 },
    light: {
      hemisphere: { sky: 0xffd2c0, ground: 0xffe2a8, intensity: 1.35 },
      sun: { color: 0xffd2a0, intensity: 3.3, direction: [0.6, 0.5, 0.45] },
      rim: { color: 0xffb06a, intensity: 1.8 },
    },
    clouds: { strength: 0.3, scale: 0.04, speed: 1.2 },
    ambient: [],
  },
};

export function themeFor(id: ThemeId): Theme {
  return THEMES[id];
}
