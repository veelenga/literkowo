// @vitest-environment jsdom
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { ThemeId } from '../course/catalog';
import { levelWordRules } from '../course/wordRules';
import { EVEN_WEIGHTS } from '../course/WordSource';
import { randomFrom } from '../random';
import { requireLevel } from '../testing/levels';
import { BOSS_SPAWN_RADIUS, NO_INSETS } from './board';
import { Boss } from './Boss';
import { bossDesign } from './bosses';
import { CAMERA_INTRO_SECONDS, CameraRig } from './CameraRig';
import { SpawnScript } from './SpawnScript';
import { isMesh } from './threeGuards';

const THEMES: readonly ThemeId[] = ['meadow', 'forest', 'mountains', 'cave', 'island'];
const VIEWPORTS = [
  { width: 1994, height: 1080 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
];
const ARC_ENDS = [0, 1];
const STEP = 1 / 60;
const SETTLE_SECONDS = 2;
const HITS = 8;
const KNOCKBACK = 2.6;
const SPEED_GROWTH = 1.12;
const FRAME_EDGE = 1;

function createBoss(theme: ThemeId, speed = 0): Boss {
  return new Boss(document.createElement('div'), speed, bossDesign(theme), () => 'kotek', HITS + 1);
}

function run(boss: Boss, seconds: number): void {
  const { camera } = new CameraRig();
  for (let time = 0; time < seconds; time += STEP) boss.update(STEP, time, camera.position);
}

function bossAngle(roll: number): number {
  const rules = levelWordRules(requireLevel('las-16'), 'pl');
  const random = randomFrom(() => roll);
  const setup = { language: 'pl', random, weights: EVEN_WEIGHTS, seeded: true } as const;
  return new SpawnScript(setup, rules).bossAngle();
}

function placeAt(boss: Boss, angle: number): void {
  boss.object.position.set(Math.cos(angle), 0, Math.sin(angle)).multiplyScalar(BOSS_SPAWN_RADIUS);
}

function widestPoint(boss: Boss, camera: THREE.Camera): number {
  const point = new THREE.Vector3();
  let widest = 0;
  boss.object.updateWorldMatrix(true, true);
  boss.object.traverse((part) => {
    if (!isMesh(part) || !part.castShadow) return;
    const corners = part.geometry.getAttribute('position');
    for (let index = 0; index < corners.count; index += 1) {
      point.fromBufferAttribute(corners, index).applyMatrix4(part.matrixWorld).project(camera);
      widest = Math.max(widest, Math.abs(point.x));
    }
  });
  return widest;
}

describe('Boss', () => {
  it.each(THEMES)('keeps the whole %s boss on the screen where it spawns', (theme) => {
    const boss = createBoss(theme);
    for (const viewport of VIEWPORTS) {
      const rig = new CameraRig();
      rig.fit(viewport, NO_INSETS);
      rig.update(CAMERA_INTRO_SECONDS, 0);
      rig.camera.updateMatrixWorld();
      for (const roll of ARC_ENDS) {
        placeAt(boss, bossAngle(roll));
        run(boss, STEP);
        expect(widestPoint(boss, rig.camera)).toBeLessThan(FRAME_EDGE);
      }
    }
  });

  it('is never knocked past its spawn distance by fast typing', () => {
    const boss = createBoss('forest');
    placeAt(boss, bossAngle(0));
    for (let hit = 0; hit < HITS; hit += 1) {
      boss.takeHit();
      run(boss, STEP);
      expect(boss.distanceToCenter).toBeLessThanOrEqual(BOSS_SPAWN_RADIUS + STEP);
    }
    run(boss, SETTLE_SECONDS);
    expect(boss.distanceToCenter).toBeCloseTo(BOSS_SPAWN_RADIUS);
  });

  it('waits at the edge for as long as the walk back would take', () => {
    const speed = 1;
    const boss = createBoss('forest', speed);
    placeAt(boss, bossAngle(0));
    for (let hit = 0; hit < HITS; hit += 1) boss.takeHit();
    const walkBack = (HITS * KNOCKBACK) / (speed * SPEED_GROWTH ** HITS);
    run(boss, walkBack - 1);
    expect(boss.distanceToCenter).toBeCloseTo(BOSS_SPAWN_RADIUS);
    run(boss, 2);
    expect(boss.distanceToCenter).toBeLessThan(BOSS_SPAWN_RADIUS - 1);
  });
});
