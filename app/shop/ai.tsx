"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from './icons';
import React, { useState, useRef, useEffect } from 'react';
import { strangeFigures } from '../../lib/figures';



// ============================================================
// AI ASSISTANT (Google Gemini) — chat tab
// ------------------------------------------------------------
// The browser never sees the Gemini API key: this panel calls /api/gemini
// (app/api/gemini/route.ts). The conversation lives here; when Gemini asks
// for a tool, the tool runs in the browser against the shop data
// (see buildAiTools inside Home). Tools that CHANGE data never run until
// the user taps "Apply" on a card that shows exactly what will change.
// ============================================================
export type AiPart = Record<string, any>;

export type AiContent = { role: 'user' | 'model'; parts: AiPart[] };

export type AiActionRow = { label: string; lines: string[] };

export type AiUi =
  | { id: number; kind: 'user'; text: string }
  | { id: number; kind: 'ai'; text: string }
  | { id: number; kind: 'tool'; label: string; state: 'running' | 'done' | 'error' }
  | { id: number; kind: 'action'; title: string; rows: AiActionRow[]; status: 'pending' | 'applying' | 'applied' | 'cancelled' | 'failed'; note?: string };


export type AiToolbox = {
  canWrite: boolean;
  isWrite: (name: string) => boolean;
  label: (name: string, args: any) => string;
  read: (name: string, args: any, typed?: string) => Promise<any>;
  preview: (name: string, args: any) => { ok: boolean; error?: string; title?: string; rows?: AiActionRow[] };
  apply: (name: string, args: any) => Promise<any>;
};


// Keeps the conversation when the user switches tabs (cleared on page refresh).
export const __aiChat: { ui: AiUi[]; history: AiContent[]; dataAccess: boolean; seq: number } = { ui: [], history: [], dataAccess: true, seq: 0 };


export const AI_MAX_STEPS = 10;


// Short, easy-to-copy handles ("M12") for medicines, so the model never has to
// reproduce a 16-digit database id.
export const __aiIdByRef = new Map<string, any>();

export const __aiRefById = new Map<string, string>();

export let __aiRefSeq = 0;

export function aiRefFor(id: any): string {
  const k = String(id);
  let r = __aiRefById.get(k);
  if (!r) { r = "M" + (++__aiRefSeq); __aiRefById.set(k, r); __aiIdByRef.set(r, id); }
  return r;
}

export function aiResolveMed(x: any, meds: any[]): any {
  const s = String(x ?? "").trim();
  if (!s) return undefined;
  const id = __aiIdByRef.get(s.toUpperCase());
  if (id !== undefined) return meds.find(m => m.id === id);
  return meds.find(m => String(m.id) === s);
}



// Tool results are capped so one answer can never blow up the request size.
export function aiCapResult(r: any): any {
  try {
    const s = JSON.stringify(r);
    if (s.length <= 14000) return r;
    return { ok: true, truncated: true, note: 'Result too large. Ask again with narrower filters or a smaller limit.', preview: s.slice(0, 12000) };
  } catch {
    return { ok: false, error: 'Result could not be read.' };
  }
}


// Keep the request small: drop the oldest whole turns, never split a tool exchange.
export function aiTrimHistory(hist: AiContent[], dataAccess: boolean): AiContent[] {
  let h: AiContent[] = hist;
  if (!dataAccess) {
    // Without tools, send plain text only (older tool parts would be orphaned).
    h = hist
      .map(c => ({ role: c.role, parts: c.parts.filter(p => typeof p.text === 'string' && !p.thought).map(p => ({ text: p.text })) }))
      .filter(c => c.parts.length > 0);
    while (h.length && h[0].role !== 'user') h = h.slice(1);
  }
  const startsTurn = (c: AiContent) => c.role === 'user' && c.parts.some(p => typeof p.text === 'string');
  while (h.length > 2 && JSON.stringify(h).length > 120000) {
    h = h.slice(1);
    while (h.length && !startsTurn(h[0])) h = h.slice(1);
  }
  return h;
}


