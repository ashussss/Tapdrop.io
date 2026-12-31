import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from './firebase.js';
import { getPlan } from './cloud.js';
import { track } from './analytics.js';
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, sendPasswordResetEmail, getAdditionalUserInfo
} from 'firebase/auth';

const Ctx = createContext({ user: null, ready: false, plan: 'free' });
export const useAuth = () => useContext(Ctx);

// Google uses one button for new and returning people, so only count accounts made just now.
const trackGoogle = (cred) => {
  if (cred && getAdditionalUserInfo(cred)?.isNewUser) track('sign_up', { method: 'google' });
  return cred;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [plan, setPlanState] = useState('free');

  useEffect(() => {
    if (!auth) { setReady(true); return; }
    getRedirectResult(auth).then(trackGoogle).catch((e) => sessionStorage.setItem('td_auth_err', authError(e)));
    return onAuthStateChanged(auth, (u) => {
      setUser(u ? { uid: u.uid, email: u.email, name: u.displayName, photo: u.photoURL } : null);
      setPlanState('free');
      setReady(true);
      if (u) getPlan(u.uid).then((p) => { if (auth.currentUser?.uid === u.uid) setPlanState(p); });
    });
  }, []);

  const refreshPlan = async () => {
    const u = auth?.currentUser;
    if (!u) return 'free';
    const p = await getPlan(u.uid);
    if (auth.currentUser?.uid === u.uid) setPlanState(p);
    return p;
  };

  const value = {
    user, ready, plan, refreshPlan,
    isPro: plan !== 'free',
    isPaid: plan !== 'free' && plan !== 'trial',
    google: async () => {
      const p = new GoogleAuthProvider();
      p.setCustomParameters({ prompt: 'select_account' });
      try {
        return trackGoogle(await signInWithPopup(auth, p));
      } catch (e) {
        // Popups are blocked in many in-app browsers (Instagram, WhatsApp) and on some phones
        if (/popup-blocked|cancelled-popup|operation-not-supported/.test(e.code || '')) return signInWithRedirect(auth, p);
        throw e;
      }
    },
    login: (e, p) => signInWithEmailAndPassword(auth, e, p),
    signup: async (e, p) => {
      const cred = await createUserWithEmailAndPassword(auth, e, p);
      track('sign_up', { method: 'email' });
      return cred;
    },
    reset: (e) => sendPasswordResetEmail(auth, e),
    logout: () => signOut(auth)
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function authError(e) {
  const c = e?.code || '';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'Email or password is not right.';
  if (c.includes('email-already-in-use')) return 'That email already has an account. Log in instead.';
  if (c.includes('weak-password')) return 'Use at least 6 characters for the password.';
  if (c.includes('popup-closed')) return 'The Google window was closed before finishing.';
  if (c.includes('operation-not-allowed')) return 'This sign-in method is not switched on yet. Try email and password.';
  if (c.includes('unauthorized-domain')) return `Google sign-in is not allowed on ${typeof location !== 'undefined' ? location.hostname : 'this domain'} yet (add it in Firebase → Authentication → Settings → Authorized domains). Use email for now.`;
  if (c.includes('popup-blocked')) return 'Your browser blocked the Google window. Allow popups and try again.';
  if (c.includes('network-request-failed')) return 'Network problem. Check your connection and try again.';
  if (c.includes('too-many-requests')) return 'Too many tries. Wait a minute and try again.';
  return e?.message || 'Something went wrong. Try again.';
}
