import { useState } from 'react'

const LIME = '#C6FF00'
const BG = '#0A0A0C'

function Nav() {
  return (
    <nav style={{ padding: '20px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #1a1a1f', position: 'sticky', top: 0, background: BG, zIndex: 100 }}>
      <span style={{ fontWeight: 900, fontSize: '1.4rem', letterSpacing: '-0.03em' }}>
        Tap<span style={{ color: LIME }}>Drop</span>
      </span>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <a href="#features" style={{ color: '#8a8a94', textDecoration: 'none', fontSize: '.9rem', fontWeight: 500 }}>Features</a>
        <a href="#" style={btnOutline({ padding: '9px 22px', fontSize: '.9rem' })}>Log in</a>
        <a href="#" style={btnPrimary({ padding: '9px 22px', fontSize: '.9rem' })}>Get started</a>
      </div>
    </nav>
  )
}

function btnPrimary(extra = {}) {
  return { background: LIME, color: BG, fontWeight: 700, padding: '16px 40px', borderRadius: 999, border: 'none', cursor: 'pointer', fontSize: '1.05rem', fontFamily: 'inherit', textDecoration: 'none', display: 'inline-block', transition: 'opacity .15s', ...extra }
}
function btnOutline(extra = {}) {
  return { background: 'transparent', border: '1.5px solid #2a2a30', color: '#fff', padding: '16px 40px', borderRadius: 999, cursor: 'pointer', fontSize: '1.05rem', fontFamily: 'inherit', textDecoration: 'none', display: 'inline-block', transition: 'border-color .15s', ...extra }
}

function Hero() {
  return (
    <section style={{ maxWidth: 900, margin: '0 auto', padding: '100px 24px 80px', textAlign: 'center' }}>
      <div style={{ background: '#1a1a1f', border: '1.5px solid #2a2a30', borderRadius: 999, padding: '8px 20px', fontSize: '.82rem', color: '#8a8a94', display: 'inline-block', marginBottom: 40, fontFamily: 'JetBrains Mono, monospace' }}>
        tapdrop.io — instant drops ✦
      </div>
      <h1 style={{ fontSize: 'clamp(2.8rem,8vw,5.5rem)', fontWeight: 900, lineHeight: 1.05, margin: '0 0 24px', letterSpacing: '-0.03em' }}>
        Drop it.<br /><span style={{ color: LIME }}>Share it.</span><br />Get paid.
      </h1>
      <p style={{ fontSize: '1.2rem', color: '#8a8a94', maxWidth: 500, margin: '0 auto 48px', lineHeight: 1.65 }}>
        Instant file, code, and paid drops. One tap — a clean link, ready for anyone.
      </p>
      <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
        <a href="#studio" style={btnPrimary()}>Start dropping →</a>
        <a href="#features" style={btnOutline()}>See how it works</a>
      </div>
    </section>
  )
}

function FeatureCard({ icon, title, sub, accent }) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ background: '#141418', border: `1.5px solid ${hov || accent ? (accent ? '#2a3a08' : LIME) : '#26262c'}`, borderRadius: 28, padding: '36px 32px', textAlign: 'center', transition: 'border-color .2s', cursor: 'default' }}
    >
      <div style={{ fontSize: '2.4rem', marginBottom: 16 }}>{icon}</div>
      <div style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 8 }}>{title}</div>
      <div style={{ color: '#8a8a94', fontSize: '.95rem', lineHeight: 1.5 }}>{sub}</div>
    </div>
  )
}

function Features() {
  return (
    <section id="features" style={{ maxWidth: 960, margin: '0 auto', padding: '0 24px 96px' }}>
      <h2 style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 900, marginBottom: 40, letterSpacing: '-0.02em' }}>One place for everything you share</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 20 }}>
        <FeatureCard icon="📁" title="File Drop" sub="Photos, docs, zips — any file, instant link" />
        <FeatureCard icon="{ }" title="Code Drop" sub="Snippets that stay readable, shareable forever" />
        <FeatureCard icon="💸" title="Paid Drop" sub={<>Set a price. Share a link. <span style={{ color: LIME }}>Get paid.</span></>} accent />
      </div>
    </section>
  )
}

