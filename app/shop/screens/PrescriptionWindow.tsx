"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
import React, { useEffect, useRef, useState } from 'react';
import { cropsOf, learn, loadLearned, sendRx, type Rx } from '../../../lib/inbox';
import { isHardPage, lessonsFrom, planCart, quantityFor, type RxRow } from '../../../lib/prescription';
import { photoError, readPhoto, type Stage } from '../../../lib/readPhoto';
import type { Shop } from '../useShop';

const fromPhone = (rx: Rx, meds: any[]) => planCart((rx.lines ?? []).map(x => ({ ...x, meds: x.meds.map(id => meds.find(m => m.id === id)).filter(Boolean) })), meds);

export default function PrescriptionWindow({ shop }: { shop: Shop }) {
  const { rxJob, closeRx, navigateTab, cart, addToast, rxPhoto, setRxPhoto, medicines, addManyToCart, isDarkMode, t, currencySymbol } = shop;
  const [picture, setPicture] = useState('');
  const [large, setLarge] = useState(false);
  const [rows, setRows] = useState<RxRow[] | null>(() => rxJob ? fromPhone(rxJob, medicines) : null);
  const [crops, setCrops] = useState<(string | null)[]>([]);
  const [stage, setStage] = useState<Stage>('photo');
  const [error, setError] = useState('');
  const [searching, setSearching] = useState<number | null>(null);
  const [text, setText] = useState('');
  const again = useRef<HTMLInputElement>(null);
  const stock = useRef(medicines); // the list that was sent to the AI
  useEffect(() => { stock.current = medicines; });

  useEffect(() => {
    if (!rxPhoto) return;
    const stop = new AbortController();
    void (async () => {
setRows(null); setError(''); setPicture(''); setCrops([]); setStage('photo'); setSearching(null);
      const meds = stock.current;
      try {
        const lines = await readPhoto(rxPhoto, meds, await loadLearned(), (now, page) => { if (!stop.signal.aborted) { setStage(now); setPicture(page); } }, stop.signal);
        if (!stop.signal.aborted) { setCrops(lines.map(l => l.crop)); setRows(planCart(lines, meds)); }
      } catch (e: any) { if (!stop.signal.aborted) setError(e.message); }
    })();
    return () => stop.abort();
  }, [rxPhoto]);
  const jobId = rxJob?.id;
  useEffect(() => { if (jobId) cropsOf(jobId).then(setCrops, () => { /* the names are enough */ }); }, [jobId]);

  const change = (key: number, x: Partial<RxRow>) => setRows(list => list && list.map(r => r.key === key ? { ...r, ...x } : r));
  const choose = (row: RxRow, med: any) => {
    change(row.key, { med, byHand: true, ticked: med.stock > 0 && !(new Date(med.expire) < new Date()), qty: quantityFor(row.line, med), options: row.options.includes(med) ? row.options : [med, ...row.options] });
    setSearching(null); setText('');
  };
  const chosen = (rows ?? []).filter(r => r.ticked && r.med && r.qty > 0);
  const total = chosen.reduce((s, r) => s + r.med.price * r.qty, 0);
  const close = () => { if (rxJob) closeRx(rxJob.id); else setRxPhoto(null); };
  const add = () => {
    if (!chosen.length) return;
    void learn(lessonsFrom(chosen));
    addManyToCart(chosen.map(r => ({ id: r.med.id, qty: r.qty })));
    close();
    if (rxJob) navigateTab('pos');
  };
  const toComputer = async () => {
    try {
      await sendRx((rows ?? []).map(r => ({ ...r.line, meds: r.med ? [r.med, ...r.line.meds.filter(m => m !== r.med)] : r.line.meds, crop: crops[r.key] })));
      addToast(t("✅ Sent to the computer", "✅ কম্পিউটারে পাঠানো হয়েছে"), 'success');
      setRxPhoto(null);
    } catch { addToast(t("Could not send. Check the internet.", "পাঠানো যায়নি। ইন্টারনেট দেখুন।"), 'error'); }
  };
  const addRef = useRef(add);
  useEffect(() => { addRef.current = add; });
  useEffect(() => { // computer: Enter adds, unless the user is typing
    const key = (e: KeyboardEvent) => { if (e.key === 'Enter' && !/INPUT|TEXTAREA|SELECT|BUTTON/.test((e.target as HTMLElement)?.tagName || '')) { e.preventDefault(); addRef.current(); } };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  const words = text.trim().toLowerCase();
  const found = words.length > 1 ? medicines.filter((m: any) => m.name.toLowerCase().includes(words)).slice(0, 8) : [];
  const soft = isDarkMode ? 'text-slate-400' : 'text-slate-500';
  const box = isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200';
  const msg = photoError(error);

  return (
    <div role="dialog" aria-label={t("Prescription", "প্রেসক্রিপশন")} className="fixed inset-0 bg-slate-950/70 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <div className={`max-w-xl w-full max-h-[94dvh] flex flex-col rounded-t-2xl sm:rounded-2xl border shadow-sm text-sm ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'}`}>
        <h3 className="font-black text-indigo-500 border-b border-slate-500/20 px-4 py-3 flex items-center justify-between">
          <span>{rxJob ? <>📱 {t("Prescription from the phone", "মোবাইল থেকে আসা প্রেসক্রিপশন")}</> : <>📷 {t("Prescription", "প্রেসক্রিপশন")}</>}</span>
          <button onClick={close} aria-label={t("Close", "বন্ধ করুন")} className="text-slate-400 hover:text-red-500 font-bold w-8 h-8">✕</button>
        </h3>

        <div className="overflow-y-auto p-4 flex flex-col gap-3">
          {picture && (
            <button type="button" onClick={() => setLarge(!large)} className={`shrink-0 overflow-auto rounded-xl border border-slate-500/20 ${large ? 'max-h-[60dvh]' : 'h-40'}`}>
              <img src={picture} alt={t("Prescription photo", "প্রেসক্রিপশনের ছবি")} className={large ? 'w-full' : 'w-full h-40 object-cover object-[50%_12%]'} />
            </button>
          )}
          {!rows && !error && (
            <div className="flex flex-col items-center gap-3 py-8 font-bold" role="status">
              <span className="w-9 h-9 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
              {stage === "zoom" ? t("Enlarging unclear lines and reading again...", "অস্পষ্ট লেখা বড় করে আবার পড়া হচ্ছে...") : t("Reading the handwriting...", "হাতের লেখা পড়া হচ্ছে...")}
            </div>
          )}
          {error && <p className="py-6 text-center font-bold text-red-500" role="alert">{t(msg[0], msg[1])}</p>}

          {rows && <p className={soft}>{rxJob
            ? t("Check every name against the handwriting. Doubtful ones are not ticked. Press Enter to add.", "হাতের লেখার সাথে প্রতিটি নাম মিলিয়ে নিন। সন্দেহ থাকলে টিক দেওয়া হয়নি। Enter চাপলে কার্টে যাবে।")
            : t("Tap the photo to enlarge it. Check every name; doubtful ones are not ticked.", "ছবিতে চাপলে বড় হবে। প্রতিটি নাম মিলিয়ে নিন; সন্দেহ থাকলে টিক দেওয়া হয়নি।")}</p>}
          {rows && isHardPage(rows.map(r => r.line)) && <p className="font-bold text-amber-600">⚠️ {t("This handwriting is very hard to read, so nothing was ticked. Please choose each one yourself.", "এই হাতের লেখা খুব অস্পষ্ট, তাই কিছুই টিক দেওয়া হয়নি। প্রতিটি নিজে দেখে বাছুন।")}</p>}
          {rows && cart.length > 0 && <p className="font-bold text-amber-600">⚠️ {t(`The cart already has ${cart.length} items. These will be added to them.`, `কার্টে আগে থেকেই ${cart.length} টি ওষুধ আছে। এগুলো তার সাথে যোগ হবে।`)}</p>}
          {rows?.map(row => {
            const { med, line } = row, gone = med && !(med.stock > 0), expired = med && new Date(med.expire) < new Date();
            const tone = row.ticked ? 'border-emerald-500/50 bg-emerald-500/5' : med || row.options.length ? 'border-amber-500/50 bg-amber-500/5' : 'border-red-500/40 bg-red-500/5';
            return (
              <div key={row.key} className={`rounded-xl border p-3 flex flex-col gap-2 ${tone}`}>
                <div className="flex items-start gap-3">
                  <input type="checkbox" aria-label={line.written} className="w-6 h-6 mt-0.5 accent-emerald-600 shrink-0" checked={row.ticked} disabled={!med || gone || expired} onChange={e => change(row.key, { ticked: e.target.checked, byHand: e.target.checked })} />
                  <div className="min-w-0 flex-1">
                    {crops[row.key] && <img src={crops[row.key]!} alt={t("Handwriting", "হাতের লেখা")} className="mb-2 max-h-20 max-w-full rounded-lg border border-slate-500/20 bg-white" />}
                    <div className={soft}>{t("Written:", "লেখা আছে:")} <b>{/[\u0985-\u09B9]/.test(line.original) ? line.original : `${line.written} ${line.strength}`}</b>{line.perDay > 0 && line.days > 0 ? ` · ${t(`${line.perDay} a day, ${line.days} days`, `দিনে ${line.perDay} টি, ${line.days} দিন`)}` : ''}</div>
                    {med
                      ? <div className="font-black text-base break-words">{med.name} <span className="font-bold text-sm text-indigo-500">{med.price} {currencySymbol}</span></div>
                      : <div className="font-black text-red-500">{row.options.length ? t("Which one is it?", "কোনটি হবে?") : t("Not found in the shop", "দোকানে পাওয়া যায়নি")}</div>}
                    {line.doseDoubt && <div className="font-bold text-amber-600">⚠️ {t("Dose not clear: check the quantity", "ডোজ স্পষ্ট নয়: পরিমাণ দেখে নিন")}</div>}
                    {med && <div className={gone || expired ? 'font-bold text-red-500' : soft}>{expired ? t("Expired", "মেয়াদ শেষ") : gone ? t("Out of stock", "স্টক নেই") : `${t("Stock:", "স্টক:")} ${med.stock}`}</div>}
                  </div>
                  {med && !gone && !expired && (
                    <input type="number" inputMode="numeric" min={1} max={med.stock} aria-label={t("Quantity", "পরিমাণ")} value={row.qty || ''} onChange={e => change(row.key, { qty: Math.max(0, Math.min(med.stock, parseInt(e.target.value) || 0)) })} className={`w-16 px-2 py-2 rounded-lg border font-mono font-bold text-center outline-none ${box}`} />
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {!row.ticked && row.options.filter(m => m !== med).map(m => (
                    <button key={m.id} type="button" onClick={() => choose(row, m)} className={`px-2.5 py-1.5 rounded-lg border border-slate-500/20 bg-indigo-500/5 font-bold ${m.stock > 0 ? '' : 'opacity-50'}`}>{m.name} <span className={soft}>({m.stock})</span></button>
                  ))}
                  <button type="button" onClick={() => { setSearching(searching === row.key ? null : row.key); setText(''); }} className="px-2.5 py-1.5 rounded-lg font-bold text-indigo-500">🔍 {t("Choose another", "অন্যটি বাছুন")}</button>
                </div>
                {searching === row.key && (
                  <div className="flex flex-col gap-1.5">
                    <input autoFocus type="text" value={text} onChange={e => setText(e.target.value)} placeholder={t("Medicine name...", "ওষুধের নাম...")} className={`px-3 py-2 rounded-lg border outline-none ${box}`} />
                    {found.map((m: any) => (
                      <button key={m.id} type="button" onClick={() => choose(row, m)} className="flex justify-between gap-2 px-3 py-2 rounded-lg bg-indigo-500/5 font-bold text-left"><span>{m.name}</span><span className={soft}>{m.stock > 0 ? m.stock : t("Out", "শেষ")}</span></button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="border-t border-slate-500/20 p-3 flex gap-2">
          <input ref={again} type="file" accept="image/*" capture="environment" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) setRxPhoto(f); }} />
          {!rxJob && <button type="button" onClick={() => again.current?.click()} className={`px-4 py-3 font-bold rounded-xl ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>📷 {t("Again", "আবার")}</button>}
          {!rxJob && rows && <button type="button" onClick={() => void toComputer()} className={`px-4 py-3 font-bold rounded-xl ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>🖥️ {t("To PC", "PC-তে")}</button>}
          <button type="button" disabled={!chosen.length} onClick={add} className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-black px-4 py-3 rounded-xl">
            🛒 {t(`Add ${chosen.length} to cart`, `${chosen.length} টি কার্টে নিন`)}{total > 0 ? ` · ${total.toFixed(1)} ${currencySymbol}` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}
