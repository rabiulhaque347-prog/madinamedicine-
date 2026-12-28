// Used by the browser and by the server, so this file must not say "use client".
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAlz-MrYCQa08xuvUUrMHK1U45ZaVrfjbI",
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DB_URL || "https://madinamedicine5-default-rtdb.asia-southeast1.firebasedatabase.app",
};
