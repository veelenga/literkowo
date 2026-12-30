import * as THREE from 'three';
import { glowSprite } from '../../effects/glowAssets';
import { glowLine, type GlowLine } from '../../effects/glowLine';
import { withLuminance, WHITE } from '../../effects/luminance';

const STRANDS = 2;
const SEGMENTS = 8;
const POINTS = SEGMENTS + 1;
const JITTER = 0.18;
const LIFETIME = 0.3;
const CORE_LUMINANCE = 3.5;
const STRAND_LUMINANCE = 2;
const CORE_WHITENESS = 0.6;
const FLASH_SIZE = 1.6;
const FLASH_LUMINANCE = 2.5;

export class ZapBolt {
  readonly object = new THREE.Group();
  private readonly strands: GlowLine[];
  private readonly flash: THREE.Sprite;
  private age = LIFETIME;

  constructor(color: THREE.ColorRepresentation) {
    const base = new THREE.Color(color);
    this.strands = Array.from({ length: STRANDS }, (_, index) =>
      glowLine(
        POINTS,
        index === 0 ? coreColor(base) : withLuminance(base.clone(), STRAND_LUMINANCE),
      ),
    );
    this.flash = glowSprite({
      color: withLuminance(base.clone().lerp(WHITE, CORE_WHITENESS), FLASH_LUMINANCE),
    });
    this.object.add(...this.strands, this.flash);
    this.object.visible = false;
  }

  strike(from: THREE.Vector3, to: THREE.Vector3): void {
    this.strands.forEach((strand, index) =>
      traceStrand(strand, from, to, index === 0 ? JITTER / 2 : JITTER),
    );
    this.flash.position.copy(to);
    this.age = 0;
    this.object.visible = true;
    this.fade();
  }

  update(delta: number): void {
    if (!this.object.visible) return;
    this.age += delta;
    if (this.age >= LIFETIME) {
      this.object.visible = false;
      return;
    }
    this.fade();
  }

  private fade(): void {
    const remaining = 1 - this.age / LIFETIME;
    this.strands.forEach((strand) => (strand.material.opacity = remaining));
    this.flash.material.opacity = remaining * remaining;
    this.flash.scale.setScalar(FLASH_SIZE * (2 - remaining));
  }
}

function traceStrand(
  strand: GlowLine,
  from: THREE.Vector3,
  to: THREE.Vector3,
  jitter: number,
): void {
  const positions = strand.geometry.getAttribute('position');
  const point = new THREE.Vector3();
  for (let index = 0; index <= SEGMENTS; index += 1) {
    const progress = index / SEGMENTS;
    const sway = Math.sin(progress * Math.PI) * jitter;
    point.lerpVectors(from, to, progress);
    point.x += THREE.MathUtils.randFloatSpread(sway * 2);
    point.y += THREE.MathUtils.randFloatSpread(sway * 2);
    point.z += THREE.MathUtils.randFloatSpread(sway * 2);
    positions.setXYZ(index, point.x, point.y, point.z);
  }
  positions.needsUpdate = true;
}

function coreColor(color: THREE.Color): THREE.Color {
  return withLuminance(color.clone().lerp(WHITE, CORE_WHITENESS), CORE_LUMINANCE);
}
