import type { Texture } from '../const/structs';
import { buildTexture } from '../lib/textureBuilder';
import { getTextureFileName, getUVTriangles } from '../lib/textureInspection';
import type { TextureView } from './useTextureView';
import type { ModelData } from '../lib/modelDataParser';

const createCanvas = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

export const createTextureImage = (buffer: ArrayBuffer, texture: Texture) => {
  const canvas = createCanvas(texture.width, texture.height);
  canvas
    .getContext('2d')
    ?.putImageData(new ImageData(buildTexture(buffer, texture), texture.width, texture.height), 0, 0);
  return canvas;
};

export const createCheckerboard = () => {
  const canvas = createCanvas(16, 16);
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#b7b7b7';
  context.fillRect(0, 0, 16, 16);
  context.fillStyle = '#858585';
  context.fillRect(0, 0, 8, 8);
  context.fillRect(8, 8, 8, 8);
  return canvas;
};

export const createUVPaths = (model: ModelData, texture: Texture, view: TextureView) =>
  getUVTriangles(model, texture, view.groups, view.selection).map(({ color, meshes }) => {
    const path = new Path2D();
    for (const mesh of meshes) {
      for (let index = 0; index < mesh.length; index += 6) {
        path.moveTo(mesh[index], mesh[index + 1]);
        path.lineTo(mesh[index + 2], mesh[index + 3]);
        path.lineTo(mesh[index + 4], mesh[index + 5]);
        path.closePath();
      }
    }
    return { color, path };
  });

export const drawUVPaths = (
  context: CanvasRenderingContext2D,
  paths: ReturnType<typeof createUVPaths>,
  scale: number
) => {
  context.lineJoin = 'round';
  context.lineWidth = 3 / scale;
  context.strokeStyle = 'rgba(0, 0, 0, 0.65)';
  for (const { path } of paths) context.stroke(path);

  context.lineWidth = 1 / scale;
  for (const { color, path } of paths) {
    context.strokeStyle = color;
    context.stroke(path);
  }
};

/** Reads an image file scaled to the given size, as RGBA pixels */
export const readImageRGBA = async (file: Blob, width: number, height: number) => {
  const bitmap = await createImageBitmap(file);
  const context = createCanvas(width, height).getContext('2d');
  if (!context) throw new Error('Canvas is not available');
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return context.getImageData(0, 0, width, height).data;
};

export const exportTexturePNG = async (buffer: ArrayBuffer, texture: Texture) => {
  const canvas = createTextureImage(buffer, texture);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG encoding failed');
  downloadBlob(blob, getTextureFileName(texture.name));
};

export const exportModel = (buffer: ArrayBuffer, name: string) =>
  downloadBlob(new Blob([buffer], { type: 'application/octet-stream' }), getTextureFileName(name, 'mdl'));

const downloadBlob = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
