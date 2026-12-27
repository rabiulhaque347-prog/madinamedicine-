"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import type { Shop } from '../useShop';

export default function AddDueWindow({ shop }: { shop: Shop }) {
  const { dueList, isDarkMode, t, setDueAdd, setDueAddAmount, dueAdd, dueAddNote, setDueAddNote, currencySymbol, dueAddAmount, handleAddDue } = shop;
  if (!dueAdd) return null;
  const typed = dueAdd.customerName.trim().toLowerCase();
  const listed = dueAdd.isNew && typed ? dueList.filter((d: any) => (d.customerName || '').trim().toLowerCase() === typed).slice(0, 4) : [];
  return (
    <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4">
      <div className={`ccard cc-rose max-w-sm w-full rounded-2xl border p-4 shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700 text-white' : 'bg-white border-slate-200'}`}>
        <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500 border-b pb-2 mb-3 flex items-center justify-between">
          <span>📒 {dueAdd.isNew ? t("New customer due", "নতুন গ্রাহকের বাকি") : t("Add khata due", "খাতার বাকি যোগ")}</span>
          <button onClick={() => { setDueAdd(null); setDueAddAmount(""); setDueAddNote(""); }} className="text-slate-400 hover:text-red-500 font-bold text-sm">✕</button>
        </h3>

        <div className="flex flex-col gap-3 text-sm">
          {dueAdd.isNew ? (
            <>
              <div>
                <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Customer name", "গ্রাহকের নাম")}</label>
                <input type="text" autoFocus value={dueAdd.customerName} onChange={e => setDueAdd({ ...dueAdd, customerName: e.target.value })} placeholder={t("Write the name...", "নাম লিখুন...")} className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
              </div>
              <div>
                <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Phone (optional)", "ফোন (ঐচ্ছিক)")}</label>
                <input type="tel" value={dueAdd.phone} onChange={e => setDueAdd({ ...dueAdd, phone: e.target.value })} placeholder="01XXXXXXXXX" className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
              </div>
              {listed.length > 0 && (
                <div className="p-2.5 rounded-xl bg-orange-500/10 flex flex-col gap-1.5">
                  <span className="font-bold text-orange-500">{t("Already in the list. Same person? Tap:", "এই নাম আগে থেকেই আছে। একই লোক হলে চাপুন:")}</span>
                  {listed.map((d: any) => (
                    <button key={d.id} type="button" onClick={() => setDueAdd(d)} className="flex justify-between gap-2 px-2.5 py-1.5 rounded-lg font-bold text-left bg-orange-500/10 hover:bg-orange-500/20">
                      <span>{d.customerName} · {d.phone}</span><span className="font-mono text-red-500">{d.totalDue.toFixed(1)} {currencySymbol}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="bg-slate-500/5 p-3 rounded-xl">
              <div className="flex justify-between mb-1"><span className="text-slate-400">{t("Customer:", "গ্রাহক:")}</span><strong>{dueAdd.customerName}</strong></div>
              <div className="flex justify-between"><span className="text-slate-400">{t("Due now:", "এখন বাকি:")}</span><strong className="text-red-500 font-mono text-sm">{dueAdd.totalDue.toFixed(1)} {currencySymbol}</strong></div>
            </div>
          )}

          <div>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Due written in the khata", "খাতায় লেখা বাকি")}</label>
            <input
              type="number"
              autoFocus={!dueAdd.isNew}
              value={dueAddAmount}
              onChange={e => setDueAddAmount(e.target.value)}
              placeholder={t("Enter amount...", "পরিমাণ লিখুন...")}
              className={`w-full px-3 py-2 rounded-xl border text-sm font-mono outline-none ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
            />
            {parseFloat(dueAddAmount) > 0 && (
              <p className="text-sm text-red-500 mt-1 font-bold">
                {t("New total due:", "নতুন মোট বাকি:")} {(dueAdd.totalDue + parseFloat(dueAddAmount)).toFixed(1)} {currencySymbol}
              </p>
            )}
          </div>

          <div>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Note (optional)", "নোট (ঐচ্ছিক)")}</label>
            <input
              type="text"
              value={dueAddNote}
              onChange={e => setDueAddNote(e.target.value)}
              placeholder={t("e.g. Khata page 12", "যেমন: খাতা পৃষ্ঠা ১২")}
              className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
            />
          </div>

          <div className="flex gap-2 justify-end">
            <button onClick={() => { setDueAdd(null); setDueAddAmount(""); setDueAddNote(""); }} className={`px-4 py-2 text-sm font-bold rounded-xl transition ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{t("Cancel", "বাতিল")}</button>
            <button
              onClick={handleAddDue}
              className={`font-black px-5 py-2 rounded-xl uppercase tracking-wider shadow transition text-white bg-orange-500 hover:bg-orange-600`}
            >
              ✅ {t("Add to due", "বাকিতে যোগ করুন")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
