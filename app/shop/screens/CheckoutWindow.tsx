"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import type { Shop } from '../useShop';

export default function CheckoutWindow({ shop }: { shop: Shop }) {
  const { t, setShowConfirmModal, customerName, cart, selectedExistingDue, currencySymbol, currentPayable, calculatorInput, setCalculatorInput, setCashReceived, setInvoiceDue, paymentMethod, setPaymentMethod, invoiceDue, executeFinalCheckout } = shop;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="max-w-md w-full rounded-2xl border p-4 my-4 bg-surface border-line">
        <h3 className="text-base font-semibold text-ink border-b pb-2 mb-3 flex items-center justify-between">
          <span>{t("Confirm Invoice", "বিল নিশ্চিত করুন")}</span>
          <button onClick={() => setShowConfirmModal(false)} aria-label={t("Close", "বন্ধ করুন")} className="btn btn-icon btn-sm"><Icon name="close" size={18} /></button>
        </h3>

        <div className="flex flex-col gap-3 text-sm">
          <div className="grid grid-cols-2 gap-2 bg-tint p-2.5 rounded-xl text-sm font-semibold">
            <div><span className="text-mute block">{t("Customer:", "গ্রাহক:")}</span><strong className="text-ink">{customerName || t("Walk-in Customer", "সাধারণ গ্রাহক")}</strong></div>
            <div><span className="text-mute block">{t("Items:", "আইটেম:")}</span><strong>{cart.reduce((s, i) => s + (parseInt(i.qty) || 0), 0)} {t("pcs", "টি")}</strong></div>
          </div>

          {selectedExistingDue && (
            <div className="px-3 py-2 rounded-xl border text-sm bg-surface border-line">
              <div className="flex justify-between mb-1">
                <span className="text-bad">{t("Previous Due:", "আগের বাকি:")}</span>
                <span className="tnum font-semibold text-bad">{selectedExistingDue.totalDue.toFixed(1)} {currencySymbol}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink">{t("Today's Bill:", "আজকের বিল:")}</span>
                <span className="tnum font-semibold text-ink">{currentPayable.toFixed(1)} {currencySymbol}</span>
              </div>
              <div className="flex justify-between font-semibold border-t mt-1 pt-1 border-bad-line">
                <span className="text-ink">{t("Grand Total:", "সর্বমোট:")}</span>
                <span className="tnum text-ink">{(currentPayable + selectedExistingDue.totalDue).toFixed(1)} {currencySymbol}</span>
              </div>
            </div>
          )}

          <div className="p-3 rounded-xl border bg-surface border-line">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-mute">{t("Total Payable:", "মোট পরিশোধযোগ্য:")}</span>
              <span className="tnum text-base font-semibold text-ink">
                {(currentPayable + (selectedExistingDue ? selectedExistingDue.totalDue : 0)).toFixed(1)} {currencySymbol}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium mb-1 text-mute">{t("Cash Given", "নগদ দিয়েছে")}</label>
                <input
                  type="number"
                  placeholder={t("Amount...", "পরিমাণ...")}
                  value={calculatorInput}
                  onChange={e => {
                    const val = e.target.value;
                    setCalculatorInput(val);
                    setCashReceived(val);
                    const cashNum = parseFloat(val) || 0;
                    const prevDue = selectedExistingDue ? selectedExistingDue.totalDue : 0;
                    const grandTotal = currentPayable + prevDue;
                    const due = grandTotal - cashNum;
                    setInvoiceDue(due > 0 ? due.toFixed(1) : "0");
                  }}
                  className="w-full tnum font-medium"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-mute">{t("Change Back", "ফেরত দেওয়া")}</label>
                <div className={`w-full px-2.5 py-1.5 tnum font-semibold text-sm rounded-md border ${((parseFloat(calculatorInput) || 0) - (currentPayable + (selectedExistingDue ? selectedExistingDue.totalDue : 0))) >= 0 ? 'text-good bg-good-soft border-line' : 'text-bad bg-bad-soft border-bad-line'}`}>
                  {(() => {
                    const cashNum = parseFloat(calculatorInput) || 0;
                    const grandTotal = currentPayable + (selectedExistingDue ? selectedExistingDue.totalDue : 0);
                    const change = cashNum - grandTotal;
                    return change >= 0 ? `${change.toFixed(1)} ${currencySymbol}` : t("Short!", "কম আছে!");
                  })()}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Payment Method", "পেমেন্ট পদ্ধতি")}</label>
              <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="w-full">
                <option value="Cash">{t("Cash", "নগদ")}</option>
                <option value="bKash/Nagad">{t("bKash / Nagad", "বিকাশ / নগদ")}</option>
                <option value="Card">{t("Card", "কার্ড")}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Due Amount", "বাকি পরিমাণ")}</label>
              <input type="number" value={invoiceDue} readOnly disabled title={t("Auto-calculated from Cash Given", "নগদ দিয়েছে থেকে স্বয়ংক্রিয় হিসাব")} className="w-full tnum cursor-not-allowed opacity-80" />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2 border-t mt-1">
            <button onClick={() => setShowConfirmModal(false)} className="btn">{t("Cancel", "বাতিল")}</button>
            <button
              onClick={executeFinalCheckout}
              disabled={
                                    (((parseFloat(calculatorInput) || 0) - (currentPayable + (selectedExistingDue ? selectedExistingDue.totalDue : 0))) < 0 && parseFloat(invoiceDue) === 0)
              }
              className="btn btn-primary"
            >
              <Icon name="ok" /> {t("Confirm & Print", "নিশ্চিত ও প্রিন্ট")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
