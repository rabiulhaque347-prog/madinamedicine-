"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import type { Shop } from '../useShop';

export default function AddDueWindow({ shop }: { shop: Shop }) {
  const { dueList, t, setDueAdd, setDueAddAmount, dueAdd, dueAddNote, setDueAddNote, currencySymbol, dueAddAmount, handleAddDue } = shop;
  if (!dueAdd) return null;
  const typed = dueAdd.customerName.trim().toLowerCase();
  const listed = dueAdd.isNew && typed ? dueList.filter((d: any) => (d.customerName || '').trim().toLowerCase() === typed).slice(0, 4) : [];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="max-w-sm w-full rounded-2xl border p-4 bg-surface border-line">
        <h3 className="text-base font-semibold text-ink border-b pb-2 mb-3 flex items-center justify-between">
          <span>{dueAdd.isNew ? t("New customer due", "নতুন গ্রাহকের বাকি") : t("Add khata due", "খাতার বাকি যোগ")}</span>
          <button onClick={() => { setDueAdd(null); setDueAddAmount(""); setDueAddNote(""); }} aria-label={t("Close", "বন্ধ করুন")} className="btn btn-icon btn-sm"><Icon name="close" size={18} /></button>
        </h3>

        <div className="flex flex-col gap-3 text-sm">
          {dueAdd.isNew ? (
            <>
              <div>
                <label className="block text-sm font-medium mb-1 text-mute">{t("Customer name", "গ্রাহকের নাম")}</label>
                <input type="text" autoFocus value={dueAdd.customerName} onChange={e => setDueAdd({ ...dueAdd, customerName: e.target.value })} placeholder={t("Write the name...", "নাম লিখুন...")} className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-mute">{t("Phone (optional)", "ফোন (ঐচ্ছিক)")}</label>
                <input type="tel" value={dueAdd.phone} onChange={e => setDueAdd({ ...dueAdd, phone: e.target.value })} placeholder="01XXXXXXXXX" className="w-full" />
              </div>
              {listed.length > 0 && (
                <div className="p-2.5 rounded-xl bg-warn-soft flex flex-col gap-1.5">
                  <span className="font-medium text-warn">{t("Already in the list. Same person? Tap:", "এই নাম আগে থেকেই আছে। একই লোক হলে চাপুন:")}</span>
                  {listed.map((d: any) => (
                    <button key={d.id} type="button" onClick={() => setDueAdd(d)} className="btn flex justify-between gap-2 text-left">
                      <span>{d.customerName} · {d.phone}</span><span className="tnum text-bad">{d.totalDue.toFixed(1)} {currencySymbol}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="bg-tint p-3 rounded-xl">
              <div className="flex justify-between mb-1"><span className="text-mute">{t("Customer:", "গ্রাহক:")}</span><strong>{dueAdd.customerName}</strong></div>
              <div className="flex justify-between"><span className="text-mute">{t("Due now:", "এখন বাকি:")}</span><strong className="text-bad tnum text-sm">{dueAdd.totalDue.toFixed(1)} {currencySymbol}</strong></div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Due written in the khata", "খাতায় লেখা বাকি")}</label>
            <input
              type="number"
              autoFocus={!dueAdd.isNew}
              value={dueAddAmount}
              onChange={e => setDueAddAmount(e.target.value)}
              placeholder={t("Enter amount...", "পরিমাণ লিখুন...")}
              className="w-full tnum"
            />
            {parseFloat(dueAddAmount) > 0 && (
              <p className="text-sm text-bad mt-1 font-medium">
                {t("New total due:", "নতুন মোট বাকি:")} {(dueAdd.totalDue + parseFloat(dueAddAmount)).toFixed(1)} {currencySymbol}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Note (optional)", "নোট (ঐচ্ছিক)")}</label>
            <input
              type="text"
              value={dueAddNote}
              onChange={e => setDueAddNote(e.target.value)}
              placeholder={t("e.g. Khata page 12", "যেমন: খাতা পৃষ্ঠা ১২")}
              className="w-full"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <button onClick={() => { setDueAdd(null); setDueAddAmount(""); setDueAddNote(""); }} className="btn">{t("Cancel", "বাতিল")}</button>
            <button
              onClick={handleAddDue}
              className="btn"
            >
              <Icon name="ok" /> {t("Add to due", "বাকিতে যোগ করুন")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
