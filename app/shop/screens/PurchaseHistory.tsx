"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { dispatch } from '../../../lib/store';
import { makeOp } from '../../../lib/accounting';
import { More, expiryLook } from '../shared';
import type { Shop } from '../useShop';

export default function PurchaseHistory({ shop }: { shop: Shop }) {
  const { purchaseList, t, playSound, addToast, setSelectedVoucher, selectedVoucher, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress, currencySymbol, grandTotalPurchaseCost, grandTotalPurchaseDue, posPrintPurchaseVoucher, currentUserRole, checkShouldRenderTabOption } = shop;
  // Group individual purchase logs into vouchers by (date + company)
  const vouchers: any[] = [];
  const voucherMap: { [key: string]: any } = {};
  [...purchaseList].forEach(log => {
    const dateKey = log.dateString ? log.dateString.split('|')[0].trim() : "Unknown";
    const vKey = `${dateKey}__${log.companyName}`;
    if (!voucherMap[vKey]) {
      const vid = `PV-${Object.keys(voucherMap).length + 1}`;
      voucherMap[vKey] = {
        voucherKey: vKey,
        voucherId: vid,
        companyName: log.companyName,
        dateStr: log.dateString,
        items: [],
        totalCost: 0,
        totalPaid: 0,
        totalDue: 0,
        logIds: [],
      };
      vouchers.push(voucherMap[vKey]);
    }
    voucherMap[vKey].items.push(log);
    voucherMap[vKey].totalCost += (log.totalCost || 0);
    voucherMap[vKey].totalPaid += (log.paid ?? log.totalCost ?? 0);
    voucherMap[vKey].totalDue += (log.due || 0);
    voucherMap[vKey].logIds.push(log.id);
  });

  const handleDeleteVoucher = (v: any) => {
    if (!confirm(t(`Delete this purchase voucher (${v.items.length} items)?`, `এই ক্রয় ভাউচার মুছে ফেলবেন (${v.items.length}টি আইটেম)?`))) return;
    const takeBack = confirm(t('Also take these medicines back out of the stock?\n\nOK = yes, the purchase was entered by mistake\nCancel = no, keep the stock', 'স্টক থেকেও এই ওষুধগুলো কমাবেন?\n\nOK = হ্যাঁ, ক্রয়টা ভুল করে এন্ট্রি হয়েছিল\nCancel = না, স্টক যেমন আছে থাকবে'));
    dispatch(makeOp('deletePurchases', { ids: v.logIds, takeBack }));
    playSound('delete');
    addToast(t('Voucher deleted!', 'ভাউচার মুছে ফেলা হয়েছে!'), 'success');
  };

  const handlePrintVoucher = (v: any) => {
    setSelectedVoucher(v);
    setTimeout(() => window.print(), 300);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Print-only voucher */}
      {selectedVoucher && (
        <div
          className="hidden print:block fixed inset-0 z-[9999] p-6"
        >
          <div className="max-w-sm mx-auto bg-surface rounded-2xl border border-line overflow-hidden tnum">

            {/* Heading */}
            <div className="text-ink text-center px-5 pt-6 pb-5 relative overflow-hidden">
              <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-tint border border-line flex items-center justify-center font-semibold text-lg relative overflow-hidden">{pharmacyLogo && pharmacyLogo.startsWith('data:image') ? <img src={pharmacyLogo} alt="logo" className="w-full h-full object-cover" /> : pharmacyLogo}</div>
              <h3 className="font-semibold text-base relative">{pharmacyName}</h3>
              <p className="text-sm opacity-90 leading-snug mt-0.5 relative">{pharmacySlogan}</p>
              <p className="text-sm font-semibold mt-1.5 opacity-95 relative"> {pharmacyAddress}</p>
            </div>

            <div className="px-5 pb-5">
              {/* Ticket-style title pill, sits clearly below the header */}
              <div className="flex justify-center mt-3 mb-4">
                <span className="text-base font-semibold">{t("Purchase Invoice", "ক্রয় ভাউচার")}</span>
              </div>

              {/* Voucher meta info card */}
              <div className="border border-line rounded-xl p-3 mb-4 flex flex-col gap-1 text-sm">
                <div className="flex justify-between"><span className="text-ink font-semibold">{t("Voucher No:", "ভাউচার নং:")}</span><span className="font-medium text-ink">{selectedVoucher.voucherId}</span></div>
                <div className="flex justify-between"><span className="text-ink font-semibold">{t("Supplier:", "সরবরাহকারী:")}</span><span className="font-medium text-ink">{selectedVoucher.companyName}</span></div>
                <div className="flex justify-between"><span className="text-ink font-semibold">{t("Date:", "তারিখ:")}</span><span className="text-ink">{selectedVoucher.dateStr}</span></div>
              </div>

              {/* Items table */}
              <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
                <thead>
                  <tr className="text-ink">
                    <th className="py-1.5 px-2 font-medium rounded-l-lg">{t("Medicine", "ওষুধ")}</th>
                    <th className="py-1.5 px-2 tnum text-center font-medium">{t("Qty", "পরিমাণ")}</th>
                    <th className="py-1.5 px-2 tnum text-right font-medium">{t("Rate", "মূল্য")}</th>
                    <th className="py-1.5 px-2 tnum text-right font-medium rounded-r-lg">{t("Total", "মোট")}</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedVoucher.items.map((item: any, i: number) => (
                    <tr key={i} className={i % 2 === 1 ? 'bg-tint' : ''}>
                      <td className="py-1.5 px-2 border-b border-line">
                        <span className="block font-medium text-ink">{item.medicineName}</span>
                        {item.batchNo && item.batchNo !== 'N/A' && <span className="block text-sm text-ink">{t("Batch:", "ব্যাচ:")} {item.batchNo}</span>}
                        {item.expireDate && item.expireDate !== 'N/A' && <span className="block text-sm text-bad">{t("Exp:", "মেয়াদ:")} {item.expireDate}</span>}
                      </td>
                      <td className="py-1.5 px-2 tnum text-center font-medium text-ink border-b border-line">{item.quantity}</td>
                      <td className="py-1.5 px-2 tnum text-right text-mute border-b border-line">{item.unitPrice?.toFixed(2) || '-'}</td>
                      <td className="py-1.5 px-2 tnum text-right font-medium text-ink border-b border-line">{item.totalCost?.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals card */}
              <div className="border border-line rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
                <div className="flex justify-between"><span className="text-ink">{t("Total Cost:", "মোট খরচ:")}</span><span className="tnum text-ink">{selectedVoucher.totalCost.toFixed(1)} {currencySymbol}</span></div>
                <div className="flex justify-between"><span className="text-ink">{t("Paid:", "পরিশোধ:")}</span><span className="tnum text-good">{selectedVoucher.totalPaid.toFixed(1)} {currencySymbol}</span></div>

                {selectedVoucher.totalDue > 0 ? (
                  <div className="flex justify-between items-center text-ink rounded-xl px-3 py-2 mt-0.5">
                    <span className="text-sm font-semibold"><Icon name="alert" /> {t("Due", "বাকি")}</span>
                    <span className="tnum text-base font-semibold">{selectedVoucher.totalDue.toFixed(1)} {currencySymbol}</span>
                  </div>
                ) : (
                  <div className="flex justify-between items-center text-ink rounded-xl px-3 py-2 mt-0.5">
                    <span className="text-sm font-semibold">{t("Fully Paid", "সম্পূর্ণ পরিশোধিত")}</span>
                    <span className="tnum text-base font-semibold"><Icon name="check" /></span>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="text-center border-t border-line pt-3">
                <p className="text-sm text-warn mb-1.5">    </p>
                <p className="text-sm font-semibold bg-clip-text text-transparent">{t("Thank You!", "ধন্যবাদ!")}</p>
                <p className="text-sm text-mute mt-1">{pharmacyName} · {pharmacyAddress}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 rounded-xl border bg-surface border-line">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-ink">{t("Purchase History", "ক্রয়ের ইতিহাস")}</h3>
            <p className="text-sm mt-0.5 text-mute">{vouchers.length} {t("vouchers", "ভাউচার")} · {purchaseList.length} {t("items total", "টি আইটেম")}</p>
          </div>
          <div className="text-right text-sm font-medium text-ink">
            <div>{t("Total Purchased:", "মোট ক্রয়:")} <span className="tnum text-ink">{grandTotalPurchaseCost.toFixed(1)} {currencySymbol}</span></div>
            {grandTotalPurchaseDue > 0 && <div className="text-bad">{t("Total Due:", "মোট বাকি:")} <span className="tnum">{grandTotalPurchaseDue.toFixed(1)} {currencySymbol}</span></div>}
          </div>
        </div>

        {vouchers.length === 0 ? (
          <div className="p-10 text-center text-mute text-sm">{t("No purchase history yet.", "এখনো কোনো ক্রয়ের ইতিহাস নেই।")}</div>
        ) : (
          <div className="flex flex-col gap-3">
            <More list={vouchers} size={8}>{(v, vi) => (
              <div key={v.voucherKey} className="rounded-xl border overflow-hidden bg-surface border-line">
                {/* Voucher Header */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-surface border-b border-line">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold tnum px-2 py-0.5 rounded-md bg-tint text-ink whitespace-nowrap">{v.voucherId}</span>
                    <div>
                      <div className="text-sm font-semibold">{v.companyName}</div>
                      <div className="text-sm tnum text-mute">{v.dateStr}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                      <div className="text-sm font-semibold tnum text-ink">{v.totalCost.toFixed(1)} {currencySymbol}</div>
                      {v.totalDue > 0 && <div className="text-sm tnum text-bad">{t("Due:", "বাকি:")} {v.totalDue.toFixed(1)}</div>}
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => { setSelectedVoucher(v); setTimeout(() => window.print(), 300); playSound('print'); }}
                        className="btn btn-press"
                        title={t("Print Invoice", "প্রিন্ট করুন")}
                      ><Icon name="print" /></button>
                      <button
                        onClick={() => posPrintPurchaseVoucher(v)}
                        className="btn btn-press"
                        title={t("POS Print", "POS প্রিন্ট")}
                      ><Icon name="invoice" /></button>
                      {currentUserRole === "ADMIN" && (
                        <button
                          onClick={() => handleDeleteVoucher(v)}
                          className="btn btn-bad btn-press"
                          title={t("Delete Voucher", "ভাউচার মুছুন")}
                        ><Icon name="trash" /></button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Items Table */}
                <div className="overflow-x-auto max-sm:px-4">
                  <table className="w-full text-left text-sm border-collapse stack" style={{ minWidth: '500px' }}>
                    <thead>
                      <tr className="font-semibold text-sm text-mute border-b border-line">
                        <th className="px-4 py-1.5">{t("Medicine", "ওষুধ")}</th>
                        <th className="px-4 py-1.5">{t("Category", "ধরন")}</th>
                        {checkShouldRenderTabOption("batch_tracking") && <th className="px-4 py-1.5">{t("Batch", "ব্যাচ")}</th>}
                        {checkShouldRenderTabOption("expiry_tracker") && <th className="px-4 py-1.5">{t("Expiry", "মেয়াদ")}</th>}
                        <th className="px-4 py-1.5 text-center">{t("Qty", "পরিমাণ")}</th>
                        {checkShouldRenderTabOption("purchase_reports") && <th className="px-4 py-1.5 text-right">{t("Unit Price", "ইউনিট দাম")}</th>}
                        {checkShouldRenderTabOption("purchase_reports") && <th className="px-4 py-1.5 text-right">{t("Total", "মোট")}</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {v.items.map((item: any, ii: number) => (
                        <tr key={ii} className="hover:bg-tint transition-colors">
                          <td className="px-4 py-2 k-name">
                            <div className="font-medium">{item.medicineName}</div>
                            {item.genericName && item.genericName !== 'N/A' && <div className="text-sm text-mute">{item.genericName}</div>}
                          </td>
                          <td data-l={t("Category", "ধরন")} className="px-4 py-2">
                            <span className="text-sm px-1.5 py-0.5 rounded-md font-medium bg-tint text-mute">{item.category}</span>
                          </td>
                          {checkShouldRenderTabOption("batch_tracking") && <td data-l={t("Batch", "ব্যাচ")} className="px-4 py-2 tnum text-mute">{item.batchNo || '-'}</td>}
                          {checkShouldRenderTabOption("expiry_tracker") && (
                            <td data-l={t("Expiry", "মেয়াদ")} className="px-4 py-2 tnum">
                              <span className={`text-sm font-medium ${item.expireDate ? expiryLook(item.expireDate) : 'text-mute'}`}>{item.expireDate || '-'}</span>
                            </td>
                          )}
                          <td data-l={t("Qty", "পরিমাণ")} className="px-4 py-2 text-center tnum font-semibold text-ink">{item.quantity}</td>
                          {checkShouldRenderTabOption("purchase_reports") && <td data-l={t("Unit Price", "ইউনিট দাম")} className="px-4 py-2 text-right tnum text-mute">{item.unitPrice?.toFixed(2) || '-'}</td>}
                          {checkShouldRenderTabOption("purchase_reports") && <td data-l={t("Total", "মোট")} className="px-4 py-2 text-right tnum font-semibold text-ink">{item.totalCost?.toFixed(1)}</td>}
                        </tr>
                      ))}
                    </tbody>
                    {checkShouldRenderTabOption("purchase_reports") && (
                      <tfoot>
                        <tr className="font-semibold text-sm border-t border-line">
                          <td colSpan={checkShouldRenderTabOption("batch_tracking") && checkShouldRenderTabOption("expiry_tracker") ? 5 : checkShouldRenderTabOption("batch_tracking") || checkShouldRenderTabOption("expiry_tracker") ? 4 : 3} className="px-4 py-2 text-right">{t("Total:", "মোট:")}</td>
                          <td className="px-4 py-2 text-right tnum text-ink">{v.totalCost.toFixed(1)} {currencySymbol}</td>
                        </tr>
                        {v.totalDue > 0 && (
                          <tr className="text-sm bg-bad-soft">
                            <td colSpan={checkShouldRenderTabOption("batch_tracking") && checkShouldRenderTabOption("expiry_tracker") ? 5 : checkShouldRenderTabOption("batch_tracking") || checkShouldRenderTabOption("expiry_tracker") ? 4 : 3} className="px-4 py-1.5 text-right font-medium text-bad">{t("Due:", "বাকি:")}</td>
                            <td className="px-4 py-1.5 text-right tnum font-semibold text-bad">{v.totalDue.toFixed(1)} {currencySymbol}</td>
                          </tr>
                        )}
                      </tfoot>
                    )}
                  </table>
                </div>
              </div>
            )}</More>
          </div>
        )}
      </div>
    </div>
  );
}
