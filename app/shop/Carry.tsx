"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
// B/F and C/F on the screen: the cash box of a day, the summary under the
// reports, and the account page of one customer or company.
import React, { useMemo, useState } from 'react';
import { shopDay, displayTime, recordDay } from '../../lib/accounting';
import { boxOf, companyPage, customerPage, debtsOf, duesOf, stockOf, type Box, type Statement } from '../../lib/carry';
import { Icon } from './icons';
import { DRAWER_LINES, redIf, redIfMinus } from './shared';
import type { Shop } from './useShop';

export const BF: [string, string] = ['Brought forward (B/F)', 'আগের জের (B/F)'], CF: [string, string] = ['Carried forward (C/F)', 'পরের দিনের জের (C/F)'];
const PLACES: [string, string][] = [['Home', 'বাড়ি'], ['Bank', 'ব্যাংক'], ['Change money', 'ভাংতি'], ['Other', 'অন্যান্য']];
const move = (day: string, n: number) => shopDay(new Date(`${day}T06:00:00Z`).getTime() + n * 864e5);
const money = (n: number) => n.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const dayText = (day: string, bn: boolean) => new Date(`${day}T06:00:00Z`).toLocaleDateString(bn ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', year: 'numeric' });

/** The lines of a box, for the screen, the paper and the receipt printer. */
export const boxLines = (box: Box, t: Shop['t']): { label: string; value: number; strong?: boolean }[] => [
  { label: box.entries.some(e => e.type === 'CASH_COUNT' && recordDay(e) === box.firstDay) ? t('Counted at the start (B/F)', 'শুরুতে গোনা (B/F)') : t(...BF), value: box.bf, strong: true },
  ...DRAWER_LINES.filter(([type]) => box.lines[type]).map(([type, en, bn]) => ({ label: t(en, bn).replace(/:$/, ''), value: box.lines[type] })),
  ...(box.diff ? [{ label: box.diff < 0 ? t('Short when counted', 'গোনার সময় কম') : t('Extra when counted', 'গোনার সময় বেশি'), value: box.diff }] : []),
  { label: t(...CF), value: box.cf, strong: true },
];

export function CashBox({ shop }: { shop: Shop }) {
  const { t, language, cashLedger, currencySymbol: tk, currentUserRole, boxCount, boxMove, boxRemove } = shop;
  const today = shopDay(), [day, setDay] = useState(today), [counted, setCounted] = useState(''), [moving, setMoving] = useState(false);
  const [amount, setAmount] = useState(''), [direction, setDirection] = useState<'OUT' | 'IN'>('OUT'), [place, setPlace] = useState(0);
  const box = useMemo(() => boxOf(cashLedger, day, day), [cashLedger, day]), now = day === today;
  const n = parseFloat(counted), gap = box && counted.trim() && n >= 0 ? Math.round((n - box.cf) * 100) / 100 : 0;
  const saveCount = () => { if (boxCount(counted)) setCounted(''); };
  const saveMove = () => { if (boxMove(amount, direction, t(...PLACES[place]))) { setAmount(''); setMoving(false); } };
  return (
    <section className="p-4 sm:p-5 rounded-xl border bg-surface border-line print:hidden" aria-label={t('Cash box', 'ক্যাশ বাক্স')}>
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-lg">{t('Cash box', 'ক্যাশ বাক্স')}</h3>
        <div className="flex items-center gap-1">
          <button type="button" className="btn btn-icon btn-sm" aria-label={t('Day before', 'আগের দিন')} onClick={() => setDay(move(day, -1))}><Icon name="left" size={17} /></button>
          <span className="min-w-[96px] text-center font-medium">{now ? t('Today', 'আজ') : dayText(day, language === 'bn')}</span>
          <button type="button" className="btn btn-icon btn-sm" aria-label={t('Day after', 'পরের দিন')} disabled={now} onClick={() => setDay(move(day, 1))}><Icon name="right" size={17} /></button>
        </div>
      </div>

      {box ? (
        <div className="divide-y divide-line">
          {boxLines(box, t).map((x, i, all) => (
            <div key={x.label} className={`flex items-baseline justify-between gap-3 py-2.5 ${x.strong ? 'font-semibold' : ''}`}>
              <span className={x.value < 0 ? 'text-bad' : x.strong ? '' : 'text-mute'}>{i === all.length - 1 && now ? t('Should be in the box now (C/F)', 'এখন বাক্সে থাকার কথা (C/F)') : x.label}</span>
              <span className={`tnum whitespace-nowrap ${i === all.length - 1 ? 'display text-[34px]' : ''} ${x.value < 0 ? 'text-bad' : ''}`}>{!x.strong && x.value > 0 ? '+' : ''}{money(x.value)} {tk}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-4 text-mute">{now
          ? t('Count the money in the box now and write it below. From then on every day starts with the money of the day before (B/F).', 'এখন বাক্সের টাকা গুনে নিচে লিখুন। এরপর থেকে প্রতিদিন আগের দিনের টাকা (B/F) দিয়ে নিজে থেকেই শুরু হবে।')
          : t('The box had not been counted yet on this day.', 'এই দিন পর্যন্ত বাক্সের টাকা গোনা হয়নি।')}</p>
      )}

      {now && (
        <div className="mt-3 rounded-xl bg-tint p-3 sm:p-4 flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">{t('Money you counted in the box', 'গুনে বাক্সে কত টাকা পেলেন')}
            <span className="flex gap-2">
              <input type="number" inputMode="decimal" min={0} value={counted} onChange={e => setCounted(e.target.value)} onKeyDown={e => e.key === 'Enter' && saveCount()} className="flex-1 min-w-0 !text-lg font-semibold" />
              <button type="button" className="btn btn-primary" disabled={!(n >= 0)} onClick={saveCount}>{t('Save count', 'গোনা সেভ করুন')}</button>
            </span>
          </label>
          {box && counted.trim() !== '' && n >= 0 && <p role="status" className={`font-medium ${gap === 0 ? 'text-good' : gap < 0 ? 'text-bad' : 'text-warn'}`}>{gap === 0 ? t('Matches the books.', 'হিসাবের সাথে মিলেছে।') : gap < 0 ? `${money(-gap)} ${tk} ${t('less than the books', 'কম আছে')}` : `${money(gap)} ${tk} ${t('more than the books', 'বেশি আছে')}`}</p>}
          {!moving ? <button type="button" className="btn self-start" onClick={() => setMoving(true)}><Icon name="wallet" size={17} />{t('Took money out or put some in', 'বাক্স থেকে টাকা নিলাম / রাখলাম')}</button> : (
            <div className="flex flex-col gap-2.5 pt-3 border-t border-line">
              <div className="seg self-start !bg-surface" role="group">
                <button type="button" aria-pressed={direction === 'OUT'} onClick={() => setDirection('OUT')}>{t('Took out', 'নিয়ে গেলাম')}</button>
                <button type="button" aria-pressed={direction === 'IN'} onClick={() => setDirection('IN')}>{t('Put in', 'রাখলাম')}</button>
              </div>
              <div className="flex flex-wrap gap-2">
                <input type="number" inputMode="decimal" min={0} value={amount} onChange={e => setAmount(e.target.value)} placeholder={t('Amount', 'কত টাকা')} aria-label={t('Amount', 'কত টাকা')} className="flex-1 min-w-[130px]" />
                <select value={place} onChange={e => setPlace(+e.target.value)} aria-label={t('Where', 'কোথায়')}>{PLACES.map((p, i) => <option key={p[0]} value={i}>{t(...p)}</option>)}</select>
              </div>
              <div className="flex gap-2 justify-end"><button type="button" className="btn" onClick={() => setMoving(false)}>{t('Cancel', 'বাতিল')}</button><button type="button" className="btn btn-primary" disabled={!(parseFloat(amount) > 0)} onClick={saveMove}>{t('Save', 'সেভ করুন')}</button></div>
              <p className="text-[13px] text-mute">{t('This is not an expense. It only keeps the box right.', 'এটা খরচ হিসেবে ধরা হয় না, শুধু বাক্সের হিসাব ঠিক রাখে।')}</p>
            </div>
          )}
        </div>
      )}

      {!!box?.entries.length && (
        <ul className="mt-3 divide-y divide-line">
          {box.entries.map(e => (
            <li key={e.ledgerId} className="flex items-center gap-3 py-2 text-[13.5px]">
              <span className="text-faint tnum">{displayTime(new Date(e.timestamp)).replace(/:\d\d(?= )/, '')}</span>
              <span className="flex-1 min-w-0 text-mute">{e.type === 'CASH_COUNT' ? <>{t('Counted', 'গোনা')} <b className="text-ink tnum">{money(e.balance)}</b>{e.difference ? <span className={e.difference < 0 ? 'text-bad' : 'text-warn'}> ({e.difference > 0 ? '+' : ''}{money(e.difference)})</span> : ''}</> : <>{e.direction === 'OUT' ? t('Took out', 'নেওয়া') : t('Put in', 'রাখা')} <b className="text-ink tnum">{money(e.amount)}</b>{e.note ? ` · ${e.note}` : ''}</>}{e.by ? ` · ${e.by === 'STAFF' ? t('Staff', 'স্টাফ') : t('Admin', 'অ্যাডমিন')}` : ''}</span>
              {currentUserRole === 'ADMIN' && <button type="button" className="btn btn-icon btn-sm hover:!text-bad" aria-label={t('Delete', 'মুছুন')} onClick={() => boxRemove(e.ledgerId)}><Icon name="trash" size={15} /></button>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** B/F, what was added, what was taken off, C/F: of everything, for one period. */
export function CarryTable({ shop, from, to }: { shop: Shop; from: string; to: string }) {
  const { t, invoices, dueCollectionLog, paymentLedger, dueList, purchaseList, cashLedger, medicines, stockMovements, currentUserRole, checkShouldRenderTabOption: may, currencySymbol: tk } = shop;
  const admin = currentUserRole === 'ADMIN', seeBox = may('cash_box'), seeDue = may('due_list_view');
  const rows = useMemo(() => {
    const out: { name: string; owed?: boolean; bf: number; up: number; down: number; cf: number }[] = [];
    const box = seeBox ? boxOf(cashLedger, from, to) : null;
    if (box) {
      const all = [...Object.values(box.lines), box.diff], up = all.reduce((s, v) => s + Math.max(0, v), 0), down = all.reduce((s, v) => s + Math.max(0, -v), 0);
      out.push({ name: t('Cash box', 'ক্যাশ বাক্স'), bf: box.bf, up, down, cf: box.cf });
    }
    if (seeDue) out.push({ name: t('Customers owe us', 'গ্রাহকের কাছে পাওনা'), owed: true, ...duesOf({ invoices, dueLog: dueCollectionLog, payments: paymentLedger, dueList }, from, to) });
    if (admin) {
      out.push({ name: t('We owe companies', 'কোম্পানির দেনা'), owed: true, ...debtsOf({ purchases: purchaseList, payments: paymentLedger }, from, to) });
      const sum = { bf: 0, up: 0, down: 0, cf: 0 };
      for (const x of stockOf({ meds: medicines, movements: stockMovements }, from, to)) for (const k of ['bf', 'up', 'down', 'cf'] as const) sum[k] += x[k] * (x.med.buyPrice || 0);
      out.push({ name: t('Stock, at buying price', 'স্টক (ক্রয় মূল্যে)'), ...sum });
    }
    return { out, noBox: seeBox && !box };
  }, [t, seeBox, seeDue, admin, invoices, dueCollectionLog, paymentLedger, dueList, purchaseList, cashLedger, medicines, stockMovements, from, to]);
  if (!rows.out.length) return null;
  return (
    <div className="mb-5">
      <h4 className="mb-1">{t('Brought and carried forward', 'জের: আগে থেকে আসা ও পরে যাওয়া')}</h4>
      <table className="w-full text-left text-sm border-collapse stack">
        <thead><tr className="border-b border-line text-mute"><th className="p-2">{t('Account', 'হিসাব')}</th><th className="p-2 text-right">{t('B/F', 'আগের জের (B/F)')}</th><th className="p-2 text-right">{t('Added', 'যোগ')}</th><th className="p-2 text-right">{t('Taken off', 'বিয়োগ')}</th><th className="p-2 text-right">{t('C/F', 'শেষ জের (C/F)')}</th></tr></thead>
        <tbody>{rows.out.map(x => (
          <tr key={x.name} className="border-b border-line">
            <td className="p-2 font-semibold k-name">{x.name}</td>
            <td data-l={t('B/F', 'আগের জের (B/F)')} className={`p-2 text-right tnum ${redIfMinus(x.bf)}`}>{money(x.bf)}</td>
            <td data-l={t('Added', 'যোগ')} className="p-2 text-right tnum text-mute">{x.up ? '+' : ''}{money(x.up)}</td>
            <td data-l={t('Taken off', 'বিয়োগ')} className="p-2 text-right tnum text-mute">{x.down ? '−' : ''}{money(x.down)}</td>
            <td data-l={t('C/F', 'শেষ জের (C/F)')} className={`p-2 text-right tnum font-semibold ${x.owed ? redIf(x.cf) : redIfMinus(x.cf)}`}>{money(x.cf)} {tk}</td>
          </tr>
        ))}</tbody>
      </table>
      {rows.noBox && <p className="mt-2 text-[13px] text-mute">{t('The cash box appears here from the first count in Day closing.', 'ক্লোজিং পেজে প্রথমবার টাকা গোনার পর থেকে ক্যাশ বাক্সও এখানে আসবে।')}</p>}
    </div>
  );
}

const KIND: Record<string, [string, string]> = { SALE: ['Bill', 'রশিদ'], RETURN: ['Return', 'ফেরত'], PAID: ['Paid', 'পরিশোধ'], ADJUST: ['Written in by hand', 'হাতে লেখা'], PURCHASE: ['Purchase', 'ক্রয়'] };
/** One page of the account book. `customer` is an entry of the due list. */
export function AccountPage({ shop, customer, company, close }: { shop: Shop; customer?: any; company?: string; close: () => void }) {
  const { t, language, invoices, dueCollectionLog, paymentLedger, dueList, purchaseList, posPrintReport, currencySymbol: tk } = shop;
  const today = shopDay(), [span, setSpan] = useState('month');
  const from = span === 'month' ? `${today.slice(0, 7)}-01` : span === 'three' ? move(today, -90) : '0000-01-01';
  const live = customer && (dueList.find((d: any) => d.id === customer.id) ?? { ...customer, totalDue: 0 });
  const page: Statement = useMemo(() => customer
    ? customerPage({ invoices, dueLog: dueCollectionLog, payments: paymentLedger, dueList }, live, from)
    : companyPage({ purchases: purchaseList, payments: paymentLedger }, company!, from),
  [customer, company, live, invoices, dueCollectionLog, paymentLedger, dueList, purchaseList, from]);
  const name = customer?.customerName ?? company, bn = language === 'bn';
  const what = (x: Statement['rows'][number]) => `${t(...KIND[x.kind])}${x.ref ? ` ${x.ref}` : ''}`;
  const print = () => posPrintReport(` ${name}`, [t('Date', 'তারিখ'), t('Entry', 'বিবরণ'), '+/-', t('Balance', 'জের')],
    [[span === 'all' ? '' : dayText(from, bn), 'B/F', '', money(page.bf)], ...page.rows.map(x => [dayText(x.day, bn), what(x), money(x.amount), money(x.balance)])],
    [{ label: t('Balance now (C/F)', 'এখন মোট (C/F)'), value: `${money(page.cf)} ${tk}`, emphasize: true }]);
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 print:hidden" onMouseDown={e => { if (e.target === e.currentTarget) close(); }}>
      <div role="dialog" aria-label={name} className="w-full max-w-xl max-h-[92dvh] flex flex-col border">
        <div className="flex items-start gap-2 p-4 border-b border-line">
          <div className="flex-1 min-w-0"><h3 className="text-lg truncate">{name}</h3><p className="text-mute">{customer ? customer.phone !== 'N/A' && customer.phone : t('What we owe this company', 'এই কোম্পানির কাছে আমাদের দেনা')}</p></div>
          <button type="button" className="btn btn-sm" onClick={print}><Icon name="print" size={16} />{t('Print', 'প্রিন্ট')}</button>
          <button type="button" className="btn btn-icon btn-sm" aria-label={t('Close', 'বন্ধ করুন')} onClick={close}><Icon name="close" size={18} /></button>
        </div>
        <div className="px-4 pt-3"><div className="seg" role="group">{([['month', 'This month', 'এই মাস'], ['three', '3 months', '৩ মাস'], ['all', 'Everything', 'সব']] as const).map(([k, en, b]) => <button key={k} type="button" aria-pressed={span === k} onClick={() => setSpan(k)}>{t(en, b)}</button>)}</div></div>
        <div className="overflow-y-auto p-4">
          <div className="flex justify-between py-2.5 border-b border-line font-semibold"><span>{t(...BF)}</span><span className="tnum">{money(page.bf)} {tk}</span></div>
          {page.rows.map((x, i) => (
            <div key={i} className="flex items-baseline gap-3 py-2.5 border-b border-line">
              <span className="flex-1 min-w-0"><span className="block break-words">{what(x)}</span><span className="block text-[13px] text-faint">{dayText(x.day, bn)}{x.note ? ` · ${x.note}` : ''}</span></span>
              <span className={`tnum whitespace-nowrap ${x.amount > 0 ? 'text-bad' : 'text-good'}`}>{x.amount > 0 ? '+' : '−'}{money(Math.abs(x.amount))}</span>
              <span className="w-24 text-right tnum font-medium">{money(x.balance)}</span>
            </div>
          ))}
          {!page.rows.length && <p className="py-6 text-center text-mute">{t('Nothing in this period.', 'এই সময়ে কোনো লেনদেন নেই।')}</p>}
          <div className="flex items-baseline justify-between pt-3 font-semibold"><span>{t('Balance now (C/F)', 'এখন মোট (C/F)')}</span><span className={`display text-[34px] ${redIf(page.cf)}`}>{money(page.cf)} {tk}</span></div>
        </div>
      </div>
    </div>
  );
}

/** Pieces of each medicine for a month: start, came in, went out, end. */
export function StockBook({ shop }: { shop: Shop }) {
  const { t, medicines, stockMovements, posPrintReport } = shop;
  const today = shopDay(), [month, setMonth] = useState(today.slice(0, 7)), [text, setText] = useState(''), [shown, setShown] = useState(40);
  const lines = useMemo(() => stockOf({ meds: medicines, movements: stockMovements }, `${month}-01`, `${month}-31`), [medicines, stockMovements, month]);
  const q = text.trim().toLowerCase();
  // Medicines that moved come first; the others only with their unchanged number.
  const list = useMemo(() => lines.filter(x => !q || x.med.name.toLowerCase().includes(q)).sort((a, b) => (b.up + b.down) - (a.up + a.down)), [lines, q]);
  const heads = [t('Start (B/F)', 'শুরু (B/F)'), t('In', 'এসেছে'), t('Out', 'গেছে'), t('End (C/F)', 'শেষ (C/F)')];
  return (
    <div className="print:hidden">
      <div className="flex flex-wrap gap-2 mb-3">
        <input type="month" value={month} max={today.slice(0, 7)} onChange={e => e.target.value && setMonth(e.target.value)} aria-label={t('Month', 'মাস')} />
        <input type="text" value={text} onChange={e => { setText(e.target.value); setShown(40); }} placeholder={t('Search medicine...', 'ওষুধ খুঁজুন...')} className="flex-1 min-w-[160px]" />
        <button type="button" className="btn" onClick={() => posPrintReport(` ${t('Stock B/F', 'স্টকের জের')} ${month}`, [t('Medicine', 'ওষুধ'), 'B/F', '+', '-', 'C/F'], list.filter(x => q || x.up || x.down).map(x => [x.med.name, x.bf, x.up, x.down, x.cf]), [])}><Icon name="print" />{t('Print', 'প্রিন্ট')}</button>
      </div>
      <table className="w-full text-left text-sm border-collapse stack">
        <thead><tr className="border-b border-line text-mute"><th className="p-2.5">{t('Medicine', 'ওষুধ')}</th>{heads.map(h => <th key={h} className="p-2.5 text-right">{h}</th>)}</tr></thead>
        <tbody>{list.slice(0, shown).map(x => (
          <tr key={x.med.id} className="border-b border-line">
            <td className="p-2.5 font-medium k-name">{x.med.name}</td>
            {[x.bf, x.up, x.down, x.cf].map((v, i) => <td key={i} data-l={heads[i]} className={`p-2.5 text-right tnum ${i === 0 || i === 3 ? 'font-semibold' : v ? '' : 'text-faint'}`}>{i === 1 && v ? '+' : i === 2 && v ? '−' : ''}{v}</td>)}
          </tr>
        ))}</tbody>
      </table>
      {list.length > shown && <button type="button" className="btn w-full mt-2" onClick={() => setShown(shown + 80)}>{t('Show more', 'আরও দেখুন')} ({list.length - shown})</button>}
    </div>
  );
}
