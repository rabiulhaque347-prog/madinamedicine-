"use client";
/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { Icon } from '../icons';
import { LiveTimeText, LiveDateText, LiveDayText } from '../shared';
import type { Shop } from '../useShop';

const Problem = ({ text }: { text: string }) => text ? <div role="alert" className="flex items-center gap-2.5 px-3 py-2.5 rounded-[9px] bg-bad-soft text-bad font-medium"><Icon name="warn" size={18} />{text}</div> : null;

export default function Login({ shop }: { shop: Shop }) {
  const { isDarkMode, handleToggleTheme, forgotStep, handleLogoSecretTap, logoTapCount, pharmacyLogo, t, pharmacyName, pharmacyAddress, showForgotPass, loginRole, setLoginRole, loginShake, loginUsername, setLoginUsername, handleLogin, setShowForgotPass, setForgotStep, setForgotError, setForgotCodeInput, setForgotNewUsername, setForgotNewPass, showLoginPass, loginPassword, setLoginPassword, setShowLoginPass, loginError, loginLoading, forgotError, handleSendResetCode, forgotSending, forgotCodeInput, handleVerifyResetCode, forgotNewUsername, forgotNewPass, handleResetCredentials, language, handleLanguageChange } = shop;
  const step = { send: 0, verify: 1, newpass: 2 }[forgotStep as string] ?? 0;
  const reset = (open: boolean) => { setShowForgotPass(open); setForgotStep('send'); setForgotError(''); setForgotCodeInput(''); setForgotNewUsername(''); setForgotNewPass(''); };
  const field = '!min-h-[54px] w-full !text-[17px] !bg-tint !border-transparent';
  const main = 'btn btn-primary btn-lg w-full';

  return (
    <div className="app relative overflow-hidden min-h-dvh flex flex-col items-center p-4 sm:p-8 stage text-white">
      <header className="relative w-full flex items-center gap-3">
        <button type="button" tabIndex={-1} onClick={handleLogoSecretTap} aria-label={pharmacyName} className={`grid place-items-center w-11 h-11 rounded-lg overflow-hidden bg-white text-[#2447ee] shrink-0 transition-transform ${logoTapCount > 0 ? 'scale-90' : ''}`}>
          {pharmacyLogo?.startsWith('data:image') ? <img src={pharmacyLogo} alt="" className="w-full h-full object-cover pointer-events-none" /> : <Icon name="pill" size={23} />}
        </button>
        <span className="flex-1 min-w-0 text-[19px] sm:text-[28px] font-extrabold leading-[1.1] tracking-tight line-clamp-2">{pharmacyName}</span>
        <button type="button" className="btn btn-icon !text-white hover:!bg-white/15" onClick={() => handleToggleTheme(!isDarkMode)} aria-label={isDarkMode ? t('Light colours', 'আলো রঙ') : t('Dark colours', 'গাঢ় রঙ')}><Icon name={isDarkMode ? 'light' : 'moon'} size={20} /></button>
        <span className="seg text-ink" role="group" aria-label={t('Language', 'ভাষা')}><button type="button" aria-pressed={language === 'bn'} onClick={() => handleLanguageChange('bn')}>বাং</button><button type="button" aria-pressed={language === 'en'} onClick={() => handleLanguageChange('en')}>EN</button></span>
      </header>
      <main className="relative w-full max-w-[440px] my-auto py-8">
        <div className="pop p-6 sm:p-10 text-ink" style={{ borderRadius: 20 }}>
          {!showForgotPass && <h1 className="text-[32px] leading-tight mb-6">{t("Who's working?", 'কে কাজ করছেন?')}</h1>}
          {!showForgotPass ? (
            <div className={`flex flex-col gap-4 ${loginShake ? 'shake' : ''}`}>
              <div className="flex gap-5 mb-2" role="group" aria-label={t('Who is signing in', 'কে লগইন করছেন')}>
                {([['admin', 'shield', t('Admin', 'অ্যাডমিন'), '#3f66ff', '#14227a'], ['staff', 'users', t('Staff', 'স্টাফ'), '#5d6a94', '#232a45']] as const).map(([role, icon, name, a, b]) => (
                  <button key={role} type="button" aria-pressed={loginRole === role} onClick={() => setLoginRole(role)} className="who"><span style={{ background: `linear-gradient(155deg, ${a}, ${b})` }}><Icon name={icon} size={38} /></span>{name}</button>
                ))}
              </div>
              <label className="flex flex-col gap-1.5">{t('Username', 'ইউজারনেম')}
                <input type="text" name="username" autoComplete="username" value={loginUsername} onChange={e => setLoginUsername(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} className={field} />
              </label>
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between"><label htmlFor="login-pass">{t('Password', 'পাসওয়ার্ড')}</label><button type="button" onClick={() => reset(true)} className="text-mute font-medium hover:text-ink hover:underline">{t('Forgot?', 'ভুলে গেছেন?')}</button></div>
                <div className="relative">
                  <input id="login-pass" type={showLoginPass ? 'text' : 'password'} name="password" autoComplete="current-password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} className={`${field} !pr-12`} />
                  <button type="button" onClick={() => setShowLoginPass(!showLoginPass)} aria-label={showLoginPass ? t('Hide password', 'পাসওয়ার্ড লুকান') : t('Show password', 'পাসওয়ার্ড দেখুন')} className="btn btn-icon absolute right-2 top-[9px]"><Icon name={showLoginPass ? 'eyeOff' : 'eye'} size={18} /></button>
                </div>
              </div>
              <Problem text={loginError} />
              <button type="button" onClick={handleLogin} disabled={loginLoading} className={main}>{loginLoading ? <><Icon name="loading" />{t('Verifying...', 'যাচাই হচ্ছে...')}</> : t('Sign in', 'লগইন')}</button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2"><button type="button" onClick={() => reset(false)} aria-label={t('Back to Login', 'লগইনে ফিরুন')} className="btn btn-icon -ml-2"><Icon name="left" size={19} /></button><h2 className="text-lg">{t('Reset password', 'পাসওয়ার্ড রিসেট')}</h2></div>
              <div className="flex gap-1.5" aria-hidden="true">{[0, 1, 2].map(i => <span key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-brand' : 'bg-line'}`} />)}</div>
              {forgotStep === 'send' && <>
                <p className="text-mute">{t("We'll send a one-time code to your Telegram to verify it's really you.", 'আপনার পরিচয় যাচাইয়ের জন্য টেলিগ্রামে একটি কোড পাঠানো হবে।')}</p>
                <Problem text={forgotError} />
                <button type="button" onClick={handleSendResetCode} disabled={forgotSending} className={main}>{forgotSending ? <><Icon name="loading" />{t('Sending...', 'পাঠানো হচ্ছে...')}</> : t('Send code to Telegram', 'টেলিগ্রামে কোড পাঠান')}</button>
              </>}
              {forgotStep === 'verify' && <>
                <label className="flex flex-col gap-1.5">{t('Enter the 6-digit code sent to your Telegram.', 'টেলিগ্রামে পাঠানো ৬ সংখ্যার কোডটি লিখুন।')}
                  <input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={forgotCodeInput} onChange={e => setForgotCodeInput(e.target.value.replace(/\D/g, ''))} onKeyDown={e => e.key === 'Enter' && handleVerifyResetCode()} className={`${field} text-center !text-xl tracking-[0.5em] tnum`} />
                </label>
                <Problem text={forgotError} />
                <button type="button" onClick={handleVerifyResetCode} className={main}>{t('Verify code', 'কোড যাচাই করুন')}</button>
                <button type="button" onClick={handleSendResetCode} disabled={forgotSending} className="text-mute font-medium hover:text-ink hover:underline disabled:opacity-60">{forgotSending ? t('Sending...', 'পাঠানো হচ্ছে...') : t("Didn't get it? Resend code", 'পাননি? আবার পাঠান')}</button>
              </>}
              {forgotStep === 'newpass' && <>
                <p className="flex items-center gap-2 text-good font-medium"><Icon name="ok" size={18} />{t('Identity verified. Set your new login.', 'পরিচয় যাচাই হয়েছে। নতুন লগইন দিন।')}</p>
                <label className="flex flex-col gap-1.5">{t('New Username', 'নতুন ইউজারনেম')}<input type="text" value={forgotNewUsername} onChange={e => setForgotNewUsername(e.target.value)} className={field} /></label>
                <label className="flex flex-col gap-1.5">{t('New Password', 'নতুন পাসওয়ার্ড')}<input type="password" autoComplete="new-password" value={forgotNewPass} onChange={e => setForgotNewPass(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleResetCredentials()} className={field} /></label>
                <Problem text={forgotError} />
                <button type="button" onClick={handleResetCredentials} className={main}>{t('Save new login', 'নতুন লগইন সংরক্ষণ')}</button>
              </>}
            </div>
          )}
        </div>
      </main>
      <footer className="relative text-center text-white/85 text-[14px]">
        <span className="tnum"><LiveTimeText /> · <LiveDateText /> · <LiveDayText language={language} /></span>
        <span className="block text-white/65">{pharmacyAddress}</span>
      </footer>
    </div>
  );
}
