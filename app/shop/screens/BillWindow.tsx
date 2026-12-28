"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
// Check a supplier's bill that was photographed, before it goes to the Stock In list.
import React, { useEffect, useRef, useState } from 'react';
import { cropsOf, learnBuys, loadLearnedBuys, type SentBill } from '../../../lib/inbox';
import { alike } from '../../../lib/prescription';
import { buyLessons, nameKey, priceRow, toPurchase, type BuyBill, type BuyRow, type Note } from '../../../lib/purchase';
import { readBill } from '../../../lib/readBill';
import { photoError, type Stage } from '../../../lib/readPhoto';
import { allCategories } from '../shared';
import type { Shop } from '../useShop';

const fromPhone = (bill: SentBill, meds: any[]): BuyBill => ({ ...bill, rows: bill.rows.map(r => {
  const med = r.med === null ? null : meds.find(m => m.id === r.med) ?? null;
  return { ...r, med, ticked: r.ticked && !!med, options: r.options.map(id => meds.find(m => m.id === id)).filter(Boolean) };
}) });
const NOTES: Record<Note, [string, string]> = {
  NAME: ['Is it really this medicine?', 'এই ওষুধটাই তো?'],
  NEW: ['Not in the shop yet: choose one, or tick to add it as new', 'দোকানে নেই: মিল থাকলে বাছুন, নতুন হলে টিক দিন'],
  PACK: ['Check how many pieces are in one box', 'এক বক্সে কত পিস, দেখে নিন'],
  NUMBERS: ['Check quantity and money with the bill', 'পরিমাণ ও টাকা রিসিটের সাথে মিলিয়ে নিন'],
  COST: ['Buying price changed', 'কেনা দাম বদলেছে'],
  SELL: ['Check the selling price', 'বিক্রয় মূল্য দেখে নিন'],
};

