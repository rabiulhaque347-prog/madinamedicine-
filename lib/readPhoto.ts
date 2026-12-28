"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
// Photo of a prescription -> lines with the shop's medicines:
//   1. the whole page is read by two AI models at once (app/api/prescription)
//   2. their readings are compared (lib/prescription)
//   3. lines that are not clear are cut out, enlarged and read again
import { alignReadings, isDoubtful, settle, type Learned, type Line, type Reading } from './prescription';

const ERRORS: Record<string, [string, string]> = {
  PHOTO: ['This photo could not be opened. Take it again.', 'এই ছবিটি খোলা যায়নি। আবার তুলুন।'],
  OFFLINE: ['No internet. The photo can only be read online.', 'ইন্টারনেট নেই। ছবি পড়তে ইন্টারনেট লাগবে।'],
  BUSY: ['The AI is busy or its free limit is used up. Try again in a minute.', 'AI এখন ব্যস্ত বা ফ্রি লিমিট শেষ। এক মিনিট পর আবার চেষ্টা করুন।'],
  TOO_MANY: ['Too many photos at once. Wait a minute.', 'একসাথে অনেক ছবি হয়েছে। এক মিনিট অপেক্ষা করুন।'],
  NO_KEY: ['AI is not set up: GEMINI_API_KEY is missing on the server.', 'AI সেটআপ করা নেই: সার্ভারে GEMINI_API_KEY নেই।'],
  EMPTY: ['No medicine could be read. Take a closer, brighter photo.', 'কোনো ওষুধ পড়া যায়নি। কাছ থেকে, আলোতে পরিষ্কার ছবি তুলুন।'],
  NO_BILL: ['No products could be read. Lay the bill flat and take the whole page.', 'কোনো ওষুধ পড়া যায়নি। রিসিটটি সমান করে রেখে পুরো পাতার ছবি তুলুন।'],
  SEND: ['Could not send to the computer. Check the internet and send again.', 'কম্পিউটারে পাঠানো যায়নি। ইন্টারনেট দেখে আবার পাঠান।'],
};
export const photoError = (code: string): [string, string] => ERRORS[code] || ['The photo could not be read. Please try again.', 'ছবিটি পড়া যায়নি। আবার চেষ্টা করুন।'];

export type Stage = 'photo' | 'reading' | 'zoom' | 'done';
/** `crop`: that line of handwriting as a small picture, to compare with the medicine. */
export interface ReadLine extends Line { crop: string | null }

export const draw = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export const jpeg = (c: HTMLCanvasElement, q: number) => c.toDataURL('image/jpeg', q);
export const bare = (data: string) => data.slice(data.indexOf(',') + 1);
/** The photo turned upright, and a smaller JPEG of it to send. */
export const openPhoto = async (file: File, max: number): Promise<{ photo: ImageBitmap; page: string }> => {
  try {
    const photo = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, max / Math.max(photo.width, photo.height)), c = draw(photo.width * scale, photo.height * scale);
    c.getContext('2d')!.drawImage(photo, 0, 0, c.width, c.height);
    return { photo, page: jpeg(c, 0.85) };
  } catch { throw new Error('PHOTO'); }
};
/** Dark ink on white, whatever the light in the shop was. */
const sharpen = (c: HTMLCanvasElement) => {
  const g = c.getContext('2d', { willReadFrequently: true })!, img = g.getImageData(0, 0, c.width, c.height), d = img.data;
  const seen = new Uint32Array(256), all = d.length / 4;
  for (let i = 0; i < d.length; i += 4) { const v = Math.min(d[i], d[i + 1], d[i + 2]); d[i] = v; seen[v]++; } // blue and red ink become dark too
  const at = (part: number) => { let n = 0; for (let v = 0; v < 256; v++) { n += seen[v]; if (n >= all * part) return v; } return 255; };
  const low = at(0.01), high = Math.max(low + 30, at(0.6));
  for (let i = 0; i < d.length; i += 4) { const v = Math.max(0, Math.min(255, ((d[i] - low) * 255) / (high - low))); d[i] = d[i + 1] = d[i + 2] = v; }
  g.putImageData(img, 0, 0);
};

