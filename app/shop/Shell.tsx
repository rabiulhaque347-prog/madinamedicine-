"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
// The frame around every screen: menu, top bar, phone bar, messages, quick search.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { isFirebaseConfigured } from '../../lib/cloud';
import { Icon, type IconName } from './icons';
import { LiveTimeText } from './shared';
import type { Shop } from './useShop';

interface Item { id: string; icon: IconName; en: string; bn: string; may: string; count?: number; hot?: boolean }
interface Group { en: string; bn: string; items: Item[] }

/** The whole menu in one place: the side menu, the phone menu and the quick search are drawn from it. */
export const useMenu = (shop: Shop): Group[] => {
  const { checkShouldRenderTabOption: may, currentUserRole, cart, medicines, dueList } = shop;
  const groups: Group[] = [
    { en: '', bn: '', items: [
      { id: 'pos', icon: 'cart', en: 'Sell', bn: 'বিক্রয়', may: 'pos', count: cart.length, hot: true },
      { id: 'analytics', icon: 'chart', en: 'Dashboard', bn: 'ড্যাশবোর্ড', may: 'analytics' },
      { id: 'ai_assistant', icon: 'ai', en: 'Assistant', bn: 'এআই সহকারী', may: 'ai_assistant' },
    ] },
    { en: 'Stock', bn: 'স্টক', items: [
      { id: 'inventory', icon: 'stock', en: 'Medicines', bn: 'ওষুধের তালিকা', may: 'inventory', count: medicines.length },
      { id: 'procurement', icon: 'stockIn', en: 'Stock in', bn: 'মাল কিনুন', may: 'procurement' },
      { id: 'new_product', icon: 'plus', en: 'New product', bn: 'নতুন পণ্য', may: 'procurement' },
      { id: 'purchase_history', icon: 'history', en: 'Purchases', bn: 'ক্রয় ইতিহাস', may: 'purchase_history' },
      { id: 'company_purchase_history', icon: 'building', en: 'Companies', bn: 'কোম্পানি অনুযায়ী', may: 'company_purchase_history_view' },
    ] },
    { en: 'Money', bn: 'টাকা', items: [
      { id: 'invoices', icon: 'invoice', en: 'Invoices', bn: 'রশিদ', may: 'invoices' },
      { id: 'due_list', icon: 'khata', en: 'Due list', bn: 'বাকি তালিকা', may: 'due_list_view', count: dueList.length, hot: true },
      { id: 'monthly_due', icon: 'month', en: 'Monthly due', bn: 'মাসিক বাকি', may: 'monthly_due_view' },
      { id: 'due_collection', icon: 'collect', en: 'Collected', bn: 'বাকি আদায়', may: 'due_collection_view' },
      { id: 'returns', icon: 'refund', en: 'Returns', bn: 'ফেরত', may: 'returns' },
      { id: 'expense_tracker', icon: 'expense', en: 'Expenses', bn: 'খরচ', may: 'expense_tracker' },
    ] },
    { en: 'Reports', bn: 'রিপোর্ট', items: [
      { id: 'closing_report', icon: 'closing', en: 'Day closing', bn: 'দিনের ক্লোজিং', may: 'closing_page' },
      { id: 'daily_report', icon: 'day', en: 'Daily', bn: 'দৈনিক', may: 'daily_report' },
      { id: 'monthly_report', icon: 'line', en: 'Monthly', bn: 'মাসিক', may: 'monthly_report' },
      { id: 'report', icon: 'file', en: 'Stock report', bn: 'স্টক রিপোর্ট', may: 'report_view' },
    ] },
    { en: 'System', bn: 'সিস্টেম', items: [
      { id: 'reconciliation', icon: 'shield', en: 'Account check', bn: 'হিসাব যাচাই', may: 'ADMIN' },
      { id: 'modules_menu', icon: 'users', en: 'Permissions', bn: 'অনুমতি', may: 'ADMIN' },
      { id: 'settings', icon: 'settings', en: 'Settings', bn: 'সেটিংস', may: 'settings' },
    ] },
  ];
  return groups.map(g => ({ ...g, items: g.items.filter(i => i.may === 'ADMIN' ? currentUserRole === 'ADMIN' : may(i.may)) })).filter(g => g.items.length);
};

const Count = ({ item }: { item: Item }) => item.count ? <span className="nav-count" data-hot={item.hot || undefined}>{item.count.toLocaleString('en-US')}</span> : null;

