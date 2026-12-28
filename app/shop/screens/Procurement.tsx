"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { allCategories, More, redIf } from '../shared';
import type { Shop } from '../useShop';

export default function Procurement({ shop }: { shop: Shop }) {
  const { setBillPhoto, openEdit, pBillNo, setPBillNo, t, suggestionRef, pCompanyName, handleCompanyInputChange, showSuggestions, companySuggestions, setPCompanyName, setShowSuggestions, deleteCompanySuggestion, addItemToPurchaseCart, medicineSuggestRef, pMedicineName, handleMedicineNameInputChange, showMedicineSuggestions, pMedicineSuggestions, setPMedicineName, setPUnitPriceBox, setPRetailPrice, setPCategory, setShowMedicineSuggestions, deleteMedicineNameSuggestion, pCategory, pGenericName, setPGenericName, pBatchNo, setPBatchNo, pQuantity, handleQuantityInputChange, pUnitPriceBox, handleUnitPriceInputChange, pTotalCost, handleTotalCostInputChange, pRetailPrice, pExpireDate, setPExpireDate, pRackLocation, setPRackLocation, pLowStockAlert, setPLowStockAlert, lowStockThreshold, purchaseCart, removeItemFromPurchaseCart, bulkCartTotalCost, currencySymbol, pAmountPaid, setPAmountPaid, paidFromDrawer, setPaidFromDrawer, currentUserRole, bulkCartCalculatedDue, handleBulkPurchaseMasterSubmit, checkShouldRenderTabOption, grandTotalPurchaseCost, grandTotalPurchaseDue, purchaseList } = shop;
  const pickBill = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // the same photo can be chosen again
    if (file) { setBillPhoto(file); openEdit(() => setBillPhoto(null)); }
  };
  return (
    <div className="grid grid-cols-1 xl:grid-cols-8 gap-4">

      {/* Left: Add Items */}
      <div className="xl:col-span-5 flex flex-col gap-3">
        <div className="p-4 rounded-xl border bg-surface border-line">
          <h3 className="text-base font-semibold text-ink mb-3">{t("Add Medicine to Purchase", "ক্রয়ে ওষুধ যোগ করুন")}</h3>

          {/* Photo of the supplier's bill */}
          <div className="flex gap-2 mb-3">
            <label className="btn btn-primary flex-1">
              <Icon name="camera" /> {t("Photo of the supplier's bill", "কেনার রিসিটের ছবি তুলুন")}
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pickBill} />
            </label>
            <label className="btn">
              <Icon name="gallery" /> {t("Gallery", "গ্যালারি")}
              <input type="file" accept="image/*" className="sr-only" onChange={pickBill} />
            </label>
          </div>

          {/* Company Name */}
          <div className="mb-3" ref={suggestionRef}>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Company / Supplier Name", "কোম্পানি / সরবরাহকারীর নাম")} *</label>
            <input
              type="text"
              value={pCompanyName}
              onChange={e => handleCompanyInputChange(e.target.value)}
              placeholder={t("Type company name...", "কোম্পানির নাম লিখুন...")}
              className="w-full"
            />
            {showSuggestions && companySuggestions.length > 0 && (
              <div className="absolute z-20 w-72 max-h-48 overflow-y-auto rounded-xl border mt-1 bg-surface border-line">
                {companySuggestions.map(name => (
                  <div key={name} className="flex items-center justify-between px-3 py-1.5 cursor-pointer text-sm font-semibold hover:bg-tint text-ink">
                    <span onClick={() => { setPCompanyName(name); setShowSuggestions(false); }} className="flex-1">{name}</span>
                    <button onClick={() => deleteCompanySuggestion(name)} aria-label={t("Remove", "বাদ দিন")} className="btn btn-icon btn-sm hover:!text-bad"><Icon name="close" /> {t("Delete", "মুছুন")}</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Medicine Add Form */}
          <form onSubmit={addItemToPurchaseCart} className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">

            {/* Medicine Name with suggestion */}
            <div className="col-span-2 md:col-span-2" ref={medicineSuggestRef}>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Medicine Name", "ওষুধের নাম")} *</label>
              <input
                type="text"
                value={pMedicineName}
                onChange={e => handleMedicineNameInputChange(e.target.value)}
                placeholder={t("Type medicine name...", "ওষুধের নাম লিখুন...")}
                className="w-full"
              />
              {showMedicineSuggestions && pMedicineSuggestions.length > 0 && (
                <div className="absolute z-20 w-72 max-h-48 overflow-y-auto rounded-xl border mt-1 bg-surface border-line">
                  {pMedicineSuggestions.map(item => (
                    <div key={item.name} className="flex items-center justify-between px-3 py-1.5 cursor-pointer text-sm font-semibold hover:bg-tint text-ink">
                      <span onClick={() => {
                        setPMedicineName(item.name);
                        if (item.buyPrice > 0) setPUnitPriceBox(item.buyPrice.toString());
                        if (item.sellPrice > 0) setPRetailPrice(item.sellPrice.toString());
                        if (item.company) setPCompanyName(item.company);
                        if ((item as any).category) setPCategory((item as any).category);
                        setShowMedicineSuggestions(false);
                      }} className="flex-1">
                        <span className="font-medium">{item.name}</span>
                        {item.buyPrice > 0 && <span className="ml-2 text-sm text-mute tnum">Buy: {item.buyPrice} | Sell: {item.sellPrice}</span>}
                        {item.company && <span className="ml-1 text-sm text-ink">· {item.company}</span>}
                      </span>
                      <button type="button" onClick={() => deleteMedicineNameSuggestion(item.name)} aria-label={t("Remove", "বাদ দিন")} className="btn btn-icon btn-sm hover:!text-bad"><Icon name="close" /> {t("Delete", "মুছুন")}</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Type", "ধরন")}</label>
              <select value={pCategory} onChange={e => setPCategory(e.target.value)} className="w-full">
                {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Generic Name", "জেনেরিক নাম")}</label>
              <input type="text" value={pGenericName} onChange={e => setPGenericName(e.target.value)} placeholder="e.g. Paracetamol" className="w-full" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Batch No", "ব্যাচ নং")}</label>
              <input type="text" value={pBatchNo} onChange={e => setPBatchNo(e.target.value)} placeholder="Optional" className="w-full" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Quantity *", "পরিমাণ *")}</label>
              <input type="number" value={pQuantity} onChange={e => handleQuantityInputChange(e.target.value)} placeholder="e.g. 100" className="w-full tnum" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Buy Price (each)", "ক্রয় মূল্য (প্রতিটি)")}</label>
              <input type="number" step="any" value={pUnitPriceBox} onChange={e => handleUnitPriceInputChange(e.target.value)} placeholder="e.g. 8" className="w-full tnum" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Total Cost *", "মোট খরচ *")}</label>
              <input type="number" step="any" value={pTotalCost} onChange={e => handleTotalCostInputChange(e.target.value)} placeholder="e.g. 800" className="w-full tnum" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Sell Price (each)", "বিক্রয় মূল্য (প্রতিটি)")}</label>
              <input type="number" step="any" value={pRetailPrice} onChange={e => setPRetailPrice(e.target.value)} placeholder="e.g. 10" className="w-full tnum" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Expiry Date", "মেয়াদ তারিখ")}</label>
              <input type="date" value={pExpireDate} onChange={e => setPExpireDate(e.target.value)} className="w-full tnum" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Rack Location", "র্যাক")}</label>
              <input type="text" value={pRackLocation} onChange={e => setPRackLocation(e.target.value)} placeholder="e.g. A-3" className="w-full" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-mute"><Icon name="alert" /> {t("Low Stock Alert (qty)", "কম স্টক সতর্কতা (পরিমাণ)")}</label>
              <input type="number" value={pLowStockAlert} onChange={e => setPLowStockAlert(e.target.value)} placeholder={`${t("Default:", "ডিফল্ট:")} ${lowStockThreshold}`} className="w-full tnum" />
            </div>

            <div className="col-span-full text-right">
              <button type="submit" className="btn btn-primary">+ {t("Add to List", "তালিকায় যোগ করুন")}</button>
            </div>
          </form>
        </div>

        {/* Purchase Cart */}
        {purchaseCart.length > 0 && (
          <div className="p-3 rounded-xl border bg-surface border-line">
            <h4 className="text-sm font-semibold text-ink mb-2">{t("Items Added", "যোগ করা আইটেম")} ({purchaseCart.length})</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm stack" style={{ minWidth: '500px' }}>
                <thead>
                  <tr className="font-semibold text-mute border-b border-line">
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
                    <tr key={item.id} className="border-b border-line">
                      <td className="p-1 font-medium k-name">{item.medicineName}</td>
                      <td data-l={t("Type", "ধরন")} className="p-1 text-center text-mute">{item.category}</td>
                      <td data-l={t("Qty", "পরিমাণ")} className="p-1 text-center tnum">{item.quantity}</td>
                      <td data-l={t("Buy Price", "ক্রয় মূল্য")} className="p-1 text-right tnum">{item.unitPrice.toFixed(2)}</td>
                      <td data-l={t("Sell Price", "বিক্রয় মূল্য")} className="p-1 text-right tnum text-ink">{item.retailPrice.toFixed(2)}</td>
                      <td data-l={t("Total", "মোট")} className="p-1 text-right tnum font-semibold">{item.totalCost.toFixed(1)}</td>
                      <td className="p-1 text-center k-act"><button onClick={() => removeItemFromPurchaseCart(item.id)} className="text-bad hover:underline"><Icon name="close" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 pt-3 border-t flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-sm flex-wrap">
                <span className="text-mute">{t("Total:", "মোট:")} <strong className="text-ink tnum">{bulkCartTotalCost.toFixed(1)} {currencySymbol}</strong></span>
                <div>
                  <label className="text-sm font-medium mr-1 text-mute">{t("Paid:", "পরিশোধ:")}</label>
                  <input type="number" value={pAmountPaid} onChange={e => setPAmountPaid(e.target.value)} placeholder={t("Empty = full", "খালি = পুরো")} className="tnum w-28" />
                </div>
                <input type="text" value={pBillNo} onChange={e => setPBillNo(e.target.value)} aria-label={t("Bill number", "রিসিট নম্বর")} placeholder={t("Bill no.", "রিসিট নং")} className="w-28" />
                <select value={paidFromDrawer ? "cash" : "other"} onChange={e => setPaidFromDrawer(e.target.value === "cash")}>
                    <option value="cash">{t("From cash drawer", "ক্যাশ বাক্স থেকে")}</option>
                    <option value="other">{t("bKash / bank / own money", "বিকাশ / ব্যাংক / নিজের টাকা")}</option>
                  </select>
                {currentUserRole === "ADMIN" && <span className={`font-medium tnum ${redIf(bulkCartCalculatedDue, "text-mute")}`}>{t("Due:", "বাকি:")} {bulkCartCalculatedDue.toFixed(1)}</span>}
              </div>
              <button onClick={handleBulkPurchaseMasterSubmit} className="btn btn-primary">
                <Icon name="stockIn" /> {t("Save Purchase", "ক্রয় সংরক্ষণ")}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right: Purchase History */}
      {checkShouldRenderTabOption("purchase_reports") && (
        <div className="xl:col-span-3">
          <div className="p-3 rounded-xl border bg-surface border-line">
            <h3 className="text-base font-semibold text-ink mb-2">{t("Purchase History", "ক্রয়ের ইতিহাস")}</h3>
            {currentUserRole === "ADMIN" && (
              <div className="mb-2 text-sm flex justify-between">
                <span className="text-mute">{t("Total:", "মোট:")} <strong className="text-ink tnum">{grandTotalPurchaseCost.toFixed(1)} {currencySymbol}</strong></span>
                <span className={`font-medium ${redIf(grandTotalPurchaseDue, "text-mute")}`}>{t("Due:", "বাকি:")} <strong className="tnum">{grandTotalPurchaseDue.toFixed(1)}</strong></span>
              </div>
            )}
            <div className="flex flex-col gap-2 max-h-[500px] overflow-y-auto">
              <More list={purchaseList} size={30}>{log => (
                <div key={log.id} className="py-2.5 border-b flex flex-col gap-1 text-sm border-line">
                  <div className="flex items-center justify-between font-medium">
                    <span className="text-ink truncate max-w-[140px]">{log.medicineName}</span>
                    {currentUserRole === "ADMIN" && <span className="tnum text-mute">{log.totalCost.toFixed(1)} {currencySymbol}</span>}
                  </div>
                  <div className="flex items-center justify-between text-sm text-mute font-semibold">
                    <span>{log.companyName}</span>
                    <span>{log.quantity} pcs</span>
                  </div>
                  <div className="flex items-center justify-between text-sm tnum border-t pt-1 border-line text-mute">
                    {currentUserRole === "ADMIN" ? <span>{t("Due:", "বাকি:")} <strong className={log.due > 0 ? 'text-bad' : 'text-mute'}>{log.due.toFixed(1)}</strong></span> : <span>-</span>}
                    <span>{log.dateString}</span>
                  </div>
                </div>
              )}</More>
              {purchaseList.length === 0 && <div className="p-6 text-center text-mute text-sm">{t("No purchase history.", "কোনো ক্রয়ের ইতিহাস নেই।")}</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
