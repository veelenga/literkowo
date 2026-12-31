import * as THREE from 'three';
import { EIGHTH_TURN } from '../../angles';
import { chunkyBlock, type Triple } from '../effects/chunkyGeometry';
import { withLuminance } from '../effects/luminance';
import { merge, paint, type FaceShader } from '../environment/geometry';
import { tones } from '../props';
import type { Piece, PieceShape } from './design';

const SQUARE = 4;
const SPIKE_RADIUS = Math.SQRT1_2;
const CRYSTAL_SIDES = 5;
const CRYSTAL_PROFILE: readonly (readonly [radius: number, height: number])[] = [
  [0, 0],
  [0.36, 0],
  [0.5, 0.62],
  [0, 1],
];
const GLOW_LIGHT = new THREE.Vector3(-0.4, 0.8, 0.45).normalize();
const GLOW_SHADE = 0.55;
const GLOW_LUMINANCE = 1.15;
const NO_OFFSET: Triple = [0, 0, 0];
const GROWS_UPWARD: Record<PieceShape, boolean> = { block: false, spike: true, crystal: true };
const HALF = 0.5;

const UPRIGHT_SHAPES: Record<PieceShape, (size: Triple) => THREE.BufferGeometry> = {
  block: (size) => chunkyBlock(...size),
  spike: ([width, height, depth]) =>
    new THREE.ConeGeometry(SPIKE_RADIUS, 1, SQUARE)
      .rotateY(EIGHTH_TURN)
      .translate(0, HALF, 0)
      .scale(width, height, depth),
  crystal: ([width, height, depth]) =>
    new THREE.LatheGeometry(
      CRYSTAL_PROFILE.map(([x, y]) => new THREE.Vector2(x, y)),
      CRYSTAL_SIDES,
    ).scale(width, height, depth),
};

export function solidPieces(pieces: readonly Piece[]): Piece[] {
  return pieces.filter((piece) => !piece.glows);
}

export function glowingPieces(pieces: readonly Piece[]): Piece[] {
  return pieces.filter((piece) => piece.glows);
}

export function pieceGeometry(pieces: readonly Piece[]): THREE.BufferGeometry {
  return merge(pieces.map(paintedPiece));
}

export function pieceBox({ shape = 'block', size, position, rotation }: Piece): THREE.Matrix4 {
  const lift = GROWS_UPWARD[shape] ? HALF : 0;
  return placement(position, rotation)
    .scale(new THREE.Vector3(...size))
    .multiply(new THREE.Matrix4().makeTranslation(0, lift, 0));
}

function paintedPiece(piece: Piece, index: number): THREE.BufferGeometry {
  const { shape = 'block', size, position, rotation, glows } = piece;
  const geometry = UPRIGHT_SHAPES[shape](size).applyMatrix4(placement(position, rotation));
  return paint(geometry, glows ? glowing(piece.tones.side) : tones(piece.tones, index));
}

function placement(position: Triple = NO_OFFSET, rotation: Triple = NO_OFFSET): THREE.Matrix4 {
  return new THREE.Matrix4()
    .makeRotationFromEuler(new THREE.Euler(...rotation))
    .setPosition(...position);
}

function glowing(hex: number): FaceShader {
  const glow = withLuminance(new THREE.Color(hex), GLOW_LUMINANCE);
  return (_, normal) =>
    glow
      .clone()
      .multiplyScalar(GLOW_SHADE + (1 - GLOW_SHADE) * Math.max(0, normal.dot(GLOW_LIGHT)));
}
