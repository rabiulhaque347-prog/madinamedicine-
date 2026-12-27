import { NextRequest, NextResponse } from 'next/server';
import { isSecure, readSession, sameSite, tooMany } from '../../../lib/server/auth';
import { prescriptionRequest } from '../../../lib/server/prescription';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Tried in this order: when one is busy or over its free limit, the next one answers.
// On this shop's key these read a page in about 3 s; the bigger models took over 20 s.
const MODELS = [process.env.GEMINI_VISION_MODEL, 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'].filter((m, i, a): m is string => !!m && a.indexOf(m) === i);

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Photo of a prescription + the shop's medicine names -> what is prescribed. The photo is not stored. */
export async function POST(req: NextRequest) {
  if (!sameSite(req) || (isSecure() && !readSession(req))) return fail('FORBIDDEN', 403);
  if (tooMany(req, 'prescription', 15, 60000)) return fail('TOO_MANY', 429);
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail('NO_KEY', 500);
  let x: { image?: unknown; names?: unknown };
  try { x = await req.json(); } catch { return fail('BAD_REQUEST', 400); }
  const image = typeof x.image === 'string' ? x.image : '';
  if (!image || image.length > 3_500_000 || !/^[A-Za-z0-9+/]+=*$/.test(image) || !Array.isArray(x.names) || x.names.length > 6000) return fail('BAD_REQUEST', 400);
  const names = x.names.map(n => String(n).replace(/\s+/g, ' ').slice(0, 80));
  const body = JSON.stringify(prescriptionRequest(image, names));

  let busy = false;
  const until = Date.now() + 50000;
  for (const model of MODELS) {
    const left = until - Date.now();
    if (left < 4000) break;
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body, signal: AbortSignal.timeout(Math.min(left, 18000)),
      });
      if (!res.ok) { console.error('[prescription]', model, res.status); busy ||= res.status === 429 || res.status === 503; continue; }
      const data = await res.json();
      const text = (data?.candidates?.[0]?.content?.parts ?? []).filter((p: { text?: string; thought?: boolean }) => p.text && !p.thought).map((p: { text: string }) => p.text).join('');
      const list = JSON.parse(text)?.medicines;
      if (!Array.isArray(list)) continue;
      const num = (v: unknown, max: number) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0; };
      return NextResponse.json({
        medicines: list.slice(0, 40).map((m: Record<string, unknown>) => ({
          written: String(m.written ?? '').slice(0, 80), strength: String(m.strength ?? '').slice(0, 30), form: String(m.form ?? '').slice(0, 20),
          perDay: num(m.perDay, 24), days: num(m.days, 365), sure: m.sure === true,
          shop: Number.isInteger(m.shop) && (m.shop as number) >= 0 && (m.shop as number) < names.length ? m.shop : -1,
        })).filter((m: { written: string }) => m.written.trim()),
      });
    } catch (e) { console.error('[prescription]', model, e instanceof Error ? e.name : 'error'); }
  }
  return fail(busy ? 'BUSY' : 'AI_FAILED', 502);
}
