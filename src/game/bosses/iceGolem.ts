import type { Tones } from '../props';
import { limbPair, onBothSides, type BossDesign } from './design';

const ICE: Tones = { top: 0xbdf0ff, side: 0x4fb2f2, bottom: 0x2468c0 };
const DEEP_ICE: Tones = { top: 0x7fd0fb, side: 0x2f86dd, bottom: 0x1a4a9c };
const PALE_ICE: Tones = { top: 0xeafaff, side: 0x9fe0ff, bottom: 0x5fb4ea };
const SNOW: Tones = { top: 0xffffff, side: 0xe3eefc, bottom: 0xb9cfee };

export const ICE_GOLEM: BossDesign = {
  id: 'ice-golem',
  accent: 0x3fd8ff,
  roughness: 0.25,
  waist: 0.95,
  height: 2.3,
  heart: [0, 0.2, 0.44],
  body: [
    { size: [1.24, 0.56, 0.8], position: [0, 0.32, 0], tones: ICE },
    { size: [0.86, 0.3, 0.62], position: [0, -0.06, 0], tones: DEEP_ICE },
    { size: [0.62, 0.26, 0.5], position: [0, -0.3, 0], tones: ICE },
    { size: [1.1, 0.12, 0.7], position: [0, 0.62, -0.02], tones: SNOW },
    ...onBothSides([
      {
        size: [0.34, 0.34, 0.16],
        position: [0.36, 0.34, 0.38],
        rotation: [0, 0.2, 0],
        tones: PALE_ICE,
      },
      {
        shape: 'spike',
        size: [0.2, 0.6, 0.2],
        position: [0.26, 0.5, -0.36],
        rotation: [-0.7, 0, -0.25],
        tones: PALE_ICE,
      },
    ]),
    {
      shape: 'spike',
      size: [0.24, 0.8, 0.24],
      position: [0, 0.5, -0.36],
      rotation: [-0.6, 0, 0],
      tones: PALE_ICE,
    },
  ],
  head: {
    joint: [0, 0.66, 0.14],
    sways: [{ axis: 'y', angle: 0.1, pace: 1, phase: 0 }],
    pieces: [
      { size: [0.6, 0.46, 0.52], position: [0, 0.24, 0], tones: DEEP_ICE },
      { size: [0.68, 0.12, 0.2], position: [0, 0.38, 0.22], tones: PALE_ICE },
      { size: [0.5, 0.1, 0.44], position: [0, 0.5, 0], tones: SNOW },
      { shape: 'spike', size: [0.16, 0.42, 0.16], position: [0, 0.5, 0.1], tones: PALE_ICE },
      ...onBothSides([
        {
          shape: 'spike',
          size: [0.14, 0.32, 0.14],
          position: [0.17, 0.48, 0.08],
          rotation: [0, 0, -0.25],
          tones: PALE_ICE,
        },
        {
          shape: 'spike',
          size: [0.13, 0.26, 0.13],
          position: [0.27, 0.42, 0],
          rotation: [0, 0, -0.6],
          tones: PALE_ICE,
        },
        {
          shape: 'spike',
          size: [0.11, 0.26, 0.11],
          position: [0.16, 0.06, 0.24],
          rotation: [Math.PI, 0, 0],
          tones: PALE_ICE,
        },
      ]),
      {
        shape: 'spike',
        size: [0.14, 0.36, 0.14],
        position: [0, 0.06, 0.24],
        rotation: [Math.PI, 0, 0],
        tones: PALE_ICE,
      },
    ],
  },
  face: {
    color: 0xffffff,
    glow: 2,
    eyeSize: [0.15, 0.07, 0.04],
    eyeSpacing: 0.14,
    eyeHeight: 0.25,
    depth: 0.27,
    slant: 0.35,
    blinks: true,
    mouth: { size: [0.22, 0.04, 0.04], height: 0.11 },
  },
  limbs: [
    ...limbPair({
      joint: [0.74, 0.46, 0],
      windUp: [-2.5, 0, 0.25],
      sways: [
        { axis: 'x', angle: 0.26, pace: 1.4, phase: 0 },
        { axis: 'z', angle: 0.04, pace: 1.4, phase: 0 },
      ],
      pieces: [
        { size: [0.44, 0.4, 0.5], position: [0.06, 0.04, 0], tones: ICE },
        { size: [0.4, 0.1, 0.44], position: [0.06, 0.26, 0], tones: SNOW },
        {
          shape: 'spike',
          size: [0.18, 0.42, 0.18],
          position: [0.16, 0.24, 0],
          rotation: [0, 0, -0.45],
          tones: PALE_ICE,
        },
        { size: [0.22, 0.4, 0.24], position: [0.1, -0.32, 0], tones: DEEP_ICE },
        { size: [0.44, 0.46, 0.48], position: [0.12, -0.72, 0.06], tones: ICE },
        {
          shape: 'spike',
          size: [0.13, 0.22, 0.13],
          position: [0.02, -0.72, 0.28],
          rotation: [Math.PI / 2, 0, 0],
          tones: PALE_ICE,
        },
        {
          shape: 'spike',
          size: [0.13, 0.22, 0.13],
          position: [0.22, -0.72, 0.28],
          rotation: [Math.PI / 2, 0, 0],
          tones: PALE_ICE,
        },
      ],
    }),
    ...limbPair({
      joint: [0.24, -0.4, 0],
      sways: [{ axis: 'x', angle: 0.26, pace: 1.4, phase: Math.PI }],
      pieces: [
        { size: [0.3, 0.36, 0.34], position: [0.02, -0.16, 0], tones: DEEP_ICE },
        { size: [0.42, 0.2, 0.54], position: [0.03, -0.45, 0.06], tones: ICE },
      ],
    }),
  ],
  plate: [{ shape: 'crystal', size: [0.26, 0.5, 0.2], position: [0, -0.24, 0], tones: PALE_ICE }],
};
