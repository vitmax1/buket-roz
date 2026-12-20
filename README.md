# Цветы Омск — бесплатный SEO-блог + каталог букетов

Стек: **Astro (статический HTML)** + **Decap CMS (бесплатная админка)** + **Cloudflare Pages (бесплатный CDN)** + **Pages Function + D1 (бесплатная форма заявок)**. VPS не нужен.

## Быстрый старт

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # результат в dist/
npm run preview
```

Админка локально доступна по адресу `http://localhost:4321/admin/`.

## Что где лежит

| Что | Где |
|-----|-----|
| Контакты, телефон, мессенджеры, доставка | `src/data/site.json` (редактируется в админке) |
| Название, URL, описание, координаты | `src/data/site.ts`, `astro.config.mjs` |
| Букеты | `src/content/bouquets/*.md` |
| Статьи блога | `src/content/posts/*.md` |
| Категории и цены по умолчанию | `src/data/site.ts`, `public/admin/config.yml` |
| Форму заявок | `functions/api/contact.js` |
| Стили | `src/styles/global.css` |

## ЗАМЕНИТЬ перед запуском

1. `src/data/site.ts` и `astro.config.mjs` — домен `cvetyomsk.ru`, название, описание.
2. `src/data/site.json` — телефон, Telegram, WhatsApp, e-mail, адрес, часы работы.
3. `public/admin/config.yml` — `backend.repo` на свой GitHub-репозиторий.
4. `public/robots.txt` и `public/admin/config.yml` — домен в `Sitemap` / `site_url`.
5. Всё в шаблоне — заглушки: цены, состав букетов, тексты статей.

## Админка (Decap CMS)

Decap CMS — открытый исходный код, бесплатный. Контент хранится в Git, поэтому есть версии и откат.

**Для production:**
1. Создайте приватный GitHub-репозиторий и запушьте туда проект.
2. В GitHub: Settings → Developer settings → OAuth Apps → New OAuth App.
   - Homepage URL: `https://ваш-домен.ru`
   - Authorization callback URL: `https://ваш-домен.ru/admin/`
3. Вставьте `Client ID` в `public/admin/config.yml` (`backend.client_id`) или задайте переменную `DECAP_CLIENT_ID`.
4. Убедитесь, что `local_backend: true` **закомментирован** в конфиге.

**Для локального редактирования через админку:**
1. Раскомментируйте `local_backend: true` в `public/admin/config.yml`.
2. Запустите два терминала: `npm run dev` и `npm run admin`.
3. Откройте `http://localhost:4321/admin/`.

JS-админка лежит локально в `public/admin` (копируется из `node_modules/decap-cms` при сборке) — внешние CDN не нужны.

## Деплой на Cloudflare Pages (бесплатно)

1. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
2. Build command: `npm run build`; output directory: `dist`.
3. Добавьте D1-базу:
   ```bash
   npx wrangler d1 create cvety-omsk-leads
   ```
   Вставьте полученный `database_id` в `wrangler.toml` вместо `REPLACE_WITH_D1_DATABASE_ID`.
4. Создайте таблицу:
   ```bash
   npx wrangler d1 execute cvety-omsk-leads --file=./db/schema.sql --remote
   ```
5. В настройках Pages → Environment variables добавьте секреты:
   - `TURNSTILE_SECRET_KEY` — если включили капчу;
   - `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID` — если хотите уведомления в Telegram.
6. Публичный ключ Turnstile (`turnstileSiteKey`) задаётся в админке на странице «Настройки сайта».
7. Подключите домен и проверьте, что DNS делегирован на Cloudflare.

Если D1 не настроена, форма всё равно работает (заявка уйдёт в логи и, при наличии токена, в Telegram) — но лучше настроить базу сразу.

## SEO, уже вшитое в шаблон

- `sitemap-index.xml` и `robots.txt` (создаются автоматически);
- канонические URL, Open Graph, `lang="ru"`, `noindex` для `/thanks/`;
- JSON-LD: `Organization` + `LocalBusiness(Florist)`, `WebSite`, `ItemList`, `Product`, `BlogPosting`, `BreadcrumbList`, `ContactPage`;
- локальные сигналы для Омска: адрес, координаты, `areaServed`, часы работы, `sameAs` на мессенджеры;
- чистая статика без клиентского JS: быстрые Core Web Vitals;
- аналитика: Cloudflare Web Analytics (бесплатно) или Яндекс.Метрика (подключать асинхронно).

## Замечания

- `npm install` может показать предупреждения по peer-зависимостям `decap-cms` — это относится только к dev-админке и на работу сайта не влияет.
- Рекомендуется добавить SSL, включить «Always Use HTTPS» и Brotli в настройках Cloudflare.
- Политика обработки персональных данных — страница `/privacy/`, заполните её под свой статус (ИП/самозанятый).
