import React, { useEffect, useState } from 'react';
import { TestimonialCard } from './Testimonials.jsx';

const KEY = 'td_admin'; // kept until the tab is closed

/** /admin/testimonials: approve what people sent in at /testimonial. */
export default function TestimonialAdmin() {
  const [secret, setSecret] = useState(() => sessionStorage.getItem(KEY) || '');
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState('');
  const [sure, setSure] = useState(''); // id whose Delete was pressed once
  const [err, setErr] = useState('');

  const call = async (method, query = '', body) => {
    const r = await fetch(`/api/badge?testimonials${query}`, {
      method, headers: { 'X-Admin-Secret': encodeURIComponent(secret), 'Content-Type': 'application/json' }, body: body && JSON.stringify(body)
    });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) { sessionStorage.removeItem(KEY); setItems(null); }
    if (!r.ok) throw new Error(d.error || 'Something went wrong. Try again.');
    return d;
  };
  const run = async (name, fn) => {
    setBusy(name); setErr('');
    try { await fn(); } catch (e) { setErr(e.message); }
    setBusy('');
  };
  const load = () => run('load', async () => {
    setItems((await call('GET', '&all=1')).items);
    sessionStorage.setItem(KEY, secret);
  });
  useEffect(() => { if (secret) load(); }, []);

  const approve = (id, approved) => run(id, async () => {
    await call('PATCH', '', { id, approved });
    setItems((list) => list.map((x) => (x.id === id ? { ...x, approved } : x)));
  });
  const remove = (id) => (sure !== id ? setSure(id) : run(id, async () => {
    await call('DELETE', '', { id });
    setItems((list) => list.filter((x) => x.id !== id));
  }));

  const error = err && <p role="alert" className="mt-4 text-sm text-red-400">{err}</p>;
  if (!items) {
    return (
      <section className="mx-auto max-w-md px-4 py-20">
        <h1 className="font-display text-4xl font-extrabold text-white text-center">Testimonials</h1>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="mt-8 rounded-3xl border border-line bg-surface p-7">
          <label className="block text-sm text-zinc-300">Admin password
            <input className="inp-box mt-1" type="password" required value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="current-password" />
          </label>
          <button disabled={!!busy} className="btn-lime mt-4 w-full py-3">{busy ? 'Opening…' : 'Open'}</button>
          {error}
        </form>
      </section>
    );
  }

  const group = (title, list, empty) => (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-bold text-white">{title} <span className="text-zinc-500">{list.length}</span></h2>
      {!list.length && <p className="mt-3 text-zinc-400">{empty}</p>}
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((x) => (
          <li key={x.id} className="min-w-0">
            <TestimonialCard item={x}>
              <p className="mt-4 text-xs text-zinc-500">Sent {new Date(x.created_at).toLocaleString()}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button disabled={busy === x.id} onClick={() => approve(x.id, !x.approved)} className={x.approved ? 'btn-ghost' : 'btn-lime'}>{x.approved ? 'Take down' : 'Approve'}</button>
                <button disabled={busy === x.id} onClick={() => remove(x.id)} className="btn-ghost">{sure === x.id ? 'Delete for good?' : 'Delete'}</button>
              </div>
            </TestimonialCard>
          </li>
        ))}
      </ul>
    </section>
  );
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="font-display text-4xl font-extrabold text-white">Testimonials</h1>
      <p className="mt-3 text-zinc-400">Approve one and it is on the home page in about a minute. The newest 12 are shown.</p>
      {error}
      {group('Waiting', items.filter((x) => !x.approved), 'Nothing to approve.')}
      {group('On the home page', items.filter((x) => x.approved), 'None yet, so the home page does not show this section.')}
    </div>
  );
}
