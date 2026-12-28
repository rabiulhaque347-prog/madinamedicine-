"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { More, PrintRows } from '../shared';
import type { Shop } from '../useShop';

export default function Returns({ shop }: { shop: Shop }) {
  const { invoices, t, posPrintReport, currencySymbol, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress } = shop;
  const returnsList = invoices.filter(i => i.isReturned && i.returnDetails);
  const totalRefund = returnsList.reduce((s, i) => s + i.returnDetails.refundedAmount, 0);
  const cashCount = returnsList.filter(i => i.returnDetails.action === 'CASH_REFUND').length;
  const creditCount = returnsList.length - cashCount;
  return (
    <div className="p-4 rounded-xl border bg-surface border-line">
      <div className="flex items-center justify-between mb-2 flex-wrap gap-2 print:hidden">
        <div>
          <h3 className="text-base font-semibold text-ink">{t("Returns & Exchanges", "ফেরত ও বিনিময়")}</h3>
          <p className="text-sm text-mute mt-0.5">{t("Log of orders where a return or exchange was processed.", "যে সব অর্ডার ফেরত বা বিনিময় করা হয়েছে।")}</p>
        </div>
        <button onClick={() => window.print()} className="btn"><Icon name="print" /> {t("Print", "প্রিন্ট")}</button>
        <button onClick={() => posPrintReport(
          ' ' + t("Returns & Exchanges", "ফেরত ও বিনিময়"),
          [t("Invoice", "রশিদ"), t("Customer", "গ্রাহক"), t("Refund", "ফেরত টাকা")],
          returnsList.map((inv: any) => [inv.invoiceId, inv.customer, '-' + inv.returnDetails.refundedAmount.toFixed(1)]),
          [{ label: t("Total Refunded", "মোট ফেরত টাকা"), value: totalRefund.toFixed(1) + ' ' + currencySymbol, emphasize: true }],
          [
            { label: t("Cash Refunds:", "নগদ ফেরত:"), value: String(cashCount) },
            { label: t("Store Credits:", "স্টোর ক্রেডিট:"), value: String(creditCount) },
          ]
        )} className="btn"><Icon name="invoice" /> {t("POS Print", "POS প্রিন্ট")}</button>
      </div>

      <div className="overflow-x-auto w-full print:hidden">
        <table className="w-full text-left text-sm border-collapse stack" style={{ minWidth: '600px' }}>
          <thead>
            <tr className="font-semibold text-mute border-b border-line">
              <th className="p-2.5">{t("Invoice #", "রশিদ নং")}</th>
              <th className="p-2.5">{t("Customer", "গ্রাহক")}</th>
              <th className="p-2.5">{t("Type", "ধরন")}</th>
              <th className="p-2.5 text-right">{t("Refund", "ফেরত টাকা")}</th>
              <th className="p-2.5">{t("Date", "তারিখ")}</th>
              <th className="p-2.5">{t("Reason", "কারণ")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            <More list={returnsList} size={30}>{inv => (
              <tr key={inv.invoiceId} className="hover:bg-tint">
                <td className="p-2.5 tnum font-semibold text-bad k-name">{inv.invoiceId}</td>
                <td data-l={t("Customer", "গ্রাহক")} className="p-2.5 font-medium">{inv.customer}</td>
                <td data-l={t("Type", "ধরন")} className="p-2.5">
                  <span className={`text-sm font-semibold px-2 py-0.5 rounded-md ${inv.returnDetails.action === 'CASH_REFUND' ? 'bg-warn-soft text-warn' : 'bg-tint text-ink'}`}>
                    {inv.returnDetails.action === 'CASH_REFUND' ? t("Cash Refund", "নগদ ফেরত") : t("Store Credit", "স্টোর ক্রেডিট")}
                  </span>
                </td>
                <td data-l={t("Refund", "ফেরত টাকা")} className="p-2.5 tnum text-right font-medium text-bad">-{inv.returnDetails.refundedAmount.toFixed(1)} {currencySymbol}</td>
                <td data-l={t("Date", "তারিখ")} className="p-2.5 tnum text-mute text-sm">{inv.returnDetails.timestamp}</td>
                <td data-l={t("Reason", "কারণ")} className="p-2.5 text-mute truncate max-w-xs">{inv.returnDetails.reason}</td>
              </tr>
            )}</More>
            {returnsList.length === 0 && (
              <tr><td colSpan={6} className="text-center p-8 text-mute">{t("No returns logged.", "কোনো ফেরত নেই।")}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Colorful print-only report */}
      <div className="hidden print:block w-full p-0 cph-print-report">
        <div className="w-full bg-surface rounded-2xl border border-line overflow-hidden tnum">

          {/* Heading */}
          <div className="text-ink text-center px-5 pt-6 pb-5 relative overflow-hidden">
            <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-tint border border-line flex items-center justify-center font-semibold text-lg relative overflow-hidden">{pharmacyLogo && pharmacyLogo.startsWith('data:image') ? <img src={pharmacyLogo} alt="logo" className="w-full h-full object-cover" /> : pharmacyLogo}</div>
            <h3 className="font-semibold text-base relative">{pharmacyName}</h3>
            <p className="text-sm opacity-90 leading-snug mt-0.5 relative">{pharmacySlogan}</p>
            <p className="text-sm font-semibold mt-1.5 opacity-95 relative"> {pharmacyAddress}</p>
          </div>

          <div className="px-5 pb-5">
            {/* Ticket-style title pill */}
            <div className="flex justify-center mt-3 mb-4">
              <span className="text-base font-semibold">{t("Returns & Exchanges", "ফেরত ও বিনিময়")}</span>
            </div>

            {/* Report meta info card */}
            <div className="border border-line rounded-xl p-3 mb-4 flex flex-col gap-1 text-sm">
              <div className="flex justify-between"><span className="text-ink font-semibold">{t("Generated On:", "তৈরি হয়েছে:")}</span><span className="font-medium text-ink">{new Date().toLocaleDateString()}</span></div>
              <div className="flex justify-between"><span className="text-ink font-semibold">{t("Total Returns:", "মোট ফেরত:")}</span><span className="font-medium text-bad">{returnsList.length}</span></div>
            </div>

            {/* Summary cards row */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="border border-line rounded-xl p-2.5 text-center">
                <p className="text-sm font-medium text-warn">{t("Cash Refunds", "নগদ ফেরত")}</p>
                <p className="text-base font-semibold text-warn">{cashCount}</p>
              </div>
              <div className="border border-line rounded-xl p-2.5 text-center">
                <p className="text-sm font-medium text-ink">{t("Store Credits", "স্টোর ক্রেডিট")}</p>
                <p className="text-base font-semibold text-ink">{creditCount}</p>
              </div>
            </div>

            {/* Returns table */}
            <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
              <thead>
                <tr className="text-ink">
                  <th className="py-1.5 px-2 font-medium rounded-l-lg">{t("Invoice", "রশিদ")}</th>
                  <th className="py-1.5 px-2 font-medium">{t("Customer", "গ্রাহক")}</th>
                  <th className="py-1.5 px-2 font-medium">{t("Type", "ধরন")}</th>
                  <th className="py-1.5 px-2 tnum text-right font-medium">{t("Refund", "ফেরত টাকা")}</th>
                  <th className="py-1.5 px-2 font-medium rounded-r-lg">{t("Date", "তারিখ")}</th>
                </tr>
              </thead>
              <tbody>
                <PrintRows list={returnsList} >{(inv, idx) => (
                  <tr key={inv.invoiceId} className={idx % 2 === 1 ? 'bg-tint' : 'bg-bad-soft'}>
                    <td className="py-1.5 px-2 border-b border-line font-medium text-ink">{inv.invoiceId}</td>
                    <td className="py-1.5 px-2 border-b border-line text-mute">{inv.customer}</td>
                    <td className="py-1.5 px-2 border-b border-line">
                      <span className={`text-sm font-semibold px-1.5 py-0.5 rounded-md ${inv.returnDetails.action === 'CASH_REFUND' ? 'bg-warn-soft text-warn' : 'bg-tint text-ink'}`}>
                        {inv.returnDetails.action === 'CASH_REFUND' ? t("Cash", "নগদ") : t("Credit", "ক্রেডিট")}
                      </span>
                    </td>
                    <td className="py-1.5 px-2 tnum text-right border-b border-line font-medium text-bad">-{inv.returnDetails.refundedAmount.toFixed(1)} {currencySymbol}</td>
                    <td className="py-1.5 px-2 border-b border-line text-mute text-sm">{inv.returnDetails.timestamp}</td>
                  </tr>
                )}</PrintRows>
                {returnsList.length === 0 && (
                  <tr><td colSpan={5} className="text-center p-8 text-mute">{t("No returns logged.", "কোনো ফেরত নেই।")}</td></tr>
                )}
              </tbody>
            </table>

            {/* Totals card */}
            <div className="border border-line rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
              <div className="flex justify-between items-center text-ink rounded-xl px-3 py-2 mt-0.5">
                <span className="text-sm font-semibold">{t("Total Refunded", "মোট ফেরত টাকা")}</span>
                <span className="tnum text-base font-semibold">{totalRefund.toFixed(1)} {currencySymbol}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center border-t border-line pt-3">
              <p className="text-sm text-warn mb-1.5">    </p>
              <p className="text-sm font-semibold bg-clip-text text-transparent">{t("End of Report", "প্রতিবেদনের সমাপ্তি")}</p>
              <p className="text-sm text-mute mt-1">{pharmacyName} · {pharmacyAddress}</p>
              <p className="text-sm text-mute mt-1">{t("Printed on:", "প্রিন্ট তারিখ:")} {new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
