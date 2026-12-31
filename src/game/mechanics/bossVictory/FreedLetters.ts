import * as THREE from 'three';
import { easeOutCubic } from '../../effects/easing';
import { letterTexture } from './letterTexture';

export const LETTER_STAGGER_SECONDS = 0.07;

const LETTER_FLIGHT_SECONDS = 1;
const LETTER_SIZE = 0.62;
const LETTER_GAP = 0.7;
const ARCH = { height: 3, rise: 0.65, depth: 0.4 };
const FLIGHT_LIFT = 3;
const BOB = { speed: 3, height: 0.07, phase: 0.7 };

interface Letter {
  readonly sprite: THREE.Sprite;
  readonly home: THREE.Vector3;
  readonly delay: number;
}

export class FreedLetters {
  readonly object = new THREE.Group();
  private readonly letters: readonly Letter[];
  private age = 0;

  constructor(
    keys: string,
    private readonly from: THREE.Vector3,
  ) {
    const all = [...keys];
    this.letters = all.map((key, index) => createLetter(key, index, all.length));
    this.object.add(...this.letters.map(({ sprite }) => sprite));
    this.update(0);
  }

  update(delta: number): void {
    this.age += delta;
    this.letters.forEach((letter, index) => this.move(letter, index));
  }

  private move({ sprite, home, delay }: Letter, index: number): void {
    const progress = THREE.MathUtils.clamp((this.age - delay) / LETTER_FLIGHT_SECONDS, 0, 1);
    const eased = easeOutCubic(progress);
    sprite.visible = progress > 0;
    sprite.position.lerpVectors(this.from, home, eased);
    sprite.position.y += Math.sin(eased * Math.PI) * FLIGHT_LIFT;
    sprite.position.y += Math.sin(this.age * BOB.speed + index * BOB.phase) * BOB.height * eased;
    sprite.scale.setScalar(LETTER_SIZE * eased);
  }
}

function createLetter(key: string, index: number, count: number): Letter {
  const map = letterTexture(key.toUpperCase());
  const material = new THREE.SpriteMaterial({ map, depthTest: false, fog: false });
  return {
    sprite: new THREE.Sprite(material),
    home: placeOnArch(index, count),
    delay: index * LETTER_STAGGER_SECONDS,
  };
}

function placeOnArch(index: number, count: number): THREE.Vector3 {
  const middle = (count - 1) / 2;
  const offset = index - middle;
  const share = middle === 0 ? 0 : offset / middle;
  return new THREE.Vector3(
    offset * LETTER_GAP,
    ARCH.height + ARCH.rise * (1 - share * share),
    ARCH.depth,
  );
}
