import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { FINGER_COLORS, fingerFor } from '../../course/fingers';
import { createAssetCache } from '../../game/assetCache';
import { disposeObject } from '../../game/disposal';
import { hash2 } from '../../game/environment/noise';
import { blockLayout, type BlockLayout, type BlockSpot } from './blockRows';

const CORNER_RADIUS = 0.13;
const CORNER_SEGMENTS = 4;
const ROUGHNESS = 0.55;
const GLOW = 0.22;
const FACE_SIZE = 0.84;
const FACE_LIFT = 0.503;
const TEXTURE_SIZE = 128;
const TEXTURE_CENTER = TEXTURE_SIZE / 2;
const TEXTURE_ANISOTROPY = 4;
const CAP_TINT = 0.38;
const WHITE = new THREE.Color(0xffffff);
const CAP_RADIUS = 26;
const INK = '#10142c';
const FONT = '900 92px Nunito';
const LETTER_DROP = 6;
const TILT = 0.09;
const TILT_SEED = 31;
const RISE = { stiffness: 190, damping: 17, stagger: 0.05 };
const SLIDE_SHARPNESS = 12;
const PALETTE = Object.values(FINGER_COLORS);
const SHAPES = createAssetCache<THREE.BufferGeometry>();

interface Block {
  readonly mesh: THREE.Mesh;
  spot: BlockSpot;
  delay: number;
  rise: number;
  speed: number;
}

export class NameBlocks {
  readonly object = new THREE.Group();
  private blocks: Block[] = [];
  private layout: BlockLayout = blockLayout('');

  get size(): BlockLayout {
    return this.layout;
  }

  get surface(): number {
    const rise = Math.min(1, ...this.blocks.map((block) => block.rise));
    return this.layout.height * Math.max(0, rise);
  }

  spell(name: string): void {
    this.layout = blockLayout(name);
    const previous = this.blocks;
    let fresh = 0;
    this.blocks = this.layout.spots.map((spot, index) => {
      const kept = previous[index];
      if (kept?.spot.char === spot.char) return Object.assign(kept, { spot });
      if (kept) disposeBlock(kept);
      return this.createBlock(spot, index, fresh++ * RISE.stagger);
    });
    previous.slice(this.blocks.length).forEach(disposeBlock);
  }

  update(delta: number): void {
    const slide = 1 - Math.exp(-SLIDE_SHARPNESS * delta);
    this.blocks.forEach((block) => {
      raise(block, delta);
      this.place(block, slide);
    });
  }

  settle(): void {
    this.blocks.forEach((block) => {
      block.rise = 1;
      this.place(block, 1);
    });
  }

  dispose(): void {
    disposeObject(this.object);
  }

  private createBlock(spot: BlockSpot, index: number, delay: number): Block {
    const color = blockColor(spot.char);
    const material = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: GLOW,
      roughness: ROUGHNESS,
    });
    const mesh = new THREE.Mesh(blockShape(), material);
    const face = new THREE.Mesh(faceShape(), faceMaterial(spot.char, color));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    face.position.z = FACE_LIFT;
    mesh.add(face);
    mesh.rotation.y = (hash2(index, spot.char.length, TILT_SEED) * 2 - 1) * TILT;
    mesh.position.set(spot.x, -this.layout.size, 0);
    mesh.scale.setScalar(this.layout.size);
    this.object.add(mesh);
    return { mesh, spot, delay, rise: 0, speed: 0 };
  }

  private place({ mesh, spot, rise }: Block, slide: number): void {
    const { size, height } = this.layout;
    mesh.scale.lerp(new THREE.Vector3(size, size, size), slide);
    mesh.position.x += (spot.x - mesh.position.x) * slide;
    mesh.position.y = spot.y + size / 2 - height * (1 - rise);
  }
}

function blockShape(): THREE.BufferGeometry {
  return SHAPES.get('block', () => new RoundedBoxGeometry(1, 1, 1, CORNER_SEGMENTS, CORNER_RADIUS));
}

function faceShape(): THREE.BufferGeometry {
  return SHAPES.get('face', () => new THREE.PlaneGeometry(FACE_SIZE, FACE_SIZE));
}

function raise(block: Block, delta: number): void {
  block.delay -= delta;
  if (block.delay > 0) return;
  const pull = RISE.stiffness * (1 - block.rise) - RISE.damping * block.speed;
  block.speed += pull * delta;
  block.rise += block.speed * delta;
}

function disposeBlock({ mesh }: Block): void {
  disposeObject(mesh);
}

function blockColor(char: string): string {
  const finger = fingerFor(char);
  return finger ? FINGER_COLORS[finger] : PALETTE[char.charCodeAt(0) % PALETTE.length];
}

function faceMaterial(char: string, color: string): THREE.Material {
  const map = new THREE.CanvasTexture(drawFace(char, color));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = TEXTURE_ANISOTROPY;
  return new THREE.MeshStandardMaterial({
    map,
    emissive: WHITE,
    emissiveMap: map,
    emissiveIntensity: GLOW,
    transparent: true,
    roughness: ROUGHNESS,
  });
}

function drawFace(char: string, color: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_SIZE;
  canvas.height = TEXTURE_SIZE;
  const brush = canvas.getContext('2d');
  if (!brush) return canvas;
  brush.fillStyle = new THREE.Color(color).lerp(WHITE, CAP_TINT).getStyle();
  brush.beginPath();
  brush.roundRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE, CAP_RADIUS);
  brush.fill();
  brush.fillStyle = INK;
  brush.font = FONT;
  brush.textAlign = 'center';
  brush.textBaseline = 'middle';
  brush.fillText(char, TEXTURE_CENTER, TEXTURE_CENTER + LETTER_DROP);
  return canvas;
}

export function loadBlockFont(name: string): Promise<unknown> {
  return document.fonts.load(FONT, name.toUpperCase());
}
