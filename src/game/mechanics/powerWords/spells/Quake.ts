import * as THREE from 'three';
import { FULL_TURN } from '../../../../angles';
import {
  GROUND_RING_LIFT,
  groundRing,
  PulsePool,
  type PulseSettings,
} from '../../../effects/PulsePool';
import { Knockback } from '../../Knockback';
import { Motes, type MoteStyle } from '../effects/Motes';
import { SceneSpell, type SpellContext } from './Spell';

export const KNOCKBACK = 3;
export const QUAKE_SHAKE = { strength: 0.55, seconds: 0.6 };

const KNOCKBACK_SPEED = 14;
const DUST_COLOR = 0xd9b98c;
const DUST: MoteStyle = {
  color: DUST_COLOR,
  size: 1.4,
  lifetime: 1.7,
  gravity: -4,
  drag: 2,
  opacity: 0.85,
};
const DUST_COUNT = 96;
const DUST_RADIUS = 1.3;
const DUST_HEIGHT = 0.15;
const DUST_SPEED = { min: 5, max: 9 };
const DUST_RISE = { min: 1, max: 3 };
const WAVE: PulseSettings = {
  poolSize: 1,
  duration: 1.4,
  startScale: 1,
  endScale: 22,
  groundLift: GROUND_RING_LIFT,
};
const WAVE_COLOR = new THREE.Color(DUST_COLOR);

export class QuakeSpell extends SceneSpell {
  private readonly knockback = new Knockback(KNOCKBACK_SPEED, (enemy) => this.isOnBoard(enemy));
  private readonly dust = new Motes(DUST_COUNT, DUST);
  private readonly wave = new PulsePool(WAVE, groundRing);

  constructor(context: SpellContext) {
    super(context);
    this.root.add(this.dust.points, this.wave.group);
  }

  get dustCount(): number {
    return this.dust.liveCount;
  }

  cast(): void {
    this.knockback.push(this.bystanders, KNOCKBACK);
    this.context.shakeCamera(QUAKE_SHAKE.strength, QUAKE_SHAKE.seconds);
    this.wave.play(this.heroPosition, WAVE_COLOR);
    this.raiseDust();
  }

  update(delta: number): void {
    this.knockback.update(delta);
    this.dust.update(delta);
    this.wave.update(delta);
  }

  private raiseDust(): void {
    const origin = new THREE.Vector3();
    const velocity = new THREE.Vector3();
    for (let index = 0; index < DUST_COUNT; index += 1) {
      const angle = (index / DUST_COUNT) * FULL_TURN;
      const speed = THREE.MathUtils.randFloat(DUST_SPEED.min, DUST_SPEED.max);
      origin
        .set(Math.cos(angle) * DUST_RADIUS, DUST_HEIGHT, Math.sin(angle) * DUST_RADIUS)
        .add(this.heroPosition);
      velocity.set(
        Math.cos(angle) * speed,
        THREE.MathUtils.randFloat(DUST_RISE.min, DUST_RISE.max),
        Math.sin(angle) * speed,
      );
      this.dust.spawn(origin, velocity);
    }
  }
}
