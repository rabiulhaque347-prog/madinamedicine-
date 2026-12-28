// ============================================================
// ACCOUNTING RULES — the one place where shop records change.
// Every function is pure: (books, input) -> new books. No network, no
// React. A list that does not change keeps the same reference, so the
// store only saves (and the screen only redraws) what really changed.
//
// Identities that must always hold (checked by lib/accounting.test.ts):
//   cash ledger (IN - OUT) = cash at sale + due collected - cash refunds - expenses
//                            - purchases paid from the drawer (purchase.cashPaid)
//                            (without BOX_MOVE: the owner's own money in or out of the box)
//   profit                 = bill - VAT - cost of the goods (VAT belongs to the government)
//   sum(due list)          = sum(invoice.due) - due collected + due adjustments
//   medicine.stock         = resultingStock of its newest stock movement
// ============================================================
/* eslint-disable @typescript-eslint/no-explicit-any */

export type Rec = Record<string, any>;
export interface Books {
  meds: Rec[]; invoices: Rec[]; purchases: Rec[]; dueList: Rec[]; dueLog: Rec[];
  expenses: Rec[]; payments: Rec[]; cash: Rec[]; movements: Rec[]; audit: Rec[];
  companies: string[]; medNames: string[]; medMeta: Rec[];
}

export const emptyBooks = (): Books => ({
  meds: [], invoices: [], purchases: [], dueList: [], dueLog: [], expenses: [], payments: [],
  cash: [], movements: [], audit: [], companies: [], medNames: [], medMeta: [],
});

/** Round money to 2 decimals (avoids 0.1 + 0.2 style drift in the books). */
export const r2 = (n: unknown): number => {
  const v = Number(n);
  return Number.isFinite(v) ? Math.round((v + Number.EPSILON) * 100) / 100 + 0 : 0; // "+ 0" turns -0 into 0
};
const sum = (list: Rec[], f: (x: Rec) => number) => list.reduce((s, x) => s + (f(x) || 0), 0);

let seq = Math.floor(Math.random() * 1000); // two devices in the same millisecond must differ
// While an Op is being applied its ids come from the op itself, so applying the
// same op again (screen first, cloud later, or a retry) gives the same records.
let current: { op: Op; i: number } | null = null;
/** Unique numeric id (stays below Number.MAX_SAFE_INTEGER). */
export const newId = (): number => current ? current.op.n + (++current.i) : Date.now() * 1000 + (++seq % 1000);
const tag = () => current ? `${current.op.id}-${++current.i}` : `${Date.now()}-${newId()}-${Math.random().toString(36).slice(2, 6)}`;

// ── Dates ────────────────────────────────────────────────────
// The shop day is always Bangladesh time (UTC+6, no daylight saving).
const DHAKA = 6 * 3600 * 1000;
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const BN_MONTHS = ['জানু', 'ফেব', 'মার্চ', 'এপ্রি', 'মে', 'জুন', 'জুল', 'আগ', 'সেপ', 'অক্টো', 'নভে', 'ডিসে'];
export const shopDay = (t: number | Date = Date.now()): string =>
  new Date((typeof t === 'number' ? t : t.getTime()) + DHAKA).toISOString().slice(0, 10);
export const displayDate = (d: Date): string =>
  d.toLocaleDateString('en-US', { timeZone: 'Asia/Dhaka', year: 'numeric', month: 'short', day: '2-digit' });
