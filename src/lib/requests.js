// File requests: "send me a file" links.
//
// The owner makes a request link (/request/{id}). Anyone with it can drop files in,
// without an account. Only the owner can see or download what came in.
//
// requests/{id}               Firestore, readable by anyone with the id:
//                             { id, ownerUid, ownerName, title, message, open, count, createdAt, lastAt }
// requests/{id}/files/{fid}   Firestore, readable by the owner only:
//                             { name, size, type, key, from, note, createdAt }
// File bytes                  Backblaze B2 through the worker, key _req/{id}/{key}.
//                             `key` is random, so a file cannot be guessed.
//                             The worker only lets the owner download it.
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc,
  collection, query, where, getDocs, increment
} from 'firebase/firestore';
import { auth } from './firebase.js';
import { db, randomKey } from './cloud.js';

export const REQUEST_FILE_LIMIT = 100 * 1024 * 1024; // same cap as normal uploads (Workers free plan)
export const REQUEST_MAX_FILES = 200;

const FILES_URL = (import.meta.env.VITE_FILES_URL || '').replace(/\/$/, '');
export const requestsReady = () => !!FILES_URL;
const isBrowser = typeof window !== 'undefined';
export const requestLink = (id) => `${isBrowser ? window.location.origin : ''}/request/${id}`;
const fileUrl = (id, key, dl) => `${FILES_URL}/r/${id}/${key}${dl ? '?dl=1' : ''}`;
const token = async () => (auth?.currentUser ? auth.currentUser.getIdToken() : null);

const clip = (s, n) => String(s || '').trim().slice(0, n);

// ---------- owner ----------
export async function createRequest({ title, message }) {
  const u = auth?.currentUser;
  if (!u) throw new Error('Log in first.');
  const id = randomKey(10);
  const data = {
    id,
    ownerUid: u.uid,
    ownerName: clip((u.displayName || '').split(' ')[0] || (u.email || '').split('@')[0], 60),
    title: clip(title, 120) || 'Send me a file',
    message: clip(message, 500),
    open: true,
    count: 0,
    createdAt: Date.now(),
    lastAt: null
  };
  await setDoc(doc(db(), 'requests', id), data);
  return data;
}

export async function myRequests() {
  const u = auth?.currentUser;
  if (!u) return [];
  const s = await getDocs(query(collection(db(), 'requests'), where('ownerUid', '==', u.uid)));
  return s.docs.map((d) => d.data()).sort((a, b) => b.createdAt - a.createdAt);
}

export async function requestFiles(id) {
  const s = await getDocs(collection(db(), 'requests', id, 'files'));
  return s.docs.map((d) => ({ fid: d.id, ...d.data() })).sort((a, b) => b.createdAt - a.createdAt);
}

export const setRequestOpen = (id, open) => updateDoc(doc(db(), 'requests', id), { open });

async function workerDelete(path) {
  const t = await token();
  const r = await fetch(FILES_URL + path, { method: 'DELETE', headers: t ? { authorization: `Bearer ${t}` } : {} });
  if (!r.ok && r.status !== 404) throw new Error((await r.json().catch(() => ({}))).error || `Could not delete (${r.status})`);
}

export async function deleteRequestFile(id, f) {
  await workerDelete(`/r/${id}/${f.key}`);
  await deleteDoc(doc(db(), 'requests', id, 'files', f.fid));
}

export async function deleteRequest(id) {
  const files = await requestFiles(id);
  if (FILES_URL) await workerDelete(`/r/${id}`);
  for (const f of files) await deleteDoc(doc(db(), 'requests', id, 'files', f.fid));
  await deleteDoc(doc(db(), 'requests', id));
}

/** Downloads one received file with the owner's sign-in and saves it. */
export async function downloadRequestFile(id, f) {
  const t = await token();
  const r = await fetch(fileUrl(id, f.key, true), { headers: t ? { authorization: `Bearer ${t}` } : {} });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || `Download failed (${r.status})`);
  const url = URL.createObjectURL(await r.blob());
  const a = document.createElement('a');
  a.href = url; a.download = f.name || 'file';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

// ---------- the person sending the file ----------
/** Returns { status: 'ok'|'closed'|'missing', req } */
export async function getRequest(id) {
  try {
    const s = await getDoc(doc(db(), 'requests', id));
    if (!s.exists()) return { status: 'missing' };
    const req = s.data();
    if (!req.open) return { status: 'closed', req };
    if ((req.count || 0) >= REQUEST_MAX_FILES) return { status: 'full', req };
    return { status: 'ok', req };
  } catch {
    return { status: 'missing' };
  }
}

function put(id, key, file, onBytes) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('PUT', fileUrl(id, key));
    x.setRequestHeader('content-type', file.type || 'application/octet-stream');
    x.setRequestHeader('x-file-name', encodeURIComponent(String(file.name || 'file').slice(0, 200)));
    x.upload.onprogress = (e) => onBytes(e.loaded);
    x.onload = () => {
      if (x.status >= 200 && x.status < 300) return resolve();
      let msg = `Upload failed (${x.status})`;
      try { msg = JSON.parse(x.responseText).error || msg; } catch {}
      reject(new Error(msg));
    };
    x.onerror = () => reject(new Error('Upload failed. Check your internet and try again.'));
    x.send(file);
  });
}

/** Sends files into a request. from/note are optional. onSent(file) runs after each file that got there. */
export async function sendToRequest(id, files, { from, note } = {}, onProgress = () => {}, onSent = () => {}) {
  if (!FILES_URL) throw new Error('File requests are not switched on yet.');
  const total = files.reduce((a, f) => a + f.size, 0) || 1;
  let done = 0;
  for (const f of files) {
    const key = randomKey(24);
    await put(id, key, f, (b) => onProgress(Math.min(0.99, (done + b) / total)));
    await addDoc(collection(db(), 'requests', id, 'files'), {
      name: clip(f.name, 200) || 'file',
      size: f.size,
      type: clip(f.type, 100),
      key,
      from: clip(from, 80),
      note: clip(note, 500),
      createdAt: Date.now()
    });
    await updateDoc(doc(db(), 'requests', id), { count: increment(1), lastAt: Date.now() }).catch(() => {});
    done += f.size;
    onSent(f);
  }
  onProgress(1);
}
