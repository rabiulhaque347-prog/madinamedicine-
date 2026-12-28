"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { recordDay } from '../../../lib/accounting';
import { More } from '../shared';
import type { Shop } from '../useShop';

export default function MonthlyDue({ shop }: { shop: Shop }) {
  const { monthlyDueMonth, setMonthlyDueMonth, language, invoices, t, dueList, monthlyDueSearch, currencySymbol, posPrintReport, setMonthlyDueSearch, setDuePaymentModal, setDuePayAmount, openEdit } = shop;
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
    <div className="p-4 rounded-xl border print:p-0 print:border-none print:bg-transparent print:rounded-none bg-surface border-line">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h3 className="text-base font-semibold text-ink">{t("Monthly Due List", "মাসিক বাকি তালিকা")} — {monthLabel}</h3>
        <div className="flex items-center gap-3 flex-wrap print:hidden">
          <div className="text-sm font-medium text-mute">
            {t("This Month's Due:", "এই মাসের বাকি:")} <span className="text-bad tnum font-semibold">{grandMonthDue.toFixed(1)} {currencySymbol}</span>
          </div>
          <button onClick={() => window.print()} className="btn"><Icon name="print" /> {t("Print", "প্রিন্ট")}</button>
          <button onClick={() => {
            posPrintReport(
              ' ' + t("Monthly Due List", "মাসিক বাকি তালিকা") + ' — ' + monthLabel,
              [t("Customer", "গ্রাহক"), t("Phone", "ফোন"), t("Month Due", "মাসের বাকি")],
              filtered.map((r: any) => [r.customerName, r.phone || '', r.monthDue.toFixed(1)]),
              [{ label: t("Grand Total Due", "সর্বমোট বাকি"), value: grandMonthDue.toFixed(1) + ' ' + currencySymbol, emphasize: true }]
            );
          }} className="btn"><Icon name="invoice" /> {t("POS Print", "POS প্রিন্ট")}</button>
        </div>
      </div>

      {/* Month picker + search */}
      <div className="mb-3 flex items-center gap-2 flex-wrap print:hidden">
        <button onClick={() => shiftMonth(-1)} className="btn"><Icon name="left" /></button>
        <input
          type="month"
          value={monthlyDueMonth}
          onChange={e => { if (e.target.value) setMonthlyDueMonth(e.target.value); }}
        />
        <button onClick={() => shiftMonth(1)} className="btn"><Icon name="right" /></button>
        <input
          type="text"
          value={monthlyDueSearch}
          onChange={e => setMonthlyDueSearch(e.target.value)}
          placeholder={t("Search by name or phone...", "নাম বা নম্বর দিয়ে খুঁজুন...")}
          className="flex-1 min-w-[180px]"
        />
      </div>

      {rows.length === 0 ? (
        <div className="text-center py-12 text-mute text-sm">{t("No dues taken in this month.", "এই মাসে কেউ বাকি নেয়নি।")}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-mute text-sm">{t("No results found.", "কোনো ফলাফল পাওয়া যায়নি।")}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse stack" style={{ minWidth: '560px' }}>
            <thead>
              <tr className="font-semibold text-mute border-b border-line">
                <th className="p-2.5">#</th>
                <th className="p-2.5">{t("Customer Name", "গ্রাহকের নাম")}</th>
                <th className="p-2.5">{t("Phone", "ফোন")}</th>
                <th className="p-2.5">{t("Invoices", "রশিদ")}</th>
                <th className="p-2.5 text-right">{t("Month Due", "মাসের বাকি")}</th>
                <th className="p-2.5 text-right">{t("Still Unpaid", "এখনো বাকি")}</th>
                <th className="p-2.5 text-center print:hidden">{t("Action", "কার্যক্রম")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <More list={filtered} row>{(r: any, idx: number) => (
                <tr key={r.key} className="hover:bg-tint transition-colors">
                  <td className="p-2.5 text-mute k-no">{idx + 1}</td>
                  <td className="p-2.5 font-semibold k-name">{r.customerName}</td>
                  <td data-l={t("Phone", "ফোন")} className="p-2.5 tnum text-mute">{r.phone}</td>
                  <td data-l={t("Invoices", "রশিদ")} className="p-2.5 text-mute text-sm k-wide">
                    {r.invoices.map((inv: any) => (
                      <span key={inv.invoiceId} className="mr-2">{inv.invoiceId} ({inv.amount.toFixed(1)}{inv.date ? ` · ${inv.date}` : ''})</span>
                    ))}
                  </td>
                  <td data-l={t("Month Due", "মাসের বাকি")} className="p-2.5 text-right tnum font-semibold text-bad text-sm">{r.monthDue.toFixed(1)} {currencySymbol}</td>
                  <td data-l={t("Still Unpaid", "এখনো বাকি")} className={`p-2.5 text-right tnum font-semibold text-sm ${r.remaining > 0 ? 'text-warn' : 'text-good'}`}>
                    {r.remaining > 0 ? `${r.remaining.toFixed(1)} ${currencySymbol}` : ` ${t("Cleared", "পরিশোধিত")}`}
                  </td>
                  <td className="p-2.5 text-center print:hidden k-act">
                    {r.liveDue ? (
                      <button onClick={() => { setDuePaymentModal(r.liveDue); setDuePayAmount(""); openEdit(() => setDuePaymentModal(null)); }} className="btn btn-sm">
                        <Icon name="collect" /> {t("Collect Payment", "পরিশোধ নিন")}
                      </button>
                    ) : <span className="text-mute">—</span>}
                  </td>
                </tr>
              )}</More>
            </tbody>
            <tfoot>
              <tr className="font-semibold border-t-2 border-line">
                <td className="p-2.5" colSpan={4}>{t("Total", "মোট")} ({filtered.length})</td>
                <td className="p-2.5 text-right tnum text-bad">{grandMonthDue.toFixed(1)} {currencySymbol}</td>
                <td className="p-2.5 text-right tnum text-ink">{grandRemaining.toFixed(1)} {currencySymbol}</td>
                <td className="print:hidden"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
