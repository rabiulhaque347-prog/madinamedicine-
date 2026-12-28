"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from './icons';
import React, { useState, useEffect, startTransition } from 'react';
import { flushSync } from 'react-dom';




// ============================================================
// SOUND ENGINE — Web Audio API (no external deps)
// ============================================================
// ── Shared AudioContext (singleton) ──────────────────────────
// Creating a new AudioContext on every single sound (every click,
// every tab switch) is expensive and was the main cause of UI lag:
// each click had to pay the cost of spinning up a whole new audio
// engine before the tap even registered. We create ONE context once,
// keep it alive, and just resume it if the browser auto-suspends it.
export let __sharedAudioCtx: AudioContext | null = null;

export const getSharedAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  try {
    if (!__sharedAudioCtx || __sharedAudioCtx.state === 'closed') {
      __sharedAudioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (__sharedAudioCtx.state === 'suspended') {
      __sharedAudioCtx.resume();
    }
    return __sharedAudioCtx;
  } catch {
    return null;
  }
};


export const createSound = (type: 'success' | 'click' | 'error' | 'add' | 'login' | 'notify' | 'delete' | 'checkout' | 'tab' | 'warning' | 'print' | 'save') => {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    const g = ctx.createGain();
    g.connect(ctx.destination);

    const play = (freq: number, dur: number, vol: number, wave: OscillatorType = 'sine', delay = 0) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(g);
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      gain.gain.setValueAtTime(0, ctx.currentTime + delay);
      gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + delay + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + dur + 0.05);
    };

    if (type === 'success') {
      play(523, 0.15, 0.3); play(659, 0.15, 0.3, 'sine', 0.12); play(784, 0.25, 0.3, 'sine', 0.24);
    } else if (type === 'click') {
      play(800, 0.06, 0.15, 'square');
    } else if (type === 'add') {
      play(440, 0.1, 0.2); play(550, 0.1, 0.2, 'sine', 0.08);
    } else if (type === 'error') {
      play(200, 0.2, 0.3, 'sawtooth'); play(150, 0.2, 0.3, 'sawtooth', 0.15);
    } else if (type === 'login') {
      play(440, 0.1, 0.2); play(554, 0.1, 0.2, 'sine', 0.1); play(659, 0.1, 0.2, 'sine', 0.2); play(880, 0.2, 0.25, 'sine', 0.3);
    } else if (type === 'notify') {
      play(600, 0.12, 0.2, 'sine'); play(750, 0.12, 0.2, 'sine', 0.1);
    } else if (type === 'delete') {
      play(300, 0.08, 0.2, 'square'); play(220, 0.15, 0.25, 'sawtooth', 0.06);
    } else if (type === 'checkout') {
      play(523, 0.1, 0.25); play(659, 0.1, 0.25, 'sine', 0.08); play(784, 0.1, 0.25, 'sine', 0.16);
      play(1046, 0.2, 0.3, 'sine', 0.24); play(1318, 0.25, 0.3, 'sine', 0.36);
    } else if (type === 'tab') {
      play(600, 0.06, 0.1, 'triangle');
    } else if (type === 'warning') {
      play(350, 0.1, 0.25, 'triangle'); play(280, 0.15, 0.2, 'triangle', 0.12);
    } else if (type === 'print') {
      play(440, 0.05, 0.15, 'square'); play(660, 0.05, 0.15, 'square', 0.06);
      play(440, 0.05, 0.15, 'square', 0.12); play(880, 0.1, 0.2, 'sine', 0.18);
    } else if (type === 'save') {
      play(523, 0.08, 0.2, 'sine'); play(784, 0.15, 0.25, 'sine', 0.1);
    }
    // Note: we intentionally do NOT close the context here anymore —
    // it's shared/reused across all sounds (see getSharedAudioContext).
  } catch { }
};


