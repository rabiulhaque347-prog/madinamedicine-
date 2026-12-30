// app/api/gemini/route.ts
// ------------------------------------------------------------
// Server-side proxy to the Google Gemini API (with tool calling).
// The API key lives ONLY here (process.env.GEMINI_API_KEY) and is
// never sent to the browser. Do not paste the key into page.tsx.
//
// The browser keeps the conversation and runs the tools (they read the
// shop data that lives in the browser/Firebase). This route only adds
// the system prompt + tool list and forwards the call to Gemini.
// ------------------------------------------------------------
import { NextRequest, NextResponse } from 'next/server';
import { isSecure, readSession, sameSite } from '../../../lib/server/auth';
import { TEACHING, nowInShop } from '../../../lib/server/assistant';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60; // seconds (Vercel). Local dev ignores this.

// Default: gemini-flash-lite-latest. On this shop's key it answered in ~0.6 s, while
// gemini-4-hydrogen took ~20 s even for one word and gemini-flash-latest did not answer in 30 s.
// Override with GEMINI_MODEL (in .env.local, and in Vercel's Environment Variables).
// Use  http://localhost:3000/api/gemini  to measure other models on your own key.
const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';

// Gemini 4 models think "high" by default, which is slow (20-40+ s per step). For a chat
// assistant that calls tools several times, "low" is much faster. Set GEMINI_THINKING_LEVEL
// to low | medium | high | xhigh to change it, or to "off" to not send the setting at all.
const THINKING = (process.env.GEMINI_THINKING_LEVEL ?? 'low').trim().toLowerCase();
const SEND_THINKING = /^gemini-4-/.test(MODEL) && ['low', 'medium', 'high', 'xhigh'].includes(THINKING);

const SPARE = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.5-flash'];

const MAX_CONTENTS = 80;
const MAX_PARTS = 16;
const MAX_BODY_CHARS = 300_000;

// Best-effort per-IP limit (in-memory; resets when the server instance restarts).
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter(ts => now - ts < 60_000);
    recent.push(now);
    hits.set(ip, recent);
    if (hits.size > 5000) hits.clear();
    return recent.length > 40; // one question can need several model calls (tool loop)
}


// ---------- tool declarations ----------
const S = (description: string) => ({ type: 'STRING', description });
const N = (description: string) => ({ type: 'NUMBER', description });
const I = (description: string) => ({ type: 'INTEGER', description });

type GeminiSchema = {
    type: string;
    description?: string;
    enum?: string[];
    properties?: Record<string, GeminiSchema>;
    items?: GeminiSchema;
    required?: string[];
};
type GeminiFunctionDeclaration = { name: string; description: string; parameters?: GeminiSchema };
type JsonObject = Record<string, unknown>;
type GeminiGenerationConfig = { maxOutputTokens: number; temperature?: number; thinkingConfig?: { thinkingLevel: string } };

