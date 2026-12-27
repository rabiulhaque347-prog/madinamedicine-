"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { More, PrintRows } from '../shared';
import type { Shop } from '../useShop';

export default function Returns({ shop }: { shop: Shop }) {
  const { invoices, isDarkMode, t, posPrintReport, currencySymbol, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress } = shop;
  const returnsList = invoices.filter(i => i.isReturned && i.returnDetails);
  const totalRefund = returnsList.reduce((s, i) => s + i.returnDetails.refundedAmount, 0);
  const cashCount = returnsList.filter(i => i.returnDetails.action === 'CASH_REFUND').length;
  const creditCount = returnsList.length - cashCount;
  return (
    <div className={`ccard cc-green p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
      <div className="flex items-center justify-between mb-2 flex-wrap gap-2 print:hidden">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500">🔄 {t("Returns & Exchanges", "ফেরত ও বিনিময়")}</h3>
          <p className="text-sm text-slate-400 mt-0.5">{t("Log of orders where a return or exchange was processed.", "যে সব অর্ডার ফেরত বা বিনিময় করা হয়েছে।")}</p>
        </div>
        <button onClick={() => window.print()} className="bg-pink-500 hover:bg-pink-600 text-white font-bold text-sm px-4 py-2 rounded-xl transition uppercase tracking-wider shadow-sm">🖨️ {t("Print", "প্রিন্ট")}</button>
        <button onClick={() => posPrintReport(
          '🔄 ' + t("Returns & Exchanges", "ফেরত ও বিনিময়"),
          [t("Invoice", "রশিদ"), t("Customer", "গ্রাহক"), t("Refund", "ফেরত টাকা")],
          returnsList.map((inv: any) => [inv.invoiceId, inv.customer, '-' + inv.returnDetails.refundedAmount.toFixed(1)]),
          [{ label: t("Total Refunded", "মোট ফেরত টাকা"), value: totalRefund.toFixed(1) + ' ' + currencySymbol, emphasize: true }],
          [
            { label: t("Cash Refunds:", "নগদ ফেরত:"), value: String(cashCount) },
            { label: t("Store Credits:", "স্টোর ক্রেডিট:"), value: String(creditCount) },
          ]
        )} className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm px-4 py-2 rounded-xl transition uppercase tracking-wider shadow-sm">🧾 {t("POS Print", "POS প্রিন্ট")}</button>
      </div>

      <div className="overflow-x-auto w-full print:hidden">
        <table className="w-full text-left text-sm border-collapse" style={{ minWidth: '600px' }}>
          <thead>
            <tr className={`font-black text-slate-400 border-b ${isDarkMode ? 'bg-slate-900/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
              <th className="p-2.5">{t("Invoice #", "রশিদ নং")}</th>
              <th className="p-2.5">{t("Customer", "গ্রাহক")}</th>
              <th className="p-2.5">{t("Type", "ধরন")}</th>
              <th className="p-2.5 text-right">{t("Refund", "ফেরত টাকা")}</th>
              <th className="p-2.5">{t("Date", "তারিখ")}</th>
              <th className="p-2.5">{t("Reason", "কারণ")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/10">
            <More list={returnsList} size={30}>{inv => (
              <tr key={inv.invoiceId} className="hover:bg-slate-500/5">
                <td className="p-2.5 font-mono font-black text-red-400">{inv.invoiceId}</td>
                <td className="p-2.5 font-bold">{inv.customer}</td>
                <td className="p-2.5">
                  <span className={`text-sm font-black px-2 py-0.5 rounded ${inv.returnDetails.action === 'CASH_REFUND' ? 'bg-amber-500/10 text-amber-500' : 'bg-indigo-500/10 text-indigo-500'}`}>
                    {inv.returnDetails.action === 'CASH_REFUND' ? t("Cash Refund", "নগদ ফেরত") : t("Store Credit", "স্টোর ক্রেডিট")}
                  </span>
                </td>
                <td className="p-2.5 font-mono text-right font-bold text-red-400">-{inv.returnDetails.refundedAmount.toFixed(1)} {currencySymbol}</td>
                <td className="p-2.5 font-mono text-slate-400 text-sm">{inv.returnDetails.timestamp}</td>
                <td className="p-2.5 text-slate-400 italic truncate max-w-xs">{inv.returnDetails.reason}</td>
              </tr>
            )}</More>
            {returnsList.length === 0 && (
              <tr><td colSpan={6} className="text-center p-8 text-slate-400 italic">{t("No returns logged.", "কোনো ফেরত নেই।")}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Colorful print-only report */}
      <div className="hidden print:block w-full p-0 cph-print-report">
        <div className="w-full bg-white rounded-2xl border-2 border-pink-300 overflow-hidden font-mono shadow-sm">

          {/* Branded gradient header */}
          <div className="bg-gradient-to-br from-rose-600 via-pink-600 to-fuchsia-600 text-white text-center px-5 pt-6 pb-5 relative overflow-hidden">
            <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-amber-300/25"></div>
            <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-indigo-300/25"></div>
            <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-white/20 border border-white/50 flex items-center justify-center font-black text-lg relative overflow-hidden">{pharmacyLogo && pharmacyLogo.startsWith('data:image') ? <img src={pharmacyLogo} alt="logo" className="w-full h-full object-cover" /> : pharmacyLogo}</div>
            <h3 className="font-black text-base uppercase tracking-wide relative">{pharmacyName}</h3>
            <p className="text-sm opacity-90 leading-snug mt-0.5 relative">{pharmacySlogan}</p>
            <p className="text-sm font-semibold mt-1.5 opacity-95 relative">📍 {pharmacyAddress}</p>
          </div>

          <div className="px-5 pb-5" style={{ background: 'linear-gradient(180deg,#fdf2f8,#ffffff 30%)' }}>
            {/* Ticket-style title pill */}
            <div className="flex justify-center mt-3 mb-4">
              <span className="bg-slate-900 text-amber-300 text-sm font-black px-4 py-2 rounded-full uppercase tracking-wide shadow-sm border-2 border-amber-400 whitespace-nowrap">🔄 {t("Returns & Exchanges", "ফেরত ও বিনিময়")}</span>
            </div>

            {/* Report meta info card */}
            <div className="bg-gradient-to-br from-pink-50 to-rose-50 border-2 border-pink-200 rounded-xl p-3 mb-4 flex flex-col gap-1 text-sm">
              <div className="flex justify-between"><span className="text-pink-500 font-semibold">{t("Generated On:", "তৈরি হয়েছে:")}</span><span className="font-bold text-fuchsia-700">{new Date().toLocaleDateString()}</span></div>
              <div className="flex justify-between"><span className="text-pink-500 font-semibold">{t("Total Returns:", "মোট ফেরত:")}</span><span className="font-bold text-rose-600">{returnsList.length}</span></div>
            </div>

            {/* Summary cards row */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-2.5 text-center">
                <p className="text-sm font-bold uppercase text-amber-500">{t("Cash Refunds", "নগদ ফেরত")}</p>
                <p className="text-base font-black text-amber-700">{cashCount}</p>
              </div>
              <div className="bg-gradient-to-br from-indigo-50 to-violet-50 border-2 border-indigo-200 rounded-xl p-2.5 text-center">
                <p className="text-sm font-bold uppercase text-indigo-500">{t("Store Credits", "স্টোর ক্রেডিট")}</p>
                <p className="text-base font-black text-indigo-700">{creditCount}</p>
              </div>
            </div>

            {/* Returns table */}
            <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
              <thead>
                <tr className="bg-gradient-to-r from-rose-600 to-fuchsia-600 text-white">
                  <th className="py-1.5 px-2 font-bold rounded-l-lg">{t("Invoice", "রশিদ")}</th>
                  <th className="py-1.5 px-2 font-bold">{t("Customer", "গ্রাহক")}</th>
                  <th className="py-1.5 px-2 font-bold">{t("Type", "ধরন")}</th>
                  <th className="py-1.5 px-2 font-mono text-right font-bold">{t("Refund", "ফেরত টাকা")}</th>
                  <th className="py-1.5 px-2 font-bold rounded-r-lg">{t("Date", "তারিখ")}</th>
                </tr>
              </thead>
              <tbody>
                <PrintRows list={returnsList} >{(inv, idx) => (
                  <tr key={inv.invoiceId} className={idx % 2 === 1 ? 'bg-pink-50' : 'bg-rose-50/50'}>
                    <td className="py-1.5 px-2 border-b border-pink-100 font-bold text-fuchsia-800">{inv.invoiceId}</td>
                    <td className="py-1.5 px-2 border-b border-pink-100 text-slate-600">{inv.customer}</td>
                    <td className="py-1.5 px-2 border-b border-pink-100">
                      <span className={`text-sm font-black px-1.5 py-0.5 rounded ${inv.returnDetails.action === 'CASH_REFUND' ? 'bg-amber-500/10 text-amber-600' : 'bg-indigo-500/10 text-indigo-600'}`}>
                        {inv.returnDetails.action === 'CASH_REFUND' ? t("Cash", "নগদ") : t("Credit", "ক্রেডিট")}
                      </span>
                    </td>
                    <td className="py-1.5 px-2 font-mono text-right border-b border-pink-100 font-bold text-red-600">-{inv.returnDetails.refundedAmount.toFixed(1)} {currencySymbol}</td>
                    <td className="py-1.5 px-2 border-b border-pink-100 text-slate-500 text-sm">{inv.returnDetails.timestamp}</td>
                  </tr>
                )}</PrintRows>
                {returnsList.length === 0 && (
                  <tr><td colSpan={5} className="text-center p-8 text-slate-400 italic">{t("No returns logged.", "কোনো ফেরত নেই।")}</td></tr>
                )}
              </tbody>
            </table>

            {/* Totals card */}
            <div className="bg-gradient-to-br from-rose-50 to-red-50 border-2 border-red-200 rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
              <div className="flex justify-between items-center bg-gradient-to-r from-rose-600 to-red-600 text-white rounded-xl px-3 py-2 mt-0.5 shadow-sm">
                <span className="uppercase text-sm font-black tracking-wide">{t("Total Refunded", "মোট ফেরত টাকা")}</span>
                <span className="font-mono text-base font-black">{totalRefund.toFixed(1)} {currencySymbol}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center border-t-2 border-dashed border-pink-300 pt-3">
              <p className="text-sm tracking-[0.3em] text-amber-400 mb-1.5">✦ ✦ ✦ ✦ ✦</p>
              <p className="text-sm font-black uppercase tracking-tight bg-gradient-to-r from-rose-600 to-fuchsia-600 bg-clip-text text-transparent">{t("End of Report", "প্রতিবেদনের সমাপ্তি")}</p>
              <p className="text-sm text-slate-400 mt-1">{pharmacyName} · {pharmacyAddress}</p>
              <p className="text-sm text-slate-400 mt-1">{t("Printed on:", "প্রিন্ট তারিখ:")} {new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
