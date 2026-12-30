import * as THREE from 'three';
import type { Enemy } from '../../Enemy';

const HAND_HEIGHT = 1.2;
const HAND_REACH = 0.35;

type Striking = Pick<Enemy, 'typedLength' | 'isComplete' | 'distanceToCenter'>;

export function strikeTarget<T extends Striking>(enemies: readonly T[]): T | undefined {
  let nearest: T | undefined;
  for (const enemy of enemies) {
    if (!isBeingTyped(enemy)) continue;
    if (!nearest || enemy.distanceToCenter < nearest.distanceToCenter) nearest = enemy;
  }
  return nearest;
}

export function handToward(
  hero: THREE.Object3D,
  target: THREE.Vector3,
  hand: THREE.Vector3,
): THREE.Vector3 {
  hand.set(target.x - hero.position.x, 0, target.z - hero.position.z);
  return reachAlong(hero, hand);
}

export function handAhead(hero: THREE.Object3D, hand: THREE.Vector3): THREE.Vector3 {
  const yaw = hero.rotation.y;
  return reachAlong(hero, hand.set(Math.sin(yaw), 0, Math.cos(yaw)));
}

function reachAlong({ position, scale }: THREE.Object3D, hand: THREE.Vector3): THREE.Vector3 {
  return hand
    .normalize()
    .multiplyScalar(HAND_REACH * scale.y)
    .add(position)
    .setY(position.y + HAND_HEIGHT * scale.y);
}

function isBeingTyped(enemy: Striking): boolean {
  return enemy.typedLength > 0 && !enemy.isComplete;
}
