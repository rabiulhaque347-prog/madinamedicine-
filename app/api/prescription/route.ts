import { NextRequest, NextResponse } from 'next/server';
import { isSecure, readSession, sameSite, tooMany } from '../../../lib/server/auth';
import { BEST_FIRST, LIGHT_FIRST, askModels, boxOf, goodPictures, num, placesOf, text } from '../../../lib/server/gemini';
import { lineRequest, pageRequest } from '../../../lib/server/prescription';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

type Raw = Record<string, unknown>;
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const clean = (m: Raw, names: number) => ({
  original: text(m.original, 80), written: text(m.written, 80), strength: text(m.strength, 30), form: text(m.form, 20), perDay: num(m.perDay, 24), days: num(m.days, 365), sure: m.sure === true,
  shop: placesOf(m.shop, names), box: boxOf(m.box),
});

/**
 * Page: { image, names, hints }  -> { readings: [[medicine, ...], ...], strong }, one list per model.
 * Lines: { lines: [image, ...], names, hints } -> the same, one medicine per picture.
 * Two models read every photo; the app trusts only what both see. Nothing is stored here.
 */
export async function POST(req: NextRequest) {
  if (!sameSite(req) || (isSecure() && !readSession(req))) return fail('FORBIDDEN', 403);
  if (tooMany(req, 'photo', 24, 60000)) return fail('TOO_MANY', 429);
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail('NO_KEY', 500);
  let x: { image?: unknown; lines?: unknown; names?: unknown; hints?: unknown };
  try { x = await req.json(); } catch { return fail('BAD_REQUEST', 400); }
  const wholePage = !Array.isArray(x.lines), pictures = (Array.isArray(x.lines) ? x.lines : [x.image]).map(String);
  if (!goodPictures(pictures) || !Array.isArray(x.names) || x.names.length > 6000) return fail('BAD_REQUEST', 400);
  const names = x.names.map(n => text(n, 80)), hints = (Array.isArray(x.hints) ? x.hints : []).slice(0, 80).map(h => text(h, 120));
  const { readings, strong, busy } = await askModels(key, wholePage ? BEST_FIRST : LIGHT_FIRST, 2, wholePage ? pageRequest(pictures[0], names, hints) : lineRequest(pictures, names, hints), answer => {
    const list = answer.medicines;
    if (!Array.isArray(list) || (!wholePage && list.length !== pictures.length)) return null;
    const medicines = list.slice(0, 40).map((m: Raw) => clean(m, names.length));
    return wholePage ? medicines.filter(m => m.written || m.original) : medicines;
  });
  return readings.length ? NextResponse.json({ readings, strong }) : fail(busy ? 'BUSY' : 'AI_FAILED', 502);
}
