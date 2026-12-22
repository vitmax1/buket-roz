# Розовый букет — бесплатный SEO-блог + каталог букетов из роз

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

Если порт 4321 занят другим процессом, Astro поднимет сервер на 4322 — смотрите адрес в выводе терминала. Освободить порт можно командой `astro dev stop`.

## Как зайти в админку (локально)

1. Терминал 1: `npm run dev` — сайт на `http://localhost:4321`.
2. Терминал 2: `npm run admin` — локальный сервер Decap CMS на `http://localhost:8081`.
3. Открой `http://localhost:4321/admin/index.html` (в dev-режиме `/admin/` может отдавать 404 — используй точный путь к файлу).
4. Нажми **Login with GitHub** — в локальном режиме реальный GitHub не нужен, авторизация идёт через `decap-server`.

Пока не задан `GITHUB_REPO`, `npm run dev` автоматически включает `local_backend: true` в `public/admin/config.yml`. Если ошибка «Repo REPLACE_WITH_OWNER/REPLACE_WITH_REPO not found» — значит, конфиг сгенерирован для GitHub без реального репозитория; перезапусти `npm run dev` без переменных `GITHUB_REPO`/`GITHUB_CLIENT_ID`.

**Все SEO-данные правятся из админки** (раздел «Настройки сайта», «Букеты из роз», статьи и категории блога). В production изменения идут через GitHub → Cloudflare Pages пересобирает сайт; локально — сразу в файлы проекта.

## Что где лежит

| Что | Где | Правится в админке? |
|-----|-----|---------------------|
| SEO, контакты, координаты, домен | `src/data/site.json` | Да, «Настройки сайта → SEO и контакты» |
| Категории блога и их SEO | `src/data/post-categories.json` | Да, «Категории блога» |
| Букеты из роз (25/51/75/101) | `src/content/rose-counts/*.md` | Да, «Букеты из роз» |
| Статьи блога | `src/content/posts/*.md` | Да |
| Фото букетов | `public/images/uploads/` | Да, поле «Фото букета» |
| Шаблон конфига админки | `src/admin/config.template.yml` | Нет (тех. настройка) |
| Форму заявок | `functions/api/contact.js` | Нет (код) |
| Стили | `src/styles/global.css` | Нет (код) |
| Шрифты (Cormorant Garamond, Manrope) | `public/fonts/*.woff2` | Нет (локальные файлы) |

`public/admin/config.yml` и JS-файлы админки **генерируются автоматически** скриптом `scripts/copy-decap.mjs` из шаблона и `site.json`, поэтому вручную их редактировать не нужно.

## Что можно менять в админке без кода

- **Главная:** `seoTitle`, `seoDescription`, `ogImage`.
- **Каталог роз:** `catalogSeoTitle`, `catalogSeoDescription`.
- **Organization / LocalBusiness:** `name`, `legalName`, `description`, `city`, `region`, `streetAddress`, `latitude`, `longitude`, `openingHours`, `priceRange`, `telegram`, `whatsapp`.
- **Домен:** `siteUrl` — автоматически попадает в canonical, sitemap, robots.txt и конфиг админки.
- **Категории блога:** название, slug, описание, `seoTitle`, `seoDescription` → `<title>`, `<meta description>`, breadcrumbs.
- **Букеты из роз:** название, количество роз, `seoTitle`, `seoDescription`, цена, старая цена, оттенок, плашка, **фото (2–3, первое — обложка)**, вступление, поводы, уход, оттенки, FAQ и текст → метатеги (`title`/`description`/`og:*`), JSON-LD (`Product`) и страницы `/bukety-iz-roz/<slug>/`.

Фото загружаются в поле «Фото букета» (до 5 штук, рекомендуется 2–3). Первое фото становится обложкой карточки в каталоге, `og:image`/`twitter:image` и `Product.image`; на странице букета фото показываются слайдером. Слайдер сделан на CSS (радиокнопки + `:checked`), без JavaScript — кликабельные точки работают и на мобильном. Если фото не загружено, используется общий `/images/bouquet.svg` с подсветкой оттенка `hue`. Загруженные файлы попадают в `public/images/uploads/`.
- **Статьи:** заголовок, описание, категория, дата, текст → метатеги и JSON-LD (`BlogPosting`).
- **Контакты:** телефон, e-mail, мессенджеры, адрес, часы, условия доставки, ключ Turnstile.

## Настройка GitHub OAuth (для production)

1. Создайте приватный GitHub-репозиторий и запушьте туда проект.
2. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App:
   - Homepage URL: `https://ваш-домен.ru`
   - Authorization callback URL: `https://ваш-домен.ru/admin/`
3. При деплое задайте переменные окружения (они подставятся в конфиг админки):
   - `GITHUB_REPO` — например `owner/repo`;
   - `GITHUB_CLIENT_ID` — Client ID из OAuth-приложения.
4. Шаблон `src/admin/config.template.yml` менять не нужно: при заданном `GITHUB_REPO` скрипт сам оставляет `local_backend` закомментированным.

Для локального редактирования достаточно двух терминалов (`npm run dev` и `npm run admin`) — см. раздел выше. Принудительно выключить локальный режим можно переменной `DECAP_LOCAL_BACKEND=0`.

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
- чистая статика без клиентского JS (слайдер на CSS) и без внешних запросов к Google Fonts: быстрые Core Web Vitals.

## Замечания

- `npm install` может показывать предупреждения по peer-зависимостям `decap-cms` — это только dev-админка.
- **Форма заявок работает только на Cloudflare Pages.** В `npm run dev` `POST /api/contact` отдаёт 404, потому что Astro не исполняет Pages Functions из `functions/`. Для локальной проверки формы: `npm i -D wrangler`, `npm run build`, `npx wrangler d1 execute cvety-omsk-leads --local --file=./db/schema.sql`, затем `npx wrangler pages dev dist --port 8788` и откройте `http://localhost:8788/contacts/`. Проверить заявки: `npx wrangler d1 execute cvety-omsk-leads --local --command="SELECT * FROM leads"`.
- Включите в Cloudflare «Always Use HTTPS» и Brotli.
- Страница `/privacy/` — заполните её под свой статус (ИП/самозанятый).
- Не меняйте `slug` у страниц букетов после публикации: ссылки на него уже зашиты в контенте. Если всё же меняете — обновите ссылки в статьях.
- Демо-цены, тексты и контакты в контенте — заглушки, замените их в админке.
