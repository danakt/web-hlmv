import * as THREE from 'three';
import type * as structs from '../const/structs';
import { mat4 } from 'gl-matrix';
import { ModelData } from './modelDataParser';
import { readFacesData } from './geometryBuilder';
import { calcRotations } from './geometryTransformer';
import { NF_ADDITIVE, NF_CHROME } from '../const/constants';

/**
 * Mesh buffers of each frame of each sequence of the model and mesh UV-maps
 */
export type MeshRenderData = {
  geometryBuffers: THREE.BufferAttribute[][];
  uvMap: THREE.BufferAttribute;
  /** Normals of each frame of each sequence, only for chrome meshes */
  normalBuffers?: THREE.BufferAttribute[][];
};

/**
 * Applies bone transforms to a position array and returns it
 */
export const applyBoneTransforms = (
  vertices: Float32Array,
  vertIndices: Int16Array,
  vertBoneBuffer: Uint8Array,
  boneTransforms: mat4[]
): Float32Array => {
  const posArray = new Float32Array(vertices.length);
  for (let i = 0; i < vertIndices.length; i++) {
    const transform: mat4 = boneTransforms[vertBoneBuffer[vertIndices[i]]];

    // The vec3.transformMat4 function was removed from here, because its use
    // (creation of an additional vector) increased the code performance by
    // 4 times. Instead, it uses manual multiplication.

    const x = vertices[i * 3 + 0];
    const y = vertices[i * 3 + 1];
    const z = vertices[i * 3 + 2];
    const w = transform[3] * x + transform[7] * y + transform[11] * z + transform[15] || 1.0;

    posArray[i * 3 + 0] = (transform[0] * x + transform[4] * y + transform[8] * z + transform[12]) / w;
    posArray[i * 3 + 1] = (transform[1] * x + transform[5] * y + transform[9] * z + transform[13]) / w;
    posArray[i * 3 + 2] = (transform[2] * x + transform[6] * y + transform[10] * z + transform[14]) / w;
  }

  return posArray;
};

/**
 * Rotates normals by their bones and returns them as unit vectors
 */
export const applyBoneRotations = (
  normals: Float32Array,
  normIndices: Int16Array,
  normBoneBuffer: Uint8Array,
  boneTransforms: mat4[]
): Float32Array => {
  const result = new Float32Array(normIndices.length * 3);

  for (let i = 0; i < normIndices.length; i++) {
    const n = normIndices[i];
    const transform = boneTransforms[normBoneBuffer[n]];
    const x = normals[n * 3 + 0];
    const y = normals[n * 3 + 1];
    const z = normals[n * 3 + 2];

    const rx = transform[0] * x + transform[4] * y + transform[8] * z;
    const ry = transform[1] * x + transform[5] * y + transform[9] * z;
    const rz = transform[2] * x + transform[6] * y + transform[10] * z;
    const length = Math.hypot(rx, ry, rz) || 1;

    result[i * 3 + 0] = rx / length;
    result[i * 3 + 1] = ry / length;
    result[i * 3 + 2] = rz / length;
  }

  return result;
};

/**
 * Returns generated mesh buffers and UV-maps of each frame of each sequence of
 * the model
 * @param modelData Model data
 */
export const prepareRenderData = (modelData: ModelData): MeshRenderData[][][] => {
  const renderData: MeshRenderData[][][] = [];

  for (let bodyPartIndex = 0; bodyPartIndex < modelData.bodyParts.length; bodyPartIndex++) {
    renderData[bodyPartIndex] = [];

    for (let subModelIndex = 0; subModelIndex < modelData.subModels[bodyPartIndex].length; subModelIndex++) {
      renderData[bodyPartIndex][subModelIndex] = [];

      for (let meshIndex = 0; meshIndex < modelData.meshes[bodyPartIndex][subModelIndex].length; meshIndex++) {
        const textureIndex = modelData.skinRef[modelData.meshes[bodyPartIndex][subModelIndex][meshIndex].skinRef];

        // Unpack faces of the mesh
        const { vertices, uv, indices, normIndices } = readFacesData(
          modelData.triangles[bodyPartIndex][subModelIndex][meshIndex],
          modelData.vertices[bodyPartIndex][subModelIndex],
          modelData.textures[textureIndex]
        );
        const isChrome = (modelData.textures[textureIndex].flags & NF_CHROME) !== 0;

        // Buffers of each frame of each sequence
        const geometryBuffers: THREE.BufferAttribute[][] = [];
        const normalBuffers: THREE.BufferAttribute[][] = [];

        modelData.sequences.forEach((sequence, sequenceIndex) => {
          geometryBuffers[sequenceIndex] = [];
          normalBuffers[sequenceIndex] = [];

          for (let frame = 0; frame < sequence.numFrames; frame++) {
            const boneTransforms = calcRotations(modelData, sequenceIndex, frame);
            const transformedVertices = applyBoneTransforms(
              vertices,
              indices,
              modelData.vertBoneBuffer[bodyPartIndex][subModelIndex],
              boneTransforms
            );

            geometryBuffers[sequenceIndex].push(new THREE.BufferAttribute(transformedVertices, 3));

            if (isChrome) {
              const transformedNormals = applyBoneRotations(
                modelData.normals[bodyPartIndex][subModelIndex],
                normIndices,
                modelData.normBoneBuffer[bodyPartIndex][subModelIndex],
                boneTransforms
              );

              normalBuffers[sequenceIndex].push(new THREE.BufferAttribute(transformedNormals, 3));
            }
          }
        });

        renderData[bodyPartIndex][subModelIndex].push({
          uvMap: new THREE.BufferAttribute(uv, 2),
          geometryBuffers,
          ...(isChrome && { normalBuffers })
        });
      }
    }
  }

  return renderData;
};

