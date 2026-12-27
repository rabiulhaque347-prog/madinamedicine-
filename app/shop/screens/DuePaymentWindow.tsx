"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import type { Shop } from '../useShop';

export default function DuePaymentWindow({ shop }: { shop: Shop }) {
  const { isDarkMode, t, setDuePaymentModal, setDuePayAmount, duePaymentModal, currencySymbol, duePayAmount, handleDuePayment } = shop;
  return (
    <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4">
      <div className={`ccard cc-rose max-w-sm w-full rounded-2xl border p-4 shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700 text-white' : 'bg-white border-slate-200'}`}>
        <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500 border-b pb-2 mb-3 flex items-center justify-between">
          <span>💰 {t("Collect Payment", "পরিশোধ নিন")}</span>
          <button onClick={() => { setDuePaymentModal(null); setDuePayAmount(""); }} className="text-slate-400 hover:text-red-500 font-bold text-sm">✕</button>
        </h3>

        <div className="flex flex-col gap-3 text-sm">
          <div className="bg-slate-500/5 p-3 rounded-xl">
            <div className="flex justify-between mb-1"><span className="text-slate-400">{t("Customer:", "গ্রাহক:")}</span><strong>{duePaymentModal.customerName}</strong></div>
            <div className="flex justify-between"><span className="text-slate-400">{t("Outstanding Due:", "বাকি:")}</span><strong className="text-red-500 font-mono text-sm">{duePaymentModal.totalDue.toFixed(1)} {currencySymbol}</strong></div>
          </div>

          <div>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Payment Amount", "পরিশোধ পরিমাণ")}</label>
            <input
              type="number"
              value={duePayAmount}
              onChange={e => setDuePayAmount(e.target.value)}
              placeholder={t("Enter amount...", "পরিমাণ লিখুন...")}
              className={`w-full px-3 py-2 rounded-xl border text-sm font-mono outline-none ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
            />
            {parseFloat(duePayAmount) > 0 && (
              <p className="text-sm text-emerald-500 mt-1 font-bold">
                {t("Remaining after payment:", "পেমেন্টের পর বাকি:")} {Math.max(0, duePaymentModal.totalDue - parseFloat(duePayAmount)).toFixed(1)} {currencySymbol}
              </p>
            )}
          </div>

          <div className="flex gap-2 justify-end">
            <button onClick={() => { setDuePaymentModal(null); setDuePayAmount(""); }} className={`px-4 py-2 text-sm font-bold rounded-xl transition ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{t("Cancel", "বাতিল")}</button>
            <button
              onClick={handleDuePayment}
              className={`font-black px-5 py-2 rounded-xl uppercase tracking-wider shadow transition text-white bg-indigo-500 hover:bg-indigo-600`}
            >
              ✅ {t("Record Payment", "পেমেন্ট রেকর্ড")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
