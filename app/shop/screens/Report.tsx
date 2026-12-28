"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { StockBook } from '../Carry';
import { More, PrintRows, expiryLook } from '../shared';
import type { Shop } from '../useShop';

export default function Report({ shop }: { shop: Shop }) {
  const { t, posPrintReport, medicines, totalStockValue, currencySymbol, totalStockRetailValue, activeThreshold, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress } = shop;
  const [book, setBook] = React.useState(false);
  return (
    <div className="p-4 rounded-xl border bg-surface border-line">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2 print:hidden">
        <div>
          <h3 className="text-base font-semibold text-ink">{t("Stock Report", "স্টক রিপোর্ট")}</h3>
          <p className="text-sm mt-0.5 text-mute">{t("All medicines currently in stock with prices", "দোকানে বর্তমানে সব মালের তালিকা ও দাম")}</p>
        </div>
        <button onClick={() => window.print()} className="btn"><Icon name="print" /> {t("Print Report", "রিপোর্ট প্রিন্ট করুন")}</button>
        <button onClick={() => posPrintReport(
          ' ' + t("Stock Report", "স্টক রিপোর্ট"),
          [t("Medicine", "ওষুধ"), t("Stock", "স্টক"), t("Sell Price", "বিক্রয় মূল্য")],
          medicines.map((med: any) => [med.name, med.stock, med.price.toFixed(1)]),
          [
            { label: t("Total Items:", "মোট আইটেম:"), value: String(medicines.length) },
            { label: t("Total Stock (pcs):", "মোট স্টক (পিস):"), value: String(medicines.reduce((s: number, m: any) => s + m.stock, 0)) },
            { label: t("Buy Value:", "ক্রয় মূল্য মোট:"), value: totalStockValue.toFixed(1) + ' ' + currencySymbol },
            { label: t("Sell Value", "বিক্রয় মূল্য মোট"), value: totalStockRetailValue.toFixed(1) + ' ' + currencySymbol, emphasize: true },
          ]
        )} className="btn"><Icon name="invoice" /> {t("POS Print", "POS প্রিন্ট")}</button>
      </div>

      <div className="seg mb-4 print:!hidden" role="group">
        <button type="button" aria-pressed={!book} onClick={() => setBook(false)}>{t("Stock and prices", "স্টক ও দাম")}</button>
        <button type="button" aria-pressed={book} onClick={() => setBook(true)}>{t("Month B/F and C/F", "মাসের জের (B/F, C/F)")}</button>
      </div>
      {book && <StockBook shop={shop} />}

      {!book && <>
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 print:hidden">
        <div className="p-3 rounded-xl border text-center bg-surface border-line">
          <p className="text-sm font-medium text-ink">{t("Total Items", "মোট আইটেম")}</p>
          <p className="text-xl font-semibold text-ink">{medicines.length}</p>
        </div>
        <div className="p-3 rounded-xl border text-center bg-surface border-line">
          <p className="text-sm font-medium text-ink">{t("Total Stock (pcs)", "মোট স্টক (পিস)")}</p>
          <p className="text-xl font-semibold text-ink">{medicines.reduce((s, m) => s + m.stock, 0)}</p>
        </div>
        <div className="p-3 rounded-xl border text-center bg-surface border-line">
          <p className="text-sm font-medium text-ink">{t("Buy Value", "ক্রয় মূল্য মোট")}</p>
          <p className="text-xl font-semibold text-ink tnum">{totalStockValue.toFixed(0)} {currencySymbol}</p>
        </div>
        <div className="p-3 rounded-xl border text-center bg-surface border-line">
          <p className="text-sm font-medium text-ink">{t("Sell Value", "বিক্রয় মূল্য মোট")}</p>
          <p className="text-xl font-semibold text-ink tnum">{totalStockRetailValue.toFixed(0)} {currencySymbol}</p>
        </div>
      </div>

      {/* Full Medicine Table */}
      <div className="overflow-x-auto w-full print:hidden">
        <table className="w-full text-left text-sm border-collapse stack" style={{ minWidth: '600px' }}>
          <thead>
            <tr className="font-semibold text-mute border-b border-line">
              <th className="p-2.5">#</th>
              <th className="p-2.5">{t("Medicine Name", "ওষুধের নাম")}</th>
              <th className="p-2.5">{t("Category", "ধরন")}</th>
              <th className="p-2.5">{t("Generic", "জেনেরিক")}</th>
              <th className="p-2.5 text-center">{t("Stock", "স্টক")}</th>
              <th className="p-2.5 text-right">{t("Buy Price", "ক্রয় মূল্য")}</th>
              <th className="p-2.5 text-right">{t("Sell Price", "বিক্রয় মূল্য")}</th>
              <th className="p-2.5 text-right">{t("Buy Total", "ক্রয় মোট")}</th>
              <th className="p-2.5 text-right">{t("Sell Total", "বিক্রয় মোট")}</th>
              <th className="p-2.5">{t("Expiry", "মেয়াদ")}</th>
              <th className="p-2.5 text-center">{t("Status", "অবস্থা")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            <More list={medicines} row>{(med, idx) => {
              const isLow = med.stock <= (med.lowStockAlert || activeThreshold);
              const isExpired = new Date(med.expire) < new Date();
              return (
                <tr key={med.id} className={`transition-colors ${'hover:bg-tint'}`}>
                  <td className="p-2.5 text-mute k-no">{idx + 1}</td>
                  <td className="p-2.5 font-semibold k-name">{med.name}</td>
                  <td data-l={t("Category", "ধরন")} className="p-2.5 text-mute">{med.category}</td>
                  <td data-l={t("Generic", "জেনেরিক")} className="p-2.5 text-mute text-sm">{med.generic || '-'}</td>
                  <td data-l={t("Stock", "স্টক")} className="p-2.5 text-center tnum font-semibold">
                    <span className={med.stock <= 0 ? 'text-bad' : isLow ? 'text-warn' : 'text-ink'}>{med.stock}</span>
                  </td>
                  <td data-l={t("Buy Price", "ক্রয় মূল্য")} className="p-2.5 text-right tnum">{med.buyPrice.toFixed(1)}</td>
                  <td data-l={t("Sell Price", "বিক্রয় মূল্য")} className="p-2.5 text-right tnum font-semibold text-ink">{med.price.toFixed(1)}</td>
                  <td data-l={t("Buy Total", "ক্রয় মোট")} className="p-2.5 text-right tnum text-ink">{(med.buyPrice * med.stock).toFixed(1)}</td>
                  <td data-l={t("Sell Total", "বিক্রয় মোট")} className="p-2.5 text-right tnum text-ink">{(med.price * med.stock).toFixed(1)}</td>
                  <td data-l={t("Expiry", "মেয়াদ")} className={`p-2.5 tnum text-sm ${expiryLook(med.expire)}`}>{med.expire}</td>
                  <td data-l={t("Status", "অবস্থা")} className="p-2.5 text-center">
                    {isExpired
                      ? <span className="text-xs bg-bad-soft text-bad font-semibold px-1.5 py-0.5 rounded-md">{t("Expired", "মেয়াদ শেষ")}</span>
                      : med.stock <= 0
                        ? <span className="text-xs bg-bad-soft text-bad font-semibold px-1.5 py-0.5 rounded-md">{t("Out", "শেষ")}</span>
                      : isLow
                        ? <span className="text-xs bg-warn-soft text-warn font-semibold px-1.5 py-0.5 rounded-md"><Icon name="alert" /> {t("Low", "কম")}</span>
                        : <span className="text-xs bg-good-soft text-ink font-semibold px-1.5 py-0.5 rounded-md"><Icon name="check" /> {t("OK", "ঠিক আছে")}</span>
                    }
                  </td>
                </tr>
              );
            }}</More>
            {medicines.length === 0 && (
              <tr><td colSpan={11} className="text-center p-8 text-mute">{t("No medicines in stock.", "কোনো মাল নেই।")}</td></tr>
            )}
          </tbody>
          <tfoot>
            <tr className="font-semibold border-t border-line">
              <td colSpan={4} className="p-2.5 text-right text-sm font-semibold">{t("TOTAL", "মোট")}</td>
              <td className="p-2.5 text-center tnum font-semibold text-ink">{medicines.reduce((s, m) => s + m.stock, 0)}</td>
              <td colSpan={2}></td>
              <td className="p-2.5 text-right tnum font-semibold text-ink">{totalStockValue.toFixed(1)} {currencySymbol}</td>
              <td className="p-2.5 text-right tnum font-semibold text-ink">{totalStockRetailValue.toFixed(1)} {currencySymbol}</td>
              <td colSpan={2}></td>
            </tr>
          </tfoot>
        </table>
      </div>

      </>}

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
              <span className="text-base font-semibold">{t("Stock Report", "স্টক রিপোর্ট")}</span>
            </div>

            {/* Report meta info card */}
            <div className="border border-line rounded-xl p-3 mb-4 flex flex-col gap-1 text-sm">
              <div className="flex justify-between"><span className="text-warn font-semibold">{t("Generated On:", "তৈরি হয়েছে:")}</span><span className="font-medium text-bad">{new Date().toLocaleDateString()}</span></div>
              <div className="flex justify-between"><span className="text-warn font-semibold">{t("Total Items:", "মোট আইটেম:")}</span><span className="font-medium text-warn">{medicines.length}</span></div>
            </div>

            {/* Summary cards row */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="border border-line rounded-xl p-2.5 text-center">
                <p className="text-sm font-medium text-ink">{t("Total Stock (pcs)", "মোট স্টক (পিস)")}</p>
                <p className="text-base font-semibold text-ink">{medicines.reduce((s, m) => s + m.stock, 0)}</p>
              </div>
              <div className="border border-line rounded-xl p-2.5 text-center">
                <p className="text-sm font-medium text-warn">{t("Buy Value", "ক্রয় মূল্য মোট")}</p>
                <p className="text-base font-semibold text-warn">{totalStockValue.toFixed(0)} {currencySymbol}</p>
              </div>
            </div>

            {/* Full medicine table */}
            <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
              <thead>
                <tr className="text-ink">
                  <th className="py-1.5 px-2 font-medium rounded-l-lg">#</th>
                  <th className="py-1.5 px-2 font-medium">{t("Medicine", "ওষুধ")}</th>
                  <th className="py-1.5 px-2 font-medium">{t("Generic", "জেনেরিক")}</th>
                  <th className="py-1.5 px-2 tnum text-center font-medium">{t("Stock", "স্টক")}</th>
                  <th className="py-1.5 px-2 tnum text-right font-medium">{t("Buy", "ক্রয়")}</th>
                  <th className="py-1.5 px-2 tnum text-right font-medium">{t("Sell", "বিক্রয়")}</th>
                  <th className="py-1.5 px-2 tnum text-right font-medium rounded-r-lg">{t("Sell Total", "বিক্রয় মোট")}</th>
                </tr>
              </thead>
              <tbody>
                <PrintRows list={medicines} >{(med, idx) => {
                  const isLow = med.stock <= (med.lowStockAlert || activeThreshold);
                  const isExpired = new Date(med.expire) < new Date();
                  return (
                    <tr key={med.id} className={idx % 2 === 1 ? 'bg-warn-soft' : 'bg-warn-soft'}>
                      <td className="py-1.5 px-2 border-b border-line text-mute">{idx + 1}</td>
                      <td className="py-1.5 px-2 border-b border-line font-medium text-bad">
                        {med.name}
                        {isExpired && <span className="ml-1 text-sm bg-bad-soft text-bad font-semibold px-1 py-0.5 rounded-md">{t("Expired", "মেয়াদ শেষ")}</span>}
                        {!isExpired && isLow && <span className="ml-1 text-sm bg-warn-soft text-warn font-semibold px-1 py-0.5 rounded-md"><Icon name="alert" /> {t("Low", "কম")}</span>}
                      </td>
                      <td className="py-1.5 px-2 border-b border-line text-mute">{med.generic || '-'}</td>
                      <td className="py-1.5 px-2 tnum text-center border-b border-line font-medium">
                        <span className={med.stock <= 0 ? 'text-bad' : isLow ? 'text-warn' : 'text-ink'}>{med.stock}</span>
                      </td>
                      <td className="py-1.5 px-2 tnum text-right border-b border-line text-mute">{med.buyPrice.toFixed(1)}</td>
                      <td className="py-1.5 px-2 tnum text-right border-b border-line font-medium text-ink">{med.price.toFixed(1)}</td>
                      <td className="py-1.5 px-2 tnum text-right border-b border-line font-medium text-ink">{(med.price * med.stock).toFixed(1)}</td>
                    </tr>
                  );
                }}</PrintRows>
                {medicines.length === 0 && (
                  <tr><td colSpan={7} className="text-center p-8 text-mute">{t("No medicines in stock.", "কোনো মাল নেই।")}</td></tr>
                )}
              </tbody>
            </table>

            {/* Totals card */}
            <div className="border border-line rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
              <div className="flex justify-between"><span className="text-ink">{t("Total Stock:", "মোট স্টক:")}</span><span className="tnum text-bad">{medicines.reduce((s, m) => s + m.stock, 0)} {t("pcs", "টি")}</span></div>
              <div className="flex justify-between"><span className="text-ink">{t("Buy Value:", "ক্রয় মূল্য:")}</span><span className="tnum text-warn">{totalStockValue.toFixed(1)} {currencySymbol}</span></div>
              <div className="flex justify-between items-center text-ink rounded-xl px-3 py-2 mt-0.5">
                <span className="text-sm font-semibold">{t("Sell Value", "বিক্রয় মূল্য")}</span>
                <span className="tnum text-base font-semibold">{totalStockRetailValue.toFixed(1)} {currencySymbol}</span>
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
