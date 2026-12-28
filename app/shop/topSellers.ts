"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from 'react';
import { recordDay, shopDay } from '../../lib/accounting';
import type { Shop } from './useShop';

/** "Napa Extend 665mg" -> ["Napa Extend", "665mg"] */
export const splitName = (name: string): [string, string] => {
  const m = name.match(/\d+(?:\.\d+)?\s*(?:mg|mcg|gm|g|ml|%|iu)\b/i);
  return m ? [name.replace(m[0], '').replace(/\s{2,}/g, ' ').trim() || name, m[0]] : [name, ''];
};

/** Most sold medicines of the last seven days, returned pieces taken off. */
export const useTopSellers = (shop: Shop, on: boolean): { med: any; qty: number }[] => {
  const { invoices, medicines, historyReady } = shop;
  return useMemo(() => {
    if (!on || !historyReady) return [];
    const from = shopDay(new Date(Date.now() - 6 * 864e5)), sold = new Map<any, number>();
    for (const inv of invoices as any[]) {
      if (recordDay(inv) < from) continue;
      for (const it of inv.items ?? []) sold.set(it.id, (sold.get(it.id) || 0) + (parseInt(it.qty) || 0));
      for (const r of inv.returnDetails?.returnedItems ?? []) sold.set(r.id, (sold.get(r.id) || 0) - (r.qtyReturned || 0));
    }
    const byId = new Map((medicines as any[]).map(m => [m.id, m]));
    return [...sold].filter(([id, n]) => n > 0 && byId.has(id)).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, qty]) => ({ med: byId.get(id), qty }));
  }, [on, historyReady, invoices, medicines]);
};
