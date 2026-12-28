"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import type { Shop } from '../useShop';

export default function Invoices({ shop }: { shop: Shop }) {
  const { t, invoices, checkShouldRenderTabOption, searchInvoiceQuery, setSearchInvoiceQuery, currentUserRole, pagedInvoices, currencySymbol, viewInvoiceLog, setLastInvoice, setShowReceipt, playSound, posPrintInvoice, openReturnInterface, deleteInvoice, filteredInvoices, INVOICE_PAGE_SIZE, invoicePage, invoiceTotalPages, setInvoicePage } = shop;
  return (
    <div className="p-4 rounded-xl border bg-surface border-line">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h3 className="text-base font-semibold text-ink">{t("Customer Invoices", "গ্রাহকের রশিদ")} ({invoices.length})</h3>
        {checkShouldRenderTabOption("invoice_search") && (
          <input type="text" placeholder={t("Search by invoice, customer, phone...", "রশিদ নং, নাম বা ফোনে খুঁজুন...")} value={searchInvoiceQuery} onChange={e => setSearchInvoiceQuery(e.target.value)} className="max-w-sm w-full" />
        )}
      </div>

      <div className="overflow-x-auto w-full">
        <table className="w-full text-left text-sm border-collapse stack" style={{ minWidth: '600px' }}>
          <thead>
            <tr className="font-semibold text-mute border-b border-line">
              <th className="p-2.5">{t("Invoice #", "রশিদ নং")}</th>
              <th className="p-2.5">{t("Customer", "গ্রাহক")}</th>
              <th className="p-2.5">{t("Date", "তারিখ")}</th>
              <th className="p-2.5 text-right">{t("Total Bill", "মোট বিল")}</th>
              <th className="p-2.5 text-right">{t("Payment", "পেমেন্ট")}</th>
              <th className="p-2.5 text-right">{t("Due", "বাকি")}</th>
              {currentUserRole === "ADMIN" && <th className="p-2.5 text-right">{t("Profit", "লাভ")}</th>}
              <th className="p-2.5 text-center">{t("Status", "অবস্থা")}</th>
              <th className="p-2.5 text-center">{t("Actions", "কার্যক্রম")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {pagedInvoices.map(inv => (
              <tr key={inv.invoiceId} className="hover:bg-tint transition-colors">
                <td className="p-2.5 tnum font-semibold text-ink k-name">{inv.invoiceId}</td>
                <td data-l={t("Customer", "গ্রাহক")} className="p-2.5 font-medium">
                  <div>{inv.customer}</div>
                  <div className="text-sm text-mute tnum">{inv.phone}</div>
                </td>
                <td data-l={t("Date", "তারিখ")} className="p-2.5 tnum text-mute text-sm">{inv.dateString}</td>
                <td data-l={t("Total Bill", "মোট বিল")} className="p-2.5 tnum text-right font-semibold text-ink">{inv.finalBill.toFixed(1)} {currencySymbol}</td>
                <td data-l={t("Payment", "পেমেন্ট")} className="p-2.5 text-right">
                  <span className={`text-sm font-medium px-1.5 py-0.5 rounded-md ${inv.paymentMethod === "bKash/Nagad" ? 'bg-tint text-ink' : inv.paymentMethod === "Card" ? 'bg-tint text-ink' : 'bg-tint text-ink'}`}>
                    {inv.paymentMethod}
                  </span>
                </td>
                <td data-l={t("Due", "বাকি")} className={`p-2.5 tnum text-right font-semibold  ${inv.due > 0 ? "text-bad" : "text-faint"}`}>{(inv.due || 0).toFixed(1)}</td>
                {currentUserRole === "ADMIN" && (
                  <td data-l={t("Profit", "লাভ")} className={`p-2.5 tnum text-right font-semibold ${inv.profit >= 0 ? 'text-ink' : 'text-bad'}`}>{inv.profit.toFixed(1)}</td>
                )}
                <td data-l={t("Status", "অবস্থা")} className="p-2.5 text-center">
                  {inv.isReturned
                    ? <span className="text-xs bg-bad-soft text-bad font-semibold px-2 py-0.5 rounded-md">{t("Returned", "ফেরত")}</span>
                    : <span className="text-xs bg-tint text-ink font-semibold px-2 py-0.5 rounded-md">{t("Paid", "পরিশোধ")}</span>
                  }
                </td>
                <td className="p-2.5 text-center k-act">
                  <div className="flex gap-2 justify-center">
                    <button onClick={() => viewInvoiceLog(inv)} aria-label={t("View receipt", "রশিদ দেখুন")} title={t("View receipt", "রশিদ দেখুন")} className="btn btn-sm"><Icon name="eye" /></button>
                    <button onClick={() => { setLastInvoice(inv); setShowReceipt(true); setTimeout(() => { playSound('print'); window.print(); }, 300); }} aria-label={t("Print", "প্রিন্ট")} title={t("Print", "প্রিন্ট")} className="btn btn-sm"><Icon name="print" /></button>
                    <button onClick={() => posPrintInvoice(inv)} title={t("POS Print", "POS প্রিন্ট")} className="btn btn-sm"><Icon name="invoice" /></button>
                    {checkShouldRenderTabOption("returns") && !inv.isReturned && (
                      <button onClick={() => openReturnInterface(inv)} aria-label={t("Return", "ফেরত")} title={t("Return", "ফেরত")} className="btn btn-sm"><Icon name="refund" /></button>
                    )}
                    {currentUserRole === "ADMIN" && (
                      <button onClick={() => deleteInvoice(inv.invoiceId)} aria-label={t("Delete", "মুছুন")} title={t("Delete", "মুছুন")} className="btn btn-sm btn-bad"><Icon name="trash" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredInvoices.length === 0 && <tr><td colSpan={9} className="text-center p-8 text-mute">{t("No invoices found.", "কোনো রশিদ পাওয়া যায়নি।")}</td></tr>}
          </tbody>
        </table>
      </div>
      {filteredInvoices.length > INVOICE_PAGE_SIZE && (
        <div className="flex items-center justify-between pt-3 text-sm font-medium">
          <span className="text-mute">
            {t("Page", "পাতা")} {invoicePage} / {invoiceTotalPages} — {filteredInvoices.length} {t("invoices", "টি রশিদ")}
          </span>
          <div className="flex gap-2">
            <button onClick={() => setInvoicePage(p => Math.max(1, p - 1))} disabled={invoicePage === 1} className="btn btn-sm">← {t("Prev", "আগে")}</button>
            <button onClick={() => setInvoicePage(p => Math.min(invoiceTotalPages, p + 1))} disabled={invoicePage === invoiceTotalPages} className="btn btn-sm">{t("Next", "পরে")} →</button>
          </div>
        </div>
      )}
    </div>
  );
}
