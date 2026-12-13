import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseModel } from '../modelDataParser';
import { buildTexture } from '../textureBuilder';
import { replaceTexture } from '../textureEncoder';
import { NF_MASKED, PALETTE_SIZE } from '../../const/constants';

const buffer = readFileSync(resolve(__dirname, '../../__mock__/leet.mdl')).buffer as ArrayBuffer;
const texture = parseModel(buffer).textures[0];
const area = texture.width * texture.height;
const original = new Uint8Array(buffer.slice(0));

const expectOnlyTextureChanged = (result: ArrayBuffer) => {
  const bytes = new Uint8Array(result);
  expect(bytes.length).toBe(original.length);
  const end = texture.index + area + PALETTE_SIZE;
  const changed = bytes.findIndex((byte, i) => (i < texture.index || i >= end) && byte !== original[i]);
  expect(changed).toBe(-1);
};

test('round-trips an exported texture without loss and leaves the source buffer alone', () => {
  const rgba = buildTexture(buffer, texture);
  const result = replaceTexture(buffer, texture, rgba);
  expect(buildTexture(result, texture)).toEqual(rgba);
  expect(new Uint8Array(buffer)).toEqual(original);
  expectOnlyTextureChanged(result);
});

test('quantizes an image with more than 256 colors', () => {
  const rgba = new Uint8ClampedArray(area * 4);
  for (let pixel = 0; pixel < area; pixel++) {
    rgba.set([pixel % 256, (pixel >> 8) % 256, (pixel * 7) % 256, 255], pixel * 4);
  }
  const result = replaceTexture(buffer, texture, rgba);
  expectOnlyTextureChanged(result);

  const rebuilt = buildTexture(result, texture);
  let error = 0;
  for (let i = 0; i < rgba.length; i++) error += Math.abs(rebuilt[i] - rgba[i]);
  expect(error / (area * 3)).toBeLessThan(24);
});

test('writes transparent pixels of a masked texture as index 255', () => {
  const masked = { ...texture, flags: NF_MASKED };
  const rgba = buildTexture(buffer, texture);
  rgba[3] = 0;
  const result = replaceTexture(buffer, masked, rgba);
  const indices = new Uint8Array(result, texture.index, area);
  expect(indices[0]).toBe(255);
  expect(indices.subarray(1).every(index => index < 255)).toBe(true);
});

test('rejects an image of the wrong size', () => {
  expect(() => replaceTexture(buffer, texture, new Uint8ClampedArray(4))).toThrow();
});