function StudioDemo() {
  const [dropped, setDropped] = useState(false)
  return (
    <section id="studio" style={{ maxWidth: 960, margin: '0 auto', padding: '0 24px 96px' }}>
      <div style={{ background: '#0f1a00', border: '1.5px solid #2a3a08', borderRadius: 28, padding: '56px 32px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.2rem', fontWeight: 900, marginBottom: 12, letterSpacing: '-0.02em' }}>One tap. It's live.</h2>
        <p style={{ color: '#8a8a94', marginBottom: 36, fontSize: '1.05rem' }}>Studio → Drop → Share link → Done.</p>
        <div style={{ background: '#141418', border: '1.5px solid #26262c', borderRadius: 18, padding: 28, textAlign: 'left', maxWidth: 440, margin: '0 auto 28px' }}>
          <div style={{ color: '#8a8a94', fontSize: '.78rem', fontFamily: 'JetBrains Mono, monospace', marginBottom: 12 }}>NEW DROP</div>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>pitch-deck.pdf</div>
          <div style={{ color: '#8a8a94', fontSize: '.85rem', marginBottom: 24 }}>4.2 MB · Free · Expires 7 days</div>
          <button
            onClick={() => setDropped(true)}
            style={dropped
              ? { ...btnPrimary({ width: '100%', padding: 14, textAlign: 'center' }), background: '#26340a', color: LIME, border: `1.5px solid ${LIME}` }
              : btnPrimary({ width: '100%', padding: 14, textAlign: 'center' })
            }
          >
            {dropped ? '✓ Live' : 'Drop it ↑'}
          </button>
        </div>
        {dropped && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <span style={{ background: BG, border: `1.5px solid ${LIME}`, borderRadius: 999, padding: '10px 20px', fontSize: '.85rem', fontFamily: 'JetBrains Mono, monospace' }}>
              tapdrop.io/d/x7Kq9
            </span>
            <span style={{ color: '#8a8a94', fontSize: '.9rem' }}>↑ Share anywhere.</span>
          </div>
        )}
      </div>
    </section>
  )
}

function Stats() {
  return (
    <section style={{ maxWidth: 960, margin: '0 auto', padding: '0 24px 96px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24, textAlign: 'center' }}>
        {[['128', 'Drops created'], ['12.4K', 'Views'], ['$1.9K', 'Earned']].map(([v, l]) => (
          <div key={l}>
            <div style={{ color: LIME, fontSize: '2.6rem', fontWeight: 900, letterSpacing: '-0.03em' }}>{v}</div>
            <div style={{ color: '#8a8a94', fontSize: '.9rem', marginTop: 4 }}>{l}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

function CTA() {
  return (
    <section style={{ maxWidth: 960, margin: '0 auto', padding: '0 24px 96px', textAlign: 'center' }}>
      <h2 style={{ fontSize: '2.4rem', fontWeight: 900, marginBottom: 16, letterSpacing: '-0.02em' }}>Ready to drop?</h2>
      <p style={{ color: '#8a8a94', marginBottom: 32, fontSize: '1.05rem' }}>Join thousands sharing smarter.</p>
      <a href="#" style={btnPrimary({ fontSize: '1.15rem', padding: '18px 56px' })}>Get started — free</a>
    </section>
  )
}

function Footer() {
  return (
    <footer style={{ padding: '32px 40px', borderTop: '1px solid #1a1a1f', textAlign: 'center', color: '#3a3a44', fontSize: '.82rem', fontFamily: 'JetBrains Mono, monospace' }}>
      tapdrop.io · instant file, code & paid drops
    </footer>
  )
}

export default function App() {
  return (
    <div style={{ background: BG, color: '#fff', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      <Nav />
      <Hero />
      <Features />
      <StudioDemo />
      <Stats />
      <CTA />
      <Footer />
    </div>
  )
}
