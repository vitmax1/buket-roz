# Цветы Омск — бесплатный SEO-блог + каталог букетов

Папка проекта: `C:\_JOB\_sites\flowers`.

Стек: **Astro (статический HTML)** + **Decap CMS (бесплатная админка)** + **Cloudflare Pages (бесплатный CDN)** + **Pages Function + D1 (бесплатная форма заявок)**. VPS не нужен.

## Быстрый старт

```bash
cd C:\_JOB\_sites\flowers
npm install
npm run dev        # http://localhost:4321
npm run build      # результат в dist/
npm run preview
```

Админка: `http://localhost:4321/admin/`.

**Все SEO-данные правятся из админки** (раздел «Настройки сайта» и карточки букетов/статей/категорий). Изменение → коммит в Git → Cloudflare Pages пересобирает сайт → поисковик получает новую статику.

## Что где лежит

| Что | Где | Правится в админке? |
|-----|-----|---------------------|
| SEO, контакты, координаты, домен | `src/data/site.json` | Да, «Настройки сайта → SEO и контакты» |
| Категории букетов и их SEO | `src/data/bouquet-categories.json` | Да, «Категории букетов» |
| Категории блога и их SEO | `src/data/post-categories.json` | Да, «Категории блога» |
| Букеты | `src/content/bouquets/*.md` | Да |
| Статьи блога | `src/content/posts/*.md` | Да |
| Шаблон конфига админки | `src/admin/config.template.yml` | Нет (тех. настройка) |
| Форму заявок | `functions/api/contact.js` | Нет (код) |
| Стили | `src/styles/global.css` | Нет (код) |

`public/admin/config.yml` и JS-файлы админки **генерируются автоматически** скриптом `scripts/copy-decap.mjs` из шаблона и `site.json`, поэтому вручную их редактировать не нужно.

## Что можно менять в админке без кода

- **Главная:** `seoTitle`, `seoDescription`, `ogImage`.
- **Organization / LocalBusiness:** `name`, `legalName`, `description`, `city`, `region`, `streetAddress`, `latitude`, `longitude`, `openingHours`, `priceRange`, `telegram`, `whatsapp`.
- **Домен:** `siteUrl` — автоматически попадает в canonical, sitemap, robots.txt и конфиг админки.
- **Категории:** название, slug, описание, `seoTitle`, `seoDescription` → `<title>`, `<meta description>`, breadcrumbs.
- **Букеты и статьи:** заголовок, описание, категория, цена, дата, текст → метатеги (`title`/`description`/`og:*`) и JSON-LD (`Product`, `BlogPosting`).
- **Контакты:** телефон, e-mail, мессенджеры, адрес, часы, условия доставки, ключ Turnstile.

## Настройка GitHub OAuth (для production)

1. Создайте приватный GitHub-репозиторий и запушьте туда проект.
2. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App:
   - Homepage URL: `https://ваш-домен.ru`
   - Authorization callback URL: `https://ваш-домен.ru/admin/`
3. При деплое задайте переменные окружения (они подставятся в конфиг админки):
   - `GITHUB_REPO` — например `owner/repo`;
   - `GITHUB_CLIENT_ID` — Client ID из OAuth-приложения.
4. В `src/admin/config.template.yml` убедитесь, что строка `local_backend: true` **закомментирована**.

Для локального редактирования через админку: раскомментируйте `local_backend: true` в шаблоне, затем запустите два терминала — `npm run dev` и `npm run admin` — и откройте `/admin/`.

## Деплой на Cloudflare Pages (бесплатно)

1. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
2. Build command: `npm run build`; output directory: `dist`.
3. Переменные сборки: `GITHUB_REPO`, `GITHUB_CLIENT_ID`.
4. Создайте D1-базу:
   ```bash
   npx wrangler d1 create cvety-omsk-leads
   ```
   Вставьте `database_id` в `wrangler.toml` вместо `REPLACE_WITH_D1_DATABASE_ID`.
5. Создайте таблицу:
   ```bash
   npx wrangler d1 execute cvety-omsk-leads --file=./db/schema.sql --remote
   ```
6. Секреты Pages: `TURNSTILE_SECRET_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (по желанию).
7. Подключите домен, убедитесь, что `siteUrl` в админке совпадает с реальным доменом, и проверьте DNS.

## SEO в шаблоне

- `sitemap-index.xml` и `robots.txt` генерируются автоматически из `siteUrl`;
- канонические URL, Open Graph, `lang="ru"`, `noindex` для `/thanks/`;
- JSON-LD: `Organization` + `LocalBusiness`, `WebSite`, `ItemList`, `Product`, `BlogPosting`, `BreadcrumbList`, `ContactPage`;
- локальные сигналы: адрес, координаты, `areaServed`, часы работы, `sameAs` на мессенджеры;
- чистая статика без клиентского JS: быстрые Core Web Vitals.

## Замечания

- `npm install` может показывать предупреждения по peer-зависимостям `decap-cms` — это только dev-админка.
- Включите в Cloudflare «Always Use HTTPS» и Brotli.
- Страница `/privacy/` — заполните её под свой статус (ИП/самозанятый).
- Не меняйте `slug` категории после публикации: ссылки на неё уже зашиты в карточки букетов и статей. Если всё же меняете — обновите категорию у всех материалов.
- Демо-цены, тексты и контакты в контенте — заглушки, замените их в админке.
