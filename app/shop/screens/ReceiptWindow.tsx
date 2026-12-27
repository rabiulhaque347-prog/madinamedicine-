"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import type { Shop } from '../useShop';

export default function ReceiptWindow({ shop }: { shop: Shop }) {
  const { setShowReceipt, triggerPrintReceipt, t, posPrintInvoice, lastInvoice, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress, currencySymbol, receiptFooterMsg } = shop;
  return (
    <div onClick={() => setShowReceipt(false)} className="fixed inset-0 bg-slate-950/90 z-50 flex items-center justify-center p-4 overflow-y-auto print:absolute print:inset-0 print:bg-white print:p-0">
      <div onClick={(e) => e.stopPropagation()} className="receipt-print max-w-sm w-full bg-white text-slate-950 rounded-2xl shadow-sm text-sm border border-slate-200 overflow-hidden print:shadow-none print:border-none print:w-full print:rounded-none">

        {/* Control bar — hidden when printing */}
        <div className="flex justify-between items-center px-4 py-2.5 border-b bg-slate-50 print:hidden">
          <div className="flex items-center gap-2">
            <button onClick={triggerPrintReceipt} className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-1.5 px-3.5 rounded-xl uppercase tracking-wider text-sm transition shadow-sm">🖨️ {t("Print", "প্রিন্ট")}</button>
            <button onClick={() => posPrintInvoice(lastInvoice)} className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-1.5 px-3.5 rounded-xl uppercase tracking-wider text-sm transition shadow-sm">🧾 {t("POS Print", "POS প্রিন্ট")}</button>
          </div>
          <button onClick={() => setShowReceipt(false)} className="text-red-500 hover:text-red-600 font-bold text-sm uppercase">✕ {t("Close", "বন্ধ")}</button>
        </div>

        {/* Branded header band */}
        <div className="bg-gradient-to-br from-indigo-600 to-emerald-500 text-white text-center px-5 pt-6 pb-8">
          <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-white/15 border border-white/40 flex items-center justify-center font-black text-lg overflow-hidden">{pharmacyLogo && pharmacyLogo.startsWith('data:image') ? <img src={pharmacyLogo} alt="logo" className="w-full h-full object-cover" /> : pharmacyLogo}</div>
          <h3 className="font-black text-base uppercase tracking-wide">{pharmacyName}</h3>
          <p className="text-sm opacity-90 leading-snug mt-0.5">{pharmacySlogan}</p>
          <p className="text-sm font-semibold mt-1.5 opacity-95">📍 {pharmacyAddress}</p>
        </div>

        <div className="font-mono px-5 pb-5">
          {/* Ticket-style title pill, overlapping the header band */}
          <div className="flex justify-center -mt-4 mb-4">
            <span className="bg-slate-950 text-white text-sm font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-sm">🧾 {t("Sales Receipt", "বিক্রয় রশিদ")}</span>
          </div>

          {/* Invoice meta info card */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4 flex flex-col gap-1 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">{t("Invoice ID:", "রশিদ নং:")}</span><span className="font-bold text-indigo-600">{lastInvoice.invoiceId}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">{t("Customer:", "গ্রাহক:")}</span><span className="font-bold">{lastInvoice.customer}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">{t("Phone:", "ফোন:")}</span><span>{lastInvoice.phone}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">{t("Date:", "তারিখ:")}</span><span>{lastInvoice.dateString}</span></div>
            <div className="flex justify-between items-center"><span className="text-slate-500">{t("Payment:", "পেমেন্ট:")}</span><span className="font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-lg text-sm">{lastInvoice.paymentMethod}</span></div>
          </div>

          {/* Items table */}
          <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="py-1.5 px-2 font-bold rounded-l-lg">{t("Item", "আইটেম")}</th>
                <th className="py-1.5 px-2 font-mono text-center font-bold">{t("Qty", "পরিমাণ")}</th>
                <th className="py-1.5 px-2 font-mono text-right font-bold rounded-r-lg">{t("Total", "মোট")}</th>
              </tr>
            </thead>
            <tbody>
              {lastInvoice.items.map((item: any, idx: number) => (
                <tr key={item.id} className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                  <td className="py-1.5 px-2">
                    <span className="block font-bold">{item.name}</span>
                    <span className="text-sm opacity-70 italic">{t("Rate:", "মূল্য:")} {item.price}</span>
                  </td>
                  <td className="py-1.5 px-2 font-mono text-center">{item.qty}</td>
                  <td className="py-1.5 px-2 font-mono text-right font-bold">{((parseInt(item.qty) || 0) * item.price).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals card */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
            <div className="flex justify-between"><span className="text-slate-500">{t("Subtotal:", "মোট:")}</span><span className="font-mono">{lastInvoice.subTotal.toFixed(1)} {currencySymbol}</span></div>
            {lastInvoice.vat > 0 && <div className="flex justify-between"><span className="text-slate-500">{t("VAT:", "ভ্যাট:")}</span><span className="font-mono">+{lastInvoice.vat.toFixed(1)}</span></div>}
            {lastInvoice.discount > 0 && <div className="flex justify-between text-red-600"><span>{t("Discount:", "ছাড়:")}</span><span className="font-mono">-{lastInvoice.discount.toFixed(1)}</span></div>}

            <div className="flex justify-between items-center bg-indigo-600 text-white rounded-xl px-3 py-2 mt-0.5">
              <span className="uppercase text-sm font-black tracking-wide">{t("Net Payable", "মোট পরিশোধ")}</span>
              <span className="font-mono text-base font-black">{lastInvoice.finalBill.toFixed(1)} {currencySymbol}</span>
            </div>

            {lastInvoice.storeCreditUsed > 0 && <div className="flex justify-between text-sm font-semibold text-emerald-600 mt-1"><span>{t("Store credit used:", "স্টোর ক্রেডিট:")}</span><span className="font-mono">-{lastInvoice.storeCreditUsed.toFixed(1)}</span></div>}
            {lastInvoice.previousDuePaid > 0 && <div className="flex justify-between text-sm font-semibold text-slate-600 mt-1"><span>{t("Old due paid:", "আগের বাকি পরিশোধ:")}</span><span className="font-mono">{lastInvoice.previousDuePaid.toFixed(1)} {currencySymbol}</span></div>}
            <div className="flex justify-between text-sm font-semibold text-slate-600 mt-1">
              <span>{t("Cash Received:", "নগদ পেয়েছি:")}</span>
              {/* BUGFIX #10: use ?? instead of || so ৳0 paid correctly shows 0, not finalBill */}
              <span className="font-mono">{(lastInvoice.cashReceived ?? lastInvoice.finalBill).toFixed(1)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold text-slate-600">
              <span>{t("Change Given:", "ফেরত দিয়েছি:")}</span>
              <span className="font-mono">{(lastInvoice.changeAmount || 0).toFixed(1)} {currencySymbol}</span>
            </div>

            {lastInvoice.due > 0 && (
              <div className="flex justify-between items-center bg-red-600 text-white rounded-xl px-3 py-2 mt-0.5">
                <span className="uppercase text-sm font-black tracking-wide">⚠️ {t("Unpaid Due", "বাকি")}</span>
                <span className="font-mono text-base font-black">{lastInvoice.due.toFixed(1)} {currencySymbol}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="text-center border-t-2 border-dashed border-slate-300 pt-3">
            <p className="text-sm tracking-[0.3em] text-slate-300 mb-1.5">✦ ✦ ✦ ✦ ✦</p>
            <p className="text-sm font-black uppercase tracking-tight text-indigo-600">{lastInvoice.footerMsg || receiptFooterMsg}</p>
            <p className="text-sm text-slate-400 mt-1">{pharmacyName} · {pharmacyAddress}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
