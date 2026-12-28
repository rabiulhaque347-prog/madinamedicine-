"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
// The camera app for the phone: photo -> read -> on the shop computer.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { whoAmI } from '../../lib/auth';
import { DEV_BYPASS_LOGIN, getJson, url } from '../../lib/cloud';
import { findComputer, isTaken, loadLearned, loadLearnedBuys, sendBill, sendRx } from '../../lib/inbox';
import { planCart, type Learned } from '../../lib/prescription';
import type { LearnedBuys } from '../../lib/purchase';
import { readBill, type ReadBill } from '../../lib/readBill';
import { photoError, readPhoto, type ReadLine, type Stage } from '../../lib/readPhoto';
import css from './scan.module.css';

type Step = 'opening' | 'login' | 'home' | 'working' | 'sending' | 'sent' | 'taken' | 'error';
interface Sent { id: string; at: number; names: string[]; taken: boolean }
interface Shop { meds: any[]; learned: Learned; buys: LearnedBuys }
/** What the photo is: a prescription to sell, or a supplier's bill for Stock In. */
type Mode = 'sell' | 'buy';

const digits = (n: number) => n.toLocaleString('bn-BD');
const HISTORY = 'madina_camera_history';
const load = async (): Promise<Shop> => {
  const [valid, pieces, learned, buys] = await Promise.all([getJson(url('_rev/b/meds')), getJson(url('books/meds'), 60000), loadLearned(), loadLearnedBuys()]);
  const meds = Object.keys(valid.value || {}).sort().flatMap(id => JSON.parse(pieces.value?.[id] ?? '[]') as any[]);
  if (!meds.length) throw new Error('NO_MEDS');
  return { meds, learned, buys };
};
const Icon = ({ d, fill }: { d: string; fill?: boolean }) => (
  <svg viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const CAMERA = 'M4.500 7.500h2.600l1.500-2.300h6.800l1.500 2.300h2.600A1.500 1.500 0 0 1 21 9v8.500a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 17.500V9a1.500 1.500 0 0 1 1.500-1.500zM12 16.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400z';
const PICTURES = 'M4 5h16v14H4zM4 16l4.500-4.500 3.500 3.500 3-3L20 17M15.500 9h.01', CLOCK = 'M12 7v5l3.200 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z';
const SUN = 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.500v2M12 19.500v2M4.600 4.600 6 6M18 18l1.400 1.400M2.500 12h2M19.500 12h2M4.600 19.400 6 18M18 6l1.400-1.400', STEADY = 'M7 3h10v18H7zM10 18h4M3 8v8M21 8v8', WHOLE = 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 9h8M8 12h8M8 15h5';
const TICK = 'M20 6 9.500 17 4 11.500', WARN = 'M12 8v5M12 16.500h.01M12 3 2.500 20h19z', SCREEN = 'M3 4h18v12H3zM8 20h8M12 16v4M8.500 10l2.500 2.500 4.500-5';

export default function Scanner({ className }: { className: string }) {
  const [step, setStep] = useState<Step>('opening');
  const [stage, setStage] = useState<Stage>('photo');
  const [bn, setBn] = useState(true);
  const [picture, setPicture] = useState('');
  const [lines, setLines] = useState<ReadLine[]>([]);
  const [mode, setModeState] = useState<Mode>('sell');
  const [bill, setBill] = useState<ReadBill | null>(null);
  const [error, setError] = useState('');
  const [slow, setSlow] = useState(false);
  const [install, setInstall] = useState<any>(null);
  const [computer, setComputer] = useState<'ask' | 'yes' | 'no'>('ask');
  const [past, setPast] = useState<Sent[]>([]);
  const [showPast, setShowPast] = useState(false);
  const shop = useRef<{ at: number; data: Promise<Shop> } | null>(null);
  const turn = useRef(0); // a newer photo makes the older one stop
  const stepRef = useRef(step);
  useEffect(() => { stepRef.current = step; });
  const t = (en: string, b: string) => bn ? b : en;

  const getShop = useCallback((): Promise<Shop> => {
    if (!shop.current || Date.now() - shop.current.at > 600000) { // stock and corrections change during the day
      const data = load().catch(e => { shop.current = null; throw e; });
      shop.current = { at: Date.now(), data };
    }
    return shop.current.data;
  }, []);
  const lookForComputer = useCallback(() => { setComputer('ask'); void findComputer().then(yes => setComputer(yes ? 'yes' : 'no')); }, []);
  const remember = useCallback((change: (list: Sent[]) => Sent[]) => setPast(old => {
    const next = change(old).slice(0, 15);
    try { localStorage.setItem(HISTORY, JSON.stringify(next)); } catch { /* full or blocked */ }
    return next;
  }), []);

  useEffect(() => {
    let gone = false;
    void whoAmI().then(who => {
      if (gone) return;
      setBn(localStorage.getItem('madina_v7_language') !== 'en');
      try { setPast(JSON.parse(localStorage.getItem(HISTORY) || '[]')); } catch { /* unreadable: start empty */ }
      if (localStorage.getItem('madina_camera_mode') === 'buy') setModeState('buy');
      let today = DEV_BYPASS_LOGIN;
      try { today = today || JSON.parse(localStorage.getItem('madina_v7_session') || '{}').date === new Date().toDateString(); } catch { /* no session */ }
      const inside = who.secure && !who.offline ? who.role !== null : today;
      setStep(inside ? 'home' : 'login');
      if (inside) { getShop().catch(() => { /* tried again with the photo */ }); lookForComputer(); }
    });
    const offer = (e: Event) => { e.preventDefault(); setInstall(e); };
    const back = async () => { // the phone was in the pocket
      if (document.visibilityState !== 'visible' || !['home', 'sent', 'taken', 'error'].includes(stepRef.current)) return;
      try {
        const { build } = await (await fetch('/api/version', { cache: 'no-store' })).json();
        if (build && build !== process.env.NEXT_PUBLIC_BUILD && stepRef.current === 'home') { window.location.reload(); return; }
      } catch { /* offline */ }
      lookForComputer();
    };
    window.addEventListener('beforeinstallprompt', offer);
    document.addEventListener('visibilitychange', back);
    return () => { gone = true; window.removeEventListener('beforeinstallprompt', offer); document.removeEventListener('visibilitychange', back); };
  }, [getShop, lookForComputer]);

  const watch = async (id: string, mine: number) => {
    for (let i = 0; i < 150; i++) {
      await new Promise(r => setTimeout(r, 2000));
      try {
        if (await isTaken(id)) {
          remember(list => list.map(x => x.id === id ? { ...x, taken: true } : x));
          if (turn.current === mine) { setStep('taken'); setComputer('yes'); }
          return;
        }
      } catch { /* try again */ }
      if (i === 9 && turn.current === mine) setSlow(true);
    }
  };
  const setMode = (m: Mode) => { localStorage.setItem('madina_camera_mode', m); setModeState(m); setStep('home'); setShowPast(false); setLines([]); setBill(null); setPicture(''); turn.current++; };
  const send = async (what: ReadLine[] | ReadBill, mine: number) => {
    setStep('sending'); setSlow(false);
    try {
      const id = await (Array.isArray(what) ? sendRx(what) : sendBill(what.bill, what.crops));
      const names = Array.isArray(what) ? what.map(l => l.meds[0]?.name ?? l.original) : [`📥 ${what.bill.company}`, ...what.bill.rows.map(r => r.name)];
      remember(old => [{ id, at: Date.now(), names, taken: false }, ...old]);
      void watch(id, mine);
      if (turn.current !== mine) return;
      setStep('sent'); navigator.vibrate?.(80);
    } catch { if (turn.current === mine) { setError('SEND'); setStep('error'); } }
  };
  const take = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const mine = ++turn.current, still = () => turn.current === mine;
    setStep('working'); setStage('photo'); setLines([]); setBill(null); setPicture(''); setError(''); setShowPast(false);
    window.scrollTo({ top: 0 });
    try {
      const { meds, learned, buys } = await getShop().catch(() => { throw new Error(navigator.onLine ? 'AI_FAILED' : 'OFFLINE'); });
      const show = (now: Stage, page: string) => { if (still()) { setStage(now); setPicture(page); } };
      if (mode === 'buy') {
        const got = await readBill(file, meds, buys, show);
        if (!still()) return;
        setBill(got);
        await send(got, mine);
        return;
      }
      const read = await readPhoto(file, meds, learned, show);
      if (!still()) return;
      setLines(read);
      await send(read, mine);
    } catch (err: any) { if (still()) { setError(err.message); setStep('error'); } }
  };

  const busy = step === 'opening' || step === 'working' || step === 'sending';
  const msg = photoError(error), rows = planCart(lines, lines.flatMap(l => l.meds));
  const steps: [string, boolean, boolean][] = [ // text, finished, now
    [t('Preparing the photo', 'ছবি তৈরি হচ্ছে'), stage !== 'photo', stage === 'photo'],
    [mode === 'buy' ? t('Reading the bill', 'রিসিট পড়া হচ্ছে') : t('Reading the handwriting', 'হাতের লেখা পড়া হচ্ছে'), stage === 'zoom' || stage === 'done', stage === 'reading'],
    [mode === 'buy' ? t('Checking the sums', 'হিসাব মিলিয়ে দেখা হচ্ছে') : t('Enlarging unclear lines', 'অস্পষ্ট লেখা বড় করে দেখা হচ্ছে'), stage === 'done', stage === 'zoom'],
    [t('Sending to the computer', 'কম্পিউটারে পাঠানো হচ্ছে'), false, step === 'sending'],
  ];
  const time = (at: number) => new Date(at).toLocaleString(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

  return (
    <main className={`${css.app} ${className}`} lang={bn ? 'bn' : 'en'}>
      <header className={css.top}>
        <img src="/scan-192.png" alt="" className={css.logo} />
        <div>
          <div className={css.name}>Madina Camera</div>
          {step !== 'login' && (
            <button type="button" className={css.pc} data-on={computer} onClick={lookForComputer}>
              <i />{computer === 'yes' ? t('Computer connected', 'কম্পিউটার যুক্ত আছে') : computer === 'ask' ? t('Looking for the computer...', 'কম্পিউটার খোঁজা হচ্ছে...') : t('No computer found. Tap to retry', 'কম্পিউটার পাওয়া যায়নি, আবার চাপুন')}
            </button>
          )}
        </div>
        {install && <button type="button" className={css.install} onClick={() => { install.prompt(); setInstall(null); }}>{t('Install', 'ইনস্টল')}</button>}
      </header>

      {step === 'login' ? (
        <div className={css.login}>
          <p>{t('Sign in with your shop login.', 'দোকানের লগইন দিয়ে ঢুকুন।')}</p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load, so the login page starts fresh */}
          <a href="/?next=scan" className={css.wide}>{t('Sign in', 'লগইন করুন')}</a>
        </div>
      ) : (
        <>
          <div className={css.modes} role="group" aria-label={t('What is the photo?', 'কিসের ছবি?')}>
            <button type="button" aria-pressed={mode === 'sell'} disabled={busy} onClick={() => setMode('sell')}>{t('Prescription', 'প্রেসক্রিপশন')}<small>{t('to sell', 'বিক্রির জন্য')}</small></button>
            <button type="button" aria-pressed={mode === 'buy'} disabled={busy} onClick={() => setMode('buy')}>{t("Supplier's bill", 'কেনার রিসিট')}<small>{t('to stock in', 'স্টক ইন করতে')}</small></button>
          </div>
          <section className={css.body} aria-live="polite">
            {showPast ? (
              <>
                <div className={css.head}>{t('Sent earlier', 'আগে পাঠানো')}{past.length > 0 && <button type="button" onClick={() => remember(() => [])}>{t('Clear', 'মুছুন')}</button>}</div>
                {past.length === 0 && <p>{t('Nothing sent yet.', 'এখনো কিছু পাঠানো হয়নি।')}</p>}
                {past.map(x => <div key={x.id} className={css.old}><time>{time(x.at)} · {x.taken ? t('received', 'নেওয়া হয়েছে') : t('sent', 'পাঠানো হয়েছে')}</time><span>{x.names.join(', ')}</span></div>)}
              </>
            ) : (step === 'home' || step === 'opening') ? (
              <>
                <div className={`${css.frame} ${css.hero}`}>
                  <div className={css.paper}>
                    <svg viewBox="0 0 176 208" aria-hidden="true">
                      <rect width="176" height="208" rx="12" fill="#fffdf5" /><rect x="18" y="18" width="78" height="9" rx="4.500" fill="#2a50f5" /><rect x="18" y="33" width="52" height="6" rx="3" fill="#99f6e4" /><path d="M18 52h140" stroke="#cbd5e1" strokeWidth="2" />
                      <text x="18" y="84" fontSize="26" fontWeight="700" fontFamily="Georgia, serif" fill="#2a50f5">{mode === 'buy' ? 'Bill' : 'Rx'}</text>
                      <g fill="none" stroke="#1e3a8a" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round"><path d="M22 106c5-14 9-14 8 0 4-10 9-10 9 0 5-12 10-8 8 0 6-9 12-9 11 0l9-14 1 14c8-10 14-8 13 0M106 100h8m-4-4v8m10-4c0-6 7-6 7 0s-7 6-7 0m14 0h8m-4-4v8" /><path d="M22 136c4-13 12-15 11-4s-9 7-7-1c6 9 12 7 14 1 1 8 6 7 8 0 2 9 9 7 10-1l7 7 5-13 3 13M104 131h7m-3.500-4v8m10-8v9m8-5h7m-3.500-4v8" /><path d="M22 166c8-17 13-15 11-2 5-11 11-9 9 0 7-13 12-9 10-1 6-8 13-8 12 1 5-7 9-7 14-1M100 162h8m9-6c7-2 8 4 2 9h8m8-10v10" /></g>
                    </svg>
                    <div className={css.beam} />
                    <div className={css.corners} />
                  </div>
                  <h1>{mode === 'buy' ? t("Take a photo of the supplier's bill", 'কেনার রিসিটের ছবি তুলুন') : t('Take a photo of the prescription', 'প্রেসক্রিপশনের ছবি তুলুন')}</h1>
                  <p>{mode === 'buy' ? t('Everything goes to Stock In on the computer.', 'সব ওষুধ কম্পিউটারের Stock In-এ চলে যাবে।') : t('The medicines open on the shop computer.', 'ওষুধগুলো দোকানের কম্পিউটারে খুলে যাবে।')}</p>
                </div>
                <ul className={css.tips}>
                  <li><Icon d={SUN} />{t('Bright light', 'ভালো আলোতে')}</li><li><Icon d={STEADY} />{t('Hold steady', 'হাত স্থির রেখে')}</li><li><Icon d={WHOLE} />{t('All the writing', 'পুরো লেখা নিয়ে')}</li>
                </ul>
              </>
            ) : (
              <>
                {step === 'sent' && <div className={css.state}><Icon d={SCREEN} /><div>{t('Sent to the computer', 'কম্পিউটারে পাঠানো হয়েছে')}{slow && <small>{t('Not taken yet. Is the website open there?', 'এখনো নেওয়া হয়নি। সেখানে ওয়েবসাইট খোলা আছে তো?')}</small>}</div></div>}
                {step === 'taken' && <div className={css.state} data-kind="taken"><Icon d={TICK} /><div>{t('Received on the computer', 'কম্পিউটারে নেওয়া হয়েছে')}</div></div>}
                {step === 'error' && <div className={css.state} data-kind="error" role="alert"><Icon d={WARN} /><div>{t(msg[0], msg[1])}</div></div>}
                {step === 'error' && error === 'SEND' && <button type="button" className={css.wide} onClick={() => void send(bill ?? lines, turn.current)}>{t('Send again', 'আবার পাঠান')}</button>}
                {(step === 'working' || step === 'sending') && (
                  <div className={css.frame}>
                    <div style={{ position: 'relative', overflow: 'hidden' }}>{picture && <img src={picture} alt={t('The photo', 'তোলা ছবি')} className={css.shot} />}{picture && <div className={css.beam} />}</div>
                    <ol className={css.steps}>{steps.map(([text, past_, now]) => <li key={text} data-s={past_ ? 'past' : now ? 'now' : 'next'}><span className={css.dot}>{past_ ? '✓' : ''}</span>{text}</li>)}</ol>
                  </div>
                )}
                {step !== 'working' && bill && (
                  <div className={css.list}>
                    <div className={css.old}><b>{bill.bill.company || t('Company not read', 'কোম্পানির নাম পড়া যায়নি')}</b><span>{t('Total', 'মোট')} {digits(bill.bill.payable || bill.bill.sum)} ৳ · {bill.bill.sumOk ? t('sums match', 'হিসাব মিলেছে') : t('sums differ, check on the computer', 'হিসাব মেলেনি, কম্পিউটারে দেখুন')}</span></div>
                    {bill.bill.rows.map(r => (
                      <div key={r.key} className={css.med} data-ok={r.ticked ? 'yes' : r.med ? 'check' : 'none'}>
                        <div className={css.row}><b>{r.name}</b><span className={css.tag}>{r.ticked ? t('Matched', 'মিলেছে') : r.med ? t('Check', 'দেখে নিন') : t('New', 'নতুন')}</span></div>
                        <span className={css.dose}>{digits(r.qty)} {t('pcs', 'পিস')} · {digits(r.cost)} ৳</span>
                      </div>
                    ))}
                  </div>
                )}
                {step !== 'working' && rows.length > 0 && (
                  <div className={css.list}>
                    {rows.map(({ key, line, med, ticked }) => (
                      <div key={key} className={css.med} data-ok={ticked ? 'yes' : med ? 'check' : 'none'}>
                        {lines[key].crop && <img src={lines[key].crop!} alt={t('Handwriting', 'হাতের লেখা')} />}
                        <div className={css.row}><b>{med?.name ?? line.original}</b><span className={css.tag}>{ticked ? t('Matched', 'মিলেছে') : med ? t('Check', 'দেখে নিন') : t('Not in shop', 'দোকানে নেই')}</span></div>
                        {(line.perDay > 0 || line.days > 0) && <span className={css.dose}>{line.perDay > 0 && t(`${line.perDay} a day`, `দিনে ${digits(line.perDay)} টি`)}{line.perDay > 0 && line.days > 0 && ' · '}{line.days > 0 && t(`${line.days} days`, `${digits(line.days)} দিন`)}{line.doseDoubt && t(' · check the dose', ' · ডোজ দেখে নিন')}</span>}
                      </div>
                    ))}
                  </div>
                )}
                {step !== 'working' && step !== 'sending' && picture && <div className={css.frame}><img src={picture} alt={t('The photo', 'তোলা ছবি')} style={{ width: '100%', display: 'block' }} /></div>}
              </>
            )}
          </section>

          <nav className={css.bar}>
            <label className={`${css.side} ${busy ? css.off : ''}`}><span><Icon d={PICTURES} /></span>{t('Gallery', 'গ্যালারি')}<input type="file" accept="image/*" className={css.hide} disabled={busy} onChange={take} /></label>
            <label className={`${css.shutter} ${busy ? css.off : ''}`} aria-label={t('Take photo', 'ছবি তুলুন')}><Icon d={CAMERA} /><input type="file" accept="image/*" capture="environment" className={css.hide} disabled={busy} onChange={take} /></label>
            <button type="button" className={css.side} aria-pressed={showPast} onClick={() => setShowPast(!showPast)}><span><Icon d={showPast ? 'M6 6l12 12M18 6 6 18' : CLOCK} /></span>{showPast ? t('Close', 'বন্ধ') : t('History', 'আগেরগুলো')}</button>
          </nav>
        </>
      )}
    </main>
  );
}
