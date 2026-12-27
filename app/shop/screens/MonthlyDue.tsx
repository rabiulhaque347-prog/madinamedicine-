"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { recordDay } from '../../../lib/accounting';
import { More } from '../shared';
import type { Shop } from '../useShop';

export default function MonthlyDue({ shop }: { shop: Shop }) {
  const { monthlyDueMonth, setMonthlyDueMonth, language, invoices, t, dueList, monthlyDueSearch, isDarkMode, currencySymbol, posPrintReport, setMonthlyDueSearch, setDuePaymentModal, setDuePayAmount, openEdit } = shop;
  const monthKeyOf = (inv: any) => {
    return recordDay(inv).slice(0, 7);
  };
  const shiftMonth = (delta: number) => {
    const [y, m] = monthlyDueMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setMonthlyDueMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };
  const [selYear, selMonth] = monthlyDueMonth.split('-').map(Number);
  const monthLabel = new Date(selYear, (selMonth || 1) - 1, 1).toLocaleDateString(language === "bn" ? 'bn-BD' : 'en-US', { month: 'long', year: 'numeric' });

  // Group every invoice of the selected month that created a due, per customer
  const groups = new Map<string, any>();
  invoices.forEach((inv: any) => {
    if (!inv || inv.isReturned || (inv.due || 0) <= 0) return;
    if (monthKeyOf(inv) !== monthlyDueMonth) return;
    const name = inv.customer || t("Regular Customer", "সাধারণ গ্রাহক");
    const phone = inv.phone || "N/A";
    const key = name.toLowerCase() + '|' + phone;
    const g = groups.get(key) || { key, customerName: name, phone, monthDue: 0, invoices: [] as any[] };
    g.monthDue += inv.due || 0;
    g.invoices.push({ invoiceId: inv.invoiceId, amount: inv.due || 0, date: (inv.dateString || '').split('|')[0].trim() });
    groups.set(key, g);
  });
  const rows = Array.from(groups.values()).map((g: any) => {
    const live = dueList.find((d: any) => (d.customerName || '').toLowerCase() === g.customerName.toLowerCase() && d.phone === g.phone);
    return { ...g, liveDue: live || null, remaining: live ? live.totalDue : 0 };
  }).sort((a: any, b: any) => b.monthDue - a.monthDue);

  const q = monthlyDueSearch.trim().toLowerCase();
  const filtered = q
    ? rows.filter((r: any) => r.customerName.toLowerCase().includes(q) || (r.phone && r.phone.includes(monthlyDueSearch.trim())))
    : rows;
  const grandMonthDue = filtered.reduce((s: number, r: any) => s + r.monthDue, 0);
  const grandRemaining = filtered.reduce((s: number, r: any) => s + r.remaining, 0);

  return (
    <div className={`ccard cc-rose p-4 rounded-xl border shadow-sm print:p-0 print:border-none print:shadow-none print:bg-transparent print:rounded-none ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500">🗓️ {t("Monthly Due List", "মাসিক বাকি তালিকা")} — {monthLabel}</h3>
        <div className="flex items-center gap-3 flex-wrap print:hidden">
          <div className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {t("This Month's Due:", "এই মাসের বাকি:")} <span className="text-red-500 font-mono font-black">{grandMonthDue.toFixed(1)} {currencySymbol}</span>
          </div>
          <button onClick={() => window.print()} className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm px-3 py-1.5 rounded-xl transition uppercase tracking-wider">🖨️ {t("Print", "প্রিন্ট")}</button>
          <button onClick={() => {
            posPrintReport(
              '🗓️ ' + t("Monthly Due List", "মাসিক বাকি তালিকা") + ' — ' + monthLabel,
              [t("Customer", "গ্রাহক"), t("Phone", "ফোন"), t("Month Due", "মাসের বাকি")],
              filtered.map((r: any) => [r.customerName, r.phone || '', r.monthDue.toFixed(1)]),
              [{ label: t("Grand Total Due", "সর্বমোট বাকি"), value: grandMonthDue.toFixed(1) + ' ' + currencySymbol, emphasize: true }]
            );
          }} className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm px-3 py-1.5 rounded-xl transition uppercase tracking-wider">🧾 {t("POS Print", "POS প্রিন্ট")}</button>
        </div>
      </div>

      {/* Month picker + search */}
      <div className="mb-3 flex items-center gap-2 flex-wrap print:hidden">
        <button onClick={() => shiftMonth(-1)} className={`px-3 py-2 rounded-xl border text-sm font-black transition ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-700'}`}>◀</button>
        <input
          type="month"
          value={monthlyDueMonth}
          onChange={e => { if (e.target.value) setMonthlyDueMonth(e.target.value); }}
          className={`px-3 py-2 rounded-xl border text-sm outline-none transition ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'}`}
        />
        <button onClick={() => shiftMonth(1)} className={`px-3 py-2 rounded-xl border text-sm font-black transition ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-700'}`}>▶</button>
        <input
          type="text"
          value={monthlyDueSearch}
          onChange={e => setMonthlyDueSearch(e.target.value)}
          placeholder={t("Search by name or phone...", "নাম বা নম্বর দিয়ে খুঁজুন...")}
          className={`flex-1 min-w-[180px] px-3 py-2 rounded-xl border text-sm outline-none transition ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'}`}
        />
      </div>

      {rows.length === 0 ? (
        <div className="text-center py-12 text-slate-400 italic text-sm">{t("No dues taken in this month.", "এই মাসে কেউ বাকি নেয়নি।")}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-slate-400 italic text-sm">{t("No results found.", "কোনো ফলাফল পাওয়া যায়নি।")}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse" style={{ minWidth: '560px' }}>
            <thead>
              <tr className={`font-black text-slate-400 border-b ${isDarkMode ? 'bg-slate-900/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                <th className="p-2.5">#</th>
                <th className="p-2.5">{t("Customer Name", "গ্রাহকের নাম")}</th>
                <th className="p-2.5">{t("Phone", "ফোন")}</th>
                <th className="p-2.5">{t("Invoices", "রশিদ")}</th>
                <th className="p-2.5 text-right">{t("Month Due", "মাসের বাকি")}</th>
                <th className="p-2.5 text-right">{t("Still Unpaid", "এখনো বাকি")}</th>
                <th className="p-2.5 text-center print:hidden">{t("Action", "কার্যক্রম")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/10">
              <More list={filtered} row>{(r: any, idx: number) => (
                <tr key={r.key} className="hover:bg-slate-500/5 transition-colors">
                  <td className="p-2.5 text-slate-400">{idx + 1}</td>
                  <td className="p-2.5 font-black">{r.customerName}</td>
                  <td className="p-2.5 font-mono text-slate-400">{r.phone}</td>
                  <td className="p-2.5 text-slate-400 text-sm">
                    {r.invoices.map((inv: any) => (
                      <span key={inv.invoiceId} className="mr-2">{inv.invoiceId} ({inv.amount.toFixed(1)}{inv.date ? ` · ${inv.date}` : ''})</span>
                    ))}
                  </td>
                  <td className="p-2.5 text-right font-mono font-black text-red-500 text-sm">{r.monthDue.toFixed(1)} {currencySymbol}</td>
                  <td className={`p-2.5 text-right font-mono font-black text-sm ${r.remaining > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                    {r.remaining > 0 ? `${r.remaining.toFixed(1)} ${currencySymbol}` : `✓ ${t("Cleared", "পরিশোধিত")}`}
                  </td>
                  <td className="p-2.5 text-center print:hidden">
                    {r.liveDue ? (
                      <button onClick={() => { setDuePaymentModal(r.liveDue); setDuePayAmount(""); openEdit(() => setDuePaymentModal(null)); }} className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm px-3 py-1 rounded transition">
                        💰 {t("Collect Payment", "পরিশোধ নিন")}
                      </button>
                    ) : <span className="text-slate-400">—</span>}
                  </td>
                </tr>
              )}</More>
            </tbody>
            <tfoot>
              <tr className={`font-black border-t-2 ${isDarkMode ? 'border-slate-600' : 'border-slate-300'}`}>
                <td className="p-2.5" colSpan={4}>{t("Total", "মোট")} ({filtered.length})</td>
                <td className="p-2.5 text-right font-mono text-red-500">{grandMonthDue.toFixed(1)} {currencySymbol}</td>
                <td className="p-2.5 text-right font-mono text-amber-500">{grandRemaining.toFixed(1)} {currencySymbol}</td>
                <td className="print:hidden"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
