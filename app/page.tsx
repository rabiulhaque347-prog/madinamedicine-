"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { isFirebaseConfigured } from '../lib/cloud';
import React from 'react';
import { CSS_SPIN, CSS_FLOAT_2, LiveTimeText, LiveDateText } from './shop/shared';
import { useShop, type Shop } from './shop/useShop';
import Pos from './shop/screens/Pos';

const load = {
  Login: () => import('./shop/screens/Login'),
  Analytics: () => import('./shop/screens/Analytics'),
  AiAssistant: () => import('./shop/screens/AiAssistant'),
  Inventory: () => import('./shop/screens/Inventory'),
  Procurement: () => import('./shop/screens/Procurement'),
  NewProduct: () => import('./shop/screens/NewProduct'),
  PurchaseHistory: () => import('./shop/screens/PurchaseHistory'),
  CompanyPurchaseHistory: () => import('./shop/screens/CompanyPurchaseHistory'),
  Invoices: () => import('./shop/screens/Invoices'),
  DueList: () => import('./shop/screens/DueList'),
  MonthlyDue: () => import('./shop/screens/MonthlyDue'),
  DueCollection: () => import('./shop/screens/DueCollection'),
  Returns: () => import('./shop/screens/Returns'),
  ExpenseTracker: () => import('./shop/screens/ExpenseTracker'),
  Report: () => import('./shop/screens/Report'),
  ClosingReport: () => import('./shop/screens/ClosingReport'),
  DailyReport: () => import('./shop/screens/DailyReport'),
  MonthlyReport: () => import('./shop/screens/MonthlyReport'),
  Settings: () => import('./shop/screens/Settings'),
  CloudSetup: () => import('./shop/screens/CloudSetup'),
  ModulesMenu: () => import('./shop/screens/ModulesMenu'),
  Reconciliation: () => import('./shop/screens/Reconciliation'),
  CheckoutWindow: () => import('./shop/screens/CheckoutWindow'),
  ReturnWindow: () => import('./shop/screens/ReturnWindow'),
  ReceiptWindow: () => import('./shop/screens/ReceiptWindow'),
  BillWindow: () => import('./shop/screens/BillWindow'),
  PrescriptionWindow: () => import('./shop/screens/PrescriptionWindow'),
  AddDueWindow: () => import('./shop/screens/AddDueWindow'),
  DuePaymentWindow: () => import('./shop/screens/DuePaymentWindow'),
  SupplierPaymentWindow: () => import('./shop/screens/SupplierPaymentWindow'),
};
// A screen's code is a separate small file. Once it is here it is drawn at once
// (next/dynamic and React.lazy hold every first drawing back for 0.3 s).
type Screen = React.ComponentType<{ shop: Shop }>;
const here: Partial<Record<keyof typeof load, Screen>> = {};
const bring = async (name: keyof typeof load) => { here[name] ??= (await load[name]()).default; };
const screen = (name: keyof typeof load): Screen => function ScreenFile({ shop }) {
  const [, redraw] = React.useState(0);
  const Ready = here[name];
  React.useEffect(() => { if (!Ready) bring(name).then(() => redraw(1), () => setTimeout(() => redraw(n => n + 1), 1500)); });
  return Ready ? <Ready shop={shop} /> : null;
};
const Login = screen('Login');
const Analytics = screen('Analytics');
const AiAssistant = screen('AiAssistant');
const Inventory = screen('Inventory');
const Procurement = screen('Procurement');
const NewProduct = screen('NewProduct');
const PurchaseHistory = screen('PurchaseHistory');
const CompanyPurchaseHistory = screen('CompanyPurchaseHistory');
const Invoices = screen('Invoices');
const DueList = screen('DueList');
const MonthlyDue = screen('MonthlyDue');
const DueCollection = screen('DueCollection');
const Returns = screen('Returns');
const ExpenseTracker = screen('ExpenseTracker');
const Report = screen('Report');
const ClosingReport = screen('ClosingReport');
const DailyReport = screen('DailyReport');
const MonthlyReport = screen('MonthlyReport');
const Settings = screen('Settings');
const CloudSetup = screen('CloudSetup');
const ModulesMenu = screen('ModulesMenu');
const Reconciliation = screen('Reconciliation');
const CheckoutWindow = screen('CheckoutWindow');
const ReturnWindow = screen('ReturnWindow');
const ReceiptWindow = screen('ReceiptWindow');
const BillWindow = screen('BillWindow');
const PrescriptionWindow = screen('PrescriptionWindow');
const AddDueWindow = screen('AddDueWindow');
const DuePaymentWindow = screen('DuePaymentWindow');
const SupplierPaymentWindow = screen('SupplierPaymentWindow');

