"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { More, PrintRows } from '../shared';
import type { Shop } from '../useShop';

export default function Report({ shop }: { shop: Shop }) {
  const { isDarkMode, t, posPrintReport, medicines, totalStockValue, currencySymbol, totalStockRetailValue, activeThreshold, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress } = shop;
  return (
    <div className={`ccard cc-slate p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-500' : 'bg-slate-100 border-slate-400'}`}>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2 print:hidden">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500">📋 {t("Stock Report", "স্টক রিপোর্ট")}</h3>
          <p className={`text-sm mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("All medicines currently in stock with prices", "দোকানে বর্তমানে সব মালের তালিকা ও দাম")}</p>
        </div>
        <button onClick={() => window.print()} className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm px-4 py-2 rounded-xl transition uppercase tracking-wider shadow-sm">🖨️ {t("Print Report", "রিপোর্ট প্রিন্ট করুন")}</button>
        <button onClick={() => posPrintReport(
          '📋 ' + t("Stock Report", "স্টক রিপোর্ট"),
          [t("Medicine", "ওষুধ"), t("Stock", "স্টক"), t("Sell Price", "বিক্রয় মূল্য")],
          medicines.map((med: any) => [med.name, med.stock, med.price.toFixed(1)]),
          [
            { label: t("Total Items:", "মোট আইটেম:"), value: String(medicines.length) },
            { label: t("Total Stock (pcs):", "মোট স্টক (পিস):"), value: String(medicines.reduce((s: number, m: any) => s + m.stock, 0)) },
            { label: t("Buy Value:", "ক্রয় মূল্য মোট:"), value: totalStockValue.toFixed(1) + ' ' + currencySymbol },
            { label: t("Sell Value", "বিক্রয় মূল্য মোট"), value: totalStockRetailValue.toFixed(1) + ' ' + currencySymbol, emphasize: true },
          ]
        )} className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm px-4 py-2 rounded-xl transition uppercase tracking-wider shadow-sm">🧾 {t("POS Print", "POS প্রিন্ট")}</button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 print:hidden">
        <div className={`ccard cc-blue p-3 rounded-xl border text-center ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
          <p className={`text-sm font-bold uppercase ${isDarkMode ? 'text-slate-400' : 'text-indigo-600'}`}>{t("Total Items", "মোট আইটেম")}</p>
          <p className="text-xl font-black text-indigo-500">{medicines.length}</p>
        </div>
        <div className={`ccard cc-red p-3 rounded-xl border text-center ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
          <p className={`text-sm font-bold uppercase ${isDarkMode ? 'text-slate-400' : 'text-blue-600'}`}>{t("Total Stock (pcs)", "মোট স্টক (পিস)")}</p>
          <p className="text-xl font-black text-blue-500">{medicines.reduce((s, m) => s + m.stock, 0)}</p>
        </div>
        <div className={`ccard cc-orange p-3 rounded-xl border text-center ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
          <p className={`text-sm font-bold uppercase ${isDarkMode ? 'text-slate-400' : 'text-amber-600'}`}>{t("Buy Value", "ক্রয় মূল্য মোট")}</p>
          <p className="text-xl font-black text-amber-500 font-mono">{totalStockValue.toFixed(0)} {currencySymbol}</p>
        </div>
        <div className={`ccard cc-violet p-3 rounded-xl border text-center ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
          <p className={`text-sm font-bold uppercase ${isDarkMode ? 'text-slate-400' : 'text-emerald-600'}`}>{t("Sell Value", "বিক্রয় মূল্য মোট")}</p>
          <p className="text-xl font-black text-emerald-500 font-mono">{totalStockRetailValue.toFixed(0)} {currencySymbol}</p>
        </div>
      </div>

      {/* Full Medicine Table */}
      <div className="overflow-x-auto w-full print:hidden">
        <table className="w-full text-left text-sm border-collapse" style={{ minWidth: '600px' }}>
          <thead>
            <tr className={`font-black text-slate-400 border-b ${isDarkMode ? 'bg-slate-900/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
              <th className="p-2.5">#</th>
              <th className="p-2.5">{t("Medicine Name", "ওষুধের নাম")}</th>
              <th className="p-2.5">{t("Category", "ধরন")}</th>
              <th className="p-2.5">{t("Generic", "জেনেরিক")}</th>
              <th className="p-2.5 text-center">{t("Stock", "স্টক")}</th>
              <th className="p-2.5 text-right">{t("Buy Price", "ক্রয় মূল্য")}</th>
              <th className="p-2.5 text-right">{t("Sell Price", "বিক্রয় মূল্য")}</th>
              <th className="p-2.5 text-right">{t("Buy Total", "ক্রয় মোট")}</th>
              <th className="p-2.5 text-right">{t("Sell Total", "বিক্রয় মোট")}</th>
              <th className="p-2.5">{t("Expiry", "মেয়াদ")}</th>
              <th className="p-2.5 text-center">{t("Status", "অবস্থা")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/10">
            <More list={medicines} row>{(med, idx) => {
              const isLow = med.stock <= (med.lowStockAlert || activeThreshold);
              const isExpired = new Date(med.expire) < new Date();
              return (
                <tr key={med.id} className={`transition-colors ${isExpired ? (isDarkMode ? 'bg-red-900/10' : 'bg-red-50') : isLow ? (isDarkMode ? 'bg-amber-900/10' : 'bg-amber-50') : 'hover:bg-slate-500/5'}`}>
                  <td className="p-2.5 text-slate-400">{idx + 1}</td>
                  <td className="p-2.5 font-black">{med.name}</td>
                  <td className="p-2.5 text-slate-400">{med.category}</td>
                  <td className="p-2.5 text-slate-400 text-sm italic">{med.generic || '-'}</td>
                  <td className="p-2.5 text-center font-mono font-black">
                    <span className={isLow ? 'text-red-500' : 'text-emerald-500'}>{med.stock}</span>
                  </td>
                  <td className="p-2.5 text-right font-mono">{med.buyPrice.toFixed(1)}</td>
                  <td className="p-2.5 text-right font-mono font-black text-indigo-500">{med.price.toFixed(1)}</td>
                  <td className="p-2.5 text-right font-mono text-amber-500">{(med.buyPrice * med.stock).toFixed(1)}</td>
                  <td className="p-2.5 text-right font-mono text-emerald-500">{(med.price * med.stock).toFixed(1)}</td>
                  <td className="p-2.5 font-mono text-sm text-slate-400">{med.expire}</td>
                  <td className="p-2.5 text-center">
                    {isExpired
                      ? <span className="text-xs bg-red-500/10 text-red-500 font-black px-1.5 py-0.5 rounded uppercase">{t("Expired", "মেয়াদ শেষ")}</span>
                      : isLow
                        ? <span className="text-xs bg-amber-500/10 text-amber-500 font-black px-1.5 py-0.5 rounded uppercase">⚠️ {t("Low", "কম")}</span>
                        : <span className="text-xs bg-emerald-500/10 text-emerald-500 font-black px-1.5 py-0.5 rounded uppercase">✓ {t("OK", "ঠিক আছে")}</span>
                    }
                  </td>
                </tr>
              );
            }}</More>
            {medicines.length === 0 && (
              <tr><td colSpan={11} className="text-center p-8 text-slate-400 italic">{t("No medicines in stock.", "কোনো মাল নেই।")}</td></tr>
            )}
          </tbody>
          <tfoot>
            <tr className={`font-black border-t-2 ${isDarkMode ? 'border-slate-600 bg-slate-900/40' : 'border-slate-300 bg-slate-100'}`}>
              <td colSpan={4} className="p-2.5 text-right text-sm font-black uppercase">{t("TOTAL", "মোট")}</td>
              <td className="p-2.5 text-center font-mono font-black text-blue-500">{medicines.reduce((s, m) => s + m.stock, 0)}</td>
              <td colSpan={2}></td>
              <td className="p-2.5 text-right font-mono font-black text-amber-500">{totalStockValue.toFixed(1)} {currencySymbol}</td>
              <td className="p-2.5 text-right font-mono font-black text-emerald-500">{totalStockRetailValue.toFixed(1)} {currencySymbol}</td>
              <td colSpan={2}></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Colorful print-only report */}
      <div className="hidden print:block w-full p-0 cph-print-report">
        <div className="w-full bg-white rounded-2xl border-2 border-orange-300 overflow-hidden font-mono shadow-sm">

          {/* Branded gradient header */}
          <div className="bg-gradient-to-br from-amber-600 via-orange-600 to-rose-600 text-white text-center px-5 pt-6 pb-5 relative overflow-hidden">
            <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-indigo-300/25"></div>
            <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-amber-300/25"></div>
            <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-white/20 border border-white/50 flex items-center justify-center font-black text-lg relative overflow-hidden">{pharmacyLogo && pharmacyLogo.startsWith('data:image') ? <img src={pharmacyLogo} alt="logo" className="w-full h-full object-cover" /> : pharmacyLogo}</div>
            <h3 className="font-black text-base uppercase tracking-wide relative">{pharmacyName}</h3>
            <p className="text-sm opacity-90 leading-snug mt-0.5 relative">{pharmacySlogan}</p>
            <p className="text-sm font-semibold mt-1.5 opacity-95 relative">📍 {pharmacyAddress}</p>
          </div>

          <div className="px-5 pb-5" style={{ background: 'linear-gradient(180deg,#fff7ed,#ffffff 30%)' }}>
            {/* Ticket-style title pill */}
            <div className="flex justify-center mt-3 mb-4">
              <span className="bg-slate-900 text-amber-300 text-sm font-black px-4 py-2 rounded-full uppercase tracking-wide shadow-sm border-2 border-amber-400 whitespace-nowrap">📋 {t("Stock Report", "স্টক রিপোর্ট")}</span>
            </div>

            {/* Report meta info card */}
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-200 rounded-xl p-3 mb-4 flex flex-col gap-1 text-sm">
              <div className="flex justify-between"><span className="text-orange-500 font-semibold">{t("Generated On:", "তৈরি হয়েছে:")}</span><span className="font-bold text-rose-700">{new Date().toLocaleDateString()}</span></div>
              <div className="flex justify-between"><span className="text-orange-500 font-semibold">{t("Total Items:", "মোট আইটেম:")}</span><span className="font-bold text-amber-600">{medicines.length}</span></div>
            </div>

            {/* Summary cards row */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="bg-gradient-to-br from-sky-50 to-blue-50 border-2 border-blue-200 rounded-xl p-2.5 text-center">
                <p className="text-sm font-bold uppercase text-blue-500">{t("Total Stock (pcs)", "মোট স্টক (পিস)")}</p>
                <p className="text-base font-black text-blue-700">{medicines.reduce((s, m) => s + m.stock, 0)}</p>
              </div>
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-2.5 text-center">
                <p className="text-sm font-bold uppercase text-amber-500">{t("Buy Value", "ক্রয় মূল্য মোট")}</p>
                <p className="text-base font-black text-amber-700">{totalStockValue.toFixed(0)} {currencySymbol}</p>
              </div>
            </div>

            {/* Full medicine table */}
            <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
              <thead>
                <tr className="bg-gradient-to-r from-amber-600 to-rose-600 text-white">
                  <th className="py-1.5 px-2 font-bold rounded-l-lg">#</th>
                  <th className="py-1.5 px-2 font-bold">{t("Medicine", "ওষুধ")}</th>
                  <th className="py-1.5 px-2 font-bold">{t("Generic", "জেনেরিক")}</th>
                  <th className="py-1.5 px-2 font-mono text-center font-bold">{t("Stock", "স্টক")}</th>
                  <th className="py-1.5 px-2 font-mono text-right font-bold">{t("Buy", "ক্রয়")}</th>
                  <th className="py-1.5 px-2 font-mono text-right font-bold">{t("Sell", "বিক্রয়")}</th>
                  <th className="py-1.5 px-2 font-mono text-right font-bold rounded-r-lg">{t("Sell Total", "বিক্রয় মোট")}</th>
                </tr>
              </thead>
              <tbody>
                <PrintRows list={medicines} >{(med, idx) => {
                  const isLow = med.stock <= (med.lowStockAlert || activeThreshold);
                  const isExpired = new Date(med.expire) < new Date();
                  return (
                    <tr key={med.id} className={idx % 2 === 1 ? 'bg-amber-50' : 'bg-orange-50/50'}>
                      <td className="py-1.5 px-2 border-b border-orange-100 text-slate-400">{idx + 1}</td>
                      <td className="py-1.5 px-2 border-b border-orange-100 font-bold text-rose-800">
                        {med.name}
                        {isExpired && <span className="ml-1 text-sm bg-red-500/10 text-red-500 font-black px-1 py-0.5 rounded uppercase">{t("Expired", "মেয়াদ শেষ")}</span>}
                        {!isExpired && isLow && <span className="ml-1 text-sm bg-amber-500/10 text-amber-600 font-black px-1 py-0.5 rounded uppercase">⚠️ {t("Low", "কম")}</span>}
                      </td>
                      <td className="py-1.5 px-2 border-b border-orange-100 text-slate-500 italic">{med.generic || '-'}</td>
                      <td className="py-1.5 px-2 font-mono text-center border-b border-orange-100 font-bold">
                        <span className={isLow ? 'text-red-500' : 'text-emerald-600'}>{med.stock}</span>
                      </td>
                      <td className="py-1.5 px-2 font-mono text-right border-b border-orange-100 text-slate-600">{med.buyPrice.toFixed(1)}</td>
                      <td className="py-1.5 px-2 font-mono text-right border-b border-orange-100 font-bold text-indigo-600">{med.price.toFixed(1)}</td>
                      <td className="py-1.5 px-2 font-mono text-right border-b border-orange-100 font-bold text-emerald-600">{(med.price * med.stock).toFixed(1)}</td>
                    </tr>
                  );
                }}</PrintRows>
                {medicines.length === 0 && (
                  <tr><td colSpan={7} className="text-center p-8 text-slate-400 italic">{t("No medicines in stock.", "কোনো মাল নেই।")}</td></tr>
                )}
              </tbody>
            </table>

            {/* Totals card */}
            <div className="bg-gradient-to-br from-sky-50 to-indigo-50 border-2 border-indigo-200 rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
              <div className="flex justify-between"><span className="text-sky-500">{t("Total Stock:", "মোট স্টক:")}</span><span className="font-mono text-rose-700">{medicines.reduce((s, m) => s + m.stock, 0)} {t("pcs", "টি")}</span></div>
              <div className="flex justify-between"><span className="text-sky-500">{t("Buy Value:", "ক্রয় মূল্য:")}</span><span className="font-mono text-amber-700">{totalStockValue.toFixed(1)} {currencySymbol}</span></div>
              <div className="flex justify-between items-center bg-gradient-to-r from-emerald-600 to-indigo-500 text-white rounded-xl px-3 py-2 mt-0.5 shadow-sm">
                <span className="uppercase text-sm font-black tracking-wide">{t("Sell Value", "বিক্রয় মূল্য")}</span>
                <span className="font-mono text-base font-black">{totalStockRetailValue.toFixed(1)} {currencySymbol}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center border-t-2 border-dashed border-orange-300 pt-3">
              <p className="text-sm tracking-[0.3em] text-amber-400 mb-1.5">✦ ✦ ✦ ✦ ✦</p>
              <p className="text-sm font-black uppercase tracking-tight bg-gradient-to-r from-amber-600 to-rose-600 bg-clip-text text-transparent">{t("End of Report", "প্রতিবেদনের সমাপ্তি")}</p>
              <p className="text-sm text-slate-400 mt-1">{pharmacyName} · {pharmacyAddress}</p>
              <p className="text-sm text-slate-400 mt-1">{t("Printed on:", "প্রিন্ট তারিখ:")} {new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
