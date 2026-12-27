"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import type { Shop } from '../useShop';

export default function Invoices({ shop }: { shop: Shop }) {
  const { isDarkMode, t, invoices, checkShouldRenderTabOption, searchInvoiceQuery, setSearchInvoiceQuery, currentUserRole, pagedInvoices, currencySymbol, viewInvoiceLog, setLastInvoice, setShowReceipt, playSound, posPrintInvoice, openReturnInterface, deleteInvoice, filteredInvoices, INVOICE_PAGE_SIZE, invoicePage, invoiceTotalPages, setInvoicePage } = shop;
  return (
    <div className={`ccard cc-pink p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500">{t("Customer Invoices", "গ্রাহকের রশিদ")} ({invoices.length})</h3>
        {checkShouldRenderTabOption("invoice_search") && (
          <input type="text" placeholder={t("Search by invoice, customer, phone...", "রশিদ নং, নাম বা ফোনে খুঁজুন...")} value={searchInvoiceQuery} onChange={e => setSearchInvoiceQuery(e.target.value)} className={`px-3 py-1.5 text-sm rounded-xl border outline-none max-w-sm w-full ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
        )}
      </div>

      <div className="overflow-x-auto w-full">
        <table className="w-full text-left text-sm border-collapse" style={{ minWidth: '600px' }}>
          <thead>
            <tr className={`font-black text-slate-400 border-b ${isDarkMode ? 'bg-slate-900/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
              <th className="p-2.5">{t("Invoice #", "রশিদ নং")}</th>
              <th className="p-2.5">{t("Customer", "গ্রাহক")}</th>
              <th className="p-2.5">{t("Date", "তারিখ")}</th>
              <th className="p-2.5 text-right">{t("Total Bill", "মোট বিল")}</th>
              <th className="p-2.5 text-right">{t("Payment", "পেমেন্ট")}</th>
              <th className="p-2.5 text-right text-red-400">{t("Due", "বাকি")}</th>
              {currentUserRole === "ADMIN" && <th className="p-2.5 text-right">{t("Profit", "লাভ")}</th>}
              <th className="p-2.5 text-center">{t("Status", "অবস্থা")}</th>
              <th className="p-2.5 text-center">{t("Actions", "কার্যক্রম")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/10">
            {pagedInvoices.map(inv => (
              <tr key={inv.invoiceId} className="hover:bg-slate-500/5 transition-colors">
                <td className="p-2.5 font-mono font-black text-indigo-500">{inv.invoiceId}</td>
                <td className="p-2.5 font-bold">
                  <div>{inv.customer}</div>
                  <div className="text-sm text-slate-400 font-mono">{inv.phone}</div>
                </td>
                <td className="p-2.5 font-mono text-slate-400 text-sm">{inv.dateString}</td>
                <td className="p-2.5 font-mono text-right font-black text-indigo-500">{inv.finalBill.toFixed(1)} {currencySymbol}</td>
                <td className="p-2.5 text-right">
                  <span className={`text-sm font-bold px-1.5 py-0.5 rounded ${inv.paymentMethod === "bKash/Nagad" ? 'bg-pink-500/10 text-pink-500' : inv.paymentMethod === "Card" ? 'bg-indigo-500/10 text-indigo-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    {inv.paymentMethod}
                  </span>
                </td>
                <td className="p-2.5 font-mono text-right font-black text-red-400">{(inv.due || 0).toFixed(1)}</td>
                {currentUserRole === "ADMIN" && (
                  <td className={`p-2.5 font-mono text-right font-black ${inv.profit >= 0 ? 'text-emerald-500' : 'text-red-400'}`}>{inv.profit.toFixed(1)}</td>
                )}
                <td className="p-2.5 text-center">
                  {inv.isReturned
                    ? <span className="text-xs bg-red-500/10 text-red-400 font-black uppercase px-2 py-0.5 rounded">{t("Returned", "ফেরত")}</span>
                    : <span className="text-xs bg-indigo-500/10 text-indigo-500 font-black uppercase px-2 py-0.5 rounded">{t("Paid", "পরিশোধ")}</span>
                  }
                </td>
                <td className="p-2.5 text-center">
                  <div className="flex gap-2 justify-center">
                    <button onClick={() => viewInvoiceLog(inv)} className="bg-slate-500 hover:bg-slate-600 text-white font-bold text-sm px-2 py-0.5 rounded transition">🔍</button>
                    <button onClick={() => { setLastInvoice(inv); setShowReceipt(true); setTimeout(() => { playSound('print'); window.print(); }, 300); }} className="bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500 hover:text-white font-bold text-sm px-2 py-0.5 rounded transition">🖨️</button>
                    <button onClick={() => posPrintInvoice(inv)} title={t("POS Print", "POS প্রিন্ট")} className="bg-amber-500/10 text-amber-600 hover:bg-amber-500 hover:text-white font-bold text-sm px-2 py-0.5 rounded transition">🧾</button>
                    {checkShouldRenderTabOption("returns") && !inv.isReturned && (
                      <button onClick={() => openReturnInterface(inv)} className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white font-bold text-sm px-2 py-0.5 rounded transition">🔄</button>
                    )}
                    {currentUserRole === "ADMIN" && (
                      <button onClick={() => deleteInvoice(inv.invoiceId)} className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white font-bold text-sm px-2 py-0.5 rounded transition">🗑️</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredInvoices.length === 0 && <tr><td colSpan={9} className="text-center p-8 text-slate-400 italic">{t("No invoices found.", "কোনো রশিদ পাওয়া যায়নি।")}</td></tr>}
          </tbody>
        </table>
      </div>
      {filteredInvoices.length > INVOICE_PAGE_SIZE && (
        <div className="flex items-center justify-between pt-3 text-sm font-bold">
          <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>
            {t("Page", "পাতা")} {invoicePage} / {invoiceTotalPages} — {filteredInvoices.length} {t("invoices", "টি রশিদ")}
          </span>
          <div className="flex gap-2">
            <button onClick={() => setInvoicePage(p => Math.max(1, p - 1))} disabled={invoicePage === 1} className="px-3 py-1 rounded-lg border disabled:opacity-40 hover:bg-slate-500/10 transition">← {t("Prev", "আগে")}</button>
            <button onClick={() => setInvoicePage(p => Math.min(invoiceTotalPages, p + 1))} disabled={invoicePage === invoiceTotalPages} className="px-3 py-1 rounded-lg border disabled:opacity-40 hover:bg-slate-500/10 transition">{t("Next", "পরে")} →</button>
          </div>
        </div>
      )}
    </div>
  );
}
