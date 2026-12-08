import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseModel } from '../modelDataParser';
import {
  fitTexture,
  formatTextureFlags,
  getDefaultUVSelection,
  getTextureFileName,
  getTextureSubModels,
  getUVTriangles,
  stepTextureZoom,
  wheelTextureZoom
} from '../textureInspection';

const model = parseModel(readFileSync(resolve(__dirname, '../../__mock__/leet.mdl')).buffer as ArrayBuffer);
const texture = model.textures[0];

test('finds the submodels and meshes using the texture in the first skin family', () => {
  const groups = getTextureSubModels(model, 0);
  expect(groups[0]).toMatchObject({ label: 'studio / arab', bodyPartIndex: 0, subModelIndex: 0 });
  expect(getDefaultUVSelection(groups, [0])).toEqual(new Set([groups[0].id]));
  expect(getDefaultUVSelection(groups, [-1])).toEqual(new Set(groups.map(group => group.id)));
});

test('unpacks only selected UV triangles into texture pixel coordinates', () => {
  const groups = getTextureSubModels(model, 0);
  const result = getUVTriangles(model, texture, groups, new Set([groups[0].id]));
  expect(result).toHaveLength(1);
  const mesh = result[0].meshes[0];
  expect(mesh.length / 6).toBe(740);
  mesh.forEach((value, index) => {
    expect(Number.isInteger(value)).toBe(true);
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThanOrEqual(index % 2 ? texture.height : texture.width);
  });
  expect(getUVTriangles(model, texture, groups, new Set())).toEqual([]);
});

test('formats official and unknown flag bits', () => {
  expect(formatTextureFlags(0)).toBe('None');
  expect(formatTextureFlags(0x8000007f)).toBe(
    'Flat shade, Chrome, Fullbright, No mipmaps, Alpha, Additive, Transparent, 0x80000000'
  );
});

test('fits a non-square texture and steps between fixed zoom levels', () => {
  expect(fitTexture(400, 440, { ...texture, width: 368, height: 328 })).toBe(1);
  expect(fitTexture(500, 196, { ...texture, width: 372, height: 328 })).toBe(0.5);
  expect(stepTextureZoom(0.9, 1)).toBe(1);
  expect(stepTextureZoom(1, -1)).toBe(0.9);
  expect(stepTextureZoom(1, 1)).toBe(1.1);
  expect(stepTextureZoom(16, 1)).toBe(16);
});

test('wheel zoom is proportional to scroll distance, independent of event frequency', () => {
  const singleTick = wheelTextureZoom(1, -4);
  expect(singleTick).toBeGreaterThan(1);
  expect(singleTick).toBeLessThan(1.03);
  expect(wheelTextureZoom(singleTick, -4)).toBeCloseTo(wheelTextureZoom(1, -8));
  expect(wheelTextureZoom(1, -100)).toBeCloseTo(1.915, 3);
  expect(wheelTextureZoom(1, 60)).toBeCloseTo(1 / wheelTextureZoom(1, -60));
  expect(wheelTextureZoom(15, -600)).toBe(16);
  expect(wheelTextureZoom(0.07, 600)).toBe(0.0625);
  expect(wheelTextureZoom(20, -4)).toBe(20);
  expect(wheelTextureZoom(20, 4)).toBeLessThan(20);
});

test('exports a path-safe PNG name with the original extension replaced', () => {
  expect(getTextureFileName('dir\\sub/Arab_dmbase1.bmp')).toBe('Arab_dmbase1.png');
  expect(getTextureFileName('Backpack1.BMP')).toBe('Backpack1.png');
  expect(getTextureFileName('')).toBe('texture.png');
});
