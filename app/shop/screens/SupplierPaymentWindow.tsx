"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import type { Shop } from '../useShop';

export default function SupplierPaymentWindow({ shop }: { shop: Shop }) {
  const { t, setSupplierPay, setSupplierPayAmount, supplierPay, currencySymbol, supplierPayAmount, paidFromDrawer, setPaidFromDrawer, handleSupplierPayment } = shop;
  if (!supplierPay) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="max-w-sm w-full rounded-2xl border p-4 bg-surface border-line">
        <h3 className="text-base font-semibold text-ink border-b pb-2 mb-3 flex items-center justify-between">
          <span>{t("Pay company", "কোম্পানিকে পরিশোধ")}</span>
          <button onClick={() => { setSupplierPay(null); setSupplierPayAmount(""); }} aria-label={t("Close", "বন্ধ করুন")} className="btn btn-icon btn-sm"><Icon name="close" size={18} /></button>
        </h3>

        <div className="flex flex-col gap-3 text-sm">
          <div className="bg-tint p-3 rounded-xl">
            <div className="flex justify-between mb-1"><span className="text-mute">{t("Company:", "কোম্পানি:")}</span><strong>{supplierPay.company}</strong></div>
            <div className="flex justify-between"><span className="text-mute">{t("We owe:", "দেনা:")}</span><strong className="text-bad tnum text-sm">{supplierPay.due.toFixed(1)} {currencySymbol}</strong></div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Payment Amount", "পরিশোধ পরিমাণ")}</label>
            <input
              type="number"
              value={supplierPayAmount}
              onChange={e => setSupplierPayAmount(e.target.value)}
              placeholder={t("Enter amount...", "পরিমাণ লিখুন...")}
              className="w-full tnum"
            />
            {parseFloat(supplierPayAmount) > 0 && (
              <p className="text-sm text-good mt-1 font-medium">
                {t("Remaining after payment:", "পেমেন্টের পর বাকি:")} {Math.max(0, supplierPay.due - parseFloat(supplierPayAmount)).toFixed(1)} {currencySymbol}
              </p>
            )}
          </div>

          <select value={paidFromDrawer ? "cash" : "other"} onChange={e => setPaidFromDrawer(e.target.value === "cash")}>
                        <option value="cash">{t("From cash drawer", "ক্যাশ বাক্স থেকে")}</option>
                        <option value="other">{t("bKash / bank / own money", "বিকাশ / ব্যাংক / নিজের টাকা")}</option>
                      </select>

          <div className="flex gap-2 justify-end">
            <button onClick={() => { setSupplierPay(null); setSupplierPayAmount(""); }} className="btn">{t("Cancel", "বাতিল")}</button>
            <button
              onClick={handleSupplierPayment}
              className="btn btn-primary"
            >
              <Icon name="ok" /> {t("Record Payment", "পেমেন্ট রেকর্ড")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
