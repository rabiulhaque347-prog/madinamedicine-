"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { cloudSet, isFirebaseConfigured } from '../../../lib/cloud';
import type { Shop } from '../useShop';

export default function Settings({ shop }: { shop: Shop }) {
  const { isDarkMode, t, settingsName, setSettingsName, settingsSlogan, setSettingsSlogan, settingsAddress, setSettingsAddress, settingsLogo, setSettingsLogo, handleSaveWebsiteConfig, currencySymbol, handleUpdateAdvancedConfig, vatPercentage, lowStockThreshold, receiptFooterMsg, handleSetTheme, themeMode, isCustomTheme, activeThemeStyle, handleLanguageChange, language, currentUserRole, toggleSystemLock, systemLocked, creatorNoticeInput, setCreatorNoticeInput, creatorNotice, setCreatorNotice, saveCreatorNotice, isCredentialsFormUnlocked, handleVerifyCurrentPassword, currentPassCheck, setCurrentPassCheck, credentialsUnlockError, setCredentialsUnlockError, handleSaveAllCredentialsCombined, newUsernameInput, setNewUsernameInput, newPasswordInput, setNewPasswordInput, newStaffUsernameInput, setNewStaffUsernameInput, newStaffPasswordInput, setNewStaffPasswordInput, newTelegramBotTokenInput, setNewTelegramBotTokenInput, newTelegramChatIdInput, setNewTelegramChatIdInput, setIsCredentialsFormUnlocked, checkShouldRenderTabOption, lastBackupTime, handleDownloadBackup, isBackingUp, handleFirebaseBackup, restoreFileRef, isRestoring, handleRestoreFromFile, resetDatabase } = shop;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

      {/* Website Info */}
      <div className={`ccard cc-cyan p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
        <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500 mb-3">🏪 {t("Pharmacy Info", "ফার্মেসির তথ্য")}</h3>
        <div className="flex flex-col gap-3 text-sm">
          <div>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Pharmacy Name", "ফার্মেসির নাম")}</label>
            <input type="text" value={settingsName} onChange={e => setSettingsName(e.target.value)} className={`w-full px-3 py-2 rounded-xl border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
          </div>
          <div>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Slogan / Tagline", "স্লোগান")}</label>
            <input type="text" value={settingsSlogan} onChange={e => setSettingsSlogan(e.target.value)} className={`w-full px-3 py-2 rounded-xl border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
          </div>
          <div>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Address", "ঠিকানা")}</label>
            <input type="text" value={settingsAddress} onChange={e => setSettingsAddress(e.target.value)} className={`w-full px-3 py-2 rounded-xl border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
          </div>
          <div>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Logo Text / Icon (e.g. M+, 💊)", "লোগো টেক্সট/আইকন")}</label>
            <input type="text" value={settingsLogo.startsWith('data:image') ? '' : settingsLogo} onChange={e => setSettingsLogo(e.target.value)} placeholder={settingsLogo.startsWith('data:image') ? t("Image selected — clear to type text", "ছবি নির্বাচিত — টেক্সট লিখতে মুছুন") : ""} className={`w-full px-3 py-2 rounded-xl border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />

            <label className={`block text-sm font-bold mb-1 mt-3 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Or upload a logo image", "অথবা লোগো ছবি আপলোড করুন")}</label>
            <div className="flex items-center gap-3">
              <div className={`w-14 h-14 rounded-xl border flex items-center justify-center overflow-hidden shrink-0 font-black text-lg ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                {settingsLogo.startsWith('data:image')
                  ? <img src={settingsLogo} alt="logo preview" className="w-full h-full object-cover" />
                  : <span className="text-indigo-500">{settingsLogo || "M+"}</span>
                }
              </div>
              <div className="flex flex-col gap-1.5">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (!file.type.startsWith('image/')) { alert(t("Please select a valid image file!", "একটি সঠিক ছবি ফাইল নির্বাচন করুন!")); return; }
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      const img = new window.Image();
                      img.onload = () => {
                        const maxSize = 200;
                        let w = img.width, h = img.height;
                        if (w > h) { if (w > maxSize) { h = Math.round(h * (maxSize / w)); w = maxSize; } }
                        else { if (h > maxSize) { w = Math.round(w * (maxSize / h)); h = maxSize; } }
                        const canvas = document.createElement('canvas');
                        canvas.width = w; canvas.height = h;
                        const ctx = canvas.getContext('2d');
                        if (ctx) {
                          ctx.drawImage(img, 0, 0, w, h);
                          const dataUrl = canvas.toDataURL('image/png');
                          setSettingsLogo(dataUrl);
                        }
                      };
                      img.src = ev.target?.result as string;
                    };
                    reader.readAsDataURL(file);
                    e.target.value = '';
                  }}
                  className={`text-sm w-full file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:font-bold file:text-sm file:bg-indigo-500 file:text-white hover:file:bg-indigo-600 file:cursor-pointer cursor-pointer ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}
                />
                {settingsLogo.startsWith('data:image') && (
                  <button onClick={() => setSettingsLogo("M+")} className="text-sm font-bold text-red-500 hover:text-red-600 text-left">✕ {t("Remove image, use text instead", "ছবি মুছুন, টেক্সট ব্যবহার করুন")}</button>
                )}
              </div>
            </div>
          </div>
          <button onClick={handleSaveWebsiteConfig} className="bg-indigo-500 hover:bg-indigo-600 text-white font-black px-4 py-2 rounded-xl text-sm transition">{t("Save Info", "তথ্য সংরক্ষণ")}</button>
        </div>
      </div>

      {/* Advanced Config */}
      <div className={`ccard cc-purple p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
        <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500 mb-3">⚙️ {t("Advanced Settings", "উন্নত সেটিংস")}</h3>
        <div className="flex flex-col gap-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Currency Symbol", "মুদ্রা চিহ্ন")}</label>
              <input type="text" value={currencySymbol} onChange={e => handleUpdateAdvancedConfig(e.target.value, vatPercentage, lowStockThreshold, receiptFooterMsg)} className={`w-full px-2 py-1.5 rounded border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>
            <div>
              <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("VAT %", "ভ্যাট %")}</label>
              <input type="number" value={vatPercentage} onChange={e => handleUpdateAdvancedConfig(currencySymbol, e.target.value, lowStockThreshold, receiptFooterMsg)} className={`w-full px-2 py-1.5 rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>
          </div>
          <div>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Default Low Stock Alert Threshold", "ডিফল্ট কম স্টক সীমা")}</label>
            <input type="number" value={lowStockThreshold} onChange={e => handleUpdateAdvancedConfig(currencySymbol, vatPercentage, e.target.value, receiptFooterMsg)} className={`w-full px-2 py-1.5 rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
          </div>
          <div>
            <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Receipt Footer Message", "রশিদের শেষ বার্তা")}</label>
            <input type="text" value={receiptFooterMsg} onChange={e => handleUpdateAdvancedConfig(currencySymbol, vatPercentage, lowStockThreshold, e.target.value)} className={`w-full px-2 py-1.5 rounded border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
          </div>

          {/* Theme */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Theme / Appearance", "থিম / রঙ")}</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'light', emoji: '☀️', label: t('Light', 'হালকা'), dot: '#f8fafc', dotB: '#e2e8f0', ring: '#94a3b8' },
                { key: 'dark', emoji: '🌙', label: t('Dark', 'অন্ধকার'), dot: '#1e293b', dotB: '#334155', ring: '#64748b' },
              ].map(th => (
                <button
                  key={th.key}
                  onClick={() => handleSetTheme(th.key)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-sm font-bold transition-all duration-200 hover:scale-[1.02]"
                  style={{
                    backgroundColor: th.dot,
                    borderColor: themeMode === th.key ? th.ring : th.dotB + '80',
                    color: th.key === 'light' || th.key === 'glacier' ? '#1e293b' : th.dotB,
                    boxShadow: themeMode === th.key ? `0 0 0 2px ${th.ring}55, 0 0 12px ${th.ring}33` : 'none',
                    transform: themeMode === th.key ? 'scale(1.03)' : 'scale(1)',
                  }}
                >
                  <span className="text-base leading-none">{th.emoji}</span>
                  <span className="flex-1 text-left">{th.label}</span>
                  {themeMode === th.key && <span style={{ color: th.ring }} className="text-sm">✓</span>}
                </button>
              ))}
            </div>
            <p className="text-sm text-slate-400 mt-2">{t("Current theme: ", "বর্তমান থিম: ")}<strong style={{ color: isCustomTheme ? (activeThemeStyle as any)['--theme-accent'] : undefined }}>{themeMode.charAt(0).toUpperCase() + themeMode.slice(1)}</strong></p>
          </div>

          {/* Language */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Language", "ভাষা")}</label>
            <div className="flex gap-2">
              <button onClick={() => handleLanguageChange("en")} className={`flex-1 py-1.5 rounded-xl text-sm font-black transition ${language === "en" ? 'bg-indigo-500 text-white' : isDarkMode ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>🇬🇧 English</button>
              <button onClick={() => handleLanguageChange("bn")} className={`flex-1 py-1.5 rounded-xl text-sm font-black transition ${language === "bn" ? 'bg-indigo-500 text-white' : isDarkMode ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>🇧🇩 বাংলা</button>
            </div>
          </div>
        </div>
      </div>

      {/* System Lock & Notice Broadcast — Admin only */}
      {currentUserRole === "ADMIN" && (
        <div className={`ccard cc-amber p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
          <h3 className="text-sm font-black uppercase tracking-wider text-amber-500 mb-3">🛡️ {t("System Control", "সিস্টেম কন্ট্রোল")}</h3>
          <div onClick={toggleSystemLock} className={`cursor-pointer select-none flex items-center justify-between gap-3 p-3 rounded-xl border transition-all mb-3 ${systemLocked ? 'border-red-500 bg-red-500/10' : isDarkMode ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-white'}`}>
            <div className="flex items-center gap-2">
              <span className="text-lg">{systemLocked ? '🔒' : '🔓'}</span>
              <span className={`text-sm font-black ${systemLocked ? 'text-red-500' : isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                {systemLocked ? t("EVERYTHING LOCKED for Staff — tap to unlock", "স্টাফের জন্য সব বন্ধ — খুলতে ট্যাপ করুন") : t("App is OPEN — tap to lock everything for Staff", "অ্যাপ চালু আছে — স্টাফের জন্য সব বন্ধ করতে ট্যাপ করুন")}
              </span>
            </div>
            <div className={`w-11 h-6 rounded-full transition-colors flex items-center px-0.5 ${systemLocked ? 'bg-red-500' : 'bg-slate-300'}`}>
              <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${systemLocked ? 'translate-x-5' : 'translate-x-0'}`}></div>
            </div>
          </div>
          <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Notice for Staff", "স্টাফের জন্য নোটিশ")}</label>
          <textarea
            value={creatorNoticeInput}
            onChange={e => setCreatorNoticeInput(e.target.value)}
            rows={2}
            placeholder={t("Type a message Staff will see...", "স্টাফ যে বার্তা দেখবে তা লিখুন...")}
            className={`w-full px-2 py-1.5 rounded border outline-none mb-2 ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
          />
          <div className="flex gap-2 justify-end">
            {creatorNotice && <button onClick={() => { setCreatorNoticeInput(""); setCreatorNotice(""); cloudSet('madina_v7_creator_notice', ""); }} className={`px-3 py-1.5 text-sm font-bold rounded transition ${isDarkMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500'}`}>{t("Clear", "মুছুন")}</button>}
            <button onClick={saveCreatorNotice} className="bg-amber-500 hover:bg-amber-600 text-white font-black text-sm px-4 py-1.5 rounded uppercase tracking-wider shadow-sm">{t("Broadcast", "পাঠান")}</button>
          </div>
        </div>
      )}

      {/* Login Credentials — Admin-only management of Admin & Staff accounts */}
      <div className={`ccard cc-teal p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
        <h3 className="text-sm font-black uppercase tracking-wider text-indigo-500 mb-3">🔐 {t("Login Credentials", "লগইন তথ্য পরিবর্তন")}</h3>

        {currentUserRole !== "ADMIN" ? (
          <p className={`text-sm font-bold p-3 rounded-xl ${isDarkMode ? 'bg-slate-900 text-slate-400' : 'bg-white text-slate-500'}`}>
            🔒 {t("Only the Admin account can view or change Admin & Staff login credentials.", "শুধুমাত্র অ্যাডমিন অ্যাকাউন্ট অ্যাডমিন ও স্টাফের লগইন তথ্য দেখতে বা পরিবর্তন করতে পারবে।")}
          </p>
        ) : !isCredentialsFormUnlocked ? (
          <form onSubmit={handleVerifyCurrentPassword} className="flex flex-col gap-2">
            <div className="flex gap-2 items-center">
              <input
                type="password"
                placeholder={t("Enter current Admin password to unlock...", "আনলক করতে বর্তমান অ্যাডমিন পাসওয়ার্ড দিন...")}
                value={currentPassCheck}
                onChange={e => { setCurrentPassCheck(e.target.value); if (credentialsUnlockError) setCredentialsUnlockError(""); }}
                className={`px-3 py-1.5 text-sm rounded border outline-none flex-1 ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-100 border-slate-200'}`}
              />
              <button type="submit" className="bg-slate-600 text-white text-sm font-bold px-3 py-1.5 rounded uppercase transition">{t("Unlock", "আনলক")}</button>
            </div>
            {credentialsUnlockError && (
              <p className="text-sm font-bold text-red-500">{credentialsUnlockError}</p>
            )}
          </form>
        ) : (
          <form onSubmit={handleSaveAllCredentialsCombined} className="flex flex-col gap-3 text-sm">
            <h4 className="text-sm font-black text-emerald-500 uppercase">✅ {t("Unlocked - Edit credentials below:", "আনলক হয়েছে - নিচে পরিবর্তন করুন:")}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Admin Username", "অ্যাডমিন ইউজারনেম")}</label>
                <input type="text" value={newUsernameInput} onChange={e => setNewUsernameInput(e.target.value)} className={`w-full px-2 py-1.5 rounded border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
              </div>
              <div>
                <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Admin Password", "অ্যাডমিন পাসওয়ার্ড")}</label>
                <input type="text" value={newPasswordInput} onChange={e => setNewPasswordInput(e.target.value)} className={`w-full px-2 py-1.5 rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
              </div>
              <div>
                <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Staff Username", "স্টাফ ইউজারনেম")}</label>
                <input type="text" value={newStaffUsernameInput} onChange={e => setNewStaffUsernameInput(e.target.value)} className={`w-full px-2 py-1.5 rounded border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
              </div>
              <div>
                <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Staff Password", "স্টাফ পাসওয়ার্ড")}</label>
                <input type="text" value={newStaffPasswordInput} onChange={e => setNewStaffPasswordInput(e.target.value)} className={`w-full px-2 py-1.5 rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
              </div>
              <div>
                <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Telegram Bot Token", "টেলিগ্রাম বট টোকেন")}</label>
                <input type="text" value={newTelegramBotTokenInput} onChange={e => setNewTelegramBotTokenInput(e.target.value)} placeholder="123456:ABC-DEF..." className={`w-full px-2 py-1.5 rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
              </div>
              <div>
                <label className={`block text-sm font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("Telegram Chat ID", "টেলিগ্রাম চ্যাট আইডি")}</label>
                <input type="text" value={newTelegramChatIdInput} onChange={e => setNewTelegramChatIdInput(e.target.value)} placeholder="123456789" className={`w-full px-2 py-1.5 rounded border outline-none font-mono ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
              </div>
              <div className="col-span-2">
                <p className="text-sm text-slate-400 mt-1">{t(
                  "Used for \"Forgot Password\": tap it on the login screen and a one-time code is sent to this Telegram chat. Setup: (1) message @BotFather → /newbot → copy the token above. (2) message your new bot once (e.g. \"hi\"). (3) open https://api.telegram.org/bot<token>/getUpdates in a browser and copy the \"chat\":{\"id\":...} number above.",
                  "\"পাসওয়ার্ড ভুলে গেছেন\" এর জন্য ব্যবহৃত হয়: লগইন স্ক্রিনে ট্যাপ করলে এই টেলিগ্রাম চ্যাটে একটি ওয়ান-টাইম কোড আসবে। সেটআপ: (১) @BotFather কে মেসেজ দিন → /newbot → টোকেন কপি করুন। (২) আপনার নতুন বটকে একবার মেসেজ দিন (যেমন \"hi\")। (৩) ব্রাউজারে https://api.telegram.org/bot<token>/getUpdates খুলে \"chat\":{\"id\":...} নম্বরটি কপি করুন।"
                )}</p>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setIsCredentialsFormUnlocked(false)} className={`px-3 py-1.5 text-sm font-bold rounded transition ${isDarkMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500'}`}>{t("Cancel", "বাতিল")}</button>
              <button type="submit" className="bg-emerald-500 text-white font-black text-sm px-4 py-1.5 rounded uppercase tracking-wider shadow-sm">{t("Save Credentials", "সংরক্ষণ করুন")}</button>
            </div>
          </form>
        )}
      </div>

      {/* Backup & Restore Section — Phase 5 */}
      {checkShouldRenderTabOption("backup_restore") && (
        <div className={`ccard cc-blue p-4 rounded-xl border shadow-sm ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
          <h3 className="text-sm font-black uppercase tracking-wider text-blue-500 mb-1 flex items-center gap-2">
            💾 {t("Backup & Restore", "ব্যাকআপ ও পুনরুদ্ধার")}
          </h3>
          <p className={`text-sm mb-3 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {t("Keep your data safe across all devices. Download a JSON backup and store it in Google Drive, Email, or any safe location.", "সব ডিভাইসে ডেটা নিরাপদ রাখুন। JSON ব্যাকআপ ডাউনলোড করে Google Drive, Email বা যেকোনো নিরাপদ জায়গায় রাখুন।")}
          </p>

          {/* Last Backup Status */}
          <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm mb-3 ${isDarkMode ? 'bg-slate-800' : 'bg-white border border-slate-200'}`}>
            <span className="text-xl">🕐</span>
            <div>
              <span className={`font-bold block text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>{t("Last Backup:", "শেষ ব্যাকআপ:")}</span>
              <span className={`text-sm font-mono ${lastBackupTime ? 'text-emerald-500 font-bold' : 'text-red-400'}`}>
                {lastBackupTime || t("⚠️ No backup yet!", "⚠️ এখনো ব্যাকআপ হয়নি!")}
              </span>
            </div>
          </div>

          {/* Phase 5 Safety Info */}
          <div className={`rounded-xl p-3 mb-3 text-sm ${isDarkMode ? 'bg-emerald-950/40 border border-emerald-700' : 'bg-emerald-50 border border-emerald-200'}`}>
            <p className="font-black text-emerald-500 mb-1.5">🛡️ {t("Phase 5 Safety System", "ফেজ ৫ নিরাপত্তা সিস্টেম")}</p>
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2"><span className="text-emerald-500">✅</span><span className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>{t("Collision-safe backup IDs (timestamp + UUID)", "কলিশন-নিরাপদ ব্যাকআপ আইডি (timestamp + UUID)")}</span></div>
              <div className="flex items-center gap-2"><span className="text-blue-500">✅</span><span className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>{t("Atomic restore — all keys or nothing (no partial writes)", "অ্যাটমিক রিস্টোর — সব কী অথবা কিছুই না (আংশিক রাইট নেই)")}</span></div>
              <div className="flex items-center gap-2"><span className="text-purple-500">✅</span><span className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>{t("Auto emergency backup before every restore", "প্রতিটি রিস্টোরের আগে স্বয়ংক্রিয় জরুরি ব্যাকআপ")}</span></div>
              <div className="flex items-center gap-2"><span className="text-amber-500">✅</span><span className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>{t("Schema validation — rejects incompatible backups", "স্কিমা যাচাই — অসামঞ্জস্যপূর্ণ ব্যাকআপ প্রত্যাখ্যান করে")}</span></div>
              <div className="flex items-center gap-2"><span className="text-rose-500">✅</span><span className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>{t("Post-restore integrity check on all financial keys", "সমস্ত আর্থিক কী-তে রিস্টোর-পরবর্তী অখণ্ডতা পরীক্ষা")}</span></div>
            </div>
          </div>

          {/* Restore safety notice */}
          <div className={`rounded-xl p-3 mb-3 text-xs ${isDarkMode ? 'bg-amber-950/40 border border-amber-700' : 'bg-amber-50 border border-amber-200'}`}>
            <p className={`font-bold ${isDarkMode ? 'text-amber-400' : 'text-amber-700'}`}>
              ⚠️ {t(
                "Restore is destructive. An emergency backup of current live data is always saved to Firebase (/madina_backups) before any restore begins. If restore fails mid-way, your live data is NOT modified — the atomic write either succeeds completely or fails completely.",
                "রিস্টোর একটি ধ্বংসাত্মক অপারেশন। যেকোনো রিস্টোর শুরুর আগে বর্তমান লাইভ ডেটার একটি জরুরি ব্যাকআপ Firebase-এ (/madina_backups) সংরক্ষিত হয়। রিস্টোর ব্যর্থ হলে আপনার লাইভ ডেটা পরিবর্তন হবে না — অ্যাটমিক রাইট হয় সম্পূর্ণ সফল হয় বা সম্পূর্ণ ব্যর্থ হয়।"
              )}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2">
            {/* Download JSON */}
            <button
              onClick={handleDownloadBackup}
              disabled={isBackingUp}
              className="flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 disabled:opacity-60 text-white font-black text-sm px-4 py-2 rounded-xl uppercase tracking-wider shadow transition"
            >
              {isBackingUp ? '⏳' : '⬇️'} {t("Download Backup", "ব্যাকআপ ডাউনলোড")}
            </button>

            {/* Firebase Backup */}
            {isFirebaseConfigured() && (
              <button
                onClick={handleFirebaseBackup}
                disabled={isBackingUp}
                className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white font-black text-sm px-4 py-2 rounded-xl uppercase tracking-wider shadow transition"
              >
                {isBackingUp ? '⏳' : '☁️'} {t("Cloud Backup", "ক্লাউড ব্যাকআপ")}
              </button>
            )}

            {/* Restore from File */}
            <button
              onClick={() => restoreFileRef.current?.click()}
              disabled={isRestoring}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white font-black text-sm px-4 py-2 rounded-xl uppercase tracking-wider shadow transition"
            >
              {isRestoring ? '⏳' : '⬆️'} {t("Restore from File", "ফাইল থেকে রিস্টোর")}
            </button>
            <input
              ref={restoreFileRef}
              type="file"
              accept=".json"
              onChange={handleRestoreFromFile}
              className="hidden"
            />
          </div>

          <p className={`text-sm mt-3 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            💡 {t(
              "Tip: Cloud Backup uses a unique ID per backup — multiple backups on the same day are all preserved separately in Firebase under /madina_backups.",
              "টিপস: ক্লাউড ব্যাকআপ প্রতিটি ব্যাকআপে একটি অনন্য আইডি ব্যবহার করে — একই দিনের একাধিক ব্যাকআপ Firebase-এর /madina_backups-এ আলাদাভাবে সংরক্ষিত থাকে।"
            )}
          </p>
        </div>
      )}

      {/* Danger Zone */}
      {checkShouldRenderTabOption("backup_restore") && (
        <div className={`ccard cc-indigo p-4 rounded-xl border shadow-sm border-red-500/20 ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
          <h3 className="text-sm font-black uppercase tracking-wider text-red-500 mb-2">🚨 {t("Danger Zone", "বিপদ জোন")}</h3>
          <p className={`text-sm mb-3 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("This will delete ALL data and reset to factory defaults.", "এটি সব তথ্য মুছে ফেলবে।")}</p>
          <button onClick={resetDatabase} className="bg-red-500 hover:bg-red-600 text-white font-black text-sm px-4 py-2 rounded-xl uppercase tracking-wider transition">🗑️ {t("Factory Reset", "ফ্যাক্টরি রিসেট")}</button>
        </div>
      )}

    </div>
  );
}
