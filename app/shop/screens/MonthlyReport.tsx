"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { shopDay, recordDay, returnDay } from '../../../lib/accounting';
import type { Shop } from '../useShop';

export default function MonthlyReport({ shop }: { shop: Shop }) {
  const { invoices, purchaseList, dueCollectionLog, monthlyReportMonth, setMonthlyReportMonth, expenseList, t, checkShouldRenderTabOption, isDarkMode, currencySymbol, setDailyReportDate, navigateTab } = shop;
  // Build list of all unique year-months from invoices + purchases + due collection
  const thisMonth = shopDay().slice(0, 7);

  const monthSet = new Set<string>();
  for (const list of [invoices, purchaseList, dueCollectionLog]) for (const x of list) { const ym = recordDay(x).slice(0, 7); if (ym) monthSet.add(ym); }
  const allMonths = Array.from(monthSet).sort((a, b) => b.localeCompare(a)); // newest first
  const selectedMonth = monthlyReportMonth || allMonths[0] || thisMonth;
  const setSelectedMonth = setMonthlyReportMonth;

  const monthLabel = (ym: string) => {
    const [y, m] = ym.split('-');
    const d = new Date(parseInt(y), parseInt(m) - 1, 1);
    return d.toLocaleDateString([], { year: 'numeric', month: 'long' });
  };


  const mInvoices = invoices.filter((i: any) => recordDay(i).startsWith(selectedMonth));
  const mSell = mInvoices.reduce((s: number, i: any) => s + (i.finalBill || 0), 0);
  const mProfit = mInvoices.reduce((s: number, i: any) => s + (i.profit || 0), 0);
  const mDue = mInvoices.reduce((s: number, i: any) => s + (i.due || 0), 0);
  const mDueCollection = dueCollectionLog.filter((l: any) => recordDay(l).startsWith(selectedMonth)).reduce((s: number, l: any) => s + (l.amount || 0), 0);
  const mPurchase = purchaseList.filter((p: any) => recordDay(p).startsWith(selectedMonth)).reduce((s: number, p: any) => s + (p.totalCost || 0), 0);
  const mReturns = invoices.filter((i: any) => i.isReturned && i.returnDetails && returnDay(i).startsWith(selectedMonth));
  const mRefund = mReturns.reduce((s: number, i: any) => s + (i.returnDetails?.refundedAmount || 0), 0);
  const mInvoiceCount = mInvoices.filter((i: any) => !i.isReturned).length;
  const mExpense = expenseList.filter((e: any) => recordDay(e).startsWith(selectedMonth)).reduce((s: number, e: any) => s + (e.amount || 0), 0);
  const mNetProfit = mProfit - mExpense;

  // Group month invoices by day for daily breakdown table
  const dayMap: Record<string, { sell: number; profit: number; due: number; dueCol: number; purchase: number; count: number }> = {};
  mInvoices.forEach((i: any) => {
    const day = recordDay(i);
    if (!dayMap[day]) dayMap[day] = { sell: 0, profit: 0, due: 0, dueCol: 0, purchase: 0, count: 0 };
    dayMap[day].sell += i.finalBill || 0;
    dayMap[day].profit += i.profit || 0;
    dayMap[day].due += i.due || 0;
    if (!i.isReturned) dayMap[day].count++;
  });
  dueCollectionLog.filter((l: any) => recordDay(l).startsWith(selectedMonth)).forEach((l: any) => {
    const day = recordDay(l);
    if (!dayMap[day]) dayMap[day] = { sell: 0, profit: 0, due: 0, dueCol: 0, purchase: 0, count: 0 };
    dayMap[day].dueCol += l.amount || 0;
  });
  purchaseList.filter((p: any) => recordDay(p).startsWith(selectedMonth)).forEach((p: any) => {
    const day = recordDay(p);
    if (!dayMap[day]) dayMap[day] = { sell: 0, profit: 0, due: 0, dueCol: 0, purchase: 0, count: 0 };
    dayMap[day].purchase += p.totalCost || 0;
  });
  const sortedDays = Object.keys(dayMap).sort((a, b) => b.localeCompare(a));

  const stats = [
    { key: "monthly_report_sell", label: t("Total Sell", "মোট বিক্রয়"), value: mSell, icon: "💰", color: "indigo" },
    { key: "monthly_report_profit", label: t("Total Profit", "মোট লাভ"), value: mProfit, icon: "📈", color: "emerald" },
    { key: "monthly_report_due", label: t("New Due", "নতুন বাকি"), value: mDue, icon: "⚠️", color: "red" },
    { key: "monthly_report_due_collection", label: t("Due Collection", "বাকি আদায়"), value: mDueCollection, icon: "✅", color: "blue" },
    { key: "monthly_report_purchase", label: t("Purchase / Stock In", "ক্রয় / স্টক ইন"), value: mPurchase, icon: "📦", color: "amber" },
    { key: "monthly_report_returns", label: t("Returns / Refund", "ফেরত / রিফান্ড"), value: mRefund, icon: "🔄", color: "rose" },
    { key: "expense_tracker", label: t("Monthly Expense", "মাসিক খরচ"), value: mExpense, icon: "💸", color: "rose" },
    { key: "expense_view_profit", label: t("Net Profit", "নিট লাভ"), value: mNetProfit, icon: "🧮", color: "teal" },
  ].filter(s => checkShouldRenderTabOption(s.key));

  const colorMap: Record<string, string> = {
    teal: isDarkMode ? 'bg-teal-950/60 border-teal-600 text-teal-300' : 'bg-white border-slate-200 text-teal-700',
    emerald: isDarkMode ? 'bg-emerald-950/60 border-emerald-600 text-emerald-300' : 'bg-white border-slate-200 text-emerald-700',
    red: isDarkMode ? 'bg-red-950/60 border-red-600 text-red-300' : 'bg-white border-slate-200 text-red-700',
    blue: isDarkMode ? 'bg-blue-950/60 border-blue-600 text-blue-300' : 'bg-white border-slate-200 text-blue-700',
    amber: isDarkMode ? 'bg-amber-950/60 border-amber-600 text-amber-300' : 'bg-white border-slate-200 text-amber-700',
    rose: isDarkMode ? 'bg-rose-950/60 border-rose-600 text-rose-300' : 'bg-white border-slate-200 text-rose-700',
  };

  return (
    <div className={`ccard p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-600' : 'bg-white border-slate-200'}`}>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-violet-500">📆 {t("Monthly Report", "মাসিক রিপোর্ট")}</h3>
          <p className={`text-sm mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Month by month breakdown", "মাস অনুযায়ী সম্পূর্ণ হিসাব")}</p>
        </div>
        <select
          value={selectedMonth}
          onChange={e => setSelectedMonth(e.target.value)}
          className={`px-3 py-2 rounded-xl border text-sm font-bold outline-none ${isDarkMode ? 'bg-slate-900 border-slate-600 text-white' : 'bg-white border-slate-200 text-slate-700'}`}
        >
          {allMonths.length === 0 && <option value={thisMonth}>{monthLabel(thisMonth)}</option>}
          {allMonths.map(ym => <option key={ym} value={ym}>{monthLabel(ym)}</option>)}
        </select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
        {stats.map(s => (
          <div key={s.label} className={`rounded-xl border p-3 text-center ${colorMap[s.color]}`}>
            <p className="text-lg mb-0.5">{s.icon}</p>
            <p className="text-xs font-bold uppercase opacity-70">{s.label}</p>
            <p className="text-lg font-black font-mono mt-0.5">{s.value.toFixed(1)} {currencySymbol}</p>
          </div>
        ))}
      </div>

      {/* Invoice count */}
      <div className={`rounded-xl border px-4 py-2 mb-4 flex items-center justify-between text-sm font-bold ${isDarkMode ? 'bg-slate-900/50 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
        <span>🧾 {t("Total Invoices This Month", "এই মাসে মোট রশিদ")}</span>
        <span className="font-mono font-black text-indigo-500">{mInvoiceCount}</span>
      </div>

      {/* Daily breakdown */}
      <h4 className={`text-xs font-black uppercase tracking-wider mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>📋 {t("Day by Day Breakdown", "দিন অনুযায়ী বিবরণ")}</h4>
      {sortedDays.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className={`font-black text-xs border-b ${isDarkMode ? 'bg-slate-900/40 border-slate-700 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-500'}`}>
                <th className="p-2">{t("Date", "তারিখ")}</th>
                <th className="p-2 text-center">{t("Invoices", "রশিদ")}</th>
                <th className="p-2 text-right">{t("Sell", "বিক্রয়")}</th>
                <th className="p-2 text-right">{t("Profit", "লাভ")}</th>
                <th className="p-2 text-right">{t("Due", "বাকি")}</th>
                <th className="p-2 text-right">{t("Due Collect", "বাকি আদায়")}</th>
                <th className="p-2 text-right">{t("Purchase", "ক্রয়")}</th>
              </tr>
            </thead>
            <tbody>
              {sortedDays.map((day, idx) => {
                const r = dayMap[day];
                const d = new Date(day);
                const label = d.toLocaleDateString([], { weekday: 'short', day: '2-digit', month: 'short' });
                return (
                  <tr key={day} className={`border-b cursor-pointer ${isDarkMode ? 'border-slate-700/50 hover:bg-slate-700/30' : 'border-slate-100 hover:bg-violet-50/50'}`}
                    onClick={() => { setDailyReportDate(day); navigateTab('daily_report'); }}>
                    <td className="p-2 font-bold text-violet-500">{label}</td>
                    <td className="p-2 text-center font-mono">{r.count}</td>
                    <td className="p-2 text-right font-mono font-bold text-indigo-500">{r.sell.toFixed(1)}</td>
                    <td className="p-2 text-right font-mono text-emerald-500">{r.profit.toFixed(1)}</td>
                    <td className="p-2 text-right font-mono text-red-500">{r.due.toFixed(1)}</td>
                    <td className="p-2 text-right font-mono text-blue-500">{r.dueCol.toFixed(1)}</td>
                    <td className="p-2 text-right font-mono text-amber-500">{r.purchase.toFixed(1)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className={`font-black text-sm border-t-2 ${isDarkMode ? 'border-slate-600 bg-slate-900/40' : 'border-slate-300 bg-slate-100'}`}>
                <td className="p-2 text-xs uppercase">{t("Total", "মোট")}</td>
                <td className="p-2 text-center font-mono">{mInvoiceCount}</td>
                <td className="p-2 text-right font-mono text-indigo-500">{mSell.toFixed(1)}</td>
                <td className="p-2 text-right font-mono text-emerald-500">{mProfit.toFixed(1)}</td>
                <td className="p-2 text-right font-mono text-red-500">{mDue.toFixed(1)}</td>
                <td className="p-2 text-right font-mono text-blue-500">{mDueCollection.toFixed(1)}</td>
                <td className="p-2 text-right font-mono text-amber-500">{mPurchase.toFixed(1)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <div className={`text-center py-12 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
          <p className="text-3xl mb-2">📭</p>
          <p className="font-bold">{t("No transactions this month", "এই মাসে কোনো লেনদেন নেই")}</p>
        </div>
      )}
    </div>
  );
}