export default function Home() {
  const shop = useShop();
  // After opening, fetch the code of the other screens quietly, so the first tap on each is instant too.
  React.useEffect(() => {
    if (!shop.isMounted) return;
    let stop = false;
    const id = setTimeout(async () => { for (const name of ['CheckoutWindow', 'ReceiptWindow', ...Object.keys(load)] as (keyof typeof load)[]) { if (stop) return; try { await bring(name); } catch { return; } } }, 300);
    return () => { stop = true; clearTimeout(id); };
  }, [shop.isMounted]);
  const { historyReady, billPhoto, rxPhoto, rxJob, dueAdd, loadFailed, t, isMounted, isLoggedIn, currentUserRole, systemLocked, isDarkMode, pharmacyLogo, pharmacyName, handleLogout, creatorNotice, isCustomTheme, activeThemeStyle, toastQueue, showSuccessAlert, viewInvoiceLog, invoices, setShowSuccessAlert, pharmacySlogan, syncStatus, handleLanguageChange, language, handleToggleTheme, themeMode, activeTab, openGroups, checkShouldRenderTabOption, playSound, navigateTab, cart, toggleGroup, medicines, purchaseList, companyPurchaseSummary, dueList, dueCollectionLog, expenseList, resetDatabase, mobileMenuOpen, setMobileMenuOpen, showConfirmModal, showReturnModal, selectedInvoiceForReturn, showReceipt, lastInvoice, duePaymentModal, supplierPay } = shop;

  if (loadFailed) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center gap-4 p-6 text-center">
        <span className="text-4xl">📡</span>
        <p className="font-bold">{t("Could not reach the shop data. Check your internet.", "দোকানের তথ্য আনা যায়নি। ইন্টারনেট চেক করুন।")}</p>
        <button onClick={() => window.location.reload()} className="bg-indigo-600 px-6 py-3 rounded-xl font-bold">{t("Try again", "আবার চেষ্টা করুন")}</button>
      </div>
    );
  }
  if (!isMounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col items-center justify-center gap-4">
        <style>{CSS_SPIN}</style>
        <div className="relative">
          <div style={{ animation: 'spin-slow 2s linear infinite' }} className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-400"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl">💊</span>
          </div>
        </div>
        <p style={{ animation: 'fadein 0.5s ease' }} className="text-indigo-400 font-bold text-sm tracking-widest uppercase">Loading...</p>
      </div>
    );
  }
  if (!isLoggedIn) return <Login shop={shop} />;
  if (isLoggedIn && currentUserRole !== "ADMIN" && systemLocked) {
    return (
      <div className={`min-h-screen flex flex-col font-sans antialiased ${isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
        {/* Minimal top bar — no menu, just identity + logout */}
        <div className={`flex items-center justify-between px-4 sm:px-6 py-3 border-b ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-white font-black overflow-hidden">{pharmacyLogo && pharmacyLogo.startsWith('data:image') ? <img src={pharmacyLogo} alt="logo" className="w-full h-full object-cover" /> : pharmacyLogo}</div>
            <h1 className="font-black text-base">{pharmacyName}</h1>
          </div>
          <button onClick={handleLogout} className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white font-bold text-sm px-3 py-2 rounded-xl transition uppercase">{t("Logout", "লগআউট")}</button>
        </div>

        {/* Big centered notice — everything else is hidden */}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className={`max-w-xl w-full rounded-2xl border p-8 text-center shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="text-6xl mb-4">🔒</div>
            <h1 className="font-black text-2xl mb-4 text-red-500 uppercase tracking-wide">{t("Access Locked", "প্রবেশ বন্ধ করা হয়েছে")}</h1>
            <p className={`text-lg sm:text-xl font-bold leading-relaxed ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>
              {creatorNotice || t("The Admin has temporarily locked this app for Staff.", "অ্যাডমিন স্টাফের জন্য এই অ্যাপটি সাময়িকভাবে বন্ধ করে রেখেছেন।")}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen font-sans flex flex-col selection:bg-indigo-500 selection:text-white print:bg-white print:text-black antialiased transition-colors duration-200 ${isDarkMode ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100' : 'bg-gradient-to-br from-slate-50 via-indigo-100 to-slate-100 text-slate-800'}`}
      style={isCustomTheme ? {
        ...activeThemeStyle,
        backgroundColor: (activeThemeStyle as any)['--theme-bg'],
        color: (activeThemeStyle as any)['--theme-text'],
      } : {
        background: isDarkMode
          ? 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)'
          : 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #f1f5f9 100%)',
      }}
    >

      {/* GLOBAL ANIMATION STYLES */}
      <style>{CSS_FLOAT_2}</style>

      {/* ANIMATED TOAST NOTIFICATIONS */}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toastQueue.map((toast, idx) => (
          <div
            key={toast.id}
            className={`animate-toast-in pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-sm border text-sm font-bold min-w-[220px] max-w-xs ${toast.type === 'success' ? (isDarkMode ? 'bg-emerald-900/90 border-emerald-500/40 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-700') :
              toast.type === 'error' ? (isDarkMode ? 'bg-red-900/90 border-red-500/40 text-red-300' : 'bg-red-50 border-red-200 text-red-700') :
                (isDarkMode ? 'bg-slate-800/90 border-slate-600/40 text-slate-200' : 'bg-white border-slate-200 text-slate-700')
              }`}
          >
            <span className="text-base flex-shrink-0">
              {toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : 'ℹ️'}
            </span>
            <span className="flex-1">{toast.msg}</span>
          </div>
        ))}
      </div>
      {isCustomTheme && (
        <style>{`
          :root {
            --theme-bg: ${(activeThemeStyle as any)['--theme-bg']};
            --theme-bg2: ${(activeThemeStyle as any)['--theme-bg2']};
            --theme-card: ${(activeThemeStyle as any)['--theme-card']};
            --theme-border: ${(activeThemeStyle as any)['--theme-border']};
            --theme-text: ${(activeThemeStyle as any)['--theme-text']};
            --theme-accent: ${(activeThemeStyle as any)['--theme-accent']};
            --theme-accent2: ${(activeThemeStyle as any)['--theme-accent2']};
          }
          .bg-slate-800, .bg-slate-900\\/50, .bg-slate-900\\/60, .bg-slate-900\\/40 { background-color: var(--theme-card) !important; }
          .bg-slate-900 { background-color: var(--theme-bg) !important; }
          .border-slate-700, .border-slate-800 { border-color: var(--theme-border) !important; }
          .bg-white { background-color: var(--theme-card) !important; }
          .border-slate-200 { border-color: var(--theme-border) !important; }
          .bg-slate-50 { background-color: var(--theme-bg2) !important; }
          .bg-slate-100 { background-color: var(--theme-bg2) !important; }
          .border-slate-100 { border-color: var(--theme-border) !important; }
          .text-slate-400, .text-slate-500, .text-slate-600 { color: var(--theme-text) !important; opacity: 0.7; }
          .text-slate-300 { color: var(--theme-text) !important; opacity: 0.85; }
          .text-slate-800, .text-slate-950 { color: var(--theme-text) !important; }
          input, select, textarea { background-color: var(--theme-bg) !important; border-color: var(--theme-border) !important; color: var(--theme-text) !important; }
          table thead tr { background-color: var(--theme-bg2) !important; }
          .divide-slate-700\\/10 > * + * { border-color: var(--theme-border) !important; opacity: 0.4; }
          .hover\\:bg-slate-800:hover { background-color: var(--theme-card) !important; filter: brightness(1.15); }
          .hover\\:bg-slate-100:hover, .hover\\:bg-slate-50:hover { background-color: var(--theme-bg2) !important; filter: brightness(1.05); }
        `}</style>
      )}

      {/* SUCCESS ALERT */}
      {showSuccessAlert && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4 py-3 rounded-xl shadow-sm border flex items-center gap-3 ${isDarkMode ? 'bg-slate-800 border-indigo-500/30 text-indigo-400' : 'bg-white border-indigo-200 text-indigo-600'}`} style={isCustomTheme ? { backgroundColor: (activeThemeStyle as any)['--theme-card'], borderColor: (activeThemeStyle as any)['--theme-border'], color: (activeThemeStyle as any)['--theme-accent'] } : {}}>
          <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-lg">🎉</div>
          <div className="flex-1">
            <h5 className="font-bold text-sm">{t("Invoice Created Successfully!", "বিল তৈরি সফল হয়েছে!")}</h5>
            <p className="text-sm opacity-80">{t("Click Print to get a receipt copy.", "প্রিন্ট বাটনে ক্লিক করুন।")}</p>
          </div>
          <button onClick={() => viewInvoiceLog(invoices[0])} className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm px-2.5 py-1 rounded uppercase tracking-wider transition">{t("View", "দেখুন")}</button>
          <button onClick={() => setShowSuccessAlert(false)} className={`text-sm font-bold px-1.5 ${isDarkMode ? 'text-slate-400 hover:text-red-400' : 'text-slate-400 hover:text-red-500'}`}>✕</button>
        </div>
      )}

      {/* TOP HEADER */}
      <header
        className={`border-b sticky top-0 z-40 px-4 py-2.5 flex items-center justify-between transition print:hidden ${isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200'}`}
        style={isCustomTheme ? { backgroundColor: (activeThemeStyle as any)['--theme-bg2'] + 'f0', borderBottomColor: (activeThemeStyle as any)['--theme-border'] } : {}}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-white shadow-sm font-black text-sm overflow-hidden">{pharmacyLogo && pharmacyLogo.startsWith('data:image') ? <img src={pharmacyLogo} alt="logo" className="w-full h-full object-cover" /> : pharmacyLogo}</div>
          <div>
            <h1 className="font-black text-sm tracking-tight uppercase flex items-center gap-1.5">
              <span className="truncate max-w-[100px] sm:max-w-[180px] md:max-w-none">{pharmacyName}</span>
              <span className="text-sm font-bold bg-indigo-500/10 text-indigo-500 px-1.5 py-0.5 rounded-full lowercase shrink-0">v8.0</span>
            </h1>
            <p className={`text-sm font-semibold opacity-60 hidden sm:block ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{pharmacySlogan}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          {/* Cloud Sync Status Badge */}
          {isFirebaseConfigured() && syncStatus !== 'idle' && (
            <div className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-xl text-sm font-bold border transition ${syncStatus === 'syncing' ? (isDarkMode ? 'bg-blue-500/20 border-blue-500/40 text-blue-400' : 'bg-blue-50 border-blue-200 text-blue-600') :
              syncStatus === 'synced' ? (isDarkMode ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-600') :
                (isDarkMode ? 'bg-amber-500/20 border-amber-500/40 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-600')
              }`}>
              {syncStatus === 'syncing' ? <><span style={{ animation: 'spin-slow 1s linear infinite', display: 'inline-block' }}>⟳</span> {t("Syncing...", "সিঙ্ক...")}</> :
                syncStatus === 'synced' ? <>☁️ {t("Synced", "সিঙ্কড")}</> :
                  <>⚠️ {t("Offline", "অফলাইন")}</>}
            </div>
          )}
          {!isFirebaseConfigured() && (
            <div title={t("Firebase not configured — app cannot save or load data!", "Firebase সেটআপ হয়নি — অ্যাপ ডেটা সেভ বা লোড করতে পারবে না!")} className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-xl text-sm font-bold border cursor-help ${isDarkMode ? 'bg-red-900/40 border-red-700 text-red-400' : 'bg-red-50 border-red-200 text-red-500'}`}>
              ⚠️ {t("Not configured", "সেটআপ হয়নি")}
            </div>
          )}

          {/* Role Badge */}
          <div className={`hidden sm:block px-3 py-1.5 rounded-xl border text-sm font-black uppercase ${currentUserRole === "ADMIN" ? (isDarkMode ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400' : 'bg-indigo-50 border-indigo-200 text-indigo-600') : (isDarkMode ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400' : 'bg-indigo-50 border-indigo-200 text-indigo-600')}`}>
            {currentUserRole === "ADMIN" ? `👑 ${t("Admin", "অ্যাডমিন")}` : `👥 ${t("Staff", "স্টাফ")}`}
          </div>

          {/* Language Toggle */}
          <div className={`flex items-center p-0.5 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
            <button onClick={() => handleLanguageChange("en")} className={`px-1.5 sm:px-2 py-1 rounded-lg text-xs sm:text-sm font-black transition ${language === "en" ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}>EN</button>
            <button onClick={() => handleLanguageChange("bn")} className={`px-1.5 sm:px-2 py-1 rounded-lg text-xs sm:text-sm font-black transition ${language === "bn" ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}>বাং</button>
          </div>

          <button onClick={() => handleToggleTheme(!isDarkMode)} className={`p-1.5 rounded-xl border transition ${isDarkMode ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`} title={`Theme: ${themeMode}`}>
            {themeMode === 'light' ? "🌙" : themeMode === 'dark' ? "☀️" : themeMode === 'ocean' ? "🌊" : themeMode === 'forest' ? "🌿" : themeMode === 'royal' ? "👑" : themeMode === 'sunset' ? "🌅" : themeMode === 'cherry' ? "🌸" : themeMode === 'midnight' ? "🌌" : themeMode === 'nordic' ? "❄️" : themeMode === 'lava' ? "🌋" : themeMode === 'glacier' ? "🏔️" : "🎨"}
          </button>

          <div className={`text-right hidden sm:block text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            <span className="font-bold">{currentUserRole}</span>
            <span className="block font-mono text-indigo-500 animate-clock font-black text-sm"><LiveTimeText /></span>
            <span className="block font-mono text-sm opacity-70"><LiveDateText /></span>
          </div>

          <button onClick={handleLogout} className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white font-bold text-sm px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl transition uppercase"><span className="hidden sm:inline">{t("Logout", "লগআউট")}</span><span className="sm:hidden">✕</span></button>
        </div>
      </header>

      {/* Creator's notice — shown to Admin & Staff */}
      {creatorNotice && (
        <div className={`px-4 py-2 text-sm font-semibold flex items-center gap-2 print:hidden ${isDarkMode ? 'bg-amber-950/40 text-amber-300 border-b border-amber-800' : 'bg-amber-50 text-amber-700 border-b border-amber-200'}`}>
          <span>📢</span><span>{creatorNotice}</span>
        </div>
      )}

      {/* MAIN LAYOUT */}
      <div className="flex-1 flex print:block">

        {/* SIDEBAR — hidden on mobile, visible on md+ — Professional Edition */}
        <nav className="hidden md:flex flex-col shrink-0 print:hidden overflow-y-auto" style={{ width: '200px', minWidth: '200px', background: isDarkMode ? '#0f172a' : '#1e293b', borderRight: '1px solid rgba(255,255,255,0.06)' }}>
          {/* Brand area */}
          <div style={{ padding: '14px 12px 12px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg,#6366f1,#4338ca)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 2px 10px rgba(99,102,241,0.45)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#f8fafc', letterSpacing: '0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Madina POS</div>
                <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em' }}>{currentUserRole}</div>
              </div>
            </div>
          </div>

          {/* Nav body */}
          <div style={{ flex: 1, padding: '4px 6px', display: 'flex', flexDirection: 'column', gap: '1px', overflowY: 'auto' }}>

            {/* Helper: nav item style */}
            {(() => {
              const S = {
                item: (active: boolean): React.CSSProperties => ({
                  display: 'flex', alignItems: 'center', gap: '9px', padding: '8px 10px',
                  borderRadius: '7px', cursor: 'pointer', border: 'none', width: '100%', textAlign: 'left' as const,
                  fontSize: '13px', fontWeight: active ? 700 : 600, transition: 'background 0.13s, color 0.13s',
                  background: active ? 'rgba(99,102,241,0.25)' : 'transparent',
                  color: active ? '#c7d2fe' : '#cbd5e1',
                }),
                subItem: (active: boolean): React.CSSProperties => ({
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px',
                  padding: '7px 10px 7px 32px', borderRadius: '6px', cursor: 'pointer', border: 'none',
                  width: '100%', textAlign: 'left' as const, fontSize: '12.5px', fontWeight: active ? 700 : 600,
                  transition: 'background 0.13s, color 0.13s',
                  background: active ? 'rgba(99,102,241,0.22)' : 'transparent',
                  color: active ? '#c7d2fe' : '#94a3b8',
                }),
                group: (active: boolean, open: boolean): React.CSSProperties => ({
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '9px',
                  padding: '8px 10px', borderRadius: '7px', cursor: 'pointer', border: 'none', width: '100%',
                  textAlign: 'left' as const, fontSize: '13px', fontWeight: 700,
                  background: active ? 'rgba(255,255,255,0.07)' : 'transparent',
                  color: active ? '#f1f5f9' : '#94a3b8', transition: 'background 0.13s, color 0.13s',
                }),
                sectionLabel: { fontSize: '10px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' as const, letterSpacing: '0.12em', padding: '12px 10px 4px', userSelect: 'none' as const },
                badge: (color: string): React.CSSProperties => ({ fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '10px', background: color, color: '#fff', minWidth: '18px', textAlign: 'center' as const, flexShrink: 0 }),
                chevron: (open: boolean): React.CSSProperties => ({ transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'rotate(0deg)', flexShrink: 0, color: '#64748b' }),
              };

              const Icon = {
                pos: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>,
                dash: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>,
                inv: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /></svg>,
                stockin: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M2 12l10 10 10-10" /></svg>,
                newprod: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>,
                purch: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
                company: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
                invoice: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>,
                due: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>,
                duecol: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
                ret: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-4.97" /></svg>,
                exp: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
                report: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>,
                closing: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>,
                daily: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
                monthly: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" /></svg>,
                set: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>,
                perm: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
                recon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
                chevron: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>,
              };

              const inventoryActive = ["inventory", "procurement", "new_product"].includes(activeTab);
              const purchasesActive = ["purchase_history", "company_purchase_history"].includes(activeTab);
              const salesActive = ["invoices", "due_list", "monthly_due", "due_collection", "returns", "expense_tracker"].includes(activeTab);
              const reportsActive = ["report", "closing_report", "daily_report", "monthly_report"].includes(activeTab);
              const adminActive = ["modules_menu", "reconciliation"].includes(activeTab);

              const invOpen = openGroups.inventory || inventoryActive;
              const purOpen = openGroups.purchases || purchasesActive;
              const salOpen = openGroups.sales || salesActive;
              const repOpen = openGroups.reports || reportsActive;
              const admOpen = openGroups.admin || adminActive;

              return (<>
                {/* MAIN */}
                <div style={S.sectionLabel}>{t("Main", "মেইন")}</div>

                {checkShouldRenderTabOption("pos") && (
                  <button style={S.item(activeTab === "pos")} onClick={() => { playSound('tab'); navigateTab("pos"); }}>
                    <span style={{ color: activeTab === "pos" ? '#818cf8' : '#475569', flexShrink: 0 }}>{Icon.pos}</span>
                    <span style={{ flex: 1 }}>{t("Point of Sale", "বিক্রয়")}</span>
                    {cart.length > 0 && <span style={S.badge('#6366f1')}>{cart.length}</span>}
                  </button>
                )}

                {checkShouldRenderTabOption("analytics") && (
                  <button style={S.item(activeTab === "analytics")} onClick={() => { playSound('tab'); navigateTab("analytics"); }}>
                    <span style={{ color: activeTab === "analytics" ? '#818cf8' : '#475569', flexShrink: 0 }}>{Icon.dash}</span>
                    <span style={{ flex: 1 }}>{t("Dashboard", "ড্যাশবোর্ড")}</span>
                  </button>
                )}

                {checkShouldRenderTabOption("ai_assistant") && (
                  <button style={S.item(activeTab === "ai_assistant")} onClick={() => { playSound('tab'); navigateTab("ai_assistant"); }}>
                    <span style={{ color: activeTab === "ai_assistant" ? '#818cf8' : '#475569', flexShrink: 0 }}><span style={{ fontSize: '15px', lineHeight: 1 }}>🤖</span></span>
                    <span style={{ flex: 1 }}>{t("AI Assistant", "এআই সহকারী")}</span>
                  </button>
                )}

                {/* INVENTORY GROUP */}
                {(checkShouldRenderTabOption("inventory") || checkShouldRenderTabOption("procurement")) && (<>
                  <div style={S.sectionLabel}>{t("Inventory", "ইনভেন্টরি")}</div>
                  <button style={S.group(inventoryActive, invOpen)} onClick={() => toggleGroup("inventory")}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: inventoryActive ? '#e2e8f0' : '#475569', flexShrink: 0 }}>{Icon.inv}</span>
                      <span>{t("Stock", "স্টক")}</span>
                    </span>
                    <span style={{ ...S.chevron(invOpen), color: invOpen ? '#818cf8' : '#475569' }}>{Icon.chevron}</span>
                  </button>
                  {invOpen && (<>
                    {checkShouldRenderTabOption("inventory") && (
                      <button style={S.subItem(activeTab === "inventory")} onClick={() => { playSound('tab'); navigateTab("inventory"); }}>
                        <span>{t("Stock List", "স্টক তালিকা")}</span>
                        <span style={S.badge(activeTab === "inventory" ? '#6366f1' : '#334155')}>{medicines.length}</span>
                      </button>
                    )}
                    {checkShouldRenderTabOption("procurement") && (
                      <button style={S.subItem(activeTab === "procurement")} onClick={() => { playSound('tab'); navigateTab("procurement"); }}>
                        <span>{t("Stock In", "মাল কিনুন")}</span>
                        <span style={S.badge(activeTab === "procurement" ? '#6366f1' : '#334155')}>{purchaseList.length}</span>
                      </button>
                    )}
                    {checkShouldRenderTabOption("procurement") && (
                      <button style={S.subItem(activeTab === "new_product")} onClick={() => { playSound('tab'); navigateTab("new_product"); }}>
                        <span>{t("Add Product", "নতুন পণ্য")}</span>
                      </button>
                    )}
                  </>)}
                </>)}

                {/* PURCHASES GROUP */}
                {(checkShouldRenderTabOption("purchase_history") || checkShouldRenderTabOption("company_purchase_history_view")) && (<>
                  <div style={S.sectionLabel}>{t("Purchases", "ক্রয়")}</div>
                  <button style={S.group(purchasesActive, purOpen)} onClick={() => toggleGroup("purchases")}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: purchasesActive ? '#e2e8f0' : '#475569', flexShrink: 0 }}>{Icon.purch}</span>
                      <span>{t("Purchase History", "ক্রয় ইতিহাস")}</span>
                    </span>
                    <span style={{ ...S.chevron(purOpen), color: purOpen ? '#818cf8' : '#475569' }}>{Icon.chevron}</span>
                  </button>
                  {purOpen && (<>
                    {checkShouldRenderTabOption("purchase_history") && (
                      <button style={S.subItem(activeTab === "purchase_history")} onClick={() => { playSound('tab'); navigateTab("purchase_history"); }}>
                        <span>{t("All Purchases", "সব ক্রয়")}</span>
                        <span style={S.badge(activeTab === "purchase_history" ? '#6366f1' : '#334155')}>{purchaseList.length}</span>
                      </button>
                    )}
                    {checkShouldRenderTabOption("company_purchase_history_view") && (
                      <button style={S.subItem(activeTab === "company_purchase_history")} onClick={() => { playSound('tab'); navigateTab("company_purchase_history"); }}>
                        <span>{t("By Company", "কোম্পানি অনু.")}</span>
                        {companyPurchaseSummary.length > 0 && <span style={S.badge('#7c3aed')}>{companyPurchaseSummary.length}</span>}
                      </button>
                    )}
                  </>)}
                </>)}

                {/* SALES & DUE GROUP */}
                {(checkShouldRenderTabOption("invoices") || checkShouldRenderTabOption("due_list_view") || checkShouldRenderTabOption("monthly_due_view") || checkShouldRenderTabOption("due_collection_view") || checkShouldRenderTabOption("returns") || checkShouldRenderTabOption("expense_tracker")) && (<>
                  <div style={S.sectionLabel}>{t("Finance", "ফিন্যান্স")}</div>
                  <button style={S.group(salesActive, salOpen)} onClick={() => toggleGroup("sales")}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: salesActive ? '#e2e8f0' : '#475569', flexShrink: 0 }}>{Icon.invoice}</span>
                      <span>{t("Sales & Due", "বিক্রয় ও বাকি")}</span>
                    </span>
                    <span style={{ ...S.chevron(salOpen), color: salOpen ? '#818cf8' : '#475569' }}>{Icon.chevron}</span>
                  </button>
                  {salOpen && (<>
                    {checkShouldRenderTabOption("invoices") && (
                      <button style={S.subItem(activeTab === "invoices")} onClick={() => { playSound('tab'); navigateTab("invoices"); }}>
                        <span>{t("Invoices", "রশিদ")}</span>
                        <span style={S.badge(activeTab === "invoices" ? '#6366f1' : '#334155')}>{invoices.length}</span>
                      </button>
                    )}
                    {checkShouldRenderTabOption("due_list_view") && (
                      <button style={S.subItem(activeTab === "due_list")} onClick={() => { playSound('tab'); navigateTab("due_list"); }}>
                        <span>{t("Due List", "বাকি তালিকা")}</span>
                        {dueList.length > 0 && <span style={S.badge('#ef4444')}>{dueList.length}</span>}
                      </button>
                    )}
                    {checkShouldRenderTabOption("monthly_due_view") && (
                      <button style={S.subItem(activeTab === "monthly_due")} onClick={() => { playSound('tab'); navigateTab("monthly_due"); }}>
                        <span>{t("Monthly Due List", "মাসিক বাকি তালিকা")}</span>
                      </button>
                    )}
                    {checkShouldRenderTabOption("due_collection_view") && (
                      <button style={S.subItem(activeTab === "due_collection")} onClick={() => { playSound('tab'); navigateTab("due_collection"); }}>
                        <span>{t("Due Collection", "বাকি আদায়")}</span>
                        {dueCollectionLog.length > 0 && <span style={S.badge('#10b981')}>{dueCollectionLog.length}</span>}
                      </button>
                    )}
                    {checkShouldRenderTabOption("returns") && (
                      <button style={S.subItem(activeTab === "returns")} onClick={() => { playSound('tab'); navigateTab("returns"); }}>
                        <span>{t("Returns", "ফেরত")}</span>
                      </button>
                    )}
                    {checkShouldRenderTabOption("expense_tracker") && (
                      <button style={S.subItem(activeTab === "expense_tracker")} onClick={() => { playSound('tab'); navigateTab("expense_tracker"); }}>
                        <span>{t("Expenses", "খরচ")}</span>
                        <span style={S.badge(activeTab === "expense_tracker" ? '#6366f1' : '#334155')}>{expenseList.length}</span>
                      </button>
                    )}
                  </>)}
                </>)}

                {/* REPORTS GROUP */}
                {(checkShouldRenderTabOption("report_view") || checkShouldRenderTabOption("closing_report") || checkShouldRenderTabOption("daily_report") || checkShouldRenderTabOption("monthly_report")) && (<>
                  <div style={S.sectionLabel}>{t("Reports", "রিপোর্ট")}</div>
                  <button style={S.group(reportsActive, repOpen)} onClick={() => toggleGroup("reports")}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: reportsActive ? '#e2e8f0' : '#475569', flexShrink: 0 }}>{Icon.report}</span>
                      <span>{t("Reports", "রিপোর্ট")}</span>
                    </span>
                    <span style={{ ...S.chevron(repOpen), color: repOpen ? '#818cf8' : '#475569' }}>{Icon.chevron}</span>
                  </button>
                  {repOpen && (<>
                    {checkShouldRenderTabOption("report_view") && (
                      <button style={S.subItem(activeTab === "report")} onClick={() => { playSound('tab'); navigateTab("report"); }}>
                        <span>{t("Sales Report", "বিক্রয় রিপোর্ট")}</span>
                      </button>
                    )}
                    {checkShouldRenderTabOption("closing_report") && (
                      <button style={S.subItem(activeTab === "closing_report")} onClick={() => { playSound('tab'); navigateTab("closing_report"); }}>
                        <span>{t("Closing Report", "ক্লোজিং")}</span>
                      </button>
                    )}
                    {checkShouldRenderTabOption("daily_report") && (
                      <button style={S.subItem(activeTab === "daily_report")} onClick={() => { playSound('tab'); navigateTab("daily_report"); }}>
                        <span>{t("Daily Report", "দৈনিক")}</span>
                      </button>
                    )}
                    {checkShouldRenderTabOption("monthly_report") && (
                      <button style={S.subItem(activeTab === "monthly_report")} onClick={() => { playSound('tab'); navigateTab("monthly_report"); }}>
                        <span>{t("Monthly Report", "মাসিক")}</span>
                      </button>
                    )}
                  </>)}
                </>)}

                {/* SETTINGS */}
                {checkShouldRenderTabOption("settings") && (<>
                  <div style={S.sectionLabel}>{t("System", "সিস্টেম")}</div>
                  <button style={S.item(activeTab === "settings")} onClick={() => { playSound('tab'); navigateTab("settings"); }}>
                    <span style={{ color: activeTab === "settings" ? '#818cf8' : '#475569', flexShrink: 0 }}>{Icon.set}</span>
                    <span style={{ flex: 1 }}>{t("Settings", "সেটিংস")}</span>
                  </button>
                </>)}

                {/* ADMIN GROUP */}
                {currentUserRole === "ADMIN" && (<>
                  {!checkShouldRenderTabOption("settings") && <div style={S.sectionLabel}>{t("System", "সিস্টেম")}</div>}
                  <button style={S.group(adminActive, admOpen)} onClick={() => toggleGroup("admin")}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: adminActive ? '#e2e8f0' : '#475569', flexShrink: 0 }}>{Icon.perm}</span>
                      <span>{t("Administration", "অ্যাডমিন")}</span>
                    </span>
                    <span style={{ ...S.chevron(admOpen), color: admOpen ? '#818cf8' : '#475569' }}>{Icon.chevron}</span>
                  </button>
                  {admOpen && (<>
                    <button style={S.subItem(activeTab === "modules_menu")} onClick={() => { playSound('tab'); navigateTab("modules_menu"); }}>
                      <span>{t("Permissions", "অনুমতি")}</span>
                    </button>
                    <button style={S.subItem(activeTab === "reconciliation")} onClick={() => { playSound('tab'); navigateTab("reconciliation"); }}>
                      <span>{t("Reconciliation", "সমন্বয়")}</span>
                    </button>
                  </>)}
                </>)}
              </>);
            })()}

          </div>{/* end nav body */}

          {/* Bottom — clock + user */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', padding: '10px 10px' }}>
            <div style={{ marginBottom: '8px', padding: '8px 10px', borderRadius: '7px', background: 'rgba(255,255,255,0.05)' }}>
              <div style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '14px', color: '#818cf8', letterSpacing: '0.06em', marginBottom: '2px' }}><LiveTimeText /></div>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}><LiveDateText /></div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', padding: '8px 10px', borderRadius: '7px', background: 'rgba(255,255,255,0.05)' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: currentUserRole === 'ADMIN' ? 'linear-gradient(135deg,#6366f1,#4338ca)' : 'linear-gradient(135deg,#10b981,#059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t("Logged in", "লগইন")}</div>
                <div style={{ fontSize: '12px', color: '#e2e8f0', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentUserRole === "ADMIN" ? t("Administrator", "অ্যাডমিন") : t("Staff", "স্টাফ")}</div>
              </div>
            </div>
            {checkShouldRenderTabOption("backup_restore") && (
              <button onClick={resetDatabase} style={{ marginTop: '8px', width: '100%', background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '7px', padding: '7px 10px', fontSize: '11px', fontWeight: 700, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                {t("Reset System", "রিসেট")}
              </button>
            )}
          </div>
        </nav>

        {/* MOBILE FULL MENU DRAWER — slides up when mobileMenuOpen */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end print:hidden" onClick={() => setMobileMenuOpen(false)}>
            <div className="absolute inset-0 bg-black/50" />
            <div
              className={`relative rounded-t-2xl border-t p-4 pb-6 max-h-[80vh] overflow-y-auto ${isDarkMode ? 'bg-slate-900/50 border-slate-700/40' : 'bg-white/60 border-white/40'}`}
              style={isCustomTheme ? { backgroundColor: (activeThemeStyle as any)['--theme-bg2'], borderTopColor: (activeThemeStyle as any)['--theme-border'] } : {}}
              onClick={e => e.stopPropagation()}
            >
              {/* Drawer handle */}
              <div className="w-10 h-1 rounded-full bg-slate-400/40 mx-auto mb-4" />
              <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3 px-1">{t("All Menus", "সব মেনু")}</p>
              <div className="grid grid-cols-3 gap-2">
                {checkShouldRenderTabOption("pos") && (
                  <button onClick={() => { playSound('tab'); navigateTab("pos"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "pos" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">🛒</span><span>{t("Sell", "বিক্রয়")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("analytics") && (
                  <button onClick={() => { playSound('tab'); navigateTab("analytics"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "analytics" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">📊</span><span>{t("Dashboard", "ড্যাশবোর্ড")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("inventory") && (
                  <button onClick={() => { playSound('tab'); navigateTab("inventory"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "inventory" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">📦</span><span>{t("Stock", "স্টক")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("procurement") && (
                  <button onClick={() => { playSound('tab'); navigateTab("procurement"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "procurement" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">📥</span><span>{t("Stock In", "মাল কিনুন")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("procurement") && (
                  <button onClick={() => { playSound('tab'); navigateTab("new_product"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "new_product" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">➕</span><span>{t("New Product", "নতুন পণ্য")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("purchase_history") && (
                  <button onClick={() => { playSound('tab'); navigateTab("purchase_history"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "purchase_history" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">🧾</span><span>{t("Purchase Hist.", "ক্রয় ইতিহাস")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("company_purchase_history_view") && (
                  <button onClick={() => { playSound('tab'); navigateTab("company_purchase_history"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "company_purchase_history" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">🏭</span><span>{t("Company Hist.", "কোম্পানি ইতিহাস")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("invoices") && (
                  <button onClick={() => { playSound('tab'); navigateTab("invoices"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "invoices" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">🧾</span><span>{t("Invoices", "রশিদ")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("due_list_view") && (
                  <button onClick={() => { playSound('tab'); navigateTab("due_list"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "due_list" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">💳</span><span>{t("Due List", "বাকি তালিকা")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("monthly_due_view") && (
                  <button onClick={() => { playSound('tab'); navigateTab("monthly_due"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "monthly_due" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">🗓️</span><span>{t("Monthly Due", "মাসিক বাকি")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("due_collection_view") && (
                  <button onClick={() => { playSound('tab'); navigateTab("due_collection"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "due_collection" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">📒</span><span>{t("Due Collection", "বাকি আদায়")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("report_view") && (
                  <button onClick={() => { playSound('tab'); navigateTab("report"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "report" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">📋</span><span>{t("Report", "রিপোর্ট")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("returns") && (
                  <button onClick={() => { playSound('tab'); navigateTab("returns"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "returns" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">🔄</span><span>{t("Returns", "ফেরত")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("expense_tracker") && (
                  <button onClick={() => { playSound('tab'); navigateTab("expense_tracker"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "expense_tracker" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">💸</span><span>{t("Expenses", "খরচ")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("settings") && (
                  <button onClick={() => { playSound('tab'); navigateTab("settings"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "settings" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">⚙️</span><span>{t("Settings", "সেটিংস")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("closing_report") && (
                  <button onClick={() => { playSound('tab'); navigateTab("closing_report"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "closing_report" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">📅</span><span>{t("Closing", "ক্লোজিং")}</span>
                  </button>
                )}
                {checkShouldRenderTabOption("ai_assistant") && (
                  <button onClick={() => { playSound('tab'); navigateTab("ai_assistant"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "ai_assistant" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">🤖</span><span>{t("AI", "এআই")}</span>
                  </button>
                )}
                {currentUserRole === "ADMIN" && (
                  <button onClick={() => { playSound('tab'); navigateTab("modules_menu"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "modules_menu" ? 'bg-indigo-500 text-white border-indigo-500' : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <span className="text-xl">🛡️</span><span>{t("Permissions", "অনুমতি")}</span>
                  </button>
                )}
                {currentUserRole === "ADMIN" && (
                  <button onClick={() => { playSound('tab'); navigateTab("reconciliation"); setMobileMenuOpen(false); }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold border transition ${activeTab === "reconciliation" ? 'bg-red-600 text-white border-red-600' : isDarkMode ? 'bg-slate-800 border-slate-700 text-red-400' : 'bg-red-50 border-red-200 text-red-600'}`}>
                    <span className="text-xl">🔍</span><span>{t("Reconcile", "সমন্বয়")}</span>
                  </button>
                )}
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="w-full mt-4 py-2.5 rounded-xl text-sm font-black bg-slate-500/10 text-slate-500">{t("Close", "বন্ধ করুন")}</button>
            </div>
          </div>
        )}

        {/* MOBILE BOTTOM NAVIGATION — visible only on mobile (md: hidden) */}
        <nav className={`md:hidden fixed bottom-0 left-0 right-0 z-40 border-t flex items-center justify-around px-1 py-1 print:hidden ${isDarkMode ? 'bg-slate-900/50 border-slate-800/40' : 'bg-white/60 border-white/40'}`} style={isCustomTheme ? { backgroundColor: (activeThemeStyle as any)['--theme-bg2'], borderTopColor: (activeThemeStyle as any)['--theme-border'] } : {}}>
          {checkShouldRenderTabOption("pos") && (
            <button onClick={() => { playSound('tab'); navigateTab("pos"); }} className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-xs font-bold transition relative ${activeTab === "pos" ? 'text-indigo-500' : isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <span className="text-lg">🛒</span>
              <span>{t("Sell", "বিক্রয়")}</span>
              {cart.length > 0 && <span className="absolute -top-0.5 right-0.5 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-black">{cart.length > 9 ? '9+' : cart.length}</span>}
            </button>
          )}
          {checkShouldRenderTabOption("analytics") && (
            <button onClick={() => { playSound('tab'); navigateTab("analytics"); }} className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-xs font-bold transition ${activeTab === "analytics" ? 'text-indigo-500' : isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <span className="text-lg">📊</span>
              <span>{t("Dash", "ড্যাশ")}</span>
            </button>
          )}
          {checkShouldRenderTabOption("inventory") && (
            <button onClick={() => { playSound('tab'); navigateTab("inventory"); }} className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-xs font-bold transition ${activeTab === "inventory" ? 'text-indigo-500' : isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <span className="text-lg">📦</span>
              <span>{t("Stock", "স্টক")}</span>
            </button>
          )}
          {checkShouldRenderTabOption("procurement") && (
            <button onClick={() => { playSound('tab'); navigateTab("procurement"); }} className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-xs font-bold transition ${activeTab === "procurement" ? 'text-indigo-500' : isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <span className="text-lg">📥</span>
              <span>{t("Stock In", "মাল")}</span>
            </button>
          )}
          {checkShouldRenderTabOption("due_list_view") && (
            <button onClick={() => { playSound('tab'); navigateTab("due_list"); }} className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-xs font-bold transition relative ${activeTab === "due_list" ? 'text-indigo-500' : isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <span className="text-lg">💳</span>
              <span>{t("Due", "বাকি")}</span>
              {dueList.length > 0 && <span className="absolute -top-0.5 right-0.5 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-black">{dueList.length > 9 ? '9+' : dueList.length}</span>}
            </button>
          )}
          {/* "More" button — always visible, opens full menu drawer */}
          <button onClick={() => setMobileMenuOpen(true)} className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-xs font-bold transition ${mobileMenuOpen ? 'text-indigo-500' : isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            <span className="text-lg">☰</span>
            <span>{t("More", "আরো")}</span>
          </button>
        </nav>

        {/* MAIN CONTENT */}
        <main className="flex-1 p-3 md:p-4 pb-20 md:pb-4 overflow-y-auto print:p-0" style={{ WebkitOverflowScrolling: 'touch' }}>

          {/* =========================================================
              TAB 1: POS / SELL
          ========================================================= */}
          {!historyReady && !["pos", "inventory", "procurement", "new_product", "settings", "modules_menu"].includes(activeTab) && (
            <div className="flex flex-col items-center gap-3 py-24 text-slate-400 font-bold text-sm">
              <span className="w-10 h-10 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
              {t("Bringing the accounts...", "হিসাবের তথ্য আসছে...")}
            </div>
          )}
          {activeTab === "pos" && checkShouldRenderTabOption("pos") && <Pos shop={shop} />}

          {/* =========================================================
              TAB 2: DASHBOARD / ANALYTICS  — Pro Edition v3
          ========================================================= */}
          {activeTab === "analytics" && historyReady && checkShouldRenderTabOption("analytics") && <Analytics shop={shop} />}

          {/* =========================================================
              AI ASSISTANT (Google Gemini)
          ========================================================= */}
          {activeTab === "ai_assistant" && historyReady && checkShouldRenderTabOption("ai_assistant") && <AiAssistant shop={shop} />}

          {/* =========================================================
              TAB 3: STOCK / INVENTORY
          ========================================================= */}
          {activeTab === "inventory" && checkShouldRenderTabOption("inventory") && <Inventory shop={shop} />}

          {/* =========================================================
              TAB 4: STOCK IN / PURCHASE
          ========================================================= */}
          {activeTab === "procurement" && checkShouldRenderTabOption("procurement") && <Procurement shop={shop} />}

          {/* =========================================================
              TAB: NEW PRODUCT ADD
          ========================================================= */}
          {activeTab === "new_product" && checkShouldRenderTabOption("procurement") && <NewProduct shop={shop} />}

          {/* =========================================================
              TAB: PURCHASE HISTORY
          ========================================================= */}
          {activeTab === "purchase_history" && historyReady && checkShouldRenderTabOption("purchase_history") && <PurchaseHistory shop={shop} />}

          {/* =========================================================
              TAB 4B: COMPANY PURCHASE HISTORY (lifetime totals per company)
          ========================================================= */}
          {activeTab === "company_purchase_history" && historyReady && checkShouldRenderTabOption("company_purchase_history_view") && <CompanyPurchaseHistory shop={shop} />}

          {/* =========================================================
              TAB 5: INVOICES
          ========================================================= */}
          {activeTab === "invoices" && historyReady && checkShouldRenderTabOption("invoices") && <Invoices shop={shop} />}

          {/* =========================================================
              TAB 6: DUE LIST
          ========================================================= */}
          {activeTab === "due_list" && historyReady && checkShouldRenderTabOption("due_list_view") && <DueList shop={shop} />}

          {/* =========================================================
              TAB 6A: MONTHLY DUE LIST (who took due in a selected month)
          ========================================================= */}
          {activeTab === "monthly_due" && historyReady && checkShouldRenderTabOption("monthly_due_view") && <MonthlyDue shop={shop} />}

          {/* =========================================================
              TAB 6B: DUE COLLECTION LIST (history of who paid off dues)
          ========================================================= */}
          {activeTab === "due_collection" && historyReady && checkShouldRenderTabOption("due_collection_view") && <DueCollection shop={shop} />}

          {/* =========================================================
              TAB 7: RETURNS
          ========================================================= */}
          {activeTab === "returns" && historyReady && checkShouldRenderTabOption("returns") && <Returns shop={shop} />}

          {/* =========================================================
              TAB: EXPENSE TRACKER
          ========================================================= */}
          {activeTab === "expense_tracker" && historyReady && checkShouldRenderTabOption("expense_tracker") && <ExpenseTracker shop={shop} />}

          {/* =========================================================
              TAB: REPORT - Full Stock Report with Print
          ========================================================= */}
          {activeTab === "report" && historyReady && checkShouldRenderTabOption("report_view") && <Report shop={shop} />}

          {/* =========================================================
              TAB: DAILY CLOSING REPORT
          ========================================================= */}
          {activeTab === "closing_report" && historyReady && checkShouldRenderTabOption("closing_report") && <ClosingReport shop={shop} />}

          {/* =========================================================
              TAB: DAILY REPORT
          ========================================================= */}
          {activeTab === "daily_report" && historyReady && checkShouldRenderTabOption("daily_report") && <DailyReport shop={shop} />}

          {/* =========================================================
              TAB: MONTHLY REPORT
          ========================================================= */}
          {activeTab === "monthly_report" && historyReady && checkShouldRenderTabOption("monthly_report") && <MonthlyReport shop={shop} />}

          {/* =========================================================
              TAB 8: SETTINGS
          ========================================================= */}
          {activeTab === "settings" && checkShouldRenderTabOption("settings") && <Settings shop={shop} />}


          {/* =========================================================
              FIREBASE SETUP GUIDE (shown inside Settings)
          ========================================================= */}
          {activeTab === "settings" && checkShouldRenderTabOption("settings") && <CloudSetup shop={shop} />}

          {/* =========================================================
              TAB: STAFF PERMISSIONS (Admin Only)
          ========================================================= */}
          {activeTab === "modules_menu" && currentUserRole === "ADMIN" && <ModulesMenu shop={shop} />}

          {/* =========================================================
              TAB: PHASE 6 RECONCILIATION (Admin Only)
          ========================================================= */}
          {activeTab === "reconciliation" && historyReady && currentUserRole === "ADMIN" && <Reconciliation shop={shop} />}

        </main>
      </div>

      {/* =========================================================
          MODAL 1: CHECKOUT CONFIRMATION
      ========================================================= */}
      {showConfirmModal && <CheckoutWindow shop={shop} />}

      {/* =========================================================
          MODAL 2: RETURN PROCESSING
      ========================================================= */}
      {showReturnModal && selectedInvoiceForReturn && <ReturnWindow shop={shop} />}

      {/* =========================================================
          MODAL 3: PRINT RECEIPT
      ========================================================= */}
      {showReceipt && lastInvoice && <ReceiptWindow shop={shop} />}


      {/* =========================================================
          MODAL 4: DUE PAYMENT COLLECTION
      ========================================================= */}
      {duePaymentModal && <DuePaymentWindow shop={shop} />}
      {dueAdd && <AddDueWindow shop={shop} />}
      {(billPhoto || rxJob?.bill) && <BillWindow key={rxJob?.id ?? 'bill'} shop={shop} />}
      {(rxPhoto || rxJob?.lines) && <PrescriptionWindow key={rxJob?.id ?? 'photo'} shop={shop} />}

      {/* MODAL 5: PAY A COMPANY */}
      {supplierPay && <SupplierPaymentWindow shop={shop} />}

    </div>
  );
}
