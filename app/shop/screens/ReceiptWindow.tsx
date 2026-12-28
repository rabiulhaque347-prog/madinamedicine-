"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import type { Shop } from '../useShop';

export default function ReceiptWindow({ shop }: { shop: Shop }) {
  const { setShowReceipt, triggerPrintReceipt, t, posPrintInvoice, lastInvoice, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress, currencySymbol, receiptFooterMsg } = shop;
  return (
    <div onClick={() => setShowReceipt(false)} className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto print:absolute print:inset-0 print:bg-surface print:p-0">
      <div onClick={(e) => e.stopPropagation()} className="receipt-print max-w-sm w-full bg-surface text-ink rounded-2xl text-sm border border-line overflow-hidden print:border-none print:w-full print:rounded-none">

        {/* Control bar — hidden when printing */}
        <div className="flex justify-between items-center px-4 py-2.5 border-b border-line print:hidden">
          <div className="flex items-center gap-2">
            <button onClick={triggerPrintReceipt} className="btn btn-primary btn-sm"><Icon name="print" /> {t("Print", "প্রিন্ট")}</button>
            <button onClick={() => posPrintInvoice(lastInvoice)} className="btn btn-sm"><Icon name="invoice" /> {t("POS Print", "POS প্রিন্ট")}</button>
          </div>
          <button onClick={() => setShowReceipt(false)} aria-label={t("Close", "বন্ধ")} className="btn btn-icon btn-sm"><Icon name="close" size={18} /></button>
        </div>

        {/* Branded header band */}
        <div className="text-ink text-center px-5 pt-6 pb-4">
          <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-tint border border-line flex items-center justify-center font-semibold text-lg overflow-hidden">{pharmacyLogo && pharmacyLogo.startsWith('data:image') ? <img src={pharmacyLogo} alt="logo" className="w-full h-full object-cover" /> : pharmacyLogo}</div>
          <h3 className="font-semibold text-base">{pharmacyName}</h3>
          <p className="text-sm opacity-90 leading-snug mt-0.5">{pharmacySlogan}</p>
          <p className="text-sm font-semibold mt-1.5 opacity-95"> {pharmacyAddress}</p>
        </div>

        <div className="tnum px-5 pb-5">
          {/* Ticket-style title pill, overlapping the header band */}
          <div className="flex justify-center mb-4">
            <span className="text-base font-semibold">{t("Sales Receipt", "বিক্রয় রশিদ")}</span>
          </div>

          {/* Invoice meta info card */}
          <div className="border-y border-line py-3 mb-4 flex flex-col gap-1 text-sm">
            <div className="flex justify-between"><span className="text-mute">{t("Invoice ID:", "রশিদ নং:")}</span><span className="font-medium text-ink">{lastInvoice.invoiceId}</span></div>
            <div className="flex justify-between"><span className="text-mute">{t("Customer:", "গ্রাহক:")}</span><span className="font-medium">{lastInvoice.customer}</span></div>
            <div className="flex justify-between"><span className="text-mute">{t("Phone:", "ফোন:")}</span><span>{lastInvoice.phone}</span></div>
            <div className="flex justify-between"><span className="text-mute">{t("Date:", "তারিখ:")}</span><span>{lastInvoice.dateString}</span></div>
            <div className="flex justify-between items-center"><span className="text-mute">{t("Payment:", "পেমেন্ট:")}</span><span className="font-medium">{lastInvoice.paymentMethod}</span></div>
          </div>

          {/* Items table */}
          <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
            <thead>
              <tr className=" text-ink">
                <th className="py-1.5 px-2 font-medium rounded-l-lg">{t("Item", "আইটেম")}</th>
                <th className="py-1.5 px-2 tnum text-center font-medium">{t("Qty", "পরিমাণ")}</th>
                <th className="py-1.5 px-2 tnum text-right font-medium rounded-r-lg">{t("Total", "মোট")}</th>
              </tr>
            </thead>
            <tbody>
              {lastInvoice.items.map((item: any, idx: number) => (
                <tr key={item.id} className="border-b border-line">
                  <td className="py-1.5 px-2">
                    <span className="block font-medium">{item.name}</span>
                    <span className="text-sm opacity-70">{t("Rate:", "মূল্য:")} {item.price}</span>
                  </td>
                  <td className="py-1.5 px-2 tnum text-center">{item.qty}</td>
                  <td className="py-1.5 px-2 tnum text-right font-medium">{((parseInt(item.qty) || 0) * item.price).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals card */}
          <div className="border-y border-line py-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
            <div className="flex justify-between"><span className="text-mute">{t("Subtotal:", "মোট:")}</span><span className="tnum">{lastInvoice.subTotal.toFixed(1)} {currencySymbol}</span></div>
            {lastInvoice.vat > 0 && <div className="flex justify-between"><span className="text-mute">{t("VAT:", "ভ্যাট:")}</span><span className="tnum">+{lastInvoice.vat.toFixed(1)}</span></div>}
            {lastInvoice.discount > 0 && <div className="flex justify-between text-bad"><span>{t("Discount:", "ছাড়:")}</span><span className="tnum">-{lastInvoice.discount.toFixed(1)}</span></div>}

            <div className="flex justify-between items-center border-t border-line pt-2 mt-1">
              <span className="text-sm font-semibold">{t("Net Payable", "মোট পরিশোধ")}</span>
              <span className="tnum text-base font-semibold">{lastInvoice.finalBill.toFixed(1)} {currencySymbol}</span>
            </div>

            {lastInvoice.storeCreditUsed > 0 && <div className="flex justify-between text-sm font-semibold text-good mt-1"><span>{t("Store credit used:", "স্টোর ক্রেডিট:")}</span><span className="tnum">-{lastInvoice.storeCreditUsed.toFixed(1)}</span></div>}
            {lastInvoice.previousDuePaid > 0 && <div className="flex justify-between text-sm font-semibold text-mute mt-1"><span>{t("Old due paid:", "আগের বাকি পরিশোধ:")}</span><span className="tnum">{lastInvoice.previousDuePaid.toFixed(1)} {currencySymbol}</span></div>}
            <div className="flex justify-between text-sm font-semibold text-mute mt-1">
              <span>{t("Cash Received:", "নগদ পেয়েছি:")}</span>
              {/* BUGFIX #10: use ?? instead of || so ৳0 paid correctly shows 0, not finalBill */}
              <span className="tnum">{(lastInvoice.cashReceived ?? lastInvoice.finalBill).toFixed(1)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold text-mute">
              <span>{t("Change Given:", "ফেরত দিয়েছি:")}</span>
              <span className="tnum">{(lastInvoice.changeAmount || 0).toFixed(1)} {currencySymbol}</span>
            </div>

            {lastInvoice.due > 0 && (
              <div className="flex justify-between items-center bg-bad-soft text-bad rounded-xl px-3 py-2 mt-0.5">
                <span className="text-sm font-semibold"><Icon name="alert" /> {t("Unpaid Due", "বাকি")}</span>
                <span className="tnum text-base font-semibold">{lastInvoice.due.toFixed(1)} {currencySymbol}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="text-center border-t border-line pt-3">
            <p className="text-sm font-semibold text-ink">{lastInvoice.footerMsg || receiptFooterMsg}</p>
            <p className="text-sm text-mute mt-1">{pharmacyName} · {pharmacyAddress}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
