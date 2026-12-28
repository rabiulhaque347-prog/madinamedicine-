"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { More, PrintRows } from '../shared';
import type { Shop } from '../useShop';

export default function DueCollection({ shop }: { shop: Shop }) {
  const { t, dueCollectionLog, currencySymbol, dueCollectionSearch, posPrintReport, setDueCollectionSearch, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress } = shop;
  return (
    <div className="p-4 rounded-xl border print:p-0 print:border-none print:bg-transparent print:rounded-none bg-surface border-line">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2 print:hidden">
        <h3 className="text-base font-semibold text-ink">{t("Due Collection List", "বাকি আদায় তালিকা")}</h3>
        <div className="flex items-center gap-3">
          <div className="text-sm font-medium text-mute">
            {t("Total Collected:", "মোট আদায়:")} <span className="text-good tnum font-semibold">{dueCollectionLog.reduce((sum: number, l: any) => sum + (l.amount || 0), 0).toFixed(1)} {currencySymbol}</span>
          </div>
          <button onClick={() => window.print()} className="btn"><Icon name="print" /> {t("Print", "প্রিন্ট")}</button>
          <button onClick={() => {
            const filtered = dueCollectionSearch.trim()
              ? dueCollectionLog.filter((l: any) => (l.customerName || "").toLowerCase().includes(dueCollectionSearch.toLowerCase()) || (l.phone && l.phone.includes(dueCollectionSearch)))
              : dueCollectionLog;
            const grandCollected = filtered.reduce((s: number, l: any) => s + (l.amount || 0), 0);
            posPrintReport(
              ' ' + t("Due Collection List", "বাকি আদায় তালিকা"),
              [t("Customer", "গ্রাহক"), t("Date", "তারিখ"), t("Amount", "টাকা")],
              filtered.map((l: any) => [l.customerName, l.dateString, (l.amount || 0).toFixed(1)]),
              [{ label: t("Grand Total Collected", "সর্বমোট আদায়"), value: grandCollected.toFixed(1) + ' ' + currencySymbol, emphasize: true }]
            );
          }} className="btn"><Icon name="invoice" /> {t("POS Print", "POS প্রিন্ট")}</button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-3 print:hidden">
        <input
          type="text"
          value={dueCollectionSearch}
          onChange={e => setDueCollectionSearch(e.target.value)}
          placeholder={t("Search by name or phone...", "নাম বা নম্বর দিয়ে খুঁজুন...")}
          className="w-full"
        />
      </div>

      {dueCollectionLog.length === 0 ? (
        <div className="text-center py-12 text-mute text-sm">{t("No due collections recorded yet.", "এখনো কোনো বাকি আদায় হয়নি।")}</div>
      ) : (() => {
        const filtered = dueCollectionSearch.trim()
          ? dueCollectionLog.filter((l: any) =>
            (l.customerName || "").toLowerCase().includes(dueCollectionSearch.toLowerCase()) ||
            (l.phone && l.phone.includes(dueCollectionSearch))
          )
          : dueCollectionLog;
        const grandCollected = filtered.reduce((s: number, l: any) => s + (l.amount || 0), 0);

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
                      <th className="p-2.5">{t("Customer Name", "গ্রাহকের নাম")}</th>
                      <th className="p-2.5">{t("Phone", "ফোন")}</th>
                      <th className="p-2.5">{t("Date", "তারিখ")}</th>
                      <th className="p-2.5 text-right">{t("Amount Collected", "আদায়কৃত পরিমাণ")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    <More list={filtered} row>{(entry: any, idx: number) => (
                      <tr key={entry.id} className="hover:bg-tint transition-colors">
                        <td className="p-2.5 text-mute k-no">{idx + 1}</td>
                        <td className="p-2.5 font-semibold k-name">{entry.customerName}</td>
                        <td data-l={t("Phone", "ফোন")} className="p-2.5 tnum text-mute">{entry.phone || "N/A"}</td>
                        <td data-l={t("Date", "তারিখ")} className="p-2.5 text-mute text-sm">{entry.dateString}</td>
                        <td data-l={t("Amount Collected", "আদায়কৃত পরিমাণ")} className="p-2.5 text-right tnum font-semibold text-ink text-sm">{(entry.amount || 0).toFixed(1)} {currencySymbol}</td>
                      </tr>
                    )}</More>
                  </tbody>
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
                    <span className="text-base font-semibold">{t("Due Collection List", "বাকি আদায় তালিকা")}</span>
                  </div>

                  {/* Report meta info card */}
                  <div className="border border-line rounded-xl p-3 mb-4 flex flex-col gap-1 text-sm">
                    <div className="flex justify-between"><span className="text-good font-semibold">{t("Generated On:", "তৈরি হয়েছে:")}</span><span className="font-medium text-ink">{new Date().toLocaleDateString()}</span></div>
                    <div className="flex justify-between"><span className="text-good font-semibold">{t("Entries Listed:", "এন্ট্রি সংখ্যা:")}</span><span className="font-medium text-ink">{filtered.length}</span></div>
                  </div>

                  {/* Collections table */}
                  <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
                    <thead>
                      <tr className="text-ink">
                        <th className="py-1.5 px-2 font-medium rounded-l-lg">#</th>
                        <th className="py-1.5 px-2 font-medium">{t("Customer", "গ্রাহক")}</th>
                        <th className="py-1.5 px-2 tnum font-medium">{t("Phone", "ফোন")}</th>
                        <th className="py-1.5 px-2 font-medium">{t("Date", "তারিখ")}</th>
                        <th className="py-1.5 px-2 tnum text-right font-medium rounded-r-lg">{t("Amount", "পরিমাণ")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <PrintRows list={filtered} >{(entry: any, idx: number) => (
                        <tr key={entry.id} className={idx % 2 === 1 ? 'bg-warn-soft' : 'bg-good-soft'}>
                          <td className="py-1.5 px-2 border-b border-line text-mute">{idx + 1}</td>
                          <td className="py-1.5 px-2 border-b border-line font-medium text-ink">{entry.customerName}</td>
                          <td className="py-1.5 px-2 border-b border-line tnum text-mute">{entry.phone || "N/A"}</td>
                          <td className="py-1.5 px-2 border-b border-line text-sm text-ink">{entry.dateString}</td>
                          <td className="py-1.5 px-2 tnum text-right border-b border-line font-medium text-ink">{(entry.amount || 0).toFixed(1)} {currencySymbol}</td>
                        </tr>
                      )}</PrintRows>
                    </tbody>
                  </table>

                  {/* Totals card */}
                  <div className="border border-line rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
                    <div className="flex justify-between items-center text-ink rounded-xl px-3 py-2 mt-0.5">
                      <span className="text-sm font-semibold"><Icon name="ok" /> {t("Grand Total Collected", "সর্বমোট আদায়")}</span>
                      <span className="tnum text-base font-semibold">{grandCollected.toFixed(1)} {currencySymbol}</span>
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
