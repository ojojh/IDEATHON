/**
 * CampusConnect · PEC Chandigarh — Firebase Configuration (Production Cloud Pack)
 *
 * The app runs out-of-the-box against the local Express REST API in `backend/server.js`.
 * When deploying to Vercel + Firebase, populate your `.env` values below and switch
 * the frontend adapter to `firebaseService.js`.
 */

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getMessaging, isSupported } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'YOUR_FIREBASE_API_KEY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'campusconnect-pec.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'campusconnect-pec',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'campusconnect-pec.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || 'YOUR_SENDER_ID',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || 'YOUR_APP_ID',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export async function getCloudMessaging() {
  if (await isSupported()) {
    return getMessaging(app);
  }
  return null;
}
