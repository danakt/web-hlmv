import * as THREE from 'three';
import { createContainer, createMesh, disposeContainer } from '../modelRenderer';

describe('test model renderer', () => {
  test('should build geometry with position and uv attributes', () => {
    const mesh = createMesh(
      new THREE.BufferAttribute(new Float32Array(9), 3),
      new THREE.BufferAttribute(new Float32Array(6), 2),
      new THREE.Texture()
    );

    const geometry = mesh.geometry as THREE.BufferGeometry;

    expect(geometry.getAttribute('position')).toBeDefined();
    expect(geometry.getAttribute('uv')).toBeDefined();
  });
});

describe('disposeContainer', () => {
  test('should free the geometry, material and texture of every mesh', () => {
    const texture = new THREE.Texture();
    const meshes = [0, 1].map(() => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));

      return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture }));
    });
    const container = createContainer([[meshes]]);
    const disposed: string[] = [];

    meshes.forEach((mesh, i) => {
      mesh.geometry.addEventListener('dispose', () => disposed.push(`geometry${i}`));
      (mesh.material as THREE.Material).addEventListener('dispose', () => disposed.push(`material${i}`));
    });
    texture.addEventListener('dispose', () => disposed.push('texture'));

    disposeContainer(container);

    expect(disposed).toEqual(expect.arrayContaining(['geometry0', 'geometry1', 'material0', 'material1', 'texture']));
  });
});
