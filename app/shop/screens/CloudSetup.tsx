"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Icon } from '../icons';
import React from 'react';
import { isFirebaseConfigured } from '../../../lib/cloud';
import type { Shop } from '../useShop';

export default function CloudSetup({ shop }: { shop: Shop }) {
  const { t } = shop;
  return (
    <div className="mt-4 p-4 rounded-xl border bg-surface border-line">
      <h3 className="text-base font-semibold text-ink mb-1">{t("Cloud Sync Setup (Firebase)", "ক্লাউড সিঙ্ক সেটআপ (Firebase)")}</h3>
      {isFirebaseConfigured() ? (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-good-soft text-good">
          <Icon name="ok" /> {t("Firebase is configured! Data syncs across all devices automatically.", "Firebase সেটআপ হয়ে গেছে! সব ডিভাইসে ডেটা অটো সিঙ্ক হচ্ছে।")}
        </div>
      ) : (
        <div className="flex flex-col gap-2 text-sm">
          <p className="text-mute">
            {t("Firebase is not configured yet. Follow the steps below to enable cross-device sync:", "Firebase এখনো সেটআপ হয়নি। নিচের ধাপ অনুসরণ করুন:")}
          </p>
          <ol className="list-decimal list-inside flex flex-col gap-1.5 pl-1 text-mute">
            <li>{t("Go to", "যান")} <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer" className="text-brand underline font-medium">console.firebase.google.com</a></li>
            <li>{t('Click "Add project" → give a name → Continue', '"Add project" ক্লিক করুন → নাম দিন → Continue')}</li>
            <li>{t('Click "Build" → "Realtime Database" → "Create Database" → Test Mode', '"Build" → "Realtime Database" → "Create Database" → Test Mode')}</li>
            <li><Icon name="settings" /> {t('Project Settings (gear ) → Your apps → Web (</>) → Register → copy firebaseConfig', 'Project Settings () → Your apps → Web → Register → firebaseConfig কপি করুন')}</li>
            <li>{t("Open this file's code and replace YOUR_API_KEY and YOUR_DATABASE_URL at the top", "এই ফাইলের কোডের উপরে FIREBASE_CONFIG-এ YOUR_API_KEY ও YOUR_DATABASE_URL বসান")}</li>
          </ol>
          <div className="tnum text-sm p-2 rounded-xl mt-1 select-all bg-tint text-ink">
            {`const FIREBASE_CONFIG = {\n  apiKey: "YOUR_API_KEY",\n  databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",\n};`}
          </div>
        </div>
      )}
    </div>
  );
}
