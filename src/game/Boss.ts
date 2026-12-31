import * as THREE from 'three';
import { BOSS_SPAWN_RADIUS } from './board';
import type { BossDesign } from './bosses/design';
import { bossBodyGeometry, BossModel, bossPlateGeometry, type Debris } from './bosses/BossModel';
import { Enemy, type EnemyBody, type EnemyLook } from './Enemy';
import { BossArmor } from './effects/BossArmor';
import { BossAura } from './effects/BossAura';
import { chunkyGem } from './effects/chunkyGeometry';
import { STILL } from './effects/enemyStyles';
import { createAssetCache } from './assetCache';
import type { EnemyShape } from './themes';

export const BOSS_SCALE = 2.4;
export const MINI_BOSS_SCALE = 1.7;
const LABEL_GAP = 0.3;
const KNOCKBACK = 2.6;
const RESET_DISTANCE = 9;
const SPEED_GROWTH = 1.12;
const HEART_SHAPE: EnemyShape = 'crystal';
const HEART = { radius: 0.15, height: 0.3 };
const SKIN_GLOW = 0.05;
const HIT_FLASH_COLOR = new THREE.Color(0xffffff);
const HIT_FLASH_DURATION = 0.28;
const RECOIL_RATE = 9;
const RECOIL_LEAN = 0.35;

const geometries = createAssetCache<THREE.BufferGeometry>();

function heartGeometry(): THREE.BufferGeometry {
  return geometries.get('heart', () => chunkyGem(HEART.radius, HEART.height));
}

function bossBody(design: BossDesign, scale: number): EnemyBody {
  return {
    shell: bossBodyGeometry(design),
    core: heartGeometry(),
    shellShade: SKIN_GLOW,
    shellOpacity: 1,
    shellRoughness: design.roughness,
    shellPainted: true,
    motion: { hoverHeight: design.waist * scale, bob: STILL, facesViewer: true },
    labelHeight: design.height * scale + LABEL_GAP,
    sparkCount: 0,
    hasTrail: false,
  };
}

function bossLook({ accent }: BossDesign, scale: number): EnemyLook {
  return { shape: HEART_SHAPE, colors: [accent], scale };
}

export class Boss extends Enemy {
  private wordsLeft: number;
  private readonly model: BossModel;
  private readonly armor: BossArmor;
  private readonly aura: BossAura;
  private recoilLeft = 0;
  private pushedPastView = 0;

  constructor(
    label: HTMLElement,
    speed: number,
    private readonly design: BossDesign,
    private readonly nextWord: () => string,
    private readonly hitsNeeded: number,
    private readonly scale = BOSS_SCALE,
  ) {
    super(nextWord(), label, speed, bossLook(design, scale), bossBody(design, scale));
    this.wordsLeft = hitsNeeded;
    this.model = new BossModel(design, this.body.material);
    this.armor = new BossArmor(bossPlateGeometry(design), this.body.material);
    this.aura = new BossAura(this.color);
    this.core.position.set(...design.heart);
    this.body.add(this.core, this.model.group);
    this.rig.add(this.armor.group);
    this.object.add(this.aura.points);
    this.label.classList.add('is-boss');
  }

  get health(): number {
    return this.wordsLeft / this.hitsNeeded;
  }

  get hitsLeft(): number {
    return this.wordsLeft;
  }

  get isDefeated(): boolean {
    return this.wordsLeft <= 0;
  }

  override get burstPosition(): THREE.Vector3 {
    return this.object.position.clone().setY(this.design.waist * this.scale);
  }

  override update(delta: number, elapsed: number, viewer: THREE.Vector3Like): void {
    super.update(delta, elapsed, viewer);
    this.keepFeetDown();
    this.applyRecoil(delta);
    this.stayInView();
    const pace = this.pushedPastView > 0 ? 0 : this.currentSpeed;
    this.model.update(delta, pace, !this.isFrozen);
    this.armor.update(delta, this.health);
    this.aura.update(delta);
  }

  takeHit(): void {
    this.wordsLeft -= 1;
    this.speed *= SPEED_GROWTH;
    this.recoilLeft += KNOCKBACK;
    this.startFlash(HIT_FLASH_COLOR, HIT_FLASH_DURATION);
    this.armor.shed(this.health);
    this.model.face.flare();
    this.startWord();
  }

  windUp(seconds: number): void {
    this.model.windUp(seconds);
  }

  debris(): Debris[] {
    return this.model.debris();
  }

  reset(): void {
    this.recoilLeft = 0;
    this.refreshOutward();
    this.object.position.copy(this.outward).multiplyScalar(RESET_DISTANCE);
    this.startWord();
  }

  private startWord(): void {
    if (this.isDefeated) return;
    this.setWord(this.nextWord());
  }

  private keepFeetDown(): void {
    this.rig.position.y *= this.rig.scale.y / this.scale;
  }

  private stayInView(): void {
    const distance = this.distanceToCenter + this.pushedPastView;
    const shown = Math.min(distance, BOSS_SPAWN_RADIUS);
    this.pushedPastView = distance - shown;
    this.object.position.setLength(shown);
  }

  private applyRecoil(delta: number): void {
    const step = this.recoilLeft * (1 - Math.exp(-RECOIL_RATE * delta));
    this.recoilLeft -= step;
    this.object.position.addScaledVector(this.outward, step);
    const lean = Math.min(1, this.recoilLeft / KNOCKBACK) * RECOIL_LEAN;
    this.rig.rotation.set(this.outward.z * lean, 0, -this.outward.x * lean);
  }
}
