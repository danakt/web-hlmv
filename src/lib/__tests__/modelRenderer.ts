import * as fs from 'fs';
import * as path from 'path';
import * as THREE from 'three';
import { mat4 } from 'gl-matrix';
import { parseModel } from '../modelDataParser';
import { NF_ADDITIVE, NF_CHROME } from '../../const/constants';
import {
  applyBoneRotations,
  createContainer,
  createMesh,
  disposeContainer,
  prepareRenderData
} from '../modelRenderer';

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

describe('chrome normals', () => {
  const load = (name: string) =>
    parseModel(fs.readFileSync(path.resolve(__dirname, '../../__mock__', name)).buffer as ArrayBuffer);

  test('applyBoneRotations rotates by the bone and ignores its translation', () => {
    const transform = mat4.create();
    mat4.fromZRotation(transform, Math.PI / 2);
    transform[12] = 100;

    const result = applyBoneRotations(new Float32Array([1, 0, 0]), new Int16Array([0]), new Uint8Array([0]), [
      transform
    ]);

    expect(result[0]).toBeCloseTo(0, 6);
    expect(result[1]).toBeCloseTo(1, 6);
    expect(result[2]).toBeCloseTo(0, 6);
  });

  test('applyBoneRotations returns unit normals', () => {
    const transform = mat4.create();
    mat4.fromScaling(transform, [3, 3, 3]);

    const result = applyBoneRotations(new Float32Array([0, 2, 0]), new Int16Array([0]), new Uint8Array([0]), [
      transform
    ]);

    expect(Math.hypot(result[0], result[1], result[2])).toBeCloseTo(1, 6);
  });

  test('a zero normal stays finite', () => {
    const result = applyBoneRotations(new Float32Array([0, 0, 0]), new Int16Array([0]), new Uint8Array([0]), [
      mat4.create()
    ]);

    expect([...result].every(Number.isFinite)).toBe(true);
  });

  test('parses one normal per numNorms', () => {
    const modelData = load('v_deagle.mdl');

    modelData.subModels.forEach((bodyPart, b) =>
      bodyPart.forEach((subModel, s) => {
        expect(modelData.normals[b][s].length).toBe(subModel.numNorms * 3);
        expect(modelData.normBoneBuffer[b][s].length).toBe(subModel.numNorms);
      })
    );
  });

  test('only the chrome mesh gets normals, frame for frame', () => {
    const modelData = load('v_deagle.mdl');
    const renderData = prepareRenderData(modelData);
    const withNormals: string[] = [];

    renderData.forEach((bodyPart, b) =>
      bodyPart.forEach((subModel, s) =>
        subModel.forEach((mesh, m) => {
          const texture = modelData.textures[modelData.skinRef[modelData.meshes[b][s][m].skinRef]];

          if (mesh.normalBuffers) {
            withNormals.push(texture.name);
            expect(mesh.normalBuffers.map(frames => frames.length)).toEqual(
              mesh.geometryBuffers.map(frames => frames.length)
            );
            expect(mesh.normalBuffers[0][0].count).toBe(mesh.geometryBuffers[0][0].count);
          }
        })
      )
    );

    expect(new Set(withNormals)).toEqual(new Set(['deagle_reference_ex.bmp']));
  });

  test('a model without chrome gets no normals', () => {
    const renderData = prepareRenderData(load('v_knife.mdl'));

    expect(renderData.flat(2).some(mesh => mesh.normalBuffers)).toBe(false);
  });
});

describe('materials by texture flags', () => {
  const position = () => new THREE.BufferAttribute(new Float32Array(9), 3);
  const uv = () => new THREE.BufferAttribute(new Float32Array(6), 2);

  test('a plain texture uses a basic material', () => {
    const mesh = createMesh(position(), uv(), new THREE.Texture());

    expect(mesh.material).toBeInstanceOf(THREE.MeshBasicMaterial);
    expect((mesh.material as THREE.Material).blending).toBe(THREE.NormalBlending);
  });

  test('chrome maps the texture by normals', () => {
    const texture = new THREE.Texture();
    const normal = position();
    const mesh = createMesh(position(), uv(), texture, NF_CHROME, normal);
    const material = mesh.material as THREE.MeshMatcapMaterial;

    expect(material).toBeInstanceOf(THREE.MeshMatcapMaterial);
    expect(material.matcap).toBe(texture);
    // Compared with HLMV: the engine reads chrome textures upside down relative to three's matcap
    expect(texture.flipY).toBe(false);
    expect(mesh.geometry.getAttribute('normal')).toBe(normal);
  });

  test('additive adds to what is behind', () => {
    const material = createMesh(position(), uv(), new THREE.Texture(), NF_ADDITIVE).material as THREE.Material;

    expect(material.blending).toBe(THREE.AdditiveBlending);
    expect(material.depthWrite).toBe(false);
  });

  test('chrome and additive combine', () => {
    const material = createMesh(position(), uv(), new THREE.Texture(), NF_CHROME | NF_ADDITIVE, position())
      .material as THREE.Material;

    expect(material).toBeInstanceOf(THREE.MeshMatcapMaterial);
    expect(material.blending).toBe(THREE.AdditiveBlending);
  });
});
