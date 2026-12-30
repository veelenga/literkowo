import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../random';
import {
  BOSS_SPAWN_RADIUS,
  CAMERA_Z,
  CLEARING_RADIUS,
  HIGH_POSE,
  LOW_POSE,
  NO_INSETS,
  REACH_DISTANCE,
  SPAWN_RADIUS,
  cameraFovFor,
  cameraPoseFor,
  frameBoard,
} from './board';
import { ARENA, inView } from './environment/layout';
import { TERRAIN_EXTENT } from './environment/Terrain';
import { spawnAngle } from './SpawnScript';

describe('board', () => {
  it('orders the rings from the player outwards', () => {
    expect(REACH_DISTANCE).toBeLessThan(CLEARING_RADIUS);
    expect(CLEARING_RADIUS).toBeLessThan(SPAWN_RADIUS);
    expect(SPAWN_RADIUS).toBeLessThanOrEqual(BOSS_SPAWN_RADIUS);
    expect(BOSS_SPAWN_RADIUS).toBeLessThan(ARENA.walkable);
  });

  it('shares the clearing with the environment layout', () => {
    expect(ARENA.clearing).toBe(CLEARING_RADIUS);
  });

  it.each([LOW_POSE, HIGH_POSE])('places the camera above and in front of the arena', (pose) => {
    expect(pose.position.y).toBeGreaterThan(pose.target.y);
    expect(pose.position.z).toBeGreaterThan(BOSS_SPAWN_RADIUS);
  });

  it('keeps the reach zone and the far spawn ring in view', () => {
    expect(inView(0, REACH_DISTANCE)).toBe(true);
    expect(inView(0, -SPAWN_RADIUS)).toBe(true);
  });

  it('extends the terrain behind the camera', () => {
    expect(TERRAIN_EXTENT.maxZ).toBeGreaterThan(CAMERA_Z);
  });
});

describe('cameraPoseFor', () => {
  it.each([16 / 9, 4 / 3, 750 / 180])('looks from low down on a wide view of %d', (aspect) => {
    expect(cameraPoseFor(aspect)).toBe(LOW_POSE);
  });

  it.each([1, 768 / 1024, 390 / 432])('looks from high up on a tall view of %d', (aspect) => {
    expect(cameraPoseFor(aspect)).toBe(HIGH_POSE);
  });
});

describe('cameraFovFor', () => {
  const fovFor = (aspect: number) => cameraFovFor(cameraPoseFor(aspect), aspect);
  const horizontalFov = (aspect: number) => {
    const half = Math.tan((fovFor(aspect) * Math.PI) / 360) * aspect;
    return (Math.atan(half) * 360) / Math.PI;
  };

  it('keeps the base field of view on wide screens', () => {
    expect(fovFor(16 / 9)).toBe(LOW_POSE.fov);
  });

  it('widens the view on narrow screens so the spawn arc stays in frame', () => {
    expect(horizontalFov(4 / 3)).toBeCloseTo(LOW_POSE.minHorizontalFov);
    expect(horizontalFov(390 / 844)).toBeCloseTo(HIGH_POSE.minHorizontalFov);
    expect(horizontalFov(820 / 1180)).toBeCloseTo(HIGH_POSE.minHorizontalFov);
  });

  it.each([16 / 9, 4 / 3, 1.2, 390 / 432])('shows the whole spawn arc at %d', (aspect) => {
    const pose = cameraPoseFor(aspect);
    const camera = new THREE.PerspectiveCamera(cameraFovFor(pose, aspect), aspect);
    camera.position.copy(pose.position);
    camera.lookAt(pose.target.x, pose.target.y, pose.target.z);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    const random = seededRandom(1);
    for (let spawn = 0; spawn < 100; spawn += 1) {
      const angle = spawnAngle(random);
      const x = Math.cos(angle) * SPAWN_RADIUS;
      const z = Math.sin(angle) * SPAWN_RADIUS;
      const spot = new THREE.Vector3(x, 1, z).project(camera);
      expect(Math.abs(spot.x)).toBeLessThan(1);
      expect(Math.abs(spot.y)).toBeLessThan(1);
    }
  });
});

describe('frameBoard', () => {
  const PORTRAIT = { width: 390, height: 432 };
  const halfTan = (fov: number) => Math.tan((fov * Math.PI) / 360);

  it('matches the plain camera when nothing covers the stage', () => {
    const framing = frameBoard({ ...PORTRAIT, ...NO_INSETS });
    expect(framing.pose).toBe(HIGH_POSE);
    expect(framing.fov).toBeCloseTo(cameraFovFor(HIGH_POSE, 390 / 432));
    expect(framing.fullHeight).toBe(432);
    expect(framing.offsetY).toBe(0);
  });

  it('centres the arena in the band below the HUD', () => {
    const framing = frameBoard({ ...PORTRAIT, top: 44, bottom: 0, side: 0 });
    const band = 432 - 44;
    expect(framing.fullHeight).toBe(432 + 44);
    expect(framing.offsetY).toBe(0);
    const bandHalfTan = (halfTan(framing.fov) * band) / framing.fullHeight;
    expect(bandHalfTan).toBeCloseTo(halfTan(cameraFovFor(HIGH_POSE, 390 / band)));
  });

  it('widens the view to keep a gutter at the sides', () => {
    const plain = frameBoard({ ...PORTRAIT, ...NO_INSETS });
    const framing = frameBoard({ ...PORTRAIT, top: 0, bottom: 0, side: 16 });
    const fittedWidth = 390 - 2 * 16;
    expect(framing.fov).toBeGreaterThan(plain.fov);
    expect(halfTan(framing.fov)).toBeCloseTo(halfTan(cameraFovFor(HIGH_POSE, fittedWidth / 432)));
  });

  it('extends the view above the stage when the bottom is covered', () => {
    const framing = frameBoard({ ...PORTRAIT, top: 0, bottom: 100, side: 0 });
    expect(framing.fullHeight).toBe(432 + 100);
    expect(framing.offsetY).toBe(100);
  });

  it('keeps at least part of the stage for the arena when the covers are too large', () => {
    const framing = frameBoard({ ...PORTRAIT, top: 300, bottom: 300, side: 0 });
    const band = 432 * 0.4;
    expect(framing.fullHeight).toBe(432);
    const bandHalfTan = (halfTan(framing.fov) * band) / framing.fullHeight;
    expect(bandHalfTan).toBeCloseTo(halfTan(cameraFovFor(LOW_POSE, 390 / band)));
  });
});
