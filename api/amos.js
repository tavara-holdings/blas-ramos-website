import Anthropic from '@anthropic-ai/sdk';
import persona from './_persona.js';
import knowledge from './_knowledge.js';

const MODEL = 'claude-opus-5-6';
export const maxDuration = 60;
const MAX_MS = Number(process.env.AMOS_MAX_MS) || 30000;
const MAX_CHARS = 600, MAX_TURNS = 12, PER_MINUTE = 8, PER_DAY = 60;
const seen = new Map(); // per running instance only; the hard ceiling is the spend limit on the AI account

function limited(ip) {
  const now = Date.now();
  const hits = (seen.get(ip) || []).filter((t) => now - t < 864e5);
  if (hits.length >= PER_DAY || hits.filter((t) => now - t < 6e4).length >= PER_MINUTE) return true;
  hits.push(now); seen.set(ip, hits);
  if (seen.size > 5000) seen.delete(seen.keys().next().value);
  return false;
}
function allowed(origin) {
  if (persona.origins.includes(origin)) return true;
  if (!origin || process.env.VERCEL_ENV === 'production') return false;
  return [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].filter(Boolean).some((h) => origin === 'https://' + h);
}
const json = (o, status = 200) => Response.json(o, { status, headers: { 'Cache-Control': 'no-store' } });

// Text only, alternating turns, starting and ending with the visitor
function clean(messages) {
  if (!Array.isArray(messages)) return null;
  const out = [];
  for (const m of messages.slice(-MAX_TURNS)) {
    if (!m || typeof m.content !== 'string' || !['user', 'assistant'].includes(m.role)) return null;
    const content = m.content.trim().slice(0, m.role === 'user' ? MAX_CHARS : 2000);
    if (!content) continue;
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content += '\n' + content; else out.push({ role: m.role, content });
  }
  while (out.length && out[0].role !== 'user') out.shift();
  return out.length && out[out.length - 1].role === 'user' ? out : null;
}

export async function GET() { return json({ live: !!process.env.ANTHROPIC_API_KEY }); }

export async function POST(request) {
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: 'offline' }, 503);
  if (!allowed(request.headers.get('origin'))) return json({ error: 'origin' }, 403);
  if (limited((request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim())) return json({ error: 'busy' }, 429);
  let messages, page = '';
  try {
    const body = await request.json();
    messages = clean(body.messages);
    // only a real page of this site is passed on, never free text
    if (/^\/(programs|services|diary|speaker)\/[a-z0-9-]{1,60}\/$/.test(body.page) && knowledge.includes(body.page)) page = body.page;
  } catch { messages = null; }
  if (!messages) return json({ error: 'request' }, 400);

  const client = new Anthropic({ timeout: 25000, maxRetries: 1 });
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 2000,
    output_config: { effort: 'low' },
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: [{ type: 'text', text: persona.rules + '\n\n<website>\n' + knowledge + '\n</website>', cache_control: { type: 'ephemeral' } },
      ...(page ? [{ type: 'text', text: 'The visitor is reading the page ' + page + ' now. "This program", "this service" or "this" usually means that page.' }] : [])],
    messages
  });
  const timer = setTimeout(() => stream.abort(), MAX_MS); // the SDK timeout does not cover a stream that stalls midway
  const enc = new TextEncoder();
  const body = new ReadableStream({
    async start(out) {
      try {
        for await (const e of stream) if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') out.enqueue(enc.encode(e.delta.text));
        const m = await stream.finalMessage();
        // counts only: visitor words are never logged
        console.log('amos', m.stop_reason, m.usage.input_tokens, m.usage.cache_read_input_tokens, m.usage.output_tokens);
        if (m.stop_reason !== 'end_turn') throw new Error(m.stop_reason); // refused or cut off: the page shows a prepared answer
        out.close();
      } catch (err) {
        console.error('amos error', err instanceof Anthropic.APIError ? err.status : err.name);
        out.error(err);
      } finally { clearTimeout(timer); }
    },
    cancel() { clearTimeout(timer); stream.abort(); }
  });
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}
