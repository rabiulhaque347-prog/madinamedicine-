"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Messages, PhoneBar, QuickSearch, TopBar, useMenu } from './shop/Shell';
import { Icon } from './shop/icons';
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
  const { historyReady, billPhoto, rxPhoto, rxJob, dueAdd, loadFailed, t, isMounted, isLoggedIn, currentUserRole, systemLocked, isDarkMode, pharmacyName, handleLogout, creatorNotice, activeTab, checkShouldRenderTabOption,
    showConfirmModal, showReturnModal, selectedInvoiceForReturn, showReceipt, lastInvoice, duePaymentModal, supplierPay } = shop;
  const groups = useMenu(shop);
  const [searching, setSearching] = React.useState(false);

  // After opening, fetch the code of the other screens quietly, so the first tap on each is instant too.
  React.useEffect(() => {
    if (!isMounted) return;
    let stop = false;
    const id = setTimeout(async () => { for (const name of ['CheckoutWindow', 'ReceiptWindow', ...Object.keys(load)] as (keyof typeof load)[]) { if (stop) return; try { await bring(name); } catch { return; } } }, 300);
    return () => { stop = true; clearTimeout(id); };
  }, [isMounted]);
  React.useEffect(() => { window.scrollTo(0, 0); }, [activeTab]); // a new page starts at its top
  React.useEffect(() => { document.documentElement.dataset.theme = isDarkMode ? 'dark' : 'light'; }, [isDarkMode]);
  React.useEffect(() => {
    if (!isLoggedIn) return;
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearching(x => !x && !document.querySelector('.fixed.inset-0.z-50')); } };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [isLoggedIn]);

  if (loadFailed) {
    return (
      <div className="app min-h-dvh grid place-content-center justify-items-center gap-4 p-6 text-center">
        <Icon name="offline" size={36} className="text-faint" />
        <p className="text-lg font-medium">{t('Could not reach the shop data. Check your internet.', 'দোকানের তথ্য আনা যায়নি। ইন্টারনেট চেক করুন।')}</p>
        <button type="button" onClick={() => window.location.reload()} className="btn btn-primary btn-lg">{t('Try again', 'আবার চেষ্টা করুন')}</button>
      </div>
    );
  }
  if (!isMounted) return <div className="app min-h-dvh grid place-content-center justify-items-center text-mute" role="status" aria-label="Loading"><Icon name="loading" size={26} /></div>;
  if (!isLoggedIn) return <Login shop={shop} />;
  if (currentUserRole !== 'ADMIN' && systemLocked) {
    return (
      <div className="app min-h-dvh grid place-content-center justify-items-center gap-4 p-6 text-center">
        <span className="grid place-items-center w-16 h-16 rounded-full bg-bad-soft text-bad"><Icon name="lock" size={28} /></span>
        <h1 className="text-2xl">{t('Access locked', 'প্রবেশ বন্ধ করা হয়েছে')}</h1>
        <p className="text-lg text-mute max-w-md">{creatorNotice || t('The Admin has temporarily locked this app for Staff.', 'অ্যাডমিন স্টাফের জন্য এই অ্যাপটি সাময়িকভাবে বন্ধ করে রেখেছেন।')}</p>
        <button type="button" onClick={handleLogout} className="btn">{pharmacyName} · {t('Log out', 'লগআউট')}</button>
      </div>
    );
  }

  return (
    <div className="app min-h-dvh flex">
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar shop={shop} groups={groups} onSearch={() => setSearching(true)} />
        {creatorNotice && <div className="flex items-center gap-2.5 px-4 md:px-6 py-2.5 bg-warn-soft text-warn font-medium print:hidden"><Icon name="notice" size={18} />{creatorNotice}</div>}
        <main className="flex-1 p-3 sm:p-4 md:px-8 md:pt-3 pb-24 md:pb-10 print:p-0">
          <div key={activeTab} className="page max-w-[1560px] mx-auto">
            {!historyReady && !['pos', 'inventory', 'procurement', 'new_product', 'settings', 'modules_menu'].includes(activeTab) && (
              <div className="empty !py-28" role="status"><Icon name="loading" size={24} />{t('Bringing the accounts...', 'হিসাবের তথ্য আসছে...')}</div>
            )}
            {activeTab === 'pos' && checkShouldRenderTabOption('pos') && <Pos shop={shop} />}
            {activeTab === 'analytics' && historyReady && checkShouldRenderTabOption('analytics') && <Analytics shop={shop} />}
            {activeTab === 'ai_assistant' && historyReady && checkShouldRenderTabOption('ai_assistant') && <AiAssistant shop={shop} />}
            {activeTab === 'inventory' && checkShouldRenderTabOption('inventory') && <Inventory shop={shop} />}
            {activeTab === 'procurement' && checkShouldRenderTabOption('procurement') && <Procurement shop={shop} />}
            {activeTab === 'new_product' && checkShouldRenderTabOption('procurement') && <NewProduct shop={shop} />}
            {activeTab === 'purchase_history' && historyReady && checkShouldRenderTabOption('purchase_history') && <PurchaseHistory shop={shop} />}
            {activeTab === 'company_purchase_history' && historyReady && checkShouldRenderTabOption('company_purchase_history_view') && <CompanyPurchaseHistory shop={shop} />}
            {activeTab === 'invoices' && historyReady && checkShouldRenderTabOption('invoices') && <Invoices shop={shop} />}
            {activeTab === 'due_list' && historyReady && checkShouldRenderTabOption('due_list_view') && <DueList shop={shop} />}
            {activeTab === 'monthly_due' && historyReady && checkShouldRenderTabOption('monthly_due_view') && <MonthlyDue shop={shop} />}
            {activeTab === 'due_collection' && historyReady && checkShouldRenderTabOption('due_collection_view') && <DueCollection shop={shop} />}
            {activeTab === 'returns' && historyReady && checkShouldRenderTabOption('returns') && <Returns shop={shop} />}
            {activeTab === 'expense_tracker' && historyReady && checkShouldRenderTabOption('expense_tracker') && <ExpenseTracker shop={shop} />}
            {activeTab === 'report' && historyReady && checkShouldRenderTabOption('report_view') && <Report shop={shop} />}
            {activeTab === 'closing_report' && historyReady && checkShouldRenderTabOption('closing_page') && <ClosingReport shop={shop} />}
            {activeTab === 'daily_report' && historyReady && checkShouldRenderTabOption('daily_report') && <DailyReport shop={shop} />}
            {activeTab === 'monthly_report' && historyReady && checkShouldRenderTabOption('monthly_report') && <MonthlyReport shop={shop} />}
            {activeTab === 'settings' && checkShouldRenderTabOption('settings') && <Settings shop={shop} />}
            {activeTab === 'settings' && checkShouldRenderTabOption('settings') && <CloudSetup shop={shop} />}
            {activeTab === 'modules_menu' && currentUserRole === 'ADMIN' && <ModulesMenu shop={shop} />}
            {activeTab === 'reconciliation' && historyReady && currentUserRole === 'ADMIN' && <Reconciliation shop={shop} />}
          </div>
        </main>
      </div>
      <PhoneBar shop={shop} groups={groups} />
      <Messages shop={shop} />
      {searching && <QuickSearch shop={shop} groups={groups} close={() => setSearching(false)} />}

      {showConfirmModal && <CheckoutWindow shop={shop} />}
      {showReturnModal && selectedInvoiceForReturn && <ReturnWindow shop={shop} />}
      {showReceipt && lastInvoice && <ReceiptWindow shop={shop} />}
      {duePaymentModal && <DuePaymentWindow shop={shop} />}
      {dueAdd && <AddDueWindow shop={shop} />}
      {(billPhoto || rxJob?.bill) && <BillWindow key={rxJob?.id ?? 'bill'} shop={shop} />}
      {(rxPhoto || rxJob?.lines) && <PrescriptionWindow key={rxJob?.id ?? 'photo'} shop={shop} />}
      {supplierPay && <SupplierPaymentWindow shop={shop} />}
    </div>
  );
}
