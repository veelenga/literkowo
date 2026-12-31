import type { Triple } from '../effects/chunkyGeometry';
import type { FaceSpec } from '../effects/GlowingFace';
import type { Tones } from '../props';

export type PieceShape = 'block' | 'spike' | 'crystal';

export interface Piece {
  readonly shape?: PieceShape;
  readonly size: Triple;
  readonly position?: Triple;
  readonly rotation?: Triple;
  readonly tones: Tones;
  readonly glows?: boolean;
}

interface Sway {
  readonly axis: 'x' | 'y' | 'z';
  readonly angle: number;
  readonly pace: number;
  readonly phase: number;
}

export interface Limb {
  readonly joint: Triple;
  readonly pieces: readonly Piece[];
  readonly sways?: readonly Sway[];
  readonly windUp?: Triple;
}

export interface BossDesign {
  readonly id: string;
  readonly accent: number;
  readonly waist: number;
  readonly height: number;
  readonly roughness: number;
  readonly heart: Triple;
  readonly body: readonly Piece[];
  readonly head: Limb;
  readonly face: FaceSpec;
  readonly limbs: readonly Limb[];
  readonly plate: readonly Piece[];
}

export function plain(hex: number): Tones {
  return { top: hex, side: hex };
}

export function onBothSides(pieces: readonly Piece[]): Piece[] {
  return [...pieces, ...pieces.map(mirroredPiece)];
}

export function limbPair(limb: Limb): Limb[] {
  return [limb, mirroredLimb(limb)];
}

function mirroredLimb(limb: Limb): Limb {
  return {
    joint: mirrored(limb.joint),
    pieces: limb.pieces.map(mirroredPiece),
    sways: limb.sways?.map((sway) => ({
      ...sway,
      angle: sway.axis === 'x' ? sway.angle : -sway.angle,
      phase: sway.axis === 'x' ? sway.phase + Math.PI : sway.phase,
    })),
    windUp: limb.windUp && turned(limb.windUp),
  };
}

function mirroredPiece(piece: Piece): Piece {
  return {
    ...piece,
    position: piece.position && mirrored(piece.position),
    rotation: piece.rotation && turned(piece.rotation),
  };
}

function mirrored([x, y, z]: Triple): Triple {
  return [-x, y, z];
}

function turned([x, y, z]: Triple): Triple {
  return [x, -y, -z];
}
