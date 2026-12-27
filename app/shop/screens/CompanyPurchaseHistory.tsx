"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { r2 } from '../../../lib/accounting';
import { More, PrintRows } from '../shared';
import type { Shop } from '../useShop';

export default function CompanyPurchaseHistory({ shop }: { shop: Shop }) {
  const { isDarkMode, t, grandTotalPurchaseCost, currencySymbol, companyPurchaseSearch, companyPurchaseSummary, posPrintReport, setCompanyPurchaseSearch, currentUserRole, setSupplierPay, setSupplierPayAmount, openEdit, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress } = shop;
  return (
    <div className={`ccard cc-violet p-4 rounded-xl border shadow-sm print:p-0 print:border-none print:shadow-none print:bg-transparent print:rounded-none ${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white border-slate-200'}`}>
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2 print:hidden">
        <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500">🏭 {t("Company Purchase History", "কোম্পানি ক্রয় ইতিহাস")}</h3>
        <div className="flex items-center gap-3">
          <div className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {t("Total Purchased:", "মোট ক্রয়:")} <span className="text-violet-500 font-mono font-black">{grandTotalPurchaseCost.toFixed(1)} {currencySymbol}</span>
          </div>
          <button onClick={() => window.print()} className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm px-3 py-1.5 rounded-xl transition uppercase tracking-wider">🖨️ {t("Print", "প্রিন্ট")}</button>
          <button onClick={() => {
            const filtered = companyPurchaseSearch.trim()
              ? companyPurchaseSummary.filter((c: any) => c.company.toLowerCase().includes(companyPurchaseSearch.toLowerCase()))
              : companyPurchaseSummary;
            const grandQty = filtered.reduce((s: number, c: any) => s + c.totalQty, 0);
            const grandCost = filtered.reduce((s: number, c: any) => s + c.totalCost, 0);
            const grandCount = filtered.reduce((s: number, c: any) => s + c.purchaseCount, 0);
            posPrintReport(
              '🏭 ' + t("Company Purchase History", "কোম্পানি ক্রয় ইতিহাস"),
              [t("Company", "কোম্পানি"), t("Qty", "পরিমাণ"), t("Amount", "টাকা")],
              filtered.map((c: any) => [c.company, c.totalQty, c.totalCost.toFixed(1)]),
              [
                { label: t("Total Quantity:", "মোট পরিমাণ:"), value: String(grandQty) },
                { label: t("Total Purchases:", "মোট ক্রয় সংখ্যা:"), value: String(grandCount) },
                { label: t("Grand Total", "সর্বমোট"), value: grandCost.toFixed(1) + ' ' + currencySymbol, emphasize: true },
              ]
            );
          }} className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm px-3 py-1.5 rounded-xl transition uppercase tracking-wider">🧾 {t("POS Print", "POS প্রিন্ট")}</button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-3 print:hidden">
        <input
          type="text"
          value={companyPurchaseSearch}
          onChange={e => setCompanyPurchaseSearch(e.target.value)}
          placeholder={t("Search by company name...", "কোম্পানির নাম দিয়ে খুঁজুন...")}
          className={`w-full px-3 py-2 rounded-xl border text-sm outline-none transition ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'}`}
        />
      </div>

      {companyPurchaseSummary.length === 0 ? (
        <div className="text-center py-12 text-slate-400 italic text-sm">{t("No purchase history yet.", "এখনো কোনো ক্রয়ের ইতিহাস নেই।")}</div>
      ) : (() => {
        const filtered = companyPurchaseSearch.trim()
          ? companyPurchaseSummary.filter((c: any) => c.company.toLowerCase().includes(companyPurchaseSearch.toLowerCase()))
          : companyPurchaseSummary;
        const grandQty = filtered.reduce((s: number, c: any) => s + c.totalQty, 0);
        const grandCost = filtered.reduce((s: number, c: any) => s + c.totalCost, 0);
        const grandCount = filtered.reduce((s: number, c: any) => s + c.purchaseCount, 0);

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
                      <th className="p-2.5">{t("Company Name", "কোম্পানির নাম")}</th>
                      <th className="p-2.5 text-right">{t("Total Quantity Purchased", "মোট ক্রয়কৃত পরিমাণ")}</th>
                      <th className="p-2.5 text-right">{t("Total Amount", "মোট টাকা")}</th>
                      <th className="p-2.5 text-center">{t("Purchases", "ক্রয় সংখ্যা")}</th>
                      {currentUserRole === "ADMIN" && <th className="p-2.5 text-right">{t("We owe", "দেনা")}</th>}
                      {currentUserRole === "ADMIN" && <th className="p-2.5"></th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/10">
                    <More list={filtered} row>{(c: any, idx: number) => (
                      <tr key={c.company} className="hover:bg-slate-500/5 transition-colors">
                        <td className="p-2.5 text-slate-400">{idx + 1}</td>
                        <td className="p-2.5 font-black">{c.company}</td>
                        <td className="p-2.5 text-right font-mono text-slate-400">{c.totalQty} {t("pcs", "টি")}</td>
                        <td className="p-2.5 text-right font-mono font-black text-violet-500 text-sm">{c.totalCost.toFixed(1)} {currencySymbol}</td>
                        <td className="p-2.5 text-center font-mono text-slate-400">{c.purchaseCount}</td>
                        {currentUserRole === "ADMIN" && <td className={`p-2.5 text-right font-mono font-black ${c.totalDue > 0.005 ? 'text-red-500' : 'text-slate-400'}`}>{c.totalDue.toFixed(1)} {currencySymbol}</td>}
                        {currentUserRole === "ADMIN" && <td className="p-2.5 text-center">{c.totalDue > 0.005 && (
                          <button onClick={() => { setSupplierPay({ company: c.company, due: r2(c.totalDue) }); setSupplierPayAmount(String(r2(c.totalDue))); openEdit(() => setSupplierPay(null)); }} className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm px-3 py-1 rounded-lg transition">
                            💸 {t("Pay", "পরিশোধ")}
                          </button>
                        )}</td>}
                      </tr>
                    )}</More>
                  </tbody>
                  <tfoot>
                    <tr className={`font-black text-sm border-t-2 ${isDarkMode ? 'border-slate-600 bg-slate-900/40' : 'border-slate-300 bg-slate-100'}`}>
                      <td colSpan={2} className="px-2.5 py-2 text-right uppercase">{t("Total:", "মোট:")}</td>
                      <td className="px-2.5 py-2 text-right font-mono text-slate-400">{grandQty} {t("pcs", "টি")}</td>
                      <td className="px-2.5 py-2 text-right font-mono text-violet-500">{grandCost.toFixed(1)} {currencySymbol}</td>
                      <td className="px-2.5 py-2 text-center font-mono text-slate-400">{grandCount}</td>
                      {currentUserRole === "ADMIN" && <td className="px-2.5 py-2 text-right font-mono text-red-500">{filtered.reduce((s: number, c: any) => s + c.totalDue, 0).toFixed(1)} {currencySymbol}</td>}
                      {currentUserRole === "ADMIN" && <td></td>}
                    </tr>
                  </tfoot>
                </table>
              )}
            </div>

            {/* Colorful print-only report */}
            <div className="hidden print:block w-full p-0 cph-print-report">
              <div className="w-full bg-white rounded-2xl border-2 border-violet-300 overflow-hidden font-mono shadow-sm">

                {/* Branded gradient header */}
                <div className="bg-gradient-to-br from-fuchsia-600 via-violet-600 to-indigo-600 text-white text-center px-5 pt-6 pb-5 relative overflow-hidden">
                  <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-amber-400/30"></div>
                  <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-indigo-300/25"></div>
                  <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-white/20 border border-white/50 flex items-center justify-center font-black text-lg relative overflow-hidden">{pharmacyLogo && pharmacyLogo.startsWith('data:image') ? <img src={pharmacyLogo} alt="logo" className="w-full h-full object-cover" /> : pharmacyLogo}</div>
                  <h3 className="font-black text-base uppercase tracking-wide relative">{pharmacyName}</h3>
                  <p className="text-sm opacity-90 leading-snug mt-0.5 relative">{pharmacySlogan}</p>
                  <p className="text-sm font-semibold mt-1.5 opacity-95 relative">📍 {pharmacyAddress}</p>
                </div>

                <div className="px-5 pb-5" style={{ background: 'linear-gradient(180deg,#fff7ed,#ffffff 30%)' }}>
                  {/* Ticket-style title pill */}
                  <div className="flex justify-center mt-3 mb-4">
                    <span className="bg-slate-900 text-amber-300 text-sm font-black px-4 py-2 rounded-full uppercase tracking-wide shadow-sm border-2 border-amber-400 whitespace-nowrap">🏭 {t("Company Purchase History", "কোম্পানি ক্রয় ইতিহাস")}</span>
                  </div>

                  {/* Report meta info card */}
                  <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border-2 border-violet-200 rounded-xl p-3 mb-4 flex flex-col gap-1 text-sm">
                    <div className="flex justify-between"><span className="text-violet-500 font-semibold">{t("Generated On:", "তৈরি হয়েছে:")}</span><span className="font-bold text-indigo-700">{new Date().toLocaleDateString()}</span></div>
                    <div className="flex justify-between"><span className="text-violet-500 font-semibold">{t("Companies Listed:", "কোম্পানি সংখ্যা:")}</span><span className="font-bold text-fuchsia-600">{filtered.length}</span></div>
                  </div>

                  {/* Companies table */}
                  <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
                    <thead>
                      <tr className="bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white">
                        <th className="py-1.5 px-2 font-bold rounded-l-lg">#</th>
                        <th className="py-1.5 px-2 font-bold">{t("Company Name", "কোম্পানির নাম")}</th>
                        <th className="py-1.5 px-2 font-mono text-right font-bold">{t("Qty", "পরিমাণ")}</th>
                        <th className="py-1.5 px-2 font-mono text-right font-bold">{t("Amount", "টাকা")}</th>
                        <th className="py-1.5 px-2 font-mono text-center font-bold rounded-r-lg">{t("Purchases", "ক্রয়")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <PrintRows list={filtered} >{(c: any, idx: number) => (
                        <tr key={c.company} className={idx % 2 === 1 ? 'bg-amber-50' : 'bg-indigo-50/60'}>
                          <td className="py-1.5 px-2 border-b border-violet-100 text-slate-400">{idx + 1}</td>
                          <td className="py-1.5 px-2 border-b border-violet-100 font-bold text-indigo-800">{c.company}</td>
                          <td className="py-1.5 px-2 font-mono text-right border-b border-violet-100 text-slate-600">{c.totalQty} {t("pcs", "টি")}</td>
                          <td className="py-1.5 px-2 font-mono text-right border-b border-violet-100 font-bold text-emerald-600">{c.totalCost.toFixed(1)} {currencySymbol}</td>
                          <td className="py-1.5 px-2 font-mono text-center border-b border-violet-100 font-bold text-violet-700">{c.purchaseCount}</td>
                        </tr>
                      )}</PrintRows>
                    </tbody>
                  </table>

                  {/* Totals card */}
                  <div className="bg-gradient-to-br from-sky-50 to-indigo-50 border-2 border-indigo-200 rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
                    <div className="flex justify-between"><span className="text-sky-500">{t("Total Quantity:", "মোট পরিমাণ:")}</span><span className="font-mono text-indigo-700">{grandQty} {t("pcs", "টি")}</span></div>
                    <div className="flex justify-between"><span className="text-sky-500">{t("Total Purchases:", "মোট ক্রয় সংখ্যা:")}</span><span className="font-mono text-indigo-700">{grandCount}</span></div>
                    <div className="flex justify-between items-center bg-gradient-to-r from-emerald-600 to-indigo-500 text-white rounded-xl px-3 py-2 mt-0.5 shadow-sm">
                      <span className="uppercase text-sm font-black tracking-wide">{t("Grand Total", "সর্বমোট")}</span>
                      <span className="font-mono text-base font-black">{grandCost.toFixed(1)} {currencySymbol}</span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="text-center border-t-2 border-dashed border-violet-300 pt-3">
                    <p className="text-sm tracking-[0.3em] text-amber-400 mb-1.5">✦ ✦ ✦ ✦ ✦</p>
                    <p className="text-sm font-black uppercase tracking-tight bg-gradient-to-r from-fuchsia-600 to-indigo-600 bg-clip-text text-transparent">{t("End of Report", "প্রতিবেদনের সমাপ্তি")}</p>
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