export function TopBar({ shop, groups, onSearch }: { shop: Shop; groups: Group[]; onSearch: () => void }) {
  const { t, activeTab, navigateTab, playSound, pharmacyName, syncStatus, language, handleLanguageChange, isDarkMode, handleToggleTheme, currentUserRole, handleLogout } = shop;
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!(e instanceof KeyboardEvent ? e.key !== 'Escape' : box.current?.contains(e.target as Node))) setOpen(false); };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', away);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', away); };
  }, [open]);
  const page = groups.flatMap(g => g.items).find(i => i.id === activeTab), group = groups.find(g => g.items.some(i => i.id === activeTab));
  const go = (id: string) => { playSound('tab'); navigateTab(id); };
  const sync: [string, string, IconName] = !isFirebaseConfigured() ? ['bad', t('Not set up', 'সেটআপ হয়নি'), 'noCloud'] : syncStatus === 'offline' ? ['warn', t('Offline', 'অফলাইন'), 'offline'] : syncStatus === 'syncing' ? ['', t('Saving', 'সেভ হচ্ছে'), 'loading'] : ['', t('Saved', 'সেভ আছে'), 'cloud'];
  return (
    <header className="sticky top-0 z-40 bg-canvas print:hidden">
     <div className="flex items-center gap-4 xl:gap-7 h-[60px] md:h-[68px] px-4 md:px-8">
      <button type="button" onClick={() => go(groups[0].items[0].id)} className="shrink-0 max-w-[170px] xl:max-w-[230px] text-left text-[17px] xl:text-[21px] font-extrabold leading-[1.05] tracking-tight text-ink line-clamp-2 max-lg:hidden">{pharmacyName}</button>
      <h1 className="md:hidden text-[22px] truncate">{page ? t(page.en, page.bn) : ''}</h1>
      <nav aria-label={t('Menu', 'মেনু')} className="hidden md:flex items-center gap-4 xl:gap-6 min-w-0 overflow-x-auto [scrollbar-width:none]">
        {groups.flatMap(g => g.en
          ? [<button key={g.en} type="button" className="top-link" aria-current={g === group || undefined} onClick={() => g !== group && go(g.items[0].id)}>{t(g.en, g.bn)}{g.items.some(i => i.id === 'due_list' && i.count) && <span className="badge">{g.items.find(i => i.id === 'due_list')!.count}</span>}</button>]
          : g.items.map(i => <button key={i.id} type="button" className="top-link" aria-current={i.id === activeTab ? 'page' : undefined} onClick={() => go(i.id)}>{t(i.en, i.bn)}{i.hot && !!i.count && <span className="badge">{i.count}</span>}</button>))}
      </nav>
      <div className="ml-auto flex items-center gap-1.5">
        <button type="button" onClick={onSearch} className="btn btn-icon 2xl:!w-52 2xl:!justify-start 2xl:!px-3 2xl:!bg-tint" aria-label={t('Search', 'খুঁজুন')}><Icon name="search" size={17} /><span className="hidden 2xl:inline font-normal truncate">{t('Search anything', 'যেকোনো কিছু খুঁজুন')}</span><span className="kbd ml-auto hidden 2xl:grid">Ctrl K</span></button>
        <span role="status" className={`chip ${sync[0] ? `chip-${sync[0]}` : '!bg-transparent max-xl:!hidden'}`}><Icon name={sync[2]} size={15} />{sync[1]}</span>
        <div className="seg max-xl:!hidden" role="group" aria-label={t('Language', 'ভাষা')}>
          <button type="button" aria-pressed={language === 'bn'} onClick={() => handleLanguageChange('bn')}>বাং</button><button type="button" aria-pressed={language === 'en'} onClick={() => handleLanguageChange('en')}>EN</button>
        </div>
        <button type="button" className="btn btn-icon" onClick={() => handleToggleTheme(!isDarkMode)} aria-label={isDarkMode ? t('Light colours', 'আলো রঙ') : t('Dark colours', 'গাঢ় রঙ')}><Icon name={isDarkMode ? 'light' : 'moon'} size={18} /></button>
        <div className="relative" ref={box}>
          <button type="button" className="btn btn-icon" aria-haspopup="menu" aria-expanded={open} aria-label={t('Account', 'অ্যাকাউন্ট')} onClick={() => setOpen(!open)}><span className="grid place-items-center w-8 h-8 rounded-md bg-brand text-on-brand"><Icon name="user" size={17} /></span></button>
          {open && (
            <div role="menu" className="pop rise absolute right-0 top-11 w-56 p-1.5 z-50">
              <div className="px-3 py-2"><div className="font-semibold">{currentUserRole === 'ADMIN' ? t('Administrator', 'অ্যাডমিন') : t('Staff', 'স্টাফ')}</div><div className="text-mute tnum"><LiveTimeText /></div></div>
              <div className="xl:hidden flex gap-1 px-1 pb-1"><button type="button" className="btn btn-sm flex-1" onClick={() => handleLanguageChange(language === 'bn' ? 'en' : 'bn')}>{language === 'bn' ? 'English' : 'বাংলা'}</button></div>
              <button type="button" role="menuitem" className="nav-item hover:!text-bad" onClick={handleLogout}><Icon name="logout" size={17} />{t('Log out', 'লগআউট')}</button>
            </div>
          )}
        </div>
      </div>
     </div>
      {group?.en && group.items.length > 1 && (
        <nav aria-label={t(group.en, group.bn)} className="hidden md:flex gap-2 px-8 pb-3 overflow-x-auto [scrollbar-width:none]">
          {group.items.map(i => <button key={i.id} type="button" className="sub-link" aria-current={i.id === activeTab ? 'page' : undefined} onClick={() => go(i.id)}><Icon name={i.icon} size={16} />{t(i.en, i.bn)}{i.hot && !!i.count && <span className="badge">{i.count}</span>}</button>)}
        </nav>
      )}
    </header>
  );
}

