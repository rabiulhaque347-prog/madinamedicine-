"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import type { Shop } from '../useShop';

export default function ReturnWindow({ shop }: { shop: Shop }) {
  const { isDarkMode, t, setShowReturnModal, setSelectedInvoiceForReturn, selectedInvoiceForReturn, currencySymbol, returnItemsQuantities, handleReturnItemQtyChange, returnActionType, setReturnActionType, returnReason, setReturnReason, processInvoiceMedicineReturn } = shop;
  return (
    <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className={`max-w-xl w-full rounded-2xl border p-4 shadow-sm my-4 ${isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200'}`}>
        <h3 className="text-sm font-black uppercase tracking-wider text-red-400 border-b pb-2 mb-3 flex items-center justify-between">
          <span>🔄 {t("Process Return", "ফেরত প্রক্রিয়া করুন")}</span>
          <button onClick={() => { setShowReturnModal(false); setSelectedInvoiceForReturn(null); }} className="text-slate-400 hover:text-white font-bold text-sm">✕</button>
        </h3>

        <div className="flex flex-col gap-3 text-sm">
          <div className="p-2.5 rounded-xl bg-slate-500/5 text-sm font-semibold flex justify-between items-center">
            <div>{t("Invoice:", "রশিদ:")} <strong className="text-indigo-500 font-mono">{selectedInvoiceForReturn.invoiceId}</strong></div>
            <div>{t("Customer:", "গ্রাহক:")} <strong>{selectedInvoiceForReturn.customer}</strong></div>
            <div>{t("Bill:", "বিল:")} <strong className="font-mono text-indigo-400">{selectedInvoiceForReturn.finalBill.toFixed(1)} {currencySymbol}</strong></div>
          </div>

          <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto">
            <span className="text-sm font-black uppercase text-slate-400">{t("Select return quantities:", "ফেরত পরিমাণ বেছে নিন:")}</span>
            {selectedInvoiceForReturn.items.map((item: any) => (
              <div key={item.id} className={`p-2 rounded-xl border flex items-center justify-between gap-2 ${isDarkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex-1">
                  <h5 className="font-bold text-sm">{item.name}</h5>
                  <span className="text-sm text-slate-400 font-mono">{t("Bought:", "কেনা:")} {item.qty} @ {item.price}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-400">{t("Return:", "ফেরত:")}</span>
                  <input type="number" min="0" max={item.qty} value={returnItemsQuantities[item.id] || 0} onChange={e => handleReturnItemQtyChange(item.id, item.qty, e.target.value)} className={`w-14 px-1 py-0.5 font-mono text-center font-bold text-red-400 bg-transparent rounded border outline-none ${isDarkMode ? 'border-slate-700' : 'border-slate-300'}`} />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Refund Type", "ফেরত পদ্ধতি")}</label>
              <select value={returnActionType} onChange={e => setReturnActionType(e.target.value as any)} className={`w-full p-1.5 rounded border text-sm outline-none ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'}`}>
                <option value="CASH_REFUND">💰 {t("Cash Refund", "নগদ ফেরত")}</option>
                <option value="STORE_CREDIT">💳 {t("Store Credit", "স্টোর ক্রেডিট")}</option>
              </select>
            </div>
            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Reason", "কারণ")}</label>
              <input type="text" placeholder={t("e.g. Defective product...", "যেমন: নষ্ট পণ্য...")} value={returnReason} onChange={e => setReturnReason(e.target.value)} className={`w-full p-1.5 rounded border text-sm outline-none ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'}`} />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2 border-t mt-2">
            <button onClick={() => { setShowReturnModal(false); setSelectedInvoiceForReturn(null); }} className={`px-4 py-2 text-sm font-bold rounded-xl transition ${isDarkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{t("Cancel", "বাতিল")}</button>
            <button
              onClick={processInvoiceMedicineReturn}
              className={`text-white font-black px-5 py-2 rounded-xl uppercase tracking-wider shadow transition bg-red-500 hover:bg-red-600`}
            >
              {t("Process Return", "ফেরত প্রক্রিয়া করুন")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
