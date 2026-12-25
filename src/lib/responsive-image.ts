import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export interface ImageSize {
  width: number;
  height: number;
}

const publicDir = new URL('../../public/', import.meta.url);
const cache = new Map<string, ImageSize>();

/**
 * Возвращает реальные размеры изображения из public/ на этапе сборки.
 * Нужно для <Image />, т.к. Astro не умеет сам измерять файлы из public/.
 */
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