// Small markdown renderer: **bold**, `code`, "- " / "* " bullets, "1. " lists, "#" headings.
export function AiRichText({ text }: { text: string }) {
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]\n]+\]\(https:\/\/[^\s)]+\))/g).map((p, j) => {
      const link = p.match(/^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/);
      if (link) return <a key={j} href={link[2]} target="_blank" rel="noopener noreferrer" className="text-brand underline underline-offset-2">{link[1]}</a>;
      if (p.length > 4 && p.startsWith('**') && p.endsWith('**')) return <strong key={j}>{p.slice(2, -2)}</strong>;
      if (p.length > 2 && p.startsWith('`') && p.endsWith('`')) return <code key={j} className="px-1 rounded-md bg-tint text-[0.92em]" >{p.slice(1, -1)}</code>;
      return <React.Fragment key={j}>{p}</React.Fragment>;
    });
  return (
    <>
      {text.split('\n').map((line, i) => {
        if (!line.trim()) return <div key={i} style={{ height: '0.55em' }} />;
        const h = line.match(/^\s*#{1,4}\s+(.*)$/);
        if (h) return <div key={i} className="font-medium mt-1">{inline(h[1])}</div>;
        const b = line.match(/^\s*[*-]\s+(.*)$/);
        if (b) return <div key={i} className="flex gap-2 pl-1"><span className="opacity-50">•</span><span className="min-w-0">{inline(b[1])}</span></div>;
        const n = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
        if (n) return <div key={i} className="flex gap-2 pl-1"><span className="opacity-50 tabular-nums">{n[1]}.</span><span className="min-w-0">{inline(n[2])}</span></div>;
        return <div key={i}>{inline(line)}</div>;
      })}
    </>
  );
}


export const AiIcon = {
  spark: (s = 16) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9L12 2zm7 11l.9 2.6 2.6.9-2.6.9L19 20l-.9-2.6-2.6-.9 2.6-.9L19 13zM5 14l.7 2 2 .7-2 .7L5 19.4l-.7-2-2-.7 2-.7L5 14z" /></svg>
  ),
  send: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
  ),
  stop: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
  ),
  plus: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
  ),
  check: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7" /></svg>
  ),
};


