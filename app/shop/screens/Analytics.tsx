"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { shopDay, recordDay } from '../../../lib/accounting';
import { Icon, type IconName } from '../icons';
import { LiveDateText, More, allCategories, redIf, redIfMinus } from '../shared';
import { useTopSellers } from '../topSellers';
import type { Shop } from '../useShop';

const safe = (x: unknown) => String(x ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
/** Prints a plain list in a window of its own. */
const printList = (title: string, note: string, heads: string[], rows: unknown[][]) => {
  const win = window.open('', '_blank', 'width=700,height=900');
  if (!win) return;
  win.document.write(`<!DOCTYPE html><html><head><title>${safe(title)}</title><style>body{font-family:system-ui,sans-serif;padding:24px;color:#000}h2{margin:0 0 4px;font-size:18px}p{color:#333;font-size:13px;margin:0 0 16px}table{width:100%;border-collapse:collapse;font-size:13px}th,td{padding:7px 8px;text-align:left;border-bottom:1px solid #ccc}th{border-color:#000}@media print{body{padding:0}}</style></head><body><h2>${safe(title)}</h2><p>${safe(note)} · ${new Date().toLocaleDateString()}</p><table><thead><tr>${['#', ...heads].map(h => `<th>${safe(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr>${[i + 1, ...r].map(c => `<td>${safe(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></body></html>`);
  win.document.close();
  setTimeout(() => win.print(), 400);
};

const Change = ({ now, before, note }: { now: number; before: number; note: string }) => {
  if (!(before > 0)) return <span className="text-[13px] text-faint">{note}: 0</span>;
  const pct = ((now - before) / before) * 100, up = pct >= 0;
  return <span className="flex items-center gap-1.5 text-[13px] text-mute"><span className={`inline-flex items-center gap-1 font-medium tnum ${up ? 'text-good' : 'text-bad'}`}><Icon name={up ? 'trendUp' : 'trendDown'} size={15} />{Math.abs(pct).toFixed(1)}%</span>{note}</span>;
};
const Big = ({ label, value, look = '', children }: { label: string; value: string; look?: string; children?: React.ReactNode }) => (
  <div className="card p-5 min-w-0"><div className="text-mute">{label}</div><div className={`display mt-2 mb-2 text-[46px] truncate ${look}`}>{value}</div>{children}</div>
);

export default function Analytics({ shop }: { shop: Shop }) {
  const { t, checkShouldRenderTabOption, currencySymbol, computedDailySalesAmount, weeklySalesData, computedMonthlySalesAmount, computedYearlySalesAmount, computedYearlyPurchaseAmount, computedYearlyProfitAmount, purchaseList, invoices, computedDailyProfitAmount, computedMonthlyProfitAmount, dueList, computedDailyDueCollection, computedMonthlyDueCollection, computedDailyDue, computedMonthlyDue, computedDailyPurchaseAmount, totalStockValue, lowStockMedicines, stockOutMedicines, activeThreshold, expiredMedicines, expiringSoonMedicines, countStockByCategory, navigateTab } = shop;
  const may = checkShouldRenderTabOption, dayNow = shopDay();
  const tk = (n: number) => `${currencySymbol}${Math.round(n).toLocaleString('en-IN')}`;

  const totalDue = React.useMemo(() => dueList.reduce((s: number, d: any) => s + (d.totalDue || 0), 0), [dueList]);
  const { today, lastMonthSales } = React.useMemo(() => {
    const [y, m] = dayNow.split('-').map(Number), prev = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
    const today: any[] = []; let lastMonthSales = 0;
    for (const inv of invoices as any[]) { const d = recordDay(inv); if (d === dayNow) today.push(inv); else if (d.startsWith(prev)) lastMonthSales += inv.finalBill || 0; }
    return { today, lastMonthSales };
  }, [invoices, dayNow]);

  // Last year's totals, to stand beside this year's
  const year = dayNow.slice(0, 4), yearBn = year.replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[+d]);
  const lastYear = React.useMemo(() => {
    const y = String(Number(year) - 1), sum = (list: any[], of: (x: any) => number) => list.reduce((s, x) => recordDay(x).startsWith(y) ? s + (of(x) || 0) : s, 0);
    return { sales: sum(invoices as any[], i => i.finalBill), purchase: sum(purchaseList as any[], p => p.totalCost), profit: sum(invoices as any[], i => i.profit) };
  }, [invoices, purchaseList, year]);
  const lastYearNote = (n: number) => <span className="text-[13px] text-mute tnum">{t('Last year', 'গত বছর')}: {tk(n)}</span>;

  const top = useTopSellers(shop, true);
  const paid = (inv: any) => (inv.paymentMethod || '').toLowerCase();
  const cash = today.filter(i => paid(i).includes('cash')).length, mobile = today.filter(i => /bkash|nagad|rocket|mobile/.test(paid(i)) && !paid(i).includes('cash')).length;
  const ways = [[t('Cash', 'নগদ'), cash, 'bg-brand'], ['bKash / Nagad', mobile, 'bg-ink'], [t('Due and other', 'বাকি ও অন্যান্য'), today.length - cash - mobile, 'bg-bad']] as const;

  const { weekDays, weekSales, maxVal, totalWeek } = weeklySalesData;
  const dayName = (d: Date) => t(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()], ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'][d.getDay()]);

  const stats = ([
    ['monthly_profit_view', t('Monthly profit', 'মাসিক লাভ'), tk(computedMonthlyProfitAmount), redIfMinus(computedMonthlyProfitAmount)],
    ['monthly_sale_view', t("Today's invoices", 'আজকের রশিদ'), today.length],
    ['daily_due_view', t("Today's due", 'আজকের বাকি'), tk(computedDailyDue), redIf(computedDailyDue)],
    ['monthly_due_view', t('Monthly due', 'মাসিক বাকি'), tk(computedMonthlyDue), redIf(computedMonthlyDue)],
    ['daily_purchases_view', t("Today's purchase", 'আজকের ক্রয়'), tk(computedDailyPurchaseAmount)],
    ['stock_value_calculator', t('Stock value', 'স্টকের মূল্য'), tk(totalStockValue)],
  ] as [string, string, string | number, string?][]).filter(x => may(x[0]));

  const panel = (key: string, icon: IconName, title: string, note: string, list: any[], side: (m: any) => React.ReactNode, print: () => void, fine: string, tone = 'text-warn') => may(key) && (
    <section className="card flex flex-col min-w-0">
      <div className="flex items-center gap-3 pl-5 pr-3 py-3 border-b border-line">
        <Icon name={icon} size={19} className={list.length ? tone : 'text-mute'} />
        <div className="flex-1 min-w-0"><h3>{title} <span className={`ml-1 tnum ${list.length ? tone : 'text-mute font-normal'}`}>{list.length}</span></h3><p className="text-[13px] text-mute">{note}</p></div>
        {list.length > 0 && <button type="button" className="btn btn-icon" aria-label={`${t('Print', 'প্রিন্ট')}: ${title}`} onClick={print}><Icon name="print" size={18} /></button>}
      </div>
      <div className="max-h-[300px] overflow-y-auto px-5">
        {list.length ? <More list={list}>{(m: any) => <div key={m.id} className="flex items-center justify-between gap-3 py-2.5 border-b border-line last:border-0"><span className="truncate">{m.name}</span>{side(m)}</div>}</More>
          : <div className="empty !py-10"><Icon name="ok" size={24} />{fine}</div>}
      </div>
    </section>
  );
  const heads = [t('Medicine', 'ওষুধ'), t('Category', 'ক্যাটাগরি')], total = (n: number) => `${t('Total', 'মোট')}: ${n}`;
  const expiry = [...expiredMedicines.map((m: any) => ({ ...m, gone: true })), ...expiringSoonMedicines];

  return (
    <div className="dash flex flex-col gap-4">
      {may('daily_sale_view') && (
        <section className="stage relative overflow-hidden rounded-2xl text-white grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-8 items-end p-6 sm:p-10">
          <div>
            <div className="text-white/75 text-[15px]"><LiveDateText /></div>
            <h2 className="mt-1 text-xl sm:text-2xl">{t("Today's sales", 'আজকের বিক্রয়')}</h2>
            <div className="display text-[84px] sm:text-[128px] mt-1 mb-3">{tk(computedDailySalesAmount)}</div>
            <div className="[&_*]:!text-white text-white"><Change now={weekSales[6] ?? 0} before={weekSales[5] ?? 0} note={t('vs yesterday', 'গতকালের তুলনায়')} /></div>
            <div className="flex flex-wrap gap-3 mt-6">
              {may('pos') && <button type="button" className="btn btn-white btn-lg" onClick={() => navigateTab('pos')}><Icon name="cart" size={20} />{t('New bill', 'নতুন বিল')}</button>}
              {may('closing_page') && <button type="button" className="btn btn-glass btn-lg" onClick={() => navigateTab('closing_report')}><Icon name="closing" size={20} />{t('Day closing', 'দিনের ক্লোজিং')}</button>}
            </div>
          </div>
          <div aria-label={t('Sales, last 7 days', 'গত ৭ দিনের বিক্রয়')}>
            <div className="flex justify-between text-[14px] text-white/75 mb-3"><span>{t('Last 7 days', 'গত ৭ দিন')}</span><b className="text-white tnum">{tk(totalWeek)}</b></div>
            <div className="grid grid-cols-7 gap-2 sm:gap-3">
              {weekSales.map((sale: number, i: number) => (
                <div key={i} className="flex flex-col justify-end items-center gap-1.5 min-w-0">
                  <span className={`text-[12px] tnum ${i === 6 ? 'font-bold' : 'text-white/70'}`}>{sale >= 1000 ? `${(sale / 1000).toFixed(1)}k` : Math.round(sale)}</span>
                  <div className={`w-full rounded-t-md ${i === 6 ? 'bg-white' : 'bg-white/20'}`} style={{ height: `${maxVal > 0 ? Math.max((sale / maxVal) * 170, 3) : 3}px` }} />
                  <span className={`text-[13px] ${i === 6 ? 'font-bold' : 'text-white/70'}`}>{dayName(weekDays[i])}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {may('daily_sale_view') && top.length > 0 && (
        <section className="card p-5 sm:p-7 mt-1">
          <h2 className="text-xl mb-3">{t('Top 10 this week', 'এই সপ্তাহের সেরা ১০')}</h2>
          <ol className="lg:columns-2 gap-14">
            {top.map(({ med, qty }, i) => (
              <li key={med.id} className="flex items-center gap-4 py-2.5 break-inside-avoid">
                <span className={`w-6 text-[17px] font-bold tnum ${i < 3 ? 'text-brand' : 'text-faint'}`}>{i + 1}</span>
                <span className="flex-1 min-w-0"><span className="flex justify-between gap-3"><span className="font-semibold truncate">{med.name}</span><span className="tnum text-mute whitespace-nowrap">{qty} {t('sold', 'টি')}</span></span>
                  <span className="block h-1.5 mt-2 rounded-full bg-tint overflow-hidden"><span className="block h-full rounded-full bg-brand" style={{ width: `${(qty / top[0].qty) * 100}%` }} /></span></span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-3">
        {may('monthly_sale_view') && <Big label={t('Monthly sales', 'মাসিক বিক্রয়')} value={tk(computedMonthlySalesAmount)}><Change now={computedMonthlySalesAmount} before={lastMonthSales} note={t('vs last month', 'গত মাসের তুলনায়')} /></Big>}
        {may('daily_profit_view') && <Big label={t("Today's profit", 'আজকের লাভ')} value={tk(computedDailyProfitAmount)}><span className="text-[13px] text-mute tnum">{computedDailySalesAmount > 0 ? ((computedDailyProfitAmount / computedDailySalesAmount) * 100).toFixed(1) : 0}% {t('of sales', 'বিক্রয়ের')}</span></Big>}
        {may('due_list_view') && <Big label={t('Outstanding due', 'মোট বাকি')} value={tk(totalDue)} look={totalDue > 0 ? 'text-bad' : ''}><button type="button" onClick={() => navigateTab('due_list')} className="flex items-center gap-1.5 text-[13px] text-mute hover:text-ink">{dueList.length} {t('customers', 'জন গ্রাহক')}</button></Big>}
        {/* Money for old bills: those bills were counted as sales on the day they were made, so this is never part of sales. */}
        {may('daily_due_collection_view') && <Big label={t("Today's due collection", 'আজকের বাকি আদায়')} value={tk(computedDailyDueCollection)}><button type="button" disabled={!may('due_collection_view')} onClick={() => navigateTab('due_collection')} className="text-[13px] text-mute enabled:hover:text-ink">{t('This month', 'এই মাসে')}: <span className="text-ink font-semibold tnum">{tk(computedMonthlyDueCollection)}</span></button></Big>}
      </div>

      {(may('yearly_sales_view') || may('yearly_purchase_view') || may('yearly_profit_view')) && (
        <div className="grid sm:grid-cols-3 gap-4">
          {may('yearly_sales_view') && <Big label={t(`Yearly sales (${year})`, `বার্ষিক বিক্রয় (${yearBn})`)} value={tk(computedYearlySalesAmount)}>{lastYearNote(lastYear.sales)}</Big>}
          {may('yearly_purchase_view') && <Big label={t(`Yearly purchase (${year})`, `বার্ষিক ক্রয় (${yearBn})`)} value={tk(computedYearlyPurchaseAmount)}>{lastYearNote(lastYear.purchase)}</Big>}
          {may('yearly_profit_view') && <Big label={t(`Yearly profit (${year})`, `বার্ষিক লাভ (${yearBn})`)} value={tk(computedYearlyProfitAmount)} look={redIfMinus(computedYearlyProfitAmount)}>{lastYearNote(lastYear.profit)}</Big>}
        </div>
      )}

      {stats.length > 0 && (
        <dl className="card grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-px bg-line overflow-hidden">
          {stats.map(([k, label, value, look]) => <div key={k} className="bg-surface px-5 py-4 min-w-0"><dt className="text-[13px] text-mute">{label}</dt><dd className={`mt-0.5 text-lg font-semibold tnum truncate ${look || ""}`}>{value}</dd></div>)}
        </dl>
      )}


      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        <section className="card p-5">
          <h3>{t('How people paid today', 'আজ যেভাবে টাকা এসেছে')}</h3>
          <div className="mt-4 mb-1 display text-[46px]">{today.length} <span className="font-sans text-sm text-mute">{t('invoices', 'টি রশিদ')}</span></div>
          <div className="flex gap-0.5 h-2.5 my-4 rounded-full overflow-hidden bg-tint">{ways.map(([l, n, c]) => n > 0 && <span key={l} className={c} style={{ flex: n }} />)}</div>
          <div className="divide-y divide-line">{ways.map(([l, n, c]) => <div key={l} className="flex items-center gap-2.5 py-2.5"><span className={`w-2.5 h-2.5 rounded-[3px] ${c}`} /><span className="flex-1">{l}</span><span className="font-medium tnum">{n}</span><span className="w-11 text-right text-mute tnum">{today.length ? Math.round((n / today.length) * 100) : 0}%</span></div>)}</div>
        </section>
        {panel('low_stock_alerts', 'alert', t('Low stock', 'কম স্টক'), t('Needs reorder', 'আবার কিনতে হবে'), lowStockMedicines, m => <span className={`chip tnum ${m.stock <= 0 ? 'chip-bad' : 'chip-warn'}`}>{m.stock}</span>,
          () => printList(t('Low Stock Report', 'কম স্টক রিপোর্ট'), total(lowStockMedicines.length), [...heads, t('Stock', 'স্টক'), t('Alert Level', 'সতর্ক সীমা')], lowStockMedicines.map((m: any) => [m.name, m.category, m.stock, m.lowStockAlert || activeThreshold])), t('All levels OK', 'সব ঠিক আছে'))}
        {panel('stock_out_view', 'out', t('Out of stock', 'স্টক শেষ'), t('Nothing left to sell', 'বিক্রির জন্য নেই'), stockOutMedicines, () => <span className="chip chip-bad">{t('Out', 'শেষ')}</span>,
          () => printList(t('Out of Stock Report', 'স্টক আউট রিপোর্ট'), total(stockOutMedicines.length), [...heads, t('Rack', 'র‍্যাক')], stockOutMedicines.map((m: any) => [m.name, m.category, m.rack || '-'])), t('No stock-out', 'স্টক আউট নেই'), 'text-bad')}
        {panel('expired_meds_view', 'clock', t('Expiry', 'মেয়াদ'), t('Expired or within 30 days', 'শেষ বা ৩০ দিনের মধ্যে শেষ'), expiry, m => <span className={`chip tnum ${m.gone ? 'chip-bad' : 'chip-warn'}`}>{m.expire}</span>,
          () => printList(t('Expiry Alert Report', 'মেয়াদ সতর্কতা রিপোর্ট'), `${t('Expired', 'মেয়াদ শেষ')}: ${expiredMedicines.length} | ${t('Expiring Soon', 'শীঘ্রই শেষ')}: ${expiringSoonMedicines.length}`, [...heads, t('Expiry Date', 'মেয়াদ তারিখ'), t('Status', 'অবস্থা')], expiry.map((m: any) => [m.name, m.category, m.expire, m.gone ? t('EXPIRED', 'মেয়াদ শেষ') : t('SOON', 'শীঘ্রই')])), t('No expiry issues', 'মেয়াদ ঠিক আছে'), expiredMedicines.length ? 'text-bad' : 'text-warn')}
      </div>

      {may('category_wise_stock') && (
        <section className="card p-5">
          <h3 className="mb-3">{t('Stock by category', 'ক্যাটাগরি অনুযায়ী স্টক')}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-8">
            {allCategories.map((cat: string) => { const qty = countStockByCategory(cat); return qty === 0 ? null : <div key={cat} className="flex justify-between gap-3 py-2 border-b border-line"><span className="text-mute truncate">{cat}</span><span className="font-medium tnum">{qty.toLocaleString('en-IN')}</span></div>; })}
          </div>
        </section>
      )}
    </div>
  );
}
