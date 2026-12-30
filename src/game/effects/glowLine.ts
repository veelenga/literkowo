import * as THREE from 'three';

export type GlowLine = THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>;

const POSITION_SIZE = 3;

export function glowLine(points: number, color: THREE.Color): GlowLine {
  const positions = new Float32Array(points * POSITION_SIZE);
  const attribute = new THREE.BufferAttribute(positions, POSITION_SIZE);
  attribute.setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', attribute);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const line = new THREE.Line(geometry, material);
  line.frustumCulled = false;
  return line;
}
