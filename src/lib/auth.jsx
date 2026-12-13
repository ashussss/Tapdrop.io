import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from './firebase.js';
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail
} from 'firebase/auth';

const Ctx = createContext({ user: null, ready: false, plan: 'free' });
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [plan, setPlanState] = useState('free');

  useEffect(() => {
    setPlanState(localStorage.getItem('td_plan') || 'free');
    if (!auth) { setReady(true); return; }
    return onAuthStateChanged(auth, (u) => {
      setUser(u ? { uid: u.uid, email: u.email, name: u.displayName, photo: u.photoURL } : null);
      setReady(true);
    });
  }, []);

  const value = {
    user, ready, plan,
    isPro: plan !== 'free',
    setPlan: (p) => { localStorage.setItem('td_plan', p); setPlanState(p); },
    google: () => signInWithPopup(auth, new GoogleAuthProvider()),
    login: (e, p) => signInWithEmailAndPassword(auth, e, p),
    signup: (e, p) => createUserWithEmailAndPassword(auth, e, p),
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
  if (c.includes('unauthorized-domain')) return 'Google sign-in is not enabled for this domain yet. Use email and password for now.';
  return e?.message || 'Something went wrong. Try again.';
}