/**
 * Creates model mesh
 */
export const createMesh = (
  geometryBuffer: THREE.BufferAttribute,
  uvMap: THREE.BufferAttribute,
  texture: THREE.Texture,
  flags: number = 0,
  normalBuffer?: THREE.BufferAttribute
) => {
  const isChrome = (flags & NF_CHROME) !== 0 && normalBuffer !== undefined;
  const isAdditive = (flags & NF_ADDITIVE) !== 0;
  const parameters = {
    side: THREE.DoubleSide,
    transparent: true,
    alphaTest: 0.5,
    ...(isAdditive && { blending: THREE.AdditiveBlending, depthWrite: false, alphaTest: 0 })
  };

  // A matcap is looked up by the view-space normal, which is how the engine maps chrome
  const material = isChrome
    ? new THREE.MeshMatcapMaterial({ ...parameters, matcap: texture })
    : new THREE.MeshBasicMaterial({ ...parameters, map: texture });

  // Prepare geometry
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', geometryBuffer);
  geometry.setAttribute('uv', uvMap);

  if (isChrome) {
    geometry.setAttribute('normal', normalBuffer);

    // Compared with HLMV: the engine reads chrome textures upside down relative to three's matcap
    texture.flipY = false;
    texture.needsUpdate = true;
  }

  // Prepare mesh
  return new THREE.Mesh(geometry, material);
};

/**
 * Creates list of meshes of every submodel
 */
export const createModelMeshes = (
  meshesRenderData: MeshRenderData[][][],
  modelData: ModelData,
  textureBuffers: Uint8ClampedArray<ArrayBuffer>[]
): THREE.Mesh[][][] => {
  const textures: THREE.Texture[] = textureBuffers.map((textureBuffer, textureIndex) => {
    const texture = new THREE.Texture(
      new ImageData(textureBuffer, modelData.textures[textureIndex].width, modelData.textures[textureIndex].height),
      THREE.UVMapping,
      THREE.ClampToEdgeWrapping,
      THREE.ClampToEdgeWrapping,
      THREE.LinearFilter,
      THREE.LinearFilter,
      THREE.RGBAFormat,
      THREE.UnsignedByteType
    );

    // Half-Life skins are sRGB, and three treats untagged data as linear
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;

    return texture;
  });

  const modelMeshes: THREE.Mesh[][][] = meshesRenderData.map((bodyPart, bodyPartIndex) =>
    // Body part level
    bodyPart.map((subModel, subModelIndex) =>
      // Sub model level
      subModel.map(({ geometryBuffers, normalBuffers, uvMap }, meshIndex) => {
        const initialGeometryBuffer = geometryBuffers[0][0];
        const textureIndex = modelData.skinRef[modelData.meshes[bodyPartIndex][subModelIndex][meshIndex].skinRef];
        const texture = textures[textureIndex];

        return createMesh(
          initialGeometryBuffer,
          uvMap,
          texture,
          modelData.textures[textureIndex].flags,
          normalBuffers?.[0][0]
        );
      })
    )
  );

  return modelMeshes;
};

/**
 * Creates THREE.js object to render
 */
export const createContainer = (meshes: THREE.Mesh[][][]) => {
  const container = new THREE.Group();

  // Adding meshes to the container
  meshes.forEach(bodyPart =>
    // Body part level
    bodyPart.forEach(subModel =>
      // Sub model level
      subModel.forEach(mesh => {
        // Mesh level
        container.add(mesh);
      })
    )
  );

  // Sets to display the front of the model
  container.rotation.x = THREE.MathUtils.degToRad(-90);
  container.rotation.z = THREE.MathUtils.degToRad(-90);

  return container;
};

/**
 * Vertically centers the model on the bounds of a sequence. The model's Z axis points up and maps to the scene's Y
 */
export const centerContainer = (container: THREE.Object3D, sequence: structs.SequenceDesc) => {
  container.position.y = -(sequence.bbmin[2] + sequence.bbmax[2]) / 2;
};

/**
 * Frees the GPU memory of the model's meshes. Textures are shared between meshes, so each is disposed once
 */
export const disposeContainer = (container: THREE.Object3D) => {
  const textures = new Set<THREE.Texture>();

  container.traverse(object => {
    if (object instanceof THREE.Mesh) {
      const material = object.material as THREE.MeshBasicMaterial;

      if (material.map) {
        textures.add(material.map);
      }

      object.geometry.dispose();
      material.dispose();
    }
  });

  textures.forEach(texture => texture.dispose());
};
