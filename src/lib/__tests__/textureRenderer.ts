import * as fs from 'fs';
import * as path from 'path';
import * as png from 'fast-png';
import { toMatchImageSnapshot } from 'jest-image-snapshot';
import { parseModel } from '../modelDataParser';
import { buildTexture } from '../textureBuilder';
import { NF_MASKED, PALETTE_SIZE } from '../../const/constants';

// Extending jest's expect
expect.extend({ toMatchImageSnapshot });

// Mock of ImageData
Object.defineProperty(global, 'ImageData', {
  value: class MockImageData {
    constructor(
      public data: Uint8ClampedArray,
      public width: number,
      public height: number
    ) {}
  }
});

const leetPath = path.resolve(__dirname, '../../__mock__/leet.mdl');
const leetBuffer = fs.readFileSync(leetPath).buffer as ArrayBuffer;
const leetModelData = parseModel(leetBuffer);

describe('test textures building', () => {
  test('makes only palette index 255 transparent in masked textures', () => {
    const buffer = new ArrayBuffer(2 + PALETTE_SIZE);
    const bytes = new Uint8Array(buffer);
    bytes.set([255, 0, 4, 5, 6]);
    bytes.set([4, 5, 6], bytes.length - 3);
    const texture = { name: 'mask', width: 2, height: 1, index: 0, flags: NF_MASKED };
    expect(Array.from(buildTexture(buffer, texture))).toEqual([0, 0, 0, 0, 4, 5, 6, 255]);
    expect(Array.from(buildTexture(buffer, { ...texture, flags: 0 }))).toEqual([4, 5, 6, 255, 4, 5, 6, 255]);
  });

  test('just building texture without errors', () => {
    const texture = leetModelData.textures[0];
    buildTexture(leetBuffer, texture);
  });

  test('should build valid skin texture', () => {
    const texture = leetModelData.textures[0];
    const buildedSkin: Uint8Array = png.encode({
      width: texture.width,
      height: texture.height,
      data: buildTexture(leetBuffer, texture)
    });

    expect(Buffer.from(buildedSkin)).toMatchImageSnapshot();
  });

  test('should build valid backpack texture', () => {
    const texture = leetModelData.textures[2];
    const buildedSkin: Uint8Array = png.encode({
      width: texture.width,
      height: texture.height,
      data: buildTexture(leetBuffer, texture)
    });

    expect(Buffer.from(buildedSkin)).toMatchImageSnapshot();
  });
});

// A cut-short download: the header still names the full length, the last texture loses its palette
test('opens a model that is shorter than its header says', () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  const cutBuffer = leetBuffer.slice(0, leetModelData.header.length - 100);
  const modelData = parseModel(cutBuffer);

  expect(warn).toHaveBeenCalled();
  for (const texture of modelData.textures) {
    expect(buildTexture(cutBuffer, texture)).toHaveLength(texture.width * texture.height * 4);
  }
  warn.mockRestore();
});
