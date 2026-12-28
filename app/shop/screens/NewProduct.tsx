"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { allCategories } from '../shared';
import type { Shop } from '../useShop';

export default function NewProduct({ shop }: { shop: Shop }) {
  const { t, handleSaveNewProduct, npCompanyRef, npCompanyName, handleNpCompanyChange, showNpCompanySuggestions, npCompanySuggestions, setNpCompanyName, setShowNpCompanySuggestions, npMedRef, npMedicineName, handleNpMedNameChange, showNpMedSuggestions, npMedSuggestions, handleNpMedSelect, npGenericName, setNpGenericName, npCategory, setNpCategory, currencySymbol, npBuyPrice, setNpBuyPrice, npSalePrice, setNpSalePrice, setNpMedicineName, navigateTab } = shop;
  return (
    <div key="new-product-tab" className="max-w-lg mx-auto">
      <div className="p-5 rounded-xl border bg-surface border-line">
        <h2 className="text-sm font-semibold text-ink mb-1">{t("Add New Product", "নতুন পণ্য যোগ করুন")}</h2>
        <p className="text-sm mb-4 text-mute">
          {t("Product will be saved to the database. Go to Stock In to add quantity — only then it appears in Sell.", "পণ্য ডেটাবেজে সেভ হবে। স্টক ইন থেকে পরিমাণ যোগ করলে তবেই বিক্রয়তে আসবে।")}
        </p>

        <form onSubmit={handleSaveNewProduct} className="flex flex-col gap-3">

          {/* Company Name */}
          <div className="relative" ref={npCompanyRef}>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Company Name", "কোম্পানির নাম")}</label>
            <input
              type="text"
              value={npCompanyName}
              onChange={e => handleNpCompanyChange(e.target.value)}
              placeholder={t("e.g. Square Pharmaceuticals...", "যেমন: স্কয়ার ফার্মা...")}
              className="w-full"
            />
            {showNpCompanySuggestions && npCompanySuggestions.length > 0 && (
              <div className="absolute z-30 w-full mt-1 rounded-xl border max-h-40 overflow-y-auto bg-tint border-line">
                {npCompanySuggestions.slice(0, 8).map(c => (
                  <button type="button" key={c} onClick={() => { setNpCompanyName(c); setShowNpCompanySuggestions(false); }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-tint transition text-ink">
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Medicine Name */}
          <div className="relative" ref={npMedRef}>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Medicine Name *", "ওষুধের নাম *")}</label>
            <input
              type="text"
              value={npMedicineName}
              onChange={e => handleNpMedNameChange(e.target.value)}
              placeholder={t("e.g. Napa 500mg...", "যেমন: নাপা ৫০০মিগ্রা...")}
              className="w-full"
              required
            />
            {showNpMedSuggestions && npMedSuggestions.length > 0 && (
              <div className="absolute z-30 w-full mt-1 rounded-xl border max-h-48 overflow-y-auto bg-tint border-line">
                {npMedSuggestions.slice(0, 10).map(item => (
                  <button type="button" key={item.name} onClick={() => handleNpMedSelect(item)}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-tint transition text-ink">
                    <span className="font-medium">{item.name}</span>
                    {item.buyPrice > 0 && <span className="ml-2 text-ink tnum text-sm">Buy: {item.buyPrice} / Sell: {item.sellPrice}</span>}
                    {item.company && <span className="ml-2 text-sm text-mute">{item.company}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Generic Name */}
          <div>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Generic Name", "জেনেরিক নাম")}</label>
            <input
              type="text"
              value={npGenericName}
              onChange={e => setNpGenericName(e.target.value)}
              placeholder={t("e.g. Paracetamol...", "যেমন: প্যারাসিটামল...")}
              className="w-full"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Category", "ক্যাটাগরি")}</label>
            <select value={npCategory} onChange={e => setNpCategory(e.target.value)}
              className="w-full">
              {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          {/* Buy Price & Sale Price */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Buy Price *", "ক্রয় মূল্য *")} ({currencySymbol})</label>
              <input
                type="number"
                value={npBuyPrice}
                onChange={e => setNpBuyPrice(e.target.value)}
                placeholder="0.00"
                step="0.01"
                className="w-full tnum"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Sale Price *", "বিক্রয় মূল্য *")} ({currencySymbol})</label>
              <input
                type="number"
                value={npSalePrice}
                onChange={e => setNpSalePrice(e.target.value)}
                placeholder="0.00"
                step="0.01"
                className="w-full tnum"
                required
              />
            </div>
          </div>

          {/* Info box */}
          <div className="rounded-xl p-3 text-sm flex items-start gap-2 bg-warn-soft border border-warn-line text-warn">
            <span className="text-base shrink-0"><Icon name="info" /></span>
            <span>{t("After adding, this product will appear in Stock In suggestions. Add quantity via Stock In — it will then become available in Sell.", "যোগ করার পর এই পণ্য স্টক ইন-এ সাজেশনে আসবে। স্টক ইন থেকে পরিমাণ যোগ করলে তবেই বিক্রয়তে দেখা যাবে।")}</span>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => { setNpMedicineName(""); setNpCompanyName(""); setNpGenericName(""); setNpBuyPrice(""); setNpSalePrice(""); setNpCategory("Tablet"); }}
              className="btn">
              {t("Clear", "মুছুন")}
            </button>
            <button type="submit" className="btn btn-primary flex-1 btn-press">
              <Icon name="ok" /> {t("Save Product", "পণ্য সেভ করুন")}
            </button>
            <button type="button" onClick={() => { navigateTab("procurement"); }}
              className="btn btn-primary btn-press">
              <Icon name="stockIn" /> {t("Go to Stock In", "স্টক ইনে যান")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
