"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { allCategories, More } from '../shared';
import type { Shop } from '../useShop';

export default function Procurement({ shop }: { shop: Shop }) {
  const { setBillPhoto, openEdit, pBillNo, setPBillNo, isDarkMode, t, suggestionRef, pCompanyName, handleCompanyInputChange, showSuggestions, companySuggestions, setPCompanyName, setShowSuggestions, deleteCompanySuggestion, addItemToPurchaseCart, medicineSuggestRef, pMedicineName, handleMedicineNameInputChange, showMedicineSuggestions, pMedicineSuggestions, setPMedicineName, setPUnitPriceBox, setPRetailPrice, setPCategory, setShowMedicineSuggestions, deleteMedicineNameSuggestion, pCategory, pGenericName, setPGenericName, pBatchNo, setPBatchNo, pQuantity, handleQuantityInputChange, pUnitPriceBox, handleUnitPriceInputChange, pTotalCost, handleTotalCostInputChange, pRetailPrice, pExpireDate, setPExpireDate, pRackLocation, setPRackLocation, pLowStockAlert, setPLowStockAlert, lowStockThreshold, purchaseCart, removeItemFromPurchaseCart, bulkCartTotalCost, currencySymbol, pAmountPaid, setPAmountPaid, paidFromDrawer, setPaidFromDrawer, currentUserRole, bulkCartCalculatedDue, handleBulkPurchaseMasterSubmit, checkShouldRenderTabOption, grandTotalPurchaseCost, grandTotalPurchaseDue, purchaseList } = shop;
  const pickBill = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // the same photo can be chosen again
    if (file) { setBillPhoto(file); openEdit(() => setBillPhoto(null)); }
  };
  return (
    <div className="grid grid-cols-1 xl:grid-cols-8 gap-4">

      {/* Left: Add Items */}
      <div className="xl:col-span-5 flex flex-col gap-3">
        <div className={`ccard cc-orange p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
          <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500 mb-3">📥 {t("Add Medicine to Purchase", "ক্রয়ে ওষুধ যোগ করুন")}</h3>

          {/* Photo of the supplier's bill */}
          <div className="flex gap-2 mb-3">
            <label className="flex-1 cursor-pointer text-center bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm px-3 py-2.5 rounded-xl transition focus-within:ring-2 ring-emerald-300">
              📷 {t("Photo of the supplier's bill", "কেনার রিসিটের ছবি তুলুন")}
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pickBill} />
            </label>
            <label className={`cursor-pointer font-bold text-sm px-3 py-2.5 rounded-xl transition focus-within:ring-2 ring-emerald-300 ${isDarkMode ? 'bg-slate-700 text-slate-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              🖼️ {t("Gallery", "গ্যালারি")}
              <input type="file" accept="image/*" className="sr-only" onChange={pickBill} />
            </label>
          </div>

          {/* Company Name */}
          <div className="mb-3" ref={suggestionRef}>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Company / Supplier Name", "কোম্পানি / সরবরাহকারীর নাম")} *</label>
            <input
              type="text"
              value={pCompanyName}
              onChange={e => handleCompanyInputChange(e.target.value)}
              placeholder={t("Type company name...", "কোম্পানির নাম লিখুন...")}
              className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
            />
            {showSuggestions && companySuggestions.length > 0 && (
              <div className={`absolute z-20 w-72 max-h-48 overflow-y-auto rounded-xl shadow-sm border mt-1 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                {companySuggestions.map(name => (
                  <div key={name} className={`flex items-center justify-between px-3 py-1.5 cursor-pointer text-sm font-semibold hover:bg-indigo-500/10 ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                    <span onClick={() => { setPCompanyName(name); setShowSuggestions(false); }} className="flex-1">{name}</span>
                    <button onClick={() => deleteCompanySuggestion(name)} className="text-red-400 hover:text-red-600 text-sm ml-2 font-black">✕ {t("Delete", "মুছুন")}</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Medicine Add Form */}
          <form onSubmit={addItemToPurchaseCart} className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">

            {/* Medicine Name with suggestion */}
            <div className="col-span-2 md:col-span-2" ref={medicineSuggestRef}>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Medicine Name", "ওষুধের নাম")} *</label>
              <input
                type="text"
                value={pMedicineName}
                onChange={e => handleMedicineNameInputChange(e.target.value)}
                placeholder={t("Type medicine name...", "ওষুধের নাম লিখুন...")}
                className={`w-full px-2.5 py-1.5 rounded border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
              />
              {showMedicineSuggestions && pMedicineSuggestions.length > 0 && (
                <div className={`absolute z-20 w-72 max-h-48 overflow-y-auto rounded-xl shadow-sm border mt-1 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  {pMedicineSuggestions.map(item => (
                    <div key={item.name} className={`flex items-center justify-between px-3 py-1.5 cursor-pointer text-sm font-semibold hover:bg-indigo-500/10 ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                      <span onClick={() => {
                        setPMedicineName(item.name);
                        if (item.buyPrice > 0) setPUnitPriceBox(item.buyPrice.toString());
                        if (item.sellPrice > 0) setPRetailPrice(item.sellPrice.toString());
                        if (item.company) setPCompanyName(item.company);
                        if ((item as any).category) setPCategory((item as any).category);
                        setShowMedicineSuggestions(false);
                      }} className="flex-1">
                        <span className="font-bold">{item.name}</span>
                        {item.buyPrice > 0 && <span className="ml-2 text-sm text-slate-400 font-mono">Buy: {item.buyPrice} | Sell: {item.sellPrice}</span>}
                        {item.company && <span className="ml-1 text-sm text-indigo-400">· {item.company}</span>}
                      </span>
                      <button type="button" onClick={() => deleteMedicineNameSuggestion(item.name)} className="text-red-400 hover:text-red-600 text-sm ml-2 font-black">✕ {t("Delete", "মুছুন")}</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Type", "ধরন")}</label>
              <select value={pCategory} onChange={e => setPCategory(e.target.value)} className={`w-full px-2.5 py-1.5 rounded border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}>
                {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Generic Name", "জেনেরিক নাম")}</label>
              <input type="text" value={pGenericName} onChange={e => setPGenericName(e.target.value)} placeholder="e.g. Paracetamol" className={`w-full px-2.5 py-1.5 rounded border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>

            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Batch No", "ব্যাচ নং")}</label>
              <input type="text" value={pBatchNo} onChange={e => setPBatchNo(e.target.value)} placeholder="Optional" className={`w-full px-2.5 py-1.5 rounded border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>

            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Quantity *", "পরিমাণ *")}</label>
              <input type="number" value={pQuantity} onChange={e => handleQuantityInputChange(e.target.value)} placeholder="e.g. 100" className={`w-full px-2.5 py-1.5 rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>

            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Buy Price (each)", "ক্রয় মূল্য (প্রতিটি)")}</label>
              <input type="number" step="any" value={pUnitPriceBox} onChange={e => handleUnitPriceInputChange(e.target.value)} placeholder="e.g. 8" className={`w-full px-2.5 py-1.5 rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>

            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Total Cost *", "মোট খরচ *")}</label>
              <input type="number" step="any" value={pTotalCost} onChange={e => handleTotalCostInputChange(e.target.value)} placeholder="e.g. 800" className={`w-full px-2.5 py-1.5 rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>

            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Sell Price (each)", "বিক্রয় মূল্য (প্রতিটি)")}</label>
              <input type="number" step="any" value={pRetailPrice} onChange={e => setPRetailPrice(e.target.value)} placeholder="e.g. 10" className={`w-full px-2.5 py-1.5 rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>

            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Expiry Date", "মেয়াদ তারিখ")}</label>
              <input type="date" value={pExpireDate} onChange={e => setPExpireDate(e.target.value)} className={`w-full px-2.5 py-1.5 rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>

            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Rack Location", "র্যাক")}</label>
              <input type="text" value={pRackLocation} onChange={e => setPRackLocation(e.target.value)} placeholder="e.g. A-3" className={`w-full px-2.5 py-1.5 rounded border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>

            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>⚠️ {t("Low Stock Alert (qty)", "কম স্টক সতর্কতা (পরিমাণ)")}</label>
              <input type="number" value={pLowStockAlert} onChange={e => setPLowStockAlert(e.target.value)} placeholder={`${t("Default:", "ডিফল্ট:")} ${lowStockThreshold}`} className={`w-full px-2.5 py-1.5 rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>

            <div className="col-span-full text-right">
              <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white font-black px-5 py-2 rounded-xl uppercase tracking-wider shadow-sm transition">+ {t("Add to List", "তালিকায় যোগ করুন")}</button>
            </div>
          </form>
        </div>

        {/* Purchase Cart */}
        {purchaseCart.length > 0 && (
          <div className={`ccard cc-orange p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200 shadow-sm'}`}>
            <h4 className="text-sm font-black uppercase text-indigo-500 mb-2">📋 {t("Items Added", "যোগ করা আইটেম")} ({purchaseCart.length})</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" style={{ minWidth: '500px' }}>
                <thead>
                  <tr className={`font-black text-slate-400 border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                    <th className="p-1 text-left">{t("Medicine", "ওষুধ")}</th>
                    <th className="p-1 text-center">{t("Type", "ধরন")}</th>
                    <th className="p-1 text-center">{t("Qty", "পরিমাণ")}</th>
                    <th className="p-1 text-right">{t("Buy Price", "ক্রয় মূল্য")}</th>
                    <th className="p-1 text-right">{t("Sell Price", "বিক্রয় মূল্য")}</th>
                    <th className="p-1 text-right">{t("Total", "মোট")}</th>
                    <th className="p-1"></th>
                  </tr>
                </thead>
                <tbody>
                  {purchaseCart.map(item => (
                    <tr key={item.id} className={`border-b ${isDarkMode ? 'border-slate-700/50' : 'border-slate-100'}`}>
                      <td className="p-1 font-bold">{item.medicineName}</td>
                      <td className="p-1 text-center text-slate-400">{item.category}</td>
                      <td className="p-1 text-center font-mono">{item.quantity}</td>
                      <td className="p-1 text-right font-mono">{item.unitPrice.toFixed(2)}</td>
                      <td className="p-1 text-right font-mono text-emerald-500">{item.retailPrice.toFixed(2)}</td>
                      <td className="p-1 text-right font-mono font-black">{item.totalCost.toFixed(1)}</td>
                      <td className="p-1 text-center"><button onClick={() => removeItemFromPurchaseCart(item.id)} className="text-red-500 hover:underline">✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 pt-3 border-t flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-sm flex-wrap">
                <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{t("Total:", "মোট:")} <strong className="text-indigo-500 font-mono">{bulkCartTotalCost.toFixed(1)} {currencySymbol}</strong></span>
                <div>
                  <label className={`text-sm font-bold mr-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Paid:", "পরিশোধ:")}</label>
                  <input type="number" value={pAmountPaid} onChange={e => setPAmountPaid(e.target.value)} placeholder={t("Empty = full", "খালি = পুরো")} className={`px-2 py-1 rounded border text-sm outline-none font-mono w-28 ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
                </div>
                <input type="text" value={pBillNo} onChange={e => setPBillNo(e.target.value)} aria-label={t("Bill number", "রিসিট নম্বর")} placeholder={t("Bill no.", "রিসিট নং")} className={`px-2 py-1 rounded border text-sm outline-none w-28 ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
                <select value={paidFromDrawer ? "cash" : "other"} onChange={e => setPaidFromDrawer(e.target.value === "cash")} className={`px-2 py-1 rounded border text-sm outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}>
                    <option value="cash">💵 {t("From cash drawer", "ক্যাশ বাক্স থেকে")}</option>
                    <option value="other">🏦 {t("bKash / bank / own money", "বিকাশ / ব্যাংক / নিজের টাকা")}</option>
                  </select>
                {currentUserRole === "ADMIN" && <span className="text-red-400 font-bold font-mono">{t("Due:", "বাকি:")} {bulkCartCalculatedDue.toFixed(1)}</span>}
              </div>
              <button onClick={handleBulkPurchaseMasterSubmit} className="bg-indigo-500 hover:bg-indigo-600 text-white font-black text-sm px-5 py-2 rounded-xl uppercase tracking-wider shadow transition">
                📥 {t("Save Purchase", "ক্রয় সংরক্ষণ")}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right: Purchase History */}
      {checkShouldRenderTabOption("purchase_reports") && (
        <div className="xl:col-span-3">
          <div className={`ccard cc-emerald p-3 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
            <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500 mb-2">{t("Purchase History", "ক্রয়ের ইতিহাস")}</h3>
            {currentUserRole === "ADMIN" && (
              <div className="mb-2 text-sm flex justify-between">
                <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{t("Total:", "মোট:")} <strong className="text-indigo-500 font-mono">{grandTotalPurchaseCost.toFixed(1)} {currencySymbol}</strong></span>
                <span className="text-red-400 font-bold">{t("Due:", "বাকি:")} <strong className="font-mono">{grandTotalPurchaseDue.toFixed(1)}</strong></span>
              </div>
            )}
            <div className="flex flex-col gap-2 max-h-[500px] overflow-y-auto">
              <More list={purchaseList} size={30}>{log => (
                <div key={log.id} className={`p-2.5 rounded-xl border flex flex-col gap-1 text-sm ${isDarkMode ? 'bg-slate-900/60 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-indigo-500 truncate max-w-[140px]">{log.medicineName}</span>
                    {currentUserRole === "ADMIN" && <span className="font-mono text-slate-400">{log.totalCost.toFixed(1)} {currencySymbol}</span>}
                  </div>
                  <div className="flex items-center justify-between text-sm text-slate-400 font-semibold">
                    <span>{log.companyName}</span>
                    <span>{log.quantity} pcs</span>
                  </div>
                  <div className="flex items-center justify-between text-sm font-mono border-t pt-1 border-slate-700/5 text-slate-400">
                    {currentUserRole === "ADMIN" ? <span>{t("Due:", "বাকি:")} <strong className={log.due > 0 ? 'text-red-400' : 'text-slate-400'}>{log.due.toFixed(1)}</strong></span> : <span>-</span>}
                    <span>{log.dateString}</span>
                  </div>
                </div>
              )}</More>
              {purchaseList.length === 0 && <div className="p-6 text-center italic text-slate-400 text-sm">{t("No purchase history.", "কোনো ক্রয়ের ইতিহাস নেই।")}</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
