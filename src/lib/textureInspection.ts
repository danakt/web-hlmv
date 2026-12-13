import { NF_ADDITIVE, NF_CHROME, NF_FLATSHADE, NF_MASKED } from '../const/constants';
import type { Texture } from '../const/structs';
import { readFacesData } from './geometryBuilder';
import type { ModelData } from './modelDataParser';

const FLAGS = [
  [NF_FLATSHADE, 'Flat shade'],
  [NF_CHROME, 'Chrome'],
  [0x04, 'Fullbright'],
  [0x08, 'No mipmaps'],
  [0x10, 'Alpha'],
  [NF_ADDITIVE, 'Additive'],
  [NF_MASKED, 'Transparent']
] as const;

const COLORS = ['#50e5ff', '#ffd057', '#fa88f5', '#89f47d', '#ff9776', '#a8a6ff', '#ff82ac', '#8cf4cb'];
const MIN_ZOOM = 0.0625;
const MAX_ZOOM = 16;
const ZOOM_STEPS = [
  MIN_ZOOM,
  0.075,
  0.09,
  0.11,
  0.125,
  0.15,
  0.18,
  0.2,
  0.225,
  0.25,
  0.3,
  0.35,
  0.4,
  0.45,
  0.5,
  0.6,
  0.7,
  0.8,
  0.9,
  1,
  1.1,
  1.25,
  1.4,
  1.6,
  1.8,
  2,
  2.25,
  2.5,
  2.8,
  3.2,
  3.6,
  4,
  4.5,
  5,
  5.6,
  6.3,
  7.1,
  8,
  9,
  10,
  11.2,
  12.6,
  14.2,
  MAX_ZOOM
];
const ZOOM_STEPS_DESCENDING = [...ZOOM_STEPS].reverse();
const WHEEL_PIXELS_PER_DOUBLING = 320 / 3;
export const TEXTURE_PADDING = 16;

export type TextureSubModel = {
  id: string;
  bodyPartIndex: number;
  subModelIndex: number;
  label: string;
  color: string;
  meshIndices: number[];
};

export const getTextureSubModels = (model: ModelData, textureIndex: number) => {
  const groups: TextureSubModel[] = [];

  model.meshes.forEach((bodyPart, bodyPartIndex) => {
    bodyPart.forEach((meshes, subModelIndex) => {
      const meshIndices = meshes.flatMap((mesh, meshIndex) =>
        model.skinRef[mesh.skinRef] === textureIndex ? [meshIndex] : []
      );
      if (meshIndices.length) {
        groups.push({
          id: `${bodyPartIndex}:${subModelIndex}`,
          bodyPartIndex,
          subModelIndex,
          label: `${model.bodyParts[bodyPartIndex].name} / ${model.subModels[bodyPartIndex][subModelIndex].name}`,
          color: COLORS[groups.length] ?? `hsl(${(groups.length * 137.508) % 360} 90% 68%)`,
          meshIndices
        });
      }
    });
  });

  return groups;
};

export const getDefaultUVSelection = (groups: TextureSubModel[], visible: number[]) => {
  const matching = groups.filter(group => visible[group.bodyPartIndex] === group.subModelIndex);
  return new Set((matching.length ? matching : groups).map(group => group.id));
};

export const getUVTriangles = (model: ModelData, texture: Texture, groups: TextureSubModel[], selected: Set<string>) =>
  groups
    .filter(group => selected.has(group.id))
    .map(({ bodyPartIndex, subModelIndex, meshIndices, color }) => ({
      color,
      meshes: meshIndices.map(meshIndex => {
        const { uv } = readFacesData(
          model.triangles[bodyPartIndex][subModelIndex][meshIndex],
          model.vertices[bodyPartIndex][subModelIndex],
          texture
        );

        for (let index = 0; index < uv.length; index += 2) {
          uv[index] = Math.round(uv[index] * texture.width);
          uv[index + 1] = Math.round((1 - uv[index + 1]) * texture.height);
        }
        return uv;
      })
    }));

export const formatTextureFlags = (flags: number) => {
  const names: string[] = [];
  let unknown = flags;
  for (const [bit, name] of FLAGS) {
    if (flags & bit) names.push(name);
    unknown &= ~bit;
  }
  if (unknown) names.push(`0x${(unknown >>> 0).toString(16).toUpperCase()}`);
  return names.join(', ') || 'None';
};

export const fitTexture = (width: number, height: number, texture: Texture) =>
  Math.min(
    Math.max(1, width - 2 * TEXTURE_PADDING) / texture.width,
    Math.max(1, height - 2 * TEXTURE_PADDING) / texture.height
  );

export const stepTextureZoom = (scale: number, direction: -1 | 1) =>
  (direction > 0 ? ZOOM_STEPS.find(step => step > scale) : ZOOM_STEPS_DESCENDING.find(step => step < scale)) ?? scale;

export const wheelTextureZoom = (scale: number, deltaPixels: number) => {
  const next = scale * 2 ** (-deltaPixels / WHEEL_PIXELS_PER_DOUBLING);
  return Math.min(Math.max(scale, MAX_ZOOM), Math.max(Math.min(scale, MIN_ZOOM), next));
};

export const getTextureFileName = (name: string, extension = 'png') => {
  const stem = name
    .split(/[/\\]/)
    .pop()
    ?.replace(/\.[^.]*$/, '')
    .replace(/[<>:"|?*\x00-\x1f]/g, '_')
    .trim();
  return `${stem || (extension === 'png' ? 'texture' : 'model')}.${extension}`;
};
