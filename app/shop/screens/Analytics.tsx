"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { shopDay, recordDay } from '../../../lib/accounting';
import { LiveDateText, LiveTimeText, More, allCategories } from '../shared';
import type { Shop } from '../useShop';

export default function Analytics({ shop }: { shop: Shop }) {
  const { isDarkMode, t, checkShouldRenderTabOption, currencySymbol, computedDailySalesAmount, weeklySalesData, computedMonthlySalesAmount, invoices, computedDailyProfitAmount, computedMonthlyProfitAmount, dueList, computedDailyDueCollection, computedDailyDue, computedMonthlyDue, computedDailyPurchaseAmount, totalStockValue, lowStockMedicines, stockOutMedicines, activeThreshold, expiredMedicines, expiringSoonMedicines, countStockByCategory } = shop;
  const dayNow = shopDay();
  const bg = isDarkMode ? '#0f172a' : '#f8fafc';
  const card = isDarkMode ? '#1e293b' : '#ffffff';
  const border = isDarkMode ? '#334155' : '#e2e8f0';
  const divClr = isDarkMode ? '#1e293b' : '#f1f5f9';
  const tp = isDarkMode ? '#f1f5f9' : '#0f172a';
  const ts = isDarkMode ? '#94a3b8' : '#64748b';
  const tm = isDarkMode ? '#475569' : '#9ca3af';
  const inputBg = isDarkMode ? '#0f172a' : '#f8fafc';

  // SVG icon components
  const Icon = ({ d, size = 16, color = 'currentColor', strokeWidth = 1.8, fill = 'none' }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {Array.isArray(d) ? d.map((seg: string, i: number) => <path key={i} d={seg} />) : <path d={d} />}
    </svg>
  );
  const IconCircle = ({ children, bg, size = 36 }: any) => (
    <div style={{ width: size, height: size, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {children}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }} className="dash">

      {/* ══ HEADER ══════════════════════════════════════════ */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, paddingBottom: 18, borderBottom: `1px solid ${border}` }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: tp, letterSpacing: '-0.5px', lineHeight: 1.2 }}>
            {t("Overview", "সারসংক্ষেপ")}
          </div>
          <div style={{ fontSize: 13, color: ts, marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={ts} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
            <LiveDateText />
            <span style={{ width: 3, height: 3, borderRadius: '50%', background: tm, display: 'inline-block' }}></span>
            {t("Madina Medicine Corner", "মাদিনা মেডিসিন কর্নার")}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: '#16a34a', background: isDarkMode ? 'rgba(34,197,94,0.08)' : '#f0fdf4', border: '1px solid rgba(34,197,94,0.25)', borderRadius: 8, padding: '6px 12px' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'pulse 2s infinite' }}></span>
            {t("Live", "লাইভ")}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: ts, background: card, border: `1px solid ${border}`, borderRadius: 8, padding: '6px 12px' }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={ts} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}><LiveTimeText /></span>
          </div>
        </div>
      </div>

      {/* ══ ROW 1 · KPI CARDS ═══════════════════════════════ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 14 }}>

        {checkShouldRenderTabOption("daily_sale_view") && (
          <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 14, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 0 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: ts, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>{t("Today's Sales", "আজকের বিক্রয়")}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: tp, fontVariantNumeric: 'tabular-nums', letterSpacing: '-1px', lineHeight: 1 }}>
                  {currencySymbol}{computedDailySalesAmount.toLocaleString()}
                </div>
              </div>
              <IconCircle bg={isDarkMode ? 'rgba(59,130,246,0.12)' : '#dbeafe'}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </IconCircle>
            </div>
            {(() => {
              const todaySale = weeklySalesData.weekSales[6] ?? 0;
              const yesterdaySale = weeklySalesData.weekSales[5] ?? 0;
              const hasBoth = todaySale > 0 || yesterdaySale > 0;
              const pct = yesterdaySale > 0 ? ((todaySale - yesterdaySale) / yesterdaySale) * 100 : (todaySale > 0 ? 100 : 0);
              const up = pct >= 0;
              const clr = up ? '#16a34a' : '#dc2626';
              const bg = up ? (isDarkMode ? 'rgba(34,197,94,0.1)' : '#dcfce7') : (isDarkMode ? 'rgba(220,38,38,0.1)' : '#fee2e2');
              // bar shows today vs max of last 7 days
              const maxW = Math.max(...weeklySalesData.weekSales, 1);
              const barPct = Math.min(Math.round((todaySale / maxW) * 100), 100);
              return (<>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  {hasBoth && yesterdaySale > 0 && (
                    <span style={{ fontSize: 11, fontWeight: 700, color: clr, background: bg, borderRadius: 6, padding: '2px 8px', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={clr} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points={up ? "18 15 12 9 6 15" : "6 9 12 15 18 9"} /></svg>
                      {Math.abs(pct).toFixed(1)}%
                    </span>
                  )}
                  {yesterdaySale === 0 && todaySale > 0 && (
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#16a34a', background: isDarkMode ? 'rgba(34,197,94,0.1)' : '#dcfce7', borderRadius: 6, padding: '2px 8px' }}>{t("New", "নতুন")}</span>
                  )}
                  <span style={{ fontSize: 11, color: tm }}>{t("vs yesterday", "গতকালের তুলনায়")}</span>
                  {yesterdaySale > 0 && <span style={{ fontSize: 10, color: ts, fontVariantNumeric: 'tabular-nums' }}>({currencySymbol}{yesterdaySale.toLocaleString()})</span>}
                </div>
                <div style={{ height: 3, borderRadius: 4, background: isDarkMode ? '#334155' : '#e2e8f0' }}>
                  <div style={{ height: '100%', width: `${barPct}%`, borderRadius: 4, background: 'linear-gradient(90deg,#3b82f6,#60a5fa)', transition: 'width 1s ease' }}></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
                  <span style={{ fontSize: 10, color: tm }}>{t("vs 7-day peak", "৭ দিনের সর্বোচ্চের তুলনায়")}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#3b82f6', fontVariantNumeric: 'tabular-nums' }}>{barPct}%</span>
                </div>
              </>);
            })()}
          </div>
        )}

        {checkShouldRenderTabOption("monthly_sale_view") && (
          <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 14, padding: '20px 22px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: ts, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>{t("Monthly Sales", "মাসিক বিক্রয়")}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: tp, fontVariantNumeric: 'tabular-nums', letterSpacing: '-1px', lineHeight: 1 }}>
                  {currencySymbol}{computedMonthlySalesAmount >= 100000
                    ? (computedMonthlySalesAmount / 1000).toFixed(1) + 'k'
                    : computedMonthlySalesAmount.toLocaleString()}
                </div>
              </div>
              <IconCircle bg={isDarkMode ? 'rgba(34,197,94,0.12)' : '#dcfce7'}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" />
                </svg>
              </IconCircle>
            </div>
            {(() => {
              const [curY, curM] = shopDay().split('-').map(Number);
              const prev = curM === 1 ? `${curY - 1}-12` : `${curY}-${String(curM - 1).padStart(2, '0')}`;
              const lastMonthSales = invoices.reduce((s: number, inv: any) => {
                return recordDay(inv).startsWith(prev) ? s + (inv.finalBill || 0) : s;
              }, 0);
              const thisMonthSales = computedMonthlySalesAmount;
              const hasBoth = thisMonthSales > 0 || lastMonthSales > 0;
              const pct = lastMonthSales > 0 ? ((thisMonthSales - lastMonthSales) / lastMonthSales) * 100 : (thisMonthSales > 0 ? 100 : 0);
              const up = pct >= 0;
              const clr = up ? '#16a34a' : '#dc2626';
              const bg = up ? (isDarkMode ? 'rgba(34,197,94,0.1)' : '#dcfce7') : (isDarkMode ? 'rgba(220,38,38,0.1)' : '#fee2e2');
              const maxSales = Math.max(thisMonthSales, lastMonthSales, 1);
              const barPct = Math.min(Math.round((thisMonthSales / maxSales) * 100), 100);
              return (<>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  {hasBoth && lastMonthSales > 0 && (
                    <span style={{ fontSize: 11, fontWeight: 700, color: clr, background: bg, borderRadius: 6, padding: '2px 8px', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={clr} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points={up ? "18 15 12 9 6 15" : "6 9 12 15 18 9"} /></svg>
                      {Math.abs(pct).toFixed(1)}%
                    </span>
                  )}
                  {lastMonthSales === 0 && thisMonthSales > 0 && (
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#16a34a', background: isDarkMode ? 'rgba(34,197,94,0.1)' : '#dcfce7', borderRadius: 6, padding: '2px 8px' }}>{t("New", "নতুন")}</span>
                  )}
                  <span style={{ fontSize: 11, color: tm }}>{t("vs last month", "গত মাসের তুলনায়")}</span>
                  {lastMonthSales > 0 && <span style={{ fontSize: 10, color: ts, fontVariantNumeric: 'tabular-nums' }}>({currencySymbol}{lastMonthSales >= 100000 ? (lastMonthSales / 1000).toFixed(1) + 'k' : lastMonthSales.toLocaleString()})</span>}
                </div>
                <div style={{ height: 3, borderRadius: 4, background: isDarkMode ? '#334155' : '#e2e8f0' }}>
                  <div style={{ height: '100%', width: `${barPct}%`, borderRadius: 4, background: 'linear-gradient(90deg,#22c55e,#4ade80)', transition: 'width 1s ease' }}></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
                  <span style={{ fontSize: 10, color: tm }}>{t("vs last month", "গত মাসের তুলনায়")}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#16a34a', fontVariantNumeric: 'tabular-nums' }}>{barPct}%</span>
                </div>
              </>);
            })()}
          </div>
        )}

        {checkShouldRenderTabOption("daily_profit_view") && (
          <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 14, padding: '20px 22px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: ts, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>{t("Today's Profit", "আজকের লাভ")}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: tp, fontVariantNumeric: 'tabular-nums', letterSpacing: '-1px', lineHeight: 1 }}>
                  {currencySymbol}{computedDailyProfitAmount.toLocaleString()}
                </div>
              </div>
              <IconCircle bg={isDarkMode ? 'rgba(245,158,11,0.12)' : '#fef3c7'}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </IconCircle>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              {computedDailySalesAmount > 0 && (
                <span style={{ fontSize: 11, fontWeight: 700, color: '#d97706', background: isDarkMode ? 'rgba(245,158,11,0.1)' : '#fef3c7', borderRadius: 6, padding: '2px 8px' }}>
                  {((computedDailyProfitAmount / computedDailySalesAmount) * 100).toFixed(1)}% {t("margin", "মার্জিন")}
                </span>
              )}
              <span style={{ fontSize: 11, color: tm }}>{t("profit rate", "লাভের হার")}</span>
            </div>
            <div style={{ height: 3, borderRadius: 4, background: isDarkMode ? '#334155' : '#e2e8f0' }}>
              <div style={{ height: '100%', width: computedDailySalesAmount > 0 ? `${Math.min(Math.round((computedDailyProfitAmount / computedDailySalesAmount) * 100), 100)}%` : '0%', borderRadius: 4, background: 'linear-gradient(90deg,#f59e0b,#fbbf24)', transition: 'width 1s ease' }}></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
              <span style={{ fontSize: 10, color: tm }}>{t("Monthly profit", "মাসিক লাভ")}</span>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#d97706', fontVariantNumeric: 'tabular-nums' }}>{currencySymbol}{computedMonthlyProfitAmount.toLocaleString()}</span>
            </div>
          </div>
        )}

        {checkShouldRenderTabOption("due_list_view") && (
          <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 14, padding: '20px 22px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: ts, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>{t("Outstanding Due", "মোট বাকি")}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: dueList.reduce((s: number, d: any) => s + (d.totalDue || 0), 0) > 0 ? '#ef4444' : tp, fontVariantNumeric: 'tabular-nums', letterSpacing: '-1px', lineHeight: 1 }}>
                  {currencySymbol}{dueList.reduce((s: number, d: any) => s + (d.totalDue || 0), 0).toLocaleString()}
                </div>
              </div>
              <IconCircle bg={isDarkMode ? 'rgba(239,68,68,0.12)' : '#fee2e2'}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
                </svg>
              </IconCircle>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#ef4444', background: isDarkMode ? 'rgba(239,68,68,0.1)' : '#fee2e2', borderRadius: 6, padding: '2px 8px', display: 'flex', alignItems: 'center', gap: 3 }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                {dueList.length} {t("customers", "গ্রাহক")}
              </span>
            </div>
            <div style={{ paddingTop: 12, borderTop: `1px solid ${divClr}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: tm, display: 'flex', alignItems: 'center', gap: 4 }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={tm} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
                {t("Collected today", "আজ আদায়")}
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#16a34a', fontVariantNumeric: 'tabular-nums' }}>{currencySymbol}{computedDailyDueCollection.toFixed(0)}</span>
            </div>
          </div>
        )}
      </div>

      {/* ══ ROW 2 · SECONDARY STATS ═════════════════════════ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 10 }}>
        {[
          checkShouldRenderTabOption("monthly_profit_view") && {
            label: t("Monthly Profit", "মাসিক লাভ"),
            val: `${currencySymbol}${computedMonthlyProfitAmount.toLocaleString()}`,
            color: '#7c3aed', bg: isDarkMode ? 'rgba(124,58,237,0.08)' : '#f5f3ff',
            bord: isDarkMode ? 'rgba(124,58,237,0.2)' : '#ddd6fe',
            icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></svg>
          },
          checkShouldRenderTabOption("daily_due_view") && {
            label: t("Today's Due", "আজকের বাকি"),
            val: `${currencySymbol}${computedDailyDue.toLocaleString()}`,
            color: '#f97316', bg: isDarkMode ? 'rgba(249,115,22,0.08)' : '#fff7ed',
            bord: isDarkMode ? 'rgba(249,115,22,0.2)' : '#fed7aa',
            icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
          },
          checkShouldRenderTabOption("monthly_due_view") && {
            label: t("Monthly Due", "মাসিক বাকি"),
            val: `${currencySymbol}${computedMonthlyDue >= 100000 ? (computedMonthlyDue / 1000).toFixed(1) + 'k' : computedMonthlyDue.toLocaleString()}`,
            color: '#ef4444', bg: isDarkMode ? 'rgba(239,68,68,0.08)' : '#fef2f2',
            bord: isDarkMode ? 'rgba(239,68,68,0.2)' : '#fecaca',
            icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
          },
          checkShouldRenderTabOption("daily_purchases_view") && {
            label: t("Today Purchase", "আজ ক্রয়"),
            val: `${currencySymbol}${computedDailyPurchaseAmount.toLocaleString()}`,
            color: '#0891b2', bg: isDarkMode ? 'rgba(8,145,178,0.08)' : '#ecfeff',
            bord: isDarkMode ? 'rgba(8,145,178,0.2)' : '#a5f3fc',
            icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
          },
          checkShouldRenderTabOption("monthly_sale_view") && {
            label: t("Today Invoices", "আজ ইনভয়েস"),
            val: invoices.filter((inv: any) => recordDay(inv) === dayNow).length,
            color: '#2563eb', bg: isDarkMode ? 'rgba(37,99,235,0.08)' : '#eff6ff',
            bord: isDarkMode ? 'rgba(37,99,235,0.2)' : '#bfdbfe',
            icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
          },
          checkShouldRenderTabOption("stock_value_calculator") && {
            label: t("Stock Value", "স্টক মূল্য"),
            val: `${currencySymbol}${totalStockValue >= 100000 ? (totalStockValue / 1000).toFixed(0) + 'k' : totalStockValue.toLocaleString()}`,
            color: '#059669', bg: isDarkMode ? 'rgba(5,150,105,0.08)' : '#ecfdf5',
            bord: isDarkMode ? 'rgba(5,150,105,0.2)' : '#a7f3d0',
            icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>
          },
          checkShouldRenderTabOption("low_stock_alerts") && {
            label: t("Low Stock", "কম স্টক"),
            val: lowStockMedicines.length,
            color: lowStockMedicines.length > 0 ? '#d97706' : '#059669',
            bg: isDarkMode ? 'rgba(217,119,6,0.08)' : '#fffbeb',
            bord: isDarkMode ? 'rgba(217,119,6,0.2)' : '#fde68a',
            icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={lowStockMedicines.length > 0 ? '#d97706' : '#059669'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
          },
          checkShouldRenderTabOption("stock_out_view") && {
            label: t("Out of Stock", "স্টক আউট"),
            val: stockOutMedicines.length,
            color: stockOutMedicines.length > 0 ? '#dc2626' : '#059669',
            bg: isDarkMode ? 'rgba(220,38,38,0.08)' : '#fef2f2',
            bord: isDarkMode ? 'rgba(220,38,38,0.2)' : '#fecaca',
            icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={stockOutMedicines.length > 0 ? '#dc2626' : '#059669'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /></svg>
          },
        ].filter(Boolean).map((item: any, i: number) => (
          <div key={i} style={{ background: isDarkMode ? card : item.bg, border: `1px solid ${isDarkMode ? border : item.bord}`, borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 7, background: `${item.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{item.icon}</div>
              <span style={{ fontSize: 10, fontWeight: 700, color: isDarkMode ? ts : item.color, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</span>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: isDarkMode ? tp : item.color, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{item.val}</div>
          </div>
        ))}
      </div>

      {/* ══ ROW 3 · CHART + PAYMENT ═════════════════════════ */}
      <div style={{ display: 'grid', gap: 14, gridTemplateColumns: '1fr 270px' }} className="db-mid-row">
        <style>{`.db-mid-row{grid-template-columns:1fr 270px}@media(max-width:900px){.db-mid-row{grid-template-columns:1fr!important}}`}</style>

        {/* 7-Day Bar Chart */}
        <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 14, padding: '20px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: tp, display: 'flex', alignItems: 'center', gap: 7 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={ts} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>
                {t("Revenue — Last 7 Days", "আয় — গত ৭ দিন")}
              </div>
              <div style={{ fontSize: 12, color: ts, marginTop: 4 }}>
                {t("Week total", "সাপ্তাহিক মোট")}: <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700, color: tp }}>{currencySymbol}{weeklySalesData.totalWeek.toLocaleString()}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              {[{ c: '#3b82f6', l: t('Today', 'আজ') }, { c: '#f59e0b', l: t('Peak', 'সর্বোচ্চ') }, { c: isDarkMode ? '#334155' : '#e2e8f0', l: t('Others', 'অন্য') }].map((x, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: ts }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: x.c, display: 'inline-block' }}></span>{x.l}
                </div>
              ))}
            </div>
          </div>
          {(() => {
            const { weekDays, weekSales, maxVal, maxIdx } = weeklySalesData;
            const enD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const bnD = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
            const H = 80, BW = 40, GAP = 12, TW = 7 * BW + 6 * GAP;
            return (
              <svg viewBox={`0 0 ${TW} ${H + 48}`} width="100%" style={{ display: 'block', overflow: 'visible' }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#818cf8" stopOpacity=".9" /></linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f59e0b" /><stop offset="100%" stopColor="#fbbf24" stopOpacity=".9" /></linearGradient>
                </defs>
                {[0.25, 0.5, 0.75, 1].map(p => (
                  <line key={p} x1={0} y1={H - p * H} x2={TW} y2={H - p * H} stroke={isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)'} strokeWidth="1" strokeDasharray="3 5" />
                ))}
                {weekSales.map((sale: number, i: number) => {
                  const x = i * (BW + GAP), bh = maxVal > 0 ? Math.max((sale / maxVal) * H, sale > 0 ? 10 : 4) : 4, y = H - bh;
                  const isT = i === 6, isP = i === maxIdx && sale > 0 && !isT;
                  const lbl = t(enD[weekDays[i].getDay()], bnD[weekDays[i].getDay()]);
                  const dt = `${weekDays[i].getDate()}/${weekDays[i].getMonth() + 1}`;
                  return (
                    <g key={i}>
                      <rect x={x} y={y} width={BW} height={bh} rx={8} fill={isT ? 'url(#g1)' : isP ? 'url(#g2)' : (isDarkMode ? '#334155' : '#e2e8f0')} />
                      {sale > 0 && (
                        bh > 22
                          ? <text x={x + BW / 2} y={y + bh - 7} textAnchor="middle" fontSize="8" fontWeight="700" fill={isT ? '#fff' : isP ? '#92400e' : (isDarkMode ? '#e2e8f0' : '#475569')} fontFamily="monospace">
                            {currencySymbol}{sale >= 1000 ? (sale / 1000).toFixed(1) + 'k' : sale}
                          </text>
                          : <text x={x + BW / 2} y={y - 4} textAnchor="middle" fontSize="8" fontWeight="700" fill={isT ? '#3b82f6' : isP ? '#d97706' : (isDarkMode ? '#94a3b8' : '#64748b')} fontFamily="monospace">
                            {currencySymbol}{sale >= 1000 ? (sale / 1000).toFixed(1) + 'k' : sale}
                          </text>
                      )}
                      <text x={x + BW / 2} y={H + 18} textAnchor="middle" fontSize="11" fontWeight={isT ? '700' : '500'} fill={isT ? '#3b82f6' : (isDarkMode ? '#64748b' : '#9ca3af')}>{lbl}</text>
                      <text x={x + BW / 2} y={H + 34} textAnchor="middle" fontSize="9" fill={isDarkMode ? '#475569' : '#cbd5e1'}>{dt}</text>
                    </g>
                  );
                })}
                <line x1={0} y1={H} x2={TW} y2={H} stroke={isDarkMode ? '#334155' : '#e2e8f0'} strokeWidth="1.5" />
              </svg>
            );
          })()}
        </div>

        {/* Payment Donut */}
        <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 14, padding: '20px 22px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={ts} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>
            <span style={{ fontSize: 14, fontWeight: 700, color: tp }}>{t("Payment Methods", "পেমেন্ট পদ্ধতি")}</span>
          </div>
          <div style={{ fontSize: 12, color: ts, marginBottom: 18 }}>{t("Today's breakdown", "আজকের বিভাজন")}</div>
          {(() => {
            const ti = invoices.filter((inv: any) => recordDay(inv) === dayNow);
            const tot = ti.length, t1 = tot || 1;
            const cash = ti.filter((i: any) => (i.paymentMethod || '').toLowerCase().includes('cash')).length;
            const mob = ti.filter((i: any) => { const p = (i.paymentMethod || '').toLowerCase(); return p.includes('bkash') || p.includes('nagad') || p.includes('rocket') || p.includes('mobile'); }).length;
            const due = Math.max(0, tot - cash - mob);
            const sl = [{ pct: Math.round((cash / t1) * 100), color: '#22c55e', label: 'Cash', icon: '💵' }, { pct: Math.round((mob / t1) * 100), color: '#8b5cf6', label: 'bKash/Nagad', icon: '📱' }, { pct: Math.max(0, 100 - Math.round((cash / t1) * 100) - Math.round((mob / t1) * 100)), color: '#ef4444', label: t('Due', 'বাকি'), icon: '📋' }];
            const R = 50, cx = 95, cy = 95, C = 2 * Math.PI * R; let off = 0;
            return (
              <div>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
                  <svg width="190" height="190" viewBox="0 0 190 190">
                    <circle cx={cx} cy={cy} r={R} fill="none" stroke={isDarkMode ? '#334155' : '#f1f5f9'} strokeWidth="22" />
                    {sl.map((s, i) => {
                      const dash = (s.pct / 100) * C;
                      const el = <circle key={i} cx={cx} cy={cy} r={R} fill="none" stroke={s.color} strokeWidth="22"
                        strokeDasharray={`${dash} ${C - dash}`} strokeDashoffset={-off + C * 0.25}
                        style={{ transform: 'rotate(-90deg)', transformOrigin: `${cx}px ${cy}px` }} strokeLinecap="round" />;
                      off += dash; return el;
                    })}
                    <text x={cx} y={cy - 10} textAnchor="middle" fontSize="26" fontWeight="800" fill={tp} fontFamily="monospace">{tot}</text>
                    <text x={cx} y={cy + 12} textAnchor="middle" fontSize="11" fill={ts} fontFamily="Inter">{t("invoices", "ইনভয়েস")}</text>
                  </svg>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {sl.map((s, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.color, flexShrink: 0 }}></div>
                      <span style={{ fontSize: 12, color: ts, flex: 1 }}>{s.label}</span>
                      <div style={{ width: 64, height: 4, borderRadius: 4, background: isDarkMode ? '#334155' : '#f1f5f9', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${s.pct}%`, background: s.color, borderRadius: 4 }}></div>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: tp, fontVariantNumeric: 'tabular-nums', width: 34, textAlign: 'right' }}>{s.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* ══ ROW 4 · INVENTORY PANELS ════════════════════════ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: 14 }}>

        {checkShouldRenderTabOption("low_stock_alerts") && (
          <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 14, overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: `1px solid ${divClr}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: isDarkMode ? 'rgba(217,119,6,0.12)' : '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: tp }}>{t("Low Stock", "কম স্টক")}</div>
                  <div style={{ fontSize: 11, color: ts }}>{t("Needs reorder", "রিঅর্ডার দরকার")}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {lowStockMedicines.length > 0 && (
                  <button
                    onClick={() => {
                      const rows = lowStockMedicines.map((m: any, i: number) => `<tr><td style="padding:6px 10px;border-bottom:1px solid #fde68a;">${i + 1}</td><td style="padding:6px 10px;border-bottom:1px solid #fde68a;font-weight:600;">${m.name}</td><td style="padding:6px 10px;border-bottom:1px solid #fde68a;text-align:center;color:#92400e;">${m.category || ''}</td><td style="padding:6px 10px;border-bottom:1px solid #fde68a;text-align:center;font-weight:800;color:#d97706;">${m.stock}</td><td style="padding:6px 10px;border-bottom:1px solid #fde68a;text-align:center;color:#b45309;">${m.lowStockAlert || activeThreshold}</td></tr>`).join('');
                      const win = window.open('', '_blank', 'width=700,height=900');
                      if (!win) return;
                      win.document.write(`<!DOCTYPE html><html><head><title>Low Stock Report</title><style>body{font-family:sans-serif;padding:24px;color:#1e293b;}h2{color:#d97706;margin-bottom:4px;}p{color:#64748b;font-size:13px;margin-bottom:16px;}table{width:100%;border-collapse:collapse;font-size:13px;}th{background:#fef3c7;padding:8px 10px;text-align:left;color:#92400e;font-weight:700;}tr:last-child td{border-bottom:none;}@media print{body{padding:0}}</style></head><body><h2>⚠️ ${t('Low Stock Report', 'কম স্টক রিপোর্ট')}</h2><p>${t('Total', 'মোট')}: ${lowStockMedicines.length} ${t('medicines need reorder', 'টি ওষুধ রিঅর্ডার দরকার')} — ${new Date().toLocaleDateString()}</p><table><thead><tr><th>#</th><th>${t('Medicine', 'ওষুধ')}</th><th>${t('Category', 'ক্যাটাগরি')}</th><th style="text-align:center">${t('Stock', 'স্টক')}</th><th style="text-align:center">${t('Alert Level', 'সতর্ক সীমা')}</th></tr></thead><tbody>${rows}</tbody></table></body></html>`);
                      win.document.close();
                      setTimeout(() => win.print(), 400);
                    }}
                    title={t("Print Low Stock List", "লো স্টক প্রিন্ট করুন")}
                    style={{ width: 28, height: 28, borderRadius: 7, background: isDarkMode ? 'rgba(217,119,6,0.15)' : '#fef3c7', border: '1px solid #fde68a', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>
                  </button>
                )}
                <span style={{ fontSize: 15, fontWeight: 800, color: '#d97706', fontVariantNumeric: 'tabular-nums', background: isDarkMode ? 'rgba(217,119,6,0.12)' : '#fef3c7', border: '1px solid #fde68a', borderRadius: 8, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {lowStockMedicines.length}
                </span>
              </div>
            </div>
            <div style={{ padding: '8px 10px', maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {lowStockMedicines.length === 0
                ? <div style={{ textAlign: 'center', padding: '22px 0', fontSize: 12, color: tm, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                  <span style={{ color: tm }}>{t("All levels OK", "সব ঠিক আছে")}</span>
                </div>
                : <More list={lowStockMedicines} >{(m: any) => (
                  <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 8, background: isDarkMode ? '#0f172a' : '#fffbeb', border: isDarkMode ? '1px solid #334155' : '1px solid #fef3c7' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#d97706', flexShrink: 0, display: 'inline-block' }}></span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: tp, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#d97706', fontVariantNumeric: 'tabular-nums', flexShrink: 0, marginLeft: 8, background: isDarkMode ? 'rgba(217,119,6,0.12)' : '#fef3c7', borderRadius: 5, padding: '1px 7px' }}>{m.stock}</span>
                  </div>
                )}</More>}
            </div>
          </div>
        )}

        {checkShouldRenderTabOption("stock_out_view") && (
          <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 14, overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: `1px solid ${divClr}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: isDarkMode ? 'rgba(220,38,38,0.12)' : '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /></svg>
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: tp }}>{t("Out of Stock", "স্টক আউট")}</div>
                  <div style={{ fontSize: 11, color: ts }}>{t("Immediate action", "এখনই ব্যবস্থা নিন")}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {stockOutMedicines.length > 0 && (
                  <button
                    onClick={() => {
                      const rows = stockOutMedicines.map((m: any, i: number) => `<tr><td style="padding:6px 10px;border-bottom:1px solid #fecaca;">${i + 1}</td><td style="padding:6px 10px;border-bottom:1px solid #fecaca;font-weight:600;">${m.name}</td><td style="padding:6px 10px;border-bottom:1px solid #fecaca;text-align:center;color:#7f1d1d;">${m.category || ''}</td><td style="padding:6px 10px;border-bottom:1px solid #fecaca;text-align:center;font-weight:800;color:#dc2626;">${m.rack || '-'}</td></tr>`).join('');
                      const win = window.open('', '_blank', 'width=700,height=900');
                      if (!win) return;
                      win.document.write(`<!DOCTYPE html><html><head><title>Out of Stock Report</title><style>body{font-family:sans-serif;padding:24px;color:#1e293b;}h2{color:#dc2626;margin-bottom:4px;}p{color:#64748b;font-size:13px;margin-bottom:16px;}table{width:100%;border-collapse:collapse;font-size:13px;}th{background:#fee2e2;padding:8px 10px;text-align:left;color:#7f1d1d;font-weight:700;}tr:last-child td{border-bottom:none;}@media print{body{padding:0}}</style></head><body><h2>🚫 ${t('Out of Stock Report', 'স্টক আউট রিপোর্ট')}</h2><p>${t('Total', 'মোট')}: ${stockOutMedicines.length} ${t('medicines out of stock', 'টি ওষুধ স্টক শেষ')} — ${new Date().toLocaleDateString()}</p><table><thead><tr><th>#</th><th>${t('Medicine', 'ওষুধ')}</th><th>${t('Category', 'ক্যাটাগরি')}</th><th style="text-align:center">${t('Rack', 'র‍্যাক')}</th></tr></thead><tbody>${rows}</tbody></table></body></html>`);
                      win.document.close();
                      setTimeout(() => win.print(), 400);
                    }}
                    title={t("Print Out of Stock List", "স্টক আউট প্রিন্ট করুন")}
                    style={{ width: 28, height: 28, borderRadius: 7, background: isDarkMode ? 'rgba(220,38,38,0.15)' : '#fee2e2', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>
                  </button>
                )}
                <span style={{ fontSize: 15, fontWeight: 800, color: '#dc2626', fontVariantNumeric: 'tabular-nums', background: isDarkMode ? 'rgba(220,38,38,0.12)' : '#fee2e2', border: '1px solid #fecaca', borderRadius: 8, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {stockOutMedicines.length}
                </span>
              </div>
            </div>
            <div style={{ padding: '8px 10px', maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {stockOutMedicines.length === 0
                ? <div style={{ textAlign: 'center', padding: '22px 0', fontSize: 12, color: tm, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                  <span style={{ color: tm }}>{t("No stock-out", "স্টক আউট নেই")}</span>
                </div>
                : <More list={stockOutMedicines} >{(m: any) => (
                  <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 8, background: isDarkMode ? '#0f172a' : '#fef2f2', border: isDarkMode ? '1px solid #334155' : '1px solid #fecaca' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#dc2626', flexShrink: 0, display: 'inline-block' }}></span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: tp, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</span>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#dc2626', background: isDarkMode ? 'rgba(220,38,38,0.15)' : '#fee2e2', border: '1px solid #fecaca', borderRadius: 5, padding: '2px 7px', flexShrink: 0 }}>{t("OUT", "শেষ")}</span>
                  </div>
                )}</More>}
            </div>
          </div>
        )}

        {checkShouldRenderTabOption("expired_meds_view") && (
          <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 14, overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: `1px solid ${divClr}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: isDarkMode ? 'rgba(124,58,237,0.12)' : '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: tp }}>{t("Expiry Alerts", "মেয়াদ সতর্কতা")}</div>
                  <div style={{ fontSize: 11, color: ts }}>{t("Expired + 30 days", "মেয়াদোত্তীর্ণ + ৩০ দিন")}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {(expiredMedicines.length + expiringSoonMedicines.length) > 0 && (
                  <button
                    onClick={() => {
                      const expRows = expiredMedicines.map((m: any, i: number) => `<tr style="background:#fef2f2"><td style="padding:6px 10px;border-bottom:1px solid #fecaca;">${i + 1}</td><td style="padding:6px 10px;border-bottom:1px solid #fecaca;font-weight:600;">${m.name}</td><td style="padding:6px 10px;border-bottom:1px solid #fecaca;text-align:center;color:#7f1d1d;">${m.category || ''}</td><td style="padding:6px 10px;border-bottom:1px solid #fecaca;text-align:center;font-weight:800;color:#dc2626;">${m.expire}</td><td style="padding:6px 10px;border-bottom:1px solid #fecaca;text-align:center;font-weight:700;color:#dc2626;">${t('EXPIRED', 'মেয়াদ শেষ')}</td></tr>`).join('');
                      const soonRows = expiringSoonMedicines.map((m: any, i: number) => `<tr style="background:#fffbeb"><td style="padding:6px 10px;border-bottom:1px solid #fde68a;">${expiredMedicines.length + i + 1}</td><td style="padding:6px 10px;border-bottom:1px solid #fde68a;font-weight:600;">${m.name}</td><td style="padding:6px 10px;border-bottom:1px solid #fde68a;text-align:center;color:#92400e;">${m.category || ''}</td><td style="padding:6px 10px;border-bottom:1px solid #fde68a;text-align:center;font-weight:800;color:#d97706;">${m.expire}</td><td style="padding:6px 10px;border-bottom:1px solid #fde68a;text-align:center;font-weight:700;color:#d97706;">${t('SOON', 'শীঘ্রই')}</td></tr>`).join('');
                      const win = window.open('', '_blank', 'width=700,height=900');
                      if (!win) return;
                      win.document.write(`<!DOCTYPE html><html><head><title>Expiry Alert Report</title><style>body{font-family:sans-serif;padding:24px;color:#1e293b;}h2{color:#7c3aed;margin-bottom:4px;}p{color:#64748b;font-size:13px;margin-bottom:16px;}table{width:100%;border-collapse:collapse;font-size:13px;}th{background:#f5f3ff;padding:8px 10px;text-align:left;color:#5b21b6;font-weight:700;}tr:last-child td{border-bottom:none;}@media print{body{padding:0}}</style></head><body><h2>⏰ ${t('Expiry Alert Report', 'মেয়াদ সতর্কতা রিপোর্ট')}</h2><p>${t('Expired', 'মেয়াদ শেষ')}: ${expiredMedicines.length} | ${t('Expiring Soon', 'শীঘ্রই শেষ')}: ${expiringSoonMedicines.length} — ${new Date().toLocaleDateString()}</p><table><thead><tr><th>#</th><th>${t('Medicine', 'ওষুধ')}</th><th>${t('Category', 'ক্যাটাগরি')}</th><th style="text-align:center">${t('Expiry Date', 'মেয়াদ তারিখ')}</th><th style="text-align:center">${t('Status', 'অবস্থা')}</th></tr></thead><tbody>${expRows}${soonRows}</tbody></table></body></html>`);
                      win.document.close();
                      setTimeout(() => win.print(), 400);
                    }}
                    title={t("Print Expiry List", "মেয়াদ লিস্ট প্রিন্ট করুন")}
                    style={{ width: 28, height: 28, borderRadius: 7, background: isDarkMode ? 'rgba(124,58,237,0.15)' : '#f5f3ff', border: '1px solid #ddd6fe', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>
                  </button>
                )}
                <span style={{ fontSize: 15, fontWeight: 800, color: '#7c3aed', fontVariantNumeric: 'tabular-nums', background: isDarkMode ? 'rgba(124,58,237,0.12)' : '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 8, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {expiredMedicines.length + expiringSoonMedicines.length}
                </span>
              </div>
            </div>
            <div style={{ padding: '8px 10px', maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {expiredMedicines.length === 0 && expiringSoonMedicines.length === 0
                ? <div style={{ textAlign: 'center', padding: '22px 0', fontSize: 12, color: tm, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                  <span style={{ color: tm }}>{t("No expiry issues", "মেয়াদ ঠিক আছে")}</span>
                </div>
                : <>
                  <More list={expiredMedicines} >{(m: any) => (
                    <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 8, background: isDarkMode ? '#0f172a' : '#fef2f2', border: isDarkMode ? '1px solid #334155' : '1px solid #fecaca' }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: tp, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 130 }}>{m.name}</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#dc2626', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>{m.expire}</span>
                    </div>
                  )}</More>
                  <More list={expiringSoonMedicines} >{(m: any) => (
                    <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 8, background: isDarkMode ? '#0f172a' : '#fffbeb', border: isDarkMode ? '1px solid #334155' : '1px solid #fef3c7' }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: tp, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 130 }}>{m.name}</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#d97706', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>{m.expire}</span>
                    </div>
                  )}</More>
                </>
              }
            </div>
          </div>
        )}
      </div>

      {/* ══ ROW 5 · STOCK BY CATEGORY ═══════════════════════ */}
      {checkShouldRenderTabOption("category_wise_stock") && (
        <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 14, padding: '18px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={ts} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
            <span style={{ fontSize: 13, fontWeight: 700, color: tp }}>{t("Stock by Category", "ক্যাটাগরি অনুযায়ী স্টক")}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(88px,1fr))', gap: 8 }}>
            {allCategories.map((cat: string) => {
              const qty = countStockByCategory(cat);
              if (qty === 0) return null;
              const pal = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6', '#f97316', '#84cc16'];
              const col = pal[cat.length % pal.length];
              return (
                <div key={cat} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '12px 8px', borderRadius: 10, background: isDarkMode ? inputBg : `${col}0d`, border: isDarkMode ? `1px solid ${border}` : `1px solid ${col}22`, textAlign: 'center', gap: 4, cursor: 'default', transition: 'all .15s' }}>
                  <span style={{ fontSize: 20, fontWeight: 800, color: col, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{qty}</span>
                  <span style={{ fontSize: 10, fontWeight: 600, color: isDarkMode ? '#64748b' : '#6b7280', lineHeight: 1.3, wordBreak: 'break-word' }}>{cat}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
