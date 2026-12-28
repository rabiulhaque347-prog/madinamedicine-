"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { CashBox, boxLines } from '../Carry';
import { boxOf } from '../../../lib/carry';
import { shopDay } from '../../../lib/accounting';
import { DRAWER_LINES, redIf, redIfMinus } from '../shared';
import type { Shop } from '../useShop';

export default function ClosingReport({ shop }: { shop: Shop }) {
  const { cashLedger, t, computedDailyCashInHand: cashToday, posShopHeader, computedDailySalesAmount, currencySymbol, computedDailyDue, computedDailyProfitAmount, computedDailyBkash, computedDailyDiscount, computedDailyDueCollection, computedDailyExpense, posShopFooter, posPrint, checkShouldRenderTabOption, drawerToday, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress } = shop;
  const box = React.useMemo(() => boxOf(cashLedger, shopDay(), shopDay()), [cashLedger]);
  // Until the money was counted once, only what came in and went out today is known.
  const computedDailyCashInHand = box ? box.cf : cashToday;
  const drawer = box ? boxLines(box, t).slice(0, -1) : DRAWER_LINES.filter(([type]) => type !== 'BOX_MOVE' || drawerToday[type]).map(([type, en, bn]) => ({ label: t(en, bn), value: drawerToday[type] || 0, strong: false }));
  return (
    <div className="flex flex-col gap-4">
    {checkShouldRenderTabOption("cash_box") && <CashBox shop={shop} />}
    {checkShouldRenderTabOption("closing_report") && (
    <div className="p-4 rounded-xl border bg-surface border-line">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2 print:hidden">
        <div>
          <h3 className="text-base font-semibold text-ink">{t("Daily Closing Report", "দৈনিক ক্লোজিং রিপোর্ট")}</h3>
          <p className="text-sm mt-0.5 text-mute">{t("Today's full business summary", "আজকের সম্পূর্ণ ব্যবসার হিসাব")}</p>
        </div>
        <button onClick={() => window.print()} className="btn print:hidden"><Icon name="print" /> {t("Print", "প্রিন্ট")}</button>
        <button onClick={() => {
          const cashInHand = computedDailyCashInHand;
          const body = `
            ${posShopHeader(' ' + t('Daily Closing Report', 'দৈনিক ক্লোজিং রিপোর্ট'))}
            <div class="sm" style="margin-bottom:4px;">
              <div class="row"><span>${t('Date:', 'তারিখ:')}</span><span class="bold">${new Date().toLocaleDateString()}</span></div>
            </div>
            <div class="line"></div>
            <div class="sm">
              <div class="row"><span>${t('Total Sales:', 'মোট বিক্রয়:')}</span><span>${computedDailySalesAmount.toFixed(1)} ${currencySymbol}</span></div>
              <div class="row"><span>${t('Cash Received:', 'নগদ পেয়েছি:')}</span><span>${(computedDailySalesAmount - computedDailyDue).toFixed(1)} ${currencySymbol}</span></div>
              <div class="row"><span>${t("Today's Profit:", 'আজকের লাভ:')}</span><span>${computedDailyProfitAmount.toFixed(1)} ${currencySymbol}</span></div>
              <div class="row"><span>${t("Today's Due:", 'আজকের বাকি:')}</span><span>${computedDailyDue.toFixed(1)} ${currencySymbol}</span></div>
              <div class="row"><span>${t('bKash/Nagad:', 'বিকাশ/নগদ:')}</span><span>${computedDailyBkash.toFixed(1)} ${currencySymbol}</span></div>
              <div class="row"><span>${t('Discount Given:', 'ছাড় দিয়েছি:')}</span><span>${computedDailyDiscount.toFixed(1)} ${currencySymbol}</span></div>
              <div class="row"><span>${t('Due Collected Today:', 'আজ বাকি আদায়:')}</span><span>${computedDailyDueCollection.toFixed(1)} ${currencySymbol}</span></div>
              <div class="row"><span>${t("Today's Expense:", 'আজকের খরচ:')}</span><span>${computedDailyExpense.toFixed(1)} ${currencySymbol}</span></div>
            </div>
            <div class="line"></div>
            <div class="sm">
              ${drawer.map(x => `<div class="row"><span>${x.label}</span><span>${x.value.toFixed(1)} ${currencySymbol}</span></div>`).join('')}
              <div class="row bold" style="font-size:12px;"><span>${box ? t('Cash in Hand (C/F):', 'মোট নগদ হাতে (C/F):') : t('Cash of today only:', 'শুধু আজকের নগদ:')}</span><span>${cashInHand.toFixed(1)} ${currencySymbol}</span></div>
              <div class="row"><span>${t('Net Profit Today:', 'আজকের নিট লাভ:')}</span><span>${(computedDailyProfitAmount - computedDailyExpense).toFixed(1)} ${currencySymbol}</span></div>
            </div>
            ${posShopFooter(t('End of Report', 'প্রতিবেদনের সমাপ্তি'))}
          `;
          posPrint(t('Daily Closing Report', 'দৈনিক ক্লোজিং রিপোর্ট'), body);
        }} className="btn print:hidden"><Icon name="invoice" /> {t("POS Print", "POS প্রিন্ট")}</button>
      </div>

      {/* Date Badge */}
      <div className="text-center mb-4 py-2 rounded-xl font-medium text-sm print:hidden bg-tint text-ink border border-line">
        <Icon name="calendar" /> {new Date().toLocaleDateString('bn-BD', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4 print:hidden">
        {checkShouldRenderTabOption("closing_total_sales") && (
          <div className="p-4 rounded-xl border bg-surface border-line flex flex-col-reverse">
            <div className="text-lg font-semibold text-ink tnum">{computedDailySalesAmount.toFixed(0)} {currencySymbol}</div>
            <div className="text-mute">{t("Total Sales", "মোট বিক্রয়")}</div>
          </div>
        )}
        {checkShouldRenderTabOption("closing_cash_received") && (
          <div className="p-4 rounded-xl border bg-surface border-line flex flex-col-reverse">
            <div className="text-lg font-semibold text-ink tnum">{(computedDailySalesAmount - computedDailyDue).toFixed(0)} {currencySymbol}</div>
            <div className="text-mute">{t("Cash Received", "নগদ পেয়েছি")}</div>
          </div>
        )}
        {checkShouldRenderTabOption("closing_profit") && (
          <div className="p-4 rounded-xl border bg-surface border-line flex flex-col-reverse">
            <div className="text-lg font-semibold text-ink tnum">{computedDailyProfitAmount.toFixed(0)} {currencySymbol}</div>
            <div className="text-mute">{t("Today's Profit", "আজকের লাভ")}</div>
          </div>
        )}
        {checkShouldRenderTabOption("closing_due") && (
          <div className="p-4 rounded-xl border bg-surface border-line flex flex-col-reverse">
            <div className={`text-lg font-semibold tnum ${redIf(computedDailyDue)}`}>{computedDailyDue.toFixed(0)} {currencySymbol}</div>
            <div className="text-mute">{t("Today's Due", "আজকের বাকি")}</div>
          </div>
        )}
        {checkShouldRenderTabOption("closing_bkash") && (
          <div className="p-4 rounded-xl border bg-surface border-line flex flex-col-reverse">
            <div className="text-lg font-semibold text-ink tnum">{computedDailyBkash.toFixed(0)} {currencySymbol}</div>
            <div className="text-mute">{t("bKash/Nagad", "বিকাশ/নগদ")}</div>
          </div>
        )}
        {checkShouldRenderTabOption("closing_discount") && (
          <div className="p-4 rounded-xl border bg-surface border-line flex flex-col-reverse">
            <div className="text-lg font-semibold text-ink tnum">{computedDailyDiscount.toFixed(0)} {currencySymbol}</div>
            <div className="text-mute">{t("Discount Given", "ছাড় দিয়েছি")}</div>
          </div>
        )}
        <div className="p-4 rounded-xl border bg-surface border-line flex flex-col-reverse">
          <div className={`text-lg font-semibold tnum ${redIf(computedDailyExpense)}`}>{computedDailyExpense.toFixed(0)} {currencySymbol}</div>
          <div className="text-mute">{t("Today's Expense", "আজকের খরচ")}</div>
        </div>
        <div className="p-4 rounded-xl border bg-surface border-line flex flex-col-reverse">
          <div className={`text-lg font-semibold tnum ${redIfMinus(computedDailyProfitAmount - computedDailyExpense)}`}>{(computedDailyProfitAmount - computedDailyExpense).toFixed(0)} {currencySymbol}</div>
          <div className="text-mute">{t("Net Profit", "নিট লাভ")}</div>
        </div>
      </div>

      {/* Due Collection */}
      {checkShouldRenderTabOption("closing_due_collection") && computedDailyDueCollection > 0 && (
        <div className="p-4 rounded-xl border mb-4 flex flex-col-reverse print:hidden bg-surface border-line">
          <div className="text-lg font-semibold text-ink tnum">{computedDailyDueCollection.toFixed(0)} {currencySymbol}</div>
          <div className="text-mute">{t("Due Collected Today", "আজ বাকি আদায়")}</div>
        </div>
      )}

      {/* Final Summary Box */}
      {checkShouldRenderTabOption("closing_final_summary") && (
        <div className="p-4 rounded-xl border print:hidden bg-surface border-line">
          <h4 className="text-sm font-semibold text-ink mb-3">{t("End of Day Summary", "দিনের শেষ হিসাব")}</h4>
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-mute">{t("Total Sales:", "মোট বিক্রয়:")}</span>
              <span className="font-semibold tnum text-ink">{computedDailySalesAmount.toFixed(1)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mute">{t("Discount:", "ছাড়:")}</span>
              <span className="font-medium tnum text-ink">{computedDailyDiscount.toFixed(1)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mute">{t("Due Created:", "নতুন বাকি:")}</span>
              <span className={`font-medium tnum ${redIf(computedDailyDue)}`}>{computedDailyDue > 0 ? "- " : ""}{computedDailyDue.toFixed(1)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mute">{t("Due Collected:", "বাকি আদায়:")}</span>
              <span className="font-medium tnum text-ink">+ {computedDailyDueCollection.toFixed(1)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mute">{t("Expense:", "খরচ:")}</span>
              <span className={`font-medium tnum ${redIf(computedDailyExpense)}`}>{computedDailyExpense > 0 ? "- " : ""}{computedDailyExpense.toFixed(1)} {currencySymbol}</span>
            </div>
            <div className="mt-1 pt-2 border-t flex flex-col gap-1 border-line">
              <span className="text-sm font-semibold text-ink">{t("Cash drawer today", "আজকের ক্যাশ বাক্স")}</span>
              {drawer.map(x => (
                <div key={x.label} className="flex justify-between">
                  <span className={x.value < 0 ? 'text-bad' : x.strong ? 'font-semibold' : 'text-mute'}>{x.label}</span>
                  <span className={`font-medium tnum ${redIfMinus(x.value)}`}>{x.value.toFixed(1)} {currencySymbol}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between pt-2 border-t font-semibold text-base border-line">
              <span className="text-ink"><Icon name="cash" /> {box ? t("Cash in Hand (C/F):", "মোট নগদ হাতে (C/F):") : t("Cash of today only (box not counted yet):", "শুধু আজকের নগদ (বাক্স এখনো গোনা হয়নি):")}</span>
              <span className="tnum text-ink">{computedDailyCashInHand.toFixed(1)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between font-medium text-sm text-mute">
              <span>{t("Net Profit Today:", "আজকের নিট লাভ:")}</span>
              <span className="tnum text-ink font-semibold">{(computedDailyProfitAmount - computedDailyExpense).toFixed(1)} {currencySymbol}</span>
            </div>
          </div>
        </div>
      )}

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
              <span className="text-base font-semibold">{t("Daily Closing Report", "দৈনিক ক্লোজিং রিপোর্ট")}</span>
            </div>

            {/* Date info card */}
            <div className="border border-line rounded-xl p-3 mb-4 text-center">
              <span className="font-medium text-ink text-sm"><Icon name="calendar" /> {new Date().toLocaleDateString('bn-BD', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            {/* Summary cards grid */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {checkShouldRenderTabOption("closing_total_sales") && (
                <div className="border border-line rounded-xl p-2.5 text-center">
                  <div className="text-base font-semibold text-good">{computedDailySalesAmount.toFixed(0)} {currencySymbol}</div>
                  <div className="text-sm font-medium text-good mt-0.5"><Icon name="collect" /> {t("Total Sales", "মোট বিক্রয়")}</div>
                </div>
              )}
              {checkShouldRenderTabOption("closing_cash_received") && (
                <div className="border border-line rounded-xl p-2.5 text-center">
                  <div className="text-base font-semibold text-ink">{(computedDailySalesAmount - computedDailyDue).toFixed(0)} {currencySymbol}</div>
                  <div className="text-sm font-medium text-ink mt-0.5"><Icon name="ok" /> {t("Cash Received", "নগদ পেয়েছি")}</div>
                </div>
              )}
              {checkShouldRenderTabOption("closing_profit") && (
                <div className="border border-line rounded-xl p-2.5 text-center">
                  <div className="text-base font-semibold text-ink">{computedDailyProfitAmount.toFixed(0)} {currencySymbol}</div>
                  <div className="text-sm font-medium text-ink mt-0.5"><Icon name="trendUp" /> {t("Today's Profit", "আজকের লাভ")}</div>
                </div>
              )}
              {checkShouldRenderTabOption("closing_due") && (
                <div className="border border-line rounded-xl p-2.5 text-center">
                  <div className="text-base font-semibold text-bad">{computedDailyDue.toFixed(0)} {currencySymbol}</div>
                  <div className="text-sm font-medium text-bad mt-0.5"><Icon name="alert" /> {t("Today's Due", "আজকের বাকি")}</div>
                </div>
              )}
              {checkShouldRenderTabOption("closing_bkash") && (
                <div className="border border-line rounded-xl p-2.5 text-center">
                  <div className="text-base font-semibold text-ink">{computedDailyBkash.toFixed(0)} {currencySymbol}</div>
                  <div className="text-sm font-medium text-ink mt-0.5"><Icon name="smartphone" /> {t("bKash/Nagad", "বিকাশ/নগদ")}</div>
                </div>
              )}
              {checkShouldRenderTabOption("closing_discount") && (
                <div className="border border-line rounded-xl p-2.5 text-center">
                  <div className="text-base font-semibold text-warn">{computedDailyDiscount.toFixed(0)} {currencySymbol}</div>
                  <div className="text-sm font-medium text-warn mt-0.5"><Icon name="tag" /> {t("Discount Given", "ছাড় দিয়েছি")}</div>
                </div>
              )}
              <div className="border border-line rounded-xl p-2.5 text-center">
                <div className="text-base font-semibold text-bad">{computedDailyExpense.toFixed(0)} {currencySymbol}</div>
                <div className="text-sm font-medium text-bad mt-0.5"><Icon name="expense" /> {t("Today's Expense", "আজকের খরচ")}</div>
              </div>
            </div>

            {/* Due collection */}
            {checkShouldRenderTabOption("closing_due_collection") && computedDailyDueCollection > 0 && (
              <div className="border border-line rounded-xl p-3 mb-4 text-center">
                <div className="text-base font-semibold text-ink">{computedDailyDueCollection.toFixed(0)} {currencySymbol}</div>
                <div className="text-sm font-medium text-ink mt-0.5"><Icon name="cash" /> {t("Due Collected Today", "আজ বাকি আদায়")}</div>
              </div>
            )}

            {/* Final summary card */}
            {checkShouldRenderTabOption("closing_final_summary") && (
              <div className="border border-line rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
                <h4 className="text-sm font-semibold text-ink mb-1 text-center">{t("End of Day Summary", "দিনের শেষ হিসাব")}</h4>
                <div className="flex justify-between"><span className="text-ink">{t("Total Sales:", "মোট বিক্রয়:")}</span><span className="tnum text-good">{computedDailySalesAmount.toFixed(1)} {currencySymbol}</span></div>
                <div className="flex justify-between"><span className="text-ink">{t("Discount:", "ছাড়:")}</span><span className="tnum text-warn">{computedDailyDiscount.toFixed(1)} {currencySymbol}</span></div>
                <div className="flex justify-between"><span className="text-ink">{t("Due Created:", "নতুন বাকি:")}</span><span className="tnum text-bad">- {computedDailyDue.toFixed(1)} {currencySymbol}</span></div>
                <div className="flex justify-between"><span className="text-ink">{t("Due Collected:", "বাকি আদায়:")}</span><span className="tnum text-ink">+ {computedDailyDueCollection.toFixed(1)} {currencySymbol}</span></div>
                <div className="flex justify-between"><span className="text-ink">{t("Expense:", "খরচ:")}</span><span className="tnum text-bad">- {computedDailyExpense.toFixed(1)} {currencySymbol}</span></div>
                <div className="border-t border-line mt-1 pt-1" />
                {drawer.map(x => (
                  <div key={x.label} className="flex justify-between"><span className="text-ink">{x.label}</span><span className={`tnum ${redIfMinus(x.value)}`}>{x.value.toFixed(1)} {currencySymbol}</span></div>
                ))}
                <div className="flex justify-between items-center text-ink rounded-xl px-3 py-2 mt-0.5">
                  <span className="text-sm font-semibold">{box ? t("Cash in Hand (C/F)", "মোট নগদ হাতে (C/F)") : t("Cash of today only", "শুধু আজকের নগদ")}</span>
                  <span className="tnum text-base font-semibold">{computedDailyCashInHand.toFixed(1)} {currencySymbol}</span>
                </div>
                <div className="flex justify-between text-sm"><span className="text-ink">{t("Net Profit Today:", "আজকের নিট লাভ:")}</span><span className="tnum text-good font-semibold">{(computedDailyProfitAmount - computedDailyExpense).toFixed(1)} {currencySymbol}</span></div>
              </div>
            )}

            {/* Footer */}
            <div className="text-center border-t border-line pt-3">
              <p className="text-sm text-warn mb-1.5">    </p>
              <p className="text-sm font-semibold bg-clip-text text-transparent">{t("— Closing Report End —", "— ক্লোজিং রিপোর্ট শেষ —")}</p>
              <p className="text-sm text-mute mt-1">{pharmacyName} · {pharmacyAddress}</p>
              <p className="text-sm text-mute mt-1">{t("Printed on:", "প্রিন্ট তারিখ:")} {new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    )}
    </div>
  );
}
