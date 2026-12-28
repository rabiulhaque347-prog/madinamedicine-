"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { recordDay, returnDay } from '../../../lib/accounting';
import { CarryTable } from '../Carry';
import { More } from '../shared';
import type { Shop } from '../useShop';

export default function DailyReport({ shop }: { shop: Shop }) {
  const { dailyReportDate, setDailyReportDate, invoices, dueCollectionLog, purchaseList, expenseList, t, checkShouldRenderTabOption, currencySymbol } = shop;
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
    { key: "daily_report_sell", label: t("Total Sell", "মোট বিক্রয়"), value: daySell, icon: <Icon name="collect" />, color: "indigo" },
    { key: "daily_report_profit", label: t("Total Profit", "মোট লাভ"), value: dayProfit, icon: <Icon name="trendUp" />, color: "emerald" },
    { key: "daily_report_due", label: t("New Due", "নতুন বাকি"), value: dayDue, icon: <Icon name="alert" />, color: "red" },
    { key: "daily_report_due_collection", label: t("Due Collection", "বাকি আদায়"), value: dayDueCollection, icon: <Icon name="ok" />, color: "blue" },
    { key: "daily_report_purchase", label: t("Purchase / Stock In", "ক্রয় / স্টক ইন"), value: dayPurchase, icon: <Icon name="stock" />, color: "amber" },
    { key: "daily_report_returns", label: t("Returns / Refund", "ফেরত / রিফান্ড"), value: dayRefund, icon: <Icon name="refund" />, color: "rose" },
    { key: "expense_tracker", label: t("Today's Expense", "আজকের খরচ"), value: dayExpense, icon: <Icon name="expense" />, color: "rose" },
    { key: "expense_view_profit", label: t("Net Profit", "নিট লাভ"), value: dayNetProfit, icon: <Icon name="calc" />, color: "teal" },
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
          <h3 className="text-base font-semibold text-ink">{t("Daily Report", "দৈনিক রিপোর্ট")}</h3>
          <p className="text-sm mt-0.5 text-mute">{t("Select a date to see all transactions", "যেকোনো তারিখের হিসাব দেখুন")}</p>
        </div>
        <input
          type="date"
          value={selectedDate}
          onChange={e => setSelectedDate(e.target.value)}
          className="font-medium"
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
        {stats.map(s => (
          <div key={s.label} className={`rounded-xl border p-4 ${colorMap[s.color]}`}>
            <p className="text-mute">{s.label}</p>
            <p className="text-lg font-semibold tnum mt-0.5">{s.value.toFixed(1)} {currencySymbol}</p>
          </div>
        ))}
      </div>

      <CarryTable shop={shop} from={selectedDate} to={selectedDate} />

      {/* Invoice count */}
      <div className="rounded-xl border px-4 py-2 mb-4 flex items-center justify-between text-sm font-medium bg-tint border-line text-mute">
        <span><Icon name="invoice" /> {t("Total Invoices", "মোট রশিদ")}</span>
        <span className="tnum font-semibold text-ink">{dayInvoiceCount}</span>
      </div>

      {/* Invoice list */}
      {dayInvoices.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse stack">
            <thead>
              <tr className="font-semibold text-xs border-b border-line text-mute">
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
                <tr key={inv.invoiceId} className="border-b border-line hover:bg-tint">
                  <td className="p-2 font-medium text-ink k-name">{inv.invoiceId}</td>
                  <td data-l={t("Customer", "গ্রাহক")} className="p-2">{inv.customer}</td>
                  <td data-l={t("Sell", "বিক্রয়")} className="p-2 text-right tnum font-medium">{(inv.finalBill || 0).toFixed(1)}</td>
                  <td data-l={t("Profit", "লাভ")} className="p-2 text-right tnum text-ink">{(inv.profit || 0).toFixed(1)}</td>
                  <td data-l={t("Due", "বাকি")} className={`p-2 text-right tnum  ${inv.due > 0 ? "text-bad" : "text-faint"}`}>{(inv.due || 0).toFixed(1)}</td>
                  <td data-l={t("Status", "অবস্থা")} className="p-2">
                    {inv.isReturned
                      ? <span className="text-xs bg-bad-soft text-bad font-semibold px-1.5 py-0.5 rounded-md"><Icon name="refund" /> {t("Returned", "ফেরত")}</span>
                      : <span className="text-xs bg-good-soft text-good font-semibold px-1.5 py-0.5 rounded-md"><Icon name="ok" /> {t("Sold", "বিক্রি")}</span>
                    }
                  </td>
                </tr>
              )}</More>
            </tbody>
            <tfoot>
              <tr className="font-semibold text-sm border-t border-line">
                <td colSpan={2} className="p-2 text-right text-xs">{t("Total", "মোট")}</td>
                <td className="p-2 text-right tnum text-ink">{daySell.toFixed(1)}</td>
                <td className="p-2 text-right tnum text-ink">{dayProfit.toFixed(1)}</td>
                <td className="p-2 text-right tnum text-bad">{dayDue.toFixed(1)}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <div className="text-center py-12 text-mute">
          <p className="text-3xl mb-2"></p>
          <p className="font-medium">{t("No transactions on this date", "এই তারিখে কোনো লেনদেন নেই")}</p>
        </div>
      )}
    </div>
  );
}