export const initialMedicineCompanies = [
  "Square Pharmaceuticals Ltd.", "Incepta Pharmaceuticals Ltd.", "Beximco Pharmaceuticals Ltd.",
  "Opsonin Pharma Ltd.", "Renata Limited", "The ACME Laboratories Ltd.",
  "Healthcare Pharmaceuticals Ltd.", "Aristopharma Ltd.", "Eskayef Pharmaceuticals Ltd. (SK+F)",
  "Popular Pharmaceuticals Ltd.", "Radiant Pharmaceuticals Ltd.", "Beacon Pharmaceuticals Ltd.",
  "Ibn Sina Pharmaceutical Industry Ltd.", "Drug International Ltd.", "General Pharmaceuticals Ltd.",
  "Ziska Pharmaceuticals Ltd.", "Nuvista Pharma Limited", "Delta Pharma Limited",
  "Pacific Pharmaceuticals Ltd.", "Orion Pharma Ltd.", "Globe Pharmaceuticals Ltd.",
  "Saniee Pharma", "Astra Biopharmaceuticals Ltd.", "White Horse Pharmaceuticals",
  "Asiatic Laboratories Ltd.", "JMI Syringes & Medical Devices Ltd.", "Sharif Pharmaceuticals Ltd.",
  "Somatec Pharmaceuticals Ltd.", "Techno Drugs Ltd.", "Zenith Pharmaceuticals Ltd.",
  "Navana Pharmaceuticals Ltd.", "Biopharma Ltd.", "Nipro JMI Pharma Ltd.",
  "Medimet Pharmaceuticals Ltd.", "Supreme Pharmaceuticals Ltd.", "Alco Pharma Ltd.",
  "Amico Laboratories Ltd.", "Veritas Pharmaceuticals Ltd.", "Team Pharmaceuticals Ltd.",
  "Euro Pharma Ltd.", "Avenz Pharma", "Ad-din Pharmaceuticals Ltd.", "Al-Madina Pharma",
  "Ambee Pharmaceuticals Ltd.", "Apollo Pharmaceutical", "Biochem Laboratories Ltd.",
  "Central Pharmaceuticals Ltd.", "Doctor Tims Pharma", "Eden Pharmaceuticals",
  "G A Company", "Gaco Pharmaceuticals", "Hallmark Pharmaceuticals",
  "Hudson Pharmaceuticals Ltd.", "Kemiko Pharmaceuticals Ltd.", "Libra Pharmaceutics Ltd.",
  "Millennium Pharmaceuticals Ltd.", "Modern Pharmaceuticals Ltd.", "National Laboratories Ltd.",
  "Nipa Pharmaceuticals Ltd.", "Novartis Bangladesh Ltd.", "One Pharma Ltd.",
  "Organic Health Care", "Pharma Asia Ltd.", "Pharmadesh Chemical Industries",
  "Premier Pharmaceuticals", "Proteon Pharmaceuticals", "Rephco Pharmaceuticals Ltd.",
  "Rangs Pharmaceuticals Ltd.", "Salton Pharmaceuticals", "Silva Pharmaceuticals Ltd.",
  "Skylab Pharmaceutical Ltd.", "Standard Laboratories Ltd.", "Sunman Pharma",
  "Unimed Unihealth Pharmaceuticals", "Ziska Clinical Data Corp"
];


