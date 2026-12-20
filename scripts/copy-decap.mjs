import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url)).replace(/[\\/]scripts$/, '');
const src = join(root, 'node_modules', 'decap-cms', 'dist');
const dest = join(root, 'public', 'admin');

if (!existsSync(src)) {
  console.warn('[decap] Пакет decap-cms не найден — пропускаю копирование админки.');
  process.exit(0);
}

mkdirSync(dest, { recursive: true });
const files = readdirSync(src);
for (const entry of files) {
  if (entry === 'index.html' || entry.endsWith('.map')) continue;
  cpSync(join(src, entry), join(dest, entry), { recursive: true });
}

const bundle = files.find((f) => /^decap-cms.*\.js$/.test(f)) ?? files.find((f) => f.endsWith('.js'));
const css = files.find((f) => f.endsWith('.css'));

if (!bundle) {
  console.warn('[decap] Не найден JS-бандл — админка не будет работать.');
  process.exit(0);
}

writeFileSync(
  join(dest, 'index.html'),
  `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Редакция — Цветы Омск</title>
  ${css ? `<link rel="stylesheet" href="${css}">` : ''}
</head>
<body>
  <script src="${bundle}"></script>
</body>
</html>
`,
);

console.log(`[decap] Админка скопирована в public/admin (${bundle}).`);
