import * as THREE from 'three';

const CLIP_NAME = 'cheer';
const ROOT = 'root';
const BEAT_SECONDS = 0.56;
const TIMES = [0, 0.5, 1].map((beat) => beat * BEAT_SECONDS);
const HOP_HEIGHT = 0.55;
const ARMS = [
  { name: 'arm-left', side: 1 },
  { name: 'arm-right', side: -1 },
] as const;
const ARM_LIFT = -Math.PI;
const ARM_SPREAD = { wide: 0.75, narrow: 0.3 };

export function createCheerClip(): THREE.AnimationClip {
  return new THREE.AnimationClip(CLIP_NAME, BEAT_SECONDS, [hop(), ...ARMS.map(wave)]);
}

function hop(): THREE.KeyframeTrack {
  const heights = [0, 0, 0, 0, HOP_HEIGHT, 0, 0, 0, 0];
  return new THREE.VectorKeyframeTrack(`${ROOT}.position`, TIMES, heights, THREE.InterpolateSmooth);
}

function wave({ name, side }: (typeof ARMS)[number]): THREE.KeyframeTrack {
  const poses = [ARM_SPREAD.wide, ARM_SPREAD.narrow, ARM_SPREAD.wide].flatMap((spread) =>
    new THREE.Quaternion().setFromEuler(new THREE.Euler(ARM_LIFT, 0, side * spread)).toArray(),
  );
  return new THREE.QuaternionKeyframeTrack(`${name}.quaternion`, TIMES, poses);
}
