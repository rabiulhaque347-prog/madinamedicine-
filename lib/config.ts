// Used by the browser and by the server, so this file must not say "use client".
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAWHNJ-rpDGlpHc7cmnpaPAT9pPBQcUIRI",
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DB_URL || "https://madinamedicine4-default-rtdb.asia-southeast1.firebasedatabase.app",
};
