"use client";
import type { ReadItem } from './prescription';

/** Smaller JPEG, turned upright: quick to send on mobile data, still sharp enough to read. */
export const shrink = async (file: File): Promise<string> => {
  const picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 1800 / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale); canvas.height = Math.round(picture.height * scale);
  canvas.getContext('2d')!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  return canvas.toDataURL('image/jpeg', 0.82);
};
const ERRORS: Record<string, [string, string]> = {
  PHOTO: ['This photo could not be opened. Take it again.', 'এই ছবিটি খোলা যায়নি। আবার তুলুন।'],
  OFFLINE: ['No internet. The photo can only be read online.', 'ইন্টারনেট নেই। ছবি পড়তে ইন্টারনেট লাগবে।'],
  BUSY: ['The AI is busy or its free limit is used up. Try again in a minute.', 'AI এখন ব্যস্ত বা ফ্রি লিমিট শেষ। এক মিনিট পর আবার চেষ্টা করুন।'],
  TOO_MANY: ['Too many photos at once. Wait a minute.', 'একসাথে অনেক ছবি হয়েছে। এক মিনিট অপেক্ষা করুন।'],
  NO_KEY: ['AI is not set up: GEMINI_API_KEY is missing on the server.', 'AI সেটআপ করা নেই: সার্ভারে GEMINI_API_KEY নেই।'],
  EMPTY: ['No medicine could be read. Take a closer, brighter photo.', 'কোনো ওষুধ পড়া যায়নি। কাছ থেকে, আলোতে পরিষ্কার ছবি তুলুন।'],
  SEND: ['Could not send to the computer. Check the internet and send again.', 'কম্পিউটারে পাঠানো যায়নি। ইন্টারনেট দেখে আবার পাঠান।'],
};
export const photoError = (code: string): [string, string] => ERRORS[code] || ['The photo could not be read. Please try again.', 'ছবিটি পড়া যায়নি। আবার চেষ্টা করুন।'];

/** Read a shrunk photo. `shop` in the result is a position in `names`. Throws an Error whose message is one of the codes above. */
export const readPhoto = async (jpeg: string, names: string[], signal?: AbortSignal): Promise<ReadItem[]> => {
  let res: Response, x: { error?: string; medicines?: ReadItem[] };
  try {
    res = await fetch('/api/prescription', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal, body: JSON.stringify({ image: jpeg.slice(jpeg.indexOf(',') + 1), names }) });
    x = await res.json();
  } catch { throw new Error(navigator.onLine ? 'AI_FAILED' : 'OFFLINE'); }
  if (!res.ok) throw new Error(x.error || 'AI_FAILED');
  if (!x.medicines?.length) throw new Error('EMPTY');
  return x.medicines;
};
