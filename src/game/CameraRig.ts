import * as THREE from 'three';
import { frameBoard, LOW_POSE, type StageInsets } from './board';
import { CameraShake } from './CameraShake';
import type { Viewport } from './RenderHost';

export const CAMERA_INTRO_SECONDS = 1.8;

const CAMERA_NEAR = 0.1;
const CAMERA_FAR = 120;
const CAMERA_ASPECT = 1;
const INTRO_SCALE = 2.2;
const RESTING_SCALE = 1;
const INTRO_EASE_POWER = 3;
const INTRO_DONE = 1;
const SWAY = 0.35;
const SWAY_SPEED = 0.25;
const HERO_SHOT = {
  position: new THREE.Vector3(0, 3, 7.6),
  target: new THREE.Vector3(0, 1.95, 0),
};

export class CameraRig {
  readonly camera = new THREE.PerspectiveCamera(
    LOW_POSE.fov,
    CAMERA_ASPECT,
    CAMERA_NEAR,
    CAMERA_FAR,
  );
  private pose = LOW_POSE;
  private readonly shaker = new CameraShake();
  private readonly focus = new THREE.Vector3();
  private zoomRate = 0;
  private zoom = 0;

  constructor() {
    this.update(0, 0);
  }

  shake(strength: number, seconds: number): void {
    this.shaker.start(strength, seconds);
  }

  zoomToHero(seconds: number): void {
    this.zoomRate = 1 / seconds;
  }

  update(elapsed: number, delta: number): void {
    const { position, target } = this.pose;
    this.zoom = Math.min(1, this.zoom + this.zoomRate * delta);
    const closeness = THREE.MathUtils.smootherstep(this.zoom, 0, 1);
    this.camera.position.copy(position).multiplyScalar(introScale(elapsed));
    this.camera.position.lerp(HERO_SHOT.position, closeness);
    this.camera.position.x += Math.sin(elapsed * SWAY_SPEED) * SWAY;
    this.shaker.apply(this.camera.position, delta);
    this.camera.lookAt(this.focus.copy(target).lerp(HERO_SHOT.target, closeness));
  }

  fit({ width, height }: Viewport, insets: StageInsets): void {
    if (width <= 0 || height <= 0) return;
    const framing = frameBoard({ width, height, ...insets });
    this.pose = framing.pose;
    this.camera.fov = framing.fov;
    this.camera.setViewOffset(width, framing.fullHeight, 0, framing.offsetY, width, height);
  }
}

function introScale(elapsed: number): number {
  const progress = Math.min(INTRO_DONE, elapsed / CAMERA_INTRO_SECONDS);
  const eased = INTRO_DONE - Math.pow(INTRO_DONE - progress, INTRO_EASE_POWER);
  return INTRO_SCALE - (INTRO_SCALE - RESTING_SCALE) * eased;
}
