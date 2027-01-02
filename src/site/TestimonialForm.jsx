import React, { useState } from 'react';
import { Link } from '../lib/router.jsx';
import { track } from '../lib/analytics.js';

// A small square JPEG, cut from the middle of the picture, as a data: URL.
async function smallPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight), size = 160;
    const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally { URL.revokeObjectURL(url); }
}

/** Where the first email sends people: a few words about Tapdrop, no sign-in. */
export default function TestimonialForm() {
  const [photo, setPhoto] = useState('');
  const [state, setState] = useState('idle'); // idle | busy | done
  const [err, setErr] = useState('');

  const pick = async (e) => {
    const file = e.target.files[0];
    setErr(''); setPhoto('');
    if (!file) return;
    try { setPhoto(await smallPhoto(file)); } catch {
      e.target.value = '';
      setErr('That photo did not open. Try a JPG or PNG.');
    }
  };
  const submit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = { name: f.get('name'), role: f.get('role'), text: f.get('text'), website: f.get('website'), consent: f.get('consent') === 'on', photo };
    setState('busy'); setErr('');
    try {
      const r = await fetch('/api/badge?testimonials', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error);
      setState('done');
      track('testimonial_sent');
    } catch (e2) {
      setErr((e2 instanceof TypeError ? '' : e2.message) || 'That did not work. Try again in a minute.');
      setState('idle');
    }
  };

  if (state === 'done') {
    return (
      <section className="mx-auto max-w-md px-4 py-20 text-center" role="status">
        <h1 className="font-display text-4xl font-extrabold text-white">Thank you!</h1>
        <p className="mt-3 text-zinc-300">We read every one. Yours may appear on our home page soon.</p>
        <Link to="/" className="btn-lime mt-8">Send a file</Link>
      </section>
    );
  }
  return (
    <section className="mx-auto max-w-md px-4 py-20">
      <h1 className="font-display text-4xl font-extrabold text-white text-center">How do you use Tapdrop?</h1>
      <p className="mt-3 text-center text-zinc-300">Two or three honest sentences are perfect. It takes a minute, no sign-in.</p>
      <form onSubmit={submit} className="mt-8 space-y-4 rounded-3xl border border-line bg-surface p-7">
        <label className="block text-sm text-zinc-300">What did you send, and how did it go?
          <textarea className="inp-box mt-1" name="text" rows={5} required minLength={20} maxLength={500} placeholder="I send proofs to clients, and when I fix one the link stays the same…" />
        </label>
        <label className="block text-sm text-zinc-300">Your name
          <input className="inp-box mt-1" name="name" required maxLength={60} autoComplete="name" />
        </label>
        <label className="block text-sm text-zinc-300">What you do <span className="text-zinc-500">(optional)</span>
          <input className="inp-box mt-1" name="role" maxLength={80} placeholder="Wedding photographer, Pune" />
        </label>
        <div className="flex items-center gap-4">
          <label className="block min-w-0 flex-1 text-sm text-zinc-300">Your photo <span className="text-zinc-500">(optional)</span>
            <input type="file" accept="image/*" onChange={pick} className="mt-1 block w-full text-sm text-zinc-400 file:mr-3 file:rounded-full file:border-0 file:bg-line file:px-4 file:py-2 file:font-semibold file:text-white" />
          </label>
          {photo && <img src={photo} alt="Your photo" className="h-14 w-14 shrink-0 rounded-full object-cover" />}
        </div>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <label className="flex gap-3 text-sm text-zinc-300">
          <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 shrink-0 accent-lime" />
          <span>Tapdrop may show my words, name, role and photo on its website.</span>
        </label>
        <button disabled={state === 'busy'} className="btn-lime w-full py-3 disabled:opacity-60">{state === 'busy' ? 'Sending…' : 'Send it'}</button>
        {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
        <p className="text-xs text-zinc-500">Changed your mind later? Write to us and we take it down. <Link to="/privacy" className="underline hover:text-white">Privacy</Link></p>
      </form>
    </section>
  );
}
