// NOON Tech newsletter: collects subscriptions from the website into Workers KV (one key per address).
// POST /subscribe  {email, lang, source, consent: true, website: ""}  -> 200 {ok:true}
// GET  /health -> {ok:true}
const ORIGINS = ['https://noontech.noonselection.com', 'https://noonelche-cyber.github.io'];
const LANGS = ['fr', 'es', 'en', 'it', 'nl', 'de'];
const CONSENT = 'consent-2026-12-15';
const EMAIL = /^[^\s@<>()",;:]{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}$/;

function cors(req) {
  const o = req.headers.get('Origin') || '';
  const local = /^http:\/\/localhost(:\d+)?$/.test(o);
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) || local ? o : ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}
const json = (req, status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(req) } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    if (url.pathname === '/health') return json(req, 200, { ok: true });
    if (url.pathname !== '/subscribe' || req.method !== 'POST') return json(req, 404, { ok: false });
    if (Number(req.headers.get('Content-Length') || 0) > 2048) return json(req, 413, { ok: false, error: 'too_large' });
    let b;
    try { b = await req.json(); } catch { return json(req, 400, { ok: false, error: 'bad_request' }); }
    if (b.website) return json(req, 200, { ok: true }); // honeypot: bots get a silent success
    const email = String(b.email || '').trim();
    if (!EMAIL.test(email) || email.length > 254) return json(req, 400, { ok: false, error: 'bad_email' });
    if (b.consent !== true) return json(req, 400, { ok: false, error: 'no_consent' });
    const key = 'sub:' + email.toLowerCase();
    const old = await env.SUBS.get(key, 'json');
    if (old && old.brevo !== 'error') return json(req, 200, { ok: true, already: true });
    const rec = {
      email,
      lang: LANGS.includes(b.lang) ? b.lang : 'en',
      source: String(b.source || '').slice(0, 80),
      consent: CONSENT,
      at: new Date().toISOString(),
      country: req.cf?.country || '',
    };
    rec.brevo = await brevo(env, rec);
    await env.SUBS.put(key, JSON.stringify(rec));
    return json(req, 200, { ok: true, confirm: rec.brevo === 'doi_sent' });
  },
};

// Brevo double opt-in: Brevo emails a confirmation link; the contact joins the list only after the click.
// Needs the Worker secret BREVO_API_KEY and the vars BREVO_LIST_ID and BREVO_DOI_TEMPLATE_ID; otherwise KV only.
async function brevo(env, rec) {
  if (!env.BREVO_API_KEY || !env.BREVO_LIST_ID || !env.BREVO_DOI_TEMPLATE_ID) return 'off';
  try {
    const r = await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        email: rec.email,
        includeListIds: [Number(env.BREVO_LIST_ID)],
        templateId: Number(env.BREVO_DOI_TEMPLATE_ID),
        redirectionUrl: `https://noontech.noonselection.com/newsletter/?lang=${rec.lang}`,
        attributes: { LANG: rec.lang, SOURCE: rec.source },
      }),
    });
    return r.ok ? 'doi_sent' : 'error';
  } catch {
    return 'error';
  }
}