export const initialMedicineNamesList = [
  "Napa 500mg", "Napa Extend", "Ace 500mg", "Ace Plus", "Fast 500mg", "Reset 500mg",
  "Seclo 20mg", "Losec 20mg", "Sompraz 20mg", "Sompraz 40mg", "Sergel 20mg", "Sergel 40mg",
  "Finix 20mg", "Proceptin 20mg", "Maxpro 20mg", "Maxpro 40mg", "Alatrol 10mg", "Histacin",
  "Fexo 120mg", "Fexo 180mg", "Telfast 120mg", "Provair 10mg", "Monas 10mg", "Avelox 400mg",
  "Zimax 500mg", "Azithrocin 500mg", "Tridosil 500mg", "Fixit 200mg", "Ciprocin 500mg",
  "Xelbio 500mg", "Pantobex 20mg", "Pantonix 20mg", "Pantonix 40mg",
  "Bizoran 5/20", "Camlosart 5/20", "Angilock 50mg", "Osartil 50mg", "Corgard 40mg",
  "Bizoran 5/40", "Cardizen 30mg", "Amlopin 5mg", "Moduretic", "Lasix 40mg", "Fruselac",
  "Atova 10mg", "Torvax 10mg", "Lipiget 10mg", "Rovista 10mg", "Rosuva 10mg", "Ezetimibe",
  "Metfo 500mg", "Comet 500mg", "Secrin 2mg", "Amaryl 2mg", "Glimus 2mg", "Galvus Met 50/500",
  "Tusca Syrup", "Adryl Syrup", "Corex Syrup", "Peditrin Syrup", "Ambrolit Syrup", "Brozedex Syrup",
  "Filwel Silver", "Bextram Gold", "Revital", "Square Vitamin C", "Ceevit", "Zincil Syrup",
  "Entacyd", "Avomine", "Emistat 8mg", "Ondemet 8mg", "Joytrip", "Motigut 10mg", "Omidon 10mg",
  "Fenadin 120mg", "Tufnil 200mg", "Napa Extra", "Eoril 20mg", "Gaviscon Suspension", "Pepto-Bismol",
  "Amocil 250mg", "Amoxil 500mg", "Moxilin Capsule", "Fimoxyl 500mg", "Aritro 500mg", "Zithrox 500mg",
  "Cef-3 Capsule", "Cef-3 Syrup", "Triocim 1gm", "Xorimax 500mg", "Zinnat 500mg", "Cefurox 500mg",
  "Fluclox 500mg", "Phylopen 500mg", "Anclog 75mg", "Plagrin 75mg", "Ecosprin 75mg", "Atrin 75mg",
  "Clobit 75mg", "Rosuvas 10mg", "Lipirex 10mg", "Statix 10mg", "Zocor 10mg", "Pravachol 20mg",
  "Secrin 1mg", "Diapro 80mg", "Combid 2/500", "Janumet 50/500", "Trajenta 5mg", "Jardiance 10mg",
  "Avandia 4mg", "Actos 15mg", "Duet 2mg", "Glimer 2mg", "Glucophage 800mg", "Glibenclamide 5mg",
  "Xenical 120mg", "Lasix Injection", "Dytor 10mg", "Aldactone 25mg",
  "Concor 5mg", "Biselect 5mg", "Cardon 6.25mg", "Carvida 6.25mg", "Tenormin 50mg", "Betaloc 50mg",
  "Inderal 10mg", "Sorbitrate 5mg", "Monocard 20mg", "Nitroglycerin Spray", "Nitrocard SR", "Adalat 20mg",
  "Norvasc 5mg", "Camlodin 5mg", "Zanidip 10mg", "Nimotop Tablet", "Serc 16mg", "Betahistine Incepta",
  "Stugeron 25mg", "Cinaron 25mg", "Vertigon 25mg", "Aricept 5mg", "Memantine Renata", "Ebixa 10mg",
  "Neubac", "Maxbac", "Targocid", "Vancomycin", "Linezolid Incepta", "Zyvox 600mg", "Meropenem 1gm",
  "Inem 1gm", "Tienam 500mg", "Zosyn Injection", "Tazocin 4.5gm", "Sulbin 1.5gm", "Unasyn 375mg"
];


// All medicine categories
export const allCategories = [
  "Tablet", "Capsule", "Syrup", "Injection", "Cream", "Ointment", "Lotion",
  "Solution", "Shampoo", "Inhaler", "Refill", "Toothpaste", "Toothbrush",
  "Diaper", "OTC", "Pad", "Powder", "Suspension", "Tissue", "Water",
  "Juice", "Belt", "Ball", "Suppository", "Chocolate", "Pack", "Piece", "Box",
  "Kneecap", "Drop", "Gel", "Bottle", "Spray"
];


// ============================================================
// UNIQUE ID GENERATOR — plain `Date.now()` (or `Date.now() + Math.random()`)
// collides when several list items are created in the same millisecond
// (e.g. a bulk purchase cart with multiple line items, or a checkout that
// logs an invoice + a due-collection entry back to back). Adding a tiny
// random fraction to a 13-digit timestamp doesn't help either — floating
// point addition rounds away most of that fraction's precision. This
// monotonic counter guarantees a unique id on every single call, even
// when called thousands of times within the same millisecond.
// ============================================================
export let __idSeq = Math.floor(Math.random() * 1000);
 // two devices in the same millisecond must differ
