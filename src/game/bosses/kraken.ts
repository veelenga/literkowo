import type { Tones } from '../props';
import { limbPair, onBothSides, plain, type BossDesign, type Limb, type Piece } from './design';

const SKIN: Tones = { top: 0x9a7bff, side: 0x6a45e0, bottom: 0x3f2496 };
const DEEP_SKIN: Tones = { top: 0x7a58e8, side: 0x5231b8, bottom: 0x301a78 };
const SUCKERS: Tones = { top: 0xffc4dc, side: 0xff9cc4, bottom: 0xd86f9c };
const SPOTS = plain(0xc9b3ff);
const GOLD: Tones = { top: 0xfff0a0, side: 0xffc52e, bottom: 0xb97a12 };
const JEWEL = plain(0x35e0ff);

interface Link {
  readonly size: number;
  readonly out: number;
  readonly up: number;
  readonly tilt: number;
}

const WALKING_ARM: readonly Link[] = [
  { size: 0.36, out: 0.1, up: -0.12, tilt: -0.5 },
  { size: 0.32, out: 0.34, up: -0.34, tilt: -0.6 },
  { size: 0.27, out: 0.6, up: -0.5, tilt: -0.2 },
  { size: 0.22, out: 0.83, up: -0.47, tilt: 0.4 },
  { size: 0.17, out: 0.98, up: -0.31, tilt: 1.1 },
  { size: 0.13, out: 0.96, up: -0.15, tilt: 2 },
];
const RAISED_ARM: readonly Link[] = [
  { size: 0.34, out: 0.1, up: -0.02, tilt: 0.2 },
  { size: 0.3, out: 0.36, up: 0.1, tilt: 0.6 },
  { size: 0.26, out: 0.54, up: 0.32, tilt: 1.2 },
  { size: 0.21, out: 0.56, up: 0.55, tilt: 1.7 },
  { size: 0.17, out: 0.44, up: 0.72, tilt: 2.4 },
  { size: 0.13, out: 0.28, up: 0.72, tilt: 3.2 },
];

function tentacle(links: readonly Link[], turn: number): Piece[] {
  const along = (out: number, up: number): [number, number, number] => [
    Math.cos(turn) * out,
    up,
    Math.sin(turn) * out,
  ];
  return links.flatMap(({ size, out, up, tilt }) => [
    {
      size: [size * 1.1, size, size],
      position: along(out, up),
      rotation: [0, -turn, tilt],
      tones: SKIN,
    },
    {
      size: [size * 0.6, size * 0.3, size * 0.7],
      position: along(out + Math.sin(tilt) * size * 0.45, up - Math.cos(tilt) * size * 0.45),
      rotation: [0, -turn, tilt],
      tones: SUCKERS,
    },
  ]);
}

function walkingArm(turn: number, phase: number): Limb {
  return {
    joint: [Math.cos(turn) * 0.34, -0.22, Math.sin(turn) * 0.34],
    sways: [
      { axis: 'y', angle: 0.16, pace: 1.7, phase },
      { axis: 'z', angle: 0.07, pace: 1.7, phase: phase + 1 },
    ],
    pieces: tentacle(WALKING_ARM, turn),
  };
}

export const KRAKEN: BossDesign = {
  id: 'kraken',
  accent: 0x35e0ff,
  roughness: 0.45,
  waist: 0.86,
  height: 2.5,
  heart: [0, 0.0, 0.5],
  body: [{ size: [0.94, 0.5, 0.86], position: [0, -0.06, 0], tones: DEEP_SKIN }],
  head: {
    joint: [0, 0.14, 0],
    sways: [
      { axis: 'z', angle: 0.06, pace: 1.3, phase: 0 },
      { axis: 'x', angle: 0.04, pace: 1.3, phase: 1 },
    ],
    pieces: [
      { size: [1.16, 0.74, 1.02], position: [0, 0.34, 0], tones: SKIN },
      { size: [0.96, 0.34, 0.84], position: [0, 0.82, -0.06], tones: SKIN },
      { size: [0.62, 0.2, 0.54], position: [0, 1.04, -0.1], tones: SKIN },
      { size: [0.98, 0.13, 0.16], position: [0, 0.56, 0.48], tones: DEEP_SKIN },
      { size: [0.2, 0.2, 0.06], position: [0.36, 0.84, 0.34], tones: SPOTS },
      { size: [0.13, 0.13, 0.06], position: [0.14, 0.92, 0.34], tones: SPOTS },
      { size: [0.16, 0.16, 0.06], position: [-0.34, 0.8, 0.34], tones: SPOTS },
      { size: [0.66, 0.16, 0.58], position: [0, 1.2, -0.1], tones: GOLD },
      { size: [0.14, 0.14, 0.08], position: [0, 1.2, 0.2], tones: JEWEL, glows: true },
      { shape: 'spike', size: [0.17, 0.26, 0.17], position: [0, 1.26, 0.1], tones: GOLD },
      { shape: 'spike', size: [0.17, 0.22, 0.17], position: [0, 1.26, -0.3], tones: GOLD },
      ...onBothSides([
        { shape: 'spike', size: [0.17, 0.26, 0.17], position: [0.24, 1.26, 0.1], tones: GOLD },
        { shape: 'spike', size: [0.17, 0.22, 0.17], position: [0.24, 1.26, -0.3], tones: GOLD },
      ]),
    ],
  },
  face: {
    color: 0xfff3a0,
    glow: 2,
    eyeSize: [0.22, 0.16, 0.04],
    eyeSpacing: 0.26,
    eyeHeight: 0.38,
    depth: 0.52,
    slant: 0.28,
    blinks: true,
    mouth: { size: [0.3, 0.06, 0.04], height: 0.14 },
  },
  limbs: [
    ...limbPair({
      joint: [0.44, 0.02, 0.22],
      windUp: [0, 0, 0.7],
      sways: [
        { axis: 'z', angle: 0.16, pace: 1.7, phase: 0 },
        { axis: 'y', angle: 0.2, pace: 1.7, phase: 1 },
      ],
      pieces: tentacle(RAISED_ARM, 0),
    }),
    ...limbPair(walkingArm(1.15, 0)),
    ...limbPair(walkingArm(0.2, 2)),
    ...limbPair(walkingArm(-0.8, 4)),
  ],
  plate: [
    { size: [0.3, 0.12, 0.26], tones: SUCKERS },
    { size: [0.2, 0.12, 0.18], position: [0, 0.1, 0], tones: GOLD },
  ],
};