const ask = async (body: object, signal?: AbortSignal): Promise<{ readings: Reading[][]; strong?: boolean }> => {
  let res: Response, x: { error?: string; readings?: Reading[][]; strong?: boolean };
  try {
    res = await fetch('/api/prescription', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal, body: JSON.stringify(body) });
    x = await res.json();
  } catch { throw new Error(navigator.onLine ? 'AI_FAILED' : 'OFFLINE'); }
  if (!res.ok || !x.readings) throw new Error(x.error || 'AI_FAILED');
  return { readings: x.readings, strong: x.strong };
};

/** Throws an Error whose message is one of the codes above. */
export const readPhoto = async (file: File, meds: any[], learned: Learned, on: (stage: Stage, picture: string) => void, signal?: AbortSignal): Promise<ReadLine[]> => {
  const { photo, page } = await openPhoto(file, 2000);
  try {
    on('reading', page);
    const names = meds.map(m => m.name), hints = Object.entries(learned).sort((a, b) => b[1].n - a[1].n).slice(0, 80).map(([k, v]) => `${k} = ${v.name}`);
    const { readings: lists, strong } = await ask({ image: bare(page), names, hints }, signal);
    const lines = alignReadings(lists).map(readings => ({ readings, line: settle(readings, meds, learned, lists.length) }));
    if (!lines.length) throw new Error('EMPTY');

    /** The line as a picture. A little air around it: the AI's boxes are not exact. */
    const cut = (readings: Reading[], width: number, clear: boolean): HTMLCanvasElement | null => {
      const box = readings.find(r => r.box && r.box[2] > r.box[0] && r.box[3] > r.box[1])?.box;
      if (!box) return null;
      const high = Math.min(120, box[2] - box[0]), top = Math.max(0, box[0] - high * 0.3), bottom = Math.min(1000, box[0] + high * 1.3), left = Math.max(0, box[1] - 15), right = Math.min(1000, box[3] + 25);
      const w = ((right - left) / 1000) * photo.width, h = ((bottom - top) / 1000) * photo.height, k = clear ? Math.min(4, width / w) : Math.min(1, width / w);
      const c = draw(w * k, h * k), g = c.getContext('2d')!;
      g.imageSmoothingQuality = 'high';
      g.drawImage(photo, (left / 1000) * photo.width, (top / 1000) * photo.height, w, h, 0, 0, c.width, c.height);
      if (clear) sharpen(c);
      return c;
    };
    // A messy page: even lines that seem clear are read again, because two models can make the same mistake.
    const messy = lines.filter(x => isDoubtful(x.line)).length >= lines.length * 0.3;
    const hard = lines.map(x => ({ ...x, picture: messy || isDoubtful(x.line) ? cut(x.readings, 1400, true) : null })).filter(x => x.picture).slice(0, 14);
    if (hard.length) {
      on('zoom', page);
      try {
        const { readings: again } = await ask({ lines: hard.map(x => bare(jpeg(x.picture!, 0.85))), names, hints }, signal);
        for (const [i, x] of hard.entries()) {
          const own = lines.find(l => l.readings === x.readings)!;
          own.readings = [...x.readings, ...again.map(list => list[i])];
          own.line = settle(own.readings, meds, learned, Math.max(lists.length, 2));
        }
      } catch { if (signal?.aborted) throw new Error('STOPPED'); /* the first look still counts */ }
    }
    // Only the lighter models were free (they make the same mistakes) and the page is not plain: a person ticks.
    if (!strong && hard.length) for (const x of lines) x.line = { ...x.line, agreed: x.line.taught };
    on('done', page);
    return lines.map(({ readings, line }) => { const c = cut(readings, 520, false); return { ...line, crop: c ? jpeg(c, 0.6) : null }; });
  } finally { photo.close(); }
};