export default function BillWindow({ shop }: { shop: Shop }) {
  const { rxJob, closeRx, billPhoto, setBillPhoto, medicines, purchaseList, purchaseCart, pCompanyName, bdMedicineCompanies, addBillToPurchase, isDarkMode, t, currencySymbol } = shop;
  const job = rxJob?.bill ? rxJob : null;
  const [bill, setBill] = useState<BuyBill | null>(() => job ? fromPhone(job.bill!, medicines) : null);
  const [company, setCompany] = useState(job?.bill?.company ?? '');
  const [crops, setCrops] = useState<(string | null)[]>([]);
  const [picture, setPicture] = useState('');
  const [stage, setStage] = useState<Stage>('photo');
  const [error, setError] = useState('');
  const [searching, setSearching] = useState<number | null>(null);
  const [text, setText] = useState('');
  const meds = useRef(medicines);
  useEffect(() => { meds.current = medicines; });

  const jobId = job?.id;
  useEffect(() => { if (jobId) cropsOf(jobId).then(setCrops, () => { /* the names are enough */ }); }, [jobId]);
  useEffect(() => {
    if (!billPhoto) return;
    const stop = new AbortController();
    void (async () => {
      setBill(null); setError(''); setPicture(''); setCrops([]); setStage('photo');
      try {
        const x = await readBill(billPhoto, meds.current, await loadLearnedBuys(), (now, page) => { if (!stop.signal.aborted) { setStage(now); setPicture(page); } }, stop.signal);
        if (!stop.signal.aborted) { setCrops(x.crops); setCompany(x.bill.company); setBill(x.bill); }
      } catch (e: any) { if (!stop.signal.aborted) setError(e.message); }
    })();
    return () => stop.abort();
  }, [billPhoto]);

  const change = (key: number, f: (r: BuyRow) => BuyRow) => setBill(b => b && { ...b, rows: b.rows.map(r => r.key === key ? f(r) : r) });
  const drop = (r: BuyRow, ...notes: Note[]): BuyRow => ({ ...r, notes: r.notes.filter(n => !notes.includes(n)) });
  const choose = (key: number, med: any) => {
    change(key, r => ({ ...priceRow(drop({ ...r, name: med.name, category: med.category }, 'NAME', 'NEW'), med, r.perPack), ticked: true, options: r.options.includes(med) ? r.options : [med, ...r.options] }));
    setSearching(null); setText('');
  };
  const bare = (c: string) => c.toLowerCase().replace(/\b(pharmaceuticals?|pharma|ltd|plc|limited|laborator(y|ies)|bangladesh|the|co|company)\b/g, ' ');
  const known = bdMedicineCompanies.map(c => ({ c, s: alike(bare(c), bare(company)) })).sort((a, b) => b.s - a.s)[0];
  const close = () => { if (job) closeRx(job.id); else setBillPhoto(null); };
  const rows = bill?.rows ?? [], chosen = rows.filter(r => r.ticked && r.qty > 0 && r.name.trim()), left = rows.length - chosen.length;
  const total = chosen.reduce((s, r) => s + r.cost, 0), complete = !!bill && bill.payable > 0 && Math.abs(total - bill.payable) <= Math.max(1, bill.payable * 0.003);
  const before = bill?.billNo ? purchaseList.find((p: any) => p.billNo && nameKey(p.billNo) === nameKey(bill.billNo)) : null;
  const add = () => { void learnBuys(buyLessons(chosen)); addBillToPurchase(company.trim(), bill!.billNo, toPurchase(chosen)); close(); };

  const words = text.trim().toLowerCase();
  const found = words.length > 1 ? medicines.filter((m: any) => m.name.toLowerCase().includes(words)).slice(0, 8) : [];
  const soft = isDarkMode ? 'text-slate-400' : 'text-slate-500';
  const input = `px-2 py-2 rounded-lg border font-bold outline-none focus:ring-2 ring-emerald-400 ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-white border-slate-300'}`;
  const number = (label: string, value: number, set: (n: number) => void, width = 'w-24') => (
    <label className={`flex flex-col gap-1 text-xs font-bold ${soft}`}>{label}
      <input type="number" inputMode="decimal" min={0} step="any" value={value || ''} onChange={e => set(Math.max(0, parseFloat(e.target.value) || 0))} className={`${input} ${width} text-sm font-mono`} />
    </label>
  );
  const msg = photoError(error);

  return (
    <div role="dialog" aria-label={t("Supplier's bill", "কেনার রিসিট")} className="fixed inset-0 bg-slate-950/70 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <div className={`max-w-4xl w-full max-h-[95dvh] flex flex-col rounded-t-2xl sm:rounded-2xl border shadow-sm text-sm ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'}`}>
        <h3 className="font-black text-indigo-500 border-b border-slate-500/20 px-4 py-3 flex items-center justify-between">
          <span>📥 {job ? t("Supplier's bill from the phone", "মোবাইল থেকে আসা কেনার রিসিট") : t("Supplier's bill", "কেনার রিসিট")}</span>
          <button onClick={close} aria-label={t("Close", "বন্ধ করুন")} className="text-slate-400 hover:text-red-500 font-bold w-8 h-8">✕</button>
        </h3>

        <div className="overflow-y-auto p-4 flex flex-col gap-3">
          {!bill && picture && <img src={picture} alt={t("Bill photo", "রিসিটের ছবি")} className="max-h-60 object-contain rounded-xl" />}
          {!bill && !error && (
            <div className="flex flex-col items-center gap-3 py-8 font-bold" role="status">
              <span className="w-9 h-9 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
              {stage === 'zoom' ? t("The sums differ, reading it once more...", "হিসাব মিলছে না, আরেকবার পড়া হচ্ছে...") : t("Reading the bill...", "রিসিট পড়া হচ্ছে...")}
            </div>
          )}
          {error && <p className="py-6 text-center font-bold text-red-500" role="alert">{t(msg[0], msg[1])}</p>}

          {bill && (
            <>
              <div className="flex flex-wrap items-end gap-3">
                <label className={`flex-1 min-w-52 flex flex-col gap-1 text-xs font-bold ${soft}`}>{t("Company", "কোম্পানি")}
                  <input type="text" value={company} onChange={e => setCompany(e.target.value)} className={`${input} text-sm`} />
                </label>
                {known && known.s >= 0.75 && known.c !== company && <button type="button" onClick={() => setCompany(known.c)} className="px-3 py-2 rounded-lg bg-indigo-500/10 text-indigo-500 font-bold">→ {known.c}</button>}
                <div className={`font-bold ${soft}`}>{t("Bill no.", "রিসিট নং")} <b className={isDarkMode ? 'text-white' : 'text-slate-800'}>{bill.billNo || '—'}</b>{bill.date && ` · ${bill.date}`}</div>
              </div>
              {!company.trim() && <p className="rounded-xl p-3 font-bold bg-red-500/10 text-red-600">⚠️ {t("Write the company's name first.", "আগে কোম্পানির নাম লিখুন।")}</p>}
              {before && <p className="rounded-xl p-3 font-bold bg-red-500/10 text-red-600">⚠️ {t(`Bill ${bill.billNo} was already saved on ${before.dateString}. Do not add it twice.`, `রিসিট ${bill.billNo} আগেই তোলা হয়েছে (${before.dateString})। দুইবার তুলবেন না।`)}</p>}
              {purchaseCart.length > 0 && <p className="rounded-xl p-3 font-bold bg-amber-500/10 text-amber-700">⚠️ {t(`The Stock In list already has ${purchaseCart.length} medicines (${pCompanyName || '?'}). Save them first if they belong to another bill.`, `Stock In তালিকায় আগে থেকেই ${purchaseCart.length} টি ওষুধ আছে (${pCompanyName || '?'})। অন্য রিসিটের হলে আগে সেগুলো সংরক্ষণ করুন।`)}</p>}
              <p className={`rounded-xl p-3 font-bold ${complete ? 'bg-emerald-500/10 text-emerald-700' : 'bg-amber-500/10 text-amber-700'}`}>
                {t("Ticked:", "টিক দেওয়া:")} {total.toFixed(2)} {currencySymbol} · {t("On the bill:", "রিসিটে মোট:")} {bill.payable ? `${bill.payable.toFixed(2)} ${currencySymbol}` : '?'}
                {complete ? ` ✅ ${t("matches", "মিলেছে")}` : left > 0 ? ` · ${t(`${left} still not ticked`, `${left} টিতে এখনো টিক নেই`)}` : ` ⚠️ ${t("does not match, check the amounts", "মিলছে না, টাকার ঘরগুলো দেখুন")}`}
              </p>

              {rows.map(row => {
                const one = row.qty > 0 ? row.cost / row.qty : 0;
                const tone = row.ticked ? 'border-emerald-500/50 bg-emerald-500/5' : row.med ? 'border-amber-500/50 bg-amber-500/5' : 'border-red-500/40 bg-red-500/5';
                return (
                  <div key={row.key} data-row={row.ticked ? 'yes' : 'no'} className={`rounded-xl border p-3 flex flex-col gap-2 ${tone}`}>
                    {crops[row.key] && <img src={crops[row.key]!} alt={t("Row on the bill", "রিসিটের লাইন")} className="max-h-16 max-w-full self-start rounded-lg border border-slate-500/20 bg-white" />}
                    <div className="flex items-start gap-3">
                      <input type="checkbox" aria-label={row.name} className="w-6 h-6 accent-emerald-600 shrink-0" checked={row.ticked} onChange={e => change(row.key, r => ({ ...r, ticked: e.target.checked }))} />
                      <div className="min-w-0 flex-1">
                        {row.med
                          ? <div className="font-black text-base break-words">{row.med.name} <span className={`text-sm font-bold ${soft}`}>{t("stock", "স্টক")} {row.med.stock} → {row.med.stock + row.qty}</span></div>
                          : <div className="flex flex-wrap gap-2"><input type="text" value={row.name} aria-label={t("Name of the new medicine", "নতুন ওষুধের নাম")} onChange={e => change(row.key, r => ({ ...r, name: e.target.value }))} className={`${input} flex-1 min-w-48`} /><select value={row.category} aria-label={t("Type", "ধরন")} onChange={e => change(row.key, r => ({ ...r, category: e.target.value }))} className={input}>{allCategories.map(c => <option key={c}>{c}</option>)}</select></div>}
                        {row.notes.map(n => <div key={n} className="font-bold text-amber-600">⚠️ {t(NOTES[n][0], NOTES[n][1])}{n === 'COST' && row.med ? `: ${row.med.buyPrice} → ${one.toFixed(2)}` : ''}{n === 'SELL' && row.mrp > 0 ? ` (MRP ${row.mrp})` : ''}</div>)}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-end gap-3">
                      {number(t("Boxes", "বক্স"), row.packs, n => change(row.key, r => priceRow(drop({ ...r, packs: n }, 'NUMBERS'), r.med, r.perPack)), 'w-20')}
                      {row.free > 0 && <span className="pb-2 font-bold text-emerald-600">+{row.free} {t("free", "ফ্রি")}</span>}
                      {number(t("Pieces in a box", "প্রতি বক্সে পিস"), row.perPack, n => change(row.key, r => priceRow(drop(r, 'PACK'), r.med, Math.max(1, Math.round(n)))))}
                      <span className="pb-2 font-black">= {row.qty} {t("pcs", "পিস")}</span>
                      {number(t("Money in all", "মোট টাকা"), row.cost, n => change(row.key, r => priceRow(drop({ ...r, cost: n }, 'NUMBERS'), r.med, r.perPack)), 'w-28')}
                      <span className={`pb-2 font-bold ${soft}`}>{t("buy", "কেনা")} {one.toFixed(2)}/{t("pc", "পিস")}</span>
                      {number(t("Sell, one piece", "বিক্রি, প্রতি পিস"), row.sell, n => change(row.key, r => ({ ...r, sell: n })), 'w-24')}
                      <label className={`flex flex-col gap-1 text-xs font-bold ${soft}`}>{t("Expiry", "মেয়াদ")}<input type="date" value={row.expiry} onChange={e => change(row.key, r => ({ ...r, expiry: e.target.value }))} className={`${input} text-sm`} /></label>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {!row.ticked && row.options.filter(m => m !== row.med).map(m => <button key={m.id} type="button" onClick={() => choose(row.key, m)} className="px-2.5 py-1.5 rounded-lg border border-slate-500/20 bg-indigo-500/5 font-bold">{m.name}</button>)}
                      <button type="button" onClick={() => { setSearching(searching === row.key ? null : row.key); setText(''); }} className="px-2.5 py-1.5 rounded-lg font-bold text-indigo-500">🔍 {t("Choose another", "অন্যটি বাছুন")}</button>
                      {row.med && <button type="button" onClick={() => change(row.key, r => ({ ...priceRow(drop({ ...r, name: r.written }, 'NAME'), null, r.perPack), ticked: true }))} className="px-2.5 py-1.5 rounded-lg font-bold text-indigo-500">➕ {t("It is a new medicine", "এটা নতুন ওষুধ")}</button>}
                    </div>
                    {searching === row.key && (
                      <div className="flex flex-col gap-1.5">
                        <input autoFocus type="text" value={text} onChange={e => setText(e.target.value)} placeholder={t("Medicine name...", "ওষুধের নাম...")} className={input} />
                        {found.map((m: any) => <button key={m.id} type="button" onClick={() => choose(row.key, m)} className="flex justify-between gap-2 px-3 py-2 rounded-lg bg-indigo-500/5 font-bold text-left"><span>{m.name}</span><span className={soft}>{m.buyPrice} {currencySymbol}</span></button>)}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>

        {bill && (
          <div className="border-t border-slate-500/20 p-3">
            <button type="button" disabled={!chosen.length || !company.trim()} onClick={add} className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-black px-4 py-3 rounded-xl">
              📥 {t(`Put ${chosen.length} into the Stock In list`, `${chosen.length} টি Stock In তালিকায় নিন`)} · {total.toFixed(2)} {currencySymbol}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
