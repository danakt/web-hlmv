import type * as structs from '../const/structs';
import { NF_MASKED, PALETTE_ENTRIES, PALETTE_SIZE, RGB_SIZE, RGBA_SIZE } from '../const/constants';

type Color = { rgb: number; count: number };

const channel = (rgb: number, shift: number) => (rgb >> shift) & 0xff;

/** Median cut: splits the colors into at most `limit` boxes and returns their weighted averages */
const quantize = (colors: Color[], limit: number): number[] => {
  const boxes = [colors];
  while (boxes.length < limit) {
    let best = -1;
    let bestRange = 0;
    let bestShift = 0;
    boxes.forEach((box, index) => {
      if (box.length < 2) return;
      for (const shift of [16, 8, 0]) {
        let min = 255;
        let max = 0;
        for (const { rgb } of box) {
          const value = channel(rgb, shift);
          if (value < min) min = value;
          if (value > max) max = value;
        }
        if (max - min > bestRange) {
          best = index;
          bestRange = max - min;
          bestShift = shift;
        }
      }
    });
    if (best < 0) break;

    const box = boxes[best].sort((a, b) => channel(a.rgb, bestShift) - channel(b.rgb, bestShift));
    const half = box.reduce((sum, { count }) => sum + count, 0) / 2;
    let split = 1;
    for (let sum = box[0].count; split < box.length - 1 && sum + box[split].count <= half; split++) {
      sum += box[split].count;
    }
    boxes.splice(best, 1, box.slice(0, split), box.slice(split));
  }

  return boxes.map(box => {
    let r = 0;
    let g = 0;
    let b = 0;
    let total = 0;
    for (const { rgb, count } of box) {
      r += channel(rgb, 16) * count;
      g += channel(rgb, 8) * count;
      b += channel(rgb, 0) * count;
      total += count;
    }
    return (Math.round(r / total) << 16) | (Math.round(g / total) << 8) | Math.round(b / total);
  });
};

const nearest = (palette: number[], rgb: number) => {
  let best = 0;
  let bestDistance = Infinity;
  palette.forEach((color, index) => {
    const dr = channel(color, 16) - channel(rgb, 16);
    const dg = channel(color, 8) - channel(rgb, 8);
    const db = channel(color, 0) - channel(rgb, 0);
    const distance = dr * dr + dg * dg + db * db;
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
};

/**
 * Converts RGBA pixels to the model's 8-bit indexed format and writes them over a texture
 * @param buffer The model buffer, left unchanged
 * @param texture Texture to replace
 * @param rgba Pixels of the new image, the same size as the texture
 * @returns A copy of the model buffer with the new texture
 */
export const replaceTexture = (buffer: ArrayBuffer, texture: structs.Texture, rgba: Uint8ClampedArray): ArrayBuffer => {
  const area = texture.width * texture.height;
  if (rgba.length !== area * RGBA_SIZE) throw new Error('Image size does not match the texture');

  // Masked textures draw palette index 255 as transparent
  const isMasked = Boolean(texture.flags & NF_MASKED);
  const limit = isMasked ? PALETTE_ENTRIES - 1 : PALETTE_ENTRIES;
  const isTransparent = (pixel: number) => isMasked && rgba[pixel * RGBA_SIZE + 3] < 128;
  const rgbAt = (pixel: number) =>
    (rgba[pixel * RGBA_SIZE] << 16) | (rgba[pixel * RGBA_SIZE + 1] << 8) | rgba[pixel * RGBA_SIZE + 2];

  const counts = new Map<number, number>();
  for (let pixel = 0; pixel < area; pixel++) {
    if (isTransparent(pixel)) continue;
    const rgb = rgbAt(pixel);
    counts.set(rgb, (counts.get(rgb) ?? 0) + 1);
  }

  const palette =
    counts.size <= limit
      ? [...counts.keys()]
      : quantize(
          [...counts].map(([rgb, count]) => ({ rgb, count })),
          limit
        );
  const indexOf = new Map(palette.map((rgb, index) => [rgb, index]));

  const result = buffer.slice(0);
  const indices = new Uint8Array(result, texture.index, area);
  for (let pixel = 0; pixel < area; pixel++) {
    if (isTransparent(pixel)) {
      indices[pixel] = PALETTE_ENTRIES - 1;
      continue;
    }
    const rgb = rgbAt(pixel);
    let index = indexOf.get(rgb);
    if (index === undefined) {
      index = nearest(palette, rgb);
      indexOf.set(rgb, index);
    }
    indices[pixel] = index;
  }

  // Unused entries keep their old colors, so a masked texture keeps its transparent color at 255
  const paletteBytes = new Uint8Array(result, texture.index + area, PALETTE_SIZE);
  palette.forEach((rgb, index) => {
    paletteBytes[index * RGB_SIZE] = channel(rgb, 16);
    paletteBytes[index * RGB_SIZE + 1] = channel(rgb, 8);
    paletteBytes[index * RGB_SIZE + 2] = channel(rgb, 0);
  });

  return result;
};
