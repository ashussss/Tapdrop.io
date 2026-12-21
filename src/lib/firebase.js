import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';

// Firebase: sign-in + link metadata in Firestore. File bytes live in Cloudflare R2 (see worker/).
const config = {
  apiKey: 'AIzaSyDLtQ20hgAySBY1V6n-kIuGpj_PBipxkTw',
  authDomain: 'tapdropio.firebaseapp.com',
  projectId: 'tapdropio',
  storageBucket: 'tapdropio.firebasestorage.app',
  messagingSenderId: '135498718581',
  appId: '1:135498718581:web:08e87bbdf54e479d2e873c',
  measurementId: 'G-V6S19GDQH8'
};

let app = null, auth = null;
if (typeof window !== 'undefined') {
  try {
    app = getApps().length ? getApp() : initializeApp(config);
    auth = getAuth(app);
    // Local testing only: VITE_FIREBASE_EMULATORS=1 npm run build
    if (import.meta.env.VITE_FIREBASE_EMULATORS) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  } catch (e) {
    console.warn('Firebase auth unavailable', e);
  }
}
export { app, auth };
