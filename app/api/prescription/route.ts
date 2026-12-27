import { NextRequest, NextResponse } from 'next/server';
import { isSecure, readSession, sameSite, tooMany } from '../../../lib/server/auth';
import { lineRequest, pageRequest } from '../../../lib/server/prescription';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Two different models read every photo at the same time; the app trusts only
// what both see. When one is busy or over its free limit, the next in the list
// takes its place. Measured on messy test pages with this shop's list:
// gemini-3-flash made the fewest mistakes on messy English and Bangla (4-10 s);
// the lite models are about as quick but miss more.
const MODELS = [process.env.GEMINI_VISION_MODEL, 'gemini-3-flash-preview', 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'].filter((m, i, a): m is string => !!m && a.indexOf(m) === i);
const READERS = 2;
// The free plan allows the best model only 20 times a day, so it is kept for the
// whole page. With billing on the key, set GEMINI_PAID=1: it reads the enlarged lines too.
const LINE_MODELS = process.env.GEMINI_PAID === '1' ? MODELS : [...MODELS.filter(m => /lite/.test(m)), ...MODELS.filter(m => !/lite/.test(m))];

type Raw = Record<string, unknown>;
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const num = (v: unknown, max: number) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0; };
const text = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const clean = (m: Raw, names: number) => ({
  original: text(m.original, 80), written: text(m.written, 80), strength: text(m.strength, 30), form: text(m.form, 20), perDay: num(m.perDay, 24), days: num(m.days, 365), sure: m.sure === true,
  shop: (Array.isArray(m.shop) ? m.shop : []).filter((n): n is number => Number.isInteger(n) && n >= 0 && n < names).filter((n, i, a) => a.indexOf(n) === i).slice(0, 3),
  box: Array.isArray(m.box) && m.box.length === 4 && m.box.every(n => Number.isFinite(n)) ? m.box.map(n => Math.max(0, Math.min(1000, Number(n)))) : null,
});

/**
 * Page: { image, names, hints }  -> { readings: [[medicine, ...], ...], strong }, one list per model.
 * `strong`: the best model was one of them.
 * Lines: { lines: [image, ...], names, hints } -> the same, one medicine per picture.
 * Nothing is stored here.
 */
export async function POST(req: NextRequest) {
  if (!sameSite(req) || (isSecure() && !readSession(req))) return fail('FORBIDDEN', 403);
  if (tooMany(req, 'prescription', 24, 60000)) return fail('TOO_MANY', 429);
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail('NO_KEY', 500);
  let x: { image?: unknown; lines?: unknown; names?: unknown; hints?: unknown };
  try { x = await req.json(); } catch { return fail('BAD_REQUEST', 400); }
  const pictures = (Array.isArray(x.lines) ? x.lines : [x.image]).map(String), wholePage = !Array.isArray(x.lines);
  if (!pictures.length || pictures.length > 16 || pictures.reduce((n, p) => n + p.length, 0) > 4_000_000 || !pictures.every(p => /^[A-Za-z0-9+/]{100,}=*$/.test(p)) || !Array.isArray(x.names) || x.names.length > 6000) return fail('BAD_REQUEST', 400);
  const names = x.names.map(n => text(n, 80)), hints = (Array.isArray(x.hints) ? x.hints : []).slice(0, 80).map(h => text(h, 120));
  const request = wholePage ? pageRequest(pictures[0], names, hints) : lineRequest(pictures, names, hints);

  let busy = false, strong = false;
  const waiting = [...(wholePage ? MODELS : LINE_MODELS)], until = Date.now() + 40000;
  const reader = async (): Promise<ReturnType<typeof clean>[] | null> => {
    for (let model = waiting.shift(); model; model = waiting.shift()) {
      const left = until - Date.now();
      if (left < 4000) return null;
      try {
        const body = /^gemini-3-/.test(model) ? { ...request, generationConfig: { ...request.generationConfig, thinkingConfig: { thinkingLevel: 'low' } } } : request;
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body), signal: AbortSignal.timeout(Math.min(left, 16000)),
        });
        if (!res.ok) { console.error('[prescription]', model, res.status); busy ||= res.status === 429 || res.status === 503; continue; }
        const data = await res.json();
        const answer = (data?.candidates?.[0]?.content?.parts ?? []).filter((p: { text?: string; thought?: boolean }) => p.text && !p.thought).map((p: { text: string }) => p.text).join('');
        const list = JSON.parse(answer)?.medicines;
        if (!Array.isArray(list) || (!wholePage && list.length !== pictures.length)) continue;
        strong ||= !/lite/.test(model);
        const medicines = list.slice(0, 40).map((m: Raw) => clean(m, names.length));
        return wholePage ? medicines.filter(m => m.written || m.original) : medicines;
      } catch (e) { console.error('[prescription]', model, e instanceof Error ? e.name : 'error'); }
    }
    return null;
  };
  const readings = (await Promise.all(Array.from({ length: READERS }, reader))).filter(r => r !== null);
  return readings.length ? NextResponse.json({ readings, strong }) : fail(busy ? 'BUSY' : 'AI_FAILED', 502);
}
