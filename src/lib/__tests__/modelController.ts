import * as THREE from 'three';
import { ModelData } from '../modelDataParser';
import { MeshRenderData } from '../modelRenderer';
import { createMeshController, createModelController, getCurrentFrame } from '../modelController';

// Equal frame counts: three's morph texture cache keys on count alone, so this is the case it fails to evict
const sequenceFrames = [2, 2];

const createModelData = (): ModelData =>
  ({
    sequences: sequenceFrames.map((numFrames, i) => ({
      label: `sequence${i}`,
      fps: 30,
      numFrames
    }))
  }) as ModelData;

const createMeshRenderData = (): MeshRenderData => ({
  uvMap: new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0, 0, 0]), 2),
  geometryBuffers: sequenceFrames.map(numFrames =>
    Array.from({ length: numFrames }, () => new THREE.BufferAttribute(new Float32Array(9), 3))
  )
});

const createMesh = (): THREE.Mesh => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));

  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
};

describe('test mesh controller', () => {
  test('should start an animation without throwing', () => {
    const mesh = createMesh();
    const controller = createMeshController(mesh, createMeshRenderData(), createModelData());

    expect(() => controller.setAnimation(0)).not.toThrow();
  });

  test('should expose a morph target dictionary matching the animation clip names', () => {
    const mesh = createMesh();

    createMeshController(mesh, createMeshRenderData(), createModelData());

    expect(mesh.morphTargetDictionary).toBeDefined();
    expect(mesh.morphTargetDictionary!['0']).toBe(0);
    expect(mesh.morphTargetDictionary!['1']).toBe(1);
  });

  test('should dispose the geometry on every animation switch to evict the morph texture cache', () => {
    const mesh = createMesh();
    const controller = createMeshController(mesh, createMeshRenderData(), createModelData());
    const onDispose = jest.fn();

    mesh.geometry.addEventListener('dispose', onDispose);

    controller.setAnimation(0);
    controller.setAnimation(1);

    expect(onDispose).toHaveBeenCalledTimes(2);
  });

  test('should switch between animations without throwing', () => {
    const mesh = createMesh();
    const controller = createMeshController(mesh, createMeshRenderData(), createModelData());

    controller.setAnimation(0);

    expect(() => controller.setAnimation(1)).not.toThrow();
  });

  test.each([
    [2, 0.02],
    [0.5, 0.005]
  ])('should play %fx as fast as normal speed', (rate, expectedTime) => {
    const controller = createMeshController(createMesh(), createMeshRenderData(), createModelData());

    controller.setAnimation(0);
    controller.setPlaybackRate(rate);
    controller.update(0.01);

    expect(controller.getCurrentTime()).toBeCloseTo(expectedTime);
  });
});

test.each([10, 12, 15, 16, 24, 30])('should read back every frame set at %i fps', fps => {
  for (let numFrames = 1; numFrames <= 151; numFrames++) {
    const duration = numFrames / fps;

    for (let frame = 0; frame < numFrames; frame++) {
      // The time `setFrame` gives the animation for this frame
      expect(getCurrentFrame((duration / numFrames) * frame, fps, numFrames)).toBe(frame);
    }
  }
});

test('should keep a frame past the end on the last frame', () => {
  const modelData = {
    ...createModelData(),
    sequences: [{ label: 'sequence', fps: 30, numFrames: 5, bbmin: [0, 0, 0], bbmax: [0, 0, 0] }],
    bodyParts: [{}]
  } as unknown as ModelData;
  const meshRenderData: MeshRenderData = {
    ...createMeshRenderData(),
    geometryBuffers: [Array.from({ length: 5 }, () => new THREE.BufferAttribute(new Float32Array(9), 3))]
  };
  const controller = createModelController([[[createMesh()]]], [[[meshRenderData]]], modelData, new THREE.Group());

  controller.setPause(true);

  expect(controller.setFrame(5).frame).toBe(4);
});

test('should switch chrome normals together with the sequence', () => {
  const normalBuffers = sequenceFrames.map(numFrames =>
    Array.from({ length: numFrames }, () => new THREE.BufferAttribute(new Float32Array(9), 3))
  );
  const mesh = createMesh();
  const controller = createMeshController(mesh, { ...createMeshRenderData(), normalBuffers }, createModelData());

  controller.setAnimation(1);

  expect(mesh.geometry.morphAttributes.normal).toBe(normalBuffers[1]);
});

test('should leave meshes without chrome without normal morphs', () => {
  const mesh = createMesh();
  const controller = createMeshController(mesh, createMeshRenderData(), createModelData());

  controller.setAnimation(1);

  expect(mesh.geometry.morphAttributes.normal).toBeUndefined();
});
