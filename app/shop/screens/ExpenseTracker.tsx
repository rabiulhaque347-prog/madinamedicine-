"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { shopDay, recordDay } from '../../../lib/accounting';
import { More, redIf } from '../shared';
import type { Shop } from '../useShop';

export default function ExpenseTracker({ shop }: { shop: Shop }) {
  const { expenseList, expenseFilter, t, currencySymbol, checkShouldRenderTabOption, editingExpenseId, expenseCategory, setExpenseCategory, EXPENSE_PRESET_CATEGORIES, expenseCustomCategory, setExpenseCustomCategory, expenseAmount, setExpenseAmount, expensePaymentMethod, setExpensePaymentMethod, expenseNote, setExpenseNote, resetExpenseForm, handleSaveExpense, setExpenseFilter, startEditExpense, deleteExpenseEntry } = shop;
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
        <div className="p-4 rounded-xl border bg-surface border-line">
          <p className="text-sm font-medium text-mute">{t("Today's Expense", "আজকের খরচ")}</p>
          <p className={`text-base font-semibold tnum mt-1 ${redIf(totalToday)}`}>{totalToday.toFixed(1)} {currencySymbol}</p>
        </div>
        <div className="p-4 rounded-xl border bg-surface border-line">
          <p className="text-sm font-medium text-mute">{t("This Month", "এই মাসে")}</p>
          <p className={`text-base font-semibold tnum mt-1 ${redIf(totalMonth)}`}>{totalMonth.toFixed(1)} {currencySymbol}</p>
        </div>
        <div className="p-4 rounded-xl border bg-surface border-line">
          <p className="text-sm font-medium text-mute">{t("All Time", "সর্বমোট")}</p>
          <p className={`text-base font-semibold tnum mt-1 ${redIf(totalAll)}`}>{totalAll.toFixed(1)} {currencySymbol}</p>
        </div>
      </div>

      {/* Add / Edit form */}
      {(checkShouldRenderTabOption("expense_add") || (editingExpenseId !== null && checkShouldRenderTabOption("expense_edit"))) && (
        <div className="p-4 rounded-xl border bg-surface border-line">
          <h3 className="text-base font-semibold text-ink border-b pb-2 mb-3">
            {editingExpenseId !== null ? " " + t("Edit Expense", "খরচ সম্পাদনা") : " " + t("Add Expense", "খরচ যোগ করুন")}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Category", "ক্যাটাগরি")}</label>
              <select value={expenseCategory} onChange={e => setExpenseCategory(e.target.value)} className="w-full font-semibold">
                {EXPENSE_PRESET_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {expenseCategory === "Other" && (
                <input
                  type="text"
                  value={expenseCustomCategory}
                  onChange={e => setExpenseCustomCategory(e.target.value)}
                  placeholder={t("Enter custom category...", "নিজের ক্যাটাগরি লিখুন...")}
                  className="w-full mt-2"
                />
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Amount", "পরিমাণ")}</label>
              <input
                type="number"
                value={expenseAmount}
                onChange={e => setExpenseAmount(e.target.value)}
                placeholder={t("Enter amount...", "পরিমাণ লিখুন...")}
                className="w-full tnum"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Payment Method", "পেমেন্ট মেথড")}</label>
              <select value={expensePaymentMethod} onChange={e => setExpensePaymentMethod(e.target.value)} className="w-full font-semibold">
                <option value="Cash">{t("Cash", "নগদ")}</option>
                <option value="bKash">bKash</option>
                <option value="Card">{t("Card", "কার্ড")}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Note (optional)", "নোট (ঐচ্ছিক)")}</label>
              <input
                type="text"
                value={expenseNote}
                onChange={e => setExpenseNote(e.target.value)}
                placeholder={t("Short note...", "সংক্ষিপ্ত নোট...")}
                className="w-full"
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end mt-3">
            {editingExpenseId !== null && (
              <button onClick={resetExpenseForm} className="btn">{t("Cancel", "বাতিল")}</button>
            )}
            {(editingExpenseId !== null ? checkShouldRenderTabOption("expense_edit") : checkShouldRenderTabOption("expense_add")) && (
              <button onClick={handleSaveExpense} className="btn btn-primary">
                {editingExpenseId !== null ? " " + t("Update", "আপডেট") : " " + t("Add Expense", "খরচ যোগ করুন")}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Category breakdown (this month) */}
      {Object.keys(categoryBreakdown).length > 0 && (
        <div className="p-4 rounded-xl border bg-surface border-line">
          <h3 className="text-base font-semibold text-ink border-b pb-2 mb-3">{t("This Month by Category", "এই মাসের ক্যাটাগরি অনুযায়ী")}</h3>
          <div className="flex flex-col gap-1.5">
            {Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => (
              <div key={cat} className="flex justify-between text-sm">
                <span className="text-mute">{cat}</span>
                <span className="tnum font-medium text-bad">{amt.toFixed(1)} {currencySymbol}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* List */}
      {checkShouldRenderTabOption("expense_view_history") && (
        <div className="p-4 rounded-xl border bg-surface border-line">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <h3 className="text-base font-semibold text-ink">{t("Expense History", "খরচের তালিকা")}</h3>
            <div className="seg">
              {(["all", "today", "month"] as const).map(f => (
                <button key={f} onClick={() => setExpenseFilter(f)} aria-pressed={expenseFilter === f}>
                  {f === "all" ? t("All", "সব") : f === "today" ? t("Today", "আজ") : t("This Month", "এই মাসে")}
                </button>
              ))}
            </div>
          </div>

          {visibleList.length === 0 ? (
            <p className="text-sm text-center py-6 text-mute">{t("No expenses recorded yet.", "এখনো কোনো খরচ যোগ করা হয়নি।")}</p>
          ) : (
            <div className="flex flex-col gap-2 max-h-[420px] overflow-y-auto pr-1">
              <More list={visibleList} size={50}>{(entry: any) => (
                <div key={entry.id} className="flex items-center justify-between py-3 border-b border-line">
                  <div className="flex flex-col">
                    <span className="font-medium text-sm">{entry.category}</span>
                    <span className="text-sm text-mute">{entry.dateString} · {entry.paymentMethod}{entry.note ? ` · ${entry.note}` : ''}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tnum font-semibold text-bad">{entry.amount.toFixed(1)} {currencySymbol}</span>
                    {checkShouldRenderTabOption("expense_edit") && (
                      <button onClick={() => startEditExpense(entry)} className="text-brand hover:text-ink text-sm font-medium"><Icon name="edit" /></button>
                    )}
                    {checkShouldRenderTabOption("expense_delete") && (
                      <button onClick={() => deleteExpenseEntry(entry.id)} className="text-bad hover:text-bad text-sm font-medium"><Icon name="trash" /></button>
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
