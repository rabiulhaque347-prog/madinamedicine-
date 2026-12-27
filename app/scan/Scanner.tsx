"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
// The camera app for the phone: photo -> read -> on the shop computer.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { whoAmI } from '../../lib/auth';
import { DEV_BYPASS_LOGIN, getJson, url } from '../../lib/cloud';
import { isTaken, sendRx, type SentItem } from '../../lib/inbox';
import { photoError, readPhoto, shrink } from '../../lib/readPhoto';

interface Med { id: any; name: string }
type Step = 'opening' | 'login' | 'ready' | 'reading' | 'sending' | 'sent' | 'taken' | 'error';

const loadMeds = async (): Promise<Med[]> => {
  const [valid, pieces] = await Promise.all([getJson(url('_rev/b/meds')), getJson(url('books/meds'), 60000)]);
  const list = Object.keys(valid.value || {}).sort().flatMap(id => JSON.parse(pieces.value?.[id] ?? '[]') as Med[]);
  if (!list.length) throw new Error('NO_MEDS');
  return list;
};

export default function Scanner() {
  const [step, setStep] = useState<Step>('opening');
  const [bn, setBn] = useState(true);
  const [picture, setPicture] = useState('');
  const [items, setItems] = useState<SentItem[]>([]);
  const [error, setError] = useState('');
  const [slow, setSlow] = useState(false);
  const [install, setInstall] = useState<any>(null);
  const meds = useRef<Promise<Med[]> | null>(null);
  const turn = useRef(0); // a newer photo makes the older one stop
  const t = (en: string, b: string) => bn ? b : en;
  const getMeds = useCallback(() => {
    meds.current ??= loadMeds().catch(e => { meds.current = null; throw e; });
    return meds.current;
  }, []);

  useEffect(() => {
    let gone = false;
    void whoAmI().then(who => {
      if (gone) return;
      setBn(localStorage.getItem('madina_v7_language') !== 'en');
      let today = DEV_BYPASS_LOGIN;
      try { today = today || JSON.parse(localStorage.getItem('madina_v7_session') || '{}').date === new Date().toDateString(); } catch { /* no session */ }
      const inside = who.secure && !who.offline ? who.role !== null : today;
      setStep(inside ? 'ready' : 'login');
      if (inside) getMeds().catch(() => { /* tried again with the photo */ }); // ready before the first photo
    });
    const offer = (e: Event) => { e.preventDefault(); setInstall(e); };
    window.addEventListener('beforeinstallprompt', offer);
    return () => { gone = true; window.removeEventListener('beforeinstallprompt', offer); };
  }, [getMeds]);

  const watch = async (id: string, mine: number) => {
    for (let i = 0; i < 150; i++) {
      await new Promise(r => setTimeout(r, 2000));
      if (turn.current !== mine) return;
      try { if (await isTaken(id)) { setStep('taken'); return; } } catch { /* try again */ }
      if (i === 9) setSlow(true);
    }
  };
  const send = async (list: SentItem[], mine: number) => {
    setStep('sending'); setSlow(false);
    try {
      const id = await sendRx(list);
      if (turn.current !== mine) return;
      setStep('sent'); navigator.vibrate?.(80);
      void watch(id, mine);
    } catch { if (turn.current === mine) { setError('SEND'); setStep('error'); } }
  };
  const take = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const mine = ++turn.current, still = () => turn.current === mine;
    setStep('reading'); setItems([]); setPicture(''); setError('');
    try {
      const jpeg = await shrink(file).catch(() => { throw new Error('PHOTO'); });
      if (!still()) return;
      setPicture(jpeg);
      const list = await getMeds().catch(() => { throw new Error(navigator.onLine ? 'AI_FAILED' : 'OFFLINE'); });
      const read = await readPhoto(jpeg, list.map(m => m.name));
      if (!still()) return;
      const out = read.map(({ shop, ...x }) => ({ ...x, med: list[shop]?.id ?? null }));
      setItems(out);
      await send(out, mine);
    } catch (err: any) { if (still()) { setError(err.message); setStep('error'); } }
  };

  const busy = step === 'reading' || step === 'sending';
  const msg = photoError(error);
  return (
    <main className="min-h-dvh bg-emerald-950 text-white flex flex-col">
      <header className="px-5 pt-5 pb-3 flex items-center justify-between gap-3">
        <h1 className="font-black text-lg">📷 Madina Camera</h1>
        {install && (
          <button onClick={() => { install.prompt(); setInstall(null); }} className="px-3 py-2 rounded-xl bg-white text-emerald-900 font-black text-sm">⬇️ {t("Install app", "অ্যাপ ইনস্টল")}</button>
        )}
      </header>

      {step === 'login' ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-5 p-6 text-center">
          <p className="font-bold text-lg">{t("Sign in once with your shop login.", "দোকানের লগইন দিয়ে ঢুকুন।")}</p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load, so the login page starts fresh */}
          <a href="/?next=scan" className="px-8 py-4 rounded-2xl bg-white text-emerald-900 font-black text-lg">{t("Sign in", "লগইন")}</a>
        </div>
      ) : (
        <>
          <section aria-live="polite" className="flex-1 overflow-y-auto px-5 pb-4 flex flex-col gap-4">
            {step === 'ready' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 text-emerald-100">
                <span className="text-6xl">🧾 → 🖥️</span>
                <p className="font-bold text-lg">{t("Take a photo of the prescription.", "প্রেসক্রিপশনের ছবি তুলুন।")}</p>
                <p>{t("The medicines appear on the shop computer.", "ওষুধগুলো দোকানের কম্পিউটারে চলে যাবে।")}</p>
              </div>
            )}
            {step !== 'ready' && step !== 'opening' && (
              <div className={`rounded-2xl p-4 font-black text-lg text-center ${step === 'taken' ? 'bg-emerald-500' : step === 'error' ? 'bg-red-600' : 'bg-emerald-800'}`}>
                {step === 'reading' && <>⏳ {t("Reading the medicines...", "ওষুধের নাম পড়া হচ্ছে...")}</>}
                {step === 'sending' && <>⏳ {t("Sending...", "পাঠানো হচ্ছে...")}</>}
                {step === 'sent' && <>✅ {t("Sent to the computer", "কম্পিউটারে পাঠানো হয়েছে")}</>}
                {step === 'taken' && <>✅✅ {t("Received on the computer", "কম্পিউটারে নেওয়া হয়েছে")}</>}
                {step === 'error' && t(msg[0], msg[1])}
                {step === 'sent' && slow && <p className="mt-2 text-sm font-bold text-emerald-100">{t("Not taken yet. Is the website open on the computer?", "এখনো নেওয়া হয়নি। কম্পিউটারে ওয়েবসাইট খোলা আছে তো?")}</p>}
              </div>
            )}
            {items.length > 0 && (
              <ul className="rounded-2xl bg-white/10 divide-y divide-white/10">
                {items.map((x, i) => (
                  <li key={i} className="px-4 py-2.5 flex justify-between gap-3">
                    <span className="font-bold">{x.written} {x.strength}</span>
                    <span className={x.med === null ? 'text-red-300' : x.sure ? 'text-emerald-300' : 'text-amber-300'}>{x.med === null ? t("not in shop", "দোকানে নেই") : x.sure ? '✓' : t("check", "দেখে নিন")}</span>
                  </li>
                ))}
              </ul>
            )}
            {picture && <img src={picture} alt={t("Prescription photo", "প্রেসক্রিপশনের ছবি")} className="w-full rounded-2xl" />}
          </section>

          <footer className="sticky bottom-0 bg-emerald-950 p-5 flex gap-3">
            {error === 'SEND' && step === 'error'
              ? <button onClick={() => void send(items, turn.current)} className="flex-1 py-5 rounded-2xl bg-white text-emerald-900 font-black text-lg">🔁 {t("Send again", "আবার পাঠান")}</button>
              : <label className={`flex-1 text-center py-5 rounded-2xl bg-white text-emerald-900 font-black text-lg cursor-pointer focus-within:ring-4 ring-emerald-400 ${busy || step === 'opening' ? 'opacity-50 pointer-events-none' : ''}`}>
                📷 {step === 'ready' || step === 'opening' ? t("Take photo", "ছবি তুলুন") : t("Next photo", "পরের ছবি")}
                <input type="file" accept="image/*" capture="environment" className="sr-only" disabled={busy} onChange={take} />
              </label>}
            <label aria-label={t("Gallery", "গ্যালারি")} className={`px-5 grid place-items-center rounded-2xl bg-emerald-800 text-2xl cursor-pointer focus-within:ring-4 ring-emerald-400 ${busy ? 'opacity-50 pointer-events-none' : ''}`}>
              🖼️<input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={take} />
            </label>
          </footer>
        </>
      )}
    </main>
  );
}
