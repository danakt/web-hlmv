import * as structs from '../const/structs';
import { NF_MASKED, PALETTE_ENTRIES, PALETTE_SIZE, RGB_SIZE, RGBA_SIZE } from '../const/constants';

/**
 * Build texture data from buffer
 * @param buffer The model buffer
 * @param texture Texture description
 * @returns Uint8ClampedArray with unpacked RGBA data of a texture
 */
export const buildTexture = (buffer: ArrayBuffer, texture: structs.Texture): Uint8ClampedArray<ArrayBuffer> => {
  const textureArea: number = texture.width * texture.height;
  const isTextureMasked: number = texture.flags & NF_MASKED;

  // `subarray` stops at the end of a cut-short file: missing pixels stay transparent, a missing palette reads as black
  const bytes = new Uint8Array(buffer);
  const textureData = bytes.subarray(texture.index, texture.index + textureArea);

  // Palette of colors
  const palette = bytes.subarray(texture.index + textureArea, texture.index + textureArea + PALETTE_SIZE);

  // Create new image buffer
  const imageBuffer = new Uint8ClampedArray(textureArea * RGBA_SIZE);

  // Parsing indexed color: every item in texture data is index of color in
  // colors palette
  for (let i = 0; i < textureData.length; i++) {
    const item = textureData[i];

    const paletteOffset = item * RGB_SIZE;
    const pixelOffset = i * RGBA_SIZE;

    if (isTextureMasked && item === PALETTE_ENTRIES - 1) continue;

    imageBuffer[pixelOffset + 0] = palette[paletteOffset + 0];
    imageBuffer[pixelOffset + 1] = palette[paletteOffset + 1];
    imageBuffer[pixelOffset + 2] = palette[paletteOffset + 2];
    imageBuffer[pixelOffset + 3] = 255;
  }

  return imageBuffer;
};
