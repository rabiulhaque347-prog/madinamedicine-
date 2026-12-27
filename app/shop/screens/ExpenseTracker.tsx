"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { shopDay, recordDay } from '../../../lib/accounting';
import { More } from '../shared';
import type { Shop } from '../useShop';

export default function ExpenseTracker({ shop }: { shop: Shop }) {
  const { expenseList, expenseFilter, isDarkMode, t, currencySymbol, checkShouldRenderTabOption, editingExpenseId, expenseCategory, setExpenseCategory, EXPENSE_PRESET_CATEGORIES, expenseCustomCategory, setExpenseCustomCategory, expenseAmount, setExpenseAmount, expensePaymentMethod, setExpensePaymentMethod, expenseNote, setExpenseNote, resetExpenseForm, handleSaveExpense, setExpenseFilter, startEditExpense, deleteExpenseEntry } = shop;
  const today = shopDay();
  const todaysExpenses = expenseList.filter((e: any) => recordDay(e) === today);
  const monthsExpenses = expenseList.filter((e: any) => recordDay(e).startsWith(today.slice(0, 7)));
  const totalToday = todaysExpenses.reduce((s: number, e: any) => s + (e.amount || 0), 0);
  const totalMonth = monthsExpenses.reduce((s: number, e: any) => s + (e.amount || 0), 0);
  const totalAll = expenseList.reduce((s: number, e: any) => s + (e.amount || 0), 0);

  const categoryBreakdown: Record<string, number> = {};
  monthsExpenses.forEach((e: any) => {
    categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + (e.amount || 0);
  });

  const visibleList = expenseFilter === "today" ? todaysExpenses
    : expenseFilter === "month" ? monthsExpenses
      : expenseList;

  return (
    <div className="flex flex-col gap-4">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className={`ccard cc-rose p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">{t("Today's Expense", "আজকের খরচ")}</p>
          <p className="text-base font-black text-rose-500 font-mono mt-1">{totalToday.toFixed(1)} {currencySymbol}</p>
        </div>
        <div className={`ccard cc-rose p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">{t("This Month", "এই মাসে")}</p>
          <p className="text-base font-black text-rose-500 font-mono mt-1">{totalMonth.toFixed(1)} {currencySymbol}</p>
        </div>
        <div className={`ccard cc-rose p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">{t("All Time", "সর্বমোট")}</p>
          <p className="text-base font-black text-rose-500 font-mono mt-1">{totalAll.toFixed(1)} {currencySymbol}</p>
        </div>
      </div>

      {/* Add / Edit form */}
      {(checkShouldRenderTabOption("expense_add") || (editingExpenseId !== null && checkShouldRenderTabOption("expense_edit"))) && (
        <div className={`ccard cc-rose p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <h3 className="text-sm font-black uppercase tracking-wider text-rose-500 border-b pb-2 mb-3">
            {editingExpenseId !== null ? "✏️ " + t("Edit Expense", "খরচ সম্পাদনা") : "➕ " + t("Add Expense", "খরচ যোগ করুন")}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Category", "ক্যাটাগরি")}</label>
              <select value={expenseCategory} onChange={e => setExpenseCategory(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm font-semibold outline-none ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}>
                {EXPENSE_PRESET_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {expenseCategory === "Other" && (
                <input
                  type="text"
                  value={expenseCustomCategory}
                  onChange={e => setExpenseCustomCategory(e.target.value)}
                  placeholder={t("Enter custom category...", "নিজের ক্যাটাগরি লিখুন...")}
                  className={`w-full mt-2 px-3 py-2 rounded-xl border text-sm outline-none ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              )}
            </div>
            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Amount", "পরিমাণ")}</label>
              <input
                type="number"
                value={expenseAmount}
                onChange={e => setExpenseAmount(e.target.value)}
                placeholder={t("Enter amount...", "পরিমাণ লিখুন...")}
                className={`w-full px-3 py-2 rounded-xl border text-sm font-mono outline-none ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
              />
            </div>
            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Payment Method", "পেমেন্ট মেথড")}</label>
              <select value={expensePaymentMethod} onChange={e => setExpensePaymentMethod(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm font-semibold outline-none ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}>
                <option value="Cash">{t("Cash", "নগদ")}</option>
                <option value="bKash">bKash</option>
                <option value="Card">{t("Card", "কার্ড")}</option>
              </select>
            </div>
            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Note (optional)", "নোট (ঐচ্ছিক)")}</label>
              <input
                type="text"
                value={expenseNote}
                onChange={e => setExpenseNote(e.target.value)}
                placeholder={t("Short note...", "সংক্ষিপ্ত নোট...")}
                className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end mt-3">
            {editingExpenseId !== null && (
              <button onClick={resetExpenseForm} className={`px-4 py-2 text-sm font-bold rounded-xl transition ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{t("Cancel", "বাতিল")}</button>
            )}
            {(editingExpenseId !== null ? checkShouldRenderTabOption("expense_edit") : checkShouldRenderTabOption("expense_add")) && (
              <button onClick={handleSaveExpense} className="bg-rose-500 hover:bg-rose-600 text-white font-black px-5 py-2 rounded-xl uppercase tracking-wider shadow transition">
                {editingExpenseId !== null ? "✅ " + t("Update", "আপডেট") : "➕ " + t("Add Expense", "খরচ যোগ করুন")}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Category breakdown (this month) */}
      {Object.keys(categoryBreakdown).length > 0 && (
        <div className={`ccard cc-rose p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <h3 className="text-sm font-black uppercase tracking-wider text-rose-500 border-b pb-2 mb-3">{t("This Month by Category", "এই মাসের ক্যাটাগরি অনুযায়ী")}</h3>
          <div className="flex flex-col gap-1.5">
            {Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => (
              <div key={cat} className="flex justify-between text-sm">
                <span className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>{cat}</span>
                <span className="font-mono font-bold">{amt.toFixed(1)} {currencySymbol}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* List */}
      {checkShouldRenderTabOption("expense_view_history") && (
        <div className={`ccard cc-rose p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <h3 className="text-sm font-black uppercase tracking-wider text-rose-500">{t("Expense History", "খরচের তালিকা")}</h3>
            <div className="flex gap-1.5">
              {(["all", "today", "month"] as const).map(f => (
                <button key={f} onClick={() => setExpenseFilter(f)} className={`px-3 py-1 rounded-lg text-sm font-bold transition ${expenseFilter === f ? 'bg-rose-500 text-white' : isDarkMode ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                  {f === "all" ? t("All", "সব") : f === "today" ? t("Today", "আজ") : t("This Month", "এই মাসে")}
                </button>
              ))}
            </div>
          </div>

          {visibleList.length === 0 ? (
            <p className={`text-sm text-center py-6 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{t("No expenses recorded yet.", "এখনো কোনো খরচ যোগ করা হয়নি।")}</p>
          ) : (
            <div className="flex flex-col gap-2 max-h-[420px] overflow-y-auto pr-1">
              <More list={visibleList} size={50}>{(entry: any) => (
                <div key={entry.id} className={`flex items-center justify-between p-3 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex flex-col">
                    <span className="font-bold text-sm">{entry.category}</span>
                    <span className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{entry.dateString} · {entry.paymentMethod}{entry.note ? ` · ${entry.note}` : ''}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-black text-rose-500">{entry.amount.toFixed(1)} {currencySymbol}</span>
                    {checkShouldRenderTabOption("expense_edit") && (
                      <button onClick={() => startEditExpense(entry)} className="text-indigo-500 hover:text-indigo-600 text-sm font-bold">✏️</button>
                    )}
                    {checkShouldRenderTabOption("expense_delete") && (
                      <button onClick={() => deleteExpenseEntry(entry.id)} className="text-red-500 hover:text-red-600 text-sm font-bold">🗑️</button>
                    )}
                  </div>
                </div>
              )}</More>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
