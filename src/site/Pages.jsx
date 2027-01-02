import React, { useState } from 'react';
import { Check, ArrowRight, Minus, RefreshCw } from 'lucide-react';
import UploadWidget from './UploadWidget.jsx';
import ZipStudio from './ZipStudio.jsx';
import Calculator from './Calculators.jsx';
import { HowItWorks } from './Home.jsx';
import { NewYearOffer } from './NewYear.jsx';
import { Section, Faq, PricingCards, FinalCta, Qr, nextAfter } from './ui.jsx';
import RelatedLinks from './RelatedLinks.jsx';
import { COMPARE, CHECKED } from './compare.js';
import { TOOL_GROUPS } from './programmatic/index.js';
import { Link, navigate } from '../lib/router.jsx';
import { useAuth, authError } from '../lib/auth.jsx';
import { useLang } from '../i18n/index.jsx';
import {
  PAGES, CONTROLS, FACTS, LEGAL, USE_CASE_PAGES, TOOL_PAGES, COMPARE_PAGES, pageFaq, SUPPORT_EMAIL, FACTS_QA, FACTS_UPDATED, UPDATED, PLANS, questionFor, howFor, howTitle, SITE_URL, DEFINITION, FIT, PRICING_FAQ, FAQ_PAGE
} from './content.js';

// ---------- Landing template (tools, use cases, compare, hosting) ----------
export function Landing({ page }) {
  const siblings = PAGES.filter((p) => hubFor(p.kind) === hubFor(page.kind) && p.group === page.group);
  const related = nextAfter(siblings, siblings.findIndex((p) => p.path === page.path), 6);
  const how = howFor(page);
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_50%_at_80%_0%,rgba(198,255,0,.13),transparent_60%)]" />
        <div className={`relative mx-auto max-w-6xl px-4 pt-12 pb-14 grid gap-10 items-center ${page.zipTool ? 'lg:grid-cols-[1fr_1.15fr]' : 'lg:grid-cols-2'}`}>
          <div>
            <nav className="text-xs text-zinc-500 mb-4" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-white">Home</Link> / <Link to={hubFor(page.kind)} className="hover:text-white">{hubName(page.kind)}</Link> / <span className="text-zinc-300">{page.nav}</span>
            </nav>
            <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.02]">{page.h1}</h1>
            <p className="mt-5 text-lg text-zinc-400">{page.sub}</p>
            <ul className="mt-6 space-y-2">
              {page.points.map((p) => <li key={p} className="flex gap-2 text-zinc-200"><Check className="text-lime shrink-0" size={20} />{p}</li>)}
            </ul>
          </div>
          {page.zipTool ? <ZipStudio /> : page.calc ? <Calculator id={page.calc} /> : page.qrTool ? <QrTool /> : page.cta ? <CtaCard {...page.cta} /> : <UploadWidget initialTab={page.tab || 'upload'} accept={page.accept} compact />}
        </div>
      </section>

      {/* Quick answer block for answer engines */}
      <Section className="!py-10">
        <div className="rounded-3xl border border-line bg-surface p-7 md:p-9">
          <p className="text-xs uppercase tracking-[0.2em] text-lime">Short version · checked {page.updated || UPDATED}</p>
          <h2 className="mt-3 font-display text-2xl font-bold text-white">{questionFor(page)}</h2>
          <p className="mt-3 text-lg text-zinc-300 leading-relaxed">{page.answer}</p>
        </div>
      </Section>

      {page.later && (
        <Section className="!py-6">
          <div className="grid gap-6 rounded-3xl border border-lime/30 bg-lime/[.04] p-7 md:grid-cols-[auto_1fr] md:items-center md:p-9">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime text-ink"><RefreshCw size={22} /></span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime">When it changes after you send it</p>
              <p className="mt-2 font-display text-2xl font-bold text-white">{page.later}</p>
            </div>
          </div>
        </Section>
      )}

      {page.kind === 'compare' && <CompareTable rival={page.rival} rivals={page.rivals} data={COMPARE[page.path]} />}
      {page.table && <DataTable {...page.table} />}
      {page.tips && <Tips {...page.tips} />}

      {how ? <HowItWorks title={howTitle(page)} steps={how} /> : <HowItWorks />}
      {page.zipTool && <ZipCompare />}

      {!page.own && <Section eyebrow="Free plan too" title="The other switches">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CONTROLS.map((c) => (
            <div key={c.id} className="rounded-2xl border border-line bg-surface p-5">
              <h3 className="font-semibold text-white">{c.title}</h3>
              <p className="mt-2 text-sm text-zinc-400">{c.d}</p>
            </div>
          ))}
        </div>
      </Section>}

      <Section eyebrow="Pricing" title="Pay for space, not for features"><PricingCards compact /></Section>
      <Faq items={pageFaq(page)} title={`${page.nav}: questions and answers`} />
      <RelatedLinks path={page.path} />

      {related.length > 0 && (
        <Section eyebrow="Nearby" title="Similar pages">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <Link key={r.path} to={r.path} className="rounded-2xl border border-line bg-surface p-5 hover:border-lime">
                <p className="font-semibold text-white">{r.h1}</p>
                <p className="text-sm text-zinc-400 mt-1 line-clamp-2">{r.sub}</p>
              </Link>
            ))}
          </div>
        </Section>
      )}
      <FinalCta />
    </>
  );
}

