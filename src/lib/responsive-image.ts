import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import sharp from 'sharp';
import { imageMap } from '../data/image-map';

export interface ImageSize {
  width: number;
  height: number;
}

export interface VariantSet {
  srcset: string;
  fallback: string;
  width: number;
  height: number;
}

export const DEFAULT_WIDTHS = [320, 372, 440, 480, 520, 600, 736];
export const DESKTOP_QUALITY = 80;
export const MOBILE_QUALITY = 70;
export const MOBILE_MAX_WIDTH = 480;

const publicDir = new URL('../../public/', import.meta.url);
const cache = new Map<string, ImageSize>();

/** Возвращает реальные размеры изображения из public/ на этапе сборки. */
export async function publicImageSize(src: string): Promise<ImageSize> {
  const cached = cache.get(src);
  if (cached) return cached;

  if (src.startsWith('/') && !src.startsWith('//')) {
    try {
      const filePath = fileURLToPath(new URL(`.${src}`, publicDir));
      const meta = await sharp(await readFile(filePath)).metadata();
      if (meta.width && meta.height) {
        const size = { width: meta.width, height: meta.height };
        cache.set(src, size);
        return size;
      }
    } catch {
      // Файл отсутствует или формат не читается — подставим безопасные размеры
    }
  }

  return { width: 600, height: 450 };
}

export const isVector = (src: string): boolean => /\.svg($|\?)/i.test(src);
export const resolveImage = (src: string): ImageMetadata | undefined => imageMap[src];

export function targetWidths(image: ImageMetadata, widths = DEFAULT_WIDTHS, maxWidth?: number): number[] {
  const limit = maxWidth ? Math.min(maxWidth, image.width) : image.width;
  return Array.from(
    new Set([...widths.filter((w) => w < limit), limit]),
  ).sort((a, b) => a - b);
}

/** Генерирует WebP-варианты, обрезанные под реальное соотношение сторон блока. */
export async function buildVariants(
  image: ImageMetadata,
  target: number[],
  ratio: number | undefined,
  quality: number,
): Promise<VariantSet> {
  const variants = await Promise.all(
    target.map(async (width) => {
      const height = ratio ? Math.round(width / ratio) : undefined;
      const result = await getImage({
        src: image,
        width,
        ...(height ? { height, fit: 'cover', position: 'centre' } : {}),
        format: 'webp',
        quality,
      });
      return { width, url: result.src };
    }),
  );
  const last = variants[variants.length - 1];
  return {
    srcset: variants.map((v) => `${v.url} ${v.width}w`).join(', '),
    fallback: last.url,
    width: last.width,
    height: ratio ? Math.round(last.width / ratio) : Math.round(last.width * image.height / image.width),
  };
}
