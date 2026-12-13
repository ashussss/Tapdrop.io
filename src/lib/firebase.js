import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Same Firebase project the original TapDrop Studio uses.
const config = {
  apiKey: 'AIzaSyDLtQ20hgAySBY1V6n-kIuGpj_PBipxkTw',
  authDomain: 'tapdropio.firebaseapp.com',
  projectId: 'tapdropio',
  storageBucket: 'tapdropio.firebasestorage.app',
  messagingSenderId: '135498718581',
  appId: '1:135498718581:web:08e87bbdf54e479d2e873c',
  measurementId: 'G-V6S19GDQH8'
};

let app = null, auth = null, db = null, storage = null;
if (typeof window !== 'undefined') try {
  app = getApps().length ? getApp() : initializeApp(config);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  storage.maxUploadRetryTime = 15000;
  storage.maxOperationRetryTime = 15000;
} catch (e) {
  console.warn('Firebase unavailable, running in local mode', e);
}

export { app, auth, db, storage };
