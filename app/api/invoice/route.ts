import { NextRequest, NextResponse } from 'next/server';
import { isSecure, readSession, sameSite, tooMany } from '../../../lib/server/auth';
import { BEST_FIRST, LIGHT_FIRST, askModels, boxOf, goodPictures, num, placesOf, text } from '../../../lib/server/gemini';
import { invoiceRequest } from '../../../lib/server/invoice';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

type Raw = Record<string, unknown>;
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/**
 * Photo of a supplier's bill -> { readings: [bill, ...] }.
 * Two light models read it; with { best: true } the best model reads it once,
 * which the app asks for when the two differ or the sums are wrong. Nothing is stored here.
 */
export async function POST(req: NextRequest) {
  if (!sameSite(req) || (isSecure() && !readSession(req))) return fail('FORBIDDEN', 403);
  if (tooMany(req, 'photo', 24, 60000)) return fail('TOO_MANY', 429);
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail('NO_KEY', 500);
  let x: { image?: unknown; names?: unknown; hints?: unknown; best?: unknown };
  try { x = await req.json(); } catch { return fail('BAD_REQUEST', 400); }
  const image = String(x.image ?? '');
  if (!goodPictures([image]) || !Array.isArray(x.names) || x.names.length > 6000) return fail('BAD_REQUEST', 400);
  const names = x.names.map(n => text(n, 80)), hints = (Array.isArray(x.hints) ? x.hints : []).slice(0, 120).map(h => text(h, 140));
  const { readings, busy } = await askModels(key, x.best === true ? BEST_FIRST.slice(0, 1) : LIGHT_FIRST, x.best === true ? 1 : 2, invoiceRequest(image, names, hints), answer => !Array.isArray(answer.rows) ? null : ({
    company: text(answer.company, 80), billNo: text(answer.billNo, 40), date: text(answer.date, 10), discount: num(answer.discount, 1e7), vat: num(answer.vat, 1e7), payable: num(answer.payable, 1e8),
    rows: answer.rows.slice(0, 80).map((r: Raw) => ({
      original: text(r.original, 90), written: text(r.written, 90), form: text(r.form, 20), pack: text(r.pack, 20), perPack: Math.round(num(r.perPack, 5000)), packs: num(r.packs, 100000), free: num(r.free, 100000),
      price: num(r.price, 1e6), amount: num(r.amount, 1e7), mrp: num(r.mrp, 1e6), batch: text(r.batch, 30), expiry: /^20\d\d-(0[1-9]|1[0-2])$/.test(String(r.expiry)) ? String(r.expiry) : '',
      shop: placesOf(r.shop, names.length), sure: r.sure === true, box: boxOf(r.box),
    })).filter(r => r.written || r.original),
  }), 28000);
  return readings.length ? NextResponse.json({ readings }) : fail(busy ? 'BUSY' : 'AI_FAILED', 502);
}
