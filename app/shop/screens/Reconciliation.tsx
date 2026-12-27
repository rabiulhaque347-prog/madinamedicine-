"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { More } from '../shared';
import type { Shop } from '../useShop';

export default function Reconciliation({ shop }: { shop: Shop }) {
  const { reconReport, reconTab, computeEOD, reconDate, isDarkMode, t, currencySymbol, fixDuplicateInvoices, navigateTab, autoFixAndCheck, reconRunning, autoFixed, setReconTab, setReconDate, auditLog } = shop;
  const eod = reconReport && reconTab === 'eod' ? computeEOD(reconDate, reconReport) : null;
  const severityColor = (s: string) =>
    s === 'ERROR' ? 'text-red-500' : s === 'WARNING' ? 'text-amber-500' : 'text-emerald-500';
  const severityBg = (s: string) =>
    `${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'} border-l-4 ${s === 'ERROR' ? '!border-l-red-500' : s === 'WARNING' ? '!border-l-amber-500' : '!border-l-emerald-500'}`;

  const Row = ({ label, value, highlight, mono }: { label: string; value: any; highlight?: boolean; mono?: boolean }) => (
    <div className={`flex justify-between items-center py-2 text-sm border-b border-slate-100 dark:border-slate-700/30 ${highlight ? 'font-semibold' : 'font-semibold'}`}>
      <span className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>{label}</span>
      <span className={`${mono ? 'font-mono' : ''} ${highlight ? 'text-indigo-500' : ''}`}>{value}</span>
    </div>
  );

  const tabs: { id: typeof reconTab; label: string; icon: string }[] = [
    { id: 'summary', label: t('Summary', 'সারসংক্ষেপ'), icon: '📋' },
    { id: 'eod', label: t('End of Day', 'দিন শেষ'), icon: '🌙' },
    { id: 'sales', label: t('Sales', 'বিক্রয়'), icon: '💰' },
    { id: 'cash', label: t('Cash', 'নগদ'), icon: '🏦' },
    { id: 'due', label: t('Due', 'বাকি'), icon: '💳' },
    { id: 'stock', label: t('Stock', 'স্টক'), icon: '📦' },
    { id: 'profit', label: t('Profit', 'লাভ'), icon: '📈' },
    { id: 'purchase', label: t('Purchase', 'ক্রয়'), icon: '🛒' },
    { id: 'return', label: t('Return', 'ফেরত'), icon: '🔄' },
    { id: 'expense', label: t('Expense', 'খরচ'), icon: '💸' },
    { id: 'audit', label: t('Audit Log', 'অডিট লগ'), icon: '📜' },
  ];

  const filteredIssues = (category: string) =>
    reconReport?.issues?.filter((i: any) => i.category === category) ?? [];

  // [মিল, শিরোনাম, মানে, করণীয়, কোন অপশনে]
  const guides: [RegExp, string, string, string[], string][] = [
    [/Duplicate invoiceId/, 'একই রশিদ নম্বর একাধিকবার', 'দুটি রশিদে একই নম্বর পড়েছে।', ['নিচের "ঠিক করে দিন" বাটন চাপুন।', 'তারপর Invoices-এ রশিদগুলো দেখে নিন।'], 'invoices'],
    [/orphan movements/, 'স্টকের এন্ট্রির মূল রশিদ নেই', 'স্টক বদলেছে, কিন্তু সেই বিক্রয় বা ক্রয়ের রেকর্ড পাওয়া যায়নি।', ['নিচের তালিকার ওষুধগুলো তাকে গুনুন।', 'সংখ্যা ভুল হলে Inventory-তে ওষুধটি Edit করে সঠিক স্টক দিন।', 'সংখ্যা ঠিক থাকলে কিছু করতে হবে না; পুরনো এন্ট্রি বলে লেখাটি থেকে যাবে।'], 'inventory'],
    [/stock mismatch|negative stock/, 'স্টক মিলছে না', 'সফটওয়্যারের স্টক লেনদেনের হিসাবের সাথে মেলে না।', ['তাকের ওষুধ গুনুন।', 'Inventory-তে Edit চেপে সঠিক সংখ্যা Save করুন।'], 'inventory'],
    [/Due balance|due collection/i, 'বাকির হিসাব মিলছে না', 'রশিদের বাকি আর Due List-এর মোট এক নয়।', ['Due List খুলুন।', 'প্রতিটি কাস্টমারের বাকি আপনার খাতার সাথে মিলান।'], 'due_list'],
    [/purchase/i, 'ক্রয়ের স্টক রেকর্ড নেই', 'ক্রয় লেখা আছে, স্টকে ওঠার প্রমাণ নেই।', ['Purchase History দেখুন।', 'ওই ওষুধ গুনে Inventory-তে মিলান।'], 'purchase_history'],
    [/return|refund/i, 'ফেরতের রেকর্ড অসম্পূর্ণ', 'ফেরত নেওয়া হয়েছে, কিন্তু পুরো হিসাব লেখা হয়নি।', ['Invoices-এ রশিদটি খুলুন।', 'কাস্টমার টাকা পেয়েছে কিনা নিশ্চিত করুন।'], 'invoices'],
    [/expense/i, 'খরচ আর ক্যাশ খাতা মিলছে না', 'খরচের তালিকা ও ক্যাশ খাতায় পার্থক্য আছে।', ['Expense অপশন খুলুন।', 'ভুল বা বাদ পড়া খরচ ঠিক করুন।'], 'expense_tracker'],
    [/profit/i, 'লাভ অস্বাভাবিক', 'দাম ভুল থাকতে পারে বা কম দামে বিক্রয় হয়েছে।', ['Inventory-তে ওষুধের ক্রয় ও বিক্রয় মূল্য দেখুন।'], 'inventory'],
    [/./, 'রশিদের রেকর্ড অসম্পূর্ণ', 'কোনো রশিদ বা পেমেন্টের তথ্য বাদ আছে।', ['Invoices-এ নিচের রশিদগুলো দেখুন।', 'পুরনো রশিদ হলে এবং টাকা ঠিক থাকলে কিছু করতে হবে না।'], 'invoices'],
  ];
  const tabName: Record<string, string> = { invoices: 'Invoices', inventory: 'Inventory', due_list: 'Due List', purchase_history: 'Purchase History', expense_tracker: 'Expense' };
  // কোন রেকর্ডে সমস্যা তা সহজ ভাষায়
  const billsById = new Map<string, any[]>();
  for (const bill of reconReport?.invoicesList ?? []) {
    const same = billsById.get(bill.invoiceId);
    if (same) same.push(bill); else billsById.set(bill.invoiceId, [bill]);
  }
  const affected = (d: any): string[] => {
    const invLine = (id: string) => {
      const found = billsById.get(id) ?? [];
      return found.length ? found.map((x: any) => `${id} · ${x.customer} · ${x.dateString} · ${currencySymbol}${x.finalBill}`) : [String(id)];
    };
    if (d?.records) return d.records.map((m: any) => `${m.medicineName} · ${m.type} ${m.quantity} টি · ${m.dateString}`);
    if (d?.medicines) return d.medicines.map((m: any) => `${m.name}: হিসাবে ${m.expectedStock}, আছে ${m.actualStock}`);
    if (d?.transactions) return d.transactions.flatMap((x: any) => invLine(x.invoiceId));
    return Array.from(new Set<string>(d?.invoiceIds ?? d?.ids ?? [])).flatMap(invLine);
  };
  const panel = `rounded-2xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`;
  const muted = isDarkMode ? 'text-slate-400' : 'text-slate-500';
  const money = (n: number) => `${currencySymbol}${(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  const problems = (reconReport?.issues ?? []).filter((i: any) => i.severity !== 'INFO')
    .sort((a: any, b: any) => a.severity.localeCompare(b.severity));
  const downloadCsv = () => {
    const rows = [['Severity', 'Category', 'Problem', 'Detail'], ...problems.map((i: any) => [i.severity, i.category, i.description, JSON.stringify(i.detail ?? '')])];
    const csv = '\uFEFF' + rows.map(r => r.map((c: any) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    link.download = `audit-${reconDate}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const IssueList = ({ issues }: { issues: any[] }) => {
    const list = issues.filter(i => i.severity !== 'INFO');
    return (
      <div className="flex flex-col gap-3 mt-3">
        {list.length === 0 && <div className="text-emerald-500 font-semibold text-sm text-center py-4">✅ এখানে কোনো সমস্যা নেই</div>}
        {list.map((issue: any, idx: number) => {
          const [, title, meaning, steps, tab] = guides.find(g => g[0].test(issue.description))!;
          const rows = affected(issue.detail);
          return (
            <div key={idx} className={`rounded-xl border p-4 text-sm ${severityBg(issue.severity)}`}>
              <div className={`text-base font-semibold ${severityColor(issue.severity)}`}>{title}</div>
              <p className={`mt-1 ${muted}`}>{meaning}</p>
              <ol className="list-decimal pl-5 mt-2 space-y-1 font-medium">{steps.map(x => <li key={x}>{x}</li>)}</ol>
              {rows.length > 0 && (
                <ul className={`mt-3 max-h-40 overflow-auto rounded-lg p-2 space-y-1 ${isDarkMode ? 'bg-slate-900/60' : 'bg-slate-50'}`}>
                  {rows.slice(0, 50).map((r, n) => <li key={n}>{r}</li>)}
                </ul>
              )}
              <div className="flex gap-2 flex-wrap mt-3">
                {/Duplicate invoiceId/.test(issue.description) && (
                  <button onClick={fixDuplicateInvoices} className="px-4 py-2 rounded-full bg-indigo-600 text-white font-semibold">ঠিক করে দিন</button>
                )}
                <button onClick={() => navigateTab(tab)} className="px-4 py-2 rounded-full border font-semibold">{tabName[tab]} খুলুন →</button>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-5 w-full max-w-5xl mx-auto">
      {/* Header */}
      <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h3 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              {t('Account Check (Reconciliation)', 'হিসাব মিলান')}
            </h3>
            <p className={`text-sm mt-1 font-semibold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {t('Checks that sales, cash, due and stock agree. Safe errors are fixed automatically.', 'বিক্রয়, টাকা, বাকি ও স্টকের হিসাব মিলছে কিনা দেখে। নিশ্চিত ভুলগুলো নিজে ঠিক করে।')}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {reconReport && (
              <div className="flex gap-2 text-sm font-semibold">
                {reconReport.issueCount > 0 && <span className="bg-red-500 text-white px-2.5 py-1 rounded-xl">{reconReport.issueCount} {t('Errors', 'ত্রুটি')}</span>}
                {reconReport.warningCount > 0 && <span className="bg-amber-500 text-white px-2.5 py-1 rounded-xl">{reconReport.warningCount} {t('Warnings', 'সতর্কতা')}</span>}
                {reconReport.issueCount === 0 && reconReport.warningCount === 0 && <span className="bg-emerald-500 text-white px-2.5 py-1 rounded-xl">✅ {t('Clean', 'পরিষ্কার')}</span>}
              </div>
            )}
            <button
              onClick={autoFixAndCheck}
              disabled={reconRunning}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-full transition disabled:opacity-60 text-sm"
            >
              {reconRunning ? `⏳ ${t('Running...', 'চলছে...')}` : t('Check Now', 'হিসাব মিলান')}
            </button>
          </div>
        </div>
        {reconReport?.runAt && (
          <p className={`text-sm mt-2 font-mono ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            {t('Last run:', 'শেষ চালানো:')} {new Date(reconReport.runAt).toLocaleString()}
          </p>
        )}
        {reconReport?.error && (
          <div className="mt-3 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-sm font-bold">
            ❌ {t('Reconciliation failed:', 'সমন্বয় ব্যর্থ:')} {reconReport.error}
          </div>
        )}
      </div>

      {!reconReport && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            ['1', t('Press Check Now', '"হিসাব মিলান" চাপুন'), t('Do it once a day before closing.', 'প্রতিদিন দোকান বন্ধের আগে একবার।')],
            ['2', t('Read the result', 'ফলাফল দেখুন'), t('Green is fine. Red needs action.', 'সবুজ মানে ঠিক, লাল মানে সমস্যা।')],
            ['3', t('Fix in that module', 'সমস্যা ঠিক করুন'), t('Follow the 👉 line, then check again.', '👉 লেখা অনুযায়ী ঠিক করে আবার মিলান।')],
          ].map(([n, head, text]) => (
            <div key={n} className={`${panel} p-4`}>
              <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-500 font-semibold flex items-center justify-center mb-2">{n}</div>
              <div className="font-semibold text-sm">{head}</div>
              <div className={`text-sm mt-1 ${muted}`}>{text}</div>
            </div>
          ))}
        </div>
      )}

      {autoFixed.length > 0 && (
        <div className={`rounded-2xl border p-4 text-sm ${severityBg('INFO')}`}>
          <div className="font-semibold">🔧 {t('Fixed automatically', 'নিজে নিজে ঠিক করা হয়েছে')}</div>
          {autoFixed.map(f => <div key={f} className="mt-1">✅ {f}</div>)}
        </div>
      )}

      {reconReport && !reconReport.error && (
        <div className={`rounded-2xl border p-4 flex items-center justify-between flex-wrap gap-3 ${severityBg(reconReport.issueCount ? 'ERROR' : reconReport.warningCount ? 'WARNING' : 'INFO')}`}>
          <div className="text-lg font-semibold">
            {problems.length === 0 ? `✅ ${t('All accounts match', 'সব হিসাব ঠিক আছে')}` : `⚠️ ${problems.length} ${t('things need attention', 'টি বিষয় দেখা দরকার')}`}
          </div>
          {problems.length > 0 && <button onClick={downloadCsv} className="px-4 py-2 rounded-xl border border-current text-sm font-bold">⬇️ {t('Download list', 'তালিকা ডাউনলোড')}</button>}
        </div>
      )}

      {reconReport && !reconReport.error && (
        <>
          {/* Sub-tab navigation */}
          <div className={`flex gap-1 overflow-x-auto border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setReconTab(tab.id)}
                className={`shrink-0 px-3 py-2.5 -mb-px border-b-2 text-sm font-semibold transition-colors ${reconTab === tab.id ? 'border-indigo-600 text-indigo-500' : `border-transparent ${muted}`}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* SUMMARY TAB */}
          {reconTab === 'summary' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  [t('Total sales', 'মোট বিক্রয়'), reconReport.salesRevenue],
                  [t('Total profit', 'মোট লাভ'), reconReport.salesProfit],
                  [t('Net cash', 'হাতে থাকা নিট টাকা'), reconReport.ledgerNetCash],
                  [t('Customers owe', 'কাস্টমারের বাকি'), reconReport.dueListTotal],
                ].map(([label, val]: any) => (
                  <div key={label} className={`${panel} p-4`}>
                    <div className={`text-sm font-semibold ${muted}`}>{label}</div>
                    <div className="text-2xl font-bold tracking-tight font-mono mt-1 break-all">{money(val)}</div>
                  </div>
                ))}
              </div>
              <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {([
                  [t('Cash', 'টাকার হিসাব'), reconReport.cashBalanceOk, 'cash'],
                  [t('Due', 'বাকির হিসাব'), reconReport.dueBalanceOk, 'due'],
                  [t('Stock', 'স্টকের হিসাব'), reconReport.stockIssues.length === 0, 'stock'],
                ] as const).map(([label, ok, id]) => (
                  <button key={id} onClick={() => setReconTab(id)} className={`rounded-2xl border p-4 text-left ${severityBg(ok ? 'INFO' : 'WARNING')}`}>
                    <div className="font-semibold"><span className={`inline-block w-2 h-2 rounded-full mr-2 ${ok ? 'bg-emerald-500' : 'bg-amber-500'}`} />{label}</div>
                    <div className={`text-sm mt-1 ${muted}`}>{ok ? t('Matches', 'মিলেছে') : t('Does not match. Tap to see.', 'মেলেনি। দেখতে চাপুন।')}</div>
                  </button>
                ))}
              </div>
              <div className={`md:col-span-2 ${panel} p-4`}>
                <h4 className="font-semibold">{t('What to fix', 'কী কী ঠিক করতে হবে')}</h4>
                <IssueList issues={problems} />
              </div>
            </div>
          )}

          {/* END OF DAY TAB */}
          {reconTab === 'eod' && (
            <div className="flex flex-col gap-4">
              <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
                <div className="flex items-center gap-3 mb-4">
                  <h4 className="text-base font-semibold">{t('End-of-Day Reconciliation', 'দিন শেষের সমন্বয়')}</h4>
                  <input
                    type="date"
                    value={reconDate}
                    onChange={e => setReconDate(e.target.value)}
                    className={`ml-auto px-3 py-1.5 rounded-xl border text-sm font-mono outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>
                {eod ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="text-sm font-semibold text-slate-400 mb-2">{t('Sales Summary', 'বিক্রয় সারসংক্ষেপ')}</h5>
                      <Row label={t('Gross Sales', 'মোট বিক্রয়')} value={`${currencySymbol}${eod.grossSales.toFixed(2)}`} mono highlight />
                      <Row label={t('Cash Sales', 'নগদ বিক্রয়')} value={`${currencySymbol}${eod.cashSales.toFixed(2)}`} mono />
                      <Row label={t('Credit Sales (Due Created)', 'বাকিতে বিক্রয়')} value={`${currencySymbol}${eod.creditSales.toFixed(2)}`} mono />
                      <Row label={t('Refunds/Returns', 'ফেরত')} value={`-${currencySymbol}${eod.refundsDay.toFixed(2)}`} mono />
                      <Row label={t('Net Sales', 'নিট বিক্রয়')} value={`${currencySymbol}${eod.netSales.toFixed(2)}`} mono highlight />
                      <Row label={t('Profit', 'লাভ')} value={`${currencySymbol}${eod.profitDay.toFixed(2)}`} mono />
                      <Row label={t('Number of Sales', 'বিক্রয় সংখ্যা')} value={eod.numSales} />
                      <Row label={t('Number of Returns', 'ফেরত সংখ্যা')} value={eod.numReturns} />
                    </div>
                    <div>
                      <h5 className="text-sm font-semibold text-slate-400 mb-2">{t('Cash Equation', 'নগদ হিসাব')}</h5>
                      <Row label={t('Cash Sales Received', 'নগদ বিক্রয় আদায়')} value={`${currencySymbol}${eod.cashSales.toFixed(2)}`} mono />
                      <Row label={t('Due Collections', 'বাকি আদায়')} value={`+${currencySymbol}${eod.totalDueCollectedDay.toFixed(2)}`} mono />
                      <Row label={t('Refunds Paid Out', 'রিফান্ড দেওয়া')} value={`-${currencySymbol}${eod.refundsDay.toFixed(2)}`} mono />
                      <Row label={t('Expenses Paid', 'খরচ')} value={`-${currencySymbol}${eod.expensesDay.toFixed(2)}`} mono />
                      <Row label={t('Paid for purchases', 'ক্রয়ের জন্য দেওয়া')} value={`-${currencySymbol}${eod.purchasePaidDay.toFixed(2)}`} mono />
                      <div className="border-t-2 border-slate-300 mt-1 pt-1">
                        <Row label={t('Expected Net Cash', 'প্রত্যাশিত নগদ')} value={`${currencySymbol}${eod.expectedCashDay.toFixed(2)}`} mono highlight />
                        <Row label={t('Cash Ledger Net (IN − OUT)', 'লেজার নিট')} value={`${currencySymbol}${eod.ledgerNetDay.toFixed(2)}`} mono highlight />
                      </div>
                      <div className={`mt-2 rounded-xl border p-3 text-center ${eod.cashOk ? (isDarkMode ? 'bg-emerald-900/30 border-emerald-700' : 'bg-emerald-50 border-emerald-200') : (isDarkMode ? 'bg-red-900/30 border-red-700' : 'bg-red-50 border-red-200')}`}>
                        {eod.cashOk ? (
                          <span className="text-emerald-500 font-semibold">✅ {t('Cash Balanced', 'নগদ সঠিক')}</span>
                        ) : (
                          <>
                            <span className="text-red-500 font-semibold">❌ {t('Cash Mismatch', 'নগদ অমিল')}</span>
                            <div className="text-red-500 font-mono text-sm">Δ {eod.cashDiffDay.toFixed(2)}</div>
                          </>
                        )}
                      </div>
                      <div className="mt-3">
                        <h5 className="text-sm font-semibold text-slate-400 mb-2">{t('Other', 'অন্যান্য')}</h5>
                        <Row label={t('Total Due Created', 'নতুন বাকি')} value={`${currencySymbol}${eod.totalDueCreatedDay.toFixed(2)}`} mono />
                        <Row label={t('Total Due Collected', 'বাকি আদায়')} value={`${currencySymbol}${eod.totalDueCollectedDay.toFixed(2)}`} mono />
                        <Row label={t('Purchase Total', 'ক্রয়')} value={`${currencySymbol}${eod.purchasesDay.toFixed(2)}`} mono />
                        <Row label={t('Expense Total', 'খরচ')} value={`${currencySymbol}${eod.expensesDay.toFixed(2)}`} mono />
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className={`text-sm text-center py-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t('Select a date to view end-of-day reconciliation.', 'তারিখ নির্বাচন করুন।')}</p>
                )}
              </div>
            </div>
          )}

          {/* SALES TAB */}
          {reconTab === 'sales' && (
            <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
              <h4 className="text-base font-semibold mb-1">{t('Sales Reconciliation', 'বিক্রয় সমন্বয়')}</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                <div className={`rounded-xl p-3 text-center ${isDarkMode ? 'bg-slate-900/60' : 'bg-slate-50'}`}>
                  <div className="font-mono font-semibold text-indigo-500 text-lg">{reconReport.totalInvoices}</div>
                  <div className="text-sm text-slate-400">{t('Total Invoices', 'মোট রশিদ')}</div>
                </div>
                <div className={`rounded-xl p-3 text-center ${isDarkMode ? 'bg-slate-900/60' : 'bg-slate-50'}`}>
                  <div className="font-mono font-semibold text-emerald-500 text-lg">{currencySymbol}{reconReport.salesRevenue.toFixed(2)}</div>
                  <div className="text-sm text-slate-400">{t('Revenue', 'আয়')}</div>
                </div>
                <div className={`rounded-xl p-3 text-center ${isDarkMode ? 'bg-slate-900/60' : 'bg-slate-50'}`}>
                  <div className="font-mono font-semibold text-amber-500 text-lg">{currencySymbol}{reconReport.salesProfit.toFixed(2)}</div>
                  <div className="text-sm text-slate-400">{t('Profit', 'লাভ')}</div>
                </div>
              </div>
              <IssueList issues={[...filteredIssues('Sales'), ...filteredIssues('Chain')]} />
            </div>
          )}

          {/* CASH TAB */}
          {reconTab === 'cash' && (
            <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
              <h4 className="text-base font-semibold mb-3">{t('Cash Reconciliation', 'নগদ সমন্বয়')}</h4>
              <div className="mb-4">
                <Row label={t('Cash IN (Ledger)', 'নগদ ইন')} value={`${currencySymbol}${reconReport.cashIn.toFixed(2)}`} mono />
                <Row label={t('Cash OUT (Ledger)', 'নগদ আউট')} value={`${currencySymbol}${reconReport.cashOut.toFixed(2)}`} mono />
                <Row label={t('Net Cash (Ledger)', 'লেজার নিট')} value={`${currencySymbol}${reconReport.ledgerNetCash.toFixed(2)}`} mono highlight />
                <div className="border-t my-2" />
                <Row label={t('Sale-time Cash', 'বিক্রয়কালীন নগদ')} value={`${currencySymbol}${reconReport.saleTimeCash.toFixed(2)}`} mono />
                <Row label={t('Due Collections', 'বাকি আদায়')} value={`+${currencySymbol}${reconReport.dueCollected.toFixed(2)}`} mono />
                <Row label={t('Refunds', 'রিফান্ড')} value={`-${currencySymbol}${reconReport.refunds.toFixed(2)}`} mono />
                <Row label={t('Expenses', 'খরচ')} value={`-${currencySymbol}${reconReport.expenseCash.toFixed(2)}`} mono />
                <Row label={t('Paid for purchases', 'ক্রয়ের জন্য দেওয়া')} value={`-${currencySymbol}${reconReport.purchaseCash.toFixed(2)}`} mono />
                <Row label={t('Expected Net Cash', 'প্রত্যাশিত নিট')} value={`${currencySymbol}${reconReport.expectedNetCash.toFixed(2)}`} mono highlight />
                <div className={`mt-2 rounded-xl border p-2 text-center text-sm font-semibold ${reconReport.cashBalanceOk ? (isDarkMode ? 'bg-emerald-900/30 border-emerald-700 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-600') : (isDarkMode ? 'bg-red-900/30 border-red-700 text-red-400' : 'bg-red-50 border-red-200 text-red-600')}`}>
                  {reconReport.cashBalanceOk ? `✅ ${t('Balanced', 'সঠিক')}` : `❌ ${t('Mismatch', 'অমিল')} Δ${currencySymbol}${reconReport.cashDiff.toFixed(2)}`}
                </div>
              </div>
              <IssueList issues={filteredIssues('Cash')} />
            </div>
          )}

          {/* DUE TAB */}
          {reconTab === 'due' && (
            <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
              <h4 className="text-base font-semibold mb-3">{t('Due Reconciliation', 'বাকি সমন্বয়')}</h4>
              <div className="mb-4">
                <Row label={t('Total Due Created (from invoices)', 'বিক্রয় থেকে বাকি')} value={`${currencySymbol}${reconReport.totalDueCreated.toFixed(2)}`} mono />
                <Row label={t('Total Due Collected', 'বাকি আদায়')} value={`-${currencySymbol}${reconReport.totalDueCollected.toFixed(2)}`} mono />
                <Row label={t('Expected Outstanding', 'প্রত্যাশিত বকেয়া')} value={`${currencySymbol}${reconReport.expectedOutstandingDue.toFixed(2)}`} mono highlight />
                <Row label={t('Recorded in Due List', 'তালিকায় রেকর্ড')} value={`${currencySymbol}${reconReport.dueListTotal.toFixed(2)}`} mono highlight />
                <div className={`mt-2 rounded-xl border p-2 text-center text-sm font-semibold ${reconReport.dueBalanceOk ? (isDarkMode ? 'bg-emerald-900/30 border-emerald-700 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-600') : (isDarkMode ? 'bg-amber-900/30 border-amber-700 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-600')}`}>
                  {reconReport.dueBalanceOk ? `✅ ${t('Due Balanced', 'বাকি সঠিক')}` : `⚠️ ${t('Mismatch', 'অমিল')} Δ${currencySymbol}${reconReport.dueDiff.toFixed(2)}`}
                </div>
              </div>
              <IssueList issues={filteredIssues('Due')} />
            </div>
          )}

          {/* STOCK TAB */}
          {reconTab === 'stock' && (
            <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
              <h4 className="text-base font-semibold mb-3">{t('Stock Reconciliation', 'স্টক সমন্বয়')}</h4>
              {reconReport.stockIssues.length > 0 ? (
                <div className="overflow-x-auto mb-4">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className={`${isDarkMode ? 'bg-slate-900' : 'bg-slate-100'} text-left`}>
                        <th className="px-3 py-2 font-semibold">{t('Medicine', 'ওষুধ')}</th>
                        <th className="px-3 py-2 font-semibold text-right">{t('Expected', 'প্রত্যাশিত')}</th>
                        <th className="px-3 py-2 font-semibold text-right">{t('Actual', 'বাস্তব')}</th>
                        <th className="px-3 py-2 font-semibold text-right">{t('Diff', 'পার্থক্য')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <More list={reconReport.stockIssues} size={50}>{(si: any, idx: number) => (
                        <tr key={idx} className={`border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-100'} ${si.actualStock < 0 ? (isDarkMode ? 'bg-red-900/30' : 'bg-red-50') : (isDarkMode ? 'bg-amber-900/20' : 'bg-amber-50')}`}>
                          <td className="px-3 py-2 font-semibold">{si.name}</td>
                          <td className="px-3 py-2 text-right font-mono">{si.expectedStock}</td>
                          <td className={`px-3 py-2 text-right font-mono font-semibold ${si.actualStock < 0 ? 'text-red-500' : 'text-amber-500'}`}>{si.actualStock}</td>
                          <td className={`px-3 py-2 text-right font-mono font-semibold ${si.diff !== 0 ? 'text-red-500' : 'text-emerald-500'}`}>{si.diff > 0 ? '+' : ''}{si.actualStock - si.expectedStock}</td>
                        </tr>
                      )}</More>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-emerald-500 font-semibold text-center py-4">✅ {t('All medicine stocks consistent with movement ledger', 'সব ওষুধের স্টক মুভমেন্ট লেজারের সাথে সঙ্গতিপূর্ণ')}</div>
              )}
              <IssueList issues={filteredIssues('Stock')} />
            </div>
          )}

          {/* PROFIT TAB */}
          {reconTab === 'profit' && (
            <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
              <h4 className="text-base font-semibold mb-3">{t('Profit Reconciliation', 'লাভ সমন্বয়')}</h4>
              <div className="mb-4">
                <Row label={t('Gross Revenue', 'মোট আয়')} value={`${currencySymbol}${reconReport.grossRevenue.toFixed(2)}`} mono />
                <Row label={t('Total Discount', 'মোট ছাড়')} value={`-${currencySymbol}${reconReport.totalDiscount.toFixed(2)}`} mono />
                <Row label={t('Total VAT', 'মোট ভ্যাট')} value={`+${currencySymbol}${reconReport.totalVat.toFixed(2)}`} mono />
                <Row label={t('Profit from Invoices', 'রশিদ থেকে লাভ')} value={`${currencySymbol}${reconReport.profitFromInvoices.toFixed(2)}`} mono highlight />
              </div>
              <IssueList issues={filteredIssues('Profit')} />
            </div>
          )}

          {/* PURCHASE TAB */}
          {reconTab === 'purchase' && (
            <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
              <h4 className="text-base font-semibold mb-3">{t('Purchase Reconciliation', 'ক্রয় সমন্বয়')}</h4>
              <Row label={t('Total Purchases', 'মোট ক্রয়')} value={reconReport.totalPurchases} mono />
              <Row label={t('Purchase Stock Movements', 'ক্রয় মুভমেন্ট')} value={(reconReport.stockMovArr ?? []).filter((m: any) => m.type === 'PURCHASE').length} mono />
              <IssueList issues={filteredIssues('Purchase')} />
            </div>
          )}

          {/* RETURN TAB */}
          {reconTab === 'return' && (
            <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
              <h4 className="text-base font-semibold mb-3">{t('Return Reconciliation', 'ফেরত সমন্বয়')}</h4>
              <Row label={t('Returned Invoices', 'ফেরতকৃত রশিদ')} value={(reconReport.invoicesList ?? []).filter((i: any) => i.isReturned).length} mono />
              <Row label={t('Total Refunds', 'মোট রিফান্ড')} value={`${currencySymbol}${reconReport.refunds?.toFixed(2) ?? '0.00'}`} mono />
              <IssueList issues={filteredIssues('Return')} />
            </div>
          )}

          {/* EXPENSE TAB */}
          {reconTab === 'expense' && (
            <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
              <h4 className="text-base font-semibold mb-3">{t('Expense Reconciliation', 'খরচ সমন্বয়')}</h4>
              <Row label={t('Total Expenses', 'মোট খরচ')} value={reconReport.totalExpenses} mono />
              <Row label={t('Total Expense Amount', 'মোট পরিমাণ')} value={`${currencySymbol}${(reconReport.expenseArr ?? []).reduce((s: number, e: any) => s + (e.amount || 0), 0).toFixed(2)}`} mono highlight />
              <IssueList issues={filteredIssues('Expense')} />
            </div>
          )}

          {/* AUDIT LOG TAB */}
          {reconTab === 'audit' && (
            <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
              <h4 className="text-base font-semibold mb-3">{t('Audit Log', 'অডিট লগ')}</h4>
              {auditLog.length === 0 ? (
                <p className={`text-sm text-center py-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t('No audit entries yet. Run the reconciliation to create the first entry.', 'এখনো কোনো অডিট এন্ট্রি নেই।')}</p>
              ) : (
                <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto">
                  <More list={auditLog} size={50}>{(entry: any, idx: number) => (
                    <div key={idx} className={`rounded-xl border p-3 text-sm ${isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex justify-between flex-wrap gap-2">
                        <span className="font-semibold text-indigo-500">{entry.action}</span>
                        <span className={`font-mono text-sm ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{new Date(entry.timestamp).toLocaleString()}</span>
                      </div>
                      {entry.transactionId && <div className="text-sm mt-1"><span className="font-bold">{t('TXN:', 'লেনদেন:')} </span><span className="font-mono">{entry.transactionId}</span></div>}
                      {entry.affectedRecord && <div className="text-sm"><span className="font-bold">{t('Record:', 'রেকর্ড:')} </span>{entry.affectedRecord}</div>}
                      {entry.note && <div className={`text-sm mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{entry.note}</div>}
                      <div className={`text-sm mt-1 font-semibold ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{t('Role:', 'রোল:')} {entry.userRole} · {entry.deviceHint}</div>
                    </div>
                  )}</More>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Safety Notice */}
      <div className={`rounded-xl border p-4 text-sm ${isDarkMode ? 'bg-amber-900/20 border-amber-800 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>
        <strong>⚠️ {t('Safety Policy:', 'নিরাপত্তা নীতি:')}</strong> {t(
          'Only errors provable from records are fixed, after a backup. Stock, due and cash counts need your check.',
          'যে ভুল রেকর্ড থেকে নিশ্চিত প্রমাণ হয় শুধু সেগুলো ব্যাকআপ রেখে ঠিক করা হয়। স্টক, বাকি ও হাতের টাকা আপনাকে মিলিয়ে দেখতে হবে।'
        )}
      </div>
    </div>
  );
}
