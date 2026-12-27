"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import type { Shop } from '../useShop';

export default function ModulesMenu({ shop }: { shop: Shop }) {
  const { t, isDarkMode, staffVisibleModules, toggleStaffPermissionField } = shop;
  const permGroups = [
    {
      label: t("Main Menus", "প্রধান মেনু"),
      icon: "📌",
      items: [
        { key: "pos", label: t("Sell / POS", "বিক্রয়") },
        { key: "analytics", label: t("Dashboard", "ড্যাশবোর্ড") },
        { key: "ai_assistant", label: t("AI Assistant", "এআই সহকারী") },
        { key: "inventory", label: t("Stock / Inventory", "স্টক") },
        { key: "procurement", label: t("Stock In (Purchase)", "মাল কিনুন") },
        { key: "purchase_history", label: t("Purchase History", "ক্রয় ইতিহাস") },
        { key: "company_purchase_history_view", label: t("Company Purchase History", "কোম্পানি ক্রয় ইতিহাস") },
        { key: "invoices", label: t("Invoices", "রশিদ") },
        { key: "due_list_view", label: t("Due List", "বাকি তালিকা") },
        { key: "due_collection_view", label: t("Due Collection List", "বাকি আদায় তালিকা") },
        { key: "report_view", label: t("Report", "রিপোর্ট") },
        { key: "closing_report", label: t("Closing Report", "ক্লোজিং রিপোর্ট") },
        { key: "returns", label: t("Returns", "ফেরত") },
        { key: "expense_tracker", label: t("Expense Tracker (Tab Access)", "খরচ ট্র্যাকার (ট্যাব এক্সেস)") },
        { key: "expense_add", label: t("↳ Can Add Expense", "↳ খরচ যোগ করতে পারবে") },
        { key: "expense_edit", label: t("↳ Can Edit Expense", "↳ খরচ সম্পাদনা করতে পারবে") },
        { key: "expense_delete", label: t("↳ Can Delete Expense", "↳ খরচ মুছতে পারবে") },
        { key: "expense_view_history", label: t("↳ Can View Expense History", "↳ খরচের তালিকা দেখতে পারবে") },
        { key: "expense_view_profit", label: t("↳ Can View Net Profit", "↳ নিট লাভ দেখতে পারবে") },
      ]
    },
    {
      label: t("Daily Report", "দৈনিক রিপোর্ট"),
      icon: "🗓️",
      items: [
        { key: "daily_report", label: t("Daily Report (Tab)", "দৈনিক রিপোর্ট (ট্যাব)") },
        { key: "daily_report_sell", label: t("Total Sell Card", "মোট বিক্রয় কার্ড") },
        { key: "daily_report_profit", label: t("Total Profit Card", "মোট লাভ কার্ড") },
        { key: "daily_report_due", label: t("New Due Card", "নতুন বাকি কার্ড") },
        { key: "daily_report_due_collection", label: t("Due Collection Card", "বাকি আদায় কার্ড") },
        { key: "daily_report_purchase", label: t("Purchase / Stock In Card", "ক্রয় / স্টক ইন কার্ড") },
        { key: "daily_report_returns", label: t("Returns / Refund Card", "ফেরত / রিফান্ড কার্ড") },
      ]
    },
    {
      label: t("Monthly Report", "মাসিক রিপোর্ট"),
      icon: "📅",
      items: [
        { key: "monthly_report", label: t("Monthly Report (Tab)", "মাসিক রিপোর্ট (ট্যাব)") },
        { key: "monthly_report_sell", label: t("Total Sell Card", "মোট বিক্রয় কার্ড") },
        { key: "monthly_report_profit", label: t("Total Profit Card", "মোট লাভ কার্ড") },
        { key: "monthly_report_due", label: t("New Due Card", "নতুন বাকি কার্ড") },
        { key: "monthly_report_due_collection", label: t("Due Collection Card", "বাকি আদায় কার্ড") },
        { key: "monthly_report_purchase", label: t("Purchase / Stock In Card", "ক্রয় / স্টক ইন কার্ড") },
        { key: "monthly_report_returns", label: t("Returns / Refund Card", "ফেরত / রিফান্ড কার্ড") },
      ]
    },
    {
      label: t("Closing Report Sections", "ক্লোজিং রিপোর্ট সেকশন"),
      icon: "🌙",
      items: [
        { key: "closing_total_sales", label: t("Total Sales Card", "মোট বিক্রয় কার্ড") },
        { key: "closing_cash_received", label: t("Cash Received Card", "নগদ পেয়েছি কার্ড") },
        { key: "closing_profit", label: t("Today's Profit Card", "আজকের লাভ কার্ড") },
        { key: "closing_due", label: t("Today's Due Card", "আজকের বাকি কার্ড") },
        { key: "closing_bkash", label: t("bKash/Nagad Card", "বিকাশ/নগদ কার্ড") },
        { key: "closing_discount", label: t("Discount Card", "ছাড় কার্ড") },
        { key: "closing_due_collection", label: t("Due Collection Card", "বাকি আদায় কার্ড") },
        { key: "closing_final_summary", label: t("End of Day Summary", "দিনের শেষ হিসাব") },
      ]
    },
    {
      label: t("Dashboard Cards", "ড্যাশবোর্ড কার্ড"),
      icon: "📊",
      items: [
        { key: "daily_sale_view", label: t("Today's Sale", "আজকের বিক্রয়") },
        { key: "monthly_sale_view", label: t("Monthly Sale", "মাসিক বিক্রয়") },
        { key: "daily_profit_view", label: t("Today's Profit", "আজকের লাভ") },
        { key: "monthly_profit_view", label: t("Monthly Profit", "মাসিক লাভ") },
        { key: "daily_purchases_view", label: t("Today's Purchase", "আজকের ক্রয়") },
        { key: "monthly_purchases_view", label: t("Monthly Purchase", "মাসিক ক্রয়") },
        { key: "daily_due_view", label: t("Today's Due", "আজকের বাকি") },
        { key: "monthly_due_view", label: t("Monthly Due", "মাসিক বাকি") },
        { key: "daily_due_collection_view", label: t("Today's Due Collection", "আজকের বাকি আদায়") },
        { key: "monthly_due_collection_view", label: t("Monthly Due Collection", "মাসিক বাকি আদায়") },
        { key: "bkash_nagad_view", label: t("bKash/Nagad Stats", "বিকাশ/নগদ তথ্য") },
        { key: "low_stock_alerts", label: t("Low Stock Alerts", "কম স্টক সতর্কতা") },
        { key: "stock_out_view", label: t("Stock Out List", "স্টক আউট তালিকা") },
        { key: "expired_meds_view", label: t("Expired Medicines", "মেয়াদ শেষ ওষুধ") },
        { key: "stock_value_calculator", label: t("Stock Value Summary", "স্টক মূল্য সারসংক্ষেপ") },
        { key: "category_wise_stock", label: t("Category Stock View", "ক্যাটাগরি স্টক") },
        { key: "financials_summary_card", label: t("Financial Summary", "আর্থিক সারসংক্ষেপ") },
        { key: "revenue_chart_view", label: t("Revenue Chart", "রাজস্ব চার্ট") },
        { key: "yearly_sales_view", label: t("Yearly Sale", "বার্ষিক বিক্রয়") },
        { key: "yearly_purchase_view", label: t("Yearly Purchase", "বার্ষিক ক্রয়") },
        { key: "yearly_profit_view", label: t("Yearly Profit", "বার্ষিক লাভ") },
        { key: "yearly_due_view", label: t("Yearly Due", "বার্ষিক বাকি") },
        { key: "monthly_discount_view", label: t("Monthly Discount", "মাসিক ছাড়") },
        { key: "yearly_discount_view", label: t("Yearly Discount", "বার্ষিক ছাড়") },
      ]
    },
    {
      label: t("Inventory & Stock", "ইনভেন্টরি ও স্টক"),
      icon: "📦",
      items: [
        { key: "rack_management", label: t("Rack Location", "র‍‍্যাক লোকেশন") },
        { key: "expiry_tracker", label: t("Expiry Tracker", "মেয়াদ ট্র্যাকার") },
        { key: "batch_tracking", label: t("Batch Tracking", "ব্যাচ ট্র্যাকিং") },
        { key: "supplier_management", label: t("Supplier Info", "সরবরাহকারী তথ্য") },
        { key: "medicine_suggestions_db", label: t("Medicine Name Suggestions", "ওষুধের নাম সাজেশন") },
        { key: "company_database", label: t("Company Database", "কোম্পানি ডেটাবেজ") },
      ]
    },
    {
      label: t("Sales & Reports", "বিক্রয় ও রিপোর্ট"),
      icon: "🧾",
      items: [
        { key: "sales_reports", label: t("Sales Reports", "বিক্রয় রিপোর্ট") },
        { key: "purchase_reports", label: t("Purchase Reports", "ক্রয় রিপোর্ট") },
        { key: "invoice_search", label: t("Invoice Search", "রশিদ খোঁজা") },
        { key: "return_analytics", label: t("Return Analytics", "ফেরত বিশ্লেষণ") },
        { key: "advanced_analytics", label: t("Advanced Analytics", "উন্নত বিশ্লেষণ") },
      ]
    },
    {
      label: t("POS / Checkout Options", "বিক্রয় / চেকআউট"),
      icon: "🛒",
      items: [
        { key: "discount_manager", label: t("Discount Manager", "ছাড় ব্যবস্থাপনা") },
        { key: "vat_tax_calculator", label: t("VAT / Tax Calculator", "ভ্যাট ক্যালকুলেটর") },
        { key: "receipt_customizer", label: t("Receipt Customizer", "রশিদ কাস্টমাইজ") },
        { key: "customer_database", label: t("Customer Database", "গ্রাহক ডেটাবেজ") },
        { key: "profit_margin_calculator", label: t("Profit Margin View", "লাভের হার দেখা") },
      ]
    },
    {
      label: t("System Access", "সিস্টেম অ্যাক্সেস"),
      icon: "🔐",
      items: [
        { key: "user_role_switcher", label: t("Role Switcher", "রোল সুইচার") },
        { key: "backup_restore", label: t("Factory Reset", "ফ্যাক্টরি রিসেট") },
      ]
    },
  ];
  return (
    <div className="flex flex-col gap-5">
      <div className={`ccard cc-amber p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
        <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500 mb-1">🛡️ {t("Staff Permissions", "স্টাফ অনুমতি")}</h3>
        <p className="text-sm text-slate-400 font-semibold mb-5">{t("Toggle each feature on/off for staff. Admin always sees everything regardless.", "প্রতিটি ফিচার স্টাফের জন্য চালু/বন্ধ করুন। অ্যাডমিন সবসময় সব দেখতে পাবে।")}</p>
        <div className="flex flex-col gap-5">
          {permGroups.map(group => (
            <div key={group.label}>
              <h4 className={`text-sm font-black uppercase tracking-widest mb-2 flex items-center gap-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                <span>{group.icon}</span><span>{group.label}</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                {group.items.map(({ key, label }) => {
                  const isOn = !!staffVisibleModules[key];
                  return (
                    <div
                      key={key}
                      onClick={() => toggleStaffPermissionField(key)}
                      className={`ccard cc-teal p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer select-none transition-all ${isOn ? 'border-indigo-500 bg-indigo-500/5' : isDarkMode ? 'bg-slate-900/40 border-slate-700/60 opacity-50' : 'bg-slate-50 border-slate-200 opacity-50'}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{isOn ? '✅' : '❌'}</span>
                        <span className={`text-sm font-bold ${isOn ? (isDarkMode ? 'text-white' : 'text-slate-700') : 'text-slate-400'}`}>{label}</span>
                      </div>
                      <div className={`w-9 h-5 rounded-full transition-colors flex items-center px-0.5 ${isOn ? 'bg-indigo-500' : isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}`}>
                        <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${isOn ? 'translate-x-4' : 'translate-x-0'}`}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
