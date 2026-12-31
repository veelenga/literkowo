import type { Tones } from '../props';
import { limbPair, onBothSides, plain, type BossDesign } from './design';

const BARK: Tones = { top: 0xa06a42, side: 0x7d4f30, bottom: 0x4c2f1c };
const DARK_BARK: Tones = { top: 0x7d5233, side: 0x5a3820, bottom: 0x3a2414 };
const WOOD: Tones = { top: 0xe0b67a, side: 0xc4935a };
const LEAVES: Tones = { top: 0x7ee08a, side: 0x3aa86a, bottom: 0x1f6e4e };
const DEEP_LEAVES: Tones = { top: 0x58c37c, side: 0x2b8c60, bottom: 0x185a46 };
const LANTERN = plain(0xffa640);
const IRON = plain(0x2b2f3a);
const MUSHROOM_STEM = plain(0xe8e0cf);
const PINK_CAP = plain(0xff4fc8);
const BLUE_CAP = plain(0x18b8ff);

export const TREE_GIANT: BossDesign = {
  id: 'tree-giant',
  accent: 0x9dff6a,
  roughness: 0.85,
  waist: 0.95,
  height: 2.55,
  heart: [0, -0.16, 0.38],
  body: [
    { size: [0.86, 1.0, 0.72], position: [0, 0.0, 0], tones: BARK },
    { size: [1.0, 0.26, 0.84], position: [0, -0.46, 0], tones: DARK_BARK },
    ...onBothSides([
      { size: [0.12, 0.7, 0.1], position: [0.32, 0.02, 0.35], tones: DARK_BARK },
      { size: [0.1, 0.5, 0.1], position: [0.45, -0.06, 0.1], tones: DARK_BARK },
    ]),
    { size: [0.12, 0.1, 0.12], position: [0.52, -0.2, 0.2], tones: MUSHROOM_STEM },
    { size: [0.26, 0.1, 0.26], position: [0.54, -0.12, 0.2], tones: PINK_CAP, glows: true },
    { size: [0.1, 0.1, 0.1], position: [-0.5, 0.06, 0.24], tones: MUSHROOM_STEM },
    { size: [0.2, 0.08, 0.2], position: [-0.52, 0.13, 0.24], tones: BLUE_CAP, glows: true },
  ],
  head: {
    joint: [0, 0.44, 0],
    sways: [
      { axis: 'z', angle: 0.05, pace: 1.2, phase: 0 },
      { axis: 'x', angle: 0.03, pace: 1.2, phase: 1 },
    ],
    pieces: [
      { size: [0.82, 0.5, 0.7], position: [0, 0.16, 0], tones: BARK },
      { size: [0.1, 0.12, 0.26], position: [0, 0.1, 0.42], tones: DARK_BARK },
      { size: [0.78, 0.1, 0.14], position: [0, 0.35, 0.36], tones: DARK_BARK },
      { size: [1.5, 0.34, 1.3], position: [0, 0.52, -0.04], tones: DEEP_LEAVES },
      { size: [1.14, 0.32, 1.0], position: [0.04, 0.8, -0.04], tones: LEAVES },
      { size: [0.74, 0.28, 0.66], position: [-0.02, 1.05, -0.04], tones: DEEP_LEAVES },
      { size: [0.36, 0.2, 0.34], position: [0.02, 1.26, -0.04], tones: LEAVES },
      ...onBothSides([
        { size: [0.3, 0.24, 0.3], position: [0.64, 0.38, 0.42], tones: LEAVES },
        { size: [0.26, 0.2, 0.26], position: [0.5, 0.38, -0.5], tones: LEAVES },
      ]),
    ],
  },
  face: {
    color: 0xfff07a,
    glow: 2,
    eyeSize: [0.17, 0.17, 0.04],
    eyeSpacing: 0.19,
    eyeHeight: 0.18,
    depth: 0.36,
    slant: 0,
    blinks: false,
    mouth: { size: [0.3, 0.07, 0.04], height: -0.05 },
  },
  limbs: [
    {
      joint: [0.46, 0.3, 0.02],
      windUp: [-2.3, 0, 0.35],
      sways: [
        { axis: 'x', angle: 0.18, pace: 1.3, phase: 0 },
        { axis: 'z', angle: 0.08, pace: 1.3, phase: 1 },
      ],
      pieces: [
        { size: [0.5, 0.2, 0.22], position: [0.22, 0.06, 0], rotation: [0, 0, 0.35], tones: BARK },
        { size: [0.18, 0.62, 0.2], position: [0.44, -0.18, 0.04], tones: BARK },
        { size: [0.34, 0.24, 0.32], position: [0.46, 0.24, 0], tones: LEAVES },
        {
          size: [0.08, 0.26, 0.08],
          position: [0.36, -0.56, 0.06],
          rotation: [0, 0, -0.2],
          tones: DARK_BARK,
        },
        { size: [0.08, 0.28, 0.08], position: [0.46, -0.6, 0.12], tones: DARK_BARK },
        {
          size: [0.08, 0.26, 0.08],
          position: [0.56, -0.56, 0.04],
          rotation: [0, 0, 0.2],
          tones: DARK_BARK,
        },
      ],
    },
    {
      joint: [-0.46, 0.3, 0.02],
      windUp: [-2.3, 0, -0.35],
      sways: [
        { axis: 'x', angle: 0.12, pace: 1.3, phase: 3 },
        { axis: 'z', angle: 0.08, pace: 1.3, phase: 1 },
      ],
      pieces: [
        {
          size: [0.56, 0.2, 0.22],
          position: [-0.24, 0.1, 0.04],
          rotation: [0, 0, -0.45],
          tones: BARK,
        },
        { size: [0.2, 0.2, 0.56], position: [-0.5, 0.2, 0.26], tones: BARK },
        { size: [0.32, 0.22, 0.3], position: [-0.48, 0.38, 0.02], tones: LEAVES },
        { size: [0.05, 0.2, 0.05], position: [-0.5, 0.04, 0.48], tones: IRON },
        { size: [0.3, 0.06, 0.3], position: [-0.5, -0.06, 0.48], tones: IRON },
        { size: [0.22, 0.24, 0.22], position: [-0.5, -0.2, 0.48], tones: LANTERN, glows: true },
        { size: [0.28, 0.06, 0.28], position: [-0.5, -0.34, 0.48], tones: IRON },
      ],
    },
    ...limbPair({
      joint: [0.28, -0.5, 0.02],
      sways: [{ axis: 'x', angle: 0.22, pace: 1.3, phase: 0 }],
      pieces: [
        { size: [0.32, 0.34, 0.36], position: [0, -0.1, 0], tones: BARK },
        { size: [0.42, 0.18, 0.5], position: [0.03, -0.36, 0.08], tones: DARK_BARK },
        {
          size: [0.12, 0.12, 0.26],
          position: [0.14, -0.39, 0.38],
          rotation: [0, 0.3, 0],
          tones: WOOD,
        },
        { size: [0.12, 0.12, 0.26], position: [-0.08, -0.39, 0.38], tones: WOOD },
      ],
    }),
  ],
  plate: [
    { size: [0.3, 0.1, 0.24], tones: LEAVES },
    { size: [0.18, 0.08, 0.32], position: [0, 0.02, 0], tones: DEEP_LEAVES },
  ],
};
