"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { recordDay, returnDay } from '../../../lib/accounting';
import { More } from '../shared';
import type { Shop } from '../useShop';

export default function DailyReport({ shop }: { shop: Shop }) {
  const { dailyReportDate, setDailyReportDate, invoices, dueCollectionLog, purchaseList, expenseList, t, checkShouldRenderTabOption, isDarkMode, currencySymbol } = shop;
  const selectedDate = dailyReportDate;
  const setSelectedDate = setDailyReportDate;

  const dayInvoices = invoices.filter(inv => recordDay(inv) === selectedDate);
  const daySell = dayInvoices.reduce((s: number, i: any) => s + (i.finalBill || 0), 0);
  const dayProfit = dayInvoices.reduce((s: number, i: any) => s + (i.profit || 0), 0);
  const dayDue = dayInvoices.reduce((s: number, i: any) => s + (i.due || 0), 0);
  const dayDueCollection = dueCollectionLog.filter((l: any) => recordDay(l) === selectedDate).reduce((s: number, l: any) => s + (l.amount || 0), 0);
  const dayPurchase = purchaseList.filter((p: any) => recordDay(p) === selectedDate).reduce((s: number, p: any) => s + (p.totalCost || 0), 0);
  const dayReturns = invoices.filter((i: any) => i.isReturned && i.returnDetails && returnDay(i) === selectedDate);
  const dayRefund = dayReturns.reduce((s: number, i: any) => s + (i.returnDetails?.refundedAmount || 0), 0);
  const dayInvoiceCount = dayInvoices.filter((i: any) => !i.isReturned).length;
  const dayExpense = expenseList.filter((e: any) => recordDay(e) === selectedDate).reduce((s: number, e: any) => s + (e.amount || 0), 0);
  const dayNetProfit = dayProfit - dayExpense;

  const stats = [
    { key: "daily_report_sell", label: t("Total Sell", "মোট বিক্রয়"), value: daySell, icon: "💰", color: "indigo" },
    { key: "daily_report_profit", label: t("Total Profit", "মোট লাভ"), value: dayProfit, icon: "📈", color: "emerald" },
    { key: "daily_report_due", label: t("New Due", "নতুন বাকি"), value: dayDue, icon: "⚠️", color: "red" },
    { key: "daily_report_due_collection", label: t("Due Collection", "বাকি আদায়"), value: dayDueCollection, icon: "✅", color: "blue" },
    { key: "daily_report_purchase", label: t("Purchase / Stock In", "ক্রয় / স্টক ইন"), value: dayPurchase, icon: "📦", color: "amber" },
    { key: "daily_report_returns", label: t("Returns / Refund", "ফেরত / রিফান্ড"), value: dayRefund, icon: "🔄", color: "rose" },
    { key: "expense_tracker", label: t("Today's Expense", "আজকের খরচ"), value: dayExpense, icon: "💸", color: "rose" },
    { key: "expense_view_profit", label: t("Net Profit", "নিট লাভ"), value: dayNetProfit, icon: "🧮", color: "teal" },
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
          <h3 className="text-sm font-black uppercase tracking-wider text-sky-500">📅 {t("Daily Report", "দৈনিক রিপোর্ট")}</h3>
          <p className={`text-sm mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Select a date to see all transactions", "যেকোনো তারিখের হিসাব দেখুন")}</p>
        </div>
        <input
          type="date"
          value={selectedDate}
          onChange={e => setSelectedDate(e.target.value)}
          className={`px-3 py-2 rounded-xl border text-sm font-bold outline-none ${isDarkMode ? 'bg-slate-900 border-slate-600 text-white' : 'bg-white border-slate-200 text-slate-700'}`}
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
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
        <span>🧾 {t("Total Invoices", "মোট রশিদ")}</span>
        <span className="font-mono font-black text-indigo-500">{dayInvoiceCount}</span>
      </div>

      {/* Invoice list */}
      {dayInvoices.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className={`font-black text-xs border-b ${isDarkMode ? 'bg-slate-900/40 border-slate-700 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-500'}`}>
                <th className="p-2">{t("Invoice", "রশিদ")}</th>
                <th className="p-2">{t("Customer", "গ্রাহক")}</th>
                <th className="p-2 text-right">{t("Sell", "বিক্রয়")}</th>
                <th className="p-2 text-right">{t("Profit", "লাভ")}</th>
                <th className="p-2 text-right">{t("Due", "বাকি")}</th>
                <th className="p-2">{t("Status", "অবস্থা")}</th>
              </tr>
            </thead>
            <tbody>
              <More list={dayInvoices} row>{(inv: any, idx: number) => (
                <tr key={inv.invoiceId} className={`border-b ${isDarkMode ? 'border-slate-700/50 hover:bg-slate-700/20' : 'border-slate-100 hover:bg-slate-50'}`}>
                  <td className="p-2 font-bold text-indigo-500">{inv.invoiceId}</td>
                  <td className="p-2">{inv.customer}</td>
                  <td className="p-2 text-right font-mono font-bold">{(inv.finalBill || 0).toFixed(1)}</td>
                  <td className="p-2 text-right font-mono text-emerald-500">{(inv.profit || 0).toFixed(1)}</td>
                  <td className="p-2 text-right font-mono text-red-500">{(inv.due || 0).toFixed(1)}</td>
                  <td className="p-2">
                    {inv.isReturned
                      ? <span className="text-xs bg-rose-500/10 text-rose-500 font-black px-1.5 py-0.5 rounded">🔄 {t("Returned", "ফেরত")}</span>
                      : <span className="text-xs bg-emerald-500/10 text-emerald-500 font-black px-1.5 py-0.5 rounded">✅ {t("Sold", "বিক্রি")}</span>
                    }
                  </td>
                </tr>
              )}</More>
            </tbody>
            <tfoot>
              <tr className={`font-black text-sm border-t-2 ${isDarkMode ? 'border-slate-600 bg-slate-900/40' : 'border-slate-300 bg-slate-100'}`}>
                <td colSpan={2} className="p-2 text-right uppercase text-xs">{t("Total", "মোট")}</td>
                <td className="p-2 text-right font-mono text-indigo-500">{daySell.toFixed(1)}</td>
                <td className="p-2 text-right font-mono text-emerald-500">{dayProfit.toFixed(1)}</td>
                <td className="p-2 text-right font-mono text-red-500">{dayDue.toFixed(1)}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <div className={`text-center py-12 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
          <p className="text-3xl mb-2">📭</p>
          <p className="font-bold">{t("No transactions on this date", "এই তারিখে কোনো লেনদেন নেই")}</p>
        </div>
      )}
    </div>
  );
}
