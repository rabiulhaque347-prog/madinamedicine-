"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { DRAWER_LINES } from '../shared';
import type { Shop } from '../useShop';

export default function ClosingReport({ shop }: { shop: Shop }) {
  const { isDarkMode, t, computedDailyCashInHand, posShopHeader, computedDailySalesAmount, currencySymbol, computedDailyDue, computedDailyProfitAmount, computedDailyBkash, computedDailyDiscount, computedDailyDueCollection, computedDailyExpense, posShopFooter, posPrint, checkShouldRenderTabOption, drawerToday, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress } = shop;
  return (
    <div className={`ccard p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-600' : 'bg-white border-slate-200'}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2 print:hidden">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-purple-500">🌙 {t("Daily Closing Report", "দৈনিক ক্লোজিং রিপোর্ট")}</h3>
          <p className={`text-sm mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Today's full business summary", "আজকের সম্পূর্ণ ব্যবসার হিসাব")}</p>
        </div>
        <button onClick={() => window.print()} className="bg-purple-500 hover:bg-purple-600 text-white font-bold text-sm px-4 py-2 rounded-xl transition uppercase tracking-wider shadow print:hidden">🖨️ {t("Print", "প্রিন্ট")}</button>
        <button onClick={() => {
          const cashInHand = computedDailyCashInHand;
          const body = `
            ${posShopHeader('🌙 ' + t('Daily Closing Report', 'দৈনিক ক্লোজিং রিপোর্ট'))}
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
              <div class="row bold" style="font-size:12px;"><span>${t('💵 Total Cash in Hand:', '💵 মোট নগদ হাতে:')}</span><span>${cashInHand.toFixed(1)} ${currencySymbol}</span></div>
              <div class="row"><span>${t('Net Profit Today:', 'আজকের নিট লাভ:')}</span><span>${(computedDailyProfitAmount - computedDailyExpense).toFixed(1)} ${currencySymbol}</span></div>
            </div>
            ${posShopFooter(t('End of Report', 'প্রতিবেদনের সমাপ্তি'))}
          `;
          posPrint(t('Daily Closing Report', 'দৈনিক ক্লোজিং রিপোর্ট'), body);
        }} className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm px-4 py-2 rounded-xl transition uppercase tracking-wider shadow print:hidden">🧾 {t("POS Print", "POS প্রিন্ট")}</button>
      </div>

      {/* Date Badge */}
      <div className={`text-center mb-4 py-2 rounded-xl font-bold text-sm print:hidden ${isDarkMode ? 'bg-purple-900/30 text-purple-300' : 'bg-purple-50 text-purple-700 border border-purple-200'}`}>
        📅 {new Date().toLocaleDateString('bn-BD', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4 print:hidden">
        {checkShouldRenderTabOption("closing_total_sales") && (
          <div className={`p-3 rounded-xl border text-center ${isDarkMode ? 'bg-emerald-900/30 border-emerald-700' : 'bg-white border-slate-200'}`}>
            <div className="text-lg font-black text-emerald-500 font-mono">{computedDailySalesAmount.toFixed(0)} {currencySymbol}</div>
            <div className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>💰 {t("Total Sales", "মোট বিক্রয়")}</div>
          </div>
        )}
        {checkShouldRenderTabOption("closing_cash_received") && (
          <div className={`p-3 rounded-xl border text-center ${isDarkMode ? 'bg-indigo-900/30 border-indigo-700' : 'bg-white border-slate-200'}`}>
            <div className="text-lg font-black text-indigo-500 font-mono">{(computedDailySalesAmount - computedDailyDue).toFixed(0)} {currencySymbol}</div>
            <div className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>✅ {t("Cash Received", "নগদ পেয়েছি")}</div>
          </div>
        )}
        {checkShouldRenderTabOption("closing_profit") && (
          <div className={`p-3 rounded-xl border text-center ${isDarkMode ? 'bg-blue-900/30 border-blue-700' : 'bg-white border-slate-200'}`}>
            <div className="text-lg font-black text-blue-500 font-mono">{computedDailyProfitAmount.toFixed(0)} {currencySymbol}</div>
            <div className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>📈 {t("Today's Profit", "আজকের লাভ")}</div>
          </div>
        )}
        {checkShouldRenderTabOption("closing_due") && (
          <div className={`p-3 rounded-xl border text-center ${isDarkMode ? 'bg-red-900/30 border-red-700' : 'bg-white border-slate-200'}`}>
            <div className="text-lg font-black text-red-500 font-mono">{computedDailyDue.toFixed(0)} {currencySymbol}</div>
            <div className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>⚠️ {t("Today's Due", "আজকের বাকি")}</div>
          </div>
        )}
        {checkShouldRenderTabOption("closing_bkash") && (
          <div className={`p-3 rounded-xl border text-center ${isDarkMode ? 'bg-pink-900/30 border-pink-700' : 'bg-white border-slate-200'}`}>
            <div className="text-lg font-black text-pink-500 font-mono">{computedDailyBkash.toFixed(0)} {currencySymbol}</div>
            <div className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>📱 {t("bKash/Nagad", "বিকাশ/নগদ")}</div>
          </div>
        )}
        {checkShouldRenderTabOption("closing_discount") && (
          <div className={`p-3 rounded-xl border text-center ${isDarkMode ? 'bg-amber-900/30 border-amber-700' : 'bg-white border-slate-200'}`}>
            <div className="text-lg font-black text-amber-500 font-mono">{computedDailyDiscount.toFixed(0)} {currencySymbol}</div>
            <div className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>🏷️ {t("Discount Given", "ছাড় দিয়েছি")}</div>
          </div>
        )}
        <div className={`p-3 rounded-xl border text-center ${isDarkMode ? 'bg-rose-900/30 border-rose-700' : 'bg-white border-slate-200'}`}>
          <div className="text-lg font-black text-rose-500 font-mono">{computedDailyExpense.toFixed(0)} {currencySymbol}</div>
          <div className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>💸 {t("Today's Expense", "আজকের খরচ")}</div>
        </div>
        <div className={`p-3 rounded-xl border text-center ${isDarkMode ? 'bg-teal-900/30 border-teal-700' : 'bg-white border-slate-200'}`}>
          <div className="text-lg font-black text-teal-500 font-mono">{(computedDailyProfitAmount - computedDailyExpense).toFixed(0)} {currencySymbol}</div>
          <div className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>🧮 {t("Net Profit", "নিট লাভ")}</div>
        </div>
      </div>

      {/* Due Collection */}
      {checkShouldRenderTabOption("closing_due_collection") && computedDailyDueCollection > 0 && (
        <div className={`p-3 rounded-xl border mb-4 text-center print:hidden ${isDarkMode ? 'bg-violet-900/30 border-violet-700' : 'bg-white border-slate-200'}`}>
          <div className="text-lg font-black text-violet-500 font-mono">{computedDailyDueCollection.toFixed(0)} {currencySymbol}</div>
          <div className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>💵 {t("Due Collected Today", "আজ বাকি আদায়")}</div>
        </div>
      )}

      {/* Final Summary Box */}
      {checkShouldRenderTabOption("closing_final_summary") && (
        <div className={`p-4 rounded-xl border-2 print:hidden ${isDarkMode ? 'bg-slate-700/50 border-purple-700' : 'bg-white border-slate-200'}`}>
          <h4 className="text-sm font-black uppercase tracking-wider text-purple-500 mb-3 text-center">📊 {t("End of Day Summary", "দিনের শেষ হিসাব")}</h4>
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{t("Total Sales:", "মোট বিক্রয়:")}</span>
              <span className="font-black font-mono text-emerald-500">{computedDailySalesAmount.toFixed(1)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between">
              <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{t("Discount:", "ছাড়:")}</span>
              <span className="font-bold font-mono text-amber-500">{computedDailyDiscount.toFixed(1)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between">
              <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{t("Due Created:", "নতুন বাকি:")}</span>
              <span className="font-bold font-mono text-red-500">- {computedDailyDue.toFixed(1)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between">
              <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{t("Due Collected:", "বাকি আদায়:")}</span>
              <span className="font-bold font-mono text-violet-500">+ {computedDailyDueCollection.toFixed(1)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between">
              <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{t("Expense:", "খরচ:")}</span>
              <span className="font-bold font-mono text-rose-500">- {computedDailyExpense.toFixed(1)} {currencySymbol}</span>
            </div>
            <div className={`mt-1 pt-2 border-t flex flex-col gap-1 ${isDarkMode ? 'border-slate-600' : 'border-purple-200'}`}>
              <span className="text-sm font-black text-purple-400">{t("Cash drawer today", "আজকের ক্যাশ বাক্স")}</span>
              {DRAWER_LINES.map(([type, en, bn]) => (
                <div key={type} className="flex justify-between">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{t(en, bn)}</span>
                  <span className="font-bold font-mono">{(drawerToday[type] || 0).toFixed(1)} {currencySymbol}</span>
                </div>
              ))}
            </div>
            <div className={`flex justify-between pt-2 border-t font-black text-base ${isDarkMode ? 'border-slate-600' : 'border-purple-200'}`}>
              <span className="text-purple-500">{t("💵 Total Cash in Hand:", "💵 মোট নগদ হাতে:")}</span>
              <span className="font-mono text-purple-500">{computedDailyCashInHand.toFixed(1)} {currencySymbol}</span>
            </div>
            <div className={`flex justify-between font-bold text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <span>{t("Net Profit Today:", "আজকের নিট লাভ:")}</span>
              <span className="font-mono text-teal-500 font-black">{(computedDailyProfitAmount - computedDailyExpense).toFixed(1)} {currencySymbol}</span>
            </div>
          </div>
        </div>
      )}

      {/* Colorful print-only report */}
      <div className="hidden print:block w-full p-0 cph-print-report">
        <div className="w-full bg-white rounded-2xl border-2 border-violet-300 overflow-hidden font-mono shadow-sm">

          {/* Branded gradient header */}
          <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 text-white text-center px-5 pt-6 pb-5 relative overflow-hidden">
            <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-amber-300/25"></div>
            <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-indigo-300/25"></div>
            <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-white/20 border border-white/50 flex items-center justify-center font-black text-lg relative overflow-hidden">{pharmacyLogo && pharmacyLogo.startsWith('data:image') ? <img src={pharmacyLogo} alt="logo" className="w-full h-full object-cover" /> : pharmacyLogo}</div>
            <h3 className="font-black text-base uppercase tracking-wide relative">{pharmacyName}</h3>
            <p className="text-sm opacity-90 leading-snug mt-0.5 relative">{pharmacySlogan}</p>
            <p className="text-sm font-semibold mt-1.5 opacity-95 relative">📍 {pharmacyAddress}</p>
          </div>

          <div className="px-5 pb-5" style={{ background: 'linear-gradient(180deg,#faf5ff,#ffffff 30%)' }}>
            {/* Ticket-style title pill */}
            <div className="flex justify-center mt-3 mb-4">
              <span className="bg-slate-900 text-amber-300 text-sm font-black px-4 py-2 rounded-full uppercase tracking-wide shadow-sm border-2 border-amber-400 whitespace-nowrap">🌙 {t("Daily Closing Report", "দৈনিক ক্লোজিং রিপোর্ট")}</span>
            </div>

            {/* Date info card */}
            <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border-2 border-violet-200 rounded-xl p-3 mb-4 text-center">
              <span className="font-bold text-indigo-700 text-sm">📅 {new Date().toLocaleDateString('bn-BD', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            {/* Summary cards grid */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {checkShouldRenderTabOption("closing_total_sales") && (
                <div className="bg-gradient-to-br from-emerald-50 to-indigo-50 border-2 border-emerald-200 rounded-xl p-2.5 text-center">
                  <div className="text-base font-black text-emerald-600">{computedDailySalesAmount.toFixed(0)} {currencySymbol}</div>
                  <div className="text-sm font-bold text-emerald-500 mt-0.5">💰 {t("Total Sales", "মোট বিক্রয়")}</div>
                </div>
              )}
              {checkShouldRenderTabOption("closing_cash_received") && (
                <div className="bg-gradient-to-br from-indigo-50 to-sky-50 border-2 border-indigo-200 rounded-xl p-2.5 text-center">
                  <div className="text-base font-black text-indigo-600">{(computedDailySalesAmount - computedDailyDue).toFixed(0)} {currencySymbol}</div>
                  <div className="text-sm font-bold text-indigo-500 mt-0.5">✅ {t("Cash Received", "নগদ পেয়েছি")}</div>
                </div>
              )}
              {checkShouldRenderTabOption("closing_profit") && (
                <div className="bg-gradient-to-br from-sky-50 to-blue-50 border-2 border-blue-200 rounded-xl p-2.5 text-center">
                  <div className="text-base font-black text-blue-600">{computedDailyProfitAmount.toFixed(0)} {currencySymbol}</div>
                  <div className="text-sm font-bold text-blue-500 mt-0.5">📈 {t("Today's Profit", "আজকের লাভ")}</div>
                </div>
              )}
              {checkShouldRenderTabOption("closing_due") && (
                <div className="bg-gradient-to-br from-rose-50 to-red-50 border-2 border-red-200 rounded-xl p-2.5 text-center">
                  <div className="text-base font-black text-red-600">{computedDailyDue.toFixed(0)} {currencySymbol}</div>
                  <div className="text-sm font-bold text-red-500 mt-0.5">⚠️ {t("Today's Due", "আজকের বাকি")}</div>
                </div>
              )}
              {checkShouldRenderTabOption("closing_bkash") && (
                <div className="bg-gradient-to-br from-pink-50 to-fuchsia-50 border-2 border-pink-200 rounded-xl p-2.5 text-center">
                  <div className="text-base font-black text-pink-600">{computedDailyBkash.toFixed(0)} {currencySymbol}</div>
                  <div className="text-sm font-bold text-pink-500 mt-0.5">📱 {t("bKash/Nagad", "বিকাশ/নগদ")}</div>
                </div>
              )}
              {checkShouldRenderTabOption("closing_discount") && (
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-2.5 text-center">
                  <div className="text-base font-black text-amber-600">{computedDailyDiscount.toFixed(0)} {currencySymbol}</div>
                  <div className="text-sm font-bold text-amber-500 mt-0.5">🏷️ {t("Discount Given", "ছাড় দিয়েছি")}</div>
                </div>
              )}
              <div className="bg-gradient-to-br from-rose-50 to-red-50 border-2 border-rose-200 rounded-xl p-2.5 text-center">
                <div className="text-base font-black text-rose-600">{computedDailyExpense.toFixed(0)} {currencySymbol}</div>
                <div className="text-sm font-bold text-rose-500 mt-0.5">💸 {t("Today's Expense", "আজকের খরচ")}</div>
              </div>
            </div>

            {/* Due collection */}
            {checkShouldRenderTabOption("closing_due_collection") && computedDailyDueCollection > 0 && (
              <div className="bg-gradient-to-br from-violet-50 to-purple-50 border-2 border-violet-200 rounded-xl p-3 mb-4 text-center">
                <div className="text-base font-black text-violet-600">{computedDailyDueCollection.toFixed(0)} {currencySymbol}</div>
                <div className="text-sm font-bold text-violet-500 mt-0.5">💵 {t("Due Collected Today", "আজ বাকি আদায়")}</div>
              </div>
            )}

            {/* Final summary card */}
            {checkShouldRenderTabOption("closing_final_summary") && (
              <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border-2 border-violet-200 rounded-xl p-3 flex flex-col gap-1.5 text-sm text-right font-semibold mb-4">
                <h4 className="text-sm font-black uppercase tracking-wider text-violet-600 mb-1 text-center">📊 {t("End of Day Summary", "দিনের শেষ হিসাব")}</h4>
                <div className="flex justify-between"><span className="text-violet-400">{t("Total Sales:", "মোট বিক্রয়:")}</span><span className="font-mono text-emerald-600">{computedDailySalesAmount.toFixed(1)} {currencySymbol}</span></div>
                <div className="flex justify-between"><span className="text-violet-400">{t("Discount:", "ছাড়:")}</span><span className="font-mono text-amber-600">{computedDailyDiscount.toFixed(1)} {currencySymbol}</span></div>
                <div className="flex justify-between"><span className="text-violet-400">{t("Due Created:", "নতুন বাকি:")}</span><span className="font-mono text-red-600">- {computedDailyDue.toFixed(1)} {currencySymbol}</span></div>
                <div className="flex justify-between"><span className="text-violet-400">{t("Due Collected:", "বাকি আদায়:")}</span><span className="font-mono text-violet-600">+ {computedDailyDueCollection.toFixed(1)} {currencySymbol}</span></div>
                <div className="flex justify-between"><span className="text-violet-400">{t("Expense:", "খরচ:")}</span><span className="font-mono text-rose-600">- {computedDailyExpense.toFixed(1)} {currencySymbol}</span></div>
                <div className="border-t border-violet-200 mt-1 pt-1" />
                {DRAWER_LINES.map(([type, en, bn]) => (
                  <div key={type} className="flex justify-between"><span className="text-violet-400">{t(en, bn)}</span><span className="font-mono">{(drawerToday[type] || 0).toFixed(1)} {currencySymbol}</span></div>
                ))}
                <div className="flex justify-between items-center bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl px-3 py-2 mt-0.5 shadow-sm">
                  <span className="uppercase text-sm font-black tracking-wide">{t("Cash in Hand", "মোট নগদ হাতে")}</span>
                  <span className="font-mono text-base font-black">{computedDailyCashInHand.toFixed(1)} {currencySymbol}</span>
                </div>
                <div className="flex justify-between text-sm"><span className="text-violet-400">{t("Net Profit Today:", "আজকের নিট লাভ:")}</span><span className="font-mono text-teal-600 font-black">{(computedDailyProfitAmount - computedDailyExpense).toFixed(1)} {currencySymbol}</span></div>
              </div>
            )}

            {/* Footer */}
            <div className="text-center border-t-2 border-dashed border-violet-300 pt-3">
              <p className="text-sm tracking-[0.3em] text-amber-400 mb-1.5">✦ ✦ ✦ ✦ ✦</p>
              <p className="text-sm font-black uppercase tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">{t("— Closing Report End —", "— ক্লোজিং রিপোর্ট শেষ —")}</p>
              <p className="text-sm text-slate-400 mt-1">{pharmacyName} · {pharmacyAddress}</p>
              <p className="text-sm text-slate-400 mt-1">{t("Printed on:", "প্রিন্ট তারিখ:")} {new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
