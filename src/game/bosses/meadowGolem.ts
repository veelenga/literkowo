import type { Triple } from '../effects/chunkyGeometry';
import type { Tones } from '../props';
import { limbPair, onBothSides, plain, type BossDesign, type Piece } from './design';

const EARTH: Tones = { top: 0xb9824f, side: 0x9a6a3e, bottom: 0x6f4a2b };
const GRASS: Tones = { top: 0x8fdc52, side: 0x55ad3f, bottom: 0x3b7f2f };
const STONE: Tones = { top: 0xc9d0d8, side: 0x929ba6, bottom: 0x626a75 };
const DARK_STONE: Tones = { top: 0x9aa3ae, side: 0x6d7681, bottom: 0x4a515b };
const STEM = plain(0x3f9a3a);
const POLLEN = plain(0xffd23f);

function flower(x: number, y: number, z: number, color: number, size: number): Piece[] {
  const bloom: Triple = [x, y + size * 1.2, z];
  const petals = plain(color);
  return [
    { size: [size * 0.25, size * 1.2, size * 0.25], position: [x, y + size * 0.6, z], tones: STEM },
    { size: [size * 1.6, size * 0.55, size * 0.3], position: bloom, tones: petals },
    { size: [size * 0.55, size * 1.6, size * 0.3], position: bloom, tones: petals },
    { size: [size * 0.55, size * 0.55, size * 0.5], position: bloom, tones: POLLEN },
  ];
}

export const MEADOW_GOLEM: BossDesign = {
  id: 'meadow-golem',
  accent: 0xc04dff,
  roughness: 0.85,
  waist: 0.9,
  height: 2.5,
  heart: [0, 0.08, 0.48],
  body: [
    { size: [1.2, 0.8, 0.86], position: [0, 0.16, 0], tones: EARTH },
    { size: [0.92, 0.3, 0.7], position: [0, -0.32, 0], tones: DARK_STONE },
    { size: [1.3, 0.2, 0.96], position: [0, 0.6, 0], tones: GRASS },
    { size: [0.22, 0.24, 0.1], position: [-0.3, 0.46, 0.44], tones: GRASS },
    { size: [0.16, 0.16, 0.1], position: [0.42, 0.48, 0.44], tones: GRASS },
    ...onBothSides([{ size: [0.3, 0.26, 0.14], position: [0.36, 0.12, 0.42], tones: STONE }]),
    { size: [0.36, 0.22, 0.14], position: [0.05, -0.2, 0.42], tones: STONE },
    ...flower(-0.5, 0.68, 0.26, 0xff4f6d, 0.17),
    ...flower(0.52, 0.68, -0.1, 0xffffff, 0.15),
  ],
  head: {
    joint: [0, 0.68, 0.2],
    sways: [{ axis: 'z', angle: 0.05, pace: 1.6, phase: 0 }],
    pieces: [
      { size: [0.66, 0.5, 0.54], position: [0, 0.24, 0], tones: STONE },
      { size: [0.74, 0.13, 0.2], position: [0, 0.38, 0.24], tones: DARK_STONE },
      { size: [0.72, 0.14, 0.6], position: [0, 0.53, 0], tones: GRASS },
      { size: [0.14, 0.14, 0.08], position: [0.24, 0.45, 0.29], tones: GRASS },
      ...flower(0.08, 0.58, 0, 0x5aa9ff, 0.2),
    ],
  },
  face: {
    color: 0xffe066,
    glow: 2,
    eyeSize: [0.13, 0.09, 0.04],
    eyeSpacing: 0.15,
    eyeHeight: 0.25,
    depth: 0.28,
    slant: 0.2,
    blinks: true,
    mouth: { size: [0.26, 0.05, 0.04], height: 0.09 },
  },
  limbs: [
    ...limbPair({
      joint: [0.74, 0.46, 0.04],
      sways: [
        { axis: 'x', angle: 0.3, pace: 1.6, phase: 0 },
        { axis: 'z', angle: 0.05, pace: 1.6, phase: 1 },
      ],
      pieces: [
        { size: [0.46, 0.42, 0.52], position: [0.04, 0.04, 0], tones: STONE },
        { size: [0.42, 0.1, 0.48], position: [0.04, 0.27, 0], tones: GRASS },
        { size: [0.28, 0.44, 0.3], position: [0.08, -0.32, 0.02], tones: EARTH },
        { size: [0.46, 0.44, 0.5], position: [0.1, -0.7, 0.08], tones: DARK_STONE },
        { size: [0.34, 0.12, 0.12], position: [0.1, -0.66, 0.34], tones: STONE },
      ],
    }),
    ...limbPair({
      joint: [0.3, -0.4, 0],
      sways: [{ axis: 'x', angle: 0.28, pace: 1.6, phase: Math.PI }],
      pieces: [
        { size: [0.38, 0.36, 0.42], position: [0, -0.14, 0], tones: STONE },
        { size: [0.46, 0.2, 0.58], position: [0, -0.4, 0.06], tones: DARK_STONE },
      ],
    }),
  ],
  plate: [
    { size: [0.3, 0.2, 0.18], tones: STONE },
    { size: [0.28, 0.07, 0.17], position: [0, 0.12, 0], tones: GRASS },
  ],
};
