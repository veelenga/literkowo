import type { Vector3Like } from 'three';

export interface CameraPose {
  readonly position: Vector3Like;
  readonly target: Vector3Like;
  readonly fov: number;
  readonly minHorizontalFov: number;
}

export const CAMERA_Z = 15.5;
export const LOW_POSE: CameraPose = {
  position: { x: 0, y: 7.8, z: CAMERA_Z },
  target: { x: 0, y: 1.4, z: -2 },
  fov: 50,
  minHorizontalFov: 78,
};
export const HIGH_POSE: CameraPose = {
  position: { x: 0, y: 15, z: CAMERA_Z },
  target: { x: 0, y: 0.8, z: 0 },
  fov: 42,
  minHorizontalFov: 62,
};
const LOW_POSE_MIN_ASPECT = 1.2;

export const SPAWN_RADIUS = 11;
export const BOSS_SPAWN_RADIUS = 12;
export const REACH_DISTANCE = 1.6;
export const CLEARING_RADIUS = 7;
export const MAX_ENEMIES = 6;

const MIN_BAND_SHARE = 0.4;
const MAX_SIDE_SHARE = 0.25;
const DEGREES_PER_RADIAN = 180 / Math.PI;

export interface StageInsets {
  readonly top: number;
  readonly bottom: number;
  readonly side: number;
}

export const NO_INSETS: StageInsets = { top: 0, bottom: 0, side: 0 };

export interface StageView extends StageInsets {
  readonly width: number;
  readonly height: number;
}

export interface BoardFraming {
  readonly pose: CameraPose;
  readonly fov: number;
  readonly fullHeight: number;
  readonly offsetY: number;
}

export function cameraPoseFor(aspect: number): CameraPose {
  return aspect < LOW_POSE_MIN_ASPECT ? HIGH_POSE : LOW_POSE;
}

export function cameraFovFor(pose: CameraPose, aspect: number): number {
  const halfWidth = Math.tan(pose.minHorizontalFov / 2 / DEGREES_PER_RADIAN);
  const fitted = 2 * Math.atan(halfWidth / aspect) * DEGREES_PER_RADIAN;
  return Math.max(pose.fov, fitted);
}

export function frameBoard(view: StageView): BoardFraming {
  const { top, band } = visibleBand(view);
  const center = top + band / 2;
  const fullHeight = 2 * Math.max(center, view.height - center);
  const bandWidth = view.width - 2 * Math.min(view.side, view.width * MAX_SIDE_SHARE);
  const aspect = bandWidth / band;
  const pose = cameraPoseFor(aspect);
  const bandHalfTan = Math.tan(cameraFovFor(pose, aspect) / 2 / DEGREES_PER_RADIAN);
  const fov = 2 * Math.atan((bandHalfTan * fullHeight) / band) * DEGREES_PER_RADIAN;
  return { pose, fov, fullHeight, offsetY: fullHeight / 2 - center };
}

function visibleBand({ height, top, bottom }: StageView): { top: number; band: number } {
  const covered = top + bottom;
  const maxCovered = height * (1 - MIN_BAND_SHARE);
  const scale = covered > maxCovered ? maxCovered / covered : 1;
  return { top: top * scale, band: height - covered * scale };
}
