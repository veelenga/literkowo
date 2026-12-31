import * as THREE from 'three';
import { createAssetCache } from '../assetCache';
import { easeOutCubic } from '../effects/easing';
import { GlowingFace } from '../effects/GlowingFace';
import type { BossDesign, Limb, Piece } from './design';
import { glowingPieces, pieceBox, pieceGeometry, solidPieces } from './pieces';

const IDLE_PACE = 1;
const PACE_PER_SPEED = 1.6;
const SLAM_RATE = 7;
const NO_TURN = [0, 0, 0] as const;
const BODY = 'body';
const PLATE = 'plate';

export interface Debris {
  readonly box: THREE.Matrix4;
  readonly color: number;
}

interface Joint {
  readonly limb: Limb;
  readonly group: THREE.Group;
}

const geometries = createAssetCache<THREE.BufferGeometry>();
const glowMaterials = createAssetCache<THREE.MeshBasicMaterial>();

export function bossBodyGeometry({ id, body }: BossDesign): THREE.BufferGeometry {
  return geometryOf(id, BODY, solidPieces(body));
}

export function bossPlateGeometry({ id, plate }: BossDesign): THREE.BufferGeometry {
  return geometryOf(id, PLATE, plate);
}

function geometryOf(id: string, part: string, pieces: readonly Piece[]): THREE.BufferGeometry {
  return geometries.get(`${id}:${part}`, () => pieceGeometry(pieces));
}

function glowMaterial(): THREE.MeshBasicMaterial {
  return glowMaterials.get('glow', () => new THREE.MeshBasicMaterial({ vertexColors: true }));
}

function debrisOf(group: THREE.Object3D, pieces: readonly Piece[]): Debris[] {
  return pieces.map((piece) => ({
    box: pieceBox(piece).premultiply(group.matrixWorld),
    color: piece.tones.side,
  }));
}

export class BossModel {
  readonly group = new THREE.Group();
  readonly face: GlowingFace;
  private readonly joints: readonly Joint[];
  private stride = 0;
  private windUpSeconds = 0;
  private windUpAge = Number.POSITIVE_INFINITY;

  constructor(
    private readonly design: BossDesign,
    private readonly skin: THREE.Material,
  ) {
    this.addGlow(this.group, BODY, design.body);
    this.joints = [design.head, ...design.limbs].map((limb, index) =>
      this.attach(limb, `limb-${index}`),
    );
    this.face = new GlowingFace(design.face);
    this.joints[0].group.add(this.face.group);
    this.pose();
  }

  windUp(seconds: number): void {
    this.windUpSeconds = seconds;
    this.windUpAge = 0;
  }

  update(delta: number, speed: number, moves: boolean): void {
    this.face.update(delta);
    this.windUpAge += delta;
    if (moves) this.stride += (IDLE_PACE + speed * PACE_PER_SPEED) * delta;
    this.pose();
  }

  debris(): Debris[] {
    this.group.updateWorldMatrix(true, true);
    return [
      ...debrisOf(this.group, this.design.body),
      ...this.joints.flatMap(({ group, limb }) => debrisOf(group, limb.pieces)),
    ];
  }

  private get tension(): number {
    const overrun = this.windUpAge - this.windUpSeconds;
    if (overrun > 0) return Math.max(0, 1 - overrun * SLAM_RATE);
    return easeOutCubic(this.windUpAge / this.windUpSeconds);
  }

  private pose(): void {
    const { tension, stride } = this;
    for (const { limb, group } of this.joints) {
      const [x, y, z] = limb.windUp ?? NO_TURN;
      group.rotation.set(x * tension, y * tension, z * tension);
      for (const { axis, angle, pace, phase } of limb.sways ?? [])
        group.rotation[axis] += Math.sin(stride * pace + phase) * angle * (1 - tension);
    }
  }

  private attach(limb: Limb, part: string): Joint {
    const group = new THREE.Group();
    group.position.set(...limb.joint);
    this.addSolid(group, part, limb.pieces);
    this.addGlow(group, part, limb.pieces);
    this.group.add(group);
    return { limb, group };
  }

  private addSolid(group: THREE.Group, part: string, pieces: readonly Piece[]): void {
    const solid = solidPieces(pieces);
    if (solid.length === 0) return;
    const mesh = new THREE.Mesh(geometryOf(this.design.id, part, solid), this.skin);
    mesh.castShadow = true;
    group.add(mesh);
  }

  private addGlow(group: THREE.Group, part: string, pieces: readonly Piece[]): void {
    const glowing = glowingPieces(pieces);
    if (glowing.length === 0) return;
    const geometry = geometryOf(this.design.id, `${part}-glow`, glowing);
    group.add(new THREE.Mesh(geometry, glowMaterial()));
  }
}
