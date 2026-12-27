"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { SearchBox, allCategories, ProductCard, CartRow } from '../shared';
import type { Shop } from '../useShop';

export default function Pos({ shop }: { shop: Shop }) {
  const { rxHere, setRxHere, setRxPhoto, openEdit, isDarkMode, t, filteredMedicines, cart, setSearchTerm, selectedCategory, setSelectedCategory, posDisplayedMedicines, addToCart, currencySymbol, activeThreshold, searchTerm, setShowCustomerPanel, selectedExistingDue, customerName, showCustomerPanel, setCustomerName, setShowCustomerSuggestions, setSelectedExistingDue, customerNameSuggestions, dueList, setCustomerPhone, customerPhone, setShowPhoneSuggestions, customerPhoneSuggestions, handleQuantityChange, removeFromCart, checkShouldRenderTabOption, discountType, setDiscountType, discountValue, setDiscountValue, currentSubTotal, activeDiscountAmount, vatPercentage, calculatedVatAmount, creditUsed, currentPayable, handleCheckoutIntent } = shop;
  const pickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // the same photo can be chosen again
    if (file) { setRxPhoto(file); openEdit(() => setRxPhoto(null)); }
  };
  return (
    <div key="pos-tab" className="animate-tab-content flex flex-col lg:grid lg:grid-cols-12 gap-3">

      {/* Mobile POS split-tab switcher — only visible on small screens */}
      <div className={`lg:hidden flex rounded-xl overflow-hidden border text-sm font-black ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
        <button
          onClick={() => (document.getElementById('pos-products') as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'nearest' })}
          className="flex-1 py-2.5 flex items-center justify-center gap-1.5 bg-indigo-500 text-white"
        >
          🔍 {t("Products", "পণ্য")} <span className="bg-white/20 px-1.5 py-0.5 rounded text-xs">{filteredMedicines.length}</span>
        </button>
        <button
          onClick={() => (document.getElementById('pos-cart') as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'nearest' })}
          className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 ${cart.length > 0 ? 'bg-indigo-500 text-white' : isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}
        >
          🛒 {t("Cart", "কার্ট")} {cart.length > 0 && <span className={`px-1.5 py-0.5 rounded text-xs ${cart.length > 0 ? 'bg-white/20' : 'bg-slate-500/10'}`}>{cart.length}</span>}
        </button>
      </div>

      {/* Left: Product Search */}
      <div id="pos-products" className="lg:col-span-7 flex flex-col gap-3">
        <div className={`ccard cc-teal p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200 shadow-sm'}`}>
          <div className="flex gap-2 flex-wrap">
            <SearchBox
              onSearch={setSearchTerm}
              placeholder={t("Search medicine...", "ওষুধ খুঁজুন...")}
              className={`flex-1 px-3 py-2 text-sm rounded-xl border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
            />
            <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className={`px-2 py-2 text-sm rounded-xl border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}>
              <option value="All">{t("All", "সব")}</option>
              {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="flex gap-2 mt-2">
            <label className="flex-1 cursor-pointer text-center bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm px-3 py-2.5 rounded-xl transition focus-within:ring-2 ring-emerald-300">
              📷 {t("Photo of prescription", "প্রেসক্রিপশনের ছবি তুলুন")}
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pickPhoto} />
            </label>
            <label className={`cursor-pointer font-bold text-sm px-3 py-2.5 rounded-xl transition focus-within:ring-2 ring-emerald-300 ${isDarkMode ? 'bg-slate-700 text-slate-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              🖼️ {t("Gallery", "গ্যালারি")}
              <input type="file" accept="image/*" className="sr-only" onChange={pickPhoto} />
            </label>
          </div>
          <label className={`mt-2 flex items-center gap-2 text-sm font-bold cursor-pointer ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            <input type="checkbox" className="w-4 h-4 accent-emerald-600" checked={rxHere} onChange={e => setRxHere(e.target.checked)} />
            📱 {t("Open prescriptions from the phone app here", "মোবাইল অ্যাপের প্রেসক্রিপশন এখানে খুলবে")}
          </label>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-[55vh] sm:max-h-[55vh] md:max-h-[60vh] overflow-y-auto">
          {/* Unfiltered view mounted every button at once — real cost
              opening the Sell tab once stock grows past a few hundred
              items. Cap the unsearched view; typing narrows it via
              filteredMedicines same as before, uncapped. */}
          {posDisplayedMedicines.map(med => (
            <ProductCard
              key={med.id}
              med={med}
              onAdd={addToCart}
              isDarkMode={isDarkMode}
              currencySymbol={currencySymbol}
              activeThreshold={activeThreshold}
              outText={t("Out", "শেষ")}
              expText={t("Exp", "মেয়াদ")}
              outLabel="out"
              expLabel="exp"
            />
          ))}
          {!searchTerm.trim() && selectedCategory === "All" && (
            <div className="col-span-2 md:col-span-3 text-center py-8 text-slate-400 text-sm italic">
              {t("Type a medicine name above to search.", "ওষুধের নাম লিখে খুঁজুন।")}
            </div>
          )}
          {(searchTerm.trim() || selectedCategory !== "All") && posDisplayedMedicines.length === 0 && (
            <div className="col-span-3 text-center py-8 text-slate-400 italic text-sm">{t("No medicine found.", "কোনো ওষুধ পাওয়া যায়নি।")}</div>
          )}
          {searchTerm.trim() && filteredMedicines.length > 40 && (
            <div className="col-span-2 md:col-span-3 text-center py-1.5 text-slate-400 text-sm italic">
              {t(`Showing top 40 of ${filteredMedicines.length} matches — keep typing to narrow down.`, `${filteredMedicines.length} টির মধ্যে সেরা ৪০টি দেখানো হচ্ছে — আরও নির্দিষ্ট করতে লিখতে থাকুন।`)}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart */}
      <div id="pos-cart" className="lg:col-span-5">
        <div className={`ccard cc-indigo p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500">🛒 {t("Cart", "কার্ট")} ({cart.length})</h3>
            <button
              onClick={() => setShowCustomerPanel(p => !p)}
              className={`flex items-center gap-1.5 text-xs font-black px-2.5 py-1.5 rounded-xl border transition ${selectedExistingDue ? 'bg-red-500 border-red-600 text-white' : customerName ? 'bg-indigo-500 border-indigo-600 text-white' : isDarkMode ? 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700' : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'}`}
            >
              👤 {t("Customer", "গ্রাহক")}
              {selectedExistingDue && <span className="ml-1 font-mono">{selectedExistingDue.totalDue.toFixed(0)}৳ {t("due", "বাকি")}</span>}
            </button>
          </div>

          {/* Customer Panel */}
          {showCustomerPanel && <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="relative">
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Customer Name", "গ্রাহকের নাম")}</label>
              <input
                type="text"
                value={customerName}
                onChange={e => {
                  setCustomerName(e.target.value);
                  setShowCustomerSuggestions(true);
                  if (!e.target.value.trim()) { setSelectedExistingDue(null); }
                }}
                onFocus={() => setShowCustomerSuggestions(true)}
                onBlur={() => setTimeout(() => setShowCustomerSuggestions(false), 200)}
                placeholder={t("Type name or phone...", "নাম বা ফোন লিখুন...")}
                className={`w-full px-2 py-1.5 rounded border text-sm outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
              />
              {/* Customer suggestions from invoices + due list (memoized — see customerNameSuggestions) */}
              {customerNameSuggestions.length > 0 && (
                <div className={`absolute z-30 left-0 right-0 top-full mt-0.5 rounded-xl border shadow-sm overflow-hidden ${isDarkMode ? 'bg-slate-900/50 border-slate-700/40' : 'bg-white/60 border-white/40'}`}>
                  {customerNameSuggestions.map((c, i) => {
                    const due = dueList.find((d: any) => d.customerName.toLowerCase() === c.name.toLowerCase());
                    return (
                      <button
                        key={i}
                        onMouseDown={() => {
                          setCustomerName(c.name);
                          setCustomerPhone(c.phone || customerPhone);
                          if (due) setSelectedExistingDue(due);
                          setShowCustomerSuggestions(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm flex justify-between items-center hover:bg-indigo-500/10 transition ${isDarkMode ? 'text-white' : 'text-slate-800'}`}
                      >
                        <span>
                          <span className="font-bold">{c.name}</span>
                          {c.phone && <span className="font-mono text-xs text-slate-400 ml-2">{c.phone}</span>}
                        </span>
                        {due
                          ? <span className="text-red-500 font-mono font-black text-xs">🔴 {due.totalDue.toFixed(1)} {currencySymbol} {t("due", "বাকি")}</span>
                          : <span className="text-indigo-400 text-xs">✔ {t("no due", "বাকি নেই")}</span>
                        }
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="relative">
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Phone", "ফোন")}</label>
              <input
                type="text"
                value={customerPhone}
                onChange={e => {
                  setCustomerPhone(e.target.value);
                  setShowPhoneSuggestions(true);
                  if (!e.target.value.trim()) { setSelectedExistingDue(null); }
                }}
                onFocus={() => setShowPhoneSuggestions(true)}
                onBlur={() => setTimeout(() => setShowPhoneSuggestions(false), 200)}
                placeholder="01XXXXXXXXX"
                className={`w-full px-2 py-1.5 rounded border text-sm outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
              />
              {/* Phone suggestions (memoized — see customerPhoneSuggestions) */}
              {customerPhoneSuggestions.length > 0 && (
                <div className={`absolute z-30 left-0 right-0 top-full mt-0.5 rounded-xl border shadow-sm overflow-hidden ${isDarkMode ? 'bg-slate-900/50 border-slate-700/40' : 'bg-white/60 border-white/40'}`}>
                  {customerPhoneSuggestions.map((c, i) => {
                    const due = dueList.find((d: any) => d.phone === c.phone);
                    return (
                      <button
                        key={i}
                        onMouseDown={() => {
                          setCustomerPhone(c.phone);
                          setCustomerName(c.name);
                          if (due) setSelectedExistingDue(due);
                          setShowPhoneSuggestions(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm flex justify-between items-center hover:bg-indigo-500/10 transition ${isDarkMode ? 'text-white' : 'text-slate-800'}`}
                      >
                        <span>
                          <span className="font-mono font-bold">{c.phone}</span>
                          <span className="text-xs text-slate-400 ml-2">{c.name}</span>
                        </span>
                        {due
                          ? <span className="text-red-500 font-mono font-black text-xs">🔴 {due.totalDue.toFixed(1)} {currencySymbol} {t("due", "বাকি")}</span>
                          : <span className="text-indigo-400 text-xs">✔ {t("no due", "বাকি নেই")}</span>
                        }
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>}

          {/* Previous due alert */}
          {selectedExistingDue && (
            <div className={`mb-3 px-3 py-2 rounded-xl border text-sm flex items-center justify-between ${isDarkMode ? 'bg-red-950/50 border-red-700' : 'bg-white border-slate-200'}`}>
              <span className={isDarkMode ? 'text-red-300' : 'text-red-700'}>⚠️ {t("Previous due:", "আগের বাকি:")} <strong className="font-mono">{selectedExistingDue.totalDue.toFixed(1)} {currencySymbol}</strong></span>
              <button onClick={() => { setSelectedExistingDue(null); }} className="text-slate-400 hover:text-red-500 text-xs font-bold">✕</button>
            </div>
          )}

          {/* Cart Items */}
          <div className="flex flex-col gap-1.5 max-h-36 sm:max-h-48 overflow-y-auto mb-3">
            {cart.map(item => (
              <CartRow
                key={item.id}
                item={item}
                isDarkMode={isDarkMode}
                currencySymbol={currencySymbol}
                onQtyChange={handleQuantityChange}
                onRemove={removeFromCart}
              />
            ))}
            {cart.length === 0 && <div className="text-center py-6 text-slate-400 text-sm italic">{t("Cart is empty.", "কার্ট খালি।")}</div>}
          </div>

          {/* Discount */}
          {checkShouldRenderTabOption("discount_manager") && cart.length > 0 && (
            <div className="flex gap-2 mb-3">
              <select value={discountType} onChange={e => setDiscountType(e.target.value as "TK" | "PERCENT")} className={`px-2 py-1 text-sm rounded border ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}>
                <option value="TK">{t("Discount (৳)", "ছাড় (৳)")}</option>
                <option value="PERCENT">{t("Discount (%)", "ছাড় (%)")}</option>
              </select>
              <input type="number" value={discountValue} onChange={e => {
                const val = parseFloat(e.target.value) || 0;
                if (discountType === "PERCENT") {
                  if (val > 10) { setDiscountValue("10"); return; }
                } else {
                  const maxTk = (currentSubTotal * 10) / 100;
                  if (val > maxTk) { setDiscountValue(maxTk.toFixed(2)); return; }
                }
                setDiscountValue(e.target.value);
              }} className={`flex-1 px-2 py-1 text-sm rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>
          )}

          {/* Discount limit warning */}
          {checkShouldRenderTabOption("discount_manager") && cart.length > 0 && (() => {
            const discPct = currentSubTotal > 0 ? (activeDiscountAmount / currentSubTotal) * 100 : 0;
            if (discPct >= 10) return (
              <p className="text-xs font-bold text-red-500 mb-2">⚠️ {t("Max discount limit reached (10%)", "সর্বোচ্চ ছাড় সীমায় পৌঁছেছেন (১০%)")}</p>
            );
            return null;
          })()}

          {/* Totals */}
          {cart.length > 0 && (
            <div className="flex flex-col gap-1 text-sm mb-3 border-t pt-2">
              <div className="flex justify-between"><span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{t("Subtotal", "মোট")}</span><span className="font-mono">{currentSubTotal.toFixed(1)} {currencySymbol}</span></div>
              {parseFloat(vatPercentage) > 0 && <div className="flex justify-between"><span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{t("VAT", "ভ্যাট")} ({vatPercentage}%)</span><span className="font-mono">+{calculatedVatAmount.toFixed(1)} {currencySymbol}</span></div>}
              {activeDiscountAmount > 0 && <div className="flex justify-between text-red-500"><span>{t("Discount", "ছাড়")}</span><span className="font-mono">-{activeDiscountAmount.toFixed(1)} {currencySymbol}</span></div>}
              {creditUsed > 0 && <div className="flex justify-between text-emerald-500"><span>💳 {t("Store credit", "স্টোর ক্রেডিট")}</span><span className="font-mono">-{creditUsed.toFixed(1)} {currencySymbol}</span></div>}
              <div className="flex justify-between font-black text-indigo-500 border-t pt-1"><span>{t("Total Payable", "মোট পরিশোধ")}</span><span className="font-mono text-base">{currentPayable.toFixed(1)} {currencySymbol}</span></div>
              {selectedExistingDue && (
                <>
                  <div className="flex justify-between text-red-500 font-bold"><span>+ {t("Prev. Due", "আগের বাকি")}</span><span className="font-mono">{selectedExistingDue.totalDue.toFixed(1)} {currencySymbol}</span></div>
                  <div className="flex justify-between font-black text-orange-500 border-t pt-1"><span>{t("Grand Total", "সর্বমোট")}</span><span className="font-mono text-base">{(currentPayable + selectedExistingDue.totalDue).toFixed(1)} {currencySymbol}</span></div>
                </>
              )}
            </div>
          )}

          <button onClick={handleCheckoutIntent} disabled={cart.length === 0} className="w-full bg-gradient-to-r from-indigo-500 to-emerald-500 text-white text-sm font-black py-2.5 rounded-xl uppercase tracking-wider shadow-sm hover:from-indigo-600 hover:to-emerald-600 transition disabled:opacity-40">
            🚀 {t("Create Invoice", "বিল তৈরি করুন")}
          </button>
        </div>
      </div>
    </div>
  );
}
