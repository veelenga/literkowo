import type { Tones } from '../props';
import { limbPair, onBothSides, plain, type BossDesign, type Limb } from './design';

const SHELL: Tones = { top: 0xb07cf0, side: 0x7a45c8, bottom: 0x422478 };
const SHELL_EDGE: Tones = { top: 0xd3b0ff, side: 0xa274ea, bottom: 0x5c3a9c };
const HORN: Tones = { top: 0xf0e4ff, side: 0xb9a6f0, bottom: 0x7d6bc4 };
const LEG: Tones = { top: 0x6172b8, side: 0x3f4c8c, bottom: 0x272f5c };
const TEAL = plain(0x14d8b4);
const PINK = plain(0xff4fc0);
const BLUE = plain(0x3f96ff);
const VIOLET = plain(0xa45cff);
const STEP_PACE = 2.4;

function leg(z: number, turn: number, phase: number): Limb {
  return {
    joint: [0.62, 0.02, z],
    sways: [
      { axis: 'z', angle: 0.12, pace: STEP_PACE, phase },
      { axis: 'y', angle: 0.2, pace: STEP_PACE, phase: phase + Math.PI / 2 },
    ],
    pieces: [
      {
        size: [0.56, 0.17, 0.19],
        position: [0.24, 0.1, turn * 0.12],
        rotation: [0, -turn, 0.4],
        tones: LEG,
      },
      {
        size: [0.17, 0.62, 0.18],
        position: [0.52, -0.1, turn * 0.26],
        rotation: [0, 0, 0.12],
        tones: LEG,
      },
      {
        shape: 'spike',
        size: [0.17, 0.24, 0.17],
        position: [0.56, -0.34, turn * 0.26],
        rotation: [Math.PI, 0, 0],
        tones: HORN,
      },
    ],
  };
}

export const CRYSTAL_BEETLE: BossDesign = {
  id: 'crystal-beetle',
  accent: 0x2ff0cf,
  roughness: 0.4,
  waist: 0.6,
  height: 2.15,
  heart: [0, 0.34, 0.74],
  body: [
    { size: [1.5, 0.5, 1.4], position: [0, 0.12, -0.12], tones: SHELL },
    { size: [1.62, 0.14, 1.52], position: [0, -0.08, -0.12], tones: SHELL_EDGE },
    { size: [1.2, 0.3, 1.1], position: [0, 0.44, -0.14], tones: SHELL },
    { size: [0.08, 0.06, 1.12], position: [0, 0.6, -0.14], tones: SHELL_EDGE },
    {
      shape: 'crystal',
      size: [0.46, 1.0, 0.46],
      position: [0.02, 0.5, -0.3],
      rotation: [-0.12, 0, -0.06],
      tones: TEAL,
      glows: true,
    },
    {
      shape: 'crystal',
      size: [0.34, 0.72, 0.34],
      position: [0.36, 0.48, -0.14],
      rotation: [0, 0, -0.45],
      tones: PINK,
      glows: true,
    },
    {
      shape: 'crystal',
      size: [0.32, 0.66, 0.32],
      position: [-0.36, 0.48, -0.2],
      rotation: [0, 0, 0.45],
      tones: BLUE,
      glows: true,
    },
    {
      shape: 'crystal',
      size: [0.24, 0.44, 0.24],
      position: [0.22, 0.5, 0.2],
      rotation: [0.35, 0, -0.25],
      tones: VIOLET,
      glows: true,
    },
    {
      shape: 'crystal',
      size: [0.22, 0.4, 0.22],
      position: [-0.26, 0.5, 0.18],
      rotation: [0.3, 0, 0.3],
      tones: TEAL,
      glows: true,
    },
    {
      shape: 'crystal',
      size: [0.26, 0.46, 0.26],
      position: [0.62, 0.22, -0.4],
      rotation: [0, 0, -0.9],
      tones: BLUE,
      glows: true,
    },
    {
      shape: 'crystal',
      size: [0.26, 0.46, 0.26],
      position: [-0.62, 0.22, -0.4],
      rotation: [0, 0, 0.9],
      tones: PINK,
      glows: true,
    },
  ],
  head: {
    joint: [0, 0.06, 0.6],
    windUp: [-0.5, 0, 0],
    sways: [{ axis: 'x', angle: 0.07, pace: 1.8, phase: 0 }],
    pieces: [
      { size: [0.76, 0.46, 0.46], position: [0, 0, 0.16], tones: SHELL_EDGE },
      { size: [0.84, 0.14, 0.24], position: [0, 0.17, 0.3], tones: SHELL },
      {
        shape: 'spike',
        size: [0.16, 0.6, 0.16],
        position: [0, 0.2, 0.3],
        rotation: [0.55, 0, 0],
        tones: HORN,
      },
      ...onBothSides([
        {
          size: [0.13, 0.13, 0.36],
          position: [0.3, -0.16, 0.5],
          rotation: [0, 0.35, 0],
          tones: HORN,
        },
        {
          shape: 'spike',
          size: [0.13, 0.3, 0.13],
          position: [0.35, -0.16, 0.64],
          rotation: [Math.PI / 2, 0, 0.55],
          tones: HORN,
        },
      ]),
    ],
  },
  face: {
    color: 0xffe066,
    glow: 2,
    eyeSize: [0.17, 0.12, 0.04],
    eyeSpacing: 0.25,
    eyeHeight: 0.03,
    depth: 0.4,
    slant: 0.3,
    blinks: true,
  },
  limbs: [
    ...limbPair(leg(0.4, 0.5, 0)),
    ...limbPair(leg(-0.1, 0, 2)),
    ...limbPair(leg(-0.6, -0.5, 4)),
  ],
  plate: [{ shape: 'crystal', size: [0.24, 0.46, 0.24], position: [0, -0.22, 0], tones: HORN }],
};
