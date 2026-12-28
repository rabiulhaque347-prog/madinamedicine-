"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { cloudSet, isFirebaseConfigured } from '../../../lib/cloud';
import type { Shop } from '../useShop';

export default function Settings({ shop }: { shop: Shop }) {
  const { t, settingsName, setSettingsName, settingsSlogan, setSettingsSlogan, settingsAddress, setSettingsAddress, settingsLogo, setSettingsLogo, handleSaveWebsiteConfig, currencySymbol, handleUpdateAdvancedConfig, vatPercentage, lowStockThreshold, receiptFooterMsg, handleSetTheme, themeMode, handleLanguageChange, language, currentUserRole, toggleSystemLock, systemLocked, creatorNoticeInput, setCreatorNoticeInput, creatorNotice, setCreatorNotice, saveCreatorNotice, isCredentialsFormUnlocked, handleVerifyCurrentPassword, currentPassCheck, setCurrentPassCheck, credentialsUnlockError, setCredentialsUnlockError, handleSaveAllCredentialsCombined, newUsernameInput, setNewUsernameInput, newPasswordInput, setNewPasswordInput, newStaffUsernameInput, setNewStaffUsernameInput, newStaffPasswordInput, setNewStaffPasswordInput, newTelegramBotTokenInput, setNewTelegramBotTokenInput, newTelegramChatIdInput, setNewTelegramChatIdInput, setIsCredentialsFormUnlocked, checkShouldRenderTabOption, lastBackupTime, handleDownloadBackup, isBackingUp, handleFirebaseBackup, restoreFileRef, isRestoring, handleRestoreFromFile, resetDatabase } = shop;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

      {/* Website Info */}
      <div className="p-4 rounded-xl border bg-surface border-line">
        <h3 className="text-base font-semibold text-ink mb-3">{t("Pharmacy Info", "ফার্মেসির তথ্য")}</h3>
        <div className="flex flex-col gap-3 text-sm">
          <div>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Pharmacy Name", "ফার্মেসির নাম")}</label>
            <input type="text" value={settingsName} onChange={e => setSettingsName(e.target.value)} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Slogan / Tagline", "স্লোগান")}</label>
            <input type="text" value={settingsSlogan} onChange={e => setSettingsSlogan(e.target.value)} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Address", "ঠিকানা")}</label>
            <input type="text" value={settingsAddress} onChange={e => setSettingsAddress(e.target.value)} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-mute"><Icon name="pill" /> {t("Logo Text / Icon (e.g. M+, )", "লোগো টেক্সট/আইকন")}</label>
            <input type="text" value={settingsLogo.startsWith('data:image') ? '' : settingsLogo} onChange={e => setSettingsLogo(e.target.value)} placeholder={settingsLogo.startsWith('data:image') ? t("Image selected — clear to type text", "ছবি নির্বাচিত — টেক্সট লিখতে মুছুন") : ""} className="w-full" />

            <label className="block text-sm font-medium mb-1 mt-3 text-mute">{t("Or upload a logo image", "অথবা লোগো ছবি আপলোড করুন")}</label>
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl border flex items-center justify-center overflow-hidden shrink-0 font-semibold text-lg bg-tint border-line">
                {settingsLogo.startsWith('data:image')
                  ? <img src={settingsLogo} alt="logo preview" className="w-full h-full object-cover" />
                  : <span className="text-ink">{settingsLogo || "M+"}</span>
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
                  className="w-full file:mr-2 file:font-medium file:cursor-pointer cursor-pointer"
                />
                {settingsLogo.startsWith('data:image') && (
                  <button onClick={() => setSettingsLogo("M+")} className="text-sm font-medium text-bad hover:text-bad text-left"><Icon name="close" /> {t("Remove image, use text instead", "ছবি মুছুন, টেক্সট ব্যবহার করুন")}</button>
                )}
              </div>
            </div>
          </div>
          <button onClick={handleSaveWebsiteConfig} className="btn btn-primary">{t("Save Info", "তথ্য সংরক্ষণ")}</button>
        </div>
      </div>

      {/* Advanced Config */}
      <div className="p-4 rounded-xl border bg-surface border-line">
        <h3 className="text-base font-semibold text-ink mb-3">{t("Advanced Settings", "উন্নত সেটিংস")}</h3>
        <div className="flex flex-col gap-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("Currency Symbol", "মুদ্রা চিহ্ন")}</label>
              <input type="text" value={currencySymbol} onChange={e => handleUpdateAdvancedConfig(e.target.value, vatPercentage, lowStockThreshold, receiptFooterMsg)} className="w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-mute">{t("VAT %", "ভ্যাট %")}</label>
              <input type="number" value={vatPercentage} onChange={e => handleUpdateAdvancedConfig(currencySymbol, e.target.value, lowStockThreshold, receiptFooterMsg)} className="w-full tnum" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Default Low Stock Alert Threshold", "ডিফল্ট কম স্টক সীমা")}</label>
            <input type="number" value={lowStockThreshold} onChange={e => handleUpdateAdvancedConfig(currencySymbol, vatPercentage, e.target.value, receiptFooterMsg)} className="w-full tnum" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-mute">{t("Receipt Footer Message", "রশিদের শেষ বার্তা")}</label>
            <input type="text" value={receiptFooterMsg} onChange={e => handleUpdateAdvancedConfig(currencySymbol, vatPercentage, lowStockThreshold, e.target.value)} className="w-full" />
          </div>

          {/* Theme */}
          <div>
            <label className="block text-sm font-medium mb-2 text-mute">{t("Theme / Appearance", "থিম / রঙ")}</label>
            <div className="seg" role="group">
              <button type="button" aria-pressed={themeMode === 'light'} onClick={() => handleSetTheme('light')}><Icon name="light" /> {t('Light', 'হালকা')}</button>
              <button type="button" aria-pressed={themeMode !== 'light'} onClick={() => handleSetTheme('dark')}><Icon name="moon" /> {t('Dark', 'গাঢ়')}</button>
            </div>
          </div>

          {/* Language */}
          <div>
            <label className="block text-sm font-medium mb-2 text-mute">{t("Language", "ভাষা")}</label>
            <div className="seg" role="group">
              <button type="button" aria-pressed={language === 'bn'} onClick={() => handleLanguageChange('bn')}>বাংলা</button>
              <button type="button" aria-pressed={language === 'en'} onClick={() => handleLanguageChange('en')}>English</button>
            </div>
          </div>
        </div>
      </div>

      {/* System Lock & Notice Broadcast — Admin only */}
      {currentUserRole === "ADMIN" && (
        <div className="p-4 rounded-xl border bg-surface border-line">
          <h3 className="text-base font-semibold text-ink mb-3">{t("System Control", "সিস্টেম কন্ট্রোল")}</h3>
          <div onClick={toggleSystemLock} className={`cursor-pointer select-none flex items-center justify-between gap-3 p-3 rounded-xl border transition-all mb-3 ${systemLocked ? 'border-bad-line bg-bad-soft' : 'border-line bg-surface'}`}>
            <div className="flex items-center gap-2">
              <span className="text-lg">{systemLocked ? <Icon name="lock" /> : <Icon name="unlock" />}</span>
              <span className={`text-sm font-semibold ${systemLocked ? 'text-bad' : 'text-mute'}`}>
                {systemLocked ? t("EVERYTHING LOCKED for Staff — tap to unlock", "স্টাফের জন্য সব বন্ধ — খুলতে ট্যাপ করুন") : t("App is OPEN — tap to lock everything for Staff", "অ্যাপ চালু আছে — স্টাফের জন্য সব বন্ধ করতে ট্যাপ করুন")}
              </span>
            </div>
            <div className={`w-11 h-6 rounded-full transition-colors flex items-center px-0.5 ${systemLocked ? 'bg-bad' : 'bg-line'}`}>
              <div className={`w-5 h-5 rounded-full bg-surface transition-transform ${systemLocked ? 'translate-x-5' : 'translate-x-0'}`}></div>
            </div>
          </div>
          <label className="block text-sm font-medium mb-1 text-mute">{t("Notice for Staff", "স্টাফের জন্য নোটিশ")}</label>
          <textarea
            value={creatorNoticeInput}
            onChange={e => setCreatorNoticeInput(e.target.value)}
            rows={2}
            placeholder={t("Type a message Staff will see...", "স্টাফ যে বার্তা দেখবে তা লিখুন...")}
            className="w-full mb-2"
          />
          <div className="flex gap-2 justify-end">
            {creatorNotice && <button onClick={() => { setCreatorNoticeInput(""); setCreatorNotice(""); cloudSet('madina_v7_creator_notice', ""); }} className="btn">{t("Clear", "মুছুন")}</button>}
            <button onClick={saveCreatorNotice} className="btn">{t("Broadcast", "পাঠান")}</button>
          </div>
        </div>
      )}

      {/* Login Credentials — Admin-only management of Admin & Staff accounts */}
      <div className="p-4 rounded-xl border bg-surface border-line">
        <h3 className="text-base font-semibold text-ink mb-3">{t("Login Credentials", "লগইন তথ্য পরিবর্তন")}</h3>

        {currentUserRole !== "ADMIN" ? (
          <p className="text-sm font-medium p-3 rounded-xl bg-surface text-mute">
            <Icon name="lock" /> {t("Only the Admin account can view or change Admin & Staff login credentials.", "শুধুমাত্র অ্যাডমিন অ্যাকাউন্ট অ্যাডমিন ও স্টাফের লগইন তথ্য দেখতে বা পরিবর্তন করতে পারবে।")}
          </p>
        ) : !isCredentialsFormUnlocked ? (
          <form onSubmit={handleVerifyCurrentPassword} className="flex flex-col gap-2">
            <div className="flex gap-2 items-center">
              <input
                type="password"
                placeholder={t("Enter current Admin password to unlock...", "আনলক করতে বর্তমান অ্যাডমিন পাসওয়ার্ড দিন...")}
                value={currentPassCheck}
                onChange={e => { setCurrentPassCheck(e.target.value); if (credentialsUnlockError) setCredentialsUnlockError(""); }}
                className="flex-1"
              />
              <button type="submit" className="btn">{t("Unlock", "আনলক")}</button>
            </div>
            {credentialsUnlockError && (
              <p className="text-sm font-medium text-bad">{credentialsUnlockError}</p>
            )}
          </form>
        ) : (
          <form onSubmit={handleSaveAllCredentialsCombined} className="flex flex-col gap-3 text-sm">
            <h4 className="text-base font-semibold text-ink">{t("Unlocked - Edit credentials below:", "আনলক হয়েছে - নিচে পরিবর্তন করুন:")}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium mb-1 text-mute">{t("Admin Username", "অ্যাডমিন ইউজারনেম")}</label>
                <input type="text" value={newUsernameInput} onChange={e => setNewUsernameInput(e.target.value)} className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-mute">{t("Admin Password", "অ্যাডমিন পাসওয়ার্ড")}</label>
                <input type="text" value={newPasswordInput} onChange={e => setNewPasswordInput(e.target.value)} className="w-full tnum" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-mute">{t("Staff Username", "স্টাফ ইউজারনেম")}</label>
                <input type="text" value={newStaffUsernameInput} onChange={e => setNewStaffUsernameInput(e.target.value)} className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-mute">{t("Staff Password", "স্টাফ পাসওয়ার্ড")}</label>
                <input type="text" value={newStaffPasswordInput} onChange={e => setNewStaffPasswordInput(e.target.value)} className="w-full tnum" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-mute">{t("Telegram Bot Token", "টেলিগ্রাম বট টোকেন")}</label>
                <input type="text" value={newTelegramBotTokenInput} onChange={e => setNewTelegramBotTokenInput(e.target.value)} placeholder="123456:ABC-DEF..." className="w-full tnum" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-mute">{t("Telegram Chat ID", "টেলিগ্রাম চ্যাট আইডি")}</label>
                <input type="text" value={newTelegramChatIdInput} onChange={e => setNewTelegramChatIdInput(e.target.value)} placeholder="123456789" className="w-full tnum" />
              </div>
              <div className="col-span-2">
                <p className="text-sm text-mute mt-1">{t(
                  "Used for \"Forgot Password\": tap it on the login screen and a one-time code is sent to this Telegram chat. Setup: (1) message @BotFather → /newbot → copy the token above. (2) message your new bot once (e.g. \"hi\"). (3) open https://api.telegram.org/bot<token>/getUpdates in a browser and copy the \"chat\":{\"id\":...} number above.",
                  "\"পাসওয়ার্ড ভুলে গেছেন\" এর জন্য ব্যবহৃত হয়: লগইন স্ক্রিনে ট্যাপ করলে এই টেলিগ্রাম চ্যাটে একটি ওয়ান-টাইম কোড আসবে। সেটআপ: (১) @BotFather কে মেসেজ দিন → /newbot → টোকেন কপি করুন। (২) আপনার নতুন বটকে একবার মেসেজ দিন (যেমন \"hi\")। (৩) ব্রাউজারে https://api.telegram.org/bot<token>/getUpdates খুলে \"chat\":{\"id\":...} নম্বরটি কপি করুন।"
                )}</p>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setIsCredentialsFormUnlocked(false)} className="btn">{t("Cancel", "বাতিল")}</button>
              <button type="submit" className="btn btn-primary">{t("Save Credentials", "সংরক্ষণ করুন")}</button>
            </div>
          </form>
        )}
      </div>

      {/* Backup & Restore Section — Phase 5 */}
      {checkShouldRenderTabOption("backup_restore") && (
        <div className="p-4 rounded-xl border bg-surface border-line">
          <h3 className="text-base font-semibold text-ink mb-1 flex items-center gap-2">{t("Backup & Restore", "ব্যাকআপ ও পুনরুদ্ধার")}
          </h3>
          <p className="text-sm mb-3 text-mute">
            {t("Keep your data safe across all devices. Download a JSON backup and store it in Google Drive, Email, or any safe location.", "সব ডিভাইসে ডেটা নিরাপদ রাখুন। JSON ব্যাকআপ ডাউনলোড করে Google Drive, Email বা যেকোনো নিরাপদ জায়গায় রাখুন।")}
          </p>

          {/* Last Backup Status */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm mb-3 bg-surface border border-line">
            <span className="text-xl"><Icon name="clock" /></span>
            <div>
              <span className="font-medium block text-sm text-mute">{t("Last Backup:", "শেষ ব্যাকআপ:")}</span>
              <span className={`text-sm tnum ${lastBackupTime ? 'text-good font-medium' : 'text-bad'}`}>
                {lastBackupTime || t("No backup yet!", "এখনো ব্যাকআপ হয়নি!")}
              </span>
            </div>
          </div>

          {/* Phase 5 Safety Info */}
          <div className="rounded-xl p-3 mb-3 text-sm bg-good-soft border border-line">
            <p className="font-semibold text-good mb-1.5"><Icon name="shield" /> {t("Phase 5 Safety System", "ফেজ ৫ নিরাপত্তা সিস্টেম")}</p>
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2"><span className="text-good"><Icon name="ok" /></span><span className="text-mute">{t("Collision-safe backup IDs (timestamp + UUID)", "কলিশন-নিরাপদ ব্যাকআপ আইডি (timestamp + UUID)")}</span></div>
              <div className="flex items-center gap-2"><span className="text-ink"><Icon name="ok" /></span><span className="text-mute">{t("Atomic restore — all keys or nothing (no partial writes)", "অ্যাটমিক রিস্টোর — সব কী অথবা কিছুই না (আংশিক রাইট নেই)")}</span></div>
              <div className="flex items-center gap-2"><span className="text-ink"><Icon name="ok" /></span><span className="text-mute">{t("Auto emergency backup before every restore", "প্রতিটি রিস্টোরের আগে স্বয়ংক্রিয় জরুরি ব্যাকআপ")}</span></div>
              <div className="flex items-center gap-2"><span className="text-warn"><Icon name="ok" /></span><span className="text-mute">{t("Schema validation — rejects incompatible backups", "স্কিমা যাচাই — অসামঞ্জস্যপূর্ণ ব্যাকআপ প্রত্যাখ্যান করে")}</span></div>
              <div className="flex items-center gap-2"><span className="text-bad"><Icon name="ok" /></span><span className="text-mute">{t("Post-restore integrity check on all financial keys", "সমস্ত আর্থিক কী-তে রিস্টোর-পরবর্তী অখণ্ডতা পরীক্ষা")}</span></div>
            </div>
          </div>

          {/* Restore safety notice */}
          <div className="rounded-xl p-3 mb-3 text-xs bg-warn-soft border border-warn-line">
            <p className="font-medium text-warn">
              <Icon name="alert" /> {t(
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
              className="btn btn-primary flex items-center gap-1.5"
            >
              {isBackingUp ? <Icon name="loading" /> : <Icon name="down" />} {t("Download Backup", "ব্যাকআপ ডাউনলোড")}
            </button>

            {/* Firebase Backup */}
            {isFirebaseConfigured() && (
              <button
                onClick={handleFirebaseBackup}
                disabled={isBackingUp}
                className="btn btn-primary flex items-center gap-1.5"
              >
                {isBackingUp ? <Icon name="loading" /> : <Icon name="cloud" />} {t("Cloud Backup", "ক্লাউড ব্যাকআপ")}
              </button>
            )}

            {/* Restore from File */}
            <button
              onClick={() => restoreFileRef.current?.click()}
              disabled={isRestoring}
              className="btn flex items-center gap-1.5"
            >
              {isRestoring ? <Icon name="loading" /> : <Icon name="upload" />} {t("Restore from File", "ফাইল থেকে রিস্টোর")}
            </button>
            <input
              ref={restoreFileRef}
              type="file"
              accept=".json"
              onChange={handleRestoreFromFile}
              className="hidden"
            />
          </div>

          <p className="text-sm mt-3 text-mute">
            <Icon name="tip" /> {t(
              "Tip: Cloud Backup uses a unique ID per backup — multiple backups on the same day are all preserved separately in Firebase under /madina_backups.",
              "টিপস: ক্লাউড ব্যাকআপ প্রতিটি ব্যাকআপে একটি অনন্য আইডি ব্যবহার করে — একই দিনের একাধিক ব্যাকআপ Firebase-এর /madina_backups-এ আলাদাভাবে সংরক্ষিত থাকে।"
            )}
          </p>
        </div>
      )}

      {/* Danger Zone */}
      {checkShouldRenderTabOption("backup_restore") && (
        <div className="p-4 rounded-xl border border-bad-line bg-surface border-line">
          <h3 className="text-base font-semibold text-ink mb-2">{t("Danger Zone", "বিপদ জোন")}</h3>
          <p className="text-sm mb-3 text-mute">{t("This will delete ALL data and reset to factory defaults.", "এটি সব তথ্য মুছে ফেলবে।")}</p>
          <button onClick={resetDatabase} className="btn btn-danger"><Icon name="trash" /> {t("Factory Reset", "ফ্যাক্টরি রিসেট")}</button>
        </div>
      )}

    </div>
  );
}
