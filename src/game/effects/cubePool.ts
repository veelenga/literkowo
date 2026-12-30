import * as THREE from 'three';

const COLOR_SIZE = 3;

export const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);

export function cubePool<M extends THREE.Material>(
  material: M,
  capacity: number,
): THREE.InstancedMesh<THREE.BoxGeometry, M> {
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, capacity);
  const colors = new Float32Array(capacity * COLOR_SIZE);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(colors, COLOR_SIZE);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.visible = false;
  for (let index = 0; index < capacity; index += 1) mesh.setMatrixAt(index, HIDDEN);
  return mesh;
}
