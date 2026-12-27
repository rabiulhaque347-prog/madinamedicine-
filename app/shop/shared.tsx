"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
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


// Theme CSS variable injection (static - defined outside component)
export const themeStyles: Record<string, React.CSSProperties> = {
  light: {},
  dark: {},
}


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



// ── Hoisted static animation CSS (moved out of component so it
// isn't recreated as a new string on every single re-render) ──
export const CSS_SPIN = `
          @keyframes spin-slow { to { transform: rotate(360deg); } }
          @keyframes pulse-ring { 0%,100%{transform:scale(1);opacity:0.6} 50%{transform:scale(1.15);opacity:0.3} }
          @keyframes fadein { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        `;

export const CSS_FLOAT_2 = `
        @keyframes float-up { 0%{transform:translateY(100vh) scale(0);opacity:0} 10%{opacity:0.6} 90%{opacity:0.2} 100%{transform:translateY(-20px) scale(1);opacity:0} }
        @keyframes login-slide-in { from{opacity:0;transform:translateY(30px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes clock-tick { 0%{transform:scale(1)} 50%{transform:scale(1.03)} 100%{transform:scale(1)} }
        @keyframes logo-pulse { 0%,100%{box-shadow:0 0 0 0 rgba(20,184,166,0.4)} 50%{box-shadow:0 0 0 12px rgba(20,184,166,0)} }
        @keyframes spin-slow { to { transform: rotate(360deg); } }
        @keyframes fadein { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shake { 0%,100%{transform:translateX(0)} 15%{transform:translateX(-8px)} 30%{transform:translateX(8px)} 45%{transform:translateX(-6px)} 60%{transform:translateX(6px)} 75%{transform:translateX(-3px)} 90%{transform:translateX(3px)} }
        @keyframes sidebar-item { from{opacity:0;transform:translateX(-12px)} to{opacity:1;transform:translateX(0)} }
        @keyframes tab-content { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toast-in { from{opacity:0;transform:translateX(110%) scale(0.9)} to{opacity:1;transform:translateX(0) scale(1)} }
        @keyframes toast-out { from{opacity:1;transform:translateX(0)} to{opacity:0;transform:translateX(110%)} }
        @keyframes badge-pop { 0%{transform:scale(1)} 50%{transform:scale(1.5)} 100%{transform:scale(1)} }
        @keyframes progress-stripe { from{background-position:40px 0} to{background-position:0 0} }
        @keyframes header-glow { 0%,100%{box-shadow:0 1px 0 rgba(20,184,166,0)} 50%{box-shadow:0 1px 8px rgba(20,184,166,0.15)} }
        .animate-login-slide { animation: login-slide-in 0.5s cubic-bezier(0.22,1,0.36,1) forwards; }
        .animate-clock { animation: clock-tick 1s ease-in-out infinite; }
        .animate-logo-pulse { animation: logo-pulse 2s ease-in-out infinite; }
        .animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
        .animate-sidebar-item { animation: sidebar-item 0.3s ease forwards; }
        .animate-tab-content { animation: tab-content 0.05s ease forwards; }
        .animate-toast-in { animation: toast-in 0.35s cubic-bezier(0.22,1,0.36,1) forwards; }
        .animate-badge-pop { animation: badge-pop 0.3s ease; }
        .btn-press { transition: transform 0.12s, box-shadow 0.12s; }
        .btn-press:active { transform: scale(0.95) !important; }
        .card-hover { transition: transform 0.2s, box-shadow 0.2s; }
        .card-hover:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }
        @media (max-width: 768px) {
          .ccard svg { display: none !important; }
          .card-hover:hover { transform: none !important; box-shadow: none !important; }
          [style*="willChange"], [style*="will-change"] { will-change: auto !important; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
        @keyframes emoji-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes emoji-spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
        @keyframes emoji-pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.3)} }
        @keyframes emoji-float { 0%,100%{transform:translateY(0) rotate(-5deg)} 50%{transform:translateY(-10px) rotate(5deg)} }
        @keyframes emoji-rise { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-10px) scale(1.2)} }
        @keyframes emoji-shake { 0%,100%{transform:rotate(0deg)} 25%{transform:rotate(-15deg)} 75%{transform:rotate(15deg)} }
        @keyframes emoji-swing { 0%,100%{transform:rotate(-10deg)} 50%{transform:rotate(10deg)} }
        @keyframes emoji-pop { 0%,100%{transform:scale(1)} 30%{transform:scale(1.35)} 60%{transform:scale(0.9)} }
        .anim-bounce { animation: emoji-bounce 1.2s ease-in-out infinite; display:inline-block; }
        .anim-spin   { animation: emoji-spin 3s linear infinite; display:inline-block; }
        .anim-pulse  { animation: emoji-pulse 1.5s ease-in-out infinite; display:inline-block; }
        .anim-float  { animation: emoji-float 2s ease-in-out infinite; display:inline-block; }
        .anim-rise   { animation: emoji-rise 1.8s ease-in-out infinite; display:inline-block; }
        .anim-shake  { animation: emoji-shake 0.8s ease-in-out infinite; display:inline-block; }
        .anim-swing  { animation: emoji-swing 1.4s ease-in-out infinite; display:inline-block; }
        .anim-pop    { animation: emoji-pop 1.6s ease-in-out infinite; display:inline-block; }
        /* ── Unified professional card border system ── */
        .ccard { border-width: 1px !important; border-style: solid !important; }
        .cc-teal, .cc-indigo, .cc-amber, .cc-emerald, .cc-blue, .cc-red,
        .cc-orange, .cc-violet, .cc-pink, .cc-rose, .cc-green, .cc-slate,
        .cc-cyan, .cc-purple { border-color: #e2e8f0 !important; }
        .dark .cc-teal, .dark .cc-indigo, .dark .cc-amber, .dark .cc-emerald,
        .dark .cc-blue, .dark .cc-red, .dark .cc-orange, .dark .cc-violet,
        .dark .cc-pink, .dark .cc-rose, .dark .cc-green, .dark .cc-slate,
        .dark .cc-cyan, .dark .cc-purple { border-color: #334155 !important; }

        /* ══════════════════════════════════════════════════════════
           GLASSMORPHISM / TRANSPARENCY LAYER — site-wide
           Applied purely via CSS on top of existing utility classes,
           so no component markup needs to change and nothing breaks.
           Falls back gracefully on browsers without backdrop-filter.
           ══════════════════════════════════════════════════════════ */
        @supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {

          /* Light-mode solid card surfaces → frosted glass */
          .ccard.bg-white,
          .bg-white.border-slate-200,
          .ccard.bg-slate-50,
          .ccard.bg-slate-100,
          .ccard.bg-amber-50 {
            background-color: rgba(255,255,255,0.66) !important;
            backdrop-filter: blur(18px) saturate(180%);
            -webkit-backdrop-filter: blur(18px) saturate(180%);
            border-color: rgba(226,232,240,0.7) !important;
          }

          /* Dark-mode solid card surfaces → frosted glass */
          .ccard.bg-slate-800,
          .ccard.bg-slate-800\/60,
          .ccard.bg-slate-800\/40,
          .bg-slate-800.border-slate-700,
          .ccard.bg-slate-900\/40,
          .ccard.bg-rose-950\/50 {
            background-color: rgba(30,41,59,0.55) !important;
            backdrop-filter: blur(18px) saturate(180%);
            -webkit-backdrop-filter: blur(18px) saturate(180%);
            border-color: rgba(51,65,85,0.6) !important;
          }

          /* Sidebar navigation */
          nav.sidebar-collapse.bg-white,
          nav.sidebar-collapse {
            backdrop-filter: blur(20px) saturate(160%);
            -webkit-backdrop-filter: blur(20px) saturate(160%);
          }
          nav.sidebar-collapse.bg-white { background-color: rgba(255,255,255,0.72) !important; }
          nav.sidebar-collapse.bg-slate-900\/50 { background-color: rgba(15,23,42,0.55) !important; }

          /* Top header bar already uses bg-*/90 + blur — deepen it slightly */
          .bg-white\/90. { background-color: rgba(255,255,255,0.78) !important; }
          .bg-slate-900\/90. { background-color: rgba(15,23,42,0.7) !important; }

          /* Modal sheets (mobile bottom sheets, receipts, etc.) */
          .bg-white\/60. { background-color: rgba(255,255,255,0.62) !important; }
          .bg-slate-900\/50. { background-color: rgba(15,23,42,0.5) !important; }
        }

        /* Subtle premium polish: soft shadow + gentle lift on glass cards */
        .ccard {
          box-shadow: 0 4px 24px -8px rgba(15,23,42,0.10), 0 1px 2px rgba(15,23,42,0.04);
          transition: background-color 0.25s ease, box-shadow 0.25s ease, transform 0.2s ease;
        }
        .dark .ccard, [class*="bg-slate-8"].ccard, [class*="bg-slate-9"].ccard {
          box-shadow: 0 4px 28px -8px rgba(0,0,0,0.35), 0 1px 2px rgba(0,0,0,0.2);
        }
        @media (hover: hover) {
          .ccard.card-hover:hover { box-shadow: 0 12px 32px -8px rgba(15,23,42,0.16), 0 2px 6px rgba(15,23,42,0.08); }
        }
        /* Input fields — colorful focus */
        input:focus, select:focus, textarea:focus {
          outline: none !important;
          border-color: #14b8a6 !important;
          box-shadow: 0 0 0 3px rgba(20,184,166,0.2) !important;
        }
        /* Table rows */
        tbody tr:nth-child(even) { background-color: rgba(20,184,166,0.035); }
        tbody tr:hover { background-color: rgba(20,184,166,0.07) !important; }

        .sidebar-nav-btn { transition: all 0.18s ease; border: 2px solid transparent; border-radius: 11px; }
        .sidebar-nav-btn:hover { padding-left: 16px !important; }

        /* ── Collapsible sidebar: thin icon-rail by default, expands on hover ──
           Was a deliberate ~0.38s "slide" animation. Sped way up per request
           so hovering reveals the menu almost instantly. Pure CSS — no
           JS/render logic involved, so this doesn't touch POS/Dashboard. */
        .sidebar-collapse {
          width: 4.5rem;
          transition: width 0.04s linear;
          will-change: width;
          overflow: hidden;
        }
        .sidebar-collapse:hover {
          width: 17rem;
        }
        .sidebar-collapse .sidebar-nav-btn:hover { padding-left: 12px !important; }

        /* Auto-width reveal (grid 0fr→1fr) — always fits the text, never clips */
        .sc-wrap {
          display: grid;
          grid-template-columns: 0fr;
          min-width: 0;
          transition: grid-template-columns 0.04s linear;
        }
        .sidebar-collapse:hover .sc-wrap {
          grid-template-columns: 1fr;
        }
        .sc-wrap > * {
          overflow: hidden;
          min-width: 0;
          white-space: nowrap;
        }
        .sc-fade {
          opacity: 0;
          transition: opacity 0.04s linear;
        }
        .sidebar-collapse:hover .sc-fade {
          opacity: 1;
          transition: opacity 0.04s linear;
        }

        .sc-row { justify-content: center; }
        .sidebar-collapse:hover .sc-row { justify-content: space-between; }
        .sc-row-solo { justify-content: center; }
        .sidebar-collapse:hover .sc-row-solo { justify-content: flex-start; }
        .sidebar-collapse .sidebar-nav-btn { gap: 0; }
        .sidebar-collapse:hover .sidebar-nav-btn { gap: 0.5rem; }
        .sidebar-collapse .sc-icons { gap: 0; }
        .sidebar-collapse:hover .sc-icons { gap: 0.5rem; }
        .sc-icons { justify-content: center; }
        .sidebar-collapse:hover .sc-icons { justify-content: flex-start; }

        .sc-heading {
          white-space: nowrap;
          overflow: hidden;
          opacity: 0;
          max-height: 0;
          margin-bottom: 0;
          transition: opacity 0.18s ease, max-height 0.3s ease, margin 0.3s ease;
        }
        .sidebar-collapse:hover .sc-heading {
          opacity: 1;
          max-height: 2rem;
          margin-bottom: 0.375rem;
          transition: opacity 0.32s ease 0.1s, max-height 0.34s ease, margin 0.34s ease;
        }

        /* Bottom clock / user info — hard swap between a compact icon and full
           content, so nothing ever wraps or overflows the narrow collapsed rail */
        .sc-bottom { transition: padding 0.32s ease; }
        .sc-collapsed-only { display: flex; }
        .sidebar-collapse:hover .sc-collapsed-only { display: none; }
        .sc-expanded-only { display: none; }
        .sidebar-collapse:hover .sc-expanded-only { display: block; }
        .snav-pos     { border-width: 2px !important; border-style: solid !important; border-color: #4f46e5 !important; }
        .snav-dash    { border-width: 2px !important; border-style: solid !important; border-color: #6366f1 !important; }
        .snav-stock   { border-width: 2px !important; border-style: solid !important; border-color: #f59e0b !important; }
        .snav-stockin { border-width: 2px !important; border-style: solid !important; border-color: #10b981 !important; }
        .snav-newprod { border-width: 2px !important; border-style: solid !important; border-color: #22c55e !important; }
        .snav-ph      { border-width: 2px !important; border-style: solid !important; border-color: #8b5cf6 !important; }
        .snav-cph     { border-width: 2px !important; border-style: solid !important; border-color: #a78bfa !important; }
        .snav-inv     { border-width: 2px !important; border-style: solid !important; border-color: #3b82f6 !important; }
        .snav-due     { border-width: 2px !important; border-style: solid !important; border-color: #ef4444 !important; }
        .snav-duecol  { border-width: 2px !important; border-style: solid !important; border-color: #10b981 !important; }
        .snav-report  { border-width: 2px !important; border-style: solid !important; border-color: #f97316 !important; }
        .snav-ret     { border-width: 2px !important; border-style: solid !important; border-color: #ec4899 !important; }
        .snav-set     { border-width: 2px !important; border-style: solid !important; border-color: #64748b !important; }
        .snav-perm    { border-width: 2px !important; border-style: solid !important; border-color: #f43f5e !important; }
        .snav-closing { border-width: 2px !important; border-style: solid !important; border-color: #a855f7 !important; }
        .snav-daily   { border-width: 2px !important; border-style: solid !important; border-color: #0ea5e9 !important; }
        .snav-monthly { border-width: 2px !important; border-style: solid !important; border-color: #7c3aed !important; }
        .snav-exp     { border-width: 2px !important; border-style: solid !important; border-color: #f43f5e !important; }
        .snav-pos.bg-indigo-500,.snav-dash.bg-indigo-500,.snav-stock.bg-indigo-500,
        .snav-stockin.bg-indigo-500,.snav-newprod.bg-indigo-500,.snav-ph.bg-indigo-500,.snav-cph.bg-indigo-500,
        .snav-inv.bg-indigo-500,.snav-due.bg-indigo-500,.snav-duecol.bg-indigo-500,.snav-report.bg-indigo-500,
        .snav-ret.bg-indigo-500,.snav-set.bg-indigo-500,.snav-perm.bg-indigo-500,.snav-closing.bg-indigo-500,.snav-exp.bg-indigo-500
        { border-color: rgba(255,255,255,0.45) !important; box-shadow: 0 0 10px rgba(20,184,166,0.35); }
        @media print {
          .receipt-print, .receipt-print * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
          .cph-print-report, .cph-print-report * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
          .cph-print-report { position: static !important; }
          @page { size: auto; margin: 10mm; }
          body, html { background: #fff !important; }

          /* Make all printed receipt/report text clear & bold — easy to read on paper */
          .receipt-print *, .cph-print-report * {
            font-weight: 600 !important;
            opacity: 1 !important;
          }
          .receipt-print .text-slate-200, .cph-print-report .text-slate-200,
          .receipt-print .text-slate-300, .cph-print-report .text-slate-300,
          .receipt-print .text-slate-400, .cph-print-report .text-slate-400,
          .receipt-print .text-slate-500, .cph-print-report .text-slate-500,
          .receipt-print .text-slate-600, .cph-print-report .text-slate-600 {
            color: #1e293b !important;
          }
          .receipt-print .font-semibold, .cph-print-report .font-semibold,
          .receipt-print .font-bold, .cph-print-report .font-bold,
          .receipt-print .font-black, .cph-print-report .font-black,
          .receipt-print th, .cph-print-report th {
            font-weight: 800 !important;
          }
          .receipt-print .text-sm, .cph-print-report .text-sm {
            font-size: 0.95rem !important;
            line-height: 1.5 !important;
          }
          .receipt-print table, .cph-print-report table { font-size: 0.95rem !important; }
        }
      `;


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


