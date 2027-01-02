"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useRef, useEffect, useMemo, startTransition } from 'react';
import { DEV_BYPASS_LOGIN, saveListeners, isFirebaseConfigured, fetchWithTimeout, cloudSet, getSetting, putBackup, DATA_ROOT, BACKUP_SCHEMA_VERSION, MIN_RESTORE_SCHEMA_VERSION } from '../../lib/cloud';
import { shopDay, totals, makeOp, cashAtSale, cashRefundOf, isBoxOnly, r2, recordDay, applyAudit, buildSale, quoteReturn, supplierDue, emptyBooks } from '../../lib/accounting';
import { start, transact, dispatch, getBooks, forgetDevice, exportAll, importAll, waitingCount } from '../../lib/store';
import { boxOf, companyPage, customerPage } from '../../lib/carry';
import { daysBefore, medicineStory, periodOf, reorderPlan, stuckStock } from '../../lib/insight';
import { answerPhone, finishRx, type Rx } from '../../lib/inbox';
import { authCall, wasSecure, whoAmI } from '../../lib/auth';
import { getSharedAudioContext, createSound, initialMedicineCompanies, initialMedicineNamesList, genId, txId } from './shared';
import { AiToolbox, aiRefFor, aiResolveMed } from './ai';

/** All state and actions of the shop. The screens only draw what this returns. */
export function useShop() {

  // ============================================================
  // LOGIN STATE
  // ============================================================
  const [isLoggedIn, setIsLoggedIn] = useState(DEV_BYPASS_LOGIN);
  const [loginRole, setLoginRole] = useState<"admin" | "staff">("admin");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [showForgotPass, setShowForgotPass] = useState(false);
  // New Telegram-based reset flow: send -> verify -> newpass
  const [forgotStep, setForgotStep] = useState<"send" | "verify" | "newpass">("send");
  const [forgotCodeInput, setForgotCodeInput] = useState("");
  const [forgotNewUsername, setForgotNewUsername] = useState("");
  const [forgotNewPass, setForgotNewPass] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [forgotSending, setForgotSending] = useState(false);
  // The OTP itself + its expiry live in Firebase (madina_v7_reset_otp) so the
  // code survives a page refresh and works even if the user closes/reopens
  // the reset dialog before typing the code in.
  const [forgotOtpCode, setForgotOtpCode] = useState("");
  const [forgotOtpExpiresAt, setForgotOtpExpiresAt] = useState(0);
  const [showLoginPass, setShowLoginPass] = useState(false);

  const handleLogoSecretTap = useCallback(() => { }, []);
  const logoTapCount = 0;

  // ============================================================
  // CREDENTIALS & SECURITY
  // ============================================================
  const [adminUsername, setAdminUsername] = useState("admin");
  const [adminPassword, setAdminPassword] = useState("2026");
  const [staffUsername, setStaffUsername] = useState("staff");
  const [staffPassword, setStaffPassword] = useState("staff123");
  const [creatorUsername, setCreatorUsername] = useState("creator");
  const [creatorPassword, setCreatorPassword] = useState("Creator@2026");
  // Telegram bot used to deliver the "Forgot Password" one-time code.
  // Set these once from Settings -> Login Credentials (Admin only).
  const [telegramBotToken, setTelegramBotToken] = useState("");
  const [telegramChatId, setTelegramChatId] = useState("");
  const [currentPassCheck, setCurrentPassCheck] = useState("");
  const [credentialsUnlockError, setCredentialsUnlockError] = useState("");
  const [newUsernameInput, setNewUsernameInput] = useState("admin");
  const [newPasswordInput, setNewPasswordInput] = useState("2026");
  const [newStaffUsernameInput, setNewStaffUsernameInput] = useState("staff");
  const [newStaffPasswordInput, setNewStaffPasswordInput] = useState("staff123");
  const [newCreatorUsernameInput, setNewCreatorUsernameInput] = useState("creator");
  const [newCreatorPasswordInput, setNewCreatorPasswordInput] = useState("Creator@2026");
  const [newTelegramBotTokenInput, setNewTelegramBotTokenInput] = useState("");
  const [newTelegramChatIdInput, setNewTelegramChatIdInput] = useState("");
  const [isCredentialsFormUnlocked, setIsCredentialsFormUnlocked] = useState(false);
  // isCredentialsFormUnlockedRef always mirrors isCredentialsFormUnlocked so the
  // Firebase realtime listener (which is set up once and would otherwise close
  // over a stale "false") can check, at the moment a cloud update arrives,
  // whether the Creator currently has the credentials form open/being edited —
  // and if so, skip overwriting those draft input fields so typed changes are
  // never silently wiped out mid-edit by an unrelated sync from another device.
  const isCredentialsFormUnlockedRef = useRef(false);
  useEffect(() => { isCredentialsFormUnlockedRef.current = isCredentialsFormUnlocked; }, [isCredentialsFormUnlocked]);

  // ============================================================
  // LANGUAGE
  // ============================================================
  // Starting the sound engine takes about half a second: do it once, just after opening, not during the first sale.
  useEffect(() => { const id = setTimeout(getSharedAudioContext, 1200); return () => clearTimeout(id); }, []);
  const [language, setLanguage] = useState<"en" | "bn">("en");

  const t = useCallback((en: string, bn: string) => language === "bn" ? bn : en, [language]);

  // ============================================================
  // ROLE & PERMISSIONS
  // ============================================================
  const [currentUserRole, setCurrentUserRole] = useState<"ADMIN" | "STAFF">("ADMIN");


  const [staffVisibleModules, setStaffVisibleModules] = useState<{ [key: string]: boolean }>({
    pos: true,
    inventory: true,
    procurement: true,
    purchase_history: true,
    invoices: true,
    returns: true,
    analytics: true,
    settings: false,
    modules_menu: false,
    daily_profit_view: true,
    monthly_profit_view: true,
    low_stock_alerts: true,
    stock_out_view: true,
    expired_meds_view: true,
    supplier_management: true,
    batch_tracking: true,
    customer_database: true,
    sales_reports: true,
    purchase_reports: true,
    vat_tax_calculator: true,
    discount_manager: true,
    receipt_customizer: true,
    user_role_switcher: false,
    backup_restore: true,
    advanced_analytics: true,
    medicine_suggestions_db: true,
    company_database: true,
    rack_management: true,
    expiry_tracker: true,
    profit_margin_calculator: true,
    invoice_search: true,
    return_analytics: true,
    stock_value_calculator: true,
    category_wise_stock: true,
    monthly_purchases_view: true,
    daily_purchases_view: true,
    financials_summary_card: true,
    revenue_chart_view: true,
    due_list_view: true,
    due_collection_view: true,
    company_purchase_history_view: true,
    bkash_nagad_view: true,
    report_view: true,
    yearly_sales_view: true,
    yearly_purchase_view: true,
    yearly_profit_view: true,
    yearly_due_view: true,
    // New permission keys for full staff control
    daily_sale_view: true,
    monthly_sale_view: true,
    daily_due_view: true,
    monthly_due_view: true,
    monthly_due_collection_view: true,
    daily_due_collection_view: true,
    monthly_discount_view: true,
    yearly_discount_view: true,
    // Closing Report permissions
    closing_report: true,
    closing_total_sales: true,
    closing_cash_received: true,
    closing_profit: true,
    closing_due: true,
    closing_bkash: true,
    closing_discount: true,
    closing_due_collection: true,
    closing_final_summary: true, cash_box: true,
    // Daily / Monthly Report permissions
    daily_report: true,
    daily_report_sell: true,
    daily_report_profit: true,
    daily_report_due: true,
    daily_report_due_collection: true,
    daily_report_purchase: true,
    daily_report_returns: true,
    monthly_report: true,
    monthly_report_sell: true,
    monthly_report_profit: true,
    monthly_report_due: true,
    monthly_report_due_collection: true,
    monthly_report_purchase: true,
    monthly_report_returns: true,
    expense_tracker: true,
    expense_add: true,
    expense_edit: true,
    expense_delete: true,
    expense_view_history: true,
    expense_view_profit: true,
    ai_assistant: true,
  });

  const [adminVisibleModules, setAdminVisibleModules] = useState<{ [key: string]: boolean }>({
    pos: true, inventory: true, procurement: true, purchase_history: true, invoices: true, returns: true,
    analytics: true, settings: true, modules_menu: true, daily_profit_view: true, monthly_profit_view: true,
    low_stock_alerts: true, stock_out_view: true, expired_meds_view: true, supplier_management: true, batch_tracking: true,
    customer_database: true, sales_reports: true, purchase_reports: true, vat_tax_calculator: true,
    discount_manager: true, receipt_customizer: true, user_role_switcher: true, backup_restore: true,
    advanced_analytics: true, medicine_suggestions_db: true, company_database: true, rack_management: true,
    expiry_tracker: true, profit_margin_calculator: true, invoice_search: true, return_analytics: true,
    stock_value_calculator: true, category_wise_stock: true, monthly_purchases_view: true, daily_purchases_view: true,
    financials_summary_card: true, revenue_chart_view: true, due_list_view: true, due_collection_view: true,
    company_purchase_history_view: true, bkash_nagad_view: true, report_view: true, yearly_sales_view: true,
    yearly_purchase_view: true, yearly_profit_view: true, yearly_due_view: true, daily_sale_view: true,
    monthly_sale_view: true, daily_due_view: true, monthly_due_view: true, monthly_due_collection_view: true,
    daily_due_collection_view: true, monthly_discount_view: true, yearly_discount_view: true,
    closing_report: true, closing_total_sales: true, closing_cash_received: true, closing_profit: true,
    closing_due: true, closing_bkash: true, closing_discount: true, closing_due_collection: true,
    closing_final_summary: true, cash_box: true,
    daily_report: true, daily_report_sell: true, daily_report_profit: true, daily_report_due: true,
    daily_report_due_collection: true, daily_report_purchase: true, daily_report_returns: true,
    monthly_report: true, monthly_report_sell: true, monthly_report_profit: true, monthly_report_due: true,
    monthly_report_due_collection: true, monthly_report_purchase: true, monthly_report_returns: true,
    expense_tracker: true, expense_add: true, expense_edit: true, expense_delete: true,
    expense_view_history: true, expense_view_profit: true,
    ai_assistant: true,
  });

  // ============================================================
  // CREATOR SYSTEM CONTROLS — lock entire app for Admin/Staff,
  // and a notice/description shown to Admin & Staff.
  // ============================================================
  const [systemLocked, setSystemLocked] = useState(false);
  const [creatorNotice, setCreatorNotice] = useState("");
  const [creatorNoticeInput, setCreatorNoticeInput] = useState("");
  // ============================================================
  // TODAY KEY — used to force daily stats re-computation at midnight
  // ============================================================
  const [todayKey, setTodayKey] = useState(() => new Date().toDateString());

  // ============================================================
  // SOUND & UI ENHANCEMENT STATES
  // ============================================================
  const [soundEnabled, setSoundEnabled] = useState(true);
  // liveTime/liveDate/liveDay state removed — now handled by isolated
  // LiveTimeText/LiveDateText/LiveDayText components (see module scope above)
  const [loginShake, setLoginShake] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ inventory: false, purchases: false, sales: false, reports: false, admin: false });
  const toggleGroup = (g: string) => setOpenGroups(prev => ({ ...prev, [g]: !prev[g] }));
  const [toastQueue, setToastQueue] = useState<{ id: number, msg: string, type: 'success' | 'error' | 'warn' | 'info' }[]>([]);
  const toastIdRef = useRef(0);

  // Only play sound for a small set of IMPORTANT actions (login, errors,
  // checkout/success, warnings). Frequent decorative sounds — tab switch,
  // generic click, add-to-cart, print, save — are skipped entirely, since
  // firing on every single click/navigation was a real source of lag.
  const IMPORTANT_SOUNDS = useMemo(() => new Set(['login', 'error', 'checkout', 'success', 'warning']), []);
  const playSound = useCallback((type: 'success' | 'click' | 'error' | 'add' | 'login' | 'notify' | 'delete' | 'checkout' | 'tab' | 'warning' | 'print' | 'save') => {
    if (soundEnabled && IMPORTANT_SOUNDS.has(type)) createSound(type);
  }, [soundEnabled, IMPORTANT_SOUNDS]);

  const addToast = useCallback((msg: string, type: 'success' | 'error' | 'warn' | 'info' = 'success') => {
    const id = ++toastIdRef.current;
    setToastQueue(q => [...q, { id, msg, type }]);
    setTimeout(() => setToastQueue(q => q.filter(t => t.id !== id)), 3500);
  }, []);




  const [isMounted, setIsMounted] = useState(false);

  // ============================================================
  // CORE DATA STATES
  // ============================================================
  const [medicines, setMedicines] = useState<any[]>([]);
  const medicinesRef = useRef<any[]>([]);
  const aiToolsRef = useRef<AiToolbox | null>(null);
  const reconReportRef = useRef<any>(null);
  const autoFixReasonRef = useRef<string>("");
  // Tracks the last-applied RAW string for each cloud key. Every local
  // write (checkout, edit, etc.) round-trips back through the SSE listener
  // moments later as an echo of the exact same value — without this check,
  // that echo re-parses the JSON and calls setState with a brand-new array
  // reference every time, forcing a full re-render of the whole app on top
  // of the optimistic render that already happened for the same action.
  // String-comparing the raw payload before parsing catches that for free.
  const lastAppliedRawRef = useRef<Record<string, string>>({});
  useEffect(() => { medicinesRef.current = medicines; }, [medicines]);
  const [totalSales, setTotalSales] = useState(0);
  const [totalProfit, setTotalProfit] = useState(0);
  const [invoices, setInvoices] = useState<any[]>([]);
  // invoicesRef always holds the latest invoices so the Firebase listener
  // can derive sales correctly even when only due-collection-log updates
  // arrive in a given event (avoids stale closure)
  const invoicesRef = useRef<any[]>([]);
  useEffect(() => { invoicesRef.current = invoices; }, [invoices]);
  const [cart, setCart] = useState<any[]>([]);
  // cartRef always holds the latest cart so the Firebase listener
  // can re-apply pending deductions without stale closure issues
  const cartRef = useRef<any[]>([]);
  useEffect(() => { cartRef.current = cart; }, [cart]);
  // ── URL Hash-based Routing ──────────────────────────────────
  // Tab state is synced with the browser URL hash (e.g. /#inventory).
  // This enables browser Back/Forward navigation between sections,
  // bookmarkable URLs, and YouTube-style navigation UX.
  const validTabs = [
    "pos", "analytics", "inventory", "procurement", "new_product",
    "purchase_history", "company_purchase_history", "invoices",
    "due_list", "monthly_due", "due_collection", "report", "closing_report",
    "returns", "expense_tracker", "settings", "modules_menu", "daily_report", "monthly_report",
    "ai_assistant"
  ];
  const getTabFromHash = () => {
    if (typeof window === 'undefined') return "pos";
    const hash = window.location.hash.replace('#', '');
    return validTabs.includes(hash) ? hash : "pos";
  };
  const [activeTab, setActiveTab] = useState("pos");

  // Navigate to a tab: updates URL hash + state (pushState for back button support)
  const navigateTab = useCallback((tab: string) => {
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `#${tab}`);
    }
    // startTransition: the click itself should always feel instant.
    // Some tabs (Invoices, Inventory, Purchase History) can have a lot of
    // rows to build — without this, clicking a menu item could freeze the
    // whole screen for a moment until that tab's content finished
    // rendering. With this, React treats "switch to this tab" as
    // low-priority: it stays responsive to your tap/click right away, and
    // fills in the new tab's content the instant it's ready.
    startTransition(() => setActiveTab(tab));
  }, []);

  // On mount: read hash from URL to restore tab
  useEffect(() => {
    setActiveTab(getTabFromHash());
    const onHashChange = () => setActiveTab(getTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Edit / Modal Back-Button Tracking ───────────────────────
  // When user opens an edit row or modal, we push a "dummy" history
  // entry so the browser Back button closes the edit instead of
  // navigating away from the page entirely.
  //
  // Usage:
  //   openEdit()   — call when opening any edit/modal
  //   closeEdit()  — call when closing any edit/modal (cancel / save)
  //
  // The popstate listener detects the Back button press and calls
  // the registered closer function automatically.
  const editCloserRef = useRef<(() => void) | null>(null);

  const openEdit = useCallback((closerFn: () => void) => {
    editCloserRef.current = closerFn;
    window.history.pushState({ editOpen: true }, '');
  }, []);

  const closeEdit = useCallback(() => {
    editCloserRef.current = null;
    // If we're sitting on the dummy edit state, go back to remove it
    if (window.history.state?.editOpen) {
      window.history.back();
    }
  }, []);

  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      if (editCloserRef.current) {
        // Back was pressed while an edit/modal was open — close it
        editCloserRef.current();
        editCloserRef.current = null;
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const [bdMedicineCompanies, setBdMedicineCompanies] = useState<string[]>([]);
  const bdMedicineCompaniesRef = useRef<string[]>([]);
  useEffect(() => { bdMedicineCompaniesRef.current = bdMedicineCompanies; }, [bdMedicineCompanies]);
  const [bdMedicineNamesList, setBdMedicineNamesList] = useState<string[]>([]);
  const bdMedicineNamesListRef = useRef<string[]>([]);
  useEffect(() => { bdMedicineNamesListRef.current = bdMedicineNamesList; }, [bdMedicineNamesList]);
  // Stores per-medicine metadata: { name, buyPrice, sellPrice, company, category }
  const [bdMedNameMetadata, setBdMedNameMetadata] = useState<{ name: string; buyPrice: number; sellPrice: number; company: string; category?: string }[]>([]);
  const bdMedNameMetadataRef = useRef<{ name: string; buyPrice: number; sellPrice: number; company: string; category?: string }[]>([]);
  useEffect(() => { bdMedNameMetadataRef.current = bdMedNameMetadata; }, [bdMedNameMetadata]);

  // ============================================================
  // DUE (CUSTOMER CREDIT) SYSTEM
  // ============================================================
  const [dueList, setDueList] = useState<any[]>([]);
  // dueListRef always holds the latest due list so checkout/return/due-payment
  // can fall back to it if a fresh Firebase fetch fails mid-operation.
  const dueListRef = useRef<any[]>([]);
  useEffect(() => { dueListRef.current = dueList; }, [dueList]);
  const [duePaymentModal, setDuePaymentModal] = useState<any>(null);
  // Photo of a prescription that is being read (PrescriptionWindow)
  const [rxPhoto, setRxPhoto] = useState<File | null>(null);
  // Prescriptions from the phone app (/scan). They open by themselves on a computer, not on a phone.
  const [rxInbox, setRxInbox] = useState<Rx[]>([]);
  const [billPhoto, setBillPhoto] = useState<File | null>(null); // supplier's bill photographed on this device
  const [pBillNo, setPBillNo] = useState("");
  const [rxHere, setRxHereState] = useState(false);
  const rxNewRef = useRef<() => void>(() => { });
  const rxPingRef = useRef<(ping: string) => void>(() => { });
  useEffect(() => {
    const kept = localStorage.getItem('madina_rx_here');
    setRxHereState(kept ? kept === '1' : window.matchMedia('(pointer: fine) and (min-width: 900px)').matches);
  }, []);
  const setRxHere = (yes: boolean) => { localStorage.setItem('madina_rx_here', yes ? '1' : '0'); setRxHereState(yes); };
  const closeRx = (id: string) => { finishRx(id); setRxInbox(list => list.filter(x => x.id !== id)); };
  // Adding a due that was only written in the paper book
  const [dueAdd, setDueAdd] = useState<{ id: number; customerName: string; phone: string; totalDue: number; isNew?: boolean } | null>(null);
  const [dueAddAmount, setDueAddAmount] = useState("");
  const [dueAddNote, setDueAddNote] = useState("");
  const [duePayAmount, setDuePayAmount] = useState("");
  // Paying a company what the shop owes for purchases
  const [supplierPay, setSupplierPay] = useState<{ company: string; due: number } | null>(null);
  const [supplierPayAmount, setSupplierPayAmount] = useState("");
  const [paidFromDrawer, setPaidFromDrawer] = useState(true); // purchases and company payments: from the cash drawer or from elsewhere

  // ============================================================
  // EXPENSE TRACKER — form & filter state
  // ============================================================
  const EXPENSE_PRESET_CATEGORIES = ["Rent", "Electricity", "Staff Salary", "Transport", "Maintenance", "Other"];
  const [expenseCategory, setExpenseCategory] = useState("Rent");
  const [expenseCustomCategory, setExpenseCustomCategory] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseNote, setExpenseNote] = useState("");
  const [expensePaymentMethod, setExpensePaymentMethod] = useState("Cash");
  const [editingExpenseId, setEditingExpenseId] = useState<number | null>(null);
  const [expenseFilter, setExpenseFilter] = useState<"all" | "today" | "month">("all");
  const [dueCollectionLog, setDueCollectionLog] = useState<any[]>([]);

  // ============================================================
  // PHASE 3: PAYMENT LEDGER + CASH LEDGER
  // ============================================================
  // paymentLedger: one record per payment event, linked to transactionId
  //   paymentType: SALE_PAYMENT | DUE_COLLECTION | REFUND
  // cashLedger: one record per cash-affecting operation
  //   type: CASH_SALE | DUE_COLLECTION | REFUND | EXPENSE | OTHER_CASH_IN | OTHER_CASH_OUT
  const [paymentLedger, setPaymentLedger] = useState<any[]>([]);
  const paymentLedgerRef = useRef<any[]>([]);
  useEffect(() => { paymentLedgerRef.current = paymentLedger; }, [paymentLedger]);
  const [cashLedger, setCashLedger] = useState<any[]>([]);
  const cashLedgerRef = useRef<any[]>([]);
  useEffect(() => { cashLedgerRef.current = cashLedger; }, [cashLedger]);

  // Phase 4: Stock Movement Ledger
  // Every stock-changing operation writes an immutable movement record here.
  // movementId, transactionId, medicineId, type (SALE|PURCHASE|RETURN|ADJUSTMENT),
  // quantity (always positive — direction encoded in type), previousStock,
  // resultingStock, timestamp, invoiceId/reference.
  const [stockMovements, setStockMovements] = useState<any[]>([]);
  const stockMovementsRef = useRef<any[]>([]);
  useEffect(() => { stockMovementsRef.current = stockMovements; }, [stockMovements]);

  // ============================================================
  // PHASE 6: RECONCILIATION STATE
  // ============================================================
  const [auditLog, setAuditLog] = useState<any[]>([]);
  const auditLogRef = useRef<any[]>([]);
  useEffect(() => { auditLogRef.current = auditLog; }, [auditLog]);


  // ── Daily / Monthly Report states ───────────────────────────
  const [dailyReportDate, setDailyReportDate] = useState(() => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const y = parts.find(p => p.type === 'year')!.value;
    const m = parts.find(p => p.type === 'month')!.value;
    const d = parts.find(p => p.type === 'day')!.value;
    return `${y}-${m}-${d}`;
  });
  const [monthlyReportMonth, setMonthlyReportMonth] = useState(() => shopDay().slice(0, 7));
  // dueCollectionLogRef always holds the latest log so the Firebase
  // listener can derive sales correctly even if the due-collection-log
  // key hasn't synced yet in the same update batch (avoids stale closure)
  const dueCollectionLogRef = useRef<any[]>([]);
  useEffect(() => { dueCollectionLogRef.current = dueCollectionLog; }, [dueCollectionLog]);
  const [dueSearch, setDueSearch] = useState("");
  const [monthlyDueSearch, setMonthlyDueSearch] = useState("");
  const [monthlyDueMonth, setMonthlyDueMonth] = useState(() => shopDay().slice(0, 7));
  const [dueCollectionSearch, setDueCollectionSearch] = useState("");
  const [companyPurchaseSearch, setCompanyPurchaseSearch] = useState("");

  // ============================================================
  // APPEARANCE
  // ============================================================
  // themeMode: 'light' | 'dark' | 'ocean' | 'forest' | 'royal' | 'sunset'
  const [themeMode, setThemeMode] = useState<string>("light");
  // isDarkMode is derived: true for all non-light themes' dark-style backgrounds
  const isDarkMode = themeMode !== "light";

  ;
  const [pharmacyName, setPharmacyName] = useState("Madina Medicine Corner");
  const [pharmacySlogan, setPharmacySlogan] = useState("Professional Pharmacy POS System");
  const [pharmacyAddress, setPharmacyAddress] = useState("Chaumuhani Bazar, Cumilla");
  const [pharmacyLogo, setPharmacyLogo] = useState("M+");
  const [currencySymbol, setCurrencySymbol] = useState("৳");
  const [vatPercentage, setVatPercentage] = useState("0");
  const [lowStockThreshold, setLowStockThreshold] = useState("10");
  const [receiptFooterMsg, setReceiptFooterMsg] = useState("ধন্যবাদ, আবার আসবেন!");

  // ============================================================
  // INVENTORY EDITING
  // ============================================================
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState<any>({});

  // ============================================================
  // POS / CHECKOUT
  // ============================================================
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);
  const [showPhoneSuggestions, setShowPhoneSuggestions] = useState(false);
  const [storeCredit, setStoreCredit] = useState<{ customer: string; amount: number } | null>(null);
  const [selectedExistingDue, setSelectedExistingDue] = useState<any>(null);
  const [showCustomerPanel, setShowCustomerPanel] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [cashReceived, setCashReceived] = useState("");
  const [invoiceDue, setInvoiceDue] = useState("0");
  const [discountType, setDiscountType] = useState<"TK" | "PERCENT">("TK");
  const [discountValue, setDiscountValue] = useState("0");
  const [searchTerm, setSearchTerm] = useState("");
  // Inventory table pagination — rendering hundreds of rows in one go on
  // every tab click was a real cost (DOM node creation + reconciliation),
  // separate from the content-visibility paint optimization already in
  // place. Paging caps that to a fixed row count regardless of stock size.
  const [invPage, setInvPage] = useState(1);
  const INV_PAGE_SIZE = 25;
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchInvoiceQuery, setSearchInvoiceQuery] = useState("");

  // ============================================================
  // MODALS
  // ============================================================
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastInvoice, setLastInvoice] = useState<any>(null);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [calculatorInput, setCalculatorInput] = useState("");


  const [dashboardFilterView, setDashboardFilterView] = useState<"NONE" | "LOW_STOCK" | "EXPIRED">("NONE");

  // ============================================================
  // STOCK IN / PURCHASE
  // ============================================================
  const [purchaseList, setPurchaseList] = useState<any[]>([]);
  const [expenseList, setExpenseList] = useState<any[]>([]);
  const purchaseListRef = useRef<any[]>([]);
  useEffect(() => { purchaseListRef.current = purchaseList; }, [purchaseList]);
  const expenseListRef = useRef<any[]>([]);
  useEffect(() => { expenseListRef.current = expenseList; }, [expenseList]);
  const [pCompanyName, setPCompanyName] = useState("");
  const [purchaseCart, setPurchaseCart] = useState<any[]>([]);
  const [pMedicineName, setPMedicineName] = useState("");
  const [pGenericName, setPGenericName] = useState("");
  const [pCategory, setPCategory] = useState("Tablet");
  const [pBatchNo, setPBatchNo] = useState("");
  const [pQuantity, setPQuantity] = useState("");
  const [pExpireDate, setPExpireDate] = useState("");
  const [pUnitPriceBox, setPUnitPriceBox] = useState("");
  const [pTotalCost, setPTotalCost] = useState("");
  const [pRetailPrice, setPRetailPrice] = useState("");
  const [pMedicineSuggestions, setPMedicineSuggestions] = useState<{ name: string; buyPrice: number; sellPrice: number; company: string; category?: string }[]>([]);
  const [showMedicineSuggestions, setShowMedicineSuggestions] = useState(false);
  const [pRackLocation, setPRackLocation] = useState("");
  const [pLowStockAlert, setPLowStockAlert] = useState("");
  const [pAmountPaid, setPAmountPaid] = useState("");
  const [companySuggestions, setCompanySuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionRef = useRef<HTMLDivElement>(null);
  const medicineSuggestRef = useRef<HTMLDivElement>(null);

  // ============================================================
  // NEW PRODUCT FORM STATES (Add Product → goes to Stock In only)
  // ============================================================
  const [npCompanyName, setNpCompanyName] = useState("");
  const [npMedicineName, setNpMedicineName] = useState("");
  const [npGenericName, setNpGenericName] = useState("");
  const [npBuyPrice, setNpBuyPrice] = useState("");
  const [npSalePrice, setNpSalePrice] = useState("");
  const [npCategory, setNpCategory] = useState("Tablet");
  const [npCompanySuggestions, setNpCompanySuggestions] = useState<string[]>([]);
  const [showNpCompanySuggestions, setShowNpCompanySuggestions] = useState(false);
  const [npMedSuggestions, setNpMedSuggestions] = useState<{ name: string; buyPrice: number; sellPrice: number; company: string; category?: string }[]>([]);
  const [showNpMedSuggestions, setShowNpMedSuggestions] = useState(false);
  const npCompanyRef = useRef<HTMLDivElement>(null);
  const npMedRef = useRef<HTMLDivElement>(null);

  // ============================================================
  // RETURN SYSTEM
  // ============================================================
  const [selectedVoucher, setSelectedVoucher] = useState<any>(null);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedInvoiceForReturn, setSelectedInvoiceForReturn] = useState<any>(null);
  const [returnItemsQuantities, setReturnItemsQuantities] = useState<{ [key: number]: number }>({});
  const [returnActionType, setReturnActionType] = useState<"CASH_REFUND" | "STORE_CREDIT">("CASH_REFUND");
  const [returnReason, setReturnReason] = useState("");

  // ============================================================
  // SETTINGS FORM STATES
  // ============================================================
  const [settingsName, setSettingsName] = useState("");
  const [settingsSlogan, setSettingsSlogan] = useState("");
  const [settingsAddress, setSettingsAddress] = useState("");
  const [settingsLogo, setSettingsLogo] = useState("");

  // ============================================================
  // BACKUP & RESTORE STATES
  // ============================================================
  const [lastBackupTime, setLastBackupTime] = useState<string>("");
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const restoreFileRef = useRef<HTMLInputElement>(null);

  // Returns YYYY-MM-DD for the given date, ALWAYS in Bangladesh time
  // (Asia/Dhaka, UTC+6) — regardless of the device/browser's own timezone
  // setting. This keeps daily/monthly reports consistent even if a user's
  // phone or computer clock is set to a different timezone.
  const toLocalISODate = (d: Date): string => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(d);
    const y = parts.find(p => p.type === 'year')!.value;
    const m = parts.find(p => p.type === 'month')!.value;
    const day = parts.find(p => p.type === 'day')!.value;
    return `${y}-${m}-${day}`;
  };

  // ============================================================
  // SYNC STATUS STATE
  // ============================================================
  // 'idle'    — not yet attempted
  // 'syncing' — fetching from Firebase right now
  // 'synced'  — successfully loaded/saved via Firebase
  // 'offline' — could not reach Firebase (no internet / server down)
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'offline'>('idle');
  const [pendingSaveCount, setPendingSaveCount] = useState(0);
  const secureRef = useRef(false);            // passwords are checked by the server
  const enterRef = useRef<() => void>(() => { }); // called after a successful login
  const [loadFailed, setLoadFailed] = useState(false);
  const [historyReady, setHistoryReady] = useState(false); // bills and ledgers are loaded

  // Subscribe to the module-level save tracker so the UI can clearly tell
  // the user when a save to Firebase actually failed (no internet, etc.)
  // — since there's no local cache, a failed save means that change is
  // NOT stored anywhere yet and must be retried.
  useEffect(() => {
    const listener = (_pending: number, hasFailure: boolean) => {
      if (hasFailure) {
        setSyncStatus('offline');
        addToast(t("Couldn't save — check your internet connection!", "সেভ হয়নি — ইন্টারনেট সংযোগ চেক করুন!"), 'error');
      }
    };
    saveListeners.add(listener);
    return () => { saveListeners.delete(listener); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ============================================================
  // SHOP DATA — the store shows this device's copy first, then the newest
  // cloud data, and then follows every change made on other devices.
  // ============================================================
  useEffect(() => {
    setLastBackupTime(localStorage.getItem('madina_v7_last_backup') || "");

    // Session is always device-local (login expires at midnight).
    // On localhost the DEV_BYPASS_LOGIN constant already sets isLoggedIn=true
    // and currentUserRole defaults to ADMIN, so skip the restore entirely.
    if (!DEV_BYPASS_LOGIN) {
      const savedSession = localStorage.getItem('madina_v7_session');
      if (savedSession) {
        try {
          const sess = JSON.parse(savedSession);
          const today = new Date().toDateString();
          if (sess.date === today && sess.role) {
            setIsLoggedIn(true);
            setCurrentUserRole(sess.role);
          } else {
            localStorage.removeItem('madina_v7_session');
          }
        } catch {
          localStorage.removeItem('madina_v7_session');
        }
      }
    }

    // Device-local preferences (not synced across devices)
    const savedTheme = localStorage.getItem('madina_v8_theme');
    const savedSound = localStorage.getItem('madina_v7_sound');
    const savedLang = localStorage.getItem('madina_v7_language');
    setThemeMode(savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    if (savedSound !== null) setSoundEnabled(JSON.parse(savedSound));
    if (savedLang) setLanguage(savedLang as any);

    const savedLogo = localStorage.getItem('madina_v7_logo') || "M+"; // the logo stays on this device
    setPharmacyLogo(savedLogo); setSettingsLogo(savedLogo);

    if (!isFirebaseConfigured()) { setSyncStatus('offline'); setIsMounted(true); setHistoryReady(true); return; }

    // The login draft is not touched while the Creator is typing in it.
    const typing = () => isCredentialsFormUnlockedRef.current;
    const APPLY: Record<string, (v: string) => void> = {
      name: v => { setPharmacyName(v); setSettingsName(v); },
      slogan: v => { setPharmacySlogan(v); setSettingsSlogan(v); },
      address: v => { setPharmacyAddress(v); setSettingsAddress(v); },
      currency: setCurrencySymbol, vat: setVatPercentage, threshold: setLowStockThreshold, footer: setReceiptFooterMsg,
      admin_user: v => { setAdminUsername(v); if (!typing()) setNewUsernameInput(v); },
      admin_pass: v => { setAdminPassword(v); if (!typing()) setNewPasswordInput(v); },
      staff_user: v => { setStaffUsername(v); if (!typing()) setNewStaffUsernameInput(v); },
      staff_pass: v => { setStaffPassword(v); if (!typing()) setNewStaffPasswordInput(v); },
      telegram_bot_token: v => { setTelegramBotToken(v); if (!typing()) setNewTelegramBotTokenInput(v); },
      telegram_chat_id: v => { setTelegramChatId(v); if (!typing()) setNewTelegramChatIdInput(v); },
      staff_perms: v => setStaffVisibleModules(p => ({ ...p, ...JSON.parse(v) })),
      admin_perms: v => setAdminVisibleModules(p => ({ ...p, ...JSON.parse(v) })),
      system_locked: v => setSystemLocked(v === "1"),
      creator_notice: v => setCreatorNotice(v),
    };
    setSettingsName(n => n || "Madina Medicine Corner");
    setSettingsSlogan(n => n || "Professional Pharmacy POS System");
    setSettingsAddress(n => n || "Chaumuhani Bazar, Cumilla");

    let loggedIn = DEV_BYPASS_LOGIN, canLogin = false, canSell = false, wasOffline = false;
    try { loggedIn = loggedIn || JSON.parse(localStorage.getItem('madina_v7_session') || '{}').date === new Date().toDateString(); } catch { /* no session */ }
    // The login page waits for the passwords from the cloud, because they are never kept on the device.
    const show = () => { if (loggedIn ? canSell : canLogin) { setLoadFailed(false); setIsMounted(true); } };
    let stop: (() => void) | null = null;
    const open = () => {
    if (stop) return;
    setSyncStatus('syncing');
    stop = start({
      onView: (b, changed) => {
        if (changed.has('meds')) {
          // Items in the open cart are shown as already taken from the shelf.
          const inCart = new Map<any, number>(cartRef.current.map((c: any) => [c.id, parseInt(c.qty) || 0]));
          setMedicines(inCart.size === 0 ? b.meds : b.meds.map(m => inCart.has(m.id) ? { ...m, stock: Math.max(0, m.stock - inCart.get(m.id)!) } : m));
        }
        if (changed.has('invoices')) {
          setInvoices(b.invoices);
          const sum = totals(b.invoices);
          setTotalSales(sum.sales); setTotalProfit(sum.profit);
        }
        if (changed.has('purchases')) setPurchaseList(b.purchases);
        if (changed.has('dueList')) setDueList(b.dueList);
        if (changed.has('dueLog')) setDueCollectionLog(b.dueLog);
        if (changed.has('expenses')) setExpenseList(b.expenses);
        if (changed.has('payments')) setPaymentLedger(b.payments);
        if (changed.has('cash')) setCashLedger(b.cash);
        if (changed.has('movements')) setStockMovements(b.movements);
        if (changed.has('audit')) setAuditLog(b.audit);
        if (changed.has('companies') && b.companies.length) setBdMedicineCompanies(b.companies);
        if (changed.has('medNames') && b.medNames.length) setBdMedicineNamesList(b.medNames);
        if (changed.has('medMeta')) setBdMedNameMetadata(b.medMeta as any);
      },
      onError: (op, message) => {
        playSound('error');
        addToast(op.kind === 'return' && message === 'ALREADY_RETURNED'
          ? t("That invoice was already returned on another device. Nothing was counted twice.", "ওই রশিদটি অন্য ডিভাইসে আগেই ফেরত হয়েছে। দুইবার হিসাব হয়নি।")
          : t(`One change could not be saved because another device changed the same record (${op.kind}). Please check it.`, `একটি পরিবর্তন সেভ হয়নি, কারণ অন্য ডিভাইসে একই তথ্য বদলেছে (${op.kind})। একবার দেখে নিন।`), 'error');
      },
      onStatus: (waiting, offline) => {
        setPendingSaveCount(waiting);
        if (offline) {
          setSyncStatus('offline');
          if (!wasOffline) addToast(t("No internet. Your work is kept on this device and will be saved by itself.", "ইন্টারনেট নেই। আপনার কাজ এই ডিভাইসে জমা আছে, লাইন এলে নিজে নিজে সেভ হবে।"), 'info');
        } else setSyncStatus(waiting ? 'syncing' : 'synced');
        wasOffline = offline;
      },
      onInbox: list => setRxInbox(old => { if (list.some(x => !old.some(o => o.id === x.id))) rxNewRef.current(); return list; }),
      onPhone: ping => rxPingRef.current(ping),
      onSettings: (values, fresh) => {
        for (const k of Object.keys(values)) {
          try { APPLY[k.replace('madina_v7_', '')]?.(values[k]); } catch { /* unreadable value: keep the one on the screen */ }
        }
        if (fresh) { canLogin = true; show(); }
      },
      onStage: (stage, empty) => {
        if (stage === 'failed') { setSyncStatus('offline'); setLoadFailed(true); return; }
        canSell = true;
        if (stage === 'all') setHistoryReady(true);
        if (empty) { // brand-new database: fill the suggestion lists
          void transact(b => b.companies.length || b.medNames.length ? b : { ...b, companies: initialMedicineCompanies, medNames: initialMedicineNamesList }).catch(() => { });
        }
        show();
      },
    });
    };
    enterRef.current = () => { loggedIn = true; open(); show(); };
    // Server login: wait for the database token. Otherwise start at once and only look in the background.
    if (!wasSecure()) open();
    void whoAmI().then(who => {
      secureRef.current = who.secure;
      if (!who.secure || who.offline) { open(); return; }
      if (who.role) { loggedIn = true; setCurrentUserRole(who.role); setIsLoggedIn(true); open(); show(); return; }
      stop?.(); stop = null; // nothing can be read before the login
      loggedIn = false; canLogin = true;
      localStorage.removeItem('madina_v7_session');
      setIsLoggedIn(false); show();
    });
    return () => stop?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The phone app sent the user here only to sign in.
  useEffect(() => { if (isMounted && isLoggedIn && new URLSearchParams(window.location.search).get('next') === 'scan') window.location.replace('/scan'); }, [isMounted, isLoggedIn]);

  // A newer version is online: take it at a quiet moment. An old page must not stay open for days.
  const quietRef = useRef(true);
  useEffect(() => { quietRef.current = cart.length === 0 && purchaseCart.length === 0 && !showConfirmModal && !showReturnModal && !duePaymentModal && !dueAdd && !rxPhoto && !billPhoto && rxInbox.length === 0 && !supplierPay && !isCredentialsFormUnlocked && editingId === null; });
  useEffect(() => {
    const look = async () => {
      try {
        const { build } = await (await fetch('/api/version', { cache: 'no-store' })).json();
        const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
        if (build && build !== process.env.NEXT_PUBLIC_BUILD && quietRef.current && !typing) window.location.reload();
      } catch { /* offline */ }
    };
    const id = setInterval(look, 10 * 60000), seen = () => { if (document.visibilityState === 'visible') void look(); };
    document.addEventListener('visibilitychange', seen);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', seen); };
  }, []);

  // Live clock now lives in isolated LiveTimeText/LiveDateText/LiveDayText
  // components (see above module scope) so the whole app doesn't
  // re-render every second — see notes there.

  // ============================================================
  // OUTSIDE CLICK HANDLER FOR SUGGESTIONS
  // ============================================================
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) setShowSuggestions(false);
      if (medicineSuggestRef.current && !medicineSuggestRef.current.contains(event.target as Node)) setShowMedicineSuggestions(false);
      if (npCompanyRef.current && !npCompanyRef.current.contains(event.target as Node)) setShowNpCompanySuggestions(false);
      if (npMedRef.current && !npMedRef.current.contains(event.target as Node)) setShowNpMedSuggestions(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ============================================================
  // MIDNIGHT AUTO-RESET — Today's stats reset at 12:00 AM
  // All "Today" dashboard values auto-clear when date changes
  // ============================================================
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const scheduleNextMidnight = () => {
      const now = new Date();
      const nextMidnight = new Date();
      nextMidnight.setHours(24, 0, 0, 200); // next midnight + 200ms buffer
      const msUntilMidnight = nextMidnight.getTime() - now.getTime();

      timer = setTimeout(() => {
        // Update todayKey → triggers re-render → computedDailyXxx recalculates with new date
        setTodayKey(new Date().toDateString());
        // New day — expire the session so user must login again.
        // On localhost DEV_BYPASS_LOGIN keeps the user in — no logout.
        if (!DEV_BYPASS_LOGIN) {
          localStorage.removeItem('madina_v7_session');
          setIsLoggedIn(false);
        }
        // Schedule the next day's midnight reset
        scheduleNextMidnight();
      }, msUntilMidnight);
    };

    scheduleNextMidnight();
    return () => clearTimeout(timer);
  }, []);


  useEffect(() => {
    if (showSuccessAlert) {
      const timer = setTimeout(() => setShowSuccessAlert(false), 7000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessAlert]);

  // ============================================================
  // LOGIN FUNCTIONS
  // ============================================================
  const handleLogin = async () => {
    setLoginError("");
    setLoginLoading(true);
    const role = loginRole === "admin" ? "ADMIN" as const : "STAFF" as const;
    let ok: boolean, error = t("Wrong username or password!", "ভুল ইউজারনেম বা পাসওয়ার্ড!");
    if (secureRef.current) {
      const x = await authCall('login', { role, username: loginUsername, password: loginPassword });
      ok = !x.error;
      if (x.error === 'TOO_MANY') error = t("Too many tries. Wait 5 minutes.", "অনেকবার চেষ্টা হয়েছে। ৫ মিনিট অপেক্ষা করুন।");
      else if (x.error && x.error !== 'WRONG') error = t("Could not reach the server. Try again.", "সার্ভারে পৌঁছানো যায়নি। আবার চেষ্টা করুন।");
    } else ok = role === "ADMIN"
      ? loginUsername === adminUsername && loginPassword === adminPassword
      : loginUsername === staffUsername && loginPassword === staffPassword;
    setLoginLoading(false);
    if (ok) {
      playSound('login');
      setCurrentUserRole(role);
      localStorage.setItem('madina_v7_session', JSON.stringify({ date: new Date().toDateString(), role }));
      setLoginUsername(""); setLoginPassword("");
      setIsLoggedIn(true);
      enterRef.current();
    } else {
      playSound('error');
      setLoginShake(true);
      setTimeout(() => setLoginShake(false), 600);
      setLoginError(error);
    }
  };

  const handleLogout = () => {
    if (secureRef.current) { // also forget the database token held by this page
      localStorage.removeItem('madina_v7_session');
      void authCall('logout').finally(() => window.location.reload());
      return;
    }
    setIsLoggedIn(false);
    localStorage.removeItem('madina_v7_session');
    navigateTab("pos");
  };

  // ============================================================
  // FORGOT PASSWORD — Telegram OTP flow
  // Step 1 (send):    generate a 6-digit code, save it to Firebase with a
  //                    5-minute expiry, and deliver it via Telegram Bot API.
  // Step 2 (verify):  user types the code they received in Telegram.
  // Step 3 (newpass): user picks a brand-new username + password for the
  //                    role (admin/staff) they were trying to log into.
  // ============================================================
  const CODE_ERRORS: Record<string, [string, string]> = {
    NO_TELEGRAM: ["Telegram isn't set up yet. Add a Bot Token & Chat ID in Settings → Login Credentials.", "টেলিগ্রাম সেটআপ করা নেই। সেটিংস → লগইন তথ্য থেকে যোগ করুন।"],
    TELEGRAM_FAILED: ["Couldn't send the code. Check the Bot Token / Chat ID.", "কোড পাঠানো যায়নি। Bot Token / Chat ID দেখুন।"],
    NONE: ["No active code. Send a new one.", "কোনো সক্রিয় কোড নেই। নতুন কোড পাঠান।"],
    EXPIRED: ["This code is over. Send a new one.", "কোডের মেয়াদ শেষ। নতুন কোড পাঠান।"],
    WRONG: ["Wrong code!", "ভুল কোড!"],
    TOO_MANY: ["Too many tries. Wait 5 minutes.", "অনেকবার চেষ্টা হয়েছে। ৫ মিনিট অপেক্ষা করুন।"],
  };
  /** Server login: one step of the reset. True = it worked. */
  const codeStep = async (action: string, data: Record<string, string> = {}): Promise<boolean> => {
    setForgotSending(true);
    const x = await authCall(action, { role: loginRole === "admin" ? "ADMIN" : "STAFF", ...data });
    setForgotSending(false);
    if (!x.error) return true;
    const m = CODE_ERRORS[x.error] || ["Could not reach the server. Try again.", "সার্ভারে পৌঁছানো যায়নি। আবার চেষ্টা করুন।"];
    setForgotError(t(m[0], m[1]));
    return false;
  };
  const handleSendResetCode = async () => {
    setForgotError("");
    if (secureRef.current) { if (await codeStep('sendCode', { shop: pharmacyName })) setForgotStep("verify"); return; }
    if (!telegramBotToken.trim() || !telegramChatId.trim()) {
      setForgotError(t(
        "Telegram isn't set up yet. Ask Admin to add a Bot Token & Chat ID in Settings → Login Credentials.",
        "টেলিগ্রাম এখনো সেটআপ করা হয়নি। সেটিংস → লগইন তথ্য থেকে অ্যাডমিনকে Bot Token ও Chat ID যোগ করতে বলুন।"
      ));
      return;
    }
    setForgotSending(true);
    try {
      const code = String(Math.floor(100000 + Math.random() * 900000)); // 6-digit
      const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes
      const roleLabel = loginRole === "admin" ? "Admin" : "Staff";
      const text = ` ${pharmacyName}\n${roleLabel} password reset code:\n${code}\n\nThis code expires in 5 minutes. If you didn't request this, ignore this message.`;

      const tgRes = await fetchWithTimeout(
        `https://api.telegram.org/bot${telegramBotToken.trim()}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: telegramChatId.trim(), text }),
        },
        10000
      );

      if (!tgRes.ok) {
        setForgotError(t(
          "Couldn't send the code — check the Bot Token / Chat ID in Settings, and that you've messaged your bot at least once.",
          "কোড পাঠানো যায়নি — সেটিংসে Bot Token / Chat ID ঠিক আছে কিনা দেখুন, এবং বটকে অন্তত একবার মেসেজ দিয়েছেন কিনা নিশ্চিত করুন।"
        ));
        setForgotSending(false);
        return;
      }

      // Persist the OTP to Firebase (keyed by role) so it survives a refresh
      // and can be verified even if the send + verify happen on the same or
      // different tabs.
      await cloudSet('madina_v7_reset_otp', JSON.stringify({ code, expiresAt, role: loginRole }));
      setForgotOtpCode(code);
      setForgotOtpExpiresAt(expiresAt);
      setForgotStep("verify");
    } catch {
      setForgotError(t(
        "Network error while sending the code. Check your internet connection and try again.",
        "কোড পাঠানোর সময় নেটওয়ার্ক সমস্যা হয়েছে। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।"
      ));
    }
    setForgotSending(false);
  };

  const handleVerifyResetCode = async () => {
    setForgotError("");
    if (!forgotCodeInput.trim()) {
      setForgotError(t("Please enter the code from Telegram.", "টেলিগ্রামে পাওয়া কোডটি লিখুন।"));
      return;
    }
    if (secureRef.current) { if (await codeStep('checkCode', { code: forgotCodeInput.trim() })) setForgotStep("newpass"); return; }
    // Re-fetch from Firebase rather than trusting only local state, so this
    // also works if the code was requested from a different device/tab.
    const raw = await getSetting('madina_v7_reset_otp');
    let stored: { code: string; expiresAt: number; role: string } | null = null;
    try { stored = raw ? JSON.parse(raw) : null; } catch { stored = null; }

    if (!stored) {
      setForgotError(t("No active code found. Please send a new one.", "কোনো সক্রিয় কোড পাওয়া যায়নি। নতুন কোড পাঠান।"));
      return;
    }
    if (Date.now() > stored.expiresAt) {
      setForgotError(t("This code has expired. Please send a new one.", "এই কোডের মেয়াদ শেষ। নতুন কোড পাঠান।"));
      return;
    }
    if (stored.role !== loginRole) {
      setForgotError(t("This code was issued for a different role. Please send a new one.", "এই কোডটি ভিন্ন রোলের জন্য পাঠানো হয়েছিল। নতুন কোড পাঠান।"));
      return;
    }
    if (forgotCodeInput.trim() !== stored.code) {
      setForgotError(t("Wrong code!", "ভুল কোড!"));
      return;
    }
    setForgotNewUsername(loginRole === "admin" ? adminUsername : staffUsername);
    setForgotStep("newpass");
  };

  const handleResetCredentials = async () => {
    setForgotError("");
    if (!forgotNewUsername.trim() || !forgotNewPass.trim()) {
      setForgotError(t("Please enter both a new username and password!", "নতুন ইউজারনেম ও পাসওয়ার্ড দুটোই দিন!"));
      return;
    }
    if (secureRef.current) {
      if (!await codeStep('reset', { code: forgotCodeInput.trim(), username: forgotNewUsername.trim(), newPassword: forgotNewPass })) return;
    } else if (loginRole === "admin") {
      setAdminUsername(forgotNewUsername.trim());
      setAdminPassword(forgotNewPass);
      cloudSet('madina_v7_admin_user', forgotNewUsername.trim());
      cloudSet('madina_v7_admin_pass', forgotNewPass);
      setNewUsernameInput(forgotNewUsername.trim());
      setNewPasswordInput(forgotNewPass);
    } else {
      setStaffUsername(forgotNewUsername.trim());
      setStaffPassword(forgotNewPass);
      cloudSet('madina_v7_staff_user', forgotNewUsername.trim());
      cloudSet('madina_v7_staff_pass', forgotNewPass);
      setNewStaffUsernameInput(forgotNewUsername.trim());
      setNewStaffPasswordInput(forgotNewPass);
    }
    // Invalidate the OTP so it can't be reused.
    if (!secureRef.current) cloudSet('madina_v7_reset_otp', "");
    alert(t("Username & password reset successfully!", "ইউজারনেম ও পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!"));
    setShowForgotPass(false);
    setForgotStep("send");
    setForgotCodeInput("");
    setForgotNewUsername("");
    setForgotNewPass("");
    setForgotOtpCode("");
    setForgotOtpExpiresAt(0);
  };

  // ============================================================
  // PERMISSIONS
  // ============================================================
  const toggleStaffPermissionField = (moduleKey: string) => {
    const updatedPerms = { ...staffVisibleModules, [moduleKey]: !staffVisibleModules[moduleKey] };
    setStaffVisibleModules(updatedPerms);
    cloudSet('madina_v7_staff_perms', JSON.stringify(updatedPerms));
  };

  const toggleSystemLock = async () => {
    const next = !systemLocked;
    setSystemLocked(next);
    const ok = await cloudSet('madina_v7_system_locked', next ? "1" : "0");
    if (!ok) {
      // Roll back the optimistic UI change — without this, the Creator could
      // believe the app is locked for Admin/Staff when the cloud write never
      // actually went through (e.g. internet dropped at the wrong moment).
      setSystemLocked(!next);
      alert(t("Could not save — check your internet connection and try again.", "সংরক্ষণ করা যায়নি — ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।"));
    }
  };

  const saveCreatorNotice = async () => {
    setCreatorNotice(creatorNoticeInput);
    const ok = await cloudSet('madina_v7_creator_notice', creatorNoticeInput);
    if (ok) {
      alert(t("Notice saved! Admin & Staff will see it.", "নোটিশ সংরক্ষিত হয়েছে! অ্যাডমিন ও স্টাফ এটি দেখতে পাবে।"));
    } else {
      alert(t("Could not save — check your internet connection and try again.", "সংরক্ষণ করা যায়নি — ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।"));
    }
  };

  const checkShouldRenderTabOption = (tabKey: string): boolean => {
    // The Day closing page opens for the report, for the cash box, or for both.
    if (tabKey === "closing_page") return checkShouldRenderTabOption("closing_report") || checkShouldRenderTabOption("cash_box");
    if (currentUserRole === "ADMIN") return !!adminVisibleModules[tabKey];
    return !!staffVisibleModules[tabKey];
  };

  // ============================================================
  // PURCHASE QUANTITY/PRICE HANDLERS
  // ============================================================
  const handleQuantityInputChange = (val: string) => {
    setPQuantity(val);
    const qty = parseInt(val) || 0;
    const unitRate = parseFloat(pUnitPriceBox) || 0;
    if (qty > 0 && unitRate > 0) setPTotalCost((qty * unitRate).toString());
  };

  const handleUnitPriceInputChange = (val: string) => {
    setPUnitPriceBox(val);
    const unitRate = parseFloat(val) || 0;
    const qty = parseInt(pQuantity) || 0;
    if (qty > 0 && unitRate > 0) setPTotalCost((qty * unitRate).toString());
  };

  const handleTotalCostInputChange = (val: string) => {
    setPTotalCost(val);
    const totalCost = parseFloat(val) || 0;
    const qty = parseInt(pQuantity) || 0;
    if (qty > 0 && totalCost > 0) setPUnitPriceBox((totalCost / qty).toFixed(2));
  };

  // ============================================================
  // COMPANY SUGGESTION
  // ============================================================
  const handleCompanyInputChange = (value: string) => {
    setPCompanyName(value);
    if (value.trim().length >= 1) {
      const filtered = bdMedicineCompanies.filter(c => c.toLowerCase().includes(value.toLowerCase()));
      setCompanySuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setCompanySuggestions([]);
      setShowSuggestions(false);
    }
  };

  const deleteCompanySuggestion = (name: string) => {
    const updated = bdMedicineCompanies.filter(c => c !== name);
    dispatch(makeOp('forgetCompany', { name }));
    const newFiltered = updated.filter(c => c.toLowerCase().includes(pCompanyName.toLowerCase()));
    setCompanySuggestions(newFiltered);
  };

  const handleMedicineNameInputChange = (value: string) => {
    setPMedicineName(value);
    if (value.trim().length >= 1) {
      // First search in metadata (has price/company/category info)
      const metaMatches = bdMedNameMetadata.filter(m => m.name.toLowerCase().includes(value.toLowerCase()));
      // Then add any names from plain list not already in metadata
      const metaNames = new Set(metaMatches.map(m => m.name.toLowerCase()));
      const plainMatches = bdMedicineNamesList
        .filter(n => n.toLowerCase().includes(value.toLowerCase()) && !metaNames.has(n.toLowerCase()))
        .map(n => ({ name: n, buyPrice: 0, sellPrice: 0, company: "", category: undefined as string | undefined }));
      setPMedicineSuggestions([...metaMatches, ...plainMatches]);
      setShowMedicineSuggestions(true);
    } else {
      setPMedicineSuggestions([]);
      setShowMedicineSuggestions(false);
    }
  };

  const deleteMedicineNameSuggestion = (name: string) => {
    const updated = bdMedicineNamesList.filter(m => m !== name);
    dispatch(makeOp('forgetMedName', { name }));
    const updatedMeta = bdMedNameMetadata.filter(m => m.name !== name);

    // Rebuild suggestions
    const metaMatches = updatedMeta.filter(m => m.name.toLowerCase().includes(pMedicineName.toLowerCase()));
    const metaNames = new Set(metaMatches.map(m => m.name.toLowerCase()));
    const plainMatches = updated
      .filter(n => n.toLowerCase().includes(pMedicineName.toLowerCase()) && !metaNames.has(n.toLowerCase()))
      .map(n => ({ name: n, buyPrice: 0, sellPrice: 0, company: "", category: undefined as string | undefined }));
    setPMedicineSuggestions([...metaMatches, ...plainMatches]);
  };

  // ============================================================
  // ADD TO PURCHASE CART
  // ============================================================
  const addItemToPurchaseCart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pMedicineName || !pQuantity || !pTotalCost) return alert(t("Please fill Medicine Name, Quantity, and Total Cost!", "ওষুধের নাম, পরিমাণ এবং মোট খরচ পূরণ করুন!"));

    const qty = parseInt(pQuantity);
    const totalCost = parseFloat(pTotalCost);
    const unitBuyPrice = qty > 0 ? parseFloat((totalCost / qty).toFixed(2)) : 0;
    const retailPrice = pRetailPrice ? parseFloat(pRetailPrice) : parseFloat((unitBuyPrice * 1.25).toFixed(2));

    const newItem = {
      id: genId(),
      medicineName: pMedicineName.trim(),
      genericName: pGenericName || "N/A",
      category: pCategory,
      batchNo: pBatchNo || "B-" + Date.now().toString().slice(-4),
      quantity: qty,
      expireDate: pExpireDate || "2027-12-01",
      totalCost,
      unitPrice: unitBuyPrice,
      retailPrice,
      rackLocation: pRackLocation || "N/A",
      lowStockAlert: parseInt(pLowStockAlert) || parseInt(lowStockThreshold) || 10
    };

    setPurchaseCart([...purchaseCart, newItem]);
    setPMedicineName(""); setPGenericName(""); setPCategory("Tablet"); setPBatchNo("");
    setPQuantity(""); setPExpireDate(""); setPUnitPriceBox(""); setPTotalCost(""); setPRetailPrice(""); setPRackLocation(""); setPLowStockAlert("");
  };

  const removeItemFromPurchaseCart = (itemId: number) => {
    setPurchaseCart(purchaseCart.filter(item => item.id !== itemId));
  };

  // ============================================================
  // SUBMIT BULK PURCHASE
  // ============================================================
  const handleBulkPurchaseMasterSubmit = () => {
    if (!pCompanyName.trim()) return alert(t("Please enter Company name!", "কোম্পানির নাম লিখুন!"));
    if (purchaseCart.length === 0) return alert(t("Purchase list is empty!", "ক্রয় তালিকা খালি!"));
    const count = purchaseCart.length;
    dispatch(makeOp('purchase', {
      company: pCompanyName, items: purchaseCart, paid: pAmountPaid.trim() ? (parseFloat(pAmountPaid) || 0) : null,
      lowStockDefault: parseInt(lowStockThreshold) || 10, transactionId: txId('PUR-'), fromCash: paidFromDrawer, billNo: pBillNo.trim() || undefined,
    }));
    setPurchaseCart([]); setPCompanyName(""); setPAmountPaid(""); setPBillNo("");
    playSound('save');
    addToast(t(`Purchase saved! ${count} medicines added.`, `ক্রয় সংরক্ষিত! ${count} টি ওষুধ যোগ হয়েছে।`), 'success');
  };

  // ============================================================
  // NEW PRODUCT FORM HANDLERS
  // ============================================================
  const handleNpCompanyChange = (value: string) => {
    setNpCompanyName(value);
    if (value.trim().length >= 1) {
      const filtered = bdMedicineCompanies.filter(c => c.toLowerCase().includes(value.toLowerCase()));
      setNpCompanySuggestions(filtered);
      setShowNpCompanySuggestions(true);
    } else {
      setNpCompanySuggestions([]);
      setShowNpCompanySuggestions(false);
    }
  };

  const handleNpMedNameChange = (value: string) => {
    setNpMedicineName(value);
    if (value.trim().length >= 1) {
      const metaMatches = bdMedNameMetadata.filter(m => m.name.toLowerCase().includes(value.toLowerCase()));
      const metaNames = new Set(metaMatches.map(m => m.name.toLowerCase()));
      const plainMatches = bdMedicineNamesList
        .filter(n => n.toLowerCase().includes(value.toLowerCase()) && !metaNames.has(n.toLowerCase()))
        .map(n => ({ name: n, buyPrice: 0, sellPrice: 0, company: "", category: undefined as string | undefined }));
      setNpMedSuggestions([...metaMatches, ...plainMatches]);
      setShowNpMedSuggestions(true);
    } else {
      setNpMedSuggestions([]);
      setShowNpMedSuggestions(false);
    }
  };

  const handleNpMedSelect = (item: { name: string; buyPrice: number; sellPrice: number; company: string; category?: string }) => {
    setNpMedicineName(item.name);
    if (item.buyPrice > 0) setNpBuyPrice(item.buyPrice.toString());
    if (item.sellPrice > 0) setNpSalePrice(item.sellPrice.toString());
    if (item.company) setNpCompanyName(item.company);
    if (item.category) setNpCategory(item.category);
    setShowNpMedSuggestions(false);
  };

  // Saves to medicine database (metadata + name list) but NOT to inventory/medicines state
  // The product will only appear in Sell AFTER being added via Stock In
  const handleSaveNewProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!npMedicineName.trim()) return alert(t("Please enter medicine name!", "ওষুধের নাম লিখুন!"));
    if (!npBuyPrice || !npSalePrice) return alert(t("Please enter buy price and sale price!", "ক্রয় মূল্য এবং বিক্রয় মূল্য লিখুন!"));
    const trimmedMed = npMedicineName.trim();
    dispatch(makeOp('newProduct', { name: trimmedMed, company: npCompanyName.trim(), buyPrice: parseFloat(npBuyPrice) || 0, sellPrice: parseFloat(npSalePrice) || 0, category: npCategory }));

    // Reset form
    setNpMedicineName(""); setNpCompanyName(""); setNpGenericName("");
    setNpBuyPrice(""); setNpSalePrice(""); setNpCategory("Tablet");

    playSound('save');
    addToast(t(`"${trimmedMed}" added! Go to Stock In to add quantity.`, `"${trimmedMed}" যোগ হয়েছে! স্টক ইন থেকে পরিমাণ যোগ করুন।`), 'success');
  };

  // ============================================================
  // INVENTORY FUNCTIONS
  // ============================================================
  const editStockRef = useRef<number | null>(null);
  const startEditing = (med: any) => {
    setEditingId(med.id);
    setEditFormData({ ...med });
    editStockRef.current = med.stock;
    openEdit(() => setEditingId(null));
  };

  const handleEditFormChange = (field: string, value: any) => {
    setEditFormData({ ...editFormData, [field]: value });
  };

  const saveEditedMedicine = (id: number) => {
    const updatedStock = parseInt(editFormData.stock);
    if (isNaN(updatedStock) || updatedStock < 0) { alert(t("Please enter valid stock!", "সঠিক স্টক সংখ্যা দিন!")); return; }
    const before = medicinesRef.current.find(m => m.id === id);
    if (!before) return;
    const next: any = {
      ...editFormData, buyPrice: parseFloat(editFormData.buyPrice) || 0, price: parseFloat(editFormData.price) || 0,
      lowStockAlert: parseInt(editFormData.lowStockAlert) || 10,
    };
    // Send only what was changed, and stock as a difference from the number the
    // form was opened with, so a sale made meanwhile is not undone.
    const fields = Object.fromEntries(Object.entries(next).filter(([k, v]) => k !== 'stock' && k !== 'id' && v !== before[k]));
    dispatch(makeOp('editMedicines', { edits: [{ id, fields, stockDelta: updatedStock - (editStockRef.current ?? before.stock) }] }));
    closeEdit();
    setEditingId(null);
    playSound('save');
    addToast(t("Medicine updated!", "ওষুধ আপডেট হয়েছে!"), 'success');
  };

  const deleteMedicine = (id: number) => {
    if (!confirm(t("Are you sure you want to delete this medicine?", "এই ওষুধটি মুছে ফেলবেন?"))) return;
    dispatch(makeOp('deleteMedicine', { id }));
  };

  // ============================================================
  // PHASE 6: RECONCILIATION ENGINE
  // ─────────────────────────────────────────────────────────────
  // All functions here are READ-ONLY. They NEVER modify Firebase.
  // They return a structured report of issues found.
  // ============================================================

  // ── Audit log helper ────────────────────────────────────────
  const auditEntry = (entry: { action: string; affectedRecord?: string; previousValue?: any; newValue?: any; note?: string }) =>
    ({ ...entry, userRole: currentUserRole, deviceHint: window.location.hostname });

  // ── Main Reconciliation Runner ───────────────────────────────
  const runReconciliation = async () => {
    try {
      const b = getBooks();
      const invoicesList: any[] = b.invoices, purchasesList: any[] = b.purchases, dueListArr: any[] = b.dueList, dueCLog: any[] = b.dueLog;
      const paymentLedgerArr: any[] = b.payments, cashLedgerArr: any[] = b.cash.filter(c => !isBoxOnly(c)), stockMovArr: any[] = b.movements, expenseArr: any[] = b.expenses, medsArr: any[] = b.meds;
      const repeated = (ids: any[]) => { const seen = new Set(); return ids.filter(id => seen.has(id) || !seen.add(id)); };

      const issues: any[] = [];
      const addIssue = (severity: 'ERROR' | 'WARNING' | 'INFO', category: string, description: string, detail?: any) => {
        issues.push({ severity, category, description, detail, ts: new Date().toISOString() });
      };

      // ── 1. DUPLICATE DETECTION ──────────────────────────────
      const invoiceIds = invoicesList.map((i: any) => i.invoiceId).filter(Boolean);
      const dupInvoiceIds = repeated(invoiceIds);
      if (dupInvoiceIds.length > 0)
        addIssue('ERROR', 'Sales', `Duplicate invoiceId(s) detected: ${[...new Set(dupInvoiceIds)].join(', ')}`, { ids: dupInvoiceIds });

      const txnIds = invoicesList.map((i: any) => i.transactionId).filter(Boolean);
      const dupTxnIds = repeated(txnIds);
      if (dupTxnIds.length > 0)
        addIssue('ERROR', 'Sales', `Duplicate transactionId(s) in invoices: ${[...new Set(dupTxnIds)].join(', ')}`, { ids: dupTxnIds });

      const payIds = paymentLedgerArr.map((p: any) => p.paymentId).filter(Boolean);
      const dupPayIds = repeated(payIds);
      if (dupPayIds.length > 0)
        addIssue('ERROR', 'Cash', `Duplicate paymentId(s) in payment ledger: ${[...new Set(dupPayIds)].join(', ')}`, { ids: dupPayIds });

      const movIds = stockMovArr.map((m: any) => m.movementId).filter(Boolean);
      const dupMovIds = repeated(movIds);
      if (dupMovIds.length > 0)
        addIssue('ERROR', 'Stock', `Duplicate movementId(s) in stock movements: ${[...new Set(dupMovIds)].join(', ')}`, { ids: dupMovIds });

      const expIds = expenseArr.map((e: any) => e.id);
      const dupExpIds = repeated(expIds);
      if (dupExpIds.length > 0)
        addIssue('ERROR', 'Expense', `Duplicate expense id(s): ${[...new Set(dupExpIds)].join(', ')}`, { ids: dupExpIds });

      // ── 2. SALES RECONCILIATION ─────────────────────────────
      const completedInvoices = invoicesList.filter((i: any) => !i.status || i.status === 'completed');
      const salesRevenue = completedInvoices.reduce((s: number, i: any) => s + (i.finalBill || 0), 0);
      const salesProfit = completedInvoices.reduce((s: number, i: any) => s + (i.profit || 0), 0);

      // Check invoices with no transactionId
      const invNoTxn = invoicesList.filter((i: any) => !i.transactionId);
      if (invNoTxn.length > 0)
        addIssue('WARNING', 'Sales', `${invNoTxn.length} invoice(s) missing transactionId (pre-Phase 3 records)`, { invoiceIds: invNoTxn.map((i: any) => i.invoiceId) });

      // Check invoices with no invoiceId
      const invNoId = invoicesList.filter((i: any) => !i.invoiceId);
      if (invNoId.length > 0)
        addIssue('ERROR', 'Sales', `${invNoId.length} invoice(s) missing invoiceId`, { count: invNoId.length });

      // Check for negative finalBill (impossible)
      const negBill = invoicesList.filter((i: any) => (i.finalBill || 0) < 0);
      if (negBill.length > 0)
        addIssue('ERROR', 'Sales', `${negBill.length} invoice(s) have negative finalBill`, { invoiceIds: negBill.map((i: any) => i.invoiceId) });

      // Returned invoices that still show positive finalBill (possible edge-case warning)
      const returnedPositive = invoicesList.filter((i: any) => i.isReturned && (i.finalBill || 0) > 0 && !(i.returnDetails));
      if (returnedPositive.length > 0)
        addIssue('WARNING', 'Return', `${returnedPositive.length} invoice(s) marked returned but still have positive finalBill without returnDetails`, { invoiceIds: returnedPositive.map((i: any) => i.invoiceId) });

      // ── 3. PAYMENT LEDGER RECONCILIATION ───────────────────
      // Every completed invoice should have a SALE_PAYMENT entry
      const payTxnSet = new Set(paymentLedgerArr.filter((p: any) => p.paymentType === 'SALE_PAYMENT').map((p: any) => p.transactionId));
      const invNoPayment = completedInvoices.filter((i: any) => i.transactionId && !payTxnSet.has(i.transactionId));
      if (invNoPayment.length > 0)
        addIssue('WARNING', 'Sales', `${invNoPayment.length} completed invoice(s) have no matching SALE_PAYMENT entry in payment ledger`, { invoiceIds: invNoPayment.map((i: any) => i.invoiceId) });

      // Payment entries with no matching invoice
      const invoiceTxnSet = new Set(invoicesList.map((i: any) => i.transactionId).filter(Boolean));
      const payNoInvoice = paymentLedgerArr.filter((p: any) => p.paymentType === 'SALE_PAYMENT' && p.transactionId && !invoiceTxnSet.has(p.transactionId));
      if (payNoInvoice.length > 0)
        addIssue('ERROR', 'Cash', `${payNoInvoice.length} SALE_PAYMENT entry(ies) have no matching invoice (orphan payments)`, { paymentIds: payNoInvoice.map((p: any) => p.paymentId) });

      // ── 4. CASH LEDGER RECONCILIATION ──────────────────────
      const cashIn = cashLedgerArr.filter((c: any) => c.direction === 'IN').reduce((s: number, c: any) => s + (c.amount || 0), 0);
      const cashOut = cashLedgerArr.filter((c: any) => c.direction === 'OUT').reduce((s: number, c: any) => s + (c.amount || 0), 0);
      // Net cash from ledger: IN - OUT
      const ledgerNetCash = cashIn - cashOut;

      // Expected cash = cash from sales (cashReceived at sale) + due collections - refunds - expenses
      const saleTimeCash = completedInvoices.reduce((s: number, i: any) => s + cashAtSale(i), 0);
      const dueCollected = dueCLog.reduce((s: number, d: any) => s + (d.amount || 0), 0);
      const refunds = invoicesList.reduce((s: number, i: any) => s + cashRefundOf(i), 0);
      const expenseCash = expenseArr.reduce((s: number, e: any) => s + (e.amount || 0), 0);
      const purchaseCash = purchasesList.reduce((s: number, p: any) => s + (p.cashPaid || 0), 0);
      const expectedNetCash = saleTimeCash + dueCollected - refunds - expenseCash - purchaseCash;

      // Cash ledger entries without valid transactionId
      const cashNoTxn = cashLedgerArr.filter((c: any) => !c.transactionId);
      if (cashNoTxn.length > 0)
        addIssue('WARNING', 'Cash', `${cashNoTxn.length} cash ledger entry(ies) missing transactionId`, { count: cashNoTxn.length });

      // ── 5. DUE RECONCILIATION ───────────────────────────────
      // Total due created = sum of invoice.due for each invoice
      const totalDueCreated = invoicesList.reduce((s: number, i: any) => s + Math.max(0, i.due || 0), 0);
      const totalDueCollected = dueCLog.reduce((s: number, d: any) => s + (d.amount || 0), 0);
      const dueListTotal = dueListArr.reduce((s: number, d: any) => s + (d.totalDue || 0), 0);
      const dueAdjusted = paymentLedgerArr.reduce((s: number, p: any) => s + (p.paymentType === 'DUE_ADJUSTMENT' ? p.amount || 0 : 0), 0);
      const expectedOutstandingDue = Math.max(0, r2(totalDueCreated - totalDueCollected + dueAdjusted));
      const dueDiff = Math.abs(dueListTotal - expectedOutstandingDue);

      // Due collection entries without matching due list customer
      const dueCustomers = new Set(dueListArr.map((d: any) => d.customerName?.toLowerCase()).filter(Boolean));
      // (we don't error on this because due may have been fully paid off)

      // Customer-level due check: sum of dueListArr should match sum from invoices (approximately)
      if (dueDiff > 0.01)
        addIssue('WARNING', 'Due', `Due balance mismatch: expected outstanding ${expectedOutstandingDue.toFixed(2)}, recorded in due list ${dueListTotal.toFixed(2)}, difference ${dueDiff.toFixed(2)}`, {
          expectedOutstandingDue, dueListTotal, diff: dueDiff, totalDueCreated, totalDueCollected
        });
      else
        addIssue('INFO', 'Due', `Due balance reconciled. Outstanding: ${dueListTotal.toFixed(2)} `, { dueListTotal });

      // Due collection log entries with excessive amounts
      const excessiveDueCollections = dueCLog.filter((d: any) => d.amount < 0);
      if (excessiveDueCollections.length > 0)
        addIssue('ERROR', 'Due', `${excessiveDueCollections.length} due collection entries have negative amount`, { ids: excessiveDueCollections.map((d: any) => d.id) });

      // ── 6. STOCK RECONCILIATION ─────────────────────────────
      const stockIssues: any[] = [];
      const movByMed = new Map<number, any[]>();
      for (const m of stockMovArr) { const l = movByMed.get(m.medicineId); if (l) l.push(m); else movByMed.set(m.medicineId, [m]); }
      for (const med of medsArr) {
        const medMovements = movByMed.get(med.id) ?? [];
        if (medMovements.length === 0) continue; // No movements recorded (pre-Phase 4 or untouched)

        // Sort by timestamp ascending
        const sorted = [...medMovements].sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

        // Use the movement chain to compute expected current stock
        // The last resultingStock should equal current medicine.stock
        const lastMovement = sorted[sorted.length - 1];
        const expectedStock = lastMovement.resultingStock;
        const actualStock = med.stock;
        const stockDiff = Math.abs(expectedStock - actualStock);

        if (actualStock < 0)
          addIssue('ERROR', 'Stock', `IMPOSSIBLE: ${med.name} has negative stock (${actualStock})`, { medicineId: med.id, name: med.name, actualStock });

        if (stockDiff > 0)
          stockIssues.push({ medicineId: med.id, name: med.name, expectedStock, actualStock, diff: stockDiff, lastMovement });
      }
      if (stockIssues.length > 0)
        addIssue('WARNING', 'Stock', `${stockIssues.length} medicine(s) have stock mismatch (movement chain vs current stock)`, { medicines: stockIssues });
      else if (medsArr.length > 0 && stockMovArr.length > 0)
        addIssue('INFO', 'Stock', `Stock reconciled for all medicines with movement records `);

      // Check for stock movements without valid transaction
      const allTxnIds = new Set([
        ...invoicesList.map((i: any) => i.transactionId),
        ...purchasesList.map((p: any) => p.transactionId),
        ...dueCLog.map((d: any) => d.transactionId),
      ].filter(Boolean));
      const deletedRefs = new Set(stockMovArr.filter((m: any) => m.type === 'ADJUSTMENT' && m.note).map((m: any) => m.reference));
      const orphanMovements = stockMovArr.filter((m: any) =>
        m.transactionId && !m.transactionId.startsWith('TXN-DEL-') && !deletedRefs.has(m.reference) && !m.transactionId.startsWith('TXN-ADJ-') && !m.transactionId.startsWith('TXN-REFUND-') && !allTxnIds.has(m.transactionId));
      if (orphanMovements.length > 0)
        addIssue('WARNING', 'Stock', `${orphanMovements.length} stock movement(s) reference unknown transactionId (orphan movements)`, { records: orphanMovements });

      // ── 7. PROFIT RECONCILIATION ────────────────────────────
      const profitFromInvoices = completedInvoices.reduce((s: number, i: any) => s + (i.profit || 0), 0);
      const grossRevenue = completedInvoices.reduce((s: number, i: any) => s + (i.subTotal || i.finalBill || 0), 0);
      const totalDiscount = completedInvoices.reduce((s: number, i: any) => s + (i.discount || 0), 0);
      const totalVat = completedInvoices.reduce((s: number, i: any) => s + (i.vat || 0), 0);

      // Check for invoices where profit > revenue (impossible)
      const profitOverRevenue = completedInvoices.filter((i: any) => (i.profit || 0) > (i.finalBill || 0));
      if (profitOverRevenue.length > 0)
        addIssue('ERROR', 'Profit', `${profitOverRevenue.length} invoice(s) have profit > finalBill (impossible)`, { invoiceIds: profitOverRevenue.map((i: any) => i.invoiceId) });

      // Check for invoices with negative profit
      const negProfit = completedInvoices.filter((i: any) => (i.profit || 0) < 0);
      if (negProfit.length > 0)
        addIssue('WARNING', 'Profit', `${negProfit.length} invoice(s) have negative profit (sold below cost)`, { invoiceIds: negProfit.map((i: any) => i.invoiceId) });

      // ── 8. PURCHASE RECONCILIATION ──────────────────────────
      // Every purchase should have stock movement entries
      const purchaseTxnSet = new Set(stockMovArr.filter((m: any) => m.type === 'PURCHASE').map((m: any) => m.transactionId));
      const purchasesNoMovement = purchasesList.filter((p: any) => p.transactionId && !purchaseTxnSet.has(p.transactionId));
      if (purchasesNoMovement.length > 0)
        addIssue('WARNING', 'Purchase', `${purchasesNoMovement.length} purchase(s) have no matching PURCHASE stock movement`, { count: purchasesNoMovement.length });

      // Purchase records with no transactionId (pre-Phase 4)
      const purchaseNoTxn = purchasesList.filter((p: any) => !p.transactionId);
      if (purchaseNoTxn.length > 0)
        addIssue('INFO', 'Purchase', `${purchaseNoTxn.length} purchase record(s) missing transactionId (pre-Phase 4 records)`, { count: purchaseNoTxn.length });

      // ── 9. RETURN RECONCILIATION ────────────────────────────
      const returnedInvoices = invoicesList.filter((i: any) => i.isReturned);
      // Check returned invoices have returnDetails
      const returnNoDetails = returnedInvoices.filter((i: any) => !i.returnDetails);
      if (returnNoDetails.length > 0)
        addIssue('WARNING', 'Return', `${returnNoDetails.length} returned invoice(s) missing returnDetails`, { invoiceIds: returnNoDetails.map((i: any) => i.invoiceId) });

      // Check cash refunds have matching REFUND payment entry
      const refundPayTxnSet = new Set(paymentLedgerArr.filter((p: any) => p.paymentType === 'REFUND').map((p: any) => p.originalInvoiceId));
      const cashRefundsNoPayment = returnedInvoices.filter((i: any) =>
        cashRefundOf(i) > 0 && !refundPayTxnSet.has(i.invoiceId));
      if (cashRefundsNoPayment.length > 0)
        addIssue('WARNING', 'Return', `${cashRefundsNoPayment.length} cash-refund return(s) have no REFUND payment ledger entry`, { invoiceIds: cashRefundsNoPayment.map((i: any) => i.invoiceId) });

      // ── 10. EXPENSE RECONCILIATION ──────────────────────────
      // Every cash expense should have a cash ledger OUT entry
      const expCashTxnSet = new Set(cashLedgerArr.filter((c: any) => c.type === 'EXPENSE').map((c: any) => c.transactionId));
      const expNoLedger = expenseArr.filter((e: any) => e.transactionId && (e.paymentMethod === 'Cash' || !e.paymentMethod) && !expCashTxnSet.has(e.transactionId));
      if (expNoLedger.length > 0)
        addIssue('WARNING', 'Expense', `${expNoLedger.length} cash expense(s) have no matching cash ledger entry`, { count: expNoLedger.length });

      // Cash ledger EXPENSE entries with no expense record
      const expTxnSet = new Set(expenseArr.map((e: any) => e.transactionId).filter(Boolean));
      const cashExpNoRecord = cashLedgerArr.filter((c: any) => c.type === 'EXPENSE' && c.transactionId && !expTxnSet.has(c.transactionId));
      if (cashExpNoRecord.length > 0)
        addIssue('WARNING', 'Expense', `${cashExpNoRecord.length} EXPENSE cash ledger entry(ies) have no matching expense record (orphan cash expense)`, { count: cashExpNoRecord.length });

      // ── 11. TRANSACTION RELATIONSHIP COMPLETENESS ──────────
      // For each invoice transactionId, verify: Sale + Payment + CashLedger + StockMovement
      const invTxnMap = new Map(invoicesList.filter((i: any) => i.transactionId).map((i: any) => [i.transactionId, i]));
      const payTxnMap = new Map(paymentLedgerArr.filter((p: any) => p.transactionId).map((p: any) => [p.transactionId, p]));
      const cashTxnMap = new Map(cashLedgerArr.filter((c: any) => c.transactionId).map((c: any) => [c.transactionId, c]));
      const stockTxnSet = new Set(stockMovArr.filter((m: any) => m.transactionId).map((m: any) => m.transactionId));

      let incompleteChains = 0;
      const incompleteDetails: any[] = [];
      for (const [txnId, inv] of invTxnMap.entries()) {
        if (txnId.startsWith('TXN-REFUND-')) continue;
        const hasPayment = payTxnMap.has(txnId);
        const hasCash = cashTxnMap.has(txnId) || (inv.due === inv.finalBill); // fully-due sale may have no cash
        const hasStock = stockTxnSet.has(txnId);
        if (!hasPayment || !hasStock) {
          incompleteChains++;
          incompleteDetails.push({ txnId, invoiceId: inv.invoiceId, hasPayment, hasCash, hasStock });
        }
      }
      if (incompleteChains > 0)
        addIssue('WARNING', 'Chain', `${incompleteChains} transaction(s) have incomplete record chain (missing payment or stock movement)`, { transactions: incompleteDetails });

      // ── 12. CASH BALANCE SUMMARY ────────────────────────────
      const cashDiff = Math.abs(ledgerNetCash - expectedNetCash);

      // ── SUMMARY STATS ───────────────────────────────────────
      const report = {
        runAt: new Date().toISOString(),
        // Counts
        totalInvoices: invoicesList.length,
        totalPurchases: purchasesList.length,
        totalDueListEntries: dueListArr.length,
        totalDueCLogEntries: dueCLog.length,
        totalPayments: paymentLedgerArr.length,
        totalCashEntries: cashLedgerArr.length,
        totalStockMovements: stockMovArr.length,
        totalExpenses: expenseArr.length,
        totalMedicines: medsArr.length,
        // Sales
        salesRevenue,
        salesProfit,
        // Cash
        cashIn, cashOut, ledgerNetCash,
        saleTimeCash, dueCollected, refunds, expenseCash, purchaseCash, expectedNetCash,
        cashDiff,
        cashBalanceOk: cashDiff < 0.01,
        // Due
        totalDueCreated, totalDueCollected, dueListTotal,
        expectedOutstandingDue, dueDiff,
        dueBalanceOk: dueDiff < 0.01,
        // Profit
        profitFromInvoices, grossRevenue, totalDiscount, totalVat,
        // Stock
        stockIssues,
        // Issues
        issues,
        issueCount: issues.filter(i => i.severity === 'ERROR').length,
        warningCount: issues.filter(i => i.severity === 'WARNING').length,
        infoCount: issues.filter(i => i.severity === 'INFO').length,
        // Raw data for EOD
        invoicesList, purchasesList, dueCLog, expenseArr, cashLedgerArr,
        dueListArr, medsArr, stockMovArr, paymentLedgerArr,
      };

      reconReportRef.current = report;

      // Log the reconciliation run to audit trail
      dispatch(makeOp('audit', auditEntry({
        action: 'RECONCILIATION_RUN',
        note: `Found ${report.issueCount} errors, ${report.warningCount} warnings`,
      })));

    } catch (err: any) {
      reconReportRef.current = ({ error: String(err), runAt: new Date().toISOString(), issues: [] });
    }
  };

  // ── AUTO FIX: শুধু সেই ভুল ঠিক করে যার সঠিক মান রেকর্ড থেকে নিশ্চিত জানা যায় ──
  const autoBusyRef = useRef(false);

  const autoFixAndCheck = async () => {
    if (autoBusyRef.current) { autoFixReasonRef.current = 'ANOTHER_REPAIR_RUNNING'; return; }
    if (cartRef.current.length > 0) { autoFixReasonRef.current = 'CART_NOT_EMPTY'; return; }
    autoBusyRef.current = true;
    try {
      const done: string[] = [];
      await transact(async b => {
      done.length = 0;
      const inv = b.invoices, pay = b.payments, cash = b.cash, mov = b.movements;

      // ১. হুবহু একই এন্ট্রি দুইবার থাকলে একটি রাখা হয়
      const unique = (list: any[]) => {
        const seen = new Set<string>();
        return list.filter(x => { const k = JSON.stringify(x); if (seen.has(k)) return false; seen.add(k); return true; });
      };
      const newPay = unique(pay), newMov = unique(mov);
      let newCash = unique(cash);
      const dups = pay.length - newPay.length + mov.length - newMov.length + cash.length - newCash.length;
      if (dups) done.push(t(`Removed ${dups} duplicate entries`, `${dups} টি ডুপ্লিকেট এন্ট্রি সরানো হয়েছে`));

      // ২. পুরনো বাকি ক্যাশ খাতায় দুইবার ওঠা (আগের checkout বাগ)
      let doubled = 0;
      const billByTx = new Map(inv.map((i: any) => [i.transactionId, i]));
      const oldDueByTx = new Map<string, number>();
      for (const d of newCash) if (d.type === 'DUE_COLLECTION') oldDueByTx.set(d.transactionId, (oldDueByTx.get(d.transactionId) || 0) + d.amount);
      newCash = newCash.map((c: any) => {
        if (c.type !== 'CASH_SALE') return c;
        const bill = billByTx.get(c.transactionId);
        const due = oldDueByTx.get(c.transactionId);
        if (!bill || !due || Math.abs(c.amount - due - bill.cashReceived) > 0.01) return c;
        doubled++;
        return { ...c, amount: bill.cashReceived };
      });
      if (doubled) done.push(t(`Fixed ${doubled} double-counted cash entries`, `${doubled} টি দুইবার ধরা ক্যাশ ঠিক হয়েছে`));

      // ৩. রশিদ আছে কিন্তু পেমেন্ট রেকর্ড নেই
      const paid = new Set(newPay.map((p: any) => p.transactionId));
      const missing = inv.filter((i: any) => i.transactionId && !i.isReturned && !paid.has(i.transactionId));
      missing.forEach((i: any) => newPay.push({
        paymentId: `PAY-FIX-${i.transactionId}`, transactionId: i.transactionId, invoiceId: i.invoiceId,
        customer: i.customer, phone: i.phone, amount: i.finalBill, cashReceived: i.cashReceived || 0,
        dueCreated: i.due || 0, paymentMethod: i.paymentMethod, paymentType: 'SALE_PAYMENT',
        timestamp: i.timestamp, dateString: String(i.dateString || '').split('|')[0].trim(),
      }));
      if (missing.length) done.push(t(`Rebuilt ${missing.length} payment records`, `${missing.length} টি পেমেন্ট রেকর্ড তৈরি হয়েছে`));

      if (!done.length) return b;
      // আগে ব্যাকআপ; ব্যাকআপ না হলে কিছুই বদলানো হবে না
      const saved = await putBackup(`autofix_${DATA_ROOT}_${Date.now()}`, { pay, cash, mov });
      if (!saved) throw new Error('BACKUP_FAILED');
      return applyAudit({ ...b, payments: newPay, cash: newCash, movements: newMov }, auditEntry({ action: 'AUTO_FIX', note: done.join(', ') }));
      });
      await runReconciliation();
      localStorage.setItem('madina_v7_last_autofix', new Date().toDateString());
      return done;
    } catch (e: any) {
      autoFixReasonRef.current = String(e?.message || 'ERROR');
    } finally {
      autoBusyRef.current = false;
    }
  };

  // Once a day, quietly, on the admin's device
  useEffect(() => {
    if (!historyReady || !isLoggedIn || currentUserRole !== 'ADMIN') return;
    if (localStorage.getItem('madina_v7_last_autofix') !== new Date().toDateString()) {
      void autoFixAndCheck();
    }
  }, [historyReady, isLoggedIn, currentUserRole, activeTab]);

  // ============================================================
  // POS / CART
  // ============================================================
  const addToCart = useCallback((med: any) => {
    // FIX (stale-closure cart bug): read from refs (always the latest
    // committed value) instead of the closed-over `medicines` state, and
    // write via functional setState. Previously, two clicks fired in quick
    // succession (e.g. a fast double-tap on mobile) could both read the
    // same stale `cart`/`medicines` snapshot and the second click's update
    // would silently overwrite the first's instead of stacking on top of
    // it — losing a unit of qty/stock.
    const originalMed = medicinesRef.current.find(m => m.id === med.id);
    if (!originalMed || originalMed.stock === 0) { playSound('error'); return alert(t("Out of stock!", "স্টক নেই!")); }
    if (new Date(originalMed.expire) < new Date()) { playSound('error'); return alert(t("This medicine is expired!", "এই ওষুধটির মেয়াদ শেষ!")); }
    playSound('add');

    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === med.id);
      if (existing) {
        return prevCart.map(item => item.id === med.id ? { ...item, qty: (parseInt(item.qty) || 0) + 1 } : item);
      }
      return [...prevCart, { ...med, qty: 1 }];
    });
    setMedicines(prevMeds => prevMeds.map(item => item.id === med.id ? { ...item, stock: item.stock - 1 } : item));
  }, []);

  /** Several medicines at once, never more than what is on the shelf. */
  const addManyToCart = (list: { id: any; qty: number }[]) => {
    const take = new Map<any, number>();
    for (const { id, qty } of list) {
      const med = medicinesRef.current.find(m => m.id === id);
      if (!med || new Date(med.expire) < new Date()) continue;
      const n = Math.min(qty, med.stock - (take.get(id) || 0));
      if (n > 0) take.set(id, (take.get(id) || 0) + n);
    }
    if (!take.size) { playSound('error'); return; }
    const meds = medicinesRef.current;
    setCart(prev => [
      ...prev.map(item => take.has(item.id) ? { ...item, qty: (parseInt(item.qty) || 0) + take.get(item.id)! } : item),
      ...meds.filter(m => take.has(m.id) && !prev.some(item => item.id === m.id)).map(m => ({ ...m, qty: take.get(m.id)! })),
    ]);
    setMedicines(prev => prev.map(m => take.has(m.id) ? { ...m, stock: m.stock - take.get(m.id)! } : m));
    playSound('add');
    addToast(t(` ${take.size} medicines added to the cart`, ` ${take.size} টি ওষুধ কার্টে যোগ হয়েছে`), 'success');
    setTimeout(() => document.getElementById('pos-cart')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100);
  };

  useEffect(() => {
    rxNewRef.current = () => { if (rxHere) playSound('success'); };
    rxPingRef.current = ping => { if (rxHere && isLoggedIn) answerPhone(ping); };
  });
  // Never on top of another window: it waits until that one is closed.
  const rxJob = rxHere && isLoggedIn && !rxPhoto && !showConfirmModal && !showReturnModal && !showReceipt && !duePaymentModal && !dueAdd && !supplierPay && !billPhoto ? rxInbox.find(x => x.lines || checkShouldRenderTabOption("procurement")) ?? null : null;
  /** Checked lines of a supplier's bill go to the Stock In list; saving stays a separate step. */
  const addBillToPurchase = (company: string, billNo: string, items: any[]) => {
    setPurchaseCart(prev => [...prev, ...items.map(x => ({ ...x, id: genId() }))]);
    setPCompanyName(old => purchaseCart.length > 0 && old.trim() ? old : company);
    setPBillNo(billNo); setShowSuggestions(false);
    navigateTab('procurement');
    playSound('add');
    addToast(t(` ${items.length} medicines are in the list. Check and press Save Purchase.`, ` ${items.length} টি ওষুধ তালিকায় এসেছে। দেখে "ক্রয় সংরক্ষণ" চাপুন।`), 'success');
  };

  const removeFromCart = useCallback((itemToRemove: any) => {
    const currentCartQty = parseInt(itemToRemove.qty) || 0;
    setCart(prevCart => prevCart.filter(item => item.id !== itemToRemove.id));
    setMedicines(prevMeds => prevMeds.map(item => item.id === itemToRemove.id ? { ...item, stock: item.stock + currentCartQty } : item));
  }, []);

  const handleQuantityChange = useCallback((itemId: number, newQtyValue: string) => {
    // FIX: read from refs instead of closed-over state, same reasoning as addToCart.
    const existingCartItem = cartRef.current.find(item => item.id === itemId);
    const originalMed = medicinesRef.current.find(m => m.id === itemId);
    if (!existingCartItem || !originalMed) return;

    if (newQtyValue === "") {
      const currentCartQty = parseInt(existingCartItem.qty) || 0;
      setMedicines(prevMeds => prevMeds.map(m => m.id === itemId ? { ...m, stock: m.stock + currentCartQty } : m));
      setCart(prevCart => prevCart.map(item => item.id === itemId ? { ...item, qty: "" } : item));
      return;
    }

    const parsedQty = parseInt(newQtyValue);
    if (isNaN(parsedQty) || parsedQty < 0) return;
    const currentCartQty = parseInt(existingCartItem.qty) || 0;
    const currentTotalAvailable = originalMed.stock + currentCartQty;

    if (parsedQty > currentTotalAvailable) { alert(t(`Max available: ${currentTotalAvailable} pcs`, `সর্বোচ্চ ${currentTotalAvailable} টি পাওয়া যাবে`)); return; }

    const stockDifference = parsedQty - currentCartQty;
    setMedicines(prevMeds => prevMeds.map(m => m.id === itemId ? { ...m, stock: m.stock - stockDifference } : m));
    setCart(prevCart => prevCart.map(item => item.id === itemId ? { ...item, qty: parsedQty } : item));
  }, []);


  const handleCheckoutIntent = () => {
    if (cart.length === 0) return alert(t("Cart is empty!", "কার্ট খালি!"));
    const hasEmptyQty = cart.some(item => item.qty === "" || item.qty === 0);
    if (hasEmptyQty) return alert(t("Please enter valid quantities!", "সঠিক পরিমাণ দিন!"));
    // FIX: reset Cash Given AND Due together when the checkout modal opens,
    // so an untouched (empty) Cash Given field always means "customer paid
    // nothing" and the Due field correctly shows the full grand total as
    // due right away — instead of silently keeping a stale value from a
    // previous checkout, or showing "0" until the cashier types something.
    setCalculatorInput("");
    setCashReceived("");
    const prevDue = selectedExistingDue ? selectedExistingDue.totalDue : 0;
    const grandTotalNow = currentPayable + prevDue;
    setInvoiceDue(grandTotalNow > 0 ? grandTotalNow.toFixed(1) : "0");
    setShowConfirmModal(true);
    openEdit(() => setShowConfirmModal(false));
  };

  const currentSubTotal = useMemo(() => cart.reduce((sum, item) => sum + (item.price * (parseInt(item.qty) || 0)), 0), [cart]);
  const calculatedVatAmount = (currentSubTotal * (parseFloat(vatPercentage) || 0)) / 100;
  const activeDiscountAmount = discountType === "PERCENT"
    ? (currentSubTotal * (parseFloat(discountValue) || 0)) / 100
    : (parseFloat(discountValue) || 0);
  const currentFinalBill = Math.max(0, currentSubTotal + calculatedVatAmount - activeDiscountAmount);
  // Store credit from an earlier return pays part of the bill. It is not a discount: the sale itself keeps its full price.
  const creditUsed = storeCredit && storeCredit.customer === customerName ? Math.min(storeCredit.amount, currentFinalBill) : 0;
  const currentPayable = r2(currentFinalBill - creditUsed);

  const executeFinalCheckout = () => {
    if (cartRef.current.length === 0) return; // second tap: the sale is already done
    const discountPercent = currentSubTotal > 0 ? (activeDiscountAmount / currentSubTotal) * 100 : 0;
    if (discountPercent > 10) {
      alert(t(
        "Discount cannot exceed 10%! Please reduce the discount to proceed.",
        "ছাড় সর্বোচ্চ ১০% এর বেশি দেওয়া যাবে না! বিক্রয় করতে ছাড় কমান।"
      ));
      return;
    }
    const books = getBooks();
    const short = cart.filter(item => (parseInt(item.qty) || 0) > (books.meds.find(m => m.id === item.id)?.stock ?? 0));
    if (short.length) {
      playSound('error');
      alert(t(`Not enough stock left:\n\n${short.map(i => i.name).join('\n')}`, `পর্যাপ্ত স্টক নেই:\n\n${short.map(i => i.name).join('\n')}`));
      return;
    }
    const cash = parseFloat(cashReceived) || 0;
    const sale = buildSale({
      cart: cart.map(({ stock: _stock, ...item }) => item),
      customer: customerName.trim() || t("Regular Customer", "সাধারণ গ্রাহক"), phone: customerPhone.trim(),
      discount: activeDiscountAmount, vat: calculatedVatAmount, paymentMethod, cashGiven: cash, storeCredit: creditUsed,
      previousDue: selectedExistingDue ? books.dueList.find(d => d.id === selectedExistingDue.id) : null,
      footerMsg: receiptFooterMsg, transactionId: txId(), invoiceId: `M-${genId()}`,
    });
    if (sale.invoice.items.length === 0) return;
    cartRef.current = []; // the store now takes these items from the stock
    dispatch(makeOp('sale', sale, sale.id));

    setLastInvoice(sale.invoice);
    setCart([]); setCustomerName(""); setCustomerPhone("");
    setDiscountValue("0"); setCashReceived(""); setInvoiceDue("0");
    setSelectedExistingDue(null); setStoreCredit(null);
    setShowCustomerPanel(true);
    setShowConfirmModal(false);
    setShowSuccessAlert(true);
    playSound('checkout');
  };

  // ============================================================
  // RETURN SYSTEM
  // ============================================================
  const openReturnInterface = (invoice: any) => {
    setSelectedInvoiceForReturn(invoice);
    const initialQtyState: { [key: number]: number } = {};
    invoice.items.forEach((item: any) => { initialQtyState[item.id] = 0; });
    setReturnItemsQuantities(initialQtyState);
    setReturnReason("");
    setReturnActionType("CASH_REFUND");
    setShowReturnModal(true);
    openEdit(() => {
      setShowReturnModal(false);
    });
  };

  const handleReturnItemQtyChange = (itemId: number, maxQty: number, value: string) => {
    const parsed = parseInt(value) || 0;
    if (parsed < 0) return;
    if (parsed > maxQty) { alert(t(`Cannot return more than ${maxQty} pcs!`, `সর্বোচ্চ ${maxQty} টি ফেরত দেওয়া যাবে!`)); return; }
    setReturnItemsQuantities({ ...returnItemsQuantities, [itemId]: parsed });
  };

  const processInvoiceMedicineReturn = () => {
    const inv = selectedInvoiceForReturn;
    if (!inv) return;
    if (!Object.values(returnItemsQuantities).some((q: any) => q > 0)) {
      alert(t("Please select at least 1 quantity to return!", "কমপক্ষে ১টি পরিমাণ নির্বাচন করুন!"));
      return;
    }
    try {
      const { fromDue, toCustomer } = quoteReturn(getBooks(), getBooks().invoices.find(i => i.invoiceId === inv.invoiceId) || inv, returnItemsQuantities);
      dispatch(makeOp('return', {
        invoiceId: inv.invoiceId, qty: returnItemsQuantities, action: returnActionType,
        reason: returnReason || t("General Exchange Request", "সাধারণ ফেরত"), transactionId: txId('REFUND-'),
      }));
      const dueText = fromDue > 0 ? t(` Due reduced by ${fromDue.toFixed(2)} ${currencySymbol}.`, ` বাকি থেকে ${fromDue.toFixed(2)} ${currencySymbol} কমেছে।`) : '';
      if (returnActionType !== "CASH_REFUND" && toCustomer > 0) {
        setStoreCredit({ customer: inv.customer, amount: toCustomer });
        setCustomerName(inv.customer);
        setCustomerPhone(inv.phone === "N/A" ? "" : inv.phone);
        addToast(t(`Store credit of ${toCustomer.toFixed(2)} ${currencySymbol} is ready for this customer's next bill.`, ` ${toCustomer.toFixed(2)} ${currencySymbol} স্টোর ক্রেডিট এই গ্রাহকের পরের বিলে কাটা যাবে।`) + dueText, 'success');
        navigateTab("pos");
      } else {
        addToast(t(`Returned. Give back ${toCustomer.toFixed(2)} ${currencySymbol} cash.`, `ফেরত হয়েছে। গ্রাহককে নগদ দিন ${toCustomer.toFixed(2)} ${currencySymbol}।`) + dueText, 'success');
      }
      playSound('success');
    } catch {
      alert(t("This invoice has already been marked as returned. No changes were made.", "এই ইনভয়েসটি ইতিমধ্যে ফেরত হিসেবে চিহ্নিত করা হয়েছে। কোনো পরিবর্তন হয়নি।"));
    }
    setShowReturnModal(false);
    setSelectedInvoiceForReturn(null);
  };

  // ============================================================
  // DUE PAYMENT
  // ============================================================
  const handleDuePayment = () => {
    if (!duePaymentModal) return;
    const amount = r2(duePayAmount);
    if (amount <= 0) { alert(t("Please enter a valid amount!", "সঠিক পরিমাণ দিন!")); return; }
    const total = getBooks().dueList.find(d => d.id === duePaymentModal.id)?.totalDue ?? 0;
    if (total <= 0) {
      alert(t("This due has already been fully paid (possibly on another device). No changes were made.", "এই বাকি ইতিমধ্যে সম্পূর্ণ পরিশোধ করা হয়েছে (সম্ভবত অন্য ডিভাইসে)। কোনো পরিবর্তন হয়নি।"));
      setDuePaymentModal(null); setDuePayAmount("");
      return;
    }
    if (amount > r2(total)) { alert(t(`Maximum payable is ${total.toFixed(2)} ${currencySymbol}`, `সর্বোচ্চ পরিশোধ ${total.toFixed(2)} ${currencySymbol}`)); return; }
    dispatch(makeOp('duePayment', { dueId: duePaymentModal.id, amount, transactionId: txId('DUE-') }));
    setDuePaymentModal(null); setDuePayAmount("");
    playSound('success');
    addToast(t(`Payment of ${amount.toFixed(2)} ${currencySymbol} recorded!`, ` ${amount.toFixed(2)} ${currencySymbol} পরিশোধ নথিভুক্ত হয়েছে!`), 'success');
  };

  // ============================================================
  // EXPENSE TRACKER — add / edit / delete
  // ============================================================
  /** Someone who is not in the due list yet. */
  const openNewDue = () => {
    setDueAdd({ id: genId(), customerName: "", phone: "", totalDue: 0, isNew: true });
    setDueAddAmount(""); setDueAddNote("");
    openEdit(() => setDueAdd(null));
  };
  const handleAddDue = () => {
    if (!dueAdd) return;
    const amount = r2(dueAddAmount), customer = dueAdd.customerName.trim(), phone = dueAdd.phone.trim() || "N/A";
    if (!customer) { alert(t("Please write the customer's name!", "গ্রাহকের নাম লিখুন!")); return; }
    if (amount <= 0) { alert(t("Please enter a valid amount!", "সঠিক পরিমাণ দিন!")); return; }
    dispatch(makeOp('addDue', { dueId: dueAdd.id, customer, phone, amount, note: dueAddNote, transactionId: txId('KHATA-') }));
    playSound('save');
    addToast(t(` ${amount.toFixed(2)} ${currencySymbol} added to ${customer}'s due`, ` ${customer}-এর বাকিতে ${amount.toFixed(2)} ${currencySymbol} যোগ হয়েছে`), 'success');
    setDueAdd(null); setDueAddAmount(""); setDueAddNote("");
  };

  const handleSupplierPayment = () => {
    if (!supplierPay) return;
    const amount = parseFloat(supplierPayAmount) || 0, due = supplierDue(getBooks(), supplierPay.company);
    if (amount <= 0) return alert(t("Please enter a valid amount!", "সঠিক পরিমাণ লিখুন!"));
    if (amount > due) return alert(t(`Only ${due.toFixed(2)} is owed to this company.`, `এই কোম্পানির দেনা ${due.toFixed(2)} টাকা।`));
    dispatch(makeOp('supplierPayment', { company: supplierPay.company, amount, fromCash: paidFromDrawer, transactionId: txId('SUP-') }));
    playSound('save');
    addToast(t(`Paid ${amount.toFixed(1)} to ${supplierPay.company}`, ` ${supplierPay.company}-কে ${amount.toFixed(1)} টাকা পরিশোধ`), 'success');
    setSupplierPay(null); setSupplierPayAmount("");
  };

  // ── Cash box: counting, and money the owner takes out or puts in ──
  const boxCount = (text: string): boolean => {
    const counted = parseFloat(text);
    if (!(counted >= 0)) return false;
    dispatch(makeOp('cashCount', { counted, by: currentUserRole }));
    playSound('save'); addToast(t('Count saved', 'গোনা টাকা সেভ হয়েছে'), 'success');
    return true;
  };
  const boxMove = (text: string, direction: 'IN' | 'OUT', note: string): boolean => {
    const amount = parseFloat(text);
    if (!(amount > 0)) return false;
    dispatch(makeOp('cashMove', { amount, direction, note, by: currentUserRole }));
    playSound('save'); addToast(t('Saved', 'সেভ হয়েছে'), 'success');
    return true;
  };
  const boxRemove = (ledgerId: string) => {
    if (!confirm(t('Delete this entry of the cash box?', 'ক্যাশ বাক্সের এই এন্ট্রি মুছে ফেলবেন?'))) return;
    dispatch(makeOp('deleteBoxEntry', { ledgerId }));
    playSound('delete');
  };

  const resetExpenseForm = () => {
    setEditingExpenseId(null);
    setExpenseCategory("Rent");
    setExpenseCustomCategory("");
    setExpenseAmount("");
    setExpenseNote("");
    setExpensePaymentMethod("Cash");
  };

  const handleSaveExpense = () => {
    const requiredPerm = editingExpenseId !== null ? "expense_edit" : "expense_add";
    if (currentUserRole === "STAFF" && !staffVisibleModules[requiredPerm]) {
      playSound('error');
      alert(t("You don't have permission to do this.", "এই কাজের অনুমতি আপনার নেই।"));
      return;
    }
    const amt = parseFloat(expenseAmount) || 0;
    if (amt <= 0) { playSound('error'); alert(t("Please enter a valid amount!", "সঠিক পরিমাণ দিন!")); return; }
    const finalCategory = expenseCategory === "Other" && expenseCustomCategory.trim()
      ? expenseCustomCategory.trim()
      : expenseCategory;
    if (!finalCategory) { playSound('error'); alert(t("Please select or enter a category!", "ক্যাটাগরি নির্বাচন করুন!")); return; }

    dispatch(makeOp('expense', { id: editingExpenseId ?? undefined, category: finalCategory, amount: amt, note: expenseNote, paymentMethod: expensePaymentMethod }));
    playSound(editingExpenseId !== null ? 'save' : 'add');
    if (editingExpenseId !== null) addToast(t("Expense updated!", "খরচ আপডেট হয়েছে!"), 'success');
    resetExpenseForm();
  };

  const startEditExpense = (entry: any) => {
    if (currentUserRole === "STAFF" && !staffVisibleModules["expense_edit"]) {
      playSound('error');
      alert(t("You don't have permission to edit expenses.", "খরচ সম্পাদনার অনুমতি আপনার নেই।"));
      return;
    }
    setEditingExpenseId(entry.id);
    const isPreset = EXPENSE_PRESET_CATEGORIES.includes(entry.category);
    setExpenseCategory(isPreset ? entry.category : "Other");
    setExpenseCustomCategory(isPreset ? "" : entry.category);
    setExpenseAmount(String(entry.amount));
    setExpenseNote(entry.note || "");
    setExpensePaymentMethod(entry.paymentMethod || "Cash");
  };

  const deleteExpenseEntry = (expenseId: number) => {
    if (currentUserRole === "STAFF" && !staffVisibleModules["expense_delete"]) {
      playSound('error');
      alert(t("You don't have permission to delete expenses.", "খরচ মোছার অনুমতি আপনার নেই।"));
      return;
    }
    if (!confirm(t("Delete this expense entry?", "এই খরচের এন্ট্রি মুছে ফেলবেন?"))) return;
    dispatch(makeOp('deleteExpense', { id: expenseId }));
    playSound('delete');
    if (editingExpenseId === expenseId) resetExpenseForm();
  };

  // ============================================================
  // SETTINGS
  // ============================================================
  const handleVerifyCurrentPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredentialsUnlockError("");
    if (currentUserRole !== "ADMIN") {
      const msg = t("Only the Admin account can manage Admin & Staff credentials!", "শুধুমাত্র অ্যাডমিন অ্যাকাউন্ট অ্যাডমিন ও স্টাফের লগইন তথ্য পরিবর্তন করতে পারবে!");
      setCredentialsUnlockError(msg);
      alert(msg);
      setCurrentPassCheck("");
      return;
    }
    // Trim to avoid invisible leading/trailing spaces (common with mobile
    // keyboards / autofill) silently causing a mismatch.
    if (currentPassCheck.trim() === "") {
      setCredentialsUnlockError(t("Please type your Admin password first.", "আগে আপনার অ্যাডমিন পাসওয়ার্ড টাইপ করুন।"));
      return;
    }
    if (secureRef.current) {
      const x = await authCall('unlock', { password: currentPassCheck });
      if (x.error) { setCredentialsUnlockError(x.error === 'WRONG' ? t("Wrong current password!", "ভুল পাসওয়ার্ড!") : t("Could not reach the server. Try again.", "সার্ভারে পৌঁছানো যায়নি। আবার চেষ্টা করুন।")); return; }
      // Passwords are only stored as hashes: the boxes stay empty, and an empty box keeps the old value.
      setNewUsernameInput(x.admin_user); setNewStaffUsernameInput(x.staff_user); setNewTelegramChatIdInput(x.telegram_chat_id);
      setNewPasswordInput(""); setNewStaffPasswordInput(""); setNewTelegramBotTokenInput("");
      setIsCredentialsFormUnlocked(true);
      return; // the typed password is needed once more when saving
    }
    if (currentPassCheck === adminPassword) {
      // Re-seed every draft field from the latest known values right as we
      // unlock, so the Admin is always editing fresh data — not whatever
      // was loaded at page-mount time (which may now be stale on a long-open
      // tab while other devices have been making changes in the cloud).
      setNewUsernameInput(adminUsername);
      setNewPasswordInput(adminPassword);
      setNewStaffUsernameInput(staffUsername);
      setNewStaffPasswordInput(staffPassword);
      setNewTelegramBotTokenInput(telegramBotToken);
      setNewTelegramChatIdInput(telegramChatId);
      setIsCredentialsFormUnlocked(true);
      setCurrentPassCheck("");
      setCredentialsUnlockError("");
    } else {
      const msg = t("Wrong current password!", "ভুল পাসওয়ার্ড!");
      setCredentialsUnlockError(msg);
      alert(msg);
      setCurrentPassCheck("");
    }
  };

  const handleSaveAllCredentialsCombined = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUserRole !== "ADMIN") return;
    if (secureRef.current) {
      const x = await authCall('save', {
        password: currentPassCheck, admin_user: newUsernameInput.trim(), admin_pass: newPasswordInput, staff_user: newStaffUsernameInput.trim(), staff_pass: newStaffPasswordInput,
        telegram_bot_token: newTelegramBotTokenInput.trim(), telegram_chat_id: newTelegramChatIdInput.trim(),
      });
      if (x.error) { alert(t("Could not save. Your old login still works.", "সংরক্ষণ হয়নি। আগের লগইন চালু আছে।")); return; }
      setCurrentPassCheck(""); setIsCredentialsFormUnlocked(false);
      alert(t("Saved! Other devices must sign in again if a password changed.", "সংরক্ষিত! পাসওয়ার্ড বদলালে অন্য ডিভাইসে আবার লগইন করতে হবে।"));
      return;
    }
    if (!newUsernameInput.trim() || !newPasswordInput.trim() || !newStaffUsernameInput.trim() || !newStaffPasswordInput.trim()) {
      alert(t("Fields cannot be empty!", "ফিল্ড খালি রাখা যাবে না!"));
      return;
    }
    setAdminUsername(newUsernameInput);
    setAdminPassword(newPasswordInput);
    setStaffUsername(newStaffUsernameInput);
    setStaffPassword(newStaffPasswordInput);
    setTelegramBotToken(newTelegramBotTokenInput.trim());
    setTelegramChatId(newTelegramChatIdInput.trim());
    const results = await Promise.all([
      cloudSet('madina_v7_admin_user', newUsernameInput),
      cloudSet('madina_v7_admin_pass', newPasswordInput),
      cloudSet('madina_v7_staff_user', newStaffUsernameInput),
      cloudSet('madina_v7_staff_pass', newStaffPasswordInput),
      cloudSet('madina_v7_telegram_bot_token', newTelegramBotTokenInput.trim()),
      cloudSet('madina_v7_telegram_chat_id', newTelegramChatIdInput.trim()),
    ]);
    if (results.every(ok => ok)) {
      setIsCredentialsFormUnlocked(false);
      alert(t("Credentials updated!", "লগইন তথ্য আপডেট হয়েছে!"));
    } else {
      alert(t("Could not save — check your internet connection and try again. Your old credentials are still active.", "সংরক্ষণ করা যায়নি — ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন। আপনার পুরাতন লগইন তথ্যই সক্রিয় আছে।"));
    }
  };

  const handleSaveWebsiteConfig = () => {
    setPharmacyName(settingsName);
    setPharmacySlogan(settingsSlogan);
    setPharmacyAddress(settingsAddress);
    setPharmacyLogo(settingsLogo);
    // Name, slogan, address → Firebase (small strings, fine to sync)
    cloudSet('madina_v7_name', settingsName);
    cloudSet('madina_v7_slogan', settingsSlogan);
    cloudSet('madina_v7_address', settingsAddress);
    // Logo → localStorage ONLY (never Firebase).
    // base64 image data (50–300 KB) in Realtime DB exhausts the 1 GB free
    // tier quickly because every PATCH rewrites the full node including the
    // blob. localStorage is per-device and persists across sessions — the
    // logo only needs to be set once per device.
    if (typeof window !== 'undefined') {
      localStorage.setItem('madina_v7_logo', settingsLogo);
    }
    alert(t("Website info saved!", "ওয়েবসাইট তথ্য সংরক্ষিত!"));
  };

  const handleToggleTheme = (mode: boolean) => {
    // legacy boolean toggle kept for header button
    const newTheme = mode ? 'dark' : 'light';
    setThemeMode(newTheme);
    localStorage.setItem('madina_v8_theme', newTheme);
  };

  const handleSetTheme = (theme: string) => {
    setThemeMode(theme);
    localStorage.setItem('madina_v8_theme', theme);
  };

  const handleUpdateAdvancedConfig = (currency: string, vat: string, threshold: string, footer: string) => {
    setCurrencySymbol(currency);
    setVatPercentage(vat);
    setLowStockThreshold(threshold);
    setReceiptFooterMsg(footer);
    cloudSet('madina_v7_currency', currency);
    cloudSet('madina_v7_vat', vat);
    cloudSet('madina_v7_threshold', threshold);
    cloudSet('madina_v7_footer', footer);
  };

  const handleLanguageChange = (lang: "en" | "bn") => {
    setLanguage(lang);
    localStorage.setItem('madina_v7_language', lang);
  };

  const resetDatabase = async () => {
    const confirmPass = prompt(t("Enter Admin Password to Factory Reset:", "ফ্যাক্টরি রিসেটের জন্য পাসওয়ার্ড দিন:"));
    if (secureRef.current ? !confirmPass || (await authCall('unlock', { password: confirmPass })).error : confirmPass !== adminPassword) return alert(t("Authentication Failed!", "পাসওয়ার্ড ভুল!"));
    const confirmText = prompt(t(
      "THIS WILL DELETE ALL DATA FROM FIREBASE AND ALL DEVICES PERMANENTLY!\nType RESET to confirm:",
      "এটি Firebase সহ সকল ডিভাইস থেকে সব তথ্য চিরতরে মুছে ফেলবে!\nনিশ্চিত করতে RESET লিখুন:"
    ));
    if (confirmText !== "RESET") return alert(t("Reset cancelled.", "রিসেট বাতিল।"));
    if (confirm(t("FINAL WARNING: Delete ALL data from ALL devices forever?", "শেষ সতর্কতা: সকল ডিভাইস থেকে চিরতরে সব মুছবেন?"))) {
      try {
        await transact(() => ({ ...emptyBooks(), companies: initialMedicineCompanies, medNames: initialMedicineNamesList }));
      } catch {
        return alert(t("Reset failed. Check your internet and try again.", "রিসেট হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।"));
      }
      forgetDevice();
      // Only device-local preferences live in localStorage now — keep those, clear the rest.
      const keysToKeep = ['madina_device', 'madina_v7_dark', 'madina_v8_theme', 'madina_v7_sound', 'madina_v7_language'];
      const allKeys = Object.keys(localStorage);
      for (const k of allKeys) {
        if (!keysToKeep.includes(k)) localStorage.removeItem(k);
      }

      setCart([]);
      setPharmacyName("Madina Medicine Corner");
      setPharmacySlogan("Professional Pharmacy POS System");
      setPharmacyAddress("Chaumuhani Bazar, Cumilla");
      setPharmacyLogo("M+");
      setCurrencySymbol("৳"); setVatPercentage("0"); setLowStockThreshold("10");
      setReceiptFooterMsg("ধন্যবাদ, আবার আসবেন!");
      setThemeMode('light');
      setAdminUsername("admin"); setAdminPassword("2026");
      setStaffUsername("staff"); setStaffPassword("staff123");
      // Telegram bot token/chat id are left untouched by factory reset so
      // the "Forgot Password" recovery channel keeps working afterwards.

      // Push clean data to Firebase so all devices reset properly
      if (!secureRef.current) { // the server login keeps its own passwords
        cloudSet('madina_v7_admin_user', 'admin');
        cloudSet('madina_v7_admin_pass', '2026');
        cloudSet('madina_v7_staff_user', 'staff');
        cloudSet('madina_v7_staff_pass', 'staff123');
      }
      cloudSet('madina_v7_name', 'Madina Medicine Corner');
      cloudSet('madina_v7_slogan', 'Professional Pharmacy POS System');
      cloudSet('madina_v7_address', 'Chaumuhani Bazar, Cumilla');
      // Logo is device-local — reset it in localStorage, not Firebase.
      localStorage.setItem('madina_v7_logo', 'M+');
      cloudSet('madina_v7_currency', '৳');
      cloudSet('madina_v7_vat', '0');
      cloudSet('madina_v7_threshold', '10');
      cloudSet('madina_v7_footer', 'ধন্যবাদ, আবার আসবেন!');

      setIsLoggedIn(false);
      alert(t("System reset successful!", "সিস্টেম রিসেট সম্পন্ন!"));
    }
  };

  // ============================================================
  // BACKUP & RESTORE FUNCTIONS — Phase 5 hardened
  // ============================================================

  // ── Crypto-safe UUID (browser + Node compatible) ─────────────
  const generateUUID = (): string => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
    // Fallback: Math.random hex (not cryptographically strong, but collision-safe at this scale)
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
  };

  // ── Build a PURE READ snapshot — never touches live data ─────
  // Reads CLOUD_SYNC_KEYS from Firebase, returns the raw snapshot.
  // This function ONLY reads. It NEVER writes to /madina_data.
  const buildBackupSnapshot = exportAll;

  // ── Assemble the full backup envelope ────────────────────────
  // backupId uses timestamp + UUID so same-day backups never collide.
  const assembleBackupEnvelope = (snapshot: Record<string, any>, pharmacyName: string): Record<string, any> => {
    const now = new Date();
    const backupId = `backup_${now.getTime()}_${generateUUID()}`;
    return {
      backupId,
      backupVersion: 'v7',
      schemaVersion: BACKUP_SCHEMA_VERSION,
      createdAt: now.toISOString(),
      createdAtLocal: now.toLocaleString('bn-BD'),
      appVersion: '8.0',
      pharmacyName,
      dataKeys: Object.keys(snapshot),
      data: snapshot,
    };
  };

  // ── Validate a parsed backup object ──────────────────────────
  // Returns null on pass, or a human-readable error string on failure.
  const validateBackupEnvelope = (parsed: any): string | null => {
    if (!parsed || typeof parsed !== 'object') return 'Not a valid JSON object.';
    // Accept both old format (backupVersion only) and new format (schemaVersion present)
    if (!parsed.backupVersion && !parsed._madina_backup_version) return 'Missing backupVersion — not a Madina POS backup file.';
    if (!parsed.data || typeof parsed.data !== 'object') return 'Missing data payload.';

    // schemaVersion check only for new-format backups
    if (parsed.schemaVersion !== undefined) {
      const sv = Number(parsed.schemaVersion);
      if (isNaN(sv) || sv < MIN_RESTORE_SCHEMA_VERSION) {
        return `Backup schema version ${sv} is too old (minimum: ${MIN_RESTORE_SCHEMA_VERSION}). Cannot restore.`;
      }
    }

    // At least one critical financial key must be present
    const criticalKeys = ['madina_v7_invoices', 'madina_v7_meds', 'madina_v7_sales'];
    const hasAnyCritical = criticalKeys.some(k => Object.prototype.hasOwnProperty.call(parsed.data, k));
    if (!hasAnyCritical) return 'Backup appears empty — none of the required financial keys are present.';

    // Spot-check that data values that exist are strings (our serialization format)
    for (const key of Object.keys(parsed.data)) {
      if (Object.prototype.hasOwnProperty.call(parsed.data, key)) {
        const val = parsed.data[key];
        if (val !== null && val !== undefined && typeof val !== 'string') {
          return `Key "${key}" has unexpected type "${typeof val}". Backup may be corrupted.`;
        }
      }
    }

    return null; // valid
  };

  // ── Post-restore structural integrity check ───────────────────
  // Checks that the keys we just wrote parse as valid JSON where expected.
  // Returns a list of warnings (empty = all good).
  const postRestoreIntegrityCheck = async (): Promise<string[]> => {
    const warnings: string[] = [];
    // Keys that MUST exist and parse as JSON arrays or objects after restore
    const jsonArrayKeys = [
      'madina_v7_meds', 'madina_v7_invoices', 'madina_v7_purchases',
      'madina_v7_due_list', 'madina_v7_due_collection_log',
      'madina_v7_sales', 'madina_v7_expenses', 'madina_v7_payment_ledger',
      'madina_v7_cash_ledger', 'madina_v7_stock_movements',
    ];
    const liveData = await exportAll();
    if (!liveData) {
      warnings.push('Could not read live data after restore — verify manually.');
      return warnings;
    }
    for (const key of jsonArrayKeys) {
      const raw = liveData[key];
      if (!raw) continue; // key absent is ok (backup may predate the key)
      try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed) && typeof parsed !== 'object') {
          warnings.push(`${key}: expected array/object after restore, got ${typeof parsed}.`);
        }
      } catch {
        warnings.push(`${key}: JSON parse failed after restore — data may be corrupted.`);
      }
    }
    return warnings;
  };

  // ── Emergency backup to Firebase BEFORE any destructive restore ──
  // Saves to /madina_backups/emergency_pre_restore_<timestamp>_<uuid>
  // Returns the backupKey string on success, null on failure.
  // NEVER touches /madina_data — writes only to /madina_backups.
  const saveEmergencyBackup = async (): Promise<string | null> => {
    if (!isFirebaseConfigured()) return null;
    try {
      const snapshot = await buildBackupSnapshot();
      if (!snapshot) return null;
      const envelope = assembleBackupEnvelope(snapshot, pharmacyName);
      const emergencyKey = `emergency_pre_restore_${Date.now()}_${generateUUID()}`;
      const ok = await putBackup(emergencyKey, { ...envelope, backupId: emergencyKey, _type: 'emergency_pre_restore' });
      return ok ? emergencyKey : null;
    } catch {
      return null;
    }
  };

  // The lists switch over in one atomic step: a lost connection leaves the shop data as it was.
  const atomicRestoreToFirebase = (backupData: Record<string, any>): Promise<boolean> =>
    importAll(backupData, !secureRef.current).then(() => true, () => false);

  // ── Download backup as JSON file ──────────────────────────────
  const handleDownloadBackup = async () => {
    setIsBackingUp(true);
    try {
      const snapshot = await buildBackupSnapshot();
      if (!snapshot) {
        addToast(t("No internet — can't read data from cloud!", "ইন্টারনেট নেই — ক্লাউড থেকে তথ্য পড়া যাচ্ছে না!"), 'error');
        setIsBackingUp(false);
        return;
      }

      const envelope = assembleBackupEnvelope(snapshot, pharmacyName);
      const now = new Date();
      const dateStr = now.toLocaleDateString('bn-BD', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
      const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }).replace(':', '-');
      const filename = `MadinaPOS_Backup_${dateStr}_${timeStr}.json`;

      const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      const nowStr = now.toLocaleString('bn-BD');
      setLastBackupTime(nowStr);
      localStorage.setItem('madina_v7_last_backup', nowStr);
      playSound('save');
      addToast(t(`Backup downloaded: ${filename}`, `ব্যাকআপ ডাউনলোড হয়েছে: ${filename}`), 'success');
    } catch {
      addToast(t("Backup failed! Try again.", "ব্যাকআপ ব্যর্থ হয়েছে!"), 'error');
    }
    setIsBackingUp(false);
  };

  // ── Cloud backup to /madina_backups/<collision-safe id> ───────
  // Uses timestamp + UUID so multiple backups on the same day NEVER
  // overwrite each other. Writes ONLY to /madina_backups — never to
  // /madina_data. Creating a backup is always read-only from the live DB.
  const handleFirebaseBackup = async () => {
    if (!isFirebaseConfigured()) {
      addToast(t("Firebase not configured!", "Firebase সেটআপ করা নেই!"), 'error');
      return;
    }
    setIsBackingUp(true);
    try {
      const snapshot = await buildBackupSnapshot();
      if (!snapshot) {
        addToast(t("No internet or Firebase error!", "ইন্টারনেট নেই বা Firebase সমস্যা!"), 'error');
        setIsBackingUp(false);
        return;
      }
      const envelope = assembleBackupEnvelope(snapshot, pharmacyName);
      // backupId from assembleBackupEnvelope is already timestamp+UUID — use it as the key
      const backupKey = envelope.backupId;
      const ok = await putBackup(backupKey, envelope);
      if (ok) {
        const nowStr = new Date().toLocaleString('bn-BD');
        setLastBackupTime(nowStr);
        localStorage.setItem('madina_v7_last_backup', nowStr);
        playSound('save');
        addToast(t("Backup saved to Firebase cloud!", "Firebase ক্লাউডে ব্যাকআপ সংরক্ষিত!"), 'success');
      } else {
        addToast(t("Firebase backup failed!", "Firebase ব্যাকআপ ব্যর্থ!"), 'error');
      }
    } catch {
      addToast(t("No internet or Firebase error!", "ইন্টারনেট নেই বা Firebase সমস্যা!"), 'error');
    }
    setIsBackingUp(false);
  };

  // ── Restore from JSON file — full Phase 5 safety pipeline ────
  //
  // STEP 1: Validate backup format + schema version.
  // STEP 2: Show backup metadata to user and require explicit confirmation.
  // STEP 3: Save emergency backup of CURRENT live data to /madina_backups.
  // STEP 4: Atomic PATCH restore — one request, all keys or nothing.
  // STEP 5: Verify structural integrity of restored data.
  // STEP 6: Reload.
  //
  // If STEP 4 fails (network / Firebase error), live data is untouched.
  // If STEP 5 reports warnings, user sees them before the reload.
  const handleRestoreFromFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (waitingCount() > 0) {
      alert(t("Some work is still being saved. Wait until it is finished, then restore.", "কিছু কাজ এখনো সেভ হচ্ছে। শেষ হলে তারপর রিস্টোর করুন।"));
      e.target.value = "";
      return;
    }
    if (!file.name.endsWith('.json')) {
      addToast(t("Only .json backup files accepted!", "শুধু .json ব্যাকআপ ফাইল গ্রহণযোগ্য!"), 'error');
      e.target.value = "";
      return;
    }
    if (!isFirebaseConfigured()) {
      addToast(t("Firebase not configured!", "Firebase সেটআপ করা নেই!"), 'error');
      e.target.value = "";
      return;
    }

    setIsRestoring(true);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        // STEP 1 — Parse + validate
        let parsed: any;
        try {
          parsed = JSON.parse(ev.target?.result as string);
        } catch {
          addToast(t("Could not parse backup file — file may be corrupted.", "ব্যাকআপ ফাইল পড়া যায়নি — ফাইলটি নষ্ট হতে পারে।"), 'error');
          setIsRestoring(false);
          e.target.value = "";
          return;
        }

        const validationError = validateBackupEnvelope(parsed);
        if (validationError) {
          addToast(t(`Invalid backup: ${validationError}`, `অবৈধ ব্যাকআপ: ${validationError}`), 'error');
          setIsRestoring(false);
          e.target.value = "";
          return;
        }

        // STEP 2 — Inform user of backup metadata + require explicit confirmation
        const backupDate = parsed.createdAt || parsed._backup_date || 'unknown';
        const backupPharmacy = parsed.pharmacyName || parsed._pharmacy_name || 'unknown';
        const backupSchema = parsed.schemaVersion ?? '(legacy)';
        const dataKeyCount = Object.keys(parsed.data).length;

        const confirmed = window.confirm(
          t(
            `RESTORE CONFIRMATION\n\nBackup date: ${backupDate}\nPharmacy: ${backupPharmacy}\nSchema version: ${backupSchema}\nData keys: ${dataKeyCount}\n\nThis will COMPLETELY REPLACE all current live data.\n\nAn emergency backup of your CURRENT data will be saved first.\n\nProceed with restore?`,
            `রিস্টোর নিশ্চিতকরণ\n\nব্যাকআপ তারিখ: ${backupDate}\nফার্মেসি: ${backupPharmacy}\nস্কিমা ভার্সন: ${backupSchema}\nডেটা কী সংখ্যা: ${dataKeyCount}\n\nএটি বর্তমান সব লাইভ ডেটা সম্পূর্ণরূপে প্রতিস্থাপন করবে।\n\nআপনার বর্তমান ডেটার একটি জরুরি ব্যাকআপ প্রথমে সংরক্ষিত হবে।\n\nরিস্টোর করবেন?`
          )
        );
        if (!confirmed) {
          setIsRestoring(false);
          e.target.value = "";
          return;
        }

        // STEP 3 — Emergency backup of current live data
        addToast(t("Saving emergency backup of current data...", "বর্তমান ডেটার জরুরি ব্যাকআপ সংরক্ষণ করা হচ্ছে..."), 'info');
        const emergencyKey = await saveEmergencyBackup();
        if (!emergencyKey) {
          // Emergency backup failed — warn but do NOT proceed.
          // Restoring without a safety net is too risky.
          const forceAnyway = window.confirm(
            t(
              "Emergency backup FAILED (no internet or Firebase error).\n\nProceeding without a safety backup is risky.\n\nDo you want to proceed anyway? (NOT recommended)",
              "জরুরি ব্যাকআপ ব্যর্থ হয়েছে (ইন্টারনেট নেই বা Firebase সমস্যা)।\n\nনিরাপত্তা ব্যাকআপ ছাড়া এগিয়ে যাওয়া ঝুঁকিপূর্ণ।\n\nতবুও এগিয়ে যাবেন? (প্রস্তাবিত নয়)"
            )
          );
          if (!forceAnyway) {
            addToast(t("Restore cancelled for safety.", "নিরাপত্তার জন্য রিস্টোর বাতিল করা হয়েছে।"), 'info');
            setIsRestoring(false);
            e.target.value = "";
            return;
          }
        } else {
          addToast(t(`Emergency backup saved: ${emergencyKey}`, `জরুরি ব্যাকআপ সংরক্ষিত: ${emergencyKey}`), 'success');
        }

        // STEP 4 — Atomic PATCH restore (one request — all keys or nothing)
        addToast(t("Restoring data atomically...", "ডেটা পুনরুদ্ধার করা হচ্ছে..."), 'info');
        const restoreOk = await atomicRestoreToFirebase(parsed.data);
        if (!restoreOk) {
          // The PATCH request failed — Firebase never wrote anything.
          // Live data is exactly as it was. Emergency backup is still valid.
          addToast(
            t(
              `Restore FAILED — live data is UNCHANGED.\nYour emergency backup is safe at: ${emergencyKey || 'n/a'}\nCheck your internet connection and try again.`,
              `রিস্টোর ব্যর্থ — লাইভ ডেটা অপরিবর্তিত আছে।\nআপনার জরুরি ব্যাকআপ নিরাপদ আছে: ${emergencyKey || 'n/a'}\nইন্টারনেট চেক করে আবার চেষ্টা করুন।`
            ),
            'error'
          );
          setIsRestoring(false);
          e.target.value = "";
          return;
        }

        // STEP 5 — Post-restore structural integrity check
        const warnings = await postRestoreIntegrityCheck();
        if (warnings.length > 0) {
          addToast(
            t(
              `Restore completed with warnings:\n${warnings.join('\n')}\nPlease verify data manually.`,
              `সতর্কতা সহ রিস্টোর সম্পন্ন:\n${warnings.join('\n')}\nঅনুগ্রহ করে ডেটা যাচাই করুন।`
            ),
            'error'
          );
        }

        // STEP 6 — Mark success and reload
        const nowStr = new Date().toLocaleString('bn-BD');
        setLastBackupTime(nowStr);
        localStorage.setItem('madina_v7_last_backup', nowStr);
        playSound('success');
        addToast(t("Data restored successfully! Reloading...", "ডেটা সফলভাবে পুনরুদ্ধার হয়েছে! রিলোড হচ্ছে..."), 'success');
        setTimeout(() => window.location.reload(), 2000);

      } catch (err) {
        // Unexpected error — we don't know whether the PATCH landed.
        // Warn the user to check the emergency backup.
        addToast(
          t(
            `Unexpected restore error. Check your emergency backup in Firebase at /madina_backups if data looks wrong after reload.`,
            `অপ্রত্যাশিত রিস্টোর ত্রুটি। রিলোডের পরে ডেটা ভুল মনে হলে /madina_backups এ জরুরি ব্যাকআপ চেক করুন।`
          ),
          'error'
        );
      }
      setIsRestoring(false);
      e.target.value = "";
    };
    reader.readAsText(file);
  };

  // Auto daily backup reminder
  useEffect(() => {
    const checkDailyBackupReminder = () => {
      const last = localStorage.getItem('madina_v7_last_backup');
      if (!last) return;
      try {
        const lastDate = new Date(last);
        const diffHours = (Date.now() - lastDate.getTime()) / (1000 * 60 * 60);
        if (diffHours >= 24) {
          addToast(
            t("Reminder: Last backup was over 24 hours ago! Please backup now.",
              "স্মরণ করিয়ে দিচ্ছি: ২৪ ঘণ্টারও বেশি সময় ব্যাকআপ হয়নি! এখনই ব্যাকআপ করুন।"),
            'info'
          );
        }
      } catch { }
    };
    if (isLoggedIn) {
      const timer = setTimeout(checkDailyBackupReminder, 3000);
      return () => clearTimeout(timer);
    }
  }, [isLoggedIn]);

  // ============================================================
  // EXPIRY ALERT — 1 month before expiry
  // ============================================================
  useEffect(() => {
    if (!isLoggedIn || !isMounted) return;
    const timer = setTimeout(() => {
      // FIX: read the latest medicines via ref instead of depending on the
      // `medicines` array in the effect's dependency list. `medicines` gets a
      // new array reference on every cart add/remove/checkout (stock changes),
      // which used to re-run this whole effect and re-show every "expiring
      // soon" toast each time — this now fires once per login session instead.
      const meds = medicinesRef.current;
      if (meds.length === 0) return;
      const today = new Date();
      const oneMonthLater = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
      const expiringSoon = meds.filter(m => {
        if (!m.expire) return false;
        const expDate = new Date(m.expire);
        return expDate > today && expDate <= oneMonthLater;
      });
      if (expiringSoon.length > 0) {
        expiringSoon.forEach((m, i) => {
          setTimeout(() => {
            addToast(
              t(`"${m.name}" expires on ${m.expire} — only 1 month left!`,
                `"${m.name}" এর মেয়াদ শেষ ${m.expire} — মাত্র ১ মাস বাকি!`),
              'warn'
            );
          }, i * 1200);
        });
      }
    }, 5000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, isMounted]);

  // ============================================================
  // COMPUTED VALUES — wrapped in useMemo to prevent recalculation on every render
  // ============================================================
  const grandTotalPurchaseCost = useMemo(() => purchaseList.reduce((sum, item) => sum + (item.totalCost || 0), 0), [purchaseList]);
  const grandTotalPurchaseDue = useMemo(() => purchaseList.reduce((sum, item) => sum + (item.due || 0), 0), [purchaseList]);
  const companyPurchaseSummary = useMemo(() => {
    const map: { [key: string]: { company: string; totalQty: number; totalCost: number; purchaseCount: number; totalDue: number } } = {};
    purchaseList.forEach((log: any) => {
      const key = (log.companyName || "").trim() || t("Unknown", "অজানা");
      if (!map[key]) map[key] = { company: key, totalQty: 0, totalCost: 0, purchaseCount: 0, totalDue: 0 };
      map[key].totalQty += log.quantity || 0;
      map[key].totalCost += log.totalCost || 0;
      map[key].purchaseCount += 1;
      map[key].totalDue += log.due || 0;
    });
    return Object.values(map).sort((a, b) => b.totalCost - a.totalCost);
  }, [purchaseList, language]);
  const bulkCartTotalCost = useMemo(() => purchaseCart.reduce((sum, item) => sum + item.totalCost, 0), [purchaseCart]);
  // Left empty = everything is paid (the save works the same way).
  const bulkCartCalculatedDue = pAmountPaid.trim() ? Math.max(0, bulkCartTotalCost - (parseFloat(pAmountPaid) || 0)) : 0;

  const filteredMedicines = useMemo(() => medicines.filter(med => {
    const matchesSearch = med.name.toLowerCase().includes(searchTerm.toLowerCase()) || (med.generic || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || med.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }), [medicines, searchTerm, selectedCategory]);

  // POS product grid — per request, nothing is shown until you actually
  // type something (or pick a category). This also means the medicine
  // list isn't filtered/rendered at all while the box is empty, which is
  // itself a speed win on a big medicine list. While actively typing a
  // name, results are capped at 40 cards — plenty to find what you want,
  // and it keeps every keystroke's re-render cheap regardless of how
  // many hundreds of medicines you have.
  const posDisplayedMedicines = useMemo(() => {
    if (searchTerm.trim()) return filteredMedicines.slice(0, 40);
    if (selectedCategory !== "All") return filteredMedicines;
    return [];
  }, [filteredMedicines, searchTerm, selectedCategory]);

  // Customer name → past customer suggestions (POS). Previously this map
  // was rebuilt by looping over ALL invoices + ALL due records on every
  // single render while the dropdown was open (i.e. on every keystroke
  // anywhere in the cart, not just in this field) — the #1 cause of POS
  // typing lag once invoice history grows. Now only recomputes when the
  // name typed, invoices, or dueList actually change.
  const customerNameSuggestions = useMemo(() => {
    if (!(showCustomerSuggestions && customerName.trim().length >= 1)) return [];
    const query = customerName.toLowerCase();
    const pastMap: Record<string, { name: string; phone: string }> = {};
    invoices.forEach((inv: any) => {
      const key = inv.customer?.toLowerCase();
      if (key && key !== t("regular customer", "সাধারণ গ্রাহক").toLowerCase() && !pastMap[key]) {
        pastMap[key] = { name: inv.customer, phone: inv.phone !== "N/A" ? inv.phone : "" };
      }
    });
    dueList.forEach((d: any) => {
      const key = d.customerName?.toLowerCase();
      if (key) pastMap[key] = { name: d.customerName, phone: d.phone !== "N/A" ? d.phone : pastMap[key]?.phone || "" };
    });
    const rawInput = customerName.trim();
    return Object.values(pastMap).filter(c =>
      c.name.toLowerCase().includes(query) || (c.phone && c.phone.includes(rawInput))
    ).slice(0, 8);
  }, [showCustomerSuggestions, customerName, invoices, dueList, language]);

  // Phone → past customer suggestions (POS). Same fix as above.
  const customerPhoneSuggestions = useMemo(() => {
    if (!(showPhoneSuggestions && customerPhone.trim().length >= 2)) return [];
    const phoneQuery = customerPhone.trim();
    const pastMap: Record<string, { name: string; phone: string }> = {};
    invoices.forEach((inv: any) => {
      if (inv.phone && inv.phone !== "N/A") {
        const key = inv.phone;
        if (!pastMap[key]) pastMap[key] = { name: inv.customer, phone: inv.phone };
      }
    });
    dueList.forEach((d: any) => {
      if (d.phone && d.phone !== "N/A") {
        pastMap[d.phone] = { name: d.customerName, phone: d.phone };
      }
    });
    return Object.values(pastMap).filter(c => c.phone.includes(phoneQuery)).slice(0, 8);
  }, [showPhoneSuggestions, customerPhone, invoices, dueList]);

  const filteredInvoices = useMemo(() => invoices.filter(inv => {
    const query = searchInvoiceQuery.toLowerCase();
    return inv.invoiceId.toLowerCase().includes(query) || inv.customer.toLowerCase().includes(query) || inv.phone.toLowerCase().includes(query);
  }), [invoices, searchInvoiceQuery]);

  // Reset to page 1 whenever the underlying filter changes — otherwise
  // you can land on an empty page 4 after a search narrows the results.
  useEffect(() => { setInvPage(1); }, [searchTerm, selectedCategory]);
  const invTotalPages = Math.max(1, Math.ceil(filteredMedicines.length / INV_PAGE_SIZE));
  const pagedMedicines = useMemo(
    () => filteredMedicines.slice((invPage - 1) * INV_PAGE_SIZE, invPage * INV_PAGE_SIZE),
    [filteredMedicines, invPage]
  );

  const [invoicePage, setInvoicePage] = useState(1);
  const INVOICE_PAGE_SIZE = 25;
  useEffect(() => { setInvoicePage(1); }, [searchInvoiceQuery]);
  const invoiceTotalPages = Math.max(1, Math.ceil(filteredInvoices.length / INVOICE_PAGE_SIZE));
  const pagedInvoices = useMemo(
    () => filteredInvoices.slice((invoicePage - 1) * INVOICE_PAGE_SIZE, invoicePage * INVOICE_PAGE_SIZE),
    [filteredInvoices, invoicePage]
  );

  const activeThreshold = useMemo(() => parseInt(lowStockThreshold) || 10, [lowStockThreshold]);
  const lowStockMedicines = useMemo(() => medicines.filter(m => m.stock <= (m.lowStockAlert || activeThreshold)), [medicines, activeThreshold]);
  const stockOutMedicines = useMemo(() => medicines.filter(m => m.stock === 0), [medicines]);
  const expiredMedicines = useMemo(() => medicines.filter(m => new Date(m.expire) < new Date()), [medicines]);
  const expiringSoonMedicines = useMemo(() => {
    const today = new Date();
    const oneMonthLater = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
    return medicines.filter(m => {
      if (!m.expire) return false;
      const expDate = new Date(m.expire);
      return expDate > today && expDate <= oneMonthLater;
    });
  }, [medicines]);

  // Single pass instead of one full medicines-array scan PER category
  // (was O(categories × medicines) on every Dashboard render).
  const stockByCategoryMap = useMemo(() => {
    const map: Record<string, number> = {};
    medicines.forEach(m => { map[m.category] = (map[m.category] || 0) + m.stock; });
    return map;
  }, [medicines]);
  const countStockByCategory = useCallback((cat: string) => stockByCategoryMap[cat] || 0, [stockByCategoryMap]);
  const totalStockValue = useMemo(() => medicines.reduce((sum, m) => sum + (m.buyPrice * m.stock), 0), [medicines]);
  const totalStockRetailValue = useMemo(() => medicines.reduce((sum, m) => sum + (m.price * m.stock), 0), [medicines]);
  const totalDueFromCustomers = useMemo(() => dueList.reduce((sum, d) => sum + d.totalDue, 0), [dueList]);

  const triggerPrintReceipt = () => { playSound('print'); window.print(); };

  // ============================================================
  // POS PRINT (80mm thermal receipt printer) — shared helpers
  // Opens a dedicated popup sized for 80mm thermal paper and prints
  // a simplified, fast, narrow layout — independent from the normal
  // colorful A4-style print so both options can sit side-by-side.
  // ============================================================
  const posPrint = (title: string, bodyHtml: string) => {
    playSound('print');
    const win = window.open('', '_blank', 'width=380,height=640');
    if (!win) {
      addToast(t('Popup blocked! Please allow popups to use POS Print.', 'পপআপ ব্লক করা আছে! POS প্রিন্ট চালাতে পপআপ অনুমতি দিন।'), 'error');
      return;
    }
    win.document.write(`<!DOCTYPE html><html><head><title>${title}</title><meta charset="utf-8" />
      <style>
        @page { size: 80mm auto; margin: 2mm; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        html, body { margin: 0; padding: 0; }
        body { width: 76mm; margin: 0 auto; padding: 3mm 0; font-family: Arial, 'Helvetica Neue', Helvetica, sans-serif; font-size: 14px; font-weight: 600; line-height: 1.55; color: #000; -webkit-font-smoothing: antialiased; }
        .center { text-align: center; }
        .right { text-align: right; }
        .bold { font-weight: 800; }
        .line { border-top: 2px dashed #000; margin: 7px 0; }
        table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        td, th { padding: 3px 0; vertical-align: top; font-weight: 600; }
        th { font-weight: 800; }
        .ttl { font-size: 17px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
        .sm { font-size: 13px; font-weight: 600; }
        .logo { width: 36px; height: 36px; border-radius: 6px; object-fit: cover; }
        .row { display: flex; justify-content: space-between; gap: 8px; margin: 1.5px 0; }
      </style></head><body>${bodyHtml}<script>setTimeout(function(){ window.focus(); window.print(); }, 200);</script></body></html>`);
    win.document.close();
  };

  const posShopHeader = (subtitle: string) => `
    <div class="center" style="margin-bottom:6px;">
      ${pharmacyLogo && pharmacyLogo.startsWith('data:image') ? `<img src="${pharmacyLogo}" class="logo" style="margin:0 auto 4px;display:block;" />` : ''}
      <div class="ttl">${pharmacyName}</div>
      <div class="sm">${pharmacySlogan}</div>
 <div class="sm"> ${pharmacyAddress}</div>
      <div class="line"></div>
      <div class="bold" style="font-size:12px;">${subtitle}</div>
    </div>
  `;

  const posShopFooter = (msg?: string) => `
    <div class="line"></div>
    <div class="center sm" style="margin-top:4px;">
      <div class="bold">${msg || t('Thank You!', 'ধন্যবাদ!')}</div>
      <div>${pharmacyName} · ${pharmacyAddress}</div>
      <div>${t('Printed on:', 'প্রিন্ট তারিখ:')} ${new Date().toLocaleString()}</div>
    </div>
  `;

  // POS print for a single sales invoice / receipt (used by checkout receipt + invoices list)
  const posPrintInvoice = (inv: any) => {
    const itemsHtml = (inv.items || []).map((item: any) => `
      <tr>
        <td colspan="3" class="bold">${item.name}</td>
      </tr>
      <tr>
        <td class="sm">${(item.qty)} x ${Number(item.price).toFixed(1)}</td>
        <td></td>
        <td class="right bold">${((parseInt(item.qty) || 0) * item.price).toFixed(1)}</td>
      </tr>
    `).join('');
    const body = `
      ${posShopHeader(' ' + t('Sales Receipt', 'বিক্রয় রশিদ'))}
      <div class="sm" style="margin-bottom:4px;">
        <div class="row"><span>${t('Invoice ID:', 'রশিদ নং:')}</span><span class="bold">${inv.invoiceId}</span></div>
        <div class="row"><span>${t('Customer:', 'গ্রাহক:')}</span><span>${inv.customer}</span></div>
        <div class="row"><span>${t('Phone:', 'ফোন:')}</span><span>${inv.phone || ''}</span></div>
        <div class="row"><span>${t('Date:', 'তারিখ:')}</span><span>${inv.dateString}</span></div>
        <div class="row"><span>${t('Payment:', 'পেমেন্ট:')}</span><span class="bold">${inv.paymentMethod}</span></div>
      </div>
      <div class="line"></div>
      <table>${itemsHtml}</table>
      <div class="line"></div>
      <div class="sm">
        <div class="row"><span>${t('Subtotal:', 'মোট:')}</span><span>${inv.subTotal.toFixed(1)} ${currencySymbol}</span></div>
        ${inv.vat > 0 ? `<div class="row"><span>${t('VAT:', 'ভ্যাট:')}</span><span>+${inv.vat.toFixed(1)}</span></div>` : ''}
        ${inv.discount > 0 ? `<div class="row"><span>${t('Discount:', 'ছাড়:')}</span><span>-${inv.discount.toFixed(1)}</span></div>` : ''}
        <div class="row bold" style="font-size:12px; margin-top:3px;"><span>${t('Net Payable', 'মোট পরিশোধ')}</span><span>${inv.finalBill.toFixed(1)} ${currencySymbol}</span></div>
        ${inv.storeCreditUsed > 0 ? `<div class="row"><span>${t('Store credit used:', 'স্টোর ক্রেডিট:')}</span><span>-${inv.storeCreditUsed.toFixed(1)} ${currencySymbol}</span></div>` : ''}
        ${inv.previousDuePaid > 0 ? `<div class="row"><span>${t('Old due paid:', 'আগের বাকি পরিশোধ:')}</span><span>${inv.previousDuePaid.toFixed(1)} ${currencySymbol}</span></div>` : ''}
        <div class="row"><span>${t('Cash Received:', 'নগদ পেয়েছি:')}</span><span>${((inv.cashReceived ?? inv.finalBill) as number).toFixed(1)} ${currencySymbol}</span></div>
        <div class="row"><span>${t('Change Given:', 'ফেরত দিয়েছি:')}</span><span>${(inv.changeAmount || 0).toFixed(1)} ${currencySymbol}</span></div>
        ${inv.due > 0 ? `<div class="row bold" style="margin-top:3px;"><span> ${t('Unpaid Due', 'বাকি')}</span><span>${inv.due.toFixed(1)} ${currencySymbol}</span></div>` : ''}
      </div>
      ${posShopFooter(inv.footerMsg || receiptFooterMsg)}
    `;
    posPrint(t('Sales Receipt', 'বিক্রয় রশিদ') + ' ' + inv.invoiceId, body);
  };

  // POS print for a purchase voucher
  const posPrintPurchaseVoucher = (v: any) => {
    const itemsHtml = (v.items || []).map((item: any) => `
      <tr><td colspan="2" class="bold">${item.medicineName}</td></tr>
      <tr>
        <td class="sm">${item.quantity} x ${item.unitPrice?.toFixed(2) || '-'}</td>
        <td class="right bold">${item.totalCost?.toFixed(1)}</td>
      </tr>
    `).join('');
    const body = `
      ${posShopHeader(' ' + t('Purchase Invoice', 'ক্রয় ভাউচার'))}
      <div class="sm" style="margin-bottom:4px;">
        <div class="row"><span>${t('Voucher No:', 'ভাউচার নং:')}</span><span class="bold">${v.voucherId}</span></div>
        <div class="row"><span>${t('Supplier:', 'সরবরাহকারী:')}</span><span>${v.companyName}</span></div>
        <div class="row"><span>${t('Date:', 'তারিখ:')}</span><span>${v.dateStr}</span></div>
      </div>
      <div class="line"></div>
      <table>${itemsHtml}</table>
      <div class="line"></div>
      <div class="sm">
        <div class="row"><span>${t('Total Cost:', 'মোট খরচ:')}</span><span>${v.totalCost.toFixed(1)} ${currencySymbol}</span></div>
        <div class="row"><span>${t('Paid:', 'পরিশোধ:')}</span><span>${v.totalPaid.toFixed(1)} ${currencySymbol}</span></div>
        <div class="row bold" style="font-size:12px; margin-top:3px;"><span>${v.totalDue > 0 ? ' ' + t('Due', 'বাকি') : t('Fully Paid', 'সম্পূর্ণ পরিশোধিত')}</span><span>${v.totalDue > 0 ? v.totalDue.toFixed(1) + ' ' + currencySymbol : ''}</span></div>
      </div>
      ${posShopFooter(t('Thank You!', 'ধন্যবাদ!'))}
    `;
    posPrint(t('Purchase Invoice', 'ক্রয় ভাউচার') + ' ' + v.voucherId, body);
  };

  // Generic POS print for tabular reports (Company Purchase History, Due List,
  // Due Collection, Returns, Stock Report, Daily Closing Report)
  const posPrintReport = (subtitleEmojiTitle: string, columns: string[], rows: (string | number)[][], totalsLines: { label: string; value: string; emphasize?: boolean }[], metaLines?: { label: string; value: string }[]) => {
    const theadHtml = `<tr>${columns.map((c, i) => `<th class="${i === columns.length - 1 ? 'right' : ''}" style="border-bottom:1px solid #000;">${c}</th>`).join('')}</tr>`;
    const rowsHtml = rows.map(r => `<tr>${r.map((cell, i) => `<td class="${i === r.length - 1 ? 'right' : ''}">${cell}</td>`).join('')}</tr>`).join('');
    const metaHtml = (metaLines || []).map(m => `<div class="row"><span>${m.label}</span><span class="bold">${m.value}</span></div>`).join('');
    const totalsHtml = totalsLines.map(tl => `<div class="row ${tl.emphasize ? 'bold' : ''}" style="${tl.emphasize ? 'font-size:12px;margin-top:3px;' : ''}"><span>${tl.label}</span><span>${tl.value}</span></div>`).join('');
    const body = `
      ${posShopHeader(subtitleEmojiTitle)}
      ${metaHtml ? `<div class="sm" style="margin-bottom:4px;">${metaHtml}</div><div class="line"></div>` : ''}
      <table>
        <thead>${theadHtml}</thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="line"></div>
      <div class="sm">${totalsHtml}</div>
      ${posShopFooter(t('End of Report', 'প্রতিবেদনের সমাপ্তি'))}
    `;
    posPrint(subtitleEmojiTitle, body);
  };

  const viewInvoiceLog = (invoice: any) => { setLastInvoice(invoice); setShowReceipt(true); openEdit(() => setShowReceipt(false)); };

  const deleteInvoice = (invoiceId: string) => {
    if (!confirm(t("Delete this invoice permanently? Stock will be restored.", "এই রশিদটি স্থায়ীভাবে মুছে ফেলবেন? স্টক ফেরত যোগ হবে।"))) return;
    dispatch(makeOp('deleteInvoice', { invoiceId }));
    playSound('delete');
    addToast(t("Invoice deleted and stock restored!", "রশিদ মুছে ফেলা হয়েছে এবং স্টক ফেরত যোগ হয়েছে!"), 'success');
  };

  // ============================================================
  // ANALYTICS — useMemo ensures recalculation only when data/date changes
  // ============================================================
  const analyticsData = useMemo(() => {
    // Every number uses the exact record time in Bangladesh time, whatever the device language or clock zone is.
    const today = shopDay(), month = today.slice(0, 7), year = today.slice(0, 4);
    const sums = (list: any[], pick: (x: any) => number, dayFn: (x: any) => string = recordDay) => {
      let d = 0, m = 0, y = 0;
      for (const x of list) {
        const day = dayFn(x);
        if (!day.startsWith(year)) continue;
        const v = pick(x) || 0;
        y += v;
        if (day.startsWith(month)) { m += v; if (day === today) d += v; }
      }
      return [r2(d), r2(m), r2(y)];
    };
    const [computedDailyPurchaseAmount, computedMonthlyPurchaseAmount, computedYearlyPurchaseAmount] = sums(purchaseList, p => p.totalCost);
    const [computedDailySalesAmount, computedMonthlySalesAmount, computedYearlySalesAmount] = sums(invoices, i => i.finalBill);
    const [computedDailyProfitAmount, computedMonthlyProfitAmount, computedYearlyProfitAmount] = sums(invoices, i => i.profit);
    const [computedDailyDue, computedMonthlyDue, computedYearlyDue] = sums(invoices, i => i.due);
    const [computedDailyDiscount, computedMonthlyDiscount, computedYearlyDiscount] = sums(invoices, i => i.discount);
    const [computedDailyBkash, computedMonthlyBkash] = sums(invoices, i => i.paymentMethod === "bKash/Nagad" ? i.finalBill - (i.due || 0) : 0);
    const [computedDailyDueCollection, computedMonthlyDueCollection] = sums(dueCollectionLog, l => l.amount);
    const [computedDailyExpense, computedMonthlyExpense] = sums(expenseList, e => e.amount);
    // Notes and coins in the drawer from today: cash in - cash out (refunds, expenses), without bKash/Nagad/card.
    const drawerToday: Record<string, number> = {};
    for (const c of cashLedger) if ((c.paymentMethod || 'Cash') === 'Cash' && recordDay(c) === today) drawerToday[c.type] = r2((drawerToday[c.type] || 0) + (c.direction === 'IN' ? c.amount : -c.amount));
    const [computedDailyCashInHand] = sums(cashLedger, c => (c.paymentMethod || 'Cash') !== 'Cash' ? 0 : c.direction === 'IN' ? c.amount : -c.amount);

    return {
      computedDailyPurchaseAmount, computedMonthlyPurchaseAmount, computedYearlyPurchaseAmount,
      computedDailySalesAmount, computedMonthlySalesAmount, computedYearlySalesAmount,
      computedDailyProfitAmount, computedMonthlyProfitAmount, computedYearlyProfitAmount,
      computedDailyDue, computedMonthlyDue, computedYearlyDue,
      computedDailyBkash, computedMonthlyBkash,
      computedDailyDueCollection, computedMonthlyDueCollection,
      computedDailyDiscount, computedMonthlyDiscount, computedYearlyDiscount,
      computedDailyExpense, computedMonthlyExpense, computedDailyCashInHand, drawerToday,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayKey, invoices, purchaseList, dueCollectionLog, expenseList, cashLedger]);

  // ── Last 7 Days Sales chart data — memoized ──────────────────
  // This was previously computed inline inside the Dashboard tab's JSX
  // (an IIFE that looped through ALL invoices once for EACH of the 7
  // days = up to 7 full passes over your invoice history), and it rebuilt
  // from scratch on every single render while the Dashboard tab was open
  // — this was the main cause of Dashboard feeling slow as invoice
  // history grew. Now it only recomputes when invoices or the date
  // actually change. (Dashboard-only change — does not touch POS.)
  const weeklySalesData = useMemo(() => {
    const today = new Date();
    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today); d.setDate(today.getDate() - (6 - i)); return d;
    });
    const byDay = new Map<string, number>(weekDays.map(d => [shopDay(d), 0]));
    for (const inv of invoices) { const d = recordDay(inv); if (byDay.has(d)) byDay.set(d, byDay.get(d)! + (inv.finalBill || 0)); }
    const weekSales = weekDays.map(d => byDay.get(shopDay(d)) || 0);
    const totalWeek = weekSales.reduce((a, b) => a + b, 0);
    const maxVal = Math.max(...weekSales, 1);
    const maxIdx = weekSales.indexOf(Math.max(...weekSales));
    return { weekDays, weekSales, totalWeek, maxVal, maxIdx };
  }, [todayKey, invoices]);

  const {
    computedDailyPurchaseAmount, computedMonthlyPurchaseAmount, computedYearlyPurchaseAmount,
    computedDailySalesAmount, computedMonthlySalesAmount, computedYearlySalesAmount,
    computedDailyProfitAmount, computedMonthlyProfitAmount, computedYearlyProfitAmount,
    computedDailyDue, computedMonthlyDue, computedYearlyDue,
    computedDailyBkash, computedMonthlyBkash,
    computedDailyDueCollection, computedMonthlyDueCollection,
    computedDailyDiscount, computedMonthlyDiscount, computedYearlyDiscount,
    computedDailyExpense, computedMonthlyExpense, computedDailyCashInHand, drawerToday,
  } = analyticsData;

  // ============================================================
  // HYDRATION GUARD
  // ============================================================
  
  

  // Theme wrapper style

  // ============================================================
  // LOGIN SCREEN
  // ============================================================
  


  // ============================================================
  // SYSTEM LOCKED — every menu/option is hidden; only the notice shows.
  // ============================================================
  

  // ============================================================
  // AI ASSISTANT — tools the assistant can use on the shop's data.
  // READ tools: honour the signed-in user's permissions. Never expose
  //   passwords, logins, Telegram settings or customer phone numbers.
  // WRITE tools (admin only): never run until the user taps Apply on a
  //   card showing the exact change. They save through the same
  //   race-safe cloud helpers the rest of the app uses, record stock
  //   adjustments in the stock ledger, and add an audit-log entry.
  // ============================================================
  const buildAiTools = () => {
    const isAdmin = currentUserRole === "ADMIN";
    const can = (k: string) => checkShouldRenderTabOption(k);
    const canSales = can("invoices") || can("daily_sale_view") || can("analytics");
    const canProfit = can("daily_profit_view") || can("monthly_profit_view");
    const canDue = can("due_list_view") || can("daily_due_view");
    const canExpense = can("expense_tracker") || can("expense_view_history");
    const canPurchase = can("purchase_history") || can("daily_purchases_view");
    const denied = (what: string) => ({ ok: false, error: `This user is not allowed to view ${what}.` });
    const adminOnly = () => ({ ok: false, error: "This needs an admin account." });

    const sym = currencySymbol;
    const thr = parseInt(lowStockThreshold) || 10;
    const r2 = (n: any) => Math.round((Number(n) || 0) * 100) / 100;
    const lim = (v: any, def: number, max: number) => Math.min(Math.max(parseInt(v) || def, 1), max);
    const dayOfInvoice = (inv: any) => (inv?.timestamp ? toLocalISODate(new Date(inv.timestamp)) : "");
    const looseDay = (s: any): string => {
      const d = new Date(String(s || "").split("|")[0].trim());
      return isNaN(d.getTime()) ? "" : toLocalISODate(d);
    };
    const isDay = (s: any) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
    const inRange = (day: string, from?: string, to?: string) => !day || ((!from || day >= from) && (!to || day <= to));
    const daysAgoISO = (n: number) => toLocalISODate(new Date(Date.now() - n * 86400000));
    const todayISO = toLocalISODate(new Date());

    const expiredM = (m: any) => !!m.expire && new Date(m.expire) < new Date();
    const expSoonM = (m: any) => !!m.expire && new Date(m.expire) >= new Date() && new Date(m.expire) <= new Date(Date.now() + 90 * 86400000);
    const lowM = (m: any) => m.stock > 0 && m.stock <= (parseInt(m.lowStockAlert) || thr);

    const medView = (m: any) => ({
      ref: aiRefFor(m.id), name: m.name, generic: m.generic, category: m.category, stock: m.stock,
      price: m.price, ...(canProfit ? { buyPrice: m.buyPrice } : {}),
      expire: m.expire, supplier: m.supplier, rack: m.rack, lowStockAlert: m.lowStockAlert,
    });

    const salesIn = (from: string, to: string) => {
      const list = invoices.filter((i: any) => inRange(dayOfInvoice(i), from, to));
      const total = list.reduce((s: number, i: any) => s + (Number(i.finalBill) || 0), 0);
      const profit = list.reduce((s: number, i: any) => s + (Number(i.profit) || 0), 0);
      return { list, summary: { sales: r2(total), invoices: list.length, ...(canProfit ? { profit: r2(profit) } : {}) } };
    };

    // ---------- inventory data checks (used by run_health_check) ----------
    const inventoryChecks = () => {
      const meds = medicinesRef.current;
      type Grp = { type: string; severity: string; description: string; items: any[]; fixes?: any[] };
      const groups: Record<string, Grp> = {};
      const add = (type: string, severity: string, description: string, item: any, fix?: any) => {
        const g = (groups[type] = groups[type] || { type, severity, description, items: [] as any[], fixes: [] as any[] });
        g.items.push(item);
        if (fix) g.fixes!.push(fix);
      };
      const byName = new Map<string, any[]>();
      meds.forEach((m: any) => {
        const ref = aiRefFor(m.id);
        const nm = String(m.name ?? "");
        const key = nm.trim().toLowerCase().replace(/\s+/g, " ");
        byName.set(key, [...(byName.get(key) || []), m]);
        if (!Number.isFinite(Number(m.stock)) || Number(m.stock) < 0) add("invalid_stock", "ERROR", "Stock is negative or not a number", { ref, name: nm, stock: m.stock });
        if (!(Number(m.price) > 0)) add("missing_sell_price", "ERROR", "Selling price is missing or zero", { ref, name: nm, price: m.price });
        else if (Number(m.buyPrice) > Number(m.price)) add("selling_below_cost", "WARNING", "Selling price is lower than buy price", { ref, name: nm, buyPrice: m.buyPrice, price: m.price });
        if (!m.expire || isNaN(new Date(m.expire).getTime())) add("bad_expiry_date", "WARNING", "Expiry date is missing or invalid", { ref, name: nm, expire: m.expire });
        else if (m.stock > 0 && expiredM(m)) add("expired_in_stock", "WARNING", "Expired medicine still has stock (needs a physical check)", { ref, name: nm, stock: m.stock, expire: m.expire });
        if (nm !== nm.trim() || /\s{2,}/.test(nm)) add("name_spacing", "INFO", "Name has extra spaces", { ref, name: nm }, { ref, name: nm.trim().replace(/\s+/g, " ") });
        if (!(parseInt(m.lowStockAlert) > 0)) add("missing_low_stock_alert", "INFO", "Low-stock alert level is missing", { ref, name: nm }, { ref, lowStockAlert: thr });
        if (!m.category) add("missing_category", "INFO", "Category is missing", { ref, name: nm });
      });
      byName.forEach((list, key) => {
        if (key && list.length > 1) add("duplicate_name", "WARNING", "Same medicine name appears more than once", { name: list[0].name, refs: list.map((m: any) => aiRefFor(m.id)) });
      });
      return Object.values(groups).map(g => ({
        type: g.type, severity: g.severity, description: g.description, count: g.items.length,
        examples: g.items.slice(0, 8),
        ...(g.fixes && g.fixes.length ? { safeFixes: g.fixes.slice(0, 40) } : {}),
      }));
    };

    // ---------- READ tools ----------
    const outside = async (body: any) => { const r = await fetch('/api/outside', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(50000) }); return r.ok ? r.json() : { ok: false, error: "The outside world could not be reached." }; };
    const read = async (name: string, a: any, typed = ""): Promise<any> => {
      a = a || {};
      switch (name) {
        case "get_news": return outside({ kind: "news", words: a.keywords });
        case "get_medicine_facts": return outside({ kind: "medicine", generic: a.generic });
        case "get_exchange_rate": return outside({ kind: "rate", currency: a.currency });
        case "read_web_page": { const url = String(a.url || ""); return outside({ kind: "page", url, question: a.question, typedByUser: url.length > 10 && typed.includes(url.replace(/^https?:\/\//, "").replace(/\/$/, "")) }); }

        case "get_period_report": {
          if (!canSales) return denied("sales");
          const from = isDay(a.from) ? a.from : todayISO.slice(0, 8) + "01", to = isDay(a.to) ? a.to : todayISO;
          if (!isDay(a.from) || !isDay(a.to)) return { ok: false, error: "Give from and to as YYYY-MM-DD, for the period the user asked about." };
          if (from > to) return { ok: false, error: "The start is after the end." };
          const show = (x: string, y: string) => {
            const { profit, expenses, netProfit, purchases, newDue, dueCollected, ...p } = periodOf(getBooks(), x, y);
            return { from: x, to: y, ...p, ...(canDue ? { newDue, dueCollected } : {}), ...(canPurchase ? { purchases } : {}), ...(canExpense ? { expenses } : {}), ...(canProfit ? { profit, ...(canExpense ? { netProfit } : {}) } : {}) };
          };
          const main = show(from, to), own = isDay(a.compare_from) && isDay(a.compare_to) && a.compare_from <= a.compare_to;
          const { byHour: _h, byWeekday: _w, ...before } = own ? show(a.compare_from, a.compare_to) : show(daysBefore(from, main.days), daysBefore(from, 1));
          const oldest = getBooks().invoices.reduce((m: string, i: any) => { const d = recordDay(i); return d && d < m ? d : m; }, todayISO);
          return { ok: true, currency: sym, period: main, comparedWith: before, firstBillInRecords: oldest, ...(before.from < oldest ? { WARNING: `Records begin on ${oldest}: comparedWith is not a full period. Tell the user the comparison is not fair.` } : {}), note: "A period that includes today is not finished." };
        }

        case "get_reorder_plan": {
          if (!can("inventory")) return denied("the inventory");
          const cover = lim(a.cover_days, 15, 120), co = String(a.company || "").trim().toLowerCase();
          const all = reorderPlan(getBooks(), todayISO, cover, thr).filter(x => !co || String(x.med.supplier || "").toLowerCase().includes(co)), shown = all.slice(0, lim(a.limit, 30, 60));
          const by: Record<string, any[]> = {};
          shown.forEach(x => (by[x.med.supplier || "No company"] = by[x.med.supplier || "No company"] || []).push({ name: x.med.name, stock: x.med.stock, soldLast30Days: x.sold, daysLeft: x.daysLeft, orderPieces: x.order, ...(canProfit ? { cost: x.cost } : {}) }));
          return { ok: true, currency: sym, coverDays: cover, medicines: all.length, shown: shown.length, ...(canProfit ? { totalCost: r2(all.reduce((s, x) => s + x.cost, 0)) } : {}), byCompany: by, note: "Pieces, not boxes. Sorted by what runs out first. Medicines that did not sell in 30 days are left out." };
        }

        case "get_stuck_stock": {
          if (!can("inventory")) return denied("the inventory");
          const s = stuckStock(getBooks(), todayISO, lim(a.days, 60, 365));
          return { ok: true, currency: sym, days: s.days, medicines: s.items.length, ...(canProfit ? { moneyTiedUp: s.tied } : {}), items: s.items.slice(0, lim(a.limit, 25, 60)).map(x => ({ name: x.med.name, stock: x.med.stock, expire: x.med.expire, supplier: x.med.supplier, ...(canProfit ? { tied: x.tied } : {}) })) };
        }

        case "get_medicine_details": {
          if (!can("inventory")) return denied("the inventory");
          const med = aiResolveMed(a.ref, medicinesRef.current);
          if (!med) return { ok: false, error: "Unknown ref. Use search_medicines first." };
          const { purchases, sameGeneric, ...s } = medicineStory(getBooks(), med, todayISO);
          return { ok: true, currency: sym, medicine: medView(med), ...s, ...(canPurchase ? { lastPurchases: purchases.map((p: any) => ({ date: recordDay(p), company: p.companyName, pieces: p.quantity, unitPrice: r2(p.unitPrice) })) } : {}), sameGeneric: sameGeneric.slice(0, 12).map((m: any) => ({ name: m.name, stock: m.stock, price: m.price, expire: m.expire })) };
        }

        case "get_cash_box": {
          if (!can("cash_box")) return denied("the cash box");
          const from = isDay(a.from) ? a.from : todayISO, to = isDay(a.to) ? a.to : from > todayISO ? from : todayISO;
          const box = boxOf(getBooks().cash, from, to);
          if (!box) return { ok: true, notCounted: true, note: "Nobody has counted the box yet (or not before this day), so there is no B/F. Count the money on Day closing and save it once." };
          return { ok: true, currency: sym, from, to, broughtForward: box.bf, movements: box.lines, countingDifference: box.diff, carriedForward: box.cf, countingBeganOn: box.firstDay, countsAndMoves: box.entries.slice(0, 15).map((e: any) => ({ day: recordDay(e), type: e.type, direction: e.direction, amount: e.amount, counted: e.type === "CASH_COUNT" ? e.balance : undefined, difference: e.difference, note: e.note })) };
        }

        case "get_company_debts": {
          if (!isAdmin) return adminOnly();
          const q = String(a.query || "").trim().toLowerCase(), by = new Map<string, { company: string; owed: number; lastPurchase: string }>();
          getBooks().purchases.forEach((p: any) => { const k = String(p.companyName || "").trim().toLowerCase(); if (q && !k.includes(q)) return; const x = by.get(k) || { company: p.companyName, owed: 0, lastPurchase: "" }; x.owed += Number(p.due) || 0; const d = recordDay(p); if (d > x.lastPurchase) x.lastPurchase = d; by.set(k, x); });
          const list = [...by.values()].map(x => ({ ...x, owed: r2(x.owed) })).filter(x => x.owed > 0).sort((x, y) => y.owed - x.owed);
          return { ok: true, currency: sym, totalOwed: r2(list.reduce((s, x) => s + x.owed, 0)), companies: list.slice(0, 40) };
        }

        case "get_account_page": {
          const from = isDay(a.from) ? a.from : daysAgoISO(90), q = String(a.name || "").trim().toLowerCase(), b = getBooks();
          if (!q) return { ok: false, error: "A name is needed." };
          const company = a.kind === "company";
          if (company ? !isAdmin : !canDue) return company ? adminOnly() : denied("customer dues");
          const names: any[] = company ? [...new Map(b.purchases.map((p: any) => [String(p.companyName || "").trim().toLowerCase(), p.companyName])).values()] : b.dueList;
          const nameOf = (x: any) => String(company ? x : x.customerName || "").trim(), exact = names.filter(x => nameOf(x).toLowerCase() === q), found = exact.length ? exact : names.filter(x => nameOf(x).toLowerCase().includes(q));
          if (found.length !== 1) return { ok: false, error: found.length ? "Several match. Ask which one." : "Nobody with this name.", matches: found.slice(0, 10).map(x => company ? x : { customer: x.customerName, due: r2(x.totalDue) }) };
          const p = company ? companyPage(b, found[0], from) : customerPage(b, found[0], from);
          return { ok: true, currency: sym, name: nameOf(found[0]), from, broughtForward: p.bf, carriedForward: p.cf, entries: p.rows.length, rows: p.rows.slice(-40).map(x => ({ day: x.day, kind: x.kind, ref: x.ref || undefined, amount: x.amount, balance: x.balance, note: x.note })) };
        }

        case "get_overview": {
          const meds = medicinesRef.current;
          const out: any = {
            ok: true, shop: pharmacyName, today: todayISO, currency: sym, userRole: currentUserRole,
            database: DATA_ROOT === "madina_data" ? "LIVE shop data" : "TEST data (localhost) - not the live shop",
            inventory: {
              medicines: meds.length,
              outOfStock: meds.filter((m: any) => m.stock === 0).length,
              lowStock: meds.filter(lowM).length,
              expiredInStock: meds.filter((m: any) => m.stock > 0 && expiredM(m)).length,
              expiringIn90Days: meds.filter((m: any) => m.stock > 0 && expSoonM(m)).length,
              stockValueAtRetail: r2(meds.reduce((s: number, m: any) => s + (Number(m.price) || 0) * (Number(m.stock) || 0), 0)),
              ...(canProfit ? { stockValueAtCost: r2(meds.reduce((s: number, m: any) => s + (Number(m.buyPrice) || 0) * (Number(m.stock) || 0), 0)) } : {}),
            },
          };
          if (canSales) out.sales = { today: salesIn(todayISO, todayISO).summary, last7Days: salesIn(daysAgoISO(6), todayISO).summary, thisMonth: salesIn(todayISO.slice(0, 8) + "01", todayISO).summary };
          if (canDue) out.dues = { totalOutstanding: r2(dueList.reduce((s: number, d: any) => s + (Number(d.totalDue) || 0), 0)), customersWithDue: dueList.filter((d: any) => (Number(d.totalDue) || 0) > 0).length };
          if (canExpense) out.expensesThisMonth = r2(expenseList.filter((e: any) => looseDay(e.date || e.dateString) >= todayISO.slice(0, 8) + "01").reduce((s: number, e: any) => s + (Number(e.amount) || 0), 0));
          return out;
        }

        case "search_medicines": {
          if (!can("inventory")) return denied("the inventory");
          const q = String(a.query || "").trim().toLowerCase();
          const filter = String(a.filter || "all");
          let list = medicinesRef.current.filter((m: any) => {
            if (q && ![m.name, m.generic, m.category, m.supplier].some((x: any) => String(x || "").toLowerCase().includes(q))) return false;
            if (filter === "low_stock") return lowM(m);
            if (filter === "out_of_stock") return m.stock === 0;
            if (filter === "expired") return expiredM(m);
            if (filter === "expiring_soon") return expSoonM(m);
            return true;
          });
          if (filter === "low_stock") list = [...list].sort((x: any, y: any) => x.stock - y.stock);
          else if (filter === "expiring_soon" || filter === "expired") list = [...list].sort((x: any, y: any) => String(x.expire).localeCompare(String(y.expire)));
          else list = [...list].sort((x: any, y: any) => String(x.name).localeCompare(String(y.name)));
          const n = lim(a.limit, 25, 60);
          return { ok: true, total: list.length, shown: Math.min(n, list.length), items: list.slice(0, n).map(medView) };
        }

        case "get_sales": {
          if (!canSales) return denied("sales");
          const from = isDay(a.from) ? a.from : daysAgoISO(6);
          const to = isDay(a.to) ? a.to : todayISO;
          const { list, summary } = salesIn(from, to);
          const byDay: Record<string, { sales: number; invoices: number }> = {};
          const items: Record<string, { qty: number; revenue: number }> = {};
          const methods: Record<string, number> = {};
          let discount = 0, returned = 0;
          list.forEach((inv: any) => {
            const d = dayOfInvoice(inv);
            byDay[d] = byDay[d] || { sales: 0, invoices: 0 };
            byDay[d].sales += Number(inv.finalBill) || 0; byDay[d].invoices += 1;
            methods[inv.paymentMethod || "Unknown"] = (methods[inv.paymentMethod || "Unknown"] || 0) + (Number(inv.finalBill) || 0);
            discount += Number(inv.discount) || 0;
            if (inv.isReturned) returned++;
            (inv.items || []).forEach((it: any) => {
              const q = parseInt(it.qty) || 0;
              const row = (items[it.name] = items[it.name] || { qty: 0, revenue: 0 });
              row.qty += q; row.revenue += q * (Number(it.price) || 0);
            });
          });
          const out: any = {
            ok: true, from, to, currency: sym, ...summary, discountGiven: r2(discount), returnedInvoices: returned,
            byDay: Object.entries(byDay).sort(([x], [y]) => x.localeCompare(y)).map(([date, v]) => ({ date, sales: r2(v.sales), invoices: v.invoices })),
            bestSellers: Object.entries(items).sort(([, x], [, y]) => y.qty - x.qty).slice(0, 10).map(([name, v]) => ({ name, qty: v.qty, revenue: r2(v.revenue) })),
            byPaymentMethod: Object.fromEntries(Object.entries(methods).map(([k, v]) => [k, r2(v)])),
          };
          if (a.include_invoices) {
            out.invoices = [...list].sort((x: any, y: any) => String(y.timestamp).localeCompare(String(x.timestamp))).slice(0, lim(a.limit, 20, 50)).map((inv: any) => ({
              invoiceId: inv.invoiceId, date: dayOfInvoice(inv), customer: inv.customer, total: r2(inv.finalBill), paid: r2(inv.cashReceived), due: r2(inv.due),
              payment: inv.paymentMethod, returned: !!inv.isReturned, ...(canProfit ? { profit: r2(inv.profit) } : {}),
              items: (inv.items || []).slice(0, 12).map((it: any) => ({ name: it.name, qty: it.qty, price: it.price })),
            }));
          }
          return out;
        }

        case "get_dues": {
          if (!canDue) return denied("customer dues");
          const q = String(a.query || "").trim().toLowerCase();
          const list = dueList.filter((d: any) => (Number(d.totalDue) || 0) > 0 && (!q || String(d.customerName || "").toLowerCase().includes(q)))
            .sort((x: any, y: any) => (Number(y.totalDue) || 0) - (Number(x.totalDue) || 0));
          return {
            ok: true, currency: sym, customers: list.length, totalOutstanding: r2(list.reduce((s: number, d: any) => s + (Number(d.totalDue) || 0), 0)),
            list: list.slice(0, lim(a.limit, 25, 60)).map((d: any) => ({ customer: d.customerName, due: r2(d.totalDue), openInvoices: (d.invoices || []).length })),
          };
        }

        case "get_expenses": {
          if (!canExpense) return denied("expenses");
          const from = isDay(a.from) ? a.from : todayISO.slice(0, 8) + "01";
          const to = isDay(a.to) ? a.to : todayISO;
          const list = expenseList.filter((e: any) => inRange(looseDay(e.date || e.dateString), from, to));
          const byCat: Record<string, number> = {};
          list.forEach((e: any) => { byCat[e.category || "Other"] = (byCat[e.category || "Other"] || 0) + (Number(e.amount) || 0); });
          return {
            ok: true, from, to, currency: sym, count: list.length, total: r2(list.reduce((s: number, e: any) => s + (Number(e.amount) || 0), 0)),
            byCategory: Object.fromEntries(Object.entries(byCat).map(([k, v]) => [k, r2(v)])),
            recent: list.slice(0, lim(a.limit, 25, 60)).map((e: any) => ({ date: looseDay(e.date || e.dateString), category: e.category, amount: r2(e.amount), note: e.note, method: e.paymentMethod })),
          };
        }

        case "get_purchases": {
          if (!canPurchase) return denied("purchases");
          const from = isDay(a.from) ? a.from : daysAgoISO(29);
          const to = isDay(a.to) ? a.to : todayISO;
          const co = String(a.company || "").trim().toLowerCase();
          const list = purchaseList.filter((p: any) => inRange(looseDay(p.dateString), from, to) && (!co || String(p.companyName || "").toLowerCase().includes(co)));
          return {
            ok: true, from, to, currency: sym, rows: list.length,
            totalCost: r2(list.reduce((s: number, p: any) => s + (Number(p.totalCost) || 0), 0)),
            paid: r2(list.reduce((s: number, p: any) => s + (Number(p.paid) || 0), 0)),
            due: r2(list.reduce((s: number, p: any) => s + (Number(p.due) || 0), 0)),
            items: list.slice(0, lim(a.limit, 25, 60)).map((p: any) => ({ date: looseDay(p.dateString), company: p.companyName, medicine: p.medicineName, qty: p.quantity, totalCost: r2(p.totalCost), unitPrice: r2(p.unitPrice), expire: p.expireDate })),
          };
        }

        case "get_stock_movements": {
          if (!isAdmin) return adminOnly();
          const q = String(a.medicine || "").trim().toLowerCase();
          const list = stockMovements.filter((m: any) => !q || String(m.medicineName || "").toLowerCase().includes(q));
          return {
            ok: true, total: list.length,
            movements: list.slice(0, lim(a.limit, 25, 60)).map((m: any) => ({ when: String(m.timestamp || "").slice(0, 16).replace("T", " "), medicine: m.medicineName, type: m.type, direction: m.direction, qty: m.quantity, from: m.previousStock, to: m.resultingStock })),
          };
        }

        case "get_audit_log": {
          if (!isAdmin) return adminOnly();
          return {
            ok: true, total: auditLog.length,
            entries: auditLog.slice(0, lim(a.limit, 20, 50)).map((e: any) => ({ when: String(e.timestamp || "").slice(0, 16).replace("T", " "), action: e.action, record: e.affectedRecord, note: e.note, by: e.userRole })),
          };
        }

        case "run_health_check": {
          if (!isAdmin) return adminOnly();
          const out: any = { ok: true, inventoryIssues: inventoryChecks() };
          reconReportRef.current = null;
          try { await runReconciliation(); } catch { /* reported below */ }
          const rep = reconReportRef.current;
          if (rep && !rep.error) {
            out.accounting = {
              errors: rep.issueCount, warnings: rep.warningCount, cashBalanceOk: rep.cashBalanceOk, dueBalanceOk: rep.dueBalanceOk,
              issues: (rep.issues || []).slice(0, 25).map((i: any) => ({ severity: i.severity, category: i.category, description: String(i.description || "").slice(0, 220) })),
              note: "Accounting issues cannot be fixed by editing medicines. run_auto_fix repairs duplicate ledger entries, missing payment records and total sales/profit.",
            };
          } else {
            out.accounting = { unavailable: true, note: "The accounting check could not run (check the internet connection)." };
          }
          return out;
        }
      }
      return { ok: false, error: `Unknown tool: ${name}` };
    };

    // ---------- WRITE tools ----------
    const EDITABLE = ["name", "generic", "category", "stock", "buyPrice", "price", "expire", "supplier", "rack", "lowStockAlert"];
    const INT_FIELDS = ["stock", "lowStockAlert"];
    const NUM_FIELDS = ["buyPrice", "price"];

    const planUpdate = (args: any): { ok: false; error: string } | { ok: true; plan: { id: any; name: string; fields: Record<string, any>; diffs: { field: string; from: any; to: any }[] }[] } => {
      const list: any[] = Array.isArray(args?.changes) ? args.changes : [];
      if (!list.length) return { ok: false, error: "No changes were given." };
      if (list.length > 40) return { ok: false, error: "At most 40 medicines can be changed in one action." };
      const meds = medicinesRef.current;
      const seen = new Set<any>();
      const plan: any[] = [];
      for (const ch of list) {
        const med = aiResolveMed(ch?.ref ?? ch?.id, meds);
        if (!med) return { ok: false, error: `Unknown medicine "${ch?.ref ?? ch?.id}". Use search_medicines first and pass the ref it returns.` };
        if (seen.has(med.id)) return { ok: false, error: `${med.name} appears twice in the same action.` };
        seen.add(med.id);
        const fields: Record<string, any> = {};
        const diffs: { field: string; from: any; to: any }[] = [];
        for (const f of EDITABLE) {
          if (ch[f] === undefined || ch[f] === null) continue;
          let v: any = ch[f];
          if (INT_FIELDS.includes(f) || NUM_FIELDS.includes(f)) {
            v = Number(v);
            if (!Number.isFinite(v) || v < 0) return { ok: false, error: `Invalid ${f} for ${med.name}.` };
            v = INT_FIELDS.includes(f) ? Math.round(v) : r2(v);
          } else {
            v = String(v).trim().slice(0, 120);
            if (f === "name" && !v) return { ok: false, error: `Name cannot be empty (${med.name}).` };
            if (f === "expire" && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || isNaN(new Date(v).getTime()))) return { ok: false, error: `expire must be a real date like 2027-08-31 (${med.name}).` };
          }
          if (v !== med[f]) { fields[f] = v; diffs.push({ field: f, from: med[f], to: v }); }
        }
        if (diffs.length) plan.push({ id: med.id, name: med.name, fields, diffs });
      }
      if (!plan.length) return { ok: false, error: "Nothing would change - the values are already the same." };
      return { ok: true, plan };
    };

    const FIELD_LABEL: Record<string, [string, string]> = {
      name: ["Name", "নাম"], generic: ["Generic", "জেনেরিক"], category: ["Category", "ক্যাটাগরি"], stock: ["Stock", "স্টক"],
      buyPrice: ["Buy price", "ক্রয় মূল্য"], price: ["Price", "বিক্রয় মূল্য"], expire: ["Expiry", "মেয়াদ"], supplier: ["Supplier", "সাপ্লায়ার"],
      rack: ["Rack", "র‍্যাক"], lowStockAlert: ["Low-stock alert", "লো-স্টক সীমা"],
    };
    const show = (v: any) => (v === undefined || v === null || v === "" ? "—" : String(v));

    const preview = (name: string, args: any) => {
      if (name === "update_medicines") {
        const p = planUpdate(args);
        if (!p.ok) return { ok: false, error: p.error };
        const rows = p.plan.slice(0, 40).map(x => ({
          label: x.name,
          lines: x.diffs.map(d => `${t(FIELD_LABEL[d.field][0], FIELD_LABEL[d.field][1])}: ${show(d.from)} → ${show(d.to)}`),
        }));
        return { ok: true, title: t(`Update ${p.plan.length} medicine${p.plan.length > 1 ? "s" : ""}`, `${p.plan.length}টি ওষুধ আপডেট`), rows };
      }
      if (name === "run_auto_fix") {
        return {
          ok: true,
          title: t("Run the built-in data repair", "অ্যাপের ডেটা রিপেয়ার চালান"),
          rows: [{
            label: t("What it does", "কী করে"),
            lines: [
              t("Removes duplicate ledger entries", "ডুপ্লিকেট লেজার এন্ট্রি সরায়"),
              t("Rebuilds missing payment records", "বাদ পড়া পেমেন্ট রেকর্ড তৈরি করে"),
              t("Fixes double-counted cash and recomputes total sales/profit", "দুইবার ধরা ক্যাশ ঠিক করে, মোট বিক্রয়/লাভ নতুন করে হিসাব করে"),
              t("A backup is saved first", "আগে ব্যাকআপ সেভ হয়"),
            ],
          }],
        };
      }
      return { ok: false, error: `Unknown action: ${name}` };
    };

    const apply = async (name: string, args: any): Promise<any> => {
      if (!isAdmin) return adminOnly();

      if (name === "update_medicines") {
        const p = planUpdate(args);
        if (!p.ok) return { ok: false, error: p.error };
        const plan = p.plan;
        const stockChanges = plan.filter(x => "stock" in x.fields).length;
        const note = String(args?.reason || "Changed via AI assistant").slice(0, 200);
        dispatch(makeOp('editMedicines', {
          note, edits: plan.map(x => {
            const { stock, ...fields } = x.fields;
            return { id: x.id, fields, stockDelta: stock === undefined ? 0 : stock - (medicinesRef.current.find(m => m.id === x.id)?.stock ?? 0) };
          }),
        }));
        dispatch(makeOp('audit', auditEntry({
          action: "AI_UPDATE_MEDICINES",
          affectedRecord: plan.map(x => x.name).join(", ").slice(0, 300),
          previousValue: plan.map(x => ({ id: x.id, name: x.name, ...Object.fromEntries(x.diffs.map(d => [d.field, d.from])) })),
          newValue: plan.map(x => ({ id: x.id, name: x.name, ...x.fields })), note,
        })));
        return { ok: true, updated: plan.length, stockAdjustmentsRecorded: stockChanges, details: plan.map(x => ({ name: x.name, changes: x.diffs })) };
      }

      if (name === "run_auto_fix") {
        autoFixReasonRef.current = "";
        const done = await autoFixAndCheck();
        if (!done) {
          const why = String(autoFixReasonRef.current || "");
          let msg = t("The repair could not run. Nothing was changed.", "রিপেয়ার চালানো যায়নি। কিছুই বদলায়নি।");
          if (why === "CART_NOT_EMPTY") msg = t("The POS cart has items. Finish or clear the sale, then try again. Nothing was changed.", "POS কার্টে পণ্য আছে। বিক্রি শেষ করুন বা কার্ট খালি করুন, তারপর আবার চেষ্টা করুন। কিছুই বদলায়নি।");
          else if (why === "ANOTHER_REPAIR_RUNNING") msg = t("Another check/repair is already running. Wait a minute and try again. Nothing was changed.", "আরেকটা চেক/রিপেয়ার চলছে। এক মিনিট পরে আবার চেষ্টা করুন। কিছুই বদলায়নি।");
          else if (why.startsWith("FETCH_FAILED:")) msg = t(`The repair needs data that is missing or could not be read (${why.slice(13).replace("madina_v7_", "")}). On a new or test database this is normal. Nothing was changed.`, `রিপেয়ারের জন্য দরকারি ডেটা নেই বা পড়া যায়নি (${why.slice(13).replace("madina_v7_", "")})। নতুন বা টেস্ট ডেটাবেসে এটা স্বাভাবিক। কিছুই বদলায়নি।`);
          else if (why.startsWith("FETCH_MALFORMED:")) msg = t(`Some stored data (${why.slice(16).replace("madina_v7_", "")}) is unreadable, so the repair stopped. Nothing was changed.`, `সংরক্ষিত কিছু ডেটা (${why.slice(16).replace("madina_v7_", "")}) পড়া যাচ্ছে না, তাই রিপেয়ার থেমেছে। কিছুই বদলায়নি।`);
          else if (why === "BACKUP_FAILED") msg = t("The safety backup could not be saved, so the repair stopped. Nothing was changed.", "সেফটি ব্যাকআপ সেভ হয়নি, তাই রিপেয়ার থেমেছে। কিছুই বদলায়নি।");
          else if (why === "SAVE_FAILED") msg = t("Saving the repaired data did not complete. Run the health check again to see the current state.", "ঠিক করা ডেটা সেভ সম্পূর্ণ হয়নি। এখনকার অবস্থা দেখতে আবার হেলথ চেক চালান।");
          return { ok: false, error: msg, reason: why || undefined };
        }
        return { ok: true, fixed: done, note: done.length ? "Repairs applied and a backup was saved." : "Nothing needed fixing." };
      }
      return { ok: false, error: `Unknown action: ${name}` };
    };

    const LABELS: Record<string, [string, string]> = {
      get_overview: ["Checking the shop overview", "দোকানের সারাংশ দেখছি"],
      search_medicines: ["Looking through the inventory", "ইনভেন্টরি দেখছি"],
      get_sales: ["Reading sales", "বিক্রয় দেখছি"],
      get_dues: ["Reading customer dues", "বাকির তালিকা দেখছি"],
      get_expenses: ["Reading expenses", "খরচ দেখছি"],
      get_purchases: ["Reading purchases", "ক্রয় দেখছি"],
      get_stock_movements: ["Reading the stock ledger", "স্টক লেজার দেখছি"],
      get_audit_log: ["Reading the audit log", "অডিট লগ দেখছি"],
      get_period_report: ["Working out the period", "সময়ের হিসাব করছি"],
      get_reorder_plan: ["Working out what to order", "কী অর্ডার করতে হবে দেখছি"],
      get_stuck_stock: ["Looking for stock that does not sell", "কোন ওষুধ চলছে না দেখছি"],
      get_medicine_details: ["Looking at this medicine", "ওষুধটির হিসাব দেখছি"],
      get_cash_box: ["Looking at the cash box", "ক্যাশ বাক্স দেখছি"],
      get_company_debts: ["Reading company debts", "কোম্পানির দেনা দেখছি"],
      get_account_page: ["Opening the account page", "হিসাবের খাতা দেখছি"],
      get_news: ["Reading the newspapers", "পত্রিকার খবর দেখছি"],
      get_medicine_facts: ["Looking up the medicine", "ওষুধের তথ্য খুঁজছি"],
      get_exchange_rate: ["Looking up the exchange rate", "টাকার রেট দেখছি"],
      read_web_page: ["Opening a web page", "ওয়েব পেজ পড়ছি"],
      run_health_check: ["Checking your data for problems", "ডেটায় সমস্যা খুঁজছি"],
    };

    return {
      canWrite: isAdmin,
      isWrite: (name: string) => name === "update_medicines" || name === "run_auto_fix",
      label: (name: string, _args: any) => { const l = LABELS[name]; return l ? t(l[0], l[1]) : name; },
      read, preview, apply,
    } as AiToolbox;
  };
  aiToolsRef.current = buildAiTools();
  return {
    boxCount, boxMove, boxRemove, cashLedger, paymentLedger, stockMovements,
    billPhoto, setBillPhoto, addBillToPurchase, pBillNo, setPBillNo, bdMedicineCompanies, historyReady, rxJob, rxHere, setRxHere, closeRx, rxPhoto, setRxPhoto, addManyToCart, openNewDue, dueAdd, setDueAdd, dueAddAmount, setDueAddAmount, dueAddNote, setDueAddNote, handleAddDue, isDarkMode, t, filteredMedicines, cart, setSearchTerm, selectedCategory, setSelectedCategory, posDisplayedMedicines, addToCart, currencySymbol, activeThreshold, searchTerm, setShowCustomerPanel, selectedExistingDue, customerName, showCustomerPanel, setCustomerName, setShowCustomerSuggestions, setSelectedExistingDue, customerNameSuggestions, dueList, setCustomerPhone, customerPhone, setShowPhoneSuggestions, customerPhoneSuggestions, handleQuantityChange, removeFromCart, checkShouldRenderTabOption, discountType, setDiscountType, discountValue, setDiscountValue, currentSubTotal, activeDiscountAmount, vatPercentage, calculatedVatAmount, creditUsed, currentPayable, handleCheckoutIntent, computedDailySalesAmount, weeklySalesData, computedMonthlySalesAmount, computedYearlySalesAmount, computedYearlyPurchaseAmount, computedYearlyProfitAmount, invoices, computedDailyProfitAmount, computedMonthlyProfitAmount, computedDailyDueCollection, computedMonthlyDueCollection, computedDailyDue, computedMonthlyDue, computedDailyPurchaseAmount, totalStockValue, lowStockMedicines, stockOutMedicines, expiredMedicines, expiringSoonMedicines, countStockByCategory, language, aiToolsRef, currentUserRole, pagedMedicines, invPage, INV_PAGE_SIZE, editingId, editFormData, handleEditFormChange, saveEditedMedicine, closeEdit, setEditingId, startEditing, deleteMedicine, invTotalPages, setInvPage, suggestionRef, pCompanyName, handleCompanyInputChange, showSuggestions, companySuggestions, setPCompanyName, setShowSuggestions, deleteCompanySuggestion, addItemToPurchaseCart, medicineSuggestRef, pMedicineName, handleMedicineNameInputChange, showMedicineSuggestions, pMedicineSuggestions, setPMedicineName, setPUnitPriceBox, setPRetailPrice, setPCategory, setShowMedicineSuggestions, deleteMedicineNameSuggestion, pCategory, pGenericName, setPGenericName, pBatchNo, setPBatchNo, pQuantity, handleQuantityInputChange, pUnitPriceBox, handleUnitPriceInputChange, pTotalCost, handleTotalCostInputChange, pRetailPrice, pExpireDate, setPExpireDate, pRackLocation, setPRackLocation, pLowStockAlert, setPLowStockAlert, lowStockThreshold, purchaseCart, removeItemFromPurchaseCart, bulkCartTotalCost, pAmountPaid, setPAmountPaid, paidFromDrawer, setPaidFromDrawer, bulkCartCalculatedDue, handleBulkPurchaseMasterSubmit, grandTotalPurchaseCost, grandTotalPurchaseDue, purchaseList, handleSaveNewProduct, npCompanyRef, npCompanyName, handleNpCompanyChange, showNpCompanySuggestions, npCompanySuggestions, setNpCompanyName, setShowNpCompanySuggestions, npMedRef, npMedicineName, handleNpMedNameChange, showNpMedSuggestions, npMedSuggestions, handleNpMedSelect, npGenericName, setNpGenericName, npCategory, setNpCategory, npBuyPrice, setNpBuyPrice, npSalePrice, setNpSalePrice, setNpMedicineName, navigateTab, playSound, addToast, setSelectedVoucher, selectedVoucher, pharmacyLogo, pharmacyName, pharmacySlogan, pharmacyAddress, posPrintPurchaseVoucher, companyPurchaseSearch, companyPurchaseSummary, posPrintReport, setCompanyPurchaseSearch, setSupplierPay, setSupplierPayAmount, openEdit, searchInvoiceQuery, setSearchInvoiceQuery, pagedInvoices, viewInvoiceLog, setLastInvoice, setShowReceipt, posPrintInvoice, openReturnInterface, deleteInvoice, filteredInvoices, INVOICE_PAGE_SIZE, invoicePage, invoiceTotalPages, setInvoicePage, totalDueFromCustomers, dueSearch, setDueSearch, setDuePaymentModal, setDuePayAmount, monthlyDueMonth, setMonthlyDueMonth, monthlyDueSearch, setMonthlyDueSearch, dueCollectionLog, dueCollectionSearch, setDueCollectionSearch, expenseList, expenseFilter, editingExpenseId, expenseCategory, setExpenseCategory, EXPENSE_PRESET_CATEGORIES, expenseCustomCategory, setExpenseCustomCategory, expenseAmount, setExpenseAmount, expensePaymentMethod, setExpensePaymentMethod, expenseNote, setExpenseNote, resetExpenseForm, handleSaveExpense, setExpenseFilter, startEditExpense, deleteExpenseEntry, medicines, totalStockRetailValue, computedDailyCashInHand, posShopHeader, computedDailyBkash, computedDailyDiscount, computedDailyExpense, posShopFooter, posPrint, drawerToday, dailyReportDate, setDailyReportDate, monthlyReportMonth, setMonthlyReportMonth, settingsName, setSettingsName, settingsSlogan, setSettingsSlogan, settingsAddress, setSettingsAddress, settingsLogo, setSettingsLogo, handleSaveWebsiteConfig, handleUpdateAdvancedConfig, receiptFooterMsg, handleSetTheme, themeMode, handleLanguageChange, toggleSystemLock, systemLocked, creatorNoticeInput, setCreatorNoticeInput, creatorNotice, setCreatorNotice, saveCreatorNotice, isCredentialsFormUnlocked, handleVerifyCurrentPassword, currentPassCheck, setCurrentPassCheck, credentialsUnlockError, setCredentialsUnlockError, handleSaveAllCredentialsCombined, newUsernameInput, setNewUsernameInput, newPasswordInput, setNewPasswordInput, newStaffUsernameInput, setNewStaffUsernameInput, newStaffPasswordInput, setNewStaffPasswordInput, newTelegramBotTokenInput, setNewTelegramBotTokenInput, newTelegramChatIdInput, setNewTelegramChatIdInput, setIsCredentialsFormUnlocked, lastBackupTime, handleDownloadBackup, isBackingUp, handleFirebaseBackup, restoreFileRef, isRestoring, handleRestoreFromFile, resetDatabase, staffVisibleModules, toggleStaffPermissionField, auditLog, setShowConfirmModal, calculatorInput, setCalculatorInput, setCashReceived, setInvoiceDue, paymentMethod, setPaymentMethod, invoiceDue, executeFinalCheckout, setShowReturnModal, setSelectedInvoiceForReturn, selectedInvoiceForReturn, returnItemsQuantities, handleReturnItemQtyChange, returnActionType, setReturnActionType, returnReason, setReturnReason, processInvoiceMedicineReturn, triggerPrintReceipt, lastInvoice, duePaymentModal, duePayAmount, handleDuePayment, supplierPay, supplierPayAmount, handleSupplierPayment, forgotStep, handleLogoSecretTap, logoTapCount, showForgotPass, loginRole, setLoginRole, loginShake, loginUsername, setLoginUsername, handleLogin, setShowForgotPass, setForgotStep, setForgotError, setForgotCodeInput, setForgotNewUsername, setForgotNewPass, showLoginPass, loginPassword, setLoginPassword, setShowLoginPass, loginError, loginLoading, forgotError, handleSendResetCode, forgotSending, forgotCodeInput, handleVerifyResetCode, forgotNewUsername, forgotNewPass, handleResetCredentials, isLoggedIn, loadFailed, isMounted, handleLogout, toastQueue, showSuccessAlert, setShowSuccessAlert, syncStatus, handleToggleTheme, activeTab, openGroups, toggleGroup, mobileMenuOpen, setMobileMenuOpen, showConfirmModal, showReturnModal, showReceipt,
  };
}
export type Shop = ReturnType<typeof useShop>;
