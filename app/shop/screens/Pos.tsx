"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Icon } from '../icons';
import { SearchBox, allCategories, ProductCard, CartRow } from '../shared';
import { splitName, useTopSellers } from '../topSellers';
import type { Shop } from '../useShop';

export default function Pos({ shop }: { shop: Shop }) {
  const { rxHere, setRxHere, setRxPhoto, openEdit, t, filteredMedicines, cart, setSearchTerm, selectedCategory, setSelectedCategory, posDisplayedMedicines, addToCart, currencySymbol, activeThreshold, searchTerm, setShowCustomerPanel, selectedExistingDue, customerName, showCustomerPanel, setCustomerName, setShowCustomerSuggestions, setSelectedExistingDue, customerNameSuggestions, dueList, setCustomerPhone, customerPhone, setShowPhoneSuggestions, customerPhoneSuggestions, handleQuantityChange, removeFromCart, checkShouldRenderTabOption, discountType, setDiscountType, discountValue, setDiscountValue, currentSubTotal, activeDiscountAmount, vatPercentage, calculatedVatAmount, creditUsed, currentPayable, handleCheckoutIntent } = shop;
  const pickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // the same photo can be chosen again
    if (file) { setRxPhoto(file); openEdit(() => setRxPhoto(null)); }
  };
  const asked = !!searchTerm.trim() || selectedCategory !== 'All';
  const top = useTopSellers(shop, !asked);
  const atLimit = currentSubTotal > 0 && (activeDiscountAmount / currentSubTotal) * 100 >= 10;
  const money = (n: number) => `${n.toFixed(1)} ${currencySymbol}`;
  const line = (label: React.ReactNode, value: string, look = 'text-mute') => <div className={`flex justify-between ${look}`}><span>{label}</span><span className="tnum">{value}</span></div>;

  // Known customers offered while typing a name or a phone number
  const known = (list: any[], byPhone: boolean, hide: () => void) => list.length > 0 && (
    <div className="pop absolute z-30 left-0 right-0 top-full mt-1 p-1 max-h-64 overflow-y-auto">
      {list.map((c, i) => {
        const due = dueList.find((d: any) => byPhone ? d.phone === c.phone : d.customerName.toLowerCase() === c.name.toLowerCase());
        return (
          <button key={i} type="button" className="flex items-center justify-between gap-2 w-full px-3 py-2 rounded-lg text-left hover:bg-tint"
            onMouseDown={() => { setCustomerName(c.name); setCustomerPhone(byPhone ? c.phone : c.phone || customerPhone); if (due) setSelectedExistingDue(due); hide(); }}>
            <span className="min-w-0"><span className="block font-medium truncate">{byPhone ? c.phone : c.name}</span><span className="block text-[13px] text-mute truncate">{byPhone ? c.name : c.phone}</span></span>
            {due && <span className="chip chip-bad tnum">{money(due.totalDue)}</span>}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_440px] gap-4 items-start">
      {/* Medicines */}
      <div id="pos-products" className="min-w-0 flex flex-col gap-3">
        <section className="card overflow-hidden">
          <div className="flex gap-2 p-3 border-b border-line">
            <div className="relative flex-1 min-w-0">
              <Icon name="search" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint pointer-events-none" />
              <SearchBox onSearch={setSearchTerm} placeholder={t('Search medicine...', 'ওষুধ খুঁজুন...')} className="w-full !pl-10 !min-h-[50px] !text-[17px]" />
            </div>
            <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} aria-label={t('Category', 'ধরন')} className="!min-h-[50px] max-w-[34%]">
              <option value="All">{t('All types', 'সব ধরন')}</option>
              {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 divide-y divide-line max-h-[52dvh] lg:max-h-[calc(100dvh-270px)] overflow-y-auto">
            {posDisplayedMedicines.map(med => <ProductCard key={med.id} med={med} onAdd={addToCart} currencySymbol={currencySymbol} activeThreshold={activeThreshold} outText={t('Out', 'শেষ')} expText={t('Expired', 'মেয়াদ শেষ')} />)}
            {!asked && top.length > 0 && (
              <div className="p-4 pb-5">
                <h2 className="text-lg mb-3">{t('Selling most this week', 'এই সপ্তাহে বেশি বিক্রি')}</h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2.5 max-sm:[&>:nth-child(n+7)]:hidden">
                  {top.map(({ med }) => {
                    const [name, strength] = splitName(med.name), out = med.stock <= 0;
                    return (
                      <button key={med.id} type="button" className="quick" disabled={out || new Date(med.expire) < new Date()} onClick={() => addToCart(med)}>
                        <span className="block font-semibold leading-snug line-clamp-2">{name}</span>
                        <span className="block text-[13px] text-mute">{strength || med.category}</span>
                        <span className="mt-auto pt-3 flex items-end justify-between gap-1 tnum"><b className="text-[17px] leading-none">{med.price} {currencySymbol}</b><span className={`text-[12.5px] leading-none ${out ? 'text-bad font-semibold' : med.stock <= (med.lowStockAlert || activeThreshold) ? 'text-warn font-semibold' : 'text-faint'}`}>{out ? t('Out', 'শেষ') : <>{med.stock}<span className="max-sm:hidden"> {t('left', 'আছে')}</span></>}</span></span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {!asked && !posDisplayedMedicines.length && !top.length && <div className="empty"><Icon name="pill" size={26} />{t('Type a medicine name above to search.', 'ওষুধের নাম লিখে খুঁজুন।')}</div>}
            {asked && !posDisplayedMedicines.length && <div className="empty"><Icon name="search" size={26} />{t('No medicine found.', 'কোনো ওষুধ পাওয়া যায়নি।')}</div>}
            {searchTerm.trim() && filteredMedicines.length > 40 && <div className="py-3 px-4 text-center text-[13px] text-mute">{t(`Showing top 40 of ${filteredMedicines.length}. Keep typing to narrow down.`, `${filteredMedicines.length} টির মধ্যে ৪০টি দেখানো হচ্ছে। আরও লিখুন।`)}</div>}
          </div>
        </section>

        <section className="card p-3 flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex gap-2 max-sm:w-full">
            <label className="btn cursor-pointer max-sm:flex-1"><Icon name="camera" size={17} />{t('Photo of prescription', 'প্রেসক্রিপশনের ছবি')}<input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pickPhoto} /></label>
            <label className="btn cursor-pointer"><Icon name="gallery" size={17} />{t('Gallery', 'গ্যালারি')}<input type="file" accept="image/*" className="sr-only" onChange={pickPhoto} /></label>
          </div>
          <label className="flex items-center gap-2.5 text-mute cursor-pointer"><input type="checkbox" checked={rxHere} onChange={e => setRxHere(e.target.checked)} />{t('Open prescriptions from the phone app here', 'মোবাইল অ্যাপের প্রেসক্রিপশন এখানে খুলবে')}</label>
        </section>

        {cart.length > 0 && (
          <button type="button" onClick={() => document.getElementById('pos-cart')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="lg:hidden sticky bottom-[72px] z-20 btn btn-primary btn-lg !justify-between w-full">
            <span className="flex items-center gap-2"><Icon name="cart" size={19} />{cart.length} {t('items', 'টি')}</span><span className="tnum">{money(currentPayable)}</span>
          </button>
        )}
      </div>

      {/* Cart */}
      <section id="pos-cart" className="card lg:sticky lg:top-[84px] scroll-mt-[76px]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-line">
          <h2 className="text-xl">{t('Cart', 'কার্ট')} <span className="text-faint font-normal tnum">{cart.length}</span></h2>
          <button type="button" onClick={() => setShowCustomerPanel(p => !p)} aria-expanded={showCustomerPanel} className={`btn btn-sm max-w-[65%] ${selectedExistingDue ? 'btn-bad' : ''}`}>
            <Icon name="user" size={16} /><span className="truncate">{customerName || t('Customer', 'গ্রাহক')}</span>{selectedExistingDue && <span className="tnum">{selectedExistingDue.totalDue.toFixed(0)}৳ {t('due', 'বাকি')}</span>}
          </button>
        </div>

        {showCustomerPanel && (
          <div className="grid grid-cols-2 gap-2.5 px-4 py-3 border-b border-line">
            <div className="relative">
              <input type="text" value={customerName} aria-label={t('Customer Name', 'গ্রাহকের নাম')} placeholder={t('Customer name', 'গ্রাহকের নাম')} className="w-full"
                onChange={e => { setCustomerName(e.target.value); setShowCustomerSuggestions(true); if (!e.target.value.trim()) setSelectedExistingDue(null); }}
                onFocus={() => setShowCustomerSuggestions(true)} onBlur={() => setTimeout(() => setShowCustomerSuggestions(false), 200)} />
              {known(customerNameSuggestions, false, () => setShowCustomerSuggestions(false))}
            </div>
            <div className="relative">
              <input type="text" inputMode="tel" value={customerPhone} aria-label={t('Phone', 'ফোন')} placeholder={t('Phone', 'ফোন')} className="w-full tnum"
                onChange={e => { setCustomerPhone(e.target.value); setShowPhoneSuggestions(true); if (!e.target.value.trim()) setSelectedExistingDue(null); }}
                onFocus={() => setShowPhoneSuggestions(true)} onBlur={() => setTimeout(() => setShowPhoneSuggestions(false), 200)} />
              {known(customerPhoneSuggestions, true, () => setShowPhoneSuggestions(false))}
            </div>
          </div>
        )}

        {selectedExistingDue && (
          <div className="flex items-center justify-between pl-4 pr-2 py-1.5 bg-bad-soft text-bad font-medium">
            <span>{t('Previous due', 'আগের বাকি')} <span className="tnum">{money(selectedExistingDue.totalDue)}</span></span>
            <button type="button" className="btn btn-icon btn-sm !text-bad" aria-label={t('Remove the old due', 'আগের বাকি বাদ দিন')} onClick={() => setSelectedExistingDue(null)}><Icon name="close" size={16} /></button>
          </div>
        )}

        <div className="px-4 divide-y divide-line max-h-[42dvh] lg:max-h-[calc(100dvh-500px)] lg:min-h-[132px] overflow-y-auto">
          {cart.map(item => <CartRow key={item.id} item={item} currencySymbol={currencySymbol} onQtyChange={handleQuantityChange} onRemove={removeFromCart} removeText={t('Remove', 'বাদ দিন')} qtyText={t('Quantity', 'পরিমাণ')} />)}
          {!cart.length && <div className="empty !py-10"><Icon name="cart" size={26} />{t('Cart is empty.', 'কার্ট খালি।')}</div>}
        </div>

        <div className="p-4 border-t border-line">
          {checkShouldRenderTabOption('discount_manager') && cart.length > 0 && (
            <div className="mb-3">
              <div className="flex gap-2">
                <select value={discountType} aria-label={t('Kind of discount', 'ছাড়ের ধরন')} onChange={e => setDiscountType(e.target.value as 'TK' | 'PERCENT')}>
                  <option value="TK">{t('Discount (৳)', 'ছাড় (৳)')}</option>
                  <option value="PERCENT">{t('Discount (%)', 'ছাড় (%)')}</option>
                </select>
                <input type="number" value={discountValue} aria-label={t('Discount', 'ছাড়')} className="flex-1 min-w-0 text-right" onChange={e => {
                  const val = parseFloat(e.target.value) || 0;
                  if (discountType === 'PERCENT') {
                    if (val > 10) { setDiscountValue('10'); return; }
                  } else {
                    const maxTk = (currentSubTotal * 10) / 100;
                    if (val > maxTk) { setDiscountValue(maxTk.toFixed(2)); return; }
                  }
                  setDiscountValue(e.target.value);
                }} />
              </div>
              {atLimit && <p className="mt-1.5 text-[13px] text-warn">{t('Max discount limit reached (10%)', 'সর্বোচ্চ ছাড় সীমায় পৌঁছেছেন (১০%)')}</p>}
            </div>
          )}
          {cart.length > 0 && (
            <div className="flex flex-col gap-1.5 mb-4">
              {line(t('Subtotal', 'মোট'), money(currentSubTotal))}
              {parseFloat(vatPercentage) > 0 && line(`${t('VAT', 'ভ্যাট')} (${vatPercentage}%)`, `+${money(calculatedVatAmount)}`)}
              {activeDiscountAmount > 0 && line(t('Discount', 'ছাড়'), `-${money(activeDiscountAmount)}`)}
              {creditUsed > 0 && line(t('Store credit', 'স্টোর ক্রেডিট'), `-${money(creditUsed)}`)}
              <div className="flex items-baseline justify-between pt-2.5 mt-1 border-t border-line"><span className="font-medium">{t('Total Payable', 'মোট পরিশোধ')}</span><span className="display text-[44px]">{money(currentPayable)}</span></div>
              {selectedExistingDue && line(`+ ${t('Prev. Due', 'আগের বাকি')}`, money(selectedExistingDue.totalDue), 'text-bad')}
              {selectedExistingDue && line(t('Grand Total', 'সর্বমোট'), money(currentPayable + selectedExistingDue.totalDue), 'font-semibold')}
            </div>
          )}
          <button type="button" onClick={handleCheckoutIntent} disabled={!cart.length} className="btn btn-primary btn-lg w-full">{t('Create Invoice', 'বিল তৈরি করুন')}</button>
        </div>
      </section>
    </div>
  );
}