function ZipCompare() {
  const rows = [
    ['No install, any device with a browser', true, false, true],
    ['AES-256 password protection', true, true, false],
    ['Hides file names inside the archive', 'Vault', 'RAR only', false],
    ['Detects any tampering (authenticated AES-GCM)', 'Vault', false, false],
    ['600,000-round password stretching', 'Vault', false, false],
    ['Risk report before unpacking (zip bomb, Zip Slip, fake .pdf.exe)', true, false, false],
    ['Strips file dates, adds SHA-256 integrity list', true, false, false],
    ['Strong password generator built in', true, false, false],
    ['Share as a link with QR in one tap', true, false, false],
    ['Free', true, 'Trial', true]
  ];
  const cell = (v) => v === true ? <Check className="mx-auto text-lime" size={18} /> : v === false ? <Minus className="mx-auto text-zinc-600" size={18} /> : <span className="text-xs text-zinc-300">{v}</span>;
  return (
    <Section eyebrow="Why it is different" title="Secure ZIP vs WinRAR vs the built-in zipper">
      <div className="overflow-x-auto rounded-3xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-surface text-zinc-300">
            <tr><th className="text-left p-4">Feature</th><th className="p-4 text-lime">Tapdrop Secure ZIP</th><th className="p-4">WinRAR</th><th className="p-4">Windows / macOS built-in</th></tr>
          </thead>
          <tbody>
            {rows.map(([f, ...v]) => (
              <tr key={f} className="border-t border-line"><td className="p-4 text-zinc-300">{f}</td>{v.map((x, i) => <td key={i} className="p-4 text-center">{cell(x)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-zinc-500">WinRAR hides names only in .rar archives, not in ZIPs. Built-in zippers on Windows and macOS cannot add a password from the right-click menu. Checked December 2026.</p>
    </Section>
  );
}

const hubFor = (k) => (k === 'usecase' ? '/use-cases' : k === 'compare' ? '/compare' : '/tools');
const hubName = (k) => (k === 'usecase' ? 'Use cases' : k === 'compare' ? 'Compare' : 'Tools');

const yesNo = (v, pos = 'mx-auto') => (v === true ? <><Check className={`text-lime ${pos}`} size={18} aria-hidden="true" /><span className="sr-only">Yes</span></> : v === false ? <><Minus className={`text-zinc-600 ${pos}`} size={18} aria-hidden="true" /><span className="sr-only">No</span></> : v);
const SourceLinks = ({ list }) => list.map(([l, h], i) => <React.Fragment key={h}>{i > 0 && (i === list.length - 1 ? ' and ' : ', ')}<a href={h} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">{l}</a></React.Fragment>);

// The page's own numbers: size limits, print sizes, formats. First column is the row label.
function DataTable({ title, head, rows, note, sources }) {
  return (
    <Section eyebrow="Good to know" title={title} className="!py-12">
      <div className="overflow-x-auto rounded-3xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-surface text-zinc-300"><tr>{head.map((h) => <th key={h} scope="col" className="p-4 text-left">{h}</th>)}</tr></thead>
          <tbody>{rows.map(([first, ...rest]) => <tr key={first} className="border-t border-line"><th scope="row" className="p-4 text-left font-semibold text-white">{first}</th>{rest.map((v, i) => <td key={i} className="p-4 text-zinc-300">{yesNo(v, '')}</td>)}</tr>)}</tbody>
        </table>
      </div>
      {(note || sources) && <p className="mt-3 text-sm text-zinc-500">{note}{note && sources && ' '}{sources && <>Checked {CHECKED}. Sources: <SourceLinks list={sources} />.</>}</p>}
    </Section>
  );
}

function Tips({ title, items }) {
  return (
    <Section eyebrow="Tips" title={title} className="!py-12">
      <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
        {items.map(([t, d]) => <div key={t} className="border-t border-line pt-4"><dt className="font-semibold text-white">{t}</dt><dd className="mt-1 text-zinc-400">{d}</dd></div>)}
      </dl>
    </Section>
  );
}

// Shown in place of the upload box when the job starts somewhere else.
function CtaCard({ title, text, label, to }) {
  return (
    <div className="rounded-[28px] border border-line bg-surface p-8 text-center">
      <p className="font-display text-2xl font-bold text-white">{title}</p>
      <p className="mt-3 text-zinc-400">{text}</p>
      <Link to={to} className="btn-lime mt-6 px-6 py-3">{label}<ArrowRight size={16} /></Link>
    </div>
  );
}

// Tapdrop vs one rival, or (rivals) two other services side by side with Tapdrop last.
function CompareTable({ rival, rivals, data }) {
  const heads = data.heads || ['Tapdrop', rival];
  const us = heads.findIndex((h) => h.startsWith('Tapdrop'));
  const picks = data.picks || [['Tapdrop', data.pickUs], [rival, data.pickThem]];
  return (
    <Section eyebrow="Side by side" title={rivals ? `${rivals.join(' vs ')} vs Tapdrop` : `Tapdrop vs ${rival}`}>
      <div className="overflow-x-auto rounded-3xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-surface text-zinc-300"><tr><th scope="col" className="text-left p-4">Feature</th>{heads.map((h, i) => <th key={h} scope="col" className={`p-4 ${i === us ? 'text-lime' : ''}`}>{h}</th>)}</tr></thead>
          <tbody>{data.rows.map(([f, ...cells]) => <tr key={f} className="border-t border-line"><th scope="row" className="p-4 text-left font-normal text-zinc-200">{f}</th>{cells.map((v, i) => <td key={i} className={`p-4 text-center ${i === us ? 'text-zinc-200' : 'text-zinc-400'}`}>{yesNo(v)}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-zinc-500">Checked {CHECKED}. {rivals ? rivals.join(' and ') : rival} details from <SourceLinks list={data.sources} />. Plans change, so check before you decide.</p>
      <div className={`mt-8 grid gap-4 ${picks.length > 2 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {picks.map(([name, why]) => (
          <div key={name} className={`rounded-3xl border p-6 ${name === 'Tapdrop' ? 'border-lime/40 bg-lime/[.04]' : 'border-line bg-surface'}`}><h3 className="font-display text-xl font-bold text-white">Choose {name} if</h3><p className="mt-2 text-zinc-300">{why}</p></div>
        ))}
      </div>
    </Section>
  );
}

export function QrTool() {
  const { t, to } = useLang();
  const [v, setV] = useState(SITE_URL);
  return (
    <div className="rounded-[28px] border border-line bg-surface p-6 text-center">
      <label className="block text-left text-sm text-zinc-400 mb-2" htmlFor="qr-in">{t('URL or text')}</label>
      <input id="qr-in" className="inp-box" value={v} onChange={(e) => setV(e.target.value)} placeholder="https://…" />
      <div className="mt-6 flex justify-center">{v ? <Qr value={v} size={220} download="tapdrop" /> : <p className="text-zinc-500">{t('Type something to get a QR')}</p>}</div>
      <p className="mt-4 text-xs text-zinc-500">{t('Need a QR that opens a file? {link} and grab its QR.', { link: <Link to={to('/#upload')} className="text-lime underline">{t('Upload the file')}</Link> })}</p>
    </div>
  );
}

// ---------- Hubs ----------
export function Hub({ kind }) {
  const list = kind === 'usecase' ? USE_CASE_PAGES : kind === 'compare' ? COMPARE_PAGES : TOOL_PAGES;
  const groups = kind === 'tool' ? TOOL_GROUPS : [['', '']];
  const title = kind === 'usecase' ? 'Files that change after you send them' : kind === 'compare' ? 'Where Tapdrop is different' : 'Every file type, fixable after sending';
  return (
    <>
      <Section>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime mb-3">{hubName(kind)}</p>
        <h1 className="mb-10 max-w-3xl font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white">{title}</h1>
        {groups.map(([id, heading]) => (
        <div key={id} className="mb-14">
        {heading && <h2 id={id} className="mb-5 scroll-mt-24 font-display text-2xl md:text-3xl font-bold text-white">{heading}</h2>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.filter((p) => !id || p.group === id).map((p) => (
            <Link key={p.path} to={p.path} className="group rounded-3xl border border-line bg-surface p-6 hover:border-lime">
              {heading ? <h3 className="font-display text-xl font-bold text-white">{p.h1}</h3> : <h2 className="font-display text-xl font-bold text-white">{p.h1}</h2>}
              <p className="mt-2 text-sm text-zinc-400">{p.sub}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm text-lime">Open <ArrowRight size={14} /></span>
            </Link>
          ))}
        </div>
        </div>
        ))}
      </Section>
      <FinalCta />
    </>
  );
}

// ---------- Pricing ----------
export function Pricing() {
  const { t, usd, faqs } = useLang();
  const rows = [
    ['Price', usd(0), t('{month}/mo or {year}/yr', { month: usd(PLANS.monthly.price), year: usd(PLANS.yearly.price) })], ['Storage', '1 GB', '10 GB'], ['Max file size', '100 MB', '100 MB'],
    ['Links', 'Unlimited within 1 GB', 'Unlimited within 10 GB'], ['Replace file, keep URL', '✓', '✓'], ['Password, end date, open cap', '✓', '✓'], ['Readable link names', '✓', '✓'], ['QR codes', '✓', '✓'],
    ['Open count', '✓', '✓'], ['Photo galleries', '✓', '✓'], ['HTML page hosting', '—', '✓'], ['"Powered by TapDrop" on your links', 'Shown', 'Removed']
  ];
  return (
    <>
      <Section className="text-center">
        <h1 className="font-display text-5xl md:text-6xl font-extrabold text-white tracking-tight">{t('Every control is free. You pay for space.')}</h1>
        <p className="mt-4 text-lg text-zinc-400">{t('Replace, password, end date, QR and open count are on Free. Pro gives you 10 GB and takes our name off your links.')}</p>
        <NewYearOffer />
        <div className="mt-12 text-left"><PricingCards /></div>
      </Section>
      <Section title={t('Free vs Pro, line by line')}>
        <div className="overflow-x-auto rounded-3xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-surface"><tr><th className="p-4 text-left text-zinc-300">{t('Feature')}</th><th className="p-4 text-zinc-300">{t('Free')}</th><th className="p-4 text-lime">Pro</th></tr></thead>
            <tbody>
              {rows.map(([a, b, c]) => (
                <tr key={a} className="border-t border-line"><td className="p-4 text-zinc-200">{t(a)}</td><td className="p-4 text-center text-zinc-400">{t(b)}</td><td className="p-4 text-center text-white">{t(c)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Faq items={faqs(PRICING_FAQ)} title={t('About paying')} />
    </>
  );
}

export function FaqPage() {
  return (
    <>
      <Section className="!pb-0"><h1 className="font-display text-5xl font-extrabold text-white">Questions, answered</h1><p className="mt-3 text-zinc-400">Fixing sent files, privacy, limits and price.</p></Section>
      <Faq items={FAQ_PAGE} title="The full list" />
      <FinalCta />
    </>
  );
}

export function About() {
  return (
    <Section>
      <h1 className="font-display text-5xl font-extrabold text-white">About Tapdrop</h1>
      <div className="mt-6 max-w-3xl space-y-5 text-lg text-zinc-300 leading-relaxed">
        <p className="text-white">{DEFINITION}</p>
        <p>Every file-sharing tool treats "send" as the end. In real life it is the middle: the quote gets revised, the deck gets new numbers, the menu gets new prices, and the link you sent is now wrong.</p>
        <p>Tapdrop is built for that. You send a URL once, and you can keep replacing the file behind it. The person on the other end always lands on the latest version, sees when it was updated, never signs in, and never sees your email.</p>
      </div>
      <h2 className="mt-12 font-display text-2xl font-bold text-white">The facts</h2>
      <ul className="mt-4 max-w-3xl space-y-2 text-zinc-300">
        {FACTS.map((f) => <li key={f} className="flex gap-2"><Check className="text-lime shrink-0 mt-1" size={16} />{f}</li>)}
      </ul>
      <div className="mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
        {[['When to use Tapdrop', FIT.good, Check, 'text-lime'], ['When something else fits better', FIT.bad, Minus, 'text-zinc-500']].map(([h, list, Icon, tone]) => (
          <div key={h} className="rounded-3xl border border-line bg-surface p-7">
            <h2 className="font-display text-2xl font-bold text-white">{h}</h2>
            <ul className="mt-4 space-y-2 text-zinc-300">{list.map((x) => <li key={x} className="flex gap-2"><Icon className={`${tone} shrink-0 mt-1`} size={16} />{x}</li>)}</ul>
          </div>
        ))}
      </div>
      <p className="mt-8 text-zinc-400">The official site is {SITE_URL.replace(/^https?:\/\//, '')}. The short version is on <Link to="/facts" className="text-lime underline">Tapdrop in facts</Link>. Questions: <a className="text-lime" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
    </Section>
  );
}

export function FactsPage() {
  return (
    <>
      <Section className="!pb-0">
        <h1 className="font-display text-4xl md:text-5xl font-extrabold text-white">Tapdrop in facts</h1>
        <p className="mt-3 text-zinc-400">Limits, prices and behaviour, checked {FACTS_UPDATED}. The longer story is on <Link to="/about" className="text-lime underline">About</Link>.</p>
        <dl className="mt-10 max-w-3xl space-y-8">
          {FACTS_QA.map((f) => <div key={f.q} className="border-t border-line pt-5"><dt><h2 className="font-display text-xl font-bold text-white">{f.q}</h2></dt><dd className="mt-2 text-zinc-300 leading-relaxed">{f.a}</dd></div>)}
        </dl>
        <h2 className="mt-14 font-display text-2xl font-bold text-white">More facts</h2>
        <ul className="mt-4 max-w-3xl space-y-2 text-zinc-300">
          {FACTS.map((f) => <li key={f} className="flex gap-2"><Check className="text-lime shrink-0 mt-1" size={16} />{f}</li>)}
        </ul>
        <p className="mt-8 text-zinc-400">Compare the numbers with other services on <Link to="/free-file-sharing-limits" className="text-lime underline">free file sharing limits</Link>.</p>
      </Section>
      <FinalCta />
    </>
  );
}

export function Contact() {
  return (
    <Section>
      <h1 className="font-display text-5xl font-extrabold text-white">Contact us</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[['Help with a link', 'Tell us the link and what went wrong.'], ['Billing & plans', 'Upgrades, refunds and invoices.'], ['Report abuse', 'Flag a link that breaks our rules.']].map(([t, d]) => (
          <a key={t} href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(t)}`} className="rounded-3xl border border-line bg-surface p-6 hover:border-lime">
            <h2 className="font-display text-xl font-bold text-white">{t}</h2>
            <p className="mt-2 text-zinc-400">{d}</p>
            <p className="mt-4 text-lime text-sm">{SUPPORT_EMAIL}</p>
          </a>
        ))}
      </div>
    </Section>
  );
}

export function Developers() {
  return (
    <Section>
      <h1 className="font-display text-5xl font-extrabold text-white">Tapdrop for developers & AI assistants</h1>
      <p className="mt-4 max-w-3xl text-lg text-zinc-400">Use Tapdrop as the "send it to someone" step at the end of any workflow: an AI assistant that writes an HTML page, a script that exports a report, or a build that produces a ZIP.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-2 [&>*]:min-w-0">
        <div className="rounded-3xl border border-line bg-surface p-7">
          <h2 className="font-display text-2xl font-bold text-white">From an AI assistant</h2>
          <ol className="mt-4 space-y-2 text-zinc-300 list-decimal pl-5">
            <li>Ask Claude, ChatGPT or Cursor for a single self-contained HTML file.</li>
            <li>Save it and drop it on <Link to="/html-hosting" className="text-lime underline">Tapdrop</Link>.</li>
            <li>Give it a link name like <code className="text-lime">/d/launch-page</code> and send it.</li>
          </ol>
        </div>
        <div className="rounded-3xl border border-line bg-surface p-7">
          <h2 className="font-display text-2xl font-bold text-white">HTTP API</h2>
          <p className="mt-4 text-zinc-300">A three-call upload API (create, upload, publish) is in private beta.</p>
          <pre className="mt-4 rounded-xl bg-ink border border-line p-4 text-xs text-zinc-300 overflow-x-auto">{`POST /api/v1/drops          → { slug, uploadUrl }
PUT  {uploadUrl}  <file>
POST /api/v1/drops/{slug}/publish → { url }`}</pre>
          <a href={`mailto:${SUPPORT_EMAIL}?subject=API%20beta`} className="btn-lime mt-5">Request beta access</a>
        </div>
      </div>
      <div id="mcp" className="mt-6 rounded-3xl border border-line bg-surface p-7">
        <h2 className="font-display text-2xl font-bold text-white">MCP server for Claude, Cursor and other assistants</h2>
        <p className="mt-4 max-w-3xl text-zinc-300">Connect it once, and your assistant can turn what it makes into a link for you. It is free and needs no account or API key.</p>
        <pre className="mt-4 rounded-xl bg-ink border border-line p-4 text-sm text-lime overflow-x-auto">https://tapdrop.me/mcp</pre>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="font-bold text-white">Set it up</h3>
            <ul className="mt-3 space-y-2 text-zinc-300 list-disc pl-5">
              <li>Claude: open Settings, then Connectors, choose Add custom connector and paste the address.</li>
              <li>Claude Code: run <code className="text-lime break-all">claude mcp add --transport http tapdrop https://tapdrop.me/mcp</code></li>
              <li>Cursor and others: add a remote (Streamable HTTP) server with the same address.</li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-white">Then ask</h3>
            <ul className="mt-3 space-y-2 text-zinc-300 list-disc pl-5">
              <li>"Turn this report into a web page and give me a Tapdrop link that expires in 7 days."</li>
              <li>"Has anyone opened this Tapdrop link yet?"</li>
              <li>"Make a QR code for this link."</li>
            </ul>
          </div>
        </div>
        <p className="mt-6 max-w-3xl text-sm text-zinc-400">Files can be up to 3 MB here. Anyone with a link can open it unless you ask for a password. These links have no account, so they can't be edited or deleted later: ask for an expiry, or upload on the site while signed in. If a link name is taken, ask for another one. Help: <a href={`mailto:${SUPPORT_EMAIL}?subject=MCP`} className="text-lime underline">{SUPPORT_EMAIL}</a>.</p>
      </div>
    </Section>
  );
}

export function Legal({ path }) {
  const l = LEGAL[path];
  return (
    <Section>
      <h1 className="font-display text-5xl font-extrabold text-white">{l.title}</h1>
      <p className="mt-2 text-sm text-zinc-500">Last updated {UPDATED}</p>
      <div className="mt-10 max-w-3xl space-y-8">
        {l.body.map(([h, t]) => (
          <div key={h}><h2 className="font-display text-xl font-bold text-white">{h}</h2><p className="mt-2 text-zinc-300 leading-relaxed">{t}</p></div>
        ))}
      </div>
    </Section>
  );
}

// ---------- Auth ----------
const PLAN_WORDS = { monthly: 'Monthly', yearly: 'Yearly' };
export function AuthPage({ mode, query }) {
  const { google, login, signup, reset, user } = useAuth();
  const { t } = useLang();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState(() => (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('td_auth_err')) || '');
  const [note, setNote] = useState('');
  const plan = query.get('plan');
  const done = () => {
    navigate(plan ? `/dashboard?plan=${plan}` : '/dashboard');
  };
  const go = async (fn) => { setErr(''); try { await fn(); done(); } catch (e) { setErr(t(authError(e))); } };
  if (user) { setTimeout(() => navigate(plan ? `/dashboard?plan=${plan}` : '/dashboard', { replace: true })); }
  return (
    <section className="mx-auto max-w-md px-4 py-20">
      <h1 className="font-display text-4xl font-extrabold text-white text-center">{mode === 'signup' ? t('Make a free account') : t('Log back in')}</h1>
      {plan && <p className="mt-3 text-center text-sm text-lime">{t('You picked {plan}. Sign in to continue.', { plan: plan === 'lifetime' ? t('Lifetime') : `Pro ${t(PLAN_WORDS[plan] || plan)}` })}</p>}
      <div className="mt-8 rounded-3xl border border-line bg-surface p-7">
        <button onClick={() => go(google)} className="btn-ghost w-full">{t('Continue with Google')}</button>
        <div className="my-5 text-center text-xs text-zinc-500">{t('or')}</div>
        <form onSubmit={(e) => { e.preventDefault(); go(() => (mode === 'signup' ? signup(email, pw) : login(email, pw))); }} className="space-y-3">
          <input className="inp-box" type="email" required placeholder={t('you@email.com')} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          <input className="inp-box" type="password" required placeholder={t('Password')} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
          <button className="btn-lime w-full py-3">{mode === 'signup' ? t('Create account') : t('Log in')}</button>
        </form>
        {mode === 'login' && <button onClick={async () => { try { await reset(email); setNote(t('Reset email sent.')); } catch (e) { setErr(t(authError(e))); } }} className="mt-3 w-full text-xs text-zinc-400 hover:text-white">{t('Forgot password?')}</button>}
        {err && <p className="mt-3 text-sm text-red-400">{err}</p>}
        {note && <p className="mt-3 text-sm text-lime">{note}</p>}
      </div>
      <p className="mt-6 text-center text-sm text-zinc-400">
        {mode === 'signup' ? <>{t('Have an account?')} <Link to={`/login${plan ? `?plan=${plan}` : ''}`} className="text-lime">{t('Log in')}</Link></> : <>{t('New to Tapdrop?')} <Link to="/signup" className="text-lime">{t('Create a free account')}</Link></>}
      </p>
      <p className="mt-2 text-center text-xs text-zinc-500">{t('By continuing you agree to our {terms} and {privacy}.', { terms: <Link to="/terms" className="underline">{t('Terms')}</Link>, privacy: <Link to="/privacy" className="underline">{t('Privacy Policy')}</Link> })}</p>
      <p className="mt-2 text-center text-xs text-zinc-500">{t('New accounts get a few tips by email, then one a week. Unsubscribe in one click.')}</p>
    </section>
  );
}

export function NotFound() {
  const { t, to } = useLang();
  return (
    <Section className="text-center">
      <h1 className="font-display text-6xl font-extrabold text-white">404</h1>
      <p className="mt-3 text-zinc-400">{t('This page dropped off the map.')}</p>
      <Link to={to('/')} className="btn-lime mt-8">{t('Back home')}</Link>
    </Section>
  );
}
