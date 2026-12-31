import * as THREE from 'three';

const SIZE = 128;
const KEYCAP = { inset: 8, radius: 26, lip: 12 };
const FACE_COLOR = '#ffd23f';
const LIP_COLOR = '#c98412';
const LETTER_COLOR = '#3a2408';
const FONT = `900 72px Nunito, sans-serif`;
const LETTER_DROP = 4;

export function letterTexture(letter: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext('2d');
  if (context) drawKeycap(context, letter);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function drawKeycap(context: CanvasRenderingContext2D, letter: string): void {
  const { inset, radius, lip } = KEYCAP;
  const width = SIZE - inset * 2;
  fillRounded(context, LIP_COLOR, [inset, inset + lip, width, width - lip], radius);
  fillRounded(context, FACE_COLOR, [inset, inset, width, width - lip], radius);
  context.fillStyle = LETTER_COLOR;
  context.font = FONT;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(letter, SIZE / 2, SIZE / 2 - lip / 2 + LETTER_DROP);
}

function fillRounded(
  context: CanvasRenderingContext2D,
  color: string,
  [x, y, width, height]: readonly [number, number, number, number],
  radius: number,
): void {
  context.fillStyle = color;
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fill();
}