export const displayTime = (d: Date): string =>
  d.toLocaleTimeString('en-US', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', second: '2-digit' });

const parsed = new Map<string, string>();
/** Day (YYYY-MM-DD) of an ISO timestamp or of an old display date in English or Bangla. '' if unreadable. */
export const dayOf = (value: unknown): string => {
  if (!value) return '';
  const s = String(value);
  const hit = parsed.get(s);
  if (hit !== undefined) return hit;
  let day = '';
  if (/^\d{4}-\d\d-\d\d$/.test(s)) day = s;
  else if (/^\d{4}-\d\d-\d\dT/.test(s)) { const t = Date.parse(s); day = isNaN(t) ? '' : shopDay(t); }
  else {
    const txt = s.split('|')[0].trim().replace(/[০-৯]/g, c => String(BN_DIGITS.indexOf(c)));
    const m = BN_MONTHS.findIndex(x => txt.includes(x));
    if (m >= 0) {
      const y = txt.match(/\d{4}/)?.[0], d = txt.replace(/\d{4}/, '').match(/\d{1,2}/)?.[0];
      if (y && d) day = `${y}-${String(m + 1).padStart(2, '0')}-${d.padStart(2, '0')}`;
    } else {
      const t = Date.parse(`${txt} 12:00 UTC`);
      if (!isNaN(t)) day = new Date(t).toISOString().slice(0, 10);
    }
  }
  if (parsed.size > 50000) parsed.clear();
  parsed.set(s, day);
  return day;
};
/** Day a record belongs to. The exact timestamp wins over the display text. */
export const recordDay = (r: Rec): string => dayOf(r.timestamp) || dayOf(r.date) || dayOf(r.dateString);
/** Day an invoice was returned (older returns only stored a display text). */
export const returnDay = (inv: Rec): string =>
  dayOf(inv.returnDetails?.returnedAt) || dayOf(inv.returnDetails?.timestamp) || recordDay(inv);

export const totals = (invoices: Rec[]) => ({
  sales: r2(sum(invoices, i => i.finalBill)),
  profit: r2(sum(invoices, i => i.profit)),
});
/** Money physically handed back for a return (older returns: the whole refund). */
export const cashRefundOf = (inv: Rec): number => inv.returnDetails?.action === 'CASH_REFUND'
  ? inv.returnDetails.cashRefunded ?? inv.returnDetails.refundedAmount ?? 0 : 0;
/** Money taken at the counter for this bill (excludes any older due paid at the same time). */
export const cashAtSale = (i: Rec): number =>
  Math.min(i.cashReceived ?? i.finalBill ?? 0, r2((i.finalBill ?? 0) + (i.returnDetails?.refundedAmount || 0) - (i.storeCreditUsed || 0)));

// ── Stock movements: always derived from the real before/after stock ──
const movementsFor = (before: Rec[], after: Rec[], type: string, transactionId: string, reference: string, at: string, extra: Rec = {}): Rec[] => {
  const old = new Map(before.map(m => [m.id, m]));
  const out: Rec[] = [];
  for (const m of after) {
    const prev = old.get(m.id)?.stock ?? 0;
    if (old.get(m.id) === m || prev === m.stock) continue;
    out.push({
      movementId: `MOV-${tag()}`, transactionId, reference, medicineId: m.id, medicineName: m.name, type,
      quantity: Math.abs(m.stock - prev), direction: m.stock > prev ? 'IN' : 'OUT',
      previousStock: prev, resultingStock: m.stock, timestamp: at, dateString: displayDate(new Date(at)), ...extra,
    });
  }
  return out;
};
const changeStock = (meds: Rec[], delta: Map<any, number>): Rec[] =>
  delta.size === 0 ? meds : meds.map(m => delta.has(m.id) ? { ...m, stock: Math.max(0, (m.stock || 0) + delta.get(m.id)!) } : m);

// ── Due list ─────────────────────────────────────────────────
/** Older payments did not reduce the per-invoice rows. Oldest bills are treated as paid first. */
const openRows = (entry: Rec): Rec[] => {
  let over = r2(sum(entry.invoices || [], i => i.amount) - entry.totalDue);
  if (over <= 0) return entry.invoices || [];
  return (entry.invoices as Rec[]).map(i => {
    const cut = Math.min(over, i.amount || 0);
    over = r2(over - cut);
    return cut > 0 ? { ...i, amount: r2(i.amount - cut) } : i;
  }).filter(i => i.amount > 0);
};
const reduceDue = (list: Rec[], id: any, amount: number, invoiceId?: string): Rec[] => list.flatMap(d => {
  if (d.id !== id) return [d];
  const totalDue = r2(d.totalDue - amount);
  if (totalDue <= 0) return [];
  const rows = invoiceId
    ? openRows(d).map(i => i.invoiceId === invoiceId ? { ...i, amount: r2(i.amount - amount) } : i).filter(i => i.amount > 0)
    : openRows(d);
  return [{ ...d, totalDue, invoices: openRows({ totalDue, invoices: rows }) }];
});
export const sameCustomer = (d: Rec, name: string, phone: string) =>
  (d.customerName || '').trim().toLowerCase() === (name || '').trim().toLowerCase() && (d.phone || 'N/A') === (phone || 'N/A');
const openDueOf = (list: Rec[], inv: Rec): { entry?: Rec; open: number } => {
  const entry = list.find(d => (d.invoices || []).some((i: Rec) => i.invoiceId === inv.invoiceId))
    || list.find(d => sameCustomer(d, inv.customer, inv.phone));
  if (!entry) return { open: 0 };
  return { entry, open: r2(openRows(entry).find(i => i.invoiceId === inv.invoiceId)?.amount || 0) };
};
const dueAdjustment = (customer: string, phone: string, amount: number, note: string, at: string): Rec => ({
  paymentId: `PAY-ADJ-${tag()}`, transactionId: `TXN-DUEADJ-${tag()}`, customer, phone, amount: r2(amount),
  paymentType: 'DUE_ADJUSTMENT', note, timestamp: at, dateString: displayDate(new Date(at)),
});

// ── SALE ─────────────────────────────────────────────────────
export interface SaleInput {
  cart: Rec[]; customer: string; phone: string; discount: number; vat: number; paymentMethod: string;
  cashGiven: number; storeCredit?: number; previousDue?: Rec | null; footerMsg: string;
  transactionId: string; invoiceId: string; at?: string;
}
/** A finished sale. Small and self-contained: this is all that is uploaded per sale. */
export interface SaleOp { kind: 'sale'; id: string; at: string; invoice: Rec; dueId: number; oldDue: { id: any; customer: string; phone: string; paid: number } | null }

export const buildSale = (x: SaleInput): SaleOp => {
  const at = x.at || new Date().toISOString(), when = new Date(at);
  const items = x.cart.map(i => ({ ...i, qty: parseInt(i.qty) || 0 })).filter(i => i.qty > 0);
  const subTotal = r2(sum(items, i => i.price * i.qty));
  const discount = r2(x.discount), vat = r2(x.vat);
  const finalBill = Math.max(0, r2(subTotal + vat - discount));
  const storeCreditUsed = Math.min(r2(x.storeCredit || 0), finalBill);
  const payable = r2(finalBill - storeCreditUsed);
  const given = r2(Math.max(0, x.cashGiven));
  const forBill = Math.min(given, payable);
  const oldPaid = x.previousDue ? Math.min(r2(given - forBill), r2(x.previousDue.totalDue)) : 0;
  const invoice: Rec = {
    invoiceId: x.invoiceId, transactionId: x.transactionId, customer: x.customer, phone: x.phone || 'N/A',
    timestamp: at, dateString: `${displayDate(when)} | ${displayTime(when)}`, items, subTotal, vat, discount, finalBill,
    profit: r2(finalBill - vat - sum(items, i => (i.buyPrice || 0) * i.qty)), paymentMethod: x.paymentMethod,
    cashReceived: forBill, previousDuePaid: oldPaid, due: r2(payable - forBill), changeAmount: r2(given - forBill - oldPaid),
    footerMsg: x.footerMsg, isReturned: false, returnDetails: null,
    ...(storeCreditUsed > 0 ? { storeCreditUsed } : {}),
  };
  return {
    kind: 'sale', id: x.transactionId, at, invoice, dueId: newId(),
    oldDue: oldPaid > 0 ? { id: x.previousDue!.id, customer: x.previousDue!.customerName, phone: x.previousDue!.phone || 'N/A', paid: oldPaid } : null,
  };
};

/** Adding the same sale twice changes nothing. */
export const applySale = (b: Books, op: SaleOp): Books => {
  if (b.invoices.some(i => i.transactionId === op.id)) return b;
  const inv = op.invoice, at = op.at, dateString = displayDate(new Date(at));
  const sold = new Map<any, number>();
  for (const i of inv.items) sold.set(i.id, (sold.get(i.id) || 0) - i.qty);
  const meds = changeStock(b.meds, sold);
  const row = { transactionId: op.id, invoiceId: inv.invoiceId, customer: inv.customer, paymentMethod: inv.paymentMethod, timestamp: at, dateString };

  const cash: Rec[] = [];
  if (op.oldDue) cash.push({ ...row, ledgerId: `CASH-DUE-${op.id}`, customer: op.oldDue.customer, amount: op.oldDue.paid, type: 'DUE_COLLECTION', direction: 'IN' });
  if (inv.cashReceived > 0) cash.push({ ...row, ledgerId: `CASH-${op.id}`, amount: inv.cashReceived, type: 'CASH_SALE', direction: 'IN' });

  let dueList = op.oldDue ? reduceDue(b.dueList, op.oldDue.id, op.oldDue.paid) : b.dueList;
  if (inv.due > 0) {
    const bill = { invoiceId: inv.invoiceId, amount: inv.due, date: dateString };
    const known = dueList.find(d => sameCustomer(d, inv.customer, inv.phone));
    dueList = known
      ? dueList.map(d => d === known ? { ...d, totalDue: r2(d.totalDue + inv.due), invoices: [...openRows(d), bill] } : d)
      : [...dueList, { id: op.dueId, customerName: inv.customer, phone: inv.phone, totalDue: inv.due, invoices: [bill] }];
  }
  return {
    ...b, meds, dueList,
    invoices: [inv, ...b.invoices],
    dueLog: op.oldDue ? [{ id: op.dueId + 1, transactionId: op.id, customerName: op.oldDue.customer, phone: op.oldDue.phone, amount: op.oldDue.paid, dateString, date: at }, ...b.dueLog] : b.dueLog,
    payments: [{ ...row, paymentId: `PAY-${op.id}`, phone: inv.phone, amount: inv.finalBill, cashReceived: inv.cashReceived, dueCreated: inv.due, paymentType: 'SALE_PAYMENT' }, ...b.payments],
    cash: cash.length ? [...cash, ...b.cash] : b.cash,
    movements: [...movementsFor(b.meds, meds, 'SALE', op.id, inv.invoiceId, at), ...b.movements],
  };
};

// ── RETURN ───────────────────────────────────────────────────
/** What a return is worth: an unpaid bill is reduced first, only the rest goes back to the customer. */
export const quoteReturn = (b: Pick<Books, 'dueList'>, inv: Rec, qty: Record<string, number>) => {
  const gross = sum(inv.items, i => i.price * (qty[i.id] || 0));
  const ratio = inv.subTotal > 0 ? gross / inv.subTotal : 0;
  const refund = Math.min(inv.finalBill, Math.max(0, r2(gross + (inv.vat || 0) * ratio - (inv.discount || 0) * ratio)));
  const fromDue = Math.min(refund, openDueOf(b.dueList, inv).open);
  return { refund, fromDue, toCustomer: r2(refund - fromDue), vat: Math.min(refund, r2((inv.vat || 0) * ratio)) };
};
export const applyReturn = (b: Books, x: { invoiceId: string; qty: Record<string, number>; action: 'CASH_REFUND' | 'STORE_CREDIT'; reason: string; transactionId: string; at?: string }): Books => {
  const inv = b.invoices.find(i => i.invoiceId === x.invoiceId);
  if (!inv) throw new Error('INVOICE_NOT_FOUND');
  if (inv.returnDetails?.transactionId === x.transactionId) return b;
  if (inv.isReturned) throw new Error('ALREADY_RETURNED');
  const at = x.at || new Date().toISOString(), when = new Date(at);
  const back = (inv.items as Rec[]).filter(i => (x.qty[i.id] || 0) > 0);
  const { refund, fromDue, toCustomer, vat } = quoteReturn(b, inv, x.qty);
  // Older bills with VAT counted it as profit; those give it back the same way.
  const goods = sum(inv.items, i => (i.buyPrice || 0) * i.qty), vatBack = inv.vat > 0 && Math.abs(inv.finalBill - inv.vat - goods - inv.profit) < 0.02 ? vat : 0;
  const cost = sum(back, i => (i.buyPrice || 0) * x.qty[i.id]);
  const meds = changeStock(b.meds, new Map(back.map(i => [i.id, x.qty[i.id]])));
  const { entry } = openDueOf(b.dueList, inv);
  const row = { transactionId: x.transactionId, originalInvoiceId: inv.invoiceId, customer: inv.customer, amount: toCustomer, paymentMethod: inv.paymentMethod || 'Cash', timestamp: at, dateString: displayDate(when) };
  const paysCash = x.action === 'CASH_REFUND' && toCustomer > 0;
  return {
    ...b, meds,
    invoices: b.invoices.map(i => i !== inv ? i : {
      ...i, isReturned: true, finalBill: r2(i.finalBill - refund), profit: r2(i.profit - (refund - vatBack - cost)), due: Math.max(0, r2((i.due || 0) - fromDue)),
      returnDetails: {
        returnedItems: back.map(k => ({ id: k.id, name: k.name, qtyReturned: x.qty[k.id], pricePerUnit: k.price })),
        refundedAmount: refund, vatRefunded: vat, dueReduced: fromDue, cashRefunded: x.action === 'CASH_REFUND' ? toCustomer : 0, storeCredit: x.action === 'STORE_CREDIT' ? toCustomer : 0,
        action: x.action, reason: x.reason, transactionId: x.transactionId, returnedAt: at, timestamp: `${displayDate(when)} | ${displayTime(when)}`,
      },
    }),
    dueList: entry && fromDue > 0 ? reduceDue(b.dueList, entry.id, fromDue, inv.invoiceId) : b.dueList,
    payments: paysCash ? [{ ...row, paymentId: `PAY-REFUND-${x.transactionId}`, paymentType: 'REFUND' }, ...b.payments] : b.payments,
    cash: paysCash ? [{ ...row, ledgerId: `CASH-REFUND-${x.transactionId}`, type: 'REFUND', direction: 'OUT' }, ...b.cash] : b.cash,
    movements: [...movementsFor(b.meds, meds, 'RETURN', x.transactionId, inv.invoiceId, at), ...b.movements],
  };
};

/** Delete a bill and everything it put in the books. Items already returned are not restocked twice. */
export const applyDeleteInvoice = (b: Books, invoiceId: string, at = new Date().toISOString()): Books => {
  const inv = b.invoices.find(i => i.invoiceId === invoiceId);
  if (!inv) return b;
  const back = new Map<any, number>();
  for (const i of inv.items || []) back.set(i.id, (back.get(i.id) || 0) + (parseInt(i.qty) || 0));
  for (const r of inv.returnDetails?.returnedItems || []) back.set(r.id, (back.get(r.id) || 0) - (r.qtyReturned || 0));
  for (const [k, v] of back) if (v <= 0) back.delete(k);
  const meds = changeStock(b.meds, back);
  const { entry, open } = openDueOf(b.dueList, inv);
  const tx = inv.transactionId;
  // Money the customer paid towards an OLDER due in the same visit stays: that debt was really paid.
  const belongs = (r: Rec) => r.originalInvoiceId === invoiceId || (r.type !== 'DUE_COLLECTION' && (tx ? r.transactionId === tx : r.invoiceId === invoiceId));
  const paidLater = r2((inv.due || 0) - open);
  const payments = b.payments.filter(p => !belongs(p));
  return {
    ...b, meds,
    invoices: b.invoices.filter(i => i !== inv),
    dueList: entry && open > 0 ? reduceDue(b.dueList, entry.id, open, invoiceId) : b.dueList,
    payments: paidLater > 0 ? [dueAdjustment(inv.customer, inv.phone, paidLater, `Invoice ${invoiceId} deleted`, at), ...payments] : payments,
    cash: b.cash.filter(c => !belongs(c)),
    movements: [...movementsFor(b.meds, meds, 'ADJUSTMENT', `TXN-ADJ-DEL-${tag()}`, invoiceId, at, { note: 'Invoice deleted — stock restored' }), ...b.movements],
  };
};

// ── DUE ──────────────────────────────────────────────────────
export const applyDuePayment = (b: Books, x: { dueId: any; amount: number; transactionId: string; paymentMethod?: string; at?: string }): Books => {
  if (b.dueLog.some(l => l.transactionId === x.transactionId)) return b;
  const d = b.dueList.find(e => e.id === x.dueId);
  if (!d) throw new Error('DUE_ALREADY_PAID');
  const amount = r2(x.amount);
  if (amount <= 0) throw new Error('BAD_AMOUNT');
  if (amount > r2(d.totalDue)) throw new Error('DUE_TOO_MUCH');
  const at = x.at || new Date().toISOString(), dateString = displayDate(new Date(at));
  const row = { transactionId: x.transactionId, customer: d.customerName, amount, paymentMethod: x.paymentMethod || 'Cash', timestamp: at, dateString };
  return {
    ...b, dueList: reduceDue(b.dueList, d.id, amount),
    dueLog: [{ id: newId(), transactionId: x.transactionId, customerName: d.customerName, phone: d.phone || 'N/A', amount, dateString, date: at }, ...b.dueLog],
    payments: [{ ...row, paymentId: `PAY-DUE-${x.transactionId}`, phone: d.phone || 'N/A', paymentType: 'DUE_COLLECTION' }, ...b.payments],
    cash: [{ ...row, ledgerId: `CASH-DUE-${x.transactionId}`, type: 'DUE_COLLECTION', direction: 'IN' }, ...b.cash],
  };
};
/**
 * A due that was only written in the paper book: the customer owes more, but no
 * goods, cash or sale are recorded for it now.
 */
export const applyAddDue = (b: Books, x: { dueId: any; customer: string; phone: string; amount: number; note?: string; transactionId: string; at?: string }): Books => {
  if (b.payments.some(p => p.transactionId === x.transactionId)) return b;
  const amount = r2(x.amount), at = x.at || new Date().toISOString();
  if (amount <= 0) throw new Error('BAD_AMOUNT');
  const row = { invoiceId: x.note?.trim() || 'খাতা', transactionId: x.transactionId, amount, date: displayDate(new Date(at)) };
  // If another device just collected everything, the customer is no longer listed and starts again.
  const known = b.dueList.find(d => d.id === x.dueId) || b.dueList.find(d => sameCustomer(d, x.customer, x.phone));
  return {
    ...b,
    dueList: known
      ? b.dueList.map(d => d === known ? { ...d, totalDue: r2(d.totalDue + amount), invoices: [...openRows(d), row] } : d)
      : [...b.dueList, { id: x.dueId, customerName: x.customer, phone: x.phone || 'N/A', totalDue: amount, invoices: [row] }],
    payments: [{ ...dueAdjustment(x.customer, x.phone || 'N/A', amount, `Paper book due${x.note?.trim() ? `: ${x.note.trim()}` : ''}`, at), transactionId: x.transactionId }, ...b.payments],
  };
};
export const applyDueCorrection = (b: Books, dueId: any, correctTotal: number, at = new Date().toISOString()): Books => {
  const d = b.dueList.find(e => e.id === dueId);
  if (!d) throw new Error('DUE_ALREADY_PAID');
  const diff = r2(correctTotal - d.totalDue);
  if (diff === 0) return b;
  return {
    ...b,
    dueList: diff < 0 ? reduceDue(b.dueList, dueId, -diff) : b.dueList.map(e => e === d ? { ...e, totalDue: r2(correctTotal) } : e),
    payments: [dueAdjustment(d.customerName, d.phone || 'N/A', diff, 'Manual due correction', at), ...b.payments],
  };
};

// ── EXPENSE ──────────────────────────────────────────────────
export const applyExpense = (b: Books, x: { id?: any; category: string; amount: number; note: string; paymentMethod: string; at?: string }): Books => {
  const amount = r2(x.amount), fields = { category: x.category, amount, note: x.note, paymentMethod: x.paymentMethod };
  if (x.id !== undefined) {
    const old = b.expenses.find(e => e.id === x.id);
    if (!old) throw new Error('EXPENSE_NOT_FOUND');
    return {
      ...b, expenses: b.expenses.map(e => e === old ? { ...e, ...fields } : e),
      cash: old.transactionId ? b.cash.map(c => c.type === 'EXPENSE' && c.transactionId === old.transactionId ? { ...c, ...fields } : c) : b.cash,
    };
  }
  const at = x.at || new Date().toISOString(), dateString = displayDate(new Date(at)), transactionId = `TXN-EXP-${tag()}`;
  return {
    ...b, expenses: [{ id: newId(), transactionId, ...fields, dateString, date: at }, ...b.expenses],
    cash: [{ ledgerId: `CASH-EXP-${tag()}`, transactionId, ...fields, type: 'EXPENSE', direction: 'OUT', timestamp: at, dateString }, ...b.cash],
  };
};
export const applyDeleteExpense = (b: Books, id: any): Books => {
  const old = b.expenses.find(e => e.id === id);
  if (!old) return b;
  return { ...b, expenses: b.expenses.filter(e => e !== old), cash: old.transactionId ? b.cash.filter(c => c.transactionId !== old.transactionId) : b.cash };
};

// ── CASH BOX ─────────────────────────────────────────────────
/** Somebody counted the money: the box holds exactly this now (see lib/carry.ts). */
export const applyCashCount = (b: Books, x: { counted: number; by?: string; at?: string }): Books => {
  const at = x.at || new Date().toISOString(), balance = r2(x.counted);
  if (!(balance >= 0)) throw new Error('BAD_AMOUNT');
  return { ...b, cash: [{ ledgerId: `CASH-COUNT-${tag()}`, transactionId: `TXN-COUNT-${tag()}`, type: 'CASH_COUNT', direction: 'IN', amount: 0, balance, by: x.by || '', paymentMethod: 'Cash', timestamp: at, dateString: displayDate(new Date(at)) }, ...b.cash] };
};
/** The owner takes money home or to the bank, or puts change into the box. No income, no expense. */
export const applyCashMove = (b: Books, x: { amount: number; direction: 'IN' | 'OUT'; note?: string; by?: string; at?: string }): Books => {
  const at = x.at || new Date().toISOString(), amount = r2(x.amount);
  if (amount <= 0) throw new Error('BAD_AMOUNT');
  return { ...b, cash: [{ ledgerId: `CASH-MOVE-${tag()}`, transactionId: `TXN-MOVE-${tag()}`, type: 'BOX_MOVE', direction: x.direction, amount, note: x.note || '', by: x.by || '', paymentMethod: 'Cash', timestamp: at, dateString: displayDate(new Date(at)) }, ...b.cash] };
};
const BOX_ONLY = new Set(['CASH_COUNT', 'BOX_MOVE']);
/** Records about the box itself; they do not belong to a sale, a payment or an expense. */
export const isBoxOnly = (c: Rec): boolean => BOX_ONLY.has(c.type);
export const applyDeleteBoxEntry = (b: Books, ledgerId: string): Books =>
  b.cash.some(c => c.ledgerId === ledgerId && isBoxOnly(c)) ? { ...b, cash: b.cash.filter(c => c.ledgerId !== ledgerId || !isBoxOnly(c)) } : b;

// ── STOCK IN / INVENTORY ─────────────────────────────────────
const addName = (list: string[], name: string) => !name || list.some(n => n.toLowerCase() === name.toLowerCase()) ? list : [...list, name];
const addMeta = (list: Rec[], meta: Rec) => list.some(m => m.name.toLowerCase() === meta.name.toLowerCase())
  ? list.map(m => m.name.toLowerCase() === meta.name.toLowerCase() ? meta : m) : [...list, meta];

export const applyPurchase = (b: Books, x: { company: string; items: Rec[]; paid: number | null; lowStockDefault: number; transactionId: string; fromCash?: boolean; billNo?: string; at?: string }): Books => {
  if (b.purchases.some(p => p.transactionId === x.transactionId)) return b;
  const at = x.at || new Date().toISOString(), when = new Date(at), company = x.company.trim();
  const cost = r2(sum(x.items, i => i.totalCost)), paid = x.paid === null ? cost : Math.min(cost, Math.max(0, r2(x.paid)));
  const voucherId = `PUR-${String(when.getTime()).slice(-8)}`;
  const meds = [...b.meds]; let medNames = b.medNames, medMeta = b.medMeta, left = paid;
  const logs = x.items.map((item, n) => {
    const name = item.medicineName.trim(), at0 = meds.findIndex(m => m.name.trim().toLowerCase() === name.toLowerCase());
    if (at0 >= 0) {
      const m = meds[at0];
      meds[at0] = {
        ...m, stock: (m.stock || 0) + item.quantity, buyPrice: item.unitPrice, price: item.retailPrice, supplier: company, category: item.category,
        generic: item.genericName !== 'N/A' ? item.genericName : m.generic, rack: item.rackLocation !== 'N/A' ? item.rackLocation : m.rack, expire: item.expireDate,
      };
    } else meds.push({
      id: newId(), name, category: item.category, buyPrice: item.unitPrice, price: item.retailPrice, stock: item.quantity, expire: item.expireDate,
      generic: item.genericName, rack: item.rackLocation, supplier: company, lowStockAlert: item.lowStockAlert || x.lowStockDefault,
    });
    medNames = addName(medNames, name);
    medMeta = addMeta(medMeta, { name, buyPrice: item.unitPrice, sellPrice: item.retailPrice, company, category: item.category });
    // The last row takes the rounding remainder, so the rows always add up to what was paid.
    const rowPaid = n === x.items.length - 1 ? r2(left) : cost > 0 ? r2(item.totalCost / cost * paid) : 0;
    left = r2(left - rowPaid);
    return {
      id: newId(), transactionId: x.transactionId, voucherId, companyName: company, medicineName: item.medicineName, genericName: item.genericName,
      category: item.category, batchNo: item.batchNo, quantity: item.quantity, expireDate: item.expireDate, totalCost: r2(item.totalCost), unitPrice: item.unitPrice,
      retailPrice: item.retailPrice, rackLocation: item.rackLocation, paid: rowPaid, due: r2(item.totalCost - rowPaid), cashPaid: x.fromCash ? rowPaid : 0, ...(x.billNo ? { billNo: x.billNo } : {}),
      timestamp: at, dateString: `${displayDate(when)} | ${displayTime(when)}`,
    };
  });
  return {
    ...b, meds, medNames, medMeta, companies: addName(b.companies, company), purchases: [...logs.reverse(), ...b.purchases],
    cash: x.fromCash && paid > 0 ? [purchaseCash(x.transactionId, company, paid, at), ...b.cash] : b.cash,
    movements: [...movementsFor(b.meds, meds, 'PURCHASE', x.transactionId, voucherId, at), ...b.movements],
  };
};
const purchaseCash = (transactionId: string, company: string, amount: number, at: string): Rec => ({
  ledgerId: `CASH-PUR-${tag()}`, transactionId, customer: company, amount, type: 'PURCHASE_PAYMENT', direction: 'OUT', paymentMethod: 'Cash', timestamp: at, dateString: displayDate(new Date(at)),
});
export const sameName = (a: string, b: string) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase();
/** What the shop still owes to a company. */
export const supplierDue = (b: Pick<Books, 'purchases'>, company: string): number =>
  r2(sum(b.purchases, p => sameName(p.companyName, company) ? p.due : 0));
/** Pay a company: its oldest unpaid purchases are paid first. */
export const applySupplierPayment = (b: Books, x: { company: string; amount: number; fromCash: boolean; transactionId: string; at?: string }): Books => {
  if (b.payments.some(p => p.transactionId === x.transactionId)) return b;
  const amount = r2(x.amount), at = x.at || new Date().toISOString();
  if (amount <= 0) throw new Error('BAD_AMOUNT');
  if (amount > supplierDue(b, x.company)) throw new Error('DUE_TOO_MUCH');
  let left = amount;
  const purchases = [...b.purchases];
  for (let i = purchases.length - 1; i >= 0 && left > 0; i--) { // newest first, so the end is the oldest
    const p = purchases[i];
    if (!sameName(p.companyName, x.company) || !(p.due > 0)) continue;
    const cut = Math.min(left, p.due);
    left = r2(left - cut);
    purchases[i] = { ...p, paid: r2((p.paid || 0) + cut), due: r2(p.due - cut), cashPaid: r2((p.cashPaid || 0) + (x.fromCash ? cut : 0)), paidLater: r2((p.paidLater || 0) + cut) };
  }
  return {
    ...b, purchases,
    payments: [{ paymentId: `PAY-SUP-${x.transactionId}`, transactionId: x.transactionId, customer: x.company, amount, paymentMethod: x.fromCash ? 'Cash' : 'Other', paymentType: 'SUPPLIER_PAYMENT', timestamp: at, dateString: displayDate(new Date(at)) }, ...b.payments],
    cash: x.fromCash ? [purchaseCash(x.transactionId, x.company, amount, at), ...b.cash] : b.cash,
  };
};
export const applyNewProduct = (b: Books, x: { name: string; company: string; buyPrice: number; sellPrice: number; category: string }): Books => ({
  ...b, medNames: addName(b.medNames, x.name), companies: addName(b.companies, x.company),
  medMeta: addMeta(b.medMeta, { name: x.name, buyPrice: x.buyPrice, sellPrice: x.sellPrice, company: x.company, category: x.category }),
});
/** Change medicines. `stock` is applied as a difference, so a sale made meanwhile is never undone. */
export const applyMedicineEdits = (b: Books, edits: { id: any; fields: Rec; stockDelta?: number }[], at = new Date().toISOString(), note?: string): Books => {
  const by = new Map(edits.map(e => [e.id, e]));
  const meds = b.meds.map(m => {
    const e = by.get(m.id);
    return e ? { ...m, ...e.fields, id: m.id, stock: Math.max(0, (m.stock || 0) + (e.stockDelta || 0)) } : m;
  });
  return { ...b, meds, movements: [...movementsFor(b.meds, meds, 'ADJUSTMENT', `TXN-ADJ-${tag()}`, note || 'Stock edit', at), ...b.movements] };
};

export const applyDeleteMedicine = (b: Books, id: any): Books => ({ ...b, meds: b.meds.filter(m => m.id !== id) });
/** Remove purchase records. With `takeBack`, the bought quantity also leaves the stock. */
export const applyDeletePurchases = (b: Books, ids: any[], takeBack: boolean, at = new Date().toISOString()): Books => {
  const gone = new Set(ids), logs = b.purchases.filter(p => gone.has(p.id));
  if (!logs.length) return b;
  const delta = new Map<any, number>();
  if (takeBack) for (const p of logs) {
    const m = b.meds.find(x => x.name.trim().toLowerCase() === (p.medicineName || '').trim().toLowerCase());
    if (m) delta.set(m.id, (delta.get(m.id) || 0) - (p.quantity || 0));
  }
  const meds = changeStock(b.meds, delta);
  // The money for these rows is back in the drawer: undone as its own line, because later payments may cover several purchases.
  const cashBack = r2(sum(logs, p => p.cashPaid));
  return {
    ...b, meds, cash: cashBack > 0 ? [{ ...purchaseCash(`TXN-PURDEL-${tag()}`, logs[0].companyName, -cashBack, at), note: 'Purchase deleted' }, ...b.cash] : b.cash,
    purchases: b.purchases.filter(p => !gone.has(p.id)),
    movements: takeBack ? [...movementsFor(b.meds, meds, 'ADJUSTMENT', `TXN-ADJ-${tag()}`, logs[0].voucherId || 'Purchase deleted', at, { note: 'Purchase deleted — stock taken back' }), ...b.movements] : b.movements,
  };
};
export const applyAudit = (b: Books, entry: Rec, at = new Date().toISOString()): Books =>
  ({ ...b, audit: [{ auditId: `AUDIT-${tag()}`, ...entry, timestamp: at }, ...b.audit].slice(0, 500) });

// ── OPS ──────────────────────────────────────────────────────
/** One action of the user, as plain data: it can wait on the device and be saved later. */
export interface Op { id: string; n: number; at: string; kind: string; x: any }
export const makeOp = (kind: string, x: any, id?: string): Op => {
  const n = Date.now() * 1000 + Math.floor(Math.random() * 500);
  return { id: id || `OP-${n}-${Math.random().toString(36).slice(2, 8)}`, n, at: new Date().toISOString(), kind, x };
};
const APPLY: Record<string, (b: Books, x: any, at: string) => Books> = {
  sale: (b, x) => applySale(b, x),
  return: (b, x, at) => applyReturn(b, { ...x, at }),
  deleteInvoice: (b, x, at) => applyDeleteInvoice(b, x.invoiceId, at),
  duePayment: (b, x, at) => applyDuePayment(b, { ...x, at }),
  addDue: (b, x, at) => applyAddDue(b, { ...x, at }),
  dueCorrection: (b, x, at) => applyDueCorrection(b, x.dueId, x.total, at),
  expense: (b, x, at) => applyExpense(b, { ...x, at }),
  deleteExpense: (b, x) => applyDeleteExpense(b, x.id),
  purchase: (b, x, at) => applyPurchase(b, { ...x, at }),
  deletePurchases: (b, x, at) => applyDeletePurchases(b, x.ids, x.takeBack, at),
  supplierPayment: (b, x, at) => applySupplierPayment(b, { ...x, at }),
  cashCount: (b, x, at) => applyCashCount(b, { ...x, at }),
  cashMove: (b, x, at) => applyCashMove(b, { ...x, at }),
  deleteBoxEntry: (b, x) => applyDeleteBoxEntry(b, x.ledgerId),
  newProduct: (b, x) => applyNewProduct(b, x),
  editMedicines: (b, x, at) => applyMedicineEdits(b, x.edits, at, x.note),
  deleteMedicine: (b, x) => applyDeleteMedicine(b, x.id),
  forgetCompany: (b, x) => ({ ...b, companies: b.companies.filter(c => c !== x.name) }),
  forgetMedName: (b, x) => ({ ...b, medNames: b.medNames.filter(c => c !== x.name), medMeta: b.medMeta.filter(m => m.name !== x.name) }),
  audit: (b, x, at) => applyAudit(b, x, at),
};
export const applyOp = (b: Books, op: Op): Books => {
  const outer = current;
  current = { op, i: 0 };
  try { return APPLY[op.kind](b, op.x, op.at); } finally { current = outer; }
};

// ── CHECKS ───────────────────────────────────────────────────
export const checkBooks = (b: Books) => {
  const saleCash = r2(sum(b.invoices, cashAtSale)), collected = r2(sum(b.dueLog, l => l.amount));
  const refunds = r2(sum(b.invoices, cashRefundOf)), expenses = r2(sum(b.expenses, e => e.amount)), bought = r2(sum(b.purchases, p => p.cashPaid));
  const ledger = r2(sum(b.cash, c => isBoxOnly(c) ? 0 : c.direction === 'IN' ? c.amount : -c.amount));
  const created = r2(sum(b.invoices, i => Math.max(0, i.due || 0)));
  const adjusted = r2(sum(b.payments, p => p.paymentType === 'DUE_ADJUSTMENT' ? p.amount : 0));
  const listed = r2(sum(b.dueList, d => d.totalDue));
  const newest = new Map<any, Rec>();
  for (const m of b.movements) if (!newest.has(m.medicineId) || m.timestamp > newest.get(m.medicineId)!.timestamp) newest.set(m.medicineId, m);
  return {
    expectedCash: r2(saleCash + collected - refunds - expenses - bought), ledgerCash: ledger,
    expectedDue: r2(created - collected + adjusted), listedDue: listed,
    stockMismatch: b.meds.filter(m => newest.has(m.id) && newest.get(m.id)!.resultingStock !== m.stock).map(m => m.name),
  };
};
