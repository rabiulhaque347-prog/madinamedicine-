"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { CarryTable } from '../Carry';
import { shopDay, recordDay, returnDay } from '../../../lib/accounting';
import type { Shop } from '../useShop';

export default function MonthlyReport({ shop }: { shop: Shop }) {
  const { invoices, purchaseList, dueCollectionLog, monthlyReportMonth, setMonthlyReportMonth, expenseList, t, checkShouldRenderTabOption, currencySymbol, setDailyReportDate, navigateTab } = shop;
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
    { key: "monthly_report_sell", label: t("Total Sell", "মোট বিক্রয়"), value: mSell, icon: <Icon name="collect" />, color: "indigo" },
    { key: "monthly_report_profit", label: t("Total Profit", "মোট লাভ"), value: mProfit, icon: <Icon name="trendUp" />, color: "emerald" },
    { key: "monthly_report_due", label: t("New Due", "নতুন বাকি"), value: mDue, icon: <Icon name="alert" />, color: "red" },
    { key: "monthly_report_due_collection", label: t("Due Collection", "বাকি আদায়"), value: mDueCollection, icon: <Icon name="ok" />, color: "blue" },
    { key: "monthly_report_purchase", label: t("Purchase / Stock In", "ক্রয় / স্টক ইন"), value: mPurchase, icon: <Icon name="stock" />, color: "amber" },
    { key: "monthly_report_returns", label: t("Returns / Refund", "ফেরত / রিফান্ড"), value: mRefund, icon: <Icon name="refund" />, color: "rose" },
    { key: "expense_tracker", label: t("Monthly Expense", "মাসিক খরচ"), value: mExpense, icon: <Icon name="expense" />, color: "rose" },
    { key: "expense_view_profit", label: t("Net Profit", "নিট লাভ"), value: mNetProfit, icon: <Icon name="calc" />, color: "teal" },
  ].filter(s => checkShouldRenderTabOption(s.key));

  const colorMap: Record<string, string> = {
    teal: 'bg-surface border-line text-ink',
    emerald: 'bg-surface border-line text-ink',
    red: 'bg-surface border-line text-bad',
    blue: 'bg-surface border-line text-ink',
    amber: 'bg-surface border-line text-ink',
    rose: 'bg-surface border-line text-ink',
  };

  return (
    <div className="p-4 rounded-xl border bg-surface border-line">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <h3 className="text-base font-semibold text-ink">{t("Monthly Report", "মাসিক রিপোর্ট")}</h3>
          <p className="text-sm mt-0.5 text-mute">{t("Month by month breakdown", "মাস অনুযায়ী সম্পূর্ণ হিসাব")}</p>
        </div>
        <select
          value={selectedMonth}
          onChange={e => setSelectedMonth(e.target.value)}
          className="font-medium"
        >
          {allMonths.length === 0 && <option value={thisMonth}>{monthLabel(thisMonth)}</option>}
          {allMonths.map(ym => <option key={ym} value={ym}>{monthLabel(ym)}</option>)}
        </select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
        {stats.map(s => (
          <div key={s.label} className={`rounded-xl border p-4 ${colorMap[s.color]}`}>
            <p className="text-mute">{s.label}</p>
            <p className="text-lg font-semibold tnum mt-0.5">{s.value.toFixed(1)} {currencySymbol}</p>
          </div>
        ))}
      </div>

      <CarryTable shop={shop} from={`${selectedMonth}-01`} to={`${selectedMonth}-31`} />

      {/* Invoice count */}
      <div className="rounded-xl border px-4 py-2 mb-4 flex items-center justify-between text-sm font-medium bg-tint border-line text-mute">
        <span><Icon name="invoice" /> {t("Total Invoices This Month", "এই মাসে মোট রশিদ")}</span>
        <span className="tnum font-semibold text-ink">{mInvoiceCount}</span>
      </div>

      {/* Daily breakdown */}
      <h4 className="text-xs font-semibold mb-2 text-mute">{t("Day by Day Breakdown", "দিন অনুযায়ী বিবরণ")}</h4>
      {sortedDays.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse stack">
            <thead>
              <tr className="font-semibold text-xs border-b border-line text-mute">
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
                  <tr key={day} className="border-b cursor-pointer border-line hover:bg-tint"
                    onClick={() => { setDailyReportDate(day); navigateTab('daily_report'); }}>
                    <td className="p-2 font-medium text-ink k-name">{label}</td>
                    <td data-l={t("Invoices", "রশিদ")} className="p-2 text-center tnum k-wide">{r.count}</td>
                    <td data-l={t("Sell", "বিক্রয়")} className="p-2 text-right tnum font-medium text-ink">{r.sell.toFixed(1)}</td>
                    <td data-l={t("Profit", "লাভ")} className="p-2 text-right tnum text-ink">{r.profit.toFixed(1)}</td>
                    <td data-l={t("Due", "বাকি")} className="p-2 text-right tnum text-bad">{r.due.toFixed(1)}</td>
                    <td data-l={t("Due Collect", "বাকি আদায়")} className="p-2 text-right tnum text-ink">{r.dueCol.toFixed(1)}</td>
                    <td data-l={t("Purchase", "ক্রয়")} className="p-2 text-right tnum text-ink">{r.purchase.toFixed(1)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="font-semibold text-sm border-t border-line">
                <td className="p-2 text-xs">{t("Total", "মোট")}</td>
                <td className="p-2 text-center tnum">{mInvoiceCount}</td>
                <td className="p-2 text-right tnum text-ink">{mSell.toFixed(1)}</td>
                <td className="p-2 text-right tnum text-ink">{mProfit.toFixed(1)}</td>
                <td className="p-2 text-right tnum text-bad">{mDue.toFixed(1)}</td>
                <td className="p-2 text-right tnum text-ink">{mDueCollection.toFixed(1)}</td>
                <td className="p-2 text-right tnum text-ink">{mPurchase.toFixed(1)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <div className="text-center py-12 text-mute">
          <p className="text-3xl mb-2"></p>
          <p className="font-medium">{t("No transactions this month", "এই মাসে কোনো লেনদেন নেই")}</p>
        </div>
      )}
    </div>
  );
}
