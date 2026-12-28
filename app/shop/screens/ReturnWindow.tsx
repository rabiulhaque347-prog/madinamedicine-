"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import type { Shop } from '../useShop';

export default function ReturnWindow({ shop }: { shop: Shop }) {
  const { t, setShowReturnModal, setSelectedInvoiceForReturn, selectedInvoiceForReturn, currencySymbol, returnItemsQuantities, handleReturnItemQtyChange, returnActionType, setReturnActionType, returnReason, setReturnReason, processInvoiceMedicineReturn } = shop;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="max-w-xl w-full rounded-2xl border p-4 my-4 bg-surface border-line">
        <h3 className="text-base font-semibold text-ink border-b pb-2 mb-3 flex items-center justify-between">
          <span>{t("Process Return", "ফেরত প্রক্রিয়া করুন")}</span>
          <button onClick={() => { setShowReturnModal(false); setSelectedInvoiceForReturn(null); }} aria-label={t("Close", "বন্ধ করুন")} className="btn btn-icon btn-sm"><Icon name="close" /></button>
        </h3>

        <div className="flex flex-col gap-3 text-sm">
          <div className="p-2.5 rounded-xl bg-tint text-sm font-semibold flex justify-between items-center">
            <div>{t("Invoice:", "রশিদ:")} <strong className="text-ink tnum">{selectedInvoiceForReturn.invoiceId}</strong></div>
            <div>{t("Customer:", "গ্রাহক:")} <strong>{selectedInvoiceForReturn.customer}</strong></div>
            <div>{t("Bill:", "বিল:")} <strong className="tnum text-ink">{selectedInvoiceForReturn.finalBill.toFixed(1)} {currencySymbol}</strong></div>
          </div>

          <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto">
            <span className="text-sm font-semibold text-mute">{t("Select return quantities:", "ফেরত পরিমাণ বেছে নিন:")}</span>
            {selectedInvoiceForReturn.items.map((item: any) => (
              <div key={item.id} className="p-2 rounded-xl border flex items-center justify-between gap-2 bg-tint border-line">
                <div className="flex-1">
                  <h5 className="font-medium text-sm">{item.name}</h5>
                  <span className="text-sm text-mute tnum">{t("Bought:", "কেনা:")} {item.qty} @ {item.price}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-mute">{t("Return:", "ফেরত:")}</span>
                  <input type="number" min="0" max={item.qty} value={returnItemsQuantities[item.id] || 0} onChange={e => handleReturnItemQtyChange(item.id, item.qty, e.target.value)} className="w-14 tnum text-center font-medium" />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Refund Type", "ফেরত পদ্ধতি")}</label>
              <select value={returnActionType} onChange={e => setReturnActionType(e.target.value as any)} className="w-full">
                <option value="CASH_REFUND">{t("Cash Refund", "নগদ ফেরত")}</option>
                <option value="STORE_CREDIT">{t("Store Credit", "স্টোর ক্রেডিট")}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Reason", "কারণ")}</label>
              <input type="text" placeholder={t("e.g. Defective product...", "যেমন: নষ্ট পণ্য...")} value={returnReason} onChange={e => setReturnReason(e.target.value)} className="w-full" />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2 border-t mt-2">
            <button onClick={() => { setShowReturnModal(false); setSelectedInvoiceForReturn(null); }} className="btn">{t("Cancel", "বাতিল")}</button>
            <button
              onClick={processInvoiceMedicineReturn}
              className="btn btn-danger"
            >
              {t("Process Return", "ফেরত প্রক্রিয়া করুন")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
