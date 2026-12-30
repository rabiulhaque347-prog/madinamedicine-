// The assistant's window to the outside world. See lib/server/outside.ts.
import { NextRequest, NextResponse } from 'next/server';
import { isSecure, readSession, sameSite } from '../../../lib/server/auth';
import { exchangeRate, getNews, mayOpen, medicineFacts, readPage } from '../../../lib/server/outside';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const hits: number[] = [];
export async function POST(req: NextRequest) {
  if (!sameSite(req) || (isSecure() && !readSession(req))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const now = Date.now();
  while (hits.length && now - hits[0] > 60_000) hits.shift();
  if (hits.length >= 30) return NextResponse.json({ ok: false, error: 'Too many look-ups. Wait a minute.' });
  hits.push(now);
  const x = await req.json().catch(() => null);
  if (!x || typeof x !== 'object') return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  if (x.kind === 'news') return NextResponse.json(await getNews(Array.isArray(x.words) ? x.words.slice(0, 12).map((w: unknown) => String(w).slice(0, 40)) : []));
  if (x.kind === 'medicine') return NextResponse.json(await medicineFacts(String(x.generic ?? '')));
  if (x.kind === 'rate') return NextResponse.json(await exchangeRate(String(x.currency ?? '')));
  if (x.kind === 'page') {
    const url = mayOpen(String(x.url ?? ''), x.typedByUser === true);
    if (!url) return NextResponse.json({ ok: false, error: 'This address is not on the list of trusted sites. Only the user can ask for it, by typing the full link.' });
    const key = process.env.GEMINI_API_KEY;
    return NextResponse.json(key ? await readPage(key, url, String(x.question ?? 'What does it say?').slice(0, 400)) : { ok: false, error: 'AI key is missing.' });
  }
  return NextResponse.json({ error: 'Bad request' }, { status: 400 });
}
