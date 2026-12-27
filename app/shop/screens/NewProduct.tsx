"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { allCategories } from '../shared';
import type { Shop } from '../useShop';

export default function NewProduct({ shop }: { shop: Shop }) {
  const { isDarkMode, t, handleSaveNewProduct, npCompanyRef, npCompanyName, handleNpCompanyChange, showNpCompanySuggestions, npCompanySuggestions, setNpCompanyName, setShowNpCompanySuggestions, npMedRef, npMedicineName, handleNpMedNameChange, showNpMedSuggestions, npMedSuggestions, handleNpMedSelect, npGenericName, setNpGenericName, npCategory, setNpCategory, currencySymbol, npBuyPrice, setNpBuyPrice, npSalePrice, setNpSalePrice, setNpMedicineName, navigateTab } = shop;
  return (
    <div key="new-product-tab" className="animate-tab-content max-w-lg mx-auto">
      <div className={`p-5 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <h2 className="text-sm font-black uppercase tracking-wider text-indigo-500 mb-1">➕ {t("Add New Product", "নতুন পণ্য যোগ করুন")}</h2>
        <p className={`text-sm mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          {t("Product will be saved to the database. Go to Stock In to add quantity — only then it appears in Sell.", "পণ্য ডেটাবেজে সেভ হবে। স্টক ইন থেকে পরিমাণ যোগ করলে তবেই বিক্রয়তে আসবে।")}
        </p>

        <form onSubmit={handleSaveNewProduct} className="flex flex-col gap-3">

          {/* Company Name */}
          <div className="relative" ref={npCompanyRef}>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Company Name", "কোম্পানির নাম")}</label>
            <input
              type="text"
              value={npCompanyName}
              onChange={e => handleNpCompanyChange(e.target.value)}
              placeholder={t("e.g. Square Pharmaceuticals...", "যেমন: স্কয়ার ফার্মা...")}
              className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200'}`}
            />
            {showNpCompanySuggestions && npCompanySuggestions.length > 0 && (
              <div className={`absolute z-30 w-full mt-1 rounded-xl border shadow-sm max-h-40 overflow-y-auto ${isDarkMode ? 'bg-slate-900/50 border-slate-700/40' : 'bg-white/60 border-white/40'}`}>
                {npCompanySuggestions.slice(0, 8).map(c => (
                  <button type="button" key={c} onClick={() => { setNpCompanyName(c); setShowNpCompanySuggestions(false); }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-indigo-500/10 transition ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Medicine Name */}
          <div className="relative" ref={npMedRef}>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Medicine Name *", "ওষুধের নাম *")}</label>
            <input
              type="text"
              value={npMedicineName}
              onChange={e => handleNpMedNameChange(e.target.value)}
              placeholder={t("e.g. Napa 500mg...", "যেমন: নাপা ৫০০মিগ্রা...")}
              className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200'}`}
              required
            />
            {showNpMedSuggestions && npMedSuggestions.length > 0 && (
              <div className={`absolute z-30 w-full mt-1 rounded-xl border shadow-sm max-h-48 overflow-y-auto ${isDarkMode ? 'bg-slate-900/50 border-slate-700/40' : 'bg-white/60 border-white/40'}`}>
                {npMedSuggestions.slice(0, 10).map(item => (
                  <button type="button" key={item.name} onClick={() => handleNpMedSelect(item)}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-indigo-500/10 transition ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                    <span className="font-bold">{item.name}</span>
                    {item.buyPrice > 0 && <span className="ml-2 text-indigo-500 font-mono text-sm">Buy: {item.buyPrice} / Sell: {item.sellPrice}</span>}
                    {item.company && <span className={`ml-2 text-sm ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{item.company}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Generic Name */}
          <div>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Generic Name", "জেনেরিক নাম")}</label>
            <input
              type="text"
              value={npGenericName}
              onChange={e => setNpGenericName(e.target.value)}
              placeholder={t("e.g. Paracetamol...", "যেমন: প্যারাসিটামল...")}
              className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200'}`}
            />
          </div>

          {/* Category */}
          <div>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Category", "ক্যাটাগরি")}</label>
            <select value={npCategory} onChange={e => setNpCategory(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}>
              {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          {/* Buy Price & Sale Price */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Buy Price *", "ক্রয় মূল্য *")} ({currencySymbol})</label>
              <input
                type="number"
                value={npBuyPrice}
                onChange={e => setNpBuyPrice(e.target.value)}
                placeholder="0.00"
                step="0.01"
                className={`w-full px-3 py-2 rounded-xl border text-sm outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                required
              />
            </div>
            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Sale Price *", "বিক্রয় মূল্য *")} ({currencySymbol})</label>
              <input
                type="number"
                value={npSalePrice}
                onChange={e => setNpSalePrice(e.target.value)}
                placeholder="0.00"
                step="0.01"
                className={`w-full px-3 py-2 rounded-xl border text-sm outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                required
              />
            </div>
          </div>

          {/* Info box */}
          <div className={`rounded-xl p-3 text-sm flex items-start gap-2 ${isDarkMode ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400' : 'bg-amber-50 border border-amber-200 text-amber-700'}`}>
            <span className="text-base shrink-0">ℹ️</span>
            <span>{t("After adding, this product will appear in Stock In suggestions. Add quantity via Stock In — it will then become available in Sell.", "যোগ করার পর এই পণ্য স্টক ইন-এ সাজেশনে আসবে। স্টক ইন থেকে পরিমাণ যোগ করলে তবেই বিক্রয়তে দেখা যাবে।")}</span>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => { setNpMedicineName(""); setNpCompanyName(""); setNpGenericName(""); setNpBuyPrice(""); setNpSalePrice(""); setNpCategory("Tablet"); }}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${isDarkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {t("Clear", "মুছুন")}
            </button>
            <button type="submit" className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white font-black py-2.5 rounded-xl text-sm uppercase tracking-wider shadow transition btn-press">
              ✅ {t("Save Product", "পণ্য সেভ করুন")}
            </button>
            <button type="button" onClick={() => { navigateTab("procurement"); }}
              className="px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl text-sm transition btn-press">
              📥 {t("Go to Stock In", "স্টক ইনে যান")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
