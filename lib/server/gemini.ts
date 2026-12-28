// Asks several AI models the same question about a photo, at the same time.
// When one is busy or over its free limit, the next in the list takes its place.
type Raw = Record<string, unknown>;

/**
 * Measured on messy test pages: gemini-3-flash makes the fewest mistakes, but the
 * free plan allows it only 20 times a day. The lite models are nearly free of limits.
 * With billing on the key, set GEMINI_PAID=1 and the best model is used everywhere.
 */
const ALL = [process.env.GEMINI_VISION_MODEL, 'gemini-3-flash-preview', 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'].filter((m, i, a): m is string => !!m && a.indexOf(m) === i);
const light = (m: string) => /lite/.test(m);
export const BEST_FIRST = ALL;
export const LIGHT_FIRST = process.env.GEMINI_PAID === '1' ? ALL : [...ALL.filter(light), ...ALL.filter(m => !light(m))];

export const num = (v: unknown, max: number) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0; };
export const text = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
export const boxOf = (v: unknown) => Array.isArray(v) && v.length === 4 && v.every(n => Number.isFinite(n)) ? v.map(n => Math.max(0, Math.min(1000, Number(n)))) : null;
export const placesOf = (v: unknown, names: number) => (Array.isArray(v) ? v : []).filter((n): n is number => Number.isInteger(n) && n >= 0 && n < names).filter((n, i, a) => a.indexOf(n) === i).slice(0, 3);

/** `parse` returns null when an answer cannot be used. `strong`: the best model was one of those that answered. */
export const askModels = async <T,>(key: string, models: string[], readers: number, request: { generationConfig: Raw } & Raw, parse: (answer: Raw) => T | null, each = 16000) => {
  let busy = false, strong = false;
  const waiting = [...models], until = Date.now() + 45000;
  const reader = async (): Promise<T | null> => {
    for (let model = waiting.shift(); model; model = waiting.shift()) {
      const left = until - Date.now();
      if (left < 4000) return null;
      try {
        const body = /^gemini-3-/.test(model) ? { ...request, generationConfig: { ...request.generationConfig, thinkingConfig: { thinkingLevel: 'low' } } } : request;
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body), signal: AbortSignal.timeout(Math.min(left, each)),
        });
        if (!res.ok) { console.error('[photo]', model, res.status); busy ||= res.status === 429 || res.status === 503; continue; }
        const data = await res.json();
        const answer = (data?.candidates?.[0]?.content?.parts ?? []).filter((p: { text?: string; thought?: boolean }) => p.text && !p.thought).map((p: { text: string }) => p.text).join('');
        const out = parse(JSON.parse(answer) as Raw);
        if (out === null) continue;
        strong ||= !light(model);
        return out;
      } catch (e) { console.error('[photo]', model, e instanceof Error ? e.name : 'error'); }
    }
    return null;
  };
  const all = await Promise.all(Array.from({ length: readers }, reader));
  return { readings: all.filter(r => r !== null) as T[], strong, busy };
};

/** JPEGs as base64, not too many and not too big. */
export const goodPictures = (pictures: string[]) => pictures.length > 0 && pictures.length <= 16 && pictures.reduce((n, p) => n + p.length, 0) <= 4_000_000 && pictures.every(p => /^[A-Za-z0-9+/]{100,}=*$/.test(p));
