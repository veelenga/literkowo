import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { ThemeId } from '../../course/catalog';
import { bossDesign } from '.';
import { bossBodyGeometry, BossModel } from './BossModel';

const THEMES: readonly ThemeId[] = ['meadow', 'forest', 'mountains', 'cave', 'island'];
const STEP = 1 / 30;
const SPEED = 0.4;
const GROUND_TOLERANCE = 0.08;
const HEIGHT_TOLERANCE = 0.25;
const WIND_UP_SECONDS = 1;

function build(theme: ThemeId) {
  const design = bossDesign(theme);
  const skin = new THREE.MeshStandardMaterial();
  const model = new BossModel(design, skin);
  const whole = new THREE.Group().add(new THREE.Mesh(bossBodyGeometry(design), skin), model.group);
  return { design, model, whole };
}

function poseOf(model: BossModel): number[] {
  return model.group.children.flatMap(({ rotation }) => [rotation.x, rotation.y, rotation.z]);
}

function turnBetween(first: readonly number[], second: readonly number[]): number {
  return Math.max(...first.map((angle, index) => Math.abs(angle - second[index])));
}

describe('boss designs', () => {
  it('gives every world a boss of its own', () => {
    const designs = THEMES.map(bossDesign);
    expect(new Set(designs.map(({ id }) => id)).size).toBe(THEMES.length);
    expect(new Set(designs.map(({ accent }) => accent)).size).toBe(THEMES.length);
  });

  it.each(THEMES)('stands the %s boss on the ground at the height it claims', (theme) => {
    const { design, whole } = build(theme);
    const { min, max } = new THREE.Box3().setFromObject(whole, true);
    expect(Math.abs(min.y + design.waist)).toBeLessThan(GROUND_TOLERANCE);
    expect(Math.abs(max.y + design.waist - design.height)).toBeLessThan(HEIGHT_TOLERANCE);
  });
});

describe('BossModel', () => {
  it.each(THEMES)('moves the limbs of the %s boss only while it is not frozen', (theme) => {
    const { model } = build(theme);
    const start = poseOf(model);
    model.update(STEP, SPEED, false);
    expect(poseOf(model)).toEqual(start);
    model.update(STEP, SPEED, true);
    expect(poseOf(model)).not.toEqual(start);
  });

  it('raises its limbs before a strike and slams them back', () => {
    const { model } = build('mountains');
    const rest = poseOf(model);
    model.windUp(WIND_UP_SECONDS);
    model.update(WIND_UP_SECONDS, SPEED, false);
    expect(turnBetween(poseOf(model), rest)).toBeGreaterThan(1);
    model.update(WIND_UP_SECONDS, SPEED, false);
    expect(poseOf(model)).toEqual(rest);
  });

  it('breaks into one block for every piece of the design', () => {
    const { design, model } = build('forest');
    const pieces = [design.head, ...design.limbs].flatMap((limb) => limb.pieces);
    expect(model.debris()).toHaveLength(design.body.length + pieces.length);
  });
});