export function PhoneBar({ shop, groups }: { shop: Shop; groups: Group[] }) {
  const { t, activeTab, navigateTab, playSound, mobileMenuOpen, setMobileMenuOpen } = shop;
  const all = groups.flatMap(g => g.items), main = ['pos', 'inventory', 'procurement', 'due_list'].map(id => all.find(i => i.id === id)).filter(Boolean) as Item[];
  const go = (id: string) => { playSound('tab'); navigateTab(id); setMobileMenuOpen(false); };
  const cell = 'relative flex-1 flex flex-col items-center justify-center gap-1 min-h-[56px] text-[12px] font-medium';
  return (
    <>
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex items-end print:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div role="dialog" aria-label={t('All pages', 'সব পেজ')} className="w-full max-h-[82dvh] overflow-y-auto p-4 pb-8 !rounded-b-none" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2"><h2 className="text-lg">{t('All pages', 'সব পেজ')}</h2><button type="button" className="btn btn-icon" aria-label={t('Close', 'বন্ধ করুন')} onClick={() => setMobileMenuOpen(false)}><Icon name="close" size={20} /></button></div>
            {groups.map(g => (
              <div key={g.en} className="mb-3">
                {g.en && <div className="px-1 py-1.5 text-[13px] text-faint">{t(g.en, g.bn)}</div>}
                <div className="grid grid-cols-2 gap-1">{g.items.map(i => <button key={i.id} type="button" className="nav-item !min-h-[46px]" aria-current={activeTab === i.id ? 'page' : undefined} onClick={() => go(i.id)}><Icon name={i.icon} size={19} /><span className="truncate">{t(i.en, i.bn)}</span><Count item={i} /></button>)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <nav aria-label={t('Main pages', 'প্রধান পেজ')} className="md:hidden fixed bottom-0 inset-x-0 z-40 flex border-t border-line bg-canvas pb-[env(safe-area-inset-bottom)] print:hidden">
        {main.map(i => (
          <button key={i.id} type="button" className={`${cell} ${activeTab === i.id ? 'text-ink' : 'text-faint'}`} aria-current={activeTab === i.id ? 'page' : undefined} onClick={() => go(i.id)}>
            <span className="relative"><Icon name={i.icon} size={21} />{i.hot && !!i.count && <span className="absolute -top-1.5 left-3.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#d92d38] text-white text-[10.5px] font-bold leading-[17px] text-center tnum">{i.count > 99 ? '99+' : i.count}</span>}</span>
            {t(i.en, i.bn).split(' ').slice(0, 2).join(' ')}
          </button>
        ))}
        <button type="button" className={`${cell} text-mute`} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(true)}><Icon name="menu" size={21} />{t('More', 'আরো')}</button>
      </nav>
    </>
  );
}

export function Messages({ shop }: { shop: Shop }) {
  const { t, toastQueue, showSuccessAlert, setShowSuccessAlert, viewInvoiceLog, invoices } = shop;
  const look = { success: ['ok', 'text-good'], error: ['error', 'text-bad'], warn: ['alert', 'text-warn'], info: ['info', 'text-mute'] } as const;
  return (
    <div className="fixed z-[9999] top-[70px] right-4 left-4 sm:top-auto sm:bottom-5 sm:right-5 sm:left-auto sm:w-[380px] flex flex-col gap-2 pointer-events-none print:hidden" aria-live="polite">
      {showSuccessAlert && (
        <div className="pop rise pointer-events-auto flex items-center gap-3 p-3 pl-4">
          <Icon name="ok" size={20} className="text-good" />
          <div className="flex-1 font-medium">{t('Invoice Created Successfully', 'বিল তৈরি হয়েছে')}</div>
          <button type="button" className="btn btn-sm" onClick={() => viewInvoiceLog(invoices[0])}>{t('Receipt', 'রশিদ')}</button>
          <button type="button" className="btn btn-icon btn-sm" aria-label={t('Close', 'বন্ধ করুন')} onClick={() => setShowSuccessAlert(false)}><Icon name="close" size={16} /></button>
        </div>
      )}
      {toastQueue.map(m => <div key={m.id} className="pop rise pointer-events-auto flex items-start gap-3 px-4 py-3"><Icon name={look[m.type][0]} size={19} className={`${look[m.type][1]} mt-px`} /><span className="flex-1 font-medium">{m.msg}</span></div>)}
    </div>
  );
}

/** Ctrl K: jump to a page, or put a medicine in the cart. */
export function QuickSearch({ shop, groups, close }: { shop: Shop; groups: Group[]; close: () => void }) {
  const { t, medicines, navigateTab, addToCart, currencySymbol, checkShouldRenderTabOption } = shop;
  const [text, setText] = useState('');
  const [at, setAt] = useState(0);
  const q = text.trim().toLowerCase();
  const list = useMemo(() => {
    const pages = groups.flatMap(g => g.items).filter(i => !q || i.en.toLowerCase().includes(q) || i.bn.includes(q)).slice(0, q ? 5 : 8).map(i => ({ key: i.id, icon: i.icon, title: t(i.en, i.bn), side: t('Page', 'পেজ'), run: () => navigateTab(i.id) }));
    const meds = q.length > 1 && checkShouldRenderTabOption('pos') ? medicines.filter((m: any) => m.name.toLowerCase().includes(q)).slice(0, 7).map((m: any) => ({ key: `m${m.id}`, icon: 'pill' as IconName, title: m.name, side: m.stock > 0 ? `${m.price} ${currencySymbol} · ${m.stock}` : t('Out of stock', 'স্টক নেই'), run: () => { addToCart(m); navigateTab('pos'); } })) : [];
    return [...meds, ...pages];
  }, [q, groups, medicines, t, navigateTab, addToCart, currencySymbol, checkShouldRenderTabOption]);
  const go = (i: number) => { const x = list[i]; if (x) { x.run(); close(); } };
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]" onMouseDown={e => { if (e.target === e.currentTarget) close(); }}>
      <div role="dialog" aria-label={t('Search', 'খুঁজুন')} className="w-full max-w-xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 border-b border-line">
          <Icon name="search" size={19} className="text-faint" />
          <input autoFocus value={text} onChange={e => { setText(e.target.value); setAt(0); }} placeholder={t('Medicine or page...', 'ওষুধ বা পেজের নাম...')} className="flex-1 !border-0 !shadow-none !px-0 !min-h-[56px] !text-base !bg-transparent"
            onKeyDown={e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowDown') { e.preventDefault(); setAt(a => Math.min(a + 1, list.length - 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setAt(a => Math.max(a - 1, 0)); } else if (e.key === 'Enter') go(at); }} />
          <span className="kbd">Esc</span>
        </div>
        <div className="p-2 max-h-[52vh] overflow-y-auto">
          {list.map((x, i) => <button key={x.key} type="button" onMouseMove={() => setAt(i)} onClick={() => go(i)} className={`nav-item !min-h-[42px] ${i === at ? '!bg-tint !text-ink' : ''}`}><Icon name={x.icon} size={18} /><span className="truncate">{x.title}</span><span className="nav-count">{x.side}</span></button>)}
          {!list.length && <div className="empty !py-10">{t('Nothing found', 'কিছু পাওয়া যায়নি')}</div>}
        </div>
      </div>
    </div>
  );
}
