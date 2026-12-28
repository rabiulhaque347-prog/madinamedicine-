"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { AccountPage } from '../Carry';
import { r2 } from '../../../lib/accounting';
import { More, PrintRows, redIf } from '../shared';
import type { Shop } from '../useShop';

export default function CompanyPurchaseHistory({ shop }: { shop: Shop }) {
  const { t, grandTotalPurchaseCost, currencySymbol, companyPurchaseSearch, companyPurchaseSummary, posPrintReport, setCompanyPurchaseSearch, currentUserRole, setSupplierPay, setSupplierPayAmount, openEdit, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress } = shop;
  const [open, setOpen] = React.useState('');
  return (
    <div className="p-4 rounded-xl border print:p-0 print:border-none print:bg-transparent print:rounded-none bg-surface border-line">
      {open && <AccountPage shop={shop} company={open} close={() => setOpen('')} />}
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2 print:hidden">
        <h3 className="text-base font-semibold text-ink">{t("Company Purchase History", "কোম্পানি ক্রয় ইতিহাস")}</h3>
        <div className="flex items-center gap-3">
          <div className="text-sm font-medium text-mute">
            {t("Total Purchased:", "মোট ক্রয়:")} <span className="text-ink tnum font-semibold">{grandTotalPurchaseCost.toFixed(1)} {currencySymbol}</span>
          </div>
          <button onClick={() => window.print()} className="btn"><Icon name="print" /> {t("Print", "প্রিন্ট")}</button>
          <button onClick={() => {
            const filtered = companyPurchaseSearch.trim()
              ? companyPurchaseSummary.filter((c: any) => c.company.toLowerCase().includes(companyPurchaseSearch.toLowerCase()))
              : companyPurchaseSummary;
            const grandQty = filtered.reduce((s: number, c: any) => s + c.totalQty, 0);
            const grandCost = filtered.reduce((s: number, c: any) => s + c.totalCost, 0);
            const grandCount = filtered.reduce((s: number, c: any) => s + c.purchaseCount, 0);
            posPrintReport(
              ' ' + t("Company Purchase History", "কোম্পানি ক্রয় ইতিহাস"),
              [t("Company", "কোম্পানি"), t("Qty", "পরিমাণ"), t("Amount", "টাকা")],
              filtered.map((c: any) => [c.company, c.totalQty, c.totalCost.toFixed(1)]),
              [
                { label: t("Total Quantity:", "মোট পরিমাণ:"), value: String(grandQty) },
                { label: t("Total Purchases:", "মোট ক্রয় সংখ্যা:"), value: String(grandCount) },
                { label: t("Grand Total", "সর্বমোট"), value: grandCost.toFixed(1) + ' ' + currencySymbol, emphasize: true },
              ]
            );
          }} className="btn"><Icon name="invoice" /> {t("POS Print", "POS প্রিন্ট")}</button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-3 print:hidden">
        <input
          type="text"
          value={companyPurchaseSearch}
          onChange={e => setCompanyPurchaseSearch(e.target.value)}
          placeholder={t("Search by company name...", "কোম্পানির নাম দিয়ে খুঁজুন...")}
          className="w-full"
        />
      </div>

      {companyPurchaseSummary.length === 0 ? (
        <div className="text-center py-12 text-mute text-sm">{t("No purchase history yet.", "এখনো কোনো ক্রয়ের ইতিহাস নেই।")}</div>
      ) : (() => {
        const filtered = companyPurchaseSearch.trim()
          ? companyPurchaseSummary.filter((c: any) => c.company.toLowerCase().includes(companyPurchaseSearch.toLowerCase()))
          : companyPurchaseSummary;
        const grandQty = filtered.reduce((s: number, c: any) => s + c.totalQty, 0);
        const grandCost = filtered.reduce((s: number, c: any) => s + c.totalCost, 0);
        const grandCount = filtered.reduce((s: number, c: any) => s + c.purchaseCount, 0);

        return (
          <>
            {/* Screen view */}
            <div className="overflow-x-auto print:hidden">
              {filtered.length === 0 ? (
                <div className="text-center py-8 text-mute text-sm">{t("No results found.", "কোনো ফলাফল পাওয়া যায়নি।")}</div>
              ) : (
                <table className="w-full text-left text-sm border-collapse stack" style={{ minWidth: '500px' }}>
                  <thead>
                    <tr className="font-semibold text-mute border-b border-line">
                      <th className="p-2.5">#</th>
                      <th className="p-2.5">{t("Company Name", "কোম্পানির নাম")}</th>
                      <th className="p-2.5 text-right">{t("Total Quantity Purchased", "মোট ক্রয়কৃত পরিমাণ")}</th>
                      <th className="p-2.5 text-right">{t("Total Amount", "মোট টাকা")}</th>
                      <th className="p-2.5 text-center">{t("Purchases", "ক্রয় সংখ্যা")}</th>
                      {currentUserRole === "ADMIN" && <th className="p-2.5 text-right">{t("We owe", "দেনা")}</th>}
                      {currentUserRole === "ADMIN" && <th className="p-2.5"></th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    <More list={filtered} row>{(c: any, idx: number) => (
                      <tr key={c.company} className="hover:bg-tint transition-colors">
                        <td className="p-2.5 text-mute k-no">{idx + 1}</td>
                        <td className="p-2.5 font-semibold k-name">{c.company}</td>
                        <td data-l={t("Total Quantity Purchased", "মোট ক্রয়কৃত পরিমাণ")} className="p-2.5 text-right tnum text-mute">{c.totalQty} {t("pcs", "টি")}</td>
                        <td data-l={t("Total Amount", "মোট টাকা")} className="p-2.5 text-right tnum font-semibold text-ink text-sm">{c.totalCost.toFixed(1)} {currencySymbol}</td>
                        <td data-l={t("Purchases", "ক্রয় সংখ্যা")} className="p-2.5 text-center tnum text-mute">{c.purchaseCount}</td>
                        {currentUserRole === "ADMIN" && <td data-l={t("We owe", "দেনা")} className={`p-2.5 text-right tnum font-semibold ${c.totalDue > 0.005 ? 'text-bad' : 'text-mute'}`}>{c.totalDue.toFixed(1)} {currencySymbol}</td>}
                        {currentUserRole === "ADMIN" && <td className="p-2.5 text-center k-act"><div className="flex gap-1.5 justify-center"><button onClick={() => { setOpen(c.company); openEdit(() => setOpen('')); }} className="btn btn-sm"><Icon name="khata" /> {t("Account", "হিসাব")}</button>{c.totalDue > 0.005 && (
                          <button onClick={() => { setSupplierPay({ company: c.company, due: r2(c.totalDue) }); setSupplierPayAmount(String(r2(c.totalDue))); openEdit(() => setSupplierPay(null)); }} className="btn btn-primary">
                            <Icon name="expense" /> {t("Pay", "পরিশোধ")}
                          </button>
                        )}</div></td>}
                      </tr>
                    )}</More>
                  </tbody>
                  <tfoot>
                    <tr className="font-semibold text-sm border-t border-line">
                      <td colSpan={2} className="px-2.5 py-2 text-right">{t("Total:", "মোট:")}</td>
                      <td className="px-2.5 py-2 text-right tnum text-mute">{grandQty} {t("pcs", "টি")}</td>
                      <td className="px-2.5 py-2 text-right tnum text-ink">{grandCost.toFixed(1)} {currencySymbol}</td>
                      <td className="px-2.5 py-2 text-center tnum text-mute">{grandCount}</td>
                      {currentUserRole === "ADMIN" && <td className={`px-2.5 py-2 text-right tnum ${redIf(filtered.reduce((s: number, c: any) => s + c.totalDue, 0), "text-mute")}`}>{filtered.reduce((s: number, c: any) => s + c.totalDue, 0).toFixed(1)} {currencySymbol}</td>}
                      {currentUserRole === "ADMIN" && <td></td>}
                    </tr>
                  </tfoot>
                </table>
              )}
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
                    <span className="text-base font-semibold">{t("Company Purchase History", "কোম্পানি ক্রয় ইতিহাস")}</span>
                  </div>

                  {/* Report meta info card */}
                  <div className="border border-line rounded-xl p-3 mb-4 flex flex-col gap-1 text-sm">
                    <div className="flex justify-between"><span className="text-ink font-semibold">{t("Generated On:", "তৈরি হয়েছে:")}</span><span className="font-medium text-ink">{new Date().toLocaleDateString()}</span></div>
                    <div className="flex justify-between"><span className="text-ink font-semibold">{t("Companies Listed:", "কোম্পানি সংখ্যা:")}</span><span className="font-medium text-ink">{filtered.length}</span></div>
                  </div>

                  {/* Companies table */}
                  <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
                    <thead>
                      <tr className="text-ink">
                        <th className="py-1.5 px-2 font-medium rounded-l-lg">#</th>
                        <th className="py-1.5 px-2 font-medium">{t("Company Name", "কোম্পানির নাম")}</th>
                        <th className="py-1.5 px-2 tnum text-right font-medium">{t("Qty", "পরিমাণ")}</th>
                        <th className="py-1.5 px-2 tnum text-right font-medium">{t("Amount", "টাকা")}</th>
                        <th className="py-1.5 px-2 tnum text-center font-medium rounded-r-lg">{t("Purchases", "ক্রয়")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <PrintRows list={filtered} >{(c: any, idx: number) => (
                        <tr key={c.company} className={idx % 2 === 1 ? 'bg-warn-soft' : 'bg-tint'}>
                          <td className="py-1.5 px-2 border-b border-line text-mute">{idx + 1}</td>
                          <td className="py-1.5 px-2 border-b border-line font-medium text-ink">{c.company}</td>
                          <td className="py-1.5 px-2 tnum text-right border-b border-line text-mute">{c.totalQty} {t("pcs", "টি")}</td>
                          <td className="py-1.5 px-2 tnum text-right border-b border-line font-medium text-ink">{c.totalCost.toFixed(1)} {currencySymbol}</td>
                          <td className="py-1.5 px-2 tnum text-center border-b border-line font-medium text-ink">{c.purchaseCount}</td>
                        </tr>
                      )}</PrintRows>
                    </tbody>
                  </table>

                  {/* Totals card */}
                  <div className="border border-line rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
                    <div className="flex justify-between"><span className="text-ink">{t("Total Quantity:", "মোট পরিমাণ:")}</span><span className="tnum text-ink">{grandQty} {t("pcs", "টি")}</span></div>
                    <div className="flex justify-between"><span className="text-ink">{t("Total Purchases:", "মোট ক্রয় সংখ্যা:")}</span><span className="tnum text-ink">{grandCount}</span></div>
                    <div className="flex justify-between items-center text-ink rounded-xl px-3 py-2 mt-0.5">
                      <span className="text-sm font-semibold">{t("Grand Total", "সর্বমোট")}</span>
                      <span className="tnum text-base font-semibold">{grandCost.toFixed(1)} {currencySymbol}</span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="text-center border-t border-line pt-3">
                    <p className="text-sm text-warn mb-1.5">    </p>
                    <p className="text-sm font-semibold bg-clip-text text-transparent">{t("End of Report", "প্রতিবেদনের সমাপ্তি")}</p>
                    <p className="text-sm text-mute mt-1">{pharmacyName} · {pharmacyAddress}</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        );
      })()}
    </div>
  );
}
