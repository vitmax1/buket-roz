# Розовый букет — бесплатный SEO-блог + каталог букетов из роз

Папка проекта: `C:\_JOB\_sites\flowers`.

Стек: **Astro (статический HTML)** + **Decap CMS (бесплатная админка через OAuth-прокси)** + **Cloudflare Workers (бесплатный CDN)**. Заявки принимаются через Telegram/WhatsApp/телефон. VPS не нужен.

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
| Карта фото для `srcset` | `src/data/image-map.ts` | Нет (генерируется автоматически) |
| Шаблон конфига админки | `src/admin/config.template.yml` | Нет (тех. настройка) |
| OAuth-прокси админки | `oauth-proxy/index.js`, `wrangler.auth.toml` | Нет (код) |
| Стили | `src/styles/global.css` | Нет (код) |
| Шрифты (Commissioner, Bona Nova, Great Vibes для `.badge`; старые пары тоже лежат рядом) | `public/fonts/*.woff2`, переменные `--font-body` / `--font-heading` / `--font-badge` в `src/styles/global.css` | Нет (локальные файлы) |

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
- **Контакты:** телефон, e-mail, мессенджеры, адрес, часы, условия доставки.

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

## Деплой на Cloudflare (бесплатно)

Текущий сайт развёрнут как Worker со статикой из `dist/`:

1. Workers & Pages → Create → Connect to Git → репозиторий `vitmax1/buket-roz`, ветка `master`.
2. Build command: `npm run build`; output directory: `dist`.
3. Переменные сборки (не Runtime): `GITHUB_REPO`, `GITHUB_CLIENT_ID`.
4. Админка на production авторизуется через OAuth-прокси `https://buket-roz-auth.ruscaxap.workers.dev`:
   ```bash
   npx wrangler deploy --config wrangler.auth.toml
   npx wrangler secret put GITHUB_CLIENT_SECRET --config wrangler.auth.toml
   ```
   Redirect URI в GitHub OAuth App: `https://buket-roz-auth.ruscaxap.workers.dev/callback`.
5. Если меняется домен, обновите `siteUrl` в админке — canonical, sitemap и robots пересоберутся автоматически.

## SEO в шаблоне

- `sitemap-index.xml` и `robots.txt` генерируются автоматически из `siteUrl`;
- канонические URL, Open Graph, `lang="ru"`, `noindex` для `/thanks/`;
- JSON-LD: `Organization` + `LocalBusiness`, `WebSite`, `ItemList`, `Product`, `BlogPosting`, `BreadcrumbList`, `ContactPage`;
- локальные сигналы: адрес, координаты, `areaServed`, часы работы, `sameAs` на мессенджеры;
- чистая статика без клиентского JS (слайдер на CSS) и без внешних запросов к Google Fonts: быстрые Core Web Vitals.

## Замечания

- `npm install` может показывать предупреждения по peer-зависимостям `decap-cms` — это только dev-админка.
- Заявки принимаются через Telegram, WhatsApp и телефон — кнопки «Заказать» на карточках открывают Telegram с готовым текстом.
- Включите в Cloudflare «Always Use HTTPS» и Brotli.
- Страница `/privacy/` — заполните её под свой статус (ИП/самозанятый).
- **Откат шрифтов:** в `src/styles/global.css` в `:root` замените `--font-body` / `--font-heading` / `--font-badge` на одну из закомментированных пар, а в `src/layouts/Base.astro` подставьте соответствующий блок `preload`. Все прежние WOFF2 файлы остались в `public/fonts/`.
- Фото на сайте отдаются адаптивно (`srcset` + `sizes`, WebP): на мобильных браузер скачивает вариант под ширину экрана, а не исходный файл. Скрипт `scripts/generate-image-map.mjs` перед `dev`/`build` пересобирает `src/data/image-map.ts` из всех растровых файлов в `public/images/`, поэтому новые фото из админки сразу попадают в оптимизацию.
- Не меняйте `slug` у страниц букетов после публикации: ссылки на него уже зашиты в контенте. Если всё же меняете — обновите ссылки в статьях.
- Демо-цены, тексты и контакты в контенте — заглушки, замените их в админке.