export function AiAssistantPanel({ t, language, toolsRef }: {
  t: (en: string, bn: string) => string;
  language: string;
  toolsRef: React.MutableRefObject<AiToolbox | null>;
}) {
  const [ui, setUi] = useState<AiUi[]>(() =>
    __aiChat.ui.map(u =>
      u.kind === 'action' && u.status === 'pending' ? { ...u, status: 'cancelled' as const }
        : u.kind === 'action' && u.status === 'applying' ? { ...u, status: 'failed' as const, note: 'Interrupted - check the audit log.' }
          : u.kind === 'tool' && u.state === 'running' ? { ...u, state: 'done' as const }
            : u
    )
  );
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [dataAccess, setDataAccess] = useState<boolean>(__aiChat.dataAccess);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const decisionRef = useRef<((ok: boolean) => void) | null>(null);
  const stoppedRef = useRef(false);
  const [isLocal, setIsLocal] = useState(false);
  useEffect(() => { setIsLocal(['localhost', '127.0.0.1', '0.0.0.0'].includes(window.location.hostname)); }, []);

  useEffect(() => { __aiChat.ui = ui; }, [ui]);
  useEffect(() => { __aiChat.dataAccess = dataAccess; }, [dataAccess]);
  useEffect(() => { const el = taRef.current; if (el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 120) + 'px'; } }, [input]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [ui, busy, error]);
  useEffect(() => () => { stoppedRef.current = true; abortRef.current?.abort(); decisionRef.current?.(false); }, []);

  const nid = () => ++__aiChat.seq;
  const addUi = (item: AiUi) => setUi(u => [...u, item]);
  const patchUi = (id: number, patch: Partial<AiUi>) => setUi(u => u.map(x => (x.id === id ? ({ ...x, ...patch } as AiUi) : x)));

  // What the user typed: only a link from here may be opened on an unknown site.
  const hist = () => __aiChat.history.filter(c => c.role === 'user').flatMap(c => c.parts.map(p => typeof p.text === 'string' ? p.text : ''));

  const execTool = async (name: string, args: any): Promise<{ result: any; touched: boolean }> => {
    const tb = toolsRef.current;
    if (!tb) return { result: { ok: false, error: 'Tools are not ready.' }, touched: false };

    if (tb.isWrite(name)) {
      if (!tb.canWrite) return { result: { ok: false, error: 'Only an admin can change data.' }, touched: false };
      const pv = tb.preview(name, args);
      if (!pv.ok) return { result: { ok: false, error: pv.error || 'Invalid change.' }, touched: false };
      const id = nid();
      addUi({ id, kind: 'action', title: pv.title || name, rows: pv.rows || [], status: 'pending' });
      const approved = await new Promise<boolean>(res => { decisionRef.current = res; });
      decisionRef.current = null;
      if (!approved) { patchUi(id, { status: 'cancelled' }); return { result: { ok: false, cancelled_by_user: true }, touched: true }; }
      patchUi(id, { status: 'applying' });
      try {
        const r = await tb.apply(name, args);
        patchUi(id, { status: r?.ok ? 'applied' : 'failed', note: r?.ok ? undefined : String(r?.error || '') });
        return { result: r, touched: true };
      } catch {
        patchUi(id, { status: 'failed', note: t("Could not save. Check your connection.", "সংরক্ষণ হয়নি। ইন্টারনেট দেখুন।") });
        return { result: { ok: false, error: 'Apply failed.' }, touched: true };
      }
    }

    const id = nid();
    addUi({ id, kind: 'tool', label: tb.label(name, args), state: 'running' });
    try {
      const r = await tb.read(name, args, hist().join('\n'));
      patchUi(id, { state: r?.ok === false ? 'error' : 'done' });
      return { result: aiCapResult(r), touched: true };
    } catch {
      patchUi(id, { state: 'error' });
      return { result: { ok: false, error: 'Tool failed.' }, touched: true };
    }
  };

  const send = async (raw: string, forceTools = false) => {
    const text = raw.trim().slice(0, 1500);
    if (!text || busy) return;
    setBusy(true);
    setError("");
    setInput("");
    if (taRef.current) taRef.current.style.height = 'auto';

    const hist = __aiChat.history;
    const base = hist.length;
    const userId = nid();
    addUi({ id: userId, kind: 'user', text });
    hist.push({ role: 'user', parts: [{ text }] });

    const withTools = dataAccess || forceTools;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    stoppedRef.current = false;
    let completed = false;
    let touched = false, checked = false, given: string[] = [];
    let timedOut = false;

    try {
      for (let step = 0; step < AI_MAX_STEPS; step++) {
        const timer = setTimeout(() => { timedOut = true; ctrl.abort(); }, 60000);
        let data: any;
        try {
          const res = await fetch('/api/gemini', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: aiTrimHistory(hist, withTools),
              lang: language,
              tools: withTools,
              admin: !!toolsRef.current?.canWrite,
            }),
            signal: ctrl.signal,
          });
          data = await res.json().catch(() => ({}));
          if (!res.ok || !Array.isArray(data.parts)) throw new Error(data.error || "");
        } finally {
          clearTimeout(timer);
        }

        hist.push({ role: 'model', parts: data.parts });
        const calls = (data.parts as AiPart[]).filter(p => p.functionCall);
        const reply = String(data.text || '').trim();

        if (!calls.length) {
          // Amounts that no record gave are sent back once before anything is shown.
          const strange = given.length && !checked ? strangeFigures(reply, [...given, text]) : [];
          if (strange.length) {
            checked = true;
            hist.push({ role: 'user', parts: [{ text: `[Automatic check by the app, not the user] These figures in your answer are in no tool result: ${strange.slice(0, 12).join(', ')}. Write the whole answer again with the exact figures from the tool results; leave out any figure you cannot find there. Same language and script. Do not mention this check.` }] });
            continue;
          }
          addUi({ id: nid(), kind: 'ai', text: reply || t("Done.", "হয়ে গেছে।") });
          completed = true;
          return;
        }
        if (reply) addUi({ id: nid(), kind: 'ai', text: reply });

        const answer = (p: AiPart, result: any): AiPart => ({ functionResponse: { name: p.functionCall.name, ...(p.functionCall.id ? { id: p.functionCall.id } : {}), response: result && typeof result === 'object' && !Array.isArray(result) ? result : { result } } });
        // Reading can happen side by side; changes wait for the user, one at a time.
        const responses: AiPart[] = new Array(calls.length);
        const run = async (i: number) => { const p = calls[i], out = await execTool(String(p.functionCall.name), p.functionCall.args || {}); if (out.touched) touched = true; responses[i] = answer(p, out.result); };
        const writes = calls.map((p, i) => toolsRef.current?.isWrite(String(p.functionCall.name)) ? i : -1).filter(i => i >= 0);
        await Promise.all(calls.map((_, i) => writes.includes(i) ? null : run(i)));
        for (const i of writes) await run(i);
        given = [...given, ...responses.map(r => JSON.stringify(r.functionResponse?.response ?? ''))];
        hist.push({ role: 'user', parts: responses });
      }
      addUi({ id: nid(), kind: 'ai', text: t("I stopped because this needed too many steps. Please ask a smaller question.", "অনেক ধাপ লাগছিল তাই থেমে গেছি। ছোট করে প্রশ্ন করুন।") });
    } catch (e: any) {
      if (stoppedRef.current && !timedOut) {
        // user pressed Stop (or left the tab): no error message needed
      } else {
        setError(
          e?.name === 'AbortError'
            ? t("The AI took too long. Please try again.", "AI উত্তর দিতে দেরি করছে। আবার চেষ্টা করুন।")
            : (e?.message || t("Could not reach the AI. Check your internet and try again.", "AI-তে পৌঁছানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।"))
        );
      }
      if (!touched) {
        // Nothing happened yet: take the question back out so it can be re-sent.
        setUi(u => u.filter(x => x.id !== userId));
        setInput(text);
      }
    } finally {
      if (!completed) hist.length = base; // never leave a half-finished tool exchange in the history
      abortRef.current = null;
      setBusy(false);
    }
  };

  const stop = () => {
    stoppedRef.current = true;
    decisionRef.current?.(false);
    abortRef.current?.abort();
  };

  const newChat = () => {
    stop();
    __aiChat.history.length = 0;
    setUi([]);
    setError("");
  };

  const decide = (ok: boolean) => decisionRef.current?.(ok);

  const suggestions: { icon: React.ReactNode; label: string; prompt: string }[] = [
    {
      icon: <Icon name="health" />, label: t("Find and fix problems", "সমস্যা খুঁজে ঠিক করো"),
      prompt: t("Run a full health check on my shop data. Tell me the problems you find and prepare fixes for the ones that are safe to fix.", "আমার দোকানের পুরো ডেটা চেক করো। কী কী সমস্যা আছে বলো, আর যেগুলো নিরাপদে ঠিক করা যায় সেগুলোর ফিক্স তৈরি করো।")
    },
    {
      icon: <Icon name="stock" />, label: t("Low stock and expiry", "কম স্টক ও মেয়াদ"),
      prompt: t("What should I order now, and which medicines expire soon? Keep it short.", "এখন কোন কোন ওষুধ অর্ডার করা দরকার, আর কোনগুলোর মেয়াদ শিগগির শেষ হবে? ছোট করে বলো।")
    },
    {
      icon: <Icon name="chart" />, label: t("How is the shop doing?", "দোকান কেমন চলছে?"),
      prompt: t("How is the shop doing this month compared with before? Sales, expenses, net profit, and what I should look at.", "এই মাসে দোকান কেমন চলছে, আগের তুলনায়? বিক্রয়, খরচ, নিট লাভ, আর কোন দিকে নজর দেওয়া দরকার বলো।")
    },
    {
      icon: <Icon name="users" />, label: t("Who owes the most?", "কার কাছে সবচেয়ে বেশি বাকি?"),
      prompt: t("Who has the highest outstanding due? Show the top 10.", "সবচেয়ে বেশি বাকি কার কাছে? শীর্ষ ১০ জন দেখাও।")
    },
    {
      icon: <Icon name="file" />, label: t("Today's medicine and health news", "আজকের ওষুধ ও স্বাস্থ্যের খবর"),
      prompt: t("What is the newest medicine and health news in Bangladesh? Tell me what matters for a pharmacy, with sources.", "বাংলাদেশে ওষুধ আর স্বাস্থ্যের নতুন খবর কী? ফার্মেসির জন্য যা জরুরি সেটা সূত্রসহ বলো।")
    },
  ];

  const muted = 'text-mute';
  const line = 'border-line';
  const canSend = !busy && input.trim().length > 0;

  return (
    <div className="max-w-3xl mx-auto">
      <div
        className="flex flex-col h-[calc(100dvh-11rem)] md:h-[calc(100dvh-8rem)] min-h-[440px] overflow-hidden border bg-surface border-line"
        style={{ borderRadius: 16 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-brand-soft text-brand shrink-0">
              {AiIcon.spark(15)}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium leading-tight truncate">{t("Assistant", "সহকারী")}</div>
              <div className={`text-[11px] leading-tight truncate ${muted}`}>Gemini{isLocal && <span className="ml-1.5 px-1.5 py-0.5 rounded-md bg-warn-soft text-warn font-medium">{t("Test data", "টেস্ট ডেটা")}</span>}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setDataAccess(v => !v)}
              disabled={busy}
              title={t("Let the assistant read your shop data", "সহকারীকে দোকানের ডেটা পড়তে দিন")}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition disabled:opacity-60 ${dataAccess ? 'border-line text-brand bg-tint' : 'border-line text-mute'}`}
            >
              <span className={`inline-block w-1.5 h-1.5 rounded-full ${dataAccess ? 'bg-good' : 'bg-line'}`} />
              {t("Shop data", "দোকানের ডেটা")}
            </button>
            {ui.length > 0 && (
              <button
                onClick={newChat}
                title={t("New chat", "নতুন চ্যাট")}
                className="w-8 h-8 rounded-full flex items-center justify-center border transition border-line text-mute hover:bg-tint"
              >
                {AiIcon.plus}
              </button>
            )}
          </div>
        </div>
        <div className={`border-t ${line}`} />

        {/* Conversation */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {ui.length === 0 && (
            <div className="min-h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-2">
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-brand-soft text-brand mb-4">
                {AiIcon.spark(22)}
              </div>
              <div className="text-lg font-medium mb-1">{t("How can I help?", "কীভাবে সাহায্য করতে পারি?")}</div>
              <div className={`text-sm mb-6 ${muted}`}>
                {t("Ask about the shop, medicines, how to use this website, or the news outside.", "দোকানের হিসাব, ওষুধ, ওয়েবসাইট চালানোর নিয়ম, বা বাইরের খবর, যা দরকার জিজ্ঞাসা করুন।")}
              </div>
              <div className="w-full space-y-2">
                {suggestions.map(s => (
                  <button
                    key={s.label}
                    onClick={() => { if (!dataAccess) setDataAccess(true); send(s.prompt, true); }}
                    className="w-full flex items-center gap-3 text-left text-sm font-medium px-4 py-3 border transition border-line hover:bg-tint"
                    style={{ borderRadius: 16 }}
                  >
                    <span className="text-base">{s.icon}</span>
                    <span className="flex-1">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {ui.map(item => {
            if (item.kind === 'user') {
              return (
                <div key={item.id} className="flex justify-end">
                  <div className="max-w-[85%] px-4 py-2.5 text-sm bg-tint text-ink whitespace-pre-wrap break-words" style={{ borderRadius: '18px 18px 4px 18px' }}>
                    {item.text}
                  </div>
                </div>
              );
            }
            if (item.kind === 'ai') {
              return (
                <div key={item.id} className="max-w-[94%] text-sm leading-relaxed break-words text-ink">
                  <AiRichText text={item.text} />
                </div>
              );
            }
            if (item.kind === 'tool') {
              return (
                <div key={item.id} className={`flex items-center gap-2 text-xs ${muted}`}>
                  {item.state === 'running'
                    ? <span className="inline-block w-3 h-3 rounded-full border border-current border-t-transparent animate-spin" />
                    : item.state === 'done'
                      ? <span className="text-good">{AiIcon.check}</span>
                      : <span className="text-bad">!</span>}
                  <span>{item.label}</span>
                </div>
              );
            }
            // action card
            const done = item.status !== 'pending';
            return (
              <div key={item.id} className="border p-4 border-line bg-tint" style={{ borderRadius: 16 }}>
                <div className="text-sm font-medium mb-2">{item.title}</div>
                <div className={`space-y-2 max-h-56 overflow-y-auto pr-1 ${done ? 'opacity-70' : ''}`}>
                  {item.rows.map((r, i) => (
                    <div key={i} className="text-xs">
                      <div className="font-semibold">{r.label}</div>
                      {r.lines.map((l, j) => <div key={j} className={muted}>{l}</div>)}
                    </div>
                  ))}
                </div>
                {item.status === 'pending' && (
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => decide(true)} className="btn btn-primary">
                      {t("Apply", "প্রয়োগ করুন")}
                    </button>
                    <button onClick={() => decide(false)} className="px-4 py-2 text-sm font-semibold border transition border-line text-mute hover:bg-surface" style={{ borderRadius: 12 }}>
                      {t("Cancel", "বাতিল")}
                    </button>
                  </div>
                )}
                {item.status === 'applying' && <div className={`mt-3 text-xs ${muted}`}>{t("Applying...", "প্রয়োগ হচ্ছে...")}</div>}
                {item.status === 'applied' && <div className="mt-3 text-xs font-semibold text-good"><Icon name="check" /> {t("Applied", "প্রয়োগ হয়েছে")}</div>}
                {item.status === 'cancelled' && <div className={`mt-3 text-xs font-semibold ${muted}`}>{t("Cancelled", "বাতিল করা হয়েছে")}</div>}
                {item.status === 'failed' && <div className="mt-3 text-xs font-semibold text-bad"><Icon name="alert" /> {item.note || t("Failed", "ব্যর্থ হয়েছে")}</div>}
              </div>
            );
          })}

          {busy && !ui.some(u => (u.kind === 'tool' && u.state === 'running') || (u.kind === 'action' && (u.status === 'pending' || u.status === 'applying'))) && (
            <div className="flex items-center gap-1.5 py-1" aria-label="thinking">
              {[0, 1, 2].map(i => (
                <span key={i} className="w-1.5 h-1.5 rounded-full animate-pulse bg-line" style={{ animationDelay: `${i * 160}ms` }} />
              ))}
            </div>
          )}

          {error && (
            <div className="px-4 py-2.5 text-sm border bg-bad-soft border-bad-line text-bad" style={{ borderRadius: 14 }}>
              {error}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Composer */}
        <div className="px-4 pb-3 pt-1">
          <div
            className="flex items-end gap-2 border px-4 py-2 transition focus-within:border-line bg-tint border-line"
            style={{ borderRadius: 24 }}
          >
            <textarea
              ref={taRef}
              rows={1}
              value={input}
              maxLength={1500}
              onChange={e => setInput(e.target.value)}
              onInput={e => { const el = e.currentTarget; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 120) + 'px'; }}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey && !(e.nativeEvent as any).isComposing) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder={t("Message the assistant...", "সহকারীকে লিখুন...")}
              className="flex-1 min-w-0 resize-none max-h-[120px]"
              style={{ border: 'none', boxShadow: 'none' }}
            />
            {busy ? (
              <button onClick={stop} title={t("Stop", "থামান")} className="btn w-9 h-9 shrink-0 flex items-center justify-center">
                {AiIcon.stop}
              </button>
            ) : (
              <button onClick={() => send(input)} disabled={!canSend} title={t("Send", "পাঠান")} className="btn btn-primary btn-icon !bg-brand !text-on-brand">
                {AiIcon.send}
              </button>
            )}
          </div>
          <div className={`text-[11px] text-center mt-2 ${muted}`}>
            {dataAccess
              ? t("Reads your shop data (no phone numbers or passwords). Changes only happen after you tap Apply. AI can make mistakes.", "দোকানের ডেটা পড়ে (ফোন নম্বর বা পাসওয়ার্ড নয়)। পরিবর্তন শুধু আপনি \"প্রয়োগ করুন\" চাপলেই হয়। AI ভুল করতে পারে।")
              : t("Chat only - shop data is off. AI can make mistakes.", "শুধু চ্যাট - দোকানের ডেটা বন্ধ। AI ভুল করতে পারে।")}
          </div>
        </div>
      </div>
    </div>
  );
}
