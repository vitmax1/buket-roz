// OAuth-прокси для Decap CMS (GitHub-бэкенд).
// Decap открывает popup на /auth, прокси ведёт пользователя через GitHub OAuth,
// а полученный токен отправляет обратно в админку через postMessage.

const CLIENT_ID = 'Iv23lil9KXYyn6wt44FD';

const BOT_PROMPTS = {
  '25': 'Здравствуйте! Хочу заказать «Букет из 25 роз». Подскажите, пожалуйста, наличие и стоимость.',
  '51': 'Здравствуйте! Хочу заказать «Букет из 51 розы». Подскажите, пожалуйста, наличие и стоимость.',
  '75': 'Здравствуйте! Хочу заказать «Букет из 75 роз». Подскажите, пожалуйста, наличие и стоимость.',
  '101': 'Здравствуйте! Хочу заказать «Букет из 101 розы». Подскажите, пожалуйста, наличие и стоимость.',
};

async function botRequest(token, method, body) {
  return fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function html(body) {
  return new Response(body, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}

function errorPage(message) {
  return html(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Ошибка авторизации</title>
<style>body{font-family:system-ui,sans-serif;max-width:38em;margin:4em auto;padding:0 1em;color:#2d3a31}</style></head>
<body><h1>Не удалось войти</h1><p>${message}</p><p>Закрой это окно и попробуй ещё раз.</p></body></html>`);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/auth') {
      const state = crypto.randomUUID();
      const scope = url.searchParams.get('scope') || 'repo';
      const github = new URL('https://github.com/login/oauth/authorize');
      github.searchParams.set('client_id', env.GITHUB_CLIENT_ID ?? CLIENT_ID);
      github.searchParams.set('scope', scope);
      github.searchParams.set('state', state);
      github.searchParams.set('allow_signup', 'false');

      // Decap ждёт handshake: popup сообщает "authorizing:github", админка
      // отвечает тем же, и только после этого popup уходит на GitHub.
      const page = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Авторизация GitHub</title></head>
<body><p>Открываем GitHub…</p><script>
(function () {
  var target = window.opener;
  var origin = document.location.origin;
  function start() { target.postMessage('authorizing:github', '*'); }
  function onMessage(e) {
    if (e.source !== target || e.data !== 'authorizing:github') return;
    window.removeEventListener('message', onMessage);
    document.body.innerHTML = '<p>Подтвердите доступ в открывшемся окне GitHub…</p>';
    window.location.href = ${JSON.stringify(github.toString())};
  }
  window.addEventListener('message', onMessage);
  start();
})();
</script></body></html>`;

      return new Response(page, {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-store',
          'set-cookie': `decap_oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/callback`,
        },
      });
    }

    if (url.pathname === '/callback') {
      const code = url.searchParams.get('code');
      const state = url.searchParams.get('state');
      const cookies = request.headers.get('cookie') ?? '';
      const saved = cookies.match(/decap_oauth_state=([^;]+)/)?.[1];

      if (!code) return errorPage('GitHub не передал код авторизации.');
      if (!state || !saved || state !== saved) {
        return errorPage('Не совпал защитный код (state). Попробуй войти заново.');
      }

      const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID ?? CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
        }),
      });
      const data = await tokenResponse.json().catch(() => ({}));

      if (!data.access_token) {
        return errorPage(`GitHub не вернул токен: ${data.error_description ?? data.error ?? 'неизвестная ошибка'}`);
      }

      const payload = JSON.stringify({ token: data.access_token, provider: 'github' });
      return html(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Вход выполнен</title></head>
<body><p>Вход выполнен, закрываем окно…</p><script>
window.opener.postMessage('authorization:github:success:${payload.replace(/"/g, '\\"')}', '*');
window.close();
</script></body></html>`);
    }

    // Вебхук Telegram-бота: клиент пишет боту приватно, заявка уходит
    // в закрытую служебную группу / двум менеджерам (ADMIN_CHAT_ID через запятую).
    if (url.pathname === '/telegram-webhook' && request.method === 'POST') {
      const token = env.BOT_TOKEN;
      const adminIds = String(env.ADMIN_CHAT_ID ?? '')
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);
      if (!token || !adminIds.length) return new Response('Bot not configured', { status: 503 });

      const update = await request.json().catch(() => ({}));
      const message = update.message;
      if (!message || !message.text) return new Response('ok');

      const chatId = message.chat.id;
      const name = [message.from?.first_name, message.from?.last_name]
        .filter(Boolean)
        .join(' ') || 'Клиент';
      const text = message.text.trim();

      if (text.startsWith('/start')) {
        const code = text.split(/\s+/)[1] ?? '';
        const prompt = BOT_PROMPTS[code] ||
          'Здравствуйте! Хочу заказать букет из роз. Подскажите, пожалуйста, наличие и стоимость.';
        await botRequest(token, 'sendMessage', {
          chat_id: chatId,
          text: `Здравствуйте! Напишите, какой букет и когда нужен — передадим флористам.\n\nМожно скопировать готовый текст:\n«${prompt}»`,
        });
        return new Response('ok');
      }

      const notify = `Новая заявка с сайта\nОт: ${name}${chatId < 0 ? '' : ` (${chatId})`}\nОплата: не оплачено\n\n${text}`;
      await Promise.all(
        adminIds.map((id) => botRequest(token, 'sendMessage', { chat_id: id, text: notify })),
      );
      await botRequest(token, 'sendMessage', {
        chat_id: chatId,
        text: 'Спасибо! Заявка передана флористам, скоро ответим.',
      });
      return new Response('ok');
    }

    return new Response('Not found', { status: 404 });
  },
};
