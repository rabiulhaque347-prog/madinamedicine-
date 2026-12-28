"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { AccountPage } from '../Carry';
import { More, PrintRows } from '../shared';
import type { Shop } from '../useShop';

export default function DueList({ shop }: { shop: Shop }) {
  const { openNewDue, t, totalDueFromCustomers, currencySymbol, dueSearch, dueList, posPrintReport, setDueSearch, setDuePaymentModal, setDuePayAmount, setDueAdd, setDueAddAmount, setDueAddNote, openEdit, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress } = shop;
  const [open, setOpen] = React.useState<any>(null);
  const show = (due: any) => { setOpen(due); openEdit(() => setOpen(null)); };
  return (
    <div className="p-4 rounded-xl border print:p-0 print:border-none print:bg-transparent print:rounded-none bg-surface border-line">
      {open && <AccountPage shop={shop} customer={open} close={() => setOpen(null)} />}
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2 print:hidden">
        <h3 className="text-base font-semibold text-ink">{t("Customer Due List", "গ্রাহকের বাকি তালিকা")}</h3>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="text-sm font-medium text-mute">
            {t("Total Outstanding:", "মোট বাকি:")} <span className="text-bad tnum font-semibold">{totalDueFromCustomers.toFixed(1)} {currencySymbol}</span>
          </div>
          <button onClick={openNewDue} className="btn"><Icon name="plus" /> {t("New customer due", "নতুন গ্রাহকের বাকি")}</button>
          <button onClick={() => window.print()} className="btn"><Icon name="print" /> {t("Print", "প্রিন্ট")}</button>
          <button onClick={() => {
            const filtered = dueSearch.trim()
              ? dueList.filter(d => d.customerName.toLowerCase().includes(dueSearch.toLowerCase()) || (d.phone && d.phone.includes(dueSearch)))
              : dueList;
            const grandDue = filtered.reduce((s: number, d: any) => s + d.totalDue, 0);
            posPrintReport(
              ' ' + t("Customer Due List", "গ্রাহকের বাকি তালিকা"),
              [t("Customer", "গ্রাহক"), t("Phone", "ফোন"), t("Due", "বাকি")],
              filtered.map((d: any) => [d.customerName, d.phone || '', d.totalDue.toFixed(1)]),
              [{ label: t("Grand Total Due", "সর্বমোট বাকি"), value: grandDue.toFixed(1) + ' ' + currencySymbol, emphasize: true }]
            );
          }} className="btn"><Icon name="invoice" /> {t("POS Print", "POS প্রিন্ট")}</button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-3 print:hidden">
        <input
          type="text"
          value={dueSearch}
          onChange={e => setDueSearch(e.target.value)}
          placeholder={t("Search by name or phone...", "নাম বা নম্বর দিয়ে খুঁজুন...")}
          className="w-full"
        />
      </div>

      {dueList.length === 0 ? (
        <div className="text-center py-12 text-mute text-sm">{t("No outstanding dues.", "কোনো বাকি নেই।")}</div>
      ) : (() => {
        const filtered = dueSearch.trim()
          ? dueList.filter(d =>
            d.customerName.toLowerCase().includes(dueSearch.toLowerCase()) ||
            (d.phone && d.phone.includes(dueSearch))
          )
          : dueList;
        const grandDue = filtered.reduce((s: number, d: any) => s + d.totalDue, 0);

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
                      <th className="p-2.5">{t("Invoices", "রশিদ")}</th>
                      <th className="p-2.5 text-right">{t("Total Due", "মোট বাকি")}</th>
                      <th className="p-2.5 text-center">{t("Action", "কার্যক্রম")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    <More list={filtered} row>{(due, idx) => (
                      <tr key={due.id} className="hover:bg-tint transition-colors">
                        <td className="p-2.5 text-mute k-no">{idx + 1}</td>
                        <td className="p-2.5 font-semibold k-name">
                          {due.customerName}
                          <button onClick={() => { setDueAdd(due); setDueAddAmount(""); setDueAddNote(""); openEdit(() => setDueAdd(null)); }} className="btn btn-sm max-sm:ml-2 sm:mt-1.5 sm:!flex sm:w-fit whitespace-nowrap">
                            <Icon name="plus" /> {t("Add due", "বাকি যোগ")}
                          </button>
                        </td>
                        <td data-l={t("Phone", "ফোন")} className="p-2.5 tnum text-mute">{due.phone}</td>
                        <td data-l={t("Invoices", "রশিদ")} className="p-2.5 text-mute text-sm k-wide">
                          {due.invoices.map((inv: any) => (
                            <span key={inv.transactionId || inv.invoiceId} className="mr-2">{inv.invoiceId} ({inv.amount.toFixed(1)})</span>
                          ))}
                        </td>
                        <td data-l={t("Total Due", "মোট বাকি")} className="p-2.5 text-right tnum font-semibold text-bad text-sm">{due.totalDue.toFixed(1)} {currencySymbol}</td>
                        <td className="p-2.5 text-center k-act">
                          <div className="flex gap-1.5 justify-center"><button onClick={() => show(due)} className="btn btn-sm"><Icon name="khata" /> {t("Account", "হিসাব")}</button>
                          <button onClick={() => { setDuePaymentModal(due); setDuePayAmount(""); openEdit(() => setDuePaymentModal(null)); }} className="btn btn-sm">
                            <Icon name="collect" /> {t("Collect Payment", "পরিশোধ নিন")}
                          </button></div>
                        </td>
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
                    <span className="text-base font-semibold">{t("Customer Due List", "গ্রাহকের বাকি তালিকা")}</span>
                  </div>

                  {/* Report meta info card */}
                  <div className="border border-line rounded-xl p-3 mb-4 flex flex-col gap-1 text-sm">
                    <div className="flex justify-between"><span className="text-bad font-semibold">{t("Generated On:", "তৈরি হয়েছে:")}</span><span className="font-medium text-bad">{new Date().toLocaleDateString()}</span></div>
                    <div className="flex justify-between"><span className="text-bad font-semibold">{t("Customers Listed:", "গ্রাহক সংখ্যা:")}</span><span className="font-medium text-warn">{filtered.length}</span></div>
                  </div>

                  {/* Due table */}
                  <table className="w-full text-left border-collapse mb-4 text-sm overflow-hidden rounded-xl">
                    <thead>
                      <tr className="text-ink">
                        <th className="py-1.5 px-2 font-medium rounded-l-lg">#</th>
                        <th className="py-1.5 px-2 font-medium">{t("Customer", "গ্রাহক")}</th>
                        <th className="py-1.5 px-2 tnum font-medium">{t("Phone", "ফোন")}</th>
                        <th className="py-1.5 px-2 font-medium">{t("Invoices", "রশিদ")}</th>
                        <th className="py-1.5 px-2 tnum text-right font-medium rounded-r-lg">{t("Total Due", "মোট বাকি")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <PrintRows list={filtered} >{(due: any, idx: number) => (
                        <tr key={due.id} className={idx % 2 === 1 ? 'bg-warn-soft' : 'bg-bad-soft'}>
                          <td className="py-1.5 px-2 border-b border-line text-mute">{idx + 1}</td>
                          <td className="py-1.5 px-2 border-b border-line font-medium text-bad">{due.customerName}</td>
                          <td className="py-1.5 px-2 border-b border-line tnum text-mute">{due.phone}</td>
                          <td className="py-1.5 px-2 border-b border-line text-sm text-ink">
                            {due.invoices.map((inv: any) => (
                              <span key={inv.transactionId || inv.invoiceId} className="mr-2">{inv.invoiceId} ({inv.amount.toFixed(1)})</span>
                            ))}
                          </td>
                          <td className="py-1.5 px-2 tnum text-right border-b border-line font-medium text-bad">{due.totalDue.toFixed(1)} {currencySymbol}</td>
                        </tr>
                      )}</PrintRows>
                    </tbody>
                  </table>

                  {/* Totals card */}
                  <div className="border border-line rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
                    <div className="flex justify-between items-center text-ink rounded-xl px-3 py-2 mt-0.5">
                      <span className="text-sm font-semibold"><Icon name="alert" /> {t("Grand Total Due", "সর্বমোট বাকি")}</span>
                      <span className="tnum text-base font-semibold">{grandDue.toFixed(1)} {currencySymbol}</span>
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
