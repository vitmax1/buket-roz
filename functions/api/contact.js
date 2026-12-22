// Бесплатный бэкенд формы: Cloudflare Pages Function.
// Заявка сохраняется в D1 (бесплатный план) и, если настроен бот, дублируется в Telegram.

function redirect(location) {
  return new Response(null, { status: 303, headers: { Location: location } });
}

function value(form, key) {
  return String(form.get(key) ?? '').trim();
}

export async function onRequestPost({ request, env }) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return redirect('/contacts/?error=1');
  }

  // Honeypot: боты заполняют скрытое поле, люди — нет.
  if (value(form, 'website')) return redirect('/thanks');

  const name = value(form, 'name');
  const phone = value(form, 'phone');
  const email = value(form, 'email');
  const message = value(form, 'message');
  const page = value(form, 'page');

  if (!name || !phone || !message || value(form, 'consent') !== 'yes') {
    return redirect('/contacts/?error=1');
  }

  // Cloudflare Turnstile — бесплатная невидимая капча.
  if (env.TURNSTILE_SECRET_KEY) {
    try {
      const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET_KEY,
          response: value(form, 'cf-turnstile-response'),
          remoteip: request.headers.get('CF-Connecting-IP') ?? '',
        }),
      });
      const result = await verify.json();
      if (!result.success) return redirect('/contacts/?error=1');
    } catch (error) {
      console.error('Turnstile verify failed', error);
      return redirect('/contacts/?error=1');
    }
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? '';
  let ipHash = '';
  if (ip) {
    const bytes = new TextEncoder().encode(ip + (env.IP_SALT ?? 'cvety-omsk'));
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    ipHash = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 16);
  }

  // D1: сохраняем заявку. Если база ещё не настроена — просто логируем ошибку.
  if (env.DB) {
    try {
      await env.DB.prepare(
        'INSERT INTO leads (name, phone, email, message, page, ip_hash) VALUES (?, ?, ?, ?, ?, ?)',
      )
        .bind(name, phone, email, message, page, ipHash)
        .run();
    } catch (error) {
      console.error('D1 insert failed', error);
    }
  }

  // Уведомление в Telegram (опционально).
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    const text = [
      '🌸 Новая заявка с сайта «Розовый букет»',
      `Имя: ${name}`,
      `Телефон: ${phone}`,
      email ? `Email: ${email}` : '',
      `Сообщение: ${message}`,
      page ? `Страница: ${page}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text,
          disable_web_page_preview: true,
        }),
      });
    } catch (error) {
      console.error('Telegram notify failed', error);
    }
  }

  return redirect('/thanks');
}
