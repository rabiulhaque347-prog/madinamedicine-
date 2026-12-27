"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { dispatch } from '../../../lib/store';
import { makeOp } from '../../../lib/accounting';
import { More } from '../shared';
import type { Shop } from '../useShop';

export default function PurchaseHistory({ shop }: { shop: Shop }) {
  const { purchaseList, t, playSound, addToast, setSelectedVoucher, selectedVoucher, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress, currencySymbol, isDarkMode, grandTotalPurchaseCost, grandTotalPurchaseDue, posPrintPurchaseVoucher, currentUserRole, checkShouldRenderTabOption } = shop;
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
    addToast(t('✅ Voucher deleted!', '✅ ভাউচার মুছে ফেলা হয়েছে!'), 'success');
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
          style={{ background: 'linear-gradient(160deg,#fdf4ff,#eef2ff 45%,#ecfeff)', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact', colorAdjust: 'exact' }}
        >
          <div className="max-w-sm mx-auto bg-white rounded-2xl border-2 border-violet-300 overflow-hidden font-mono shadow-sm">

            {/* Branded gradient header */}
            <div className="bg-gradient-to-br from-fuchsia-600 via-violet-600 to-indigo-600 text-white text-center px-5 pt-6 pb-5 relative overflow-hidden">
              <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-amber-400/30"></div>
              <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-indigo-300/25"></div>
              <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-white/20 border border-white/50 flex items-center justify-center font-black text-lg relative overflow-hidden">{pharmacyLogo && pharmacyLogo.startsWith('data:image') ? <img src={pharmacyLogo} alt="logo" className="w-full h-full object-cover" /> : pharmacyLogo}</div>
              <h3 className="font-black text-base uppercase tracking-wide relative">{pharmacyName}</h3>
              <p className="text-sm opacity-90 leading-snug mt-0.5 relative">{pharmacySlogan}</p>
              <p className="text-sm font-semibold mt-1.5 opacity-95 relative">📍 {pharmacyAddress}</p>
            </div>

            <div className="px-5 pb-5" style={{ background: 'linear-gradient(180deg,#fff7ed,#ffffff 30%)' }}>
              {/* Ticket-style title pill, sits clearly below the header */}
              <div className="flex justify-center mt-3 mb-4">
                <span className="bg-slate-900 text-amber-300 text-sm font-black px-4 py-2 rounded-full uppercase tracking-wide shadow-sm border-2 border-amber-400 whitespace-nowrap">📦 {t("Purchase Invoice", "ক্রয় ভাউচার")}</span>
              </div>

              {/* Voucher meta info card */}
              <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border-2 border-violet-200 rounded-xl p-3 mb-4 flex flex-col gap-1 text-sm">
                <div className="flex justify-between"><span className="text-violet-500 font-semibold">{t("Voucher No:", "ভাউচার নং:")}</span><span className="font-bold text-fuchsia-600">{selectedVoucher.voucherId}</span></div>
                <div className="flex justify-between"><span className="text-violet-500 font-semibold">{t("Supplier:", "সরবরাহকারী:")}</span><span className="font-bold text-indigo-700">{selectedVoucher.companyName}</span></div>
                <div className="flex justify-between"><span className="text-violet-500 font-semibold">{t("Date:", "তারিখ:")}</span><span className="text-slate-700">{selectedVoucher.dateStr}</span></div>
              </div>

              {/* Items table */}
              <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
                <thead>
                  <tr className="bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white">
                    <th className="py-1.5 px-2 font-bold rounded-l-lg">{t("Medicine", "ওষুধ")}</th>
                    <th className="py-1.5 px-2 font-mono text-center font-bold">{t("Qty", "পরিমাণ")}</th>
                    <th className="py-1.5 px-2 font-mono text-right font-bold">{t("Rate", "মূল্য")}</th>
                    <th className="py-1.5 px-2 font-mono text-right font-bold rounded-r-lg">{t("Total", "মোট")}</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedVoucher.items.map((item: any, i: number) => (
                    <tr key={i} className={i % 2 === 1 ? 'bg-amber-50' : 'bg-indigo-50/60'}>
                      <td className="py-1.5 px-2 border-b border-violet-100">
                        <span className="block font-bold text-indigo-800">{item.medicineName}</span>
                        {item.batchNo && item.batchNo !== 'N/A' && <span className="block text-sm text-fuchsia-500 italic">{t("Batch:", "ব্যাচ:")} {item.batchNo}</span>}
                        {item.expireDate && item.expireDate !== 'N/A' && <span className="block text-sm text-rose-500 italic">{t("Exp:", "মেয়াদ:")} {item.expireDate}</span>}
                      </td>
                      <td className="py-1.5 px-2 font-mono text-center font-bold text-violet-700 border-b border-violet-100">{item.quantity}</td>
                      <td className="py-1.5 px-2 font-mono text-right text-slate-600 border-b border-violet-100">{item.unitPrice?.toFixed(2) || '-'}</td>
                      <td className="py-1.5 px-2 font-mono text-right font-bold text-emerald-600 border-b border-violet-100">{item.totalCost?.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals card */}
              <div className="bg-gradient-to-br from-sky-50 to-indigo-50 border-2 border-indigo-200 rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
                <div className="flex justify-between"><span className="text-sky-500">{t("Total Cost:", "মোট খরচ:")}</span><span className="font-mono text-indigo-700">{selectedVoucher.totalCost.toFixed(1)} {currencySymbol}</span></div>
                <div className="flex justify-between"><span className="text-sky-500">{t("Paid:", "পরিশোধ:")}</span><span className="font-mono text-emerald-600">{selectedVoucher.totalPaid.toFixed(1)} {currencySymbol}</span></div>

                {selectedVoucher.totalDue > 0 ? (
                  <div className="flex justify-between items-center bg-gradient-to-r from-rose-600 to-red-500 text-white rounded-xl px-3 py-2 mt-0.5 shadow-sm">
                    <span className="uppercase text-sm font-black tracking-wide">⚠️ {t("Due", "বাকি")}</span>
                    <span className="font-mono text-base font-black">{selectedVoucher.totalDue.toFixed(1)} {currencySymbol}</span>
                  </div>
                ) : (
                  <div className="flex justify-between items-center bg-gradient-to-r from-emerald-600 to-indigo-500 text-white rounded-xl px-3 py-2 mt-0.5 shadow-sm">
                    <span className="uppercase text-sm font-black tracking-wide">{t("Fully Paid", "সম্পূর্ণ পরিশোধিত")}</span>
                    <span className="font-mono text-base font-black">✓</span>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="text-center border-t-2 border-dashed border-violet-300 pt-3">
                <p className="text-sm tracking-[0.3em] text-amber-400 mb-1.5">✦ ✦ ✦ ✦ ✦</p>
                <p className="text-sm font-black uppercase tracking-tight bg-gradient-to-r from-fuchsia-600 to-indigo-600 bg-clip-text text-transparent">{t("Thank You!", "ধন্যবাদ!")}</p>
                <p className="text-sm text-slate-400 mt-1">{pharmacyName} · {pharmacyAddress}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={`ccard cc-violet p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500">📋 {t("Purchase History", "ক্রয়ের ইতিহাস")}</h3>
            <p className={`text-sm mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{vouchers.length} {t("vouchers", "ভাউচার")} · {purchaseList.length} {t("items total", "টি আইটেম")}</p>
          </div>
          <div className={`text-right text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
            <div>{t("Total Purchased:", "মোট ক্রয়:")} <span className="font-mono text-indigo-500">{grandTotalPurchaseCost.toFixed(1)} {currencySymbol}</span></div>
            {grandTotalPurchaseDue > 0 && <div className="text-red-400">{t("Total Due:", "মোট বাকি:")} <span className="font-mono">{grandTotalPurchaseDue.toFixed(1)} {currencySymbol}</span></div>}
          </div>
        </div>

        {vouchers.length === 0 ? (
          <div className="p-10 text-center text-slate-400 italic text-sm">{t("No purchase history yet.", "এখনো কোনো ক্রয়ের ইতিহাস নেই।")}</div>
        ) : (
          <div className="flex flex-col gap-3">
            <More list={vouchers} size={8}>{(v, vi) => (
              <div key={v.voucherKey} className={`rounded-xl border overflow-hidden ${isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                {/* Voucher Header */}
                <div className={`flex items-center justify-between px-4 py-2.5 ${isDarkMode ? 'bg-slate-800 border-b border-slate-700' : 'bg-white border-b border-slate-200'}`}>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-black font-mono px-2 py-0.5 rounded ${isDarkMode ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>{v.voucherId}</span>
                    <div>
                      <div className="text-sm font-black">{v.companyName}</div>
                      <div className={`text-sm font-mono ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{v.dateStr}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                      <div className="text-sm font-black font-mono text-indigo-500">{v.totalCost.toFixed(1)} {currencySymbol}</div>
                      {v.totalDue > 0 && <div className="text-sm font-mono text-red-400">{t("Due:", "বাকি:")} {v.totalDue.toFixed(1)}</div>}
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => { setSelectedVoucher(v); setTimeout(() => window.print(), 300); playSound('print'); }}
                        className={`p-1.5 rounded-xl text-sm font-bold transition btn-press ${isDarkMode ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-white' : 'bg-blue-50 text-blue-500 hover:bg-blue-500 hover:text-white'}`}
                        title={t("Print Invoice", "প্রিন্ট করুন")}
                      >🖨️</button>
                      <button
                        onClick={() => posPrintPurchaseVoucher(v)}
                        className={`p-1.5 rounded-xl text-sm font-bold transition btn-press ${isDarkMode ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500 hover:text-white' : 'bg-amber-50 text-amber-600 hover:bg-amber-500 hover:text-white'}`}
                        title={t("POS Print", "POS প্রিন্ট")}
                      >🧾</button>
                      {currentUserRole === "ADMIN" && (
                        <button
                          onClick={() => handleDeleteVoucher(v)}
                          className={`p-1.5 rounded-xl text-sm font-bold transition btn-press ${isDarkMode ? 'bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-500 hover:bg-red-500 hover:text-white'}`}
                          title={t("Delete Voucher", "ভাউচার মুছুন")}
                        >🗑️</button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Items Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse" style={{ minWidth: '500px' }}>
                    <thead>
                      <tr className={`font-black text-sm uppercase tracking-wider ${isDarkMode ? 'text-slate-500 border-b border-slate-700/50' : 'text-slate-400 border-b border-slate-200'}`}>
                        <th className="px-4 py-1.5">{t("Medicine", "ওষুধ")}</th>
                        <th className="px-4 py-1.5">{t("Category", "ধরন")}</th>
                        {checkShouldRenderTabOption("batch_tracking") && <th className="px-4 py-1.5">{t("Batch", "ব্যাচ")}</th>}
                        {checkShouldRenderTabOption("expiry_tracker") && <th className="px-4 py-1.5">{t("Expiry", "মেয়াদ")}</th>}
                        <th className="px-4 py-1.5 text-center">{t("Qty", "পরিমাণ")}</th>
                        {checkShouldRenderTabOption("purchase_reports") && <th className="px-4 py-1.5 text-right">{t("Unit Price", "ইউনিট দাম")}</th>}
                        {checkShouldRenderTabOption("purchase_reports") && <th className="px-4 py-1.5 text-right">{t("Total", "মোট")}</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/10">
                      {v.items.map((item: any, ii: number) => (
                        <tr key={ii} className="hover:bg-slate-500/5 transition-colors">
                          <td className="px-4 py-2">
                            <div className="font-bold">{item.medicineName}</div>
                            {item.genericName && item.genericName !== 'N/A' && <div className={`text-sm italic ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{item.genericName}</div>}
                          </td>
                          <td className="px-4 py-2">
                            <span className={`text-sm px-1.5 py-0.5 rounded font-bold ${isDarkMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{item.category}</span>
                          </td>
                          {checkShouldRenderTabOption("batch_tracking") && <td className="px-4 py-2 font-mono text-slate-400">{item.batchNo || '-'}</td>}
                          {checkShouldRenderTabOption("expiry_tracker") && (
                            <td className="px-4 py-2 font-mono">
                              <span className={`text-sm font-bold ${new Date(item.expireDate) < new Date() ? 'text-red-400' : 'text-slate-400'}`}>{item.expireDate || '-'}</span>
                            </td>
                          )}
                          <td className="px-4 py-2 text-center font-mono font-black text-blue-400">{item.quantity}</td>
                          {checkShouldRenderTabOption("purchase_reports") && <td className="px-4 py-2 text-right font-mono text-slate-400">{item.unitPrice?.toFixed(2) || '-'}</td>}
                          {checkShouldRenderTabOption("purchase_reports") && <td className="px-4 py-2 text-right font-mono font-black text-indigo-500">{item.totalCost?.toFixed(1)}</td>}
                        </tr>
                      ))}
                    </tbody>
                    {checkShouldRenderTabOption("purchase_reports") && (
                      <tfoot>
                        <tr className={`font-black text-sm border-t-2 ${isDarkMode ? 'border-slate-600 bg-slate-900/40' : 'border-slate-300 bg-slate-100'}`}>
                          <td colSpan={checkShouldRenderTabOption("batch_tracking") && checkShouldRenderTabOption("expiry_tracker") ? 5 : checkShouldRenderTabOption("batch_tracking") || checkShouldRenderTabOption("expiry_tracker") ? 4 : 3} className="px-4 py-2 text-right uppercase">{t("Total:", "মোট:")}</td>
                          <td className="px-4 py-2 text-right font-mono text-indigo-500">{v.totalCost.toFixed(1)} {currencySymbol}</td>
                        </tr>
                        {v.totalDue > 0 && (
                          <tr className={`text-sm ${isDarkMode ? 'bg-red-500/5' : 'bg-red-50'}`}>
                            <td colSpan={checkShouldRenderTabOption("batch_tracking") && checkShouldRenderTabOption("expiry_tracker") ? 5 : checkShouldRenderTabOption("batch_tracking") || checkShouldRenderTabOption("expiry_tracker") ? 4 : 3} className="px-4 py-1.5 text-right font-bold text-red-400">{t("Due:", "বাকি:")}</td>
                            <td className="px-4 py-1.5 text-right font-mono font-black text-red-500">{v.totalDue.toFixed(1)} {currencySymbol}</td>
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
