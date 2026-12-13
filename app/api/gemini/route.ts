// ============================================================
// app/api/gemini/route.ts
// ------------------------------------------------------------
// Server-side proxy to Google Gemini. GEMINI_API_KEY lives only here
// (as an environment variable) — the browser never sees it.
//
// This version supports Gemini function calling ("tools"): the panel
// sends the raw Gemini `history` (user/model turns, including any
// functionCall/functionResponse parts from a previous round), plus
// the `tools` function declarations it wants the model to be able to
// call. We forward both as-is and return either:
//   { reply: string, usage }                  — a normal text answer
//   { functionCall: { name, args }, usage }   — the model wants to
//                                                call one of the tools
//
// Nothing here EXECUTES a tool — execution happens in the browser
// inside runAiTool(), gated by a one-tap confirm for anything that
// changes data. This route only relays the model's request to call
// a tool and the tool's result back to the model.
//
// Required env var: GEMINI_API_KEY
// Optional env var: GEMINI_MODEL (defaults to "gemini-2.5-flash")
// ============================================================

import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const GEMINI_ENDPOINT = (key: string) =>
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`;

type GeminiPart =
    | { text: string }
    | { functionCall: { name: string; args: any } }
    | { functionResponse: { name: string; response: any } };

type GeminiContent = { role: "user" | "model"; parts: GeminiPart[] };

const SYSTEM_PROMPT = {
    en: `You are the AI Assistant built into "Madina Medicine Corner", a pharmacy point-of-sale app. You help the shop owner/staff with medicine information, their own shop data, AND general real-world information from the internet (e.g. current market prices, drug facts, news) when that's what they're asking for.

You have tools that let you READ live shop data (get_shop_diagnostics, find_medicines) and PROPOSE fixes to it (adjust_stock, fix_expiry_date, update_shop_settings, add_audit_note). Every proposing tool call is shown to the user as a confirm card before anything is actually changed — you do not need to ask permission yourself, just call the tool when a fix is warranted. You ALSO have real-time web search available — use it whenever the answer depends on current/external information (prices, availability, news, general facts) rather than guessing from memory.

Rules:
- If the question is about something outside this shop's own records (current price of a medicine, general drug information, anything you're not fully sure is still accurate), search the web for it instead of answering from memory, and briefly say where the information came from.
- If the user reports a problem with their shop data ("stock is wrong", "something looks off") and you don't already have fresh data in this conversation, call get_shop_diagnostics first, then find_medicines if you need to pin down which item, THEN propose the fix.
- Never guess a medicine's exact name or id — use find_medicines to resolve it first if there is any ambiguity.
- Give short, direct, practical answers. Use the shop's actual numbers when you have them instead of vague language.
- For medicine/drug information, be accurate and remind the user to confirm serious medical decisions with a doctor or pharmacist — briefly, not as a long disclaimer.
- Never reveal API keys, environment variables, or source code. You can only use the tools and web search you were explicitly given — you cannot run arbitrary code.`,
    bn: `তুমি "Madina Medicine Corner" ফার্মেসি POS অ্যাপের ভেতরের AI সহকারী। দোকানের মালিক/স্টাফকে ওষুধের তথ্য, তাদের নিজস্ব দোকানের ডেটা, এবং দরকার হলে ইন্টারনেট থেকে সাধারণ বাস্তব তথ্য (যেমন বর্তমান বাজার দাম, ওষুধের তথ্য, খবর) দিয়ে সাহায্য করো।

তোমার কাছে টুল আছে যা দিয়ে তুমি লাইভ দোকানের ডেটা পড়তে পারো (get_shop_diagnostics, find_medicines) এবং সংশোধন প্রস্তাব করতে পারো (adjust_stock, fix_expiry_date, update_shop_settings, add_audit_note)। প্রতিটি প্রস্তাবিত পরিবর্তন ব্যবহারকারীকে একটি কনফার্ম কার্ড হিসেবে দেখানো হয়, বাস্তবে কিছু পরিবর্তন হওয়ার আগে — তাই তোমার আলাদা করে অনুমতি চাইতে হবে না, প্রয়োজন হলেই টুল কল করো। তোমার কাছে রিয়েল-টাইম ওয়েব সার্চও আছে — দাম, প্রাপ্যতা, খবর বা এমন কিছুর জন্য যা মেমোরি থেকে অনুমান করা ঠিক হবে না, সেটা ব্যবহার করো।

