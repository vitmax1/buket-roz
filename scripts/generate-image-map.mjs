import { readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url)).replace(/[\\/]scripts$/, '');
const imagesDir = join(root, 'public', 'images');
const outFile = join(root, 'src', 'data', 'image-map.ts');
// Служебные иконки интерфейса, не фото контента
const excluded = new Set(['brand-mark.png', 'rose.png']);

/** Абсолютный путь к public/images в формате с прямыми слэшами (для JS-импортов). */
function toPosix(p) {
  return p.replace(/\\/g, '/');
}

function walk(dir) {
  const result = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) result.push(...walk(full));
    else if (!excluded.has(entry.name) && /\.(jpe?g|png|webp|avif)$/i.test(entry.name)) result.push(full);
  }
  return result.sort();
}

const files = walk(imagesDir);
const imports = files.map((file, index) => {
  const relFromData = relative(join(root, 'src', 'data'), file);
  return `import img${index} from '${toPosix(relFromData)}';`;
});
const entries = files.map((file, index) => {
  const publicPath = '/images/' + toPosix(relative(imagesDir, file));
  return `  '${publicPath}': img${index},`;
});

const content = `// Сгенерировано scripts/generate-image-map.mjs — не редактировать вручную.
// Импорты из public/ позволяют Astro оптимизировать фото и генерировать srcset.
import type { ImageMetadata } from 'astro';
${imports.join('\n')}

export const imageMap: Record<string, ImageMetadata> = {
${entries.join('\n')}
};
`;

writeFileSync(outFile, content);
console.log(`[images] Карта изображений для оптимизации обновлена: ${files.length} файлов.`);
