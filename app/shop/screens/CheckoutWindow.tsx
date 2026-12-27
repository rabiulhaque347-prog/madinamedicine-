"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import type { Shop } from '../useShop';

export default function CheckoutWindow({ shop }: { shop: Shop }) {
  const { isDarkMode, t, setShowConfirmModal, customerName, cart, selectedExistingDue, currencySymbol, currentPayable, calculatorInput, setCalculatorInput, setCashReceived, setInvoiceDue, paymentMethod, setPaymentMethod, invoiceDue, executeFinalCheckout } = shop;
  return (
    <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className={`ccard cc-pink max-w-md w-full rounded-2xl border p-4 shadow-sm my-4 ${isDarkMode ? 'bg-slate-800/60 border-slate-700 text-white' : 'bg-white border-slate-200'}`}>
        <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500 border-b pb-2 mb-3 flex items-center justify-between">
          <span>🧾 {t("Confirm Invoice", "বিল নিশ্চিত করুন")}</span>
          <button onClick={() => setShowConfirmModal(false)} className="text-slate-400 hover:text-red-500 font-bold text-sm">✕</button>
        </h3>

        <div className="flex flex-col gap-3 text-sm">
          <div className="grid grid-cols-2 gap-2 bg-slate-500/5 p-2.5 rounded-xl text-sm font-semibold">
            <div><span className="text-slate-400 block">{t("Customer:", "গ্রাহক:")}</span><strong className="text-indigo-500">{customerName || t("Walk-in Customer", "সাধারণ গ্রাহক")}</strong></div>
            <div><span className="text-slate-400 block">{t("Items:", "আইটেম:")}</span><strong>{cart.reduce((s, i) => s + (parseInt(i.qty) || 0), 0)} {t("pcs", "টি")}</strong></div>
          </div>

          {selectedExistingDue && (
            <div className={`px-3 py-2 rounded-xl border text-sm ${isDarkMode ? 'bg-red-950/40 border-red-700' : 'bg-white border-slate-200'}`}>
              <div className="flex justify-between mb-1">
                <span className={isDarkMode ? 'text-red-300' : 'text-red-600'}>{t("Previous Due:", "আগের বাকি:")}</span>
                <span className="font-mono font-black text-red-500">{selectedExistingDue.totalDue.toFixed(1)} {currencySymbol}</span>
              </div>
              <div className="flex justify-between">
                <span className={isDarkMode ? 'text-orange-300' : 'text-orange-600'}>{t("Today's Bill:", "আজকের বিল:")}</span>
                <span className="font-mono font-black text-orange-500">{currentPayable.toFixed(1)} {currencySymbol}</span>
              </div>
              <div className={`flex justify-between font-black border-t mt-1 pt-1 ${isDarkMode ? 'border-red-700' : 'border-red-200'}`}>
                <span className={isDarkMode ? 'text-white' : 'text-slate-800'}>{t("Grand Total:", "সর্বমোট:")}</span>
                <span className="font-mono text-orange-500">{(currentPayable + selectedExistingDue.totalDue).toFixed(1)} {currencySymbol}</span>
              </div>
            </div>
          )}

          <div className={`ccard cc-indigo p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-bold text-slate-400">{t("Total Payable:", "মোট পরিশোধযোগ্য:")}</span>
              <span className="font-mono text-base font-black text-indigo-500">
                {(currentPayable + (selectedExistingDue ? selectedExistingDue.totalDue : 0)).toFixed(1)} {currencySymbol}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Cash Given", "নগদ দিয়েছে")}</label>
                <input
                  type="number"
                  placeholder={t("Amount...", "পরিমাণ...")}
                  value={calculatorInput}
                  onChange={e => {
                    const val = e.target.value;
                    setCalculatorInput(val);
                    setCashReceived(val);
                    const cashNum = parseFloat(val) || 0;
                    const prevDue = selectedExistingDue ? selectedExistingDue.totalDue : 0;
                    const grandTotal = currentPayable + prevDue;
                    const due = grandTotal - cashNum;
                    setInvoiceDue(due > 0 ? due.toFixed(1) : "0");
                  }}
                  className={`w-full px-2.5 py-1.5 font-mono font-bold rounded border outline-none text-sm ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'}`}
                />
              </div>
              <div>
                <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Change Back", "ফেরত দেওয়া")}</label>
                <div className={`w-full px-2.5 py-1.5 font-mono font-black text-sm rounded border ${((parseFloat(calculatorInput) || 0) - (currentPayable + (selectedExistingDue ? selectedExistingDue.totalDue : 0))) >= 0 ? 'text-emerald-400 bg-emerald-500/5 border-emerald-500/10' : 'text-red-400 bg-red-500/5 border-red-500/10'}`}>
                  {(() => {
                    const cashNum = parseFloat(calculatorInput) || 0;
                    const grandTotal = currentPayable + (selectedExistingDue ? selectedExistingDue.totalDue : 0);
                    const change = cashNum - grandTotal;
                    return change >= 0 ? `${change.toFixed(1)} ${currencySymbol}` : t("Short!", "কম আছে!");
                  })()}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Payment Method", "পেমেন্ট পদ্ধতি")}</label>
              <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className={`w-full p-1.5 rounded border outline-none text-sm ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'}`}>
                <option value="Cash">💵 {t("Cash", "নগদ")}</option>
                <option value="bKash/Nagad">📱 {t("bKash / Nagad", "বিকাশ / নগদ")}</option>
                <option value="Card">💳 {t("Card", "কার্ড")}</option>
              </select>
            </div>
            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Due Amount", "বাকি পরিমাণ")}</label>
              <input type="number" value={invoiceDue} readOnly disabled title={t("Auto-calculated from Cash Given", "নগদ দিয়েছে থেকে স্বয়ংক্রিয় হিসাব")} className={`w-full p-1.5 font-mono rounded border outline-none text-sm cursor-not-allowed opacity-80 ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'}`} />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2 border-t mt-1">
            <button onClick={() => setShowConfirmModal(false)} className={`px-4 py-2 text-sm font-bold rounded-xl transition ${isDarkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{t("Cancel", "বাতিল")}</button>
            <button
              onClick={executeFinalCheckout}
              disabled={
                                    (((parseFloat(calculatorInput) || 0) - (currentPayable + (selectedExistingDue ? selectedExistingDue.totalDue : 0))) < 0 && parseFloat(invoiceDue) === 0)
              }
              className="bg-gradient-to-r from-indigo-500 to-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black px-5 py-2 rounded-xl uppercase tracking-wider shadow hover:from-indigo-600 hover:to-emerald-600 transition"
            >
              ✅ {t("Confirm & Print", "নিশ্চিত ও প্রিন্ট")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
