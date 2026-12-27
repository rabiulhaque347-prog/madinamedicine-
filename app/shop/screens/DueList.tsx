"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { More, PrintRows } from '../shared';
import type { Shop } from '../useShop';

export default function DueList({ shop }: { shop: Shop }) {
  const { openNewDue, isDarkMode, t, totalDueFromCustomers, currencySymbol, dueSearch, dueList, posPrintReport, setDueSearch, setDuePaymentModal, setDuePayAmount, setDueAdd, setDueAddAmount, setDueAddNote, openEdit, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress } = shop;
  return (
    <div className={`ccard cc-rose p-4 rounded-xl border shadow-sm print:p-0 print:border-none print:shadow-none print:bg-transparent print:rounded-none ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2 print:hidden">
        <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500">💳 {t("Customer Due List", "গ্রাহকের বাকি তালিকা")}</h3>
        <div className="flex items-center gap-3 flex-wrap">
          <div className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {t("Total Outstanding:", "মোট বাকি:")} <span className="text-red-500 font-mono font-black">{totalDueFromCustomers.toFixed(1)} {currencySymbol}</span>
          </div>
          <button onClick={openNewDue} className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-3 py-1.5 rounded-xl transition">➕ {t("New customer due", "নতুন গ্রাহকের বাকি")}</button>
          <button onClick={() => window.print()} className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm px-3 py-1.5 rounded-xl transition uppercase tracking-wider">🖨️ {t("Print", "প্রিন্ট")}</button>
          <button onClick={() => {
            const filtered = dueSearch.trim()
              ? dueList.filter(d => d.customerName.toLowerCase().includes(dueSearch.toLowerCase()) || (d.phone && d.phone.includes(dueSearch)))
              : dueList;
            const grandDue = filtered.reduce((s: number, d: any) => s + d.totalDue, 0);
            posPrintReport(
              '💳 ' + t("Customer Due List", "গ্রাহকের বাকি তালিকা"),
              [t("Customer", "গ্রাহক"), t("Phone", "ফোন"), t("Due", "বাকি")],
              filtered.map((d: any) => [d.customerName, d.phone || '', d.totalDue.toFixed(1)]),
              [{ label: t("Grand Total Due", "সর্বমোট বাকি"), value: grandDue.toFixed(1) + ' ' + currencySymbol, emphasize: true }]
            );
          }} className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm px-3 py-1.5 rounded-xl transition uppercase tracking-wider">🧾 {t("POS Print", "POS প্রিন্ট")}</button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-3 print:hidden">
        <input
          type="text"
          value={dueSearch}
          onChange={e => setDueSearch(e.target.value)}
          placeholder={t("Search by name or phone...", "নাম বা নম্বর দিয়ে খুঁজুন...")}
          className={`w-full px-3 py-2 rounded-xl border text-sm outline-none transition ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'}`}
        />
      </div>

      {dueList.length === 0 ? (
        <div className="text-center py-12 text-slate-400 italic text-sm">{t("No outstanding dues.", "কোনো বাকি নেই।")}</div>
      ) : (() => {
        const filtered = dueSearch.trim()
          ? dueList.filter(d =>
            d.customerName.toLowerCase().includes(dueSearch.toLowerCase()) ||
            (d.phone && d.phone.includes(dueSearch))
          )
          : dueList;
        const grandDue = filtered.reduce((s: number, d: any) => s + d.totalDue, 0);

        return (
          <>
            {/* Screen view */}
            <div className="overflow-x-auto print:hidden">
              {filtered.length === 0 ? (
                <div className="text-center py-8 text-slate-400 italic text-sm">{t("No results found.", "কোনো ফলাফল পাওয়া যায়নি।")}</div>
              ) : (
                <table className="w-full text-left text-sm border-collapse" style={{ minWidth: '500px' }}>
                  <thead>
                    <tr className={`font-black text-slate-400 border-b ${isDarkMode ? 'bg-slate-900/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                      <th className="p-2.5">#</th>
                      <th className="p-2.5">{t("Customer Name", "গ্রাহকের নাম")}</th>
                      <th className="p-2.5">{t("Phone", "ফোন")}</th>
                      <th className="p-2.5">{t("Invoices", "রশিদ")}</th>
                      <th className="p-2.5 text-right">{t("Total Due", "মোট বাকি")}</th>
                      <th className="p-2.5 text-center">{t("Action", "কার্যক্রম")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/10">
                    <More list={filtered} row>{(due, idx) => (
                      <tr key={due.id} className="hover:bg-slate-500/5 transition-colors">
                        <td className="p-2.5 text-slate-400">{idx + 1}</td>
                        <td className="p-2.5 font-black">
                          {due.customerName}
                          <button onClick={() => { setDueAdd(due); setDueAddAmount(""); setDueAddNote(""); openEdit(() => setDueAdd(null)); }} className="ml-2 whitespace-nowrap bg-orange-500/10 text-orange-500 hover:bg-orange-500 hover:text-white font-bold text-sm px-2 py-1 rounded-lg transition">
                            ➕ {t("Add due", "বাকি যোগ")}
                          </button>
                        </td>
                        <td className="p-2.5 font-mono text-slate-400">{due.phone}</td>
                        <td className="p-2.5 text-slate-400 text-sm">
                          {due.invoices.map((inv: any) => (
                            <span key={inv.transactionId || inv.invoiceId} className="mr-2">{inv.invoiceId} ({inv.amount.toFixed(1)})</span>
                          ))}
                        </td>
                        <td className="p-2.5 text-right font-mono font-black text-red-500 text-sm">{due.totalDue.toFixed(1)} {currencySymbol}</td>
                        <td className="p-2.5 text-center">
                          <button onClick={() => { setDuePaymentModal(due); setDuePayAmount(""); openEdit(() => setDuePaymentModal(null)); }} className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm px-3 py-1 rounded transition">
                            💰 {t("Collect Payment", "পরিশোধ নিন")}
                          </button>
                        </td>
                      </tr>
                    )}</More>
                  </tbody>
                </table>
              )}
            </div>

            {/* Colorful print-only report */}
            <div className="hidden print:block w-full p-0 cph-print-report">
              <div className="w-full bg-white rounded-2xl border-2 border-violet-300 overflow-hidden font-mono shadow-sm">

                {/* Branded gradient header */}
                <div className="bg-gradient-to-br from-rose-600 via-red-600 to-amber-500 text-white text-center px-5 pt-6 pb-5 relative overflow-hidden">
                  <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-amber-300/30"></div>
                  <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-rose-300/25"></div>
                  <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-white/20 border border-white/50 flex items-center justify-center font-black text-lg relative overflow-hidden">{pharmacyLogo && pharmacyLogo.startsWith('data:image') ? <img src={pharmacyLogo} alt="logo" className="w-full h-full object-cover" /> : pharmacyLogo}</div>
                  <h3 className="font-black text-base uppercase tracking-wide relative">{pharmacyName}</h3>
                  <p className="text-sm opacity-90 leading-snug mt-0.5 relative">{pharmacySlogan}</p>
                  <p className="text-sm font-semibold mt-1.5 opacity-95 relative">📍 {pharmacyAddress}</p>
                </div>

                <div className="px-5 pb-5" style={{ background: 'linear-gradient(180deg,#fff1f2,#ffffff 30%)' }}>
                  {/* Ticket-style title pill */}
                  <div className="flex justify-center mt-3 mb-4">
                    <span className="bg-slate-900 text-amber-300 text-sm font-black px-4 py-2 rounded-full uppercase tracking-wide shadow-sm border-2 border-amber-400 whitespace-nowrap">💳 {t("Customer Due List", "গ্রাহকের বাকি তালিকা")}</span>
                  </div>

                  {/* Report meta info card */}
                  <div className="bg-gradient-to-br from-rose-50 to-orange-50 border-2 border-rose-200 rounded-xl p-3 mb-4 flex flex-col gap-1 text-sm">
                    <div className="flex justify-between"><span className="text-rose-500 font-semibold">{t("Generated On:", "তৈরি হয়েছে:")}</span><span className="font-bold text-red-700">{new Date().toLocaleDateString()}</span></div>
                    <div className="flex justify-between"><span className="text-rose-500 font-semibold">{t("Customers Listed:", "গ্রাহক সংখ্যা:")}</span><span className="font-bold text-amber-600">{filtered.length}</span></div>
                  </div>

                  {/* Due table */}
                  <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
                    <thead>
                      <tr className="bg-gradient-to-r from-rose-600 to-amber-500 text-white">
                        <th className="py-1.5 px-2 font-bold rounded-l-lg">#</th>
                        <th className="py-1.5 px-2 font-bold">{t("Customer", "গ্রাহক")}</th>
                        <th className="py-1.5 px-2 font-mono font-bold">{t("Phone", "ফোন")}</th>
                        <th className="py-1.5 px-2 font-bold">{t("Invoices", "রশিদ")}</th>
                        <th className="py-1.5 px-2 font-mono text-right font-bold rounded-r-lg">{t("Total Due", "মোট বাকি")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <PrintRows list={filtered} >{(due: any, idx: number) => (
                        <tr key={due.id} className={idx % 2 === 1 ? 'bg-amber-50' : 'bg-rose-50/60'}>
                          <td className="py-1.5 px-2 border-b border-rose-100 text-slate-400">{idx + 1}</td>
                          <td className="py-1.5 px-2 border-b border-rose-100 font-bold text-red-800">{due.customerName}</td>
                          <td className="py-1.5 px-2 border-b border-rose-100 font-mono text-slate-600">{due.phone}</td>
                          <td className="py-1.5 px-2 border-b border-rose-100 text-sm text-violet-600">
                            {due.invoices.map((inv: any) => (
                              <span key={inv.transactionId || inv.invoiceId} className="mr-2">{inv.invoiceId} ({inv.amount.toFixed(1)})</span>
                            ))}
                          </td>
                          <td className="py-1.5 px-2 font-mono text-right border-b border-rose-100 font-bold text-red-600">{due.totalDue.toFixed(1)} {currencySymbol}</td>
                        </tr>
                      )}</PrintRows>
                    </tbody>
                  </table>

                  {/* Totals card */}
                  <div className="bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-amber-200 rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
                    <div className="flex justify-between items-center bg-gradient-to-r from-rose-600 to-red-500 text-white rounded-xl px-3 py-2 mt-0.5 shadow-sm">
                      <span className="uppercase text-sm font-black tracking-wide">⚠️ {t("Grand Total Due", "সর্বমোট বাকি")}</span>
                      <span className="font-mono text-base font-black">{grandDue.toFixed(1)} {currencySymbol}</span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="text-center border-t-2 border-dashed border-rose-300 pt-3">
                    <p className="text-sm tracking-[0.3em] text-amber-400 mb-1.5">✦ ✦ ✦ ✦ ✦</p>
                    <p className="text-sm font-black uppercase tracking-tight bg-gradient-to-r from-rose-600 to-amber-500 bg-clip-text text-transparent">{t("End of Report", "প্রতিবেদনের সমাপ্তি")}</p>
                    <p className="text-sm text-slate-400 mt-1">{pharmacyName} · {pharmacyAddress}</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        );
      })()}
    </div>
  );
}