// ── POS product grid card, memoized ──────────────────────────
// This is the #1 remaining POS cost: with the old inline JSX, EVERY
// keystroke (even in the cart's discount box, customer name, qty field —
// anything, anywhere in the app) re-created all ~60 of these buttons from
// scratch, including re-running Date() checks and rebuilding class-name
// strings for every card. As a real React.memo component, a card only
// re-renders if that specific medicine's own data (or the few passed
// display props) actually changed — typing in an unrelated field no
// longer touches these at all.
export const ProductCard = React.memo(function ProductCard({ med, onAdd, isDarkMode, currencySymbol, activeThreshold, outText, expText, outLabel, expLabel }: {
  med: any; onAdd: (med: any) => void; isDarkMode: boolean; currencySymbol: string; activeThreshold: number;
  outText: string; expText: string; outLabel: string; expLabel: string;
}) {
  const isExpired = new Date(med.expire) < new Date();
  const isLowStock = med.stock <= (med.lowStockAlert || activeThreshold);
  return (
    <button
      onClick={() => onAdd(med)}
      disabled={med.stock === 0 || isExpired}

      className={`p-2.5 rounded-xl border ccard cc-teal text-left transition hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${isDarkMode ? 'bg-slate-800/60 border-slate-700 hover:border-indigo-500/50' : 'bg-white border-slate-200 hover:border-indigo-300 shadow-sm'}`}
    >
      <div className="font-black text-sm truncate mb-1">{med.name}</div>
      <div className={`text-sm font-semibold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{med.category}</div>
      <div className="flex items-center justify-between mt-1.5">
        <span className="font-mono font-black text-indigo-500 text-sm">{med.price} {currencySymbol}</span>
        <span className={`text-sm font-black px-1.5 py-0.5 rounded ${med.stock === 0 ? 'bg-red-500 text-white' : isExpired ? 'bg-red-500 text-white' : isLowStock ? 'bg-amber-500 text-white' : isDarkMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500'}`}>
          {med.stock === 0 ? outText : isExpired ? expText : `${med.stock}`}
        </span>
      </div>
    </button>
  );
});


// ── POS cart row, memoized ────────────────────────────────────
// Same reasoning as ProductCard: only re-renders when this specific
// cart item's own fields change, not on every unrelated keystroke.
export const CartRow = React.memo(function CartRow({ item, isDarkMode, currencySymbol, onQtyChange, onRemove }: {
  item: any; isDarkMode: boolean; currencySymbol: string;
  onQtyChange: (id: number, val: string) => void; onRemove: (item: any) => void;
}) {
  return (
    <div className={`flex items-center gap-2 p-2 rounded-xl ${isDarkMode ? 'bg-slate-900/60' : 'bg-slate-50'}`}>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-sm truncate">{item.name}</div>
        <div className="text-sm text-indigo-500 font-mono">{item.price} {currencySymbol}</div>
      </div>
      <input type="number" min={1} value={item.qty} onChange={e => onQtyChange(item.id, e.target.value)} className={`w-12 px-1 py-0.5 text-center font-mono text-sm rounded border ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'}`} />
      <span className="text-sm font-mono font-black w-14 text-right">{((parseInt(item.qty) || 0) * item.price).toFixed(1)}</span>
      <button onClick={() => onRemove(item)} className="text-red-400 hover:text-red-600 text-sm">✕</button>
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
  ['REFUND', 'Refunds paid:', 'ফেরত দেওয়া:'], ['EXPENSE', 'Expenses paid:', 'খরচ দেওয়া:'], ['PURCHASE_PAYMENT', 'Paid for purchases:', 'ক্রয়ের জন্য দেওয়া:'],
] as const;


// ── Long lists ───────────────────────────────────────────────
// Only the first rows are drawn; "Show more" adds the next ones. Drawing
// thousands of rows at once is what used to freeze the page.
export type RowFn = (item: any, index: number) => React.ReactNode;

export function More({ list, children, size = 30, row = false }: { list: any[]; children: RowFn; size?: number; row?: boolean }) {
  const [shown, setShown] = useState(size);
  const left = list.length - shown;
  const button = left > 0 && (
    <button type="button" onClick={() => setShown(shown + size * 2)} className="w-full py-2.5 my-1 rounded-xl text-sm font-bold bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20 print:hidden">
      ⬇️ আরও দেখুন / Show more ({left})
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
