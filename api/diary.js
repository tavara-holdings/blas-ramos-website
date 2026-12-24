// Diary sign-up: saves the person to the list, sends the welcome email, handles unsubscribe.
import { createHmac, timingSafeEqual } from 'node:crypto';

export const maxDuration = 20;
const SITE = 'https://blasramos.com';
const FROM = 'BLAS RAMOS <diary@tavaraholdings.com>';
const REPLY_TO = 'blas@optimapraxis.com';
const LIST = '41ec377e-4b02-48c1-8ab1-b81d718e97ad'; // Resend segment: BLAS RAMOS Diary
const PER_HOUR = 5;
const seen = new Map(); // per running instance

const key = () => process.env.RESEND_API_KEY;
const json = (o, status = 200) => Response.json(o, { status, headers: { 'Cache-Control': 'no-store' } });
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sign = (email) => createHmac('sha256', 'diary-unsubscribe:' + key()).update(email).digest('hex');
function verified(email, token) {
  const a = Buffer.from(sign(email)), b = Buffer.from(String(token || ''));
  return a.length === b.length && timingSafeEqual(a, b);
}
function validEmail(v) {
  const e = typeof v === 'string' ? v.trim().toLowerCase() : '';
  return e.length <= 254 && /^[^\s@<>"'(),;:\\]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(e) ? e : null;
}
function limited(ip) {
  const now = Date.now(), hits = (seen.get(ip) || []).filter((t) => now - t < 36e5);
  if (hits.length >= PER_HOUR) return true;
  hits.push(now); seen.set(ip, hits);
  if (seen.size > 5000) seen.delete(seen.keys().next().value);
  return false;
}
function allowed(origin) {
  if (origin === SITE) return true;
  if (!origin || process.env.VERCEL_ENV === 'production') return false;
  return [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].filter(Boolean).some((h) => origin === 'https://' + h);
}
async function resend(method, path, body) {
  const r = await fetch((process.env.VERCEL_ENV !== 'production' && process.env.RESEND_TEST_URL || 'https://api.resend.com') + path, {
    method, signal: AbortSignal.timeout(6000),
    headers: { Authorization: 'Bearer ' + key(), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await r.json().catch(() => ({}));
  if (r.status === 404 && (method === 'GET' || method === 'PATCH')) return null; // not on file; a failed add must never look like success
  if (!r.ok) throw new Error('resend ' + method + ' ' + r.status + ' ' + (data.name || ''));
  return data;
}
const unsubLink = (email) => SITE + '/api/diary/?u=' + encodeURIComponent(email) + '&t=' + sign(email);

function welcome(email) {
  const link = unsubLink(email);
  const lines = ['Thank you for signing up.',
    'You will get the next diary entry in your inbox. Raw. Unfiltered. No newsletter fluff. Just the next chapter: the falls, the builds and the rises, in leadership, speaking and life.',
    'While you wait, you can read the entries so far:'];
  const p = (t) => '<p style="margin:0 0 18px;font-size:16px;line-height:1.6;color:#22303c">' + t + '</p>';
  return {
    from: FROM, to: [email], reply_to: REPLY_TO, subject: 'Welcome to the diary of BLAS RAMOS',
    headers: { 'List-Unsubscribe': '<' + link + '>', 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    text: lines.join('\n\n') + '\n' + SITE + '/diary/\n\nBLAS RAMOS\n\nTo stop these emails: ' + link,
    html: '<div style="background:#f5f3ee;padding:32px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:36px 32px">' +
      lines.map(p).join('') +
      '<p style="margin:0 0 26px"><a href="' + SITE + '/diary/" style="display:inline-block;background:#12263a;color:#fff;text-decoration:none;padding:13px 24px;border-radius:8px;font-size:15px">Read the diary</a></p>' +
      p('<strong>BLAS RAMOS</strong>') +
      '<p style="margin:26px 0 0;padding-top:16px;border-top:1px solid #e5e2da;font-size:12px;line-height:1.5;color:#6b7680">You signed up at blasramos.com. <a href="' + esc(link) + '" style="color:#6b7680">Unsubscribe</a></p></div></div>'
  };
}

function page(title, text, form = '', status = 200) {
  return new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' + title + '</title></head><body style="margin:0;background:#f5f3ee;font-family:Arial,sans-serif;color:#22303c"><main style="max-width:460px;margin:14vh auto;padding:0 24px;text-align:center"><h1 style="font-size:26px">' + title + '</h1><p style="line-height:1.6">' + text + '</p>' + form + '<p><a href="/" style="color:#12263a">Back to blasramos.com</a></p></main></body></html>',
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
}

// Opening the link only shows a button, so email scanners cannot unsubscribe anyone
export async function GET(request) {
  const q = new URL(request.url).searchParams, email = validEmail(q.get('u'));
  if (!q.has('u')) return json({ live: !!key() });
  if (!key() || !email || !verified(email, q.get('t'))) return page('Link not valid', 'Please email ' + REPLY_TO + ' and you will be removed from the list.', '', 400);
  return page('Stop the diary emails?', 'You will no longer get new diary entries at ' + esc(email) + '.',
    '<form method="post"><button style="background:#12263a;color:#fff;border:0;border-radius:8px;padding:13px 26px;font-size:15px;cursor:pointer">Unsubscribe</button></form>');
}

export async function POST(request) {
  const q = new URL(request.url).searchParams;
  if (q.has('u')) {
    const email = validEmail(q.get('u'));
    if (!key() || !email || !verified(email, q.get('t'))) return page('Link not valid', 'Please email ' + REPLY_TO + ' and you will be removed from the list.', '', 400);
    try { await resend('PATCH', '/contacts/' + encodeURIComponent(email), { unsubscribed: true }); }
    catch (e) { console.error('diary unsubscribe failed:', e.message); return page('Something went wrong', 'Please email ' + REPLY_TO + ' and you will be removed from the list.', '', 502); }
    return page('You are unsubscribed', 'You will not get any more diary entries. Thank you for reading.');
  }
  if (!key()) return json({ error: 'offline' }, 503);
  if (!allowed(request.headers.get('origin'))) return json({ error: 'origin' }, 403);
  let body; try { body = await request.json(); } catch { body = null; }
  const email = validEmail(body && body.email);
  if (!email) return json({ error: 'email' }, 400);
  if (limited((request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim())) return json({ error: 'busy' }, 429);
  try {
    const path = '/contacts/' + encodeURIComponent(email), old = await resend('GET', path);
    if (!old) await resend('POST', '/contacts', { email, unsubscribed: false, segments: [{ id: LIST }] });
    else {
      const on = ((await resend('GET', path + '/segments')) || {}).data || [];
      const listed = on.some((x) => x.id === LIST);
      if (listed && !old.unsubscribed) return json({ ok: true }); // already on the list: no second welcome, same answer
      if (!listed) await resend('POST', path + '/segments/' + LIST);
      if (old.unsubscribed) await resend('PATCH', path, { unsubscribed: false });
    }
    try { await resend('POST', '/emails', welcome(email)); }
    catch (e) { console.error('diary welcome failed:', e.message); return json({ ok: true, welcome: false }); }
    return json({ ok: true });
  } catch (e) { console.error('diary sign-up failed:', e.message); return json({ error: 'list' }, 502); }
}