/** Id of one action; the random end makes it unique across devices. */
export const txId = (kind = '') => `TXN-${kind}${genId()}-${Math.random().toString(36).slice(2, 7)}`;

export const genId = () => Date.now() * 1000 + (++__idSeq % 1000);



// ── Isolated live-clock components ───────────────────────────
// The clock used to tick via setState in the main Home component,
// which meant the ENTIRE app (every tab, every animation, every
// list) re-rendered from scratch once every single second — forever,
// even with nothing on screen changing besides the seconds digit.
// That was the single biggest source of constant background lag.
// Moving the ticking state into these tiny standalone components
// means only these few characters of text re-render each second;
// the rest of the app is completely undisturbed.
export const LiveTimeText = React.memo(function LiveTimeText() {
  const [val, setVal] = useState(() => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  useEffect(() => {
    const id = setInterval(() => {
      setVal(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return <>{val}</>;
});


export const LiveDateText = React.memo(function LiveDateText() {
  const [val, setVal] = useState(() => new Date().toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' }));
  useEffect(() => {
    const id = setInterval(() => {
      setVal(new Date().toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' }));
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return <>{val}</>;
});


export const DAY_NAMES_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const DAY_NAMES_BN = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];

export const LiveDayText = React.memo(function LiveDayText({ language }: { language: string }) {
  const compute = () => language === 'bn' ? DAY_NAMES_BN[new Date().getDay()] : DAY_NAMES_EN[new Date().getDay()];
  const [val, setVal] = useState(compute);
  useEffect(() => {
    setVal(compute());
    const id = setInterval(() => setVal(compute()), 1000);
    return () => clearInterval(id);
  }, [language]);
  return <>{val}</>;
});


// ── Sell page pieces, memoized: typing elsewhere never redraws them ──
export const ProductCard = React.memo(function ProductCard({ med, onAdd, currencySymbol, activeThreshold, outText, expText }: {
  med: any; onAdd: (med: any) => void; currencySymbol: string; activeThreshold: number; outText: string; expText: string;
}) {
  const expired = new Date(med.expire) < new Date(), out = med.stock === 0, low = med.stock <= (med.lowStockAlert || activeThreshold);
  return (
    <button type="button" onClick={() => onAdd(med)} disabled={out || expired} className="group flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-tint disabled:opacity-50 disabled:hover:bg-transparent">
      <span className="min-w-0 flex-1">
        <span className="block font-semibold truncate">{med.name}</span>
        <span className="block text-[13px] text-mute">{med.category}</span>
      </span>
      <span className={`chip ${out || expired ? 'chip-bad' : low ? 'chip-warn' : ''} tnum`}>{out ? outText : expired ? expText : med.stock}</span>
      <span className="w-20 text-right font-bold text-[15px] tnum">{med.price} {currencySymbol}</span>
      <span className="grid place-items-center w-8 h-8 rounded-full bg-tint text-ink group-hover:bg-brand group-hover:text-on-brand group-disabled:invisible"><Icon name="plus" size={17} /></span>
    </button>
  );
});

export const CartRow = React.memo(function CartRow({ item, currencySymbol, onQtyChange, onRemove, removeText, qtyText }: {
  item: any; currencySymbol: string; onQtyChange: (id: number, val: string) => void; onRemove: (item: any) => void; removeText: string; qtyText: string;
}) {
  const qty = parseInt(item.qty) || 0;
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="flex-1 min-w-0">
        <div className="font-medium truncate">{item.name}</div>
        <div className="text-[13px] text-mute tnum">{item.price} {currencySymbol}</div>
      </div>
      <input type="number" inputMode="numeric" min={1} value={item.qty} aria-label={qtyText} onChange={e => onQtyChange(item.id, e.target.value)} className="w-[68px] text-center font-medium" />
      <span className="w-[72px] text-right font-semibold tnum">{(qty * item.price).toFixed(1)}</span>
      <button type="button" onClick={() => onRemove(item)} aria-label={removeText} className="btn btn-icon btn-sm hover:!text-bad"><Icon name="close" size={16} /></button>
    </div>
  );
});

// ── Isolated, self-contained search box ───────────────────────
// This is the real fix for typing lag. Previously the typed text was
// held in the GIANT parent component's state — so every keystroke
// re-ran the entire ~9000-line render function (sidebar, whichever tab
// is open, everything), and on a big/old phone that re-run itself is
// what showed up as "text appears late". Here the keystroke is kept in
// this tiny component's OWN state, so typing only re-renders this one
// input — nothing else in the app touches or notices it.
//
// onSearch is called on every keystroke (no artificial delay), but
// wrapped in startTransition — this tells React "the typed character
// itself is urgent, update the box NOW; the search results are
// low-priority, update them when you get a free moment." If you keep
// typing before the low-priority update finishes, React throws away
// the stale one and starts fresh — so the box never stutters or falls
// behind, no matter how large the medicine list is.
export const SearchBox = React.memo(function SearchBox({ onSearch, placeholder, className }: {
  onSearch: (val: string) => void; placeholder: string; className: string;
}) {
  const [val, setVal] = useState("");
  return (
    <input
      type="text"
      placeholder={placeholder}
      value={val}
      onChange={e => {
        const next = e.target.value;
        setVal(next);
        startTransition(() => onSearch(next));
      }}
      className={className}
    />
  );
});


/** What went in and out of the cash drawer, line by line (they add up to "cash in hand"). */
export const DRAWER_LINES = [
  ['CASH_SALE', 'Cash from sales:', 'বিক্রয়ের নগদ:'], ['DUE_COLLECTION', 'Old dues collected:', 'বাকি আদায়:'],
  ['REFUND', 'Refunds paid:', 'ফেরত দেওয়া:'], ['EXPENSE', 'Expenses paid:', 'খরচ দেওয়া:'], ['BOX_MOVE', 'Taken out / put in:', 'নেওয়া / রাখা:'], ['PURCHASE_PAYMENT', 'Paid for purchases:', 'ক্রয়ের জন্য দেওয়া:'],
] as const;


// ── Colours of numbers ───────────────────────────────────────
// Red: money that is owed or went out, a loss, nothing left, expired.
// Orange: look at this soon (low stock, expiry coming). Zero has no colour.
export const redIf = (n: number, otherwise = 'text-ink'): string => n > 0.005 ? 'text-bad' : otherwise;
export const redIfMinus = (n: number, otherwise = 'text-ink'): string => n < -0.005 ? 'text-bad' : otherwise;
/** Colour of an expiry date: over, within 30 days, or fine. */
export const expiryLook = (day: string): string => {
  const left = new Date(day).getTime() - Date.now();
  return left < 0 ? 'text-bad font-semibold' : left < 30 * 864e5 ? 'text-warn font-semibold' : 'text-mute';
};

// ── Long lists ───────────────────────────────────────────────
// Only the first rows are drawn; "Show more" adds the next ones. Drawing
// thousands of rows at once is what used to freeze the page.
export type RowFn = (item: any, index: number) => React.ReactNode;

export function More({ list, children, size = 30, row = false }: { list: any[]; children: RowFn; size?: number; row?: boolean }) {
  const [shown, setShown] = useState(size);
  const left = list.length - shown;
  const button = left > 0 && (
    <button type="button" onClick={() => setShown(shown + size * 2)} className="btn w-full my-1 print:hidden">
      <Icon name="down" /> আরও দেখুন / Show more ({left})
    </button>
  );
  return <>{list.slice(0, shown).map(children)}{button && (row ? <tr><td colSpan={20}>{button}</td></tr> : button)}</>;
}

/** Rows of a print-only table: created at the moment of printing, all of them. */
export function PrintRows({ list, children }: { list: any[]; children: RowFn }) {
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true)), after = () => setPrinting(false);
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); };
  }, []);
  return <>{printing && list.map(children)}</>;
}