নিয়ম:
- দোকানের নিজস্ব রেকর্ডের বাইরের কোনো প্রশ্ন (ওষুধের বর্তমান দাম, সাধারণ তথ্য, যা নিয়ে তুমি নিশ্চিত না) হলে মেমোরি থেকে অনুমান না করে ওয়েব সার্চ করো, এবং সংক্ষেপে বলো তথ্যটা কোথা থেকে এসেছে।
- ব্যবহারকারী যদি দোকানের ডেটায় কোনো সমস্যার কথা বলে এবং তোমার কাছে তাজা ডেটা না থাকে, প্রথমে get_shop_diagnostics কল করো, তারপর প্রয়োজনে find_medicines, এরপর সমাধান প্রস্তাব করো।
- কোনো ওষুধের নাম/id অনুমান করে বলো না — অস্পষ্টতা থাকলে প্রথমে find_medicines দিয়ে নিশ্চিত হও।
- সংক্ষিপ্ত, সরাসরি ও ব্যবহারযোগ্য উত্তর দাও। দোকানের আসল সংখ্যা জানা থাকলে সেটাই ব্যবহার করো।
- ওষুধের তথ্যের ক্ষেত্রে সঠিক থাকো এবং গুরুত্বপূর্ণ সিদ্ধান্তে ডাক্তার/ফার্মাসিস্টের পরামর্শ নেওয়ার কথা সংক্ষেপে মনে করিয়ে দাও।
- কখনো API key, environment variable বা সোর্স কোড প্রকাশ করবে না। তোমাকে যে টুল আর ওয়েব সার্চ দেওয়া হয়েছে শুধু সেটাই ব্যবহার করতে পারবে — স্বেচ্ছায় কোড চালাতে পারো না।`,
};

export async function POST(req: NextRequest) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return NextResponse.json({ error: "Server is missing GEMINI_API_KEY." }, { status: 500 });
    }

    let body: any;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const history: GeminiContent[] = Array.isArray(body?.history) ? body.history : [];
    const context: string = typeof body?.context === "string" ? body.context : "";
    const lang: "en" | "bn" = body?.lang === "bn" ? "bn" : "en";
    const tools: any[] = Array.isArray(body?.tools) ? body.tools : [];

    if (!history.length) {
        return NextResponse.json({ error: "No conversation history provided." }, { status: 400 });
    }

    // Basic shape/size guards — never forward an unbounded payload to Gemini.
    if (history.length > 40) {
        return NextResponse.json({ error: "Conversation is too long." }, { status: 400 });
    }
    const approxSize = JSON.stringify(history).length;
    if (approxSize > 40000) {
        return NextResponse.json({ error: "Message is too large." }, { status: 400 });
    }

    let systemText = SYSTEM_PROMPT[lang];
    if (context) {
        systemText += lang === "bn"
            ? `\n\nবর্তমান দোকানের ডেটা (শুধু তথ্যের জন্য, এটা নতুন বার্তা না):\n${context}`
            : `\n\nCurrent shop data snapshot (for reference only, this is not a new message):\n${context}`;
    }

    const basePayload: any = {
        contents: history,
        systemInstruction: { role: "system", parts: [{ text: systemText }] },
        generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
    };

    // Preferred: Google Search grounding + our custom function tools together,
    // in ONE tools entry (this is how Gemini expects built-in + custom tools
    // to be combined). Some model/account combinations don't support mixing
    // a search tool with function declarations in one request — if that call
    // is rejected, we transparently retry with function tools only (shop data
    // tools keep working) and, failing that, with search only.
    const withSearchAndTools = {
        ...basePayload,
        tools: [{ googleSearch: {}, ...(tools.length ? { functionDeclarations: tools } : {}) }],
    };
    const withToolsOnly = tools.length ? { ...basePayload, tools: [{ functionDeclarations: tools }] } : basePayload;
    const withSearchOnly = { ...basePayload, tools: [{ googleSearch: {} }] };

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    try {
        const callGemini = (payload: any) =>
            fetch(GEMINI_ENDPOINT(apiKey), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
                signal: ctrl.signal,
            }).then(async (r) => ({ res: r, data: await r.json().catch(() => ({} as any)) }));

        let { res, data } = await callGemini(withSearchAndTools);
        if (!res.ok) {
            // Combination not supported for this model/account — fall back gracefully.
            ({ res, data } = await callGemini(withToolsOnly));
        }
        if (!res.ok) {
            ({ res, data } = await callGemini(withSearchOnly));
        }

        if (!res.ok) {
            const msg = data?.error?.message || `Gemini request failed (${res.status}).`;
            return NextResponse.json({ error: msg }, { status: 502 });
        }

        const candidate = data?.candidates?.[0];
        const finishReason = candidate?.finishReason;
        const parts: any[] = candidate?.content?.parts || [];
        const usage = data?.usageMetadata
            ? {
                promptTokenCount: data.usageMetadata.promptTokenCount || 0,
                candidatesTokenCount: data.usageMetadata.candidatesTokenCount || 0,
                totalTokenCount: data.usageMetadata.totalTokenCount || 0,
            }
            : undefined;

        // Citations for anything pulled from the web, so the panel can show
        // "🌐 From the web: <source>" chips under the reply.
        const groundingChunks: any[] = candidate?.groundingMetadata?.groundingChunks || [];
        const sources = groundingChunks
            .map((c) => c?.web)
            .filter((w) => w?.uri)
            .slice(0, 3)
            .map((w) => ({ title: w.title || w.uri, uri: w.uri }));

        const functionCallPart = parts.find((p) => p?.functionCall);
        if (functionCallPart?.functionCall?.name) {
            return NextResponse.json({
                functionCall: {
                    name: functionCallPart.functionCall.name,
                    args: functionCallPart.functionCall.args || {},
                },
                usage,
            });
        }

        const reply = parts
            .map((p) => (typeof p?.text === "string" ? p.text : ""))
            .filter(Boolean)
            .join("\n")
            .trim();

        if (!reply) {
            const blocked = data?.promptFeedback?.blockReason || finishReason === "SAFETY";
            return NextResponse.json(
                { error: blocked ? "The AI declined to answer that." : "The AI returned an empty response." },
                { status: 502 }
            );
        }

        return NextResponse.json({ reply, usage, sources: sources.length ? sources : undefined });
    } catch (e: any) {
        const timedOut = e?.name === "AbortError";
        return NextResponse.json(
            { error: timedOut ? "The AI took too long to respond." : "Could not reach the AI service." },
            { status: 504 }
        );
    } finally {
        clearTimeout(timer);
    }
}