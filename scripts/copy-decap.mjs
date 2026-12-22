import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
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

// Конфиг админки собирается из шаблона: домен берётся из site.json,
// репозиторий и Client ID — из переменных окружения (или остаются заглушками).
const site = JSON.parse(readFileSync(join(root, 'src', 'data', 'site.json'), 'utf8'));
const template = readFileSync(join(root, 'src', 'admin', 'config.template.yml'), 'utf8');
// Без GITHUB_REPO считаем, что это локальная разработка: админка работает
// через decap-server. В production задайте GITHUB_REPO и GITHUB_CLIENT_ID.
const isLocal = process.env.DECAP_LOCAL_BACKEND === '1'
  || (process.env.DECAP_LOCAL_BACKEND !== '0' && !process.env.GITHUB_REPO);
const localBackend = isLocal ? 'local_backend: true' : '# local_backend: true';
const authBase = process.env.AUTH_BASE_URL ?? 'https://buket-roz-auth.ruscaxap.workers.dev';
const authLine = isLocal ? `  # base_url: ${authBase}` : `  base_url: ${authBase}`;
const config = template
  .replaceAll('__SITE_URL__', site.siteUrl)
  .replaceAll('__REPO__', process.env.GITHUB_REPO ?? 'REPLACE_WITH_OWNER/REPLACE_WITH_REPO')
  .replaceAll('__CLIENT_ID__', process.env.GITHUB_CLIENT_ID ?? 'REPLACE_WITH_GITHUB_CLIENT_ID')
  .replaceAll('__BRANCH__', process.env.GITHUB_BRANCH ?? 'master')
  .replaceAll('__AUTH_BASE__', authLine)
  .replaceAll('__LOCAL_BACKEND__', localBackend);
writeFileSync(join(dest, 'config.yml'), config);

writeFileSync(
  join(dest, 'index.html'),
  `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Редакция — ${site.name}</title>
  ${css ? `<link rel="stylesheet" href="${css}">` : ''}
</head>
<body>
  <script src="${bundle}"></script>
</body>
</html>
`,
);

console.log(`[decap] Админка скопирована в public/admin (${bundle}), конфиг создан из шаблона.`);