const ALL_TOOLS: GeminiFunctionDeclaration[] = [
    { name: 'get_overview', description: 'Shop snapshot: inventory counts (out of stock, low, expired, expiring), stock value, sales today / last 7 days / this month, outstanding dues, this month\'s expenses. Start here for general questions.' },
    {
        name: 'search_medicines', description: 'Search or list medicines in inventory. Returns ref, name, generic, category, stock, price, expiry, supplier, rack.',
        parameters: {
            type: 'OBJECT', properties: {
                query: S('Text to match in name, generic name, category or supplier. Optional.'),
                filter: { type: 'STRING', enum: ['all', 'low_stock', 'out_of_stock', 'expired', 'expiring_soon'], description: 'Optional stock/expiry filter. expiring_soon = within 90 days.' },
                limit: I('Max rows, default 25, max 60.'),
            }
        }
    },
    {
        name: 'get_sales', description: 'Sales summary for a date range: totals, per-day figures, best sellers, payment methods, optionally the invoices themselves. Default range is the last 7 days.',
        parameters: {
            type: 'OBJECT', properties: {
                from: S('Start date YYYY-MM-DD (shop local time).'), to: S('End date YYYY-MM-DD.'),
                include_invoices: { type: 'BOOLEAN', description: 'Also list individual invoices (newest first).' },
                limit: I('Max invoices to list, default 20, max 50.'),
            }
        }
    },
    {
        name: 'get_dues', description: 'Customers with outstanding due (customer name, amount due, open invoices). No phone numbers.',
        parameters: { type: 'OBJECT', properties: { query: S('Customer name filter. Optional.'), limit: I('Max customers, default 25, max 60.') } }
    },
    {
        name: 'get_expenses', description: 'Shop expenses for a date range: total, by category, and recent entries.',
        parameters: { type: 'OBJECT', properties: { from: S('YYYY-MM-DD'), to: S('YYYY-MM-DD'), limit: I('Max entries, default 25, max 60.') } }
    },
    {
        name: 'get_purchases', description: 'Stock-in / purchase records from suppliers, with totals.',
        parameters: { type: 'OBJECT', properties: { from: S('YYYY-MM-DD'), to: S('YYYY-MM-DD'), company: S('Supplier/company name filter.'), limit: I('Max rows, default 25, max 60.') } }
    },
    {
        name: 'get_period_report', description: 'How a period went: sales, bills, average, cash, new due, due collected, returns, purchases, profit, expenses, net profit, sales by hour and weekday, and the same figures for the equally long period before it. Use for days, weeks, months and comparisons.',
        parameters: { type: 'OBJECT', properties: { from: S('First day, YYYY-MM-DD, of the period the user asked about.'), to: S('Last day, YYYY-MM-DD.'), compare_from: S('Optional other period to compare with, start.'), compare_to: S('Its end.') }, required: ['from', 'to'] }
    },
    {
        name: 'get_reorder_plan', description: 'What to order now: medicines that will run out at the speed of the last 30 days, days left, suggested pieces, cost, grouped by company.',
        parameters: { type: 'OBJECT', properties: { cover_days: I('How many days the stock should last. Default 15.'), company: S('Only this supplier. Optional.'), limit: I('Max medicines, default 30, max 60.') } }
    },
    {
        name: 'get_stuck_stock', description: 'Medicines in stock that have not sold at all for a number of days, and the money tied up in them.',
        parameters: { type: 'OBJECT', properties: { days: I('Default 60.'), limit: I('Default 25, max 60.') } }
    },
    {
        name: 'get_medicine_details', description: 'One medicine: pieces sold in 7 and 30 days, days of stock left, last purchases with price and company, other medicines in stock with the same generic.',
        parameters: { type: 'OBJECT', properties: { ref: S('Medicine ref from search_medicines, e.g. M12.') }, required: ['ref'] }
    },
    {
        name: 'get_cash_box', description: 'The cash box for a day or period: B/F, every kind of money in and out, difference at counting, C/F (what should be in the box).',
        parameters: { type: 'OBJECT', properties: { from: S('YYYY-MM-DD, default today.'), to: S('YYYY-MM-DD, default today.') } }
    },
    { name: 'get_company_debts', description: 'What the shop owes each company (supplier). Admin only.', parameters: { type: 'OBJECT', properties: { query: S('Company name filter. Optional.') } } },
    {
        name: 'get_account_page', description: 'The account (khata) of one customer or one company: B/F, each due, payment and return with running balance, C/F. Company accounts are admin only.',
        parameters: { type: 'OBJECT', properties: { kind: { type: 'STRING', enum: ['customer', 'company'] }, name: S('Name, as returned by get_dues or get_company_debts.'), from: S('YYYY-MM-DD. Default: 90 days ago.') }, required: ['kind', 'name'] }
    },
    {
        name: 'get_news', description: 'Newest stories from Prothom Alo, Ittefaq, Dhaka Tribune, The Daily Star Health and BBC Bangla, filtered by keywords. Without keywords: health and medicine news.',
        parameters: { type: 'OBJECT', properties: { keywords: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Up to 10 single words or short phrases, in BOTH Bangla and English, e.g. ["ডেঙ্গু","dengue"]. Never shop data.' } } }
    },
    {
        name: 'get_medicine_facts', description: 'Official label text and an encyclopaedia summary for a generic medicine: uses, dose, warnings, interactions, pregnancy.',
        parameters: { type: 'OBJECT', properties: { generic: S('Generic name in English letters, e.g. esomeprazole. Not a brand name.') }, required: ['generic'] }
    },
    {
        name: 'get_exchange_rate', description: 'Value of one unit of a foreign currency in Bangladeshi taka, updated daily.',
        parameters: { type: 'OBJECT', properties: { currency: S('Three-letter code: USD, INR, SAR, EUR, ...') }, required: ['currency'] }
    },
    {
        name: 'read_web_page', description: 'Opens one web page (a link from get_news, a known official site, or a link the user typed) and answers a question from it.',
        parameters: { type: 'OBJECT', properties: { url: S('Full https address.'), question: S('What to find on the page. Never include shop data.') }, required: ['url', 'question'] }
    },
    {
        name: 'get_stock_movements', description: 'Stock ledger entries (sales, purchases, returns, adjustments) with previous and resulting stock. Admin only.',
        parameters: { type: 'OBJECT', properties: { medicine: S('Medicine name filter.'), limit: I('Max rows, default 25, max 60.') } }
    },
    {
        name: 'get_audit_log', description: 'Recent audit log of important changes (who/what/when). Admin only.',
        parameters: { type: 'OBJECT', properties: { limit: I('Max rows, default 20, max 50.') } }
    },
    { name: 'run_health_check', description: 'Scans the data for problems: bad or missing prices, negative stock, bad expiry dates, duplicate names, plus the app\'s accounting reconciliation (cash, dues, stock ledger). Returns issues and suggested safe fixes. Admin only.' },
    {
        name: 'update_medicines', description: 'Change fields of one or more existing medicines (max 40 per call). The user must approve before anything changes. Stock changes are recorded as stock adjustments. Admin only.',
        parameters: {
            type: 'OBJECT', properties: {
                changes: {
                    type: 'ARRAY', description: 'List of changes, one per medicine.', items: {
                        type: 'OBJECT', properties: {
                            ref: S('Medicine ref from a tool result, e.g. M12.'),
                            name: S('New name.'), generic: S('Generic name.'), category: S('Category, e.g. Tablet, Syrup.'),
                            stock: I('New stock quantity.'), buyPrice: N('Buy price per unit.'), price: N('Selling price per unit.'),
                            expire: S('Expiry date YYYY-MM-DD.'), supplier: S('Supplier/company.'), rack: S('Rack/shelf location.'),
                            lowStockAlert: I('Low-stock alert level.'),
                        }, required: ['ref']
                    }
                },
                reason: S('Short reason, saved in the audit log.'),
            }, required: ['changes']
        }
    },
    { name: 'run_auto_fix', description: 'Runs the app\'s built-in data repair: removes duplicate ledger entries, rebuilds missing payment records, fixes double-counted cash, recomputes total sales and profit. A backup is saved first. The user must approve. Admin only.' },
];
const ADMIN_ONLY = new Set(['get_company_debts', 'get_stock_movements', 'get_audit_log', 'run_health_check', 'update_medicines', 'run_auto_fix']);

// ---------- helpers ----------
// Google's own short error message (it never contains our key) - shown to the user so the
// real cause is visible instead of a vague "problem".
async function readDetail(r: Response): Promise<string> {
    try {
        const value: unknown = await r.json();
        const error = isObj(value) && isObj(value.error) ? value.error : {};
        return String(error.message || error.status || '').replace(/\s+/g, ' ').slice(0, 200);
    } catch { return ''; }
}

type Part = JsonObject;
type Content = { role: 'user' | 'model'; parts: Part[] };

const isObj = (v: unknown): v is JsonObject => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Keep only the part types we understand, with size limits. Returns null if invalid. */
function cleanPart(p: unknown): Part | null {
    if (!isObj(p)) return null;
    const out: Part = {};
    if (typeof p.text === 'string') out.text = p.text.slice(0, 8000);
    if (p.thought === true) out.thought = true;
    if (typeof p.thoughtSignature === 'string' && p.thoughtSignature.length <= 30_000) out.thoughtSignature = p.thoughtSignature;
    if (isObj(p.functionCall) && typeof p.functionCall.name === 'string' && p.functionCall.name.length <= 64) {
        const functionCall: JsonObject = { name: p.functionCall.name, args: isObj(p.functionCall.args) ? p.functionCall.args : {} };
        if (typeof p.functionCall.id === 'string') functionCall.id = p.functionCall.id.slice(0, 200);
        out.functionCall = functionCall;
    }
    if (isObj(p.functionResponse) && typeof p.functionResponse.name === 'string' && p.functionResponse.name.length <= 64) {
        const functionResponse: JsonObject = { name: p.functionResponse.name, response: isObj(p.functionResponse.response) ? p.functionResponse.response : {} };
        if (typeof p.functionResponse.id === 'string') functionResponse.id = p.functionResponse.id.slice(0, 200);
        out.functionResponse = functionResponse;
    }
    return Object.keys(out).length ? out : null;
}

function cleanContents(raw: unknown): Content[] | null {
    if (!Array.isArray(raw) || !raw.length || raw.length > MAX_CONTENTS) return null;
    const out: Content[] = [];
    for (const c of raw) {
        if (!isObj(c) || (c.role !== 'user' && c.role !== 'model') || !Array.isArray(c.parts) || !c.parts.length || c.parts.length > MAX_PARTS) return null;
        const parts: Part[] = [];
        for (const rawPart of c.parts) {
            const part = cleanPart(rawPart);
            if (!part) return null;
            parts.push(part);
        }
        out.push({ role: c.role, parts });
    }
    if (out[0].role !== 'user' || out[out.length - 1].role !== 'user') return null;
    return out;
}

function errorText(lang: string, en: string, bn: string) {
    return lang === 'bn' ? bn : en;
}

/** Which letters the person is typing in decides which letters come back. */
function scriptOf(contents: Content[]): string {
    const said = contents.filter(c => c.role === 'user').flatMap(c => c.parts.map(p => typeof p.text === 'string' && !p.text.startsWith('[Automatic check') ? p.text : '')).filter(Boolean).pop() ?? '';
    return /[\u0980-\u09FF]/.test(said)
        ? '\n\nThe user is writing in Bangla letters: answer in Bangla.'
        : '\n\nThe user is writing in ENGLISH LETTERS. If the words are Bangla ("koto bikri hoise"), answer in Bangla words written with English letters and English digits, like "Ajke 8,934 tk bikri hoise". The only Bangla letters allowed are the names of buttons and menus of this website, in quotes; every other word, also words found in tool results, is written in English letters. If the words are English, answer in English.';
}

export async function POST(req: NextRequest) {
  // Only this website's pages; and once the server login is on, only people who are signed in.
  if (!sameSite(req) || (isSecure() && !readSession(req))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    let lang = 'en';
    try {
        // Only accept calls coming from this site's own pages.
        const origin = req.headers.get('origin');
        const host = req.headers.get('host');
        if (origin && host) {
            let originHost = '';
            try { originHost = new URL(origin).host; } catch { /* invalid */ }
            if (originHost !== host) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const ip = (req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
        const text = await req.text();
        if (text.length > MAX_BODY_CHARS) return NextResponse.json({ error: 'Too large' }, { status: 413 });
        let body: JsonObject = {};
        try {
            const parsed: unknown = JSON.parse(text);
            if (isObj(parsed)) body = parsed;
        } catch { /* bad json */ }
        lang = body.lang === 'bn' ? 'bn' : 'en';

        if (rateLimited(ip)) {
            return NextResponse.json({
                error: errorText(lang, 'Too many requests. Wait a minute and try again.', 'অনেক বেশি অনুরোধ হয়েছে। এক মিনিট পরে আবার চেষ্টা করুন।'),
            }, { status: 429 });
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json({
                error: errorText(lang, 'AI is not set up yet: GEMINI_API_KEY is missing on the server.', 'AI এখনো সেটআপ হয়নি: সার্ভারে GEMINI_API_KEY নেই।'),
            }, { status: 500 });
        }

        const contents = cleanContents(body.contents);
        if (!contents) return NextResponse.json({ error: 'Bad request' }, { status: 400 });

        const useTools = body.tools === true;
        const admin = body.admin === true;
        const declarations = useTools ? ALL_TOOLS.filter(f => admin || !ADMIN_ONLY.has(f.name)) : [];

        const payload: {
            systemInstruction: { parts: { text: string }[] };
            contents: Content[];
            generationConfig: GeminiGenerationConfig;
            tools?: { functionDeclarations: GeminiFunctionDeclaration[] }[];
        } = {
            systemInstruction: { parts: [{ text: TEACHING + nowInShop() + scriptOf(contents) + (admin ? '\n\nThe signed-in user is an ADMIN.' : '\n\nThe signed-in user is STAFF (read-only; some data may be off limits).') + (useTools ? '' : '\n\nShop data access is switched off for this chat: you have no tools. For shop-specific questions, tell the user to switch on "Data access".') }] },
            contents,
            generationConfig: { maxOutputTokens: 8192, temperature: 0.3 },
        };
        if (declarations.length) payload.tools = [{ functionDeclarations: declarations }];

        const attempt = (withThinking: boolean, model = MODEL) => {
            const p = withThinking && SEND_THINKING && model === MODEL
                ? { ...payload, generationConfig: { ...payload.generationConfig, thinkingConfig: { thinkingLevel: THINKING } } }
                : payload;
            return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
                body: JSON.stringify(p),
                signal: AbortSignal.timeout(Math.max(3000, Math.min(25_000, 52_000 - (Date.now() - startedAt)))),
            });
        };
        const startedAt = Date.now();
        // The next model starts when one is busy or over its limit, and also when it is slow:
        // whichever answers first is used.
        const each = [MODEL, ...SPARE].filter((m, i, all) => all.indexOf(m) === i), queue = [...each, ...each]; // busy moments pass quickly: a second round
        const res = await new Promise<Response>((done, fail) => {
            let next = 0, open = 0, bad: Response | null = null, timer: ReturnType<typeof setTimeout>;
            const start = () => {
                clearTimeout(timer);
                if (next >= queue.length) { if (!open) { if (bad) done(bad); else fail(Object.assign(new Error('no answer'), { name: 'TimeoutError' })); } return; }
                const model = queue[next++]; open++;
                if (next < each.length) timer = setTimeout(start, 6000);
                attempt(true, model).then(r => {
                    open--;
                    if (r.ok) { clearTimeout(timer); done(r); return; }
                    // The first model's own complaint says the most (bad key, bad request).
                    if (!bad || model === MODEL) bad = r;
                    if ([404, 429, 500, 502, 503, 504].includes(r.status)) {
                        if (next < each.length) start();
                        else if (!open && Date.now() - startedAt < 35_000) timer = setTimeout(start, next === each.length ? 2500 : 700);
                        else if (!open) done(bad);
                    } else if (!open) { clearTimeout(timer); done(bad); }
                }, () => { open--; start(); });
            };
            start();
        });
        let detail = '';
        if (!res.ok) {
            detail = await readDetail(res);
            if (res.status === 400 && SEND_THINKING && /thinking/i.test(detail)) {
                // This model does not accept the thinking setting: try again without it.
                detail += ' (thinking setting)';
            }
        }

        if (!res.ok) {
            console.error('[gemini] HTTP', res.status, detail);
            const why = ` (HTTP ${res.status}${detail ? ': ' + detail : ''})`;
            if (res.status === 429) {
                return NextResponse.json({
                    error: errorText(lang, 'Free AI limit reached for now. Try again in a little while.', 'ফ্রি AI লিমিট আপাতত শেষ। কিছুক্ষণ পরে আবার চেষ্টা করুন।'),
                }, { status: 429 });
            }
            if (res.status === 401 || res.status === 403) {
                return NextResponse.json({
                    error: errorText(lang, 'The Gemini API key is invalid or not allowed. Check GEMINI_API_KEY.', 'Gemini API key ঠিক নয় বা অনুমতি নেই। GEMINI_API_KEY পরীক্ষা করুন।'),
                }, { status: 502 });
            }
            if (res.status === 404) {
                return NextResponse.json({
                    error: errorText(lang, `Model "${MODEL}" was not found${why}. Set GEMINI_MODEL to a valid model name.`, `"${MODEL}" মডেলটি পাওয়া যায়নি${why}। GEMINI_MODEL-এ সঠিক মডেলের নাম দিন।`),
                }, { status: 502 });
            }
            if (res.status === 400) {
                // 400 can be a bad key OR a request the model rejected; say both plainly.
                return NextResponse.json({
                    error: errorText(lang, `The AI rejected the request${why}. Check GEMINI_API_KEY, or start a new chat.`, `AI অনুরোধটি নেয়নি${why}। GEMINI_API_KEY পরীক্ষা করুন, অথবা নতুন চ্যাট শুরু করুন।`),
                }, { status: 502 });
            }
            return NextResponse.json({
                error: errorText(lang, `The AI service had a problem${why}. Please try again.`, `AI সার্ভিসে সমস্যা হয়েছে${why}। আবার চেষ্টা করুন।`),
            }, { status: 502 });
        }

        const responseData: unknown = await res.json();
        const data = isObj(responseData) ? responseData : {};
        const candidates = Array.isArray(data.candidates) ? data.candidates : [];
        const firstCandidate = isObj(candidates[0]) ? candidates[0] : {};
        const content = isObj(firstCandidate.content) ? firstCandidate.content : {};
        const rawParts = Array.isArray(content.parts) ? content.parts : [];
        const parts = rawParts.map(cleanPart).filter(Boolean) as Part[];
        const reply = parts.filter(p => typeof p.text === 'string' && p.thought !== true).map(p => p.text as string).join('').trim();
        const hasCall = parts.some(p => p.functionCall);

        if (!reply && !hasCall) {
            const promptFeedback = isObj(data.promptFeedback) ? data.promptFeedback : {};
            const blocked = Boolean(promptFeedback.blockReason);
            return NextResponse.json({
                error: blocked
                    ? errorText(lang, 'That question was blocked by the AI safety filter.', 'এই প্রশ্নটি AI-এর সেফটি ফিল্টারে আটকে গেছে।')
                    : errorText(lang, 'The AI returned an empty answer. Please try again.', 'AI কোনো উত্তর দেয়নি। আবার চেষ্টা করুন।'),
            }, { status: 502 });
        }

        // `parts` is sent back verbatim by the browser on the next step (Gemini needs the
        // original parts, including thought signatures, to continue a tool conversation).
        return NextResponse.json({ parts, text: reply });
    } catch (err: unknown) {
        const name = isObj(err) && typeof err.name === 'string' ? err.name : 'unknown';
        console.error('[gemini] error', name);
        if (name === 'TimeoutError') {
            return NextResponse.json({
                error: errorText(lang, 'The AI model is taking too long to answer. Please try again (or set a faster GEMINI_MODEL).', 'AI মডেল উত্তর দিতে অনেক দেরি করছে। আবার চেষ্টা করুন (অথবা GEMINI_MODEL-এ দ্রুততর মডেল দিন)।'),
            }, { status: 504 });
        }
        return NextResponse.json({
            error: errorText(lang, 'Could not reach the AI service. Please try again.', 'AI সার্ভিসে পৌঁছানো যায়নি। আবার চেষ্টা করুন।'),
        }, { status: 502 });
    }
}

// ------------------------------------------------------------
// Local diagnostics (development only; returns 404 in production):
//   open  http://localhost:3000/api/gemini
//   or    http://localhost:3000/api/gemini?models=gemini-4-hydrogen,gemini-flash-latest
// Sends a tiny test message to each model and reports how long it took, plus the
// model names your key can use. Use it to pick a fast GEMINI_MODEL.
// ------------------------------------------------------------
export async function GET(req: NextRequest) {
    if (process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'GEMINI_API_KEY is missing (check .env.local and restart the server).' }, { status: 500 });

    const asked = new URL(req.url).searchParams.get('models');
    const wanted = Array.from(new Set((asked || `${MODEL},gemini-3.8-flash,gemini-3.5-flash,gemini-2.5-flash,gemini-4-hydrogen`).split(',').map(s => s.trim()).filter(Boolean))).slice(0, 5);
    const base = 'https://generativelanguage.googleapis.com/v1beta';

    let available: string[] = [];
    try {
        const lr = await fetch(`${base}/models?pageSize=200`, { headers: { 'x-goog-api-key': apiKey }, signal: AbortSignal.timeout(15_000) });
        if (lr.ok) {
            const modelList: unknown = await lr.json();
            const modelData = isObj(modelList) && Array.isArray(modelList.models) ? modelList.models : [];
            available = modelData
                .filter(isObj)
                .filter(model => Array.isArray(model.supportedGenerationMethods)
                    && model.supportedGenerationMethods.includes('generateContent')
                    && /gemini/.test(String(model.name)))
                .map(model => String(model.name).replace(/^models\//, ''));
        }
    } catch { /* list is optional */ }

    const results = await Promise.all(wanted.map(async model => {
        const started = Date.now();
        try {
            const gc: GeminiGenerationConfig = { maxOutputTokens: 64 };
            if (/^gemini-4-/.test(model) && SEND_THINKING) gc.thinkingConfig = { thinkingLevel: THINKING };
            const r = await fetch(`${base}/models/${encodeURIComponent(model)}:generateContent`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
                body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with the single word: OK' }] }], generationConfig: gc }),
                signal: AbortSignal.timeout(30_000),
            });
            return { model, ok: r.ok, status: r.status, seconds: Math.round((Date.now() - started) / 100) / 10, detail: r.ok ? '' : await readDetail(r) };
        } catch (e: unknown) {
            const name = isObj(e) && typeof e.name === 'string' ? e.name : 'error';
            return { model, ok: false, status: 0, seconds: Math.round((Date.now() - started) / 100) / 10, detail: name === 'TimeoutError' ? 'no answer within 30 s' : name };
        }
    }));

    return NextResponse.json({
        configuredModel: MODEL,
        thinkingLevelSent: SEND_THINKING ? THINKING : 'not sent',
        tip: 'Put the fastest working model in .env.local as GEMINI_MODEL=... and restart the server.',
        results,
        modelsYourKeyCanUse: available.slice(0, 80),
    });
}
