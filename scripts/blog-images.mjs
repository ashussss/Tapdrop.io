// Generates blog images with a headless browser:
//   - a 1200x630 cover for every post in content/blog that doesn't have one yet
//     (public/blog/<slug>/cover.webp), styled from the post's front matter:
//     coverStyle, coverBig, coverNote
//   - the shared illustrations in public/blog/img/ (diagrams and mock UI)
//   - both again for the posts in content/blog/<language>, with the words in TEXT below
//
// Usage:  node scripts/blog-images.mjs            (only missing images)
//         node scripts/blog-images.mjs --force    (redo everything)
//         node scripts/blog-images.mjs <slug>     (one post's cover; <language>/<slug> for a translation)
// Needs Playwright with Chromium available (dev machines only, not on Vercel).
import { createRequire } from 'module';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'fs';
import { resolve } from 'path';
import sharp from 'sharp';
import QRCode from 'qrcode';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node-tools/node_modules/playwright'); }

const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.find((a) => !a.startsWith('--'));
const DIR = resolve('content/blog');
const OUT = resolve('public/blog');

const FONTS = `<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">`;
const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#0A0A0C;color:#fff;font-family:Manrope,sans-serif;-webkit-font-smoothing:antialiased}
.d{font-family:'Bricolage Grotesque',Manrope,sans-serif}
.lime{color:#C6FF00}
.card{background:#131316;border:1px solid #26262c;border-radius:28px}
.chip{display:inline-flex;align-items:center;gap:8px;border:1px solid #2f2f36;border-radius:999px;padding:8px 16px;font-size:18px;color:#d4d4d8;font-weight:600}
.dot{width:9px;height:9px;border-radius:50%;background:#C6FF00}
.grid-dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.06) 1.4px,transparent 1.4px);background-size:26px 26px}
`;
const LOGO = `<svg width="38" height="38" viewBox="0 0 32 32"><path d="M16 1.5C16 1.5 5 13.2 5 20.2a11 11 0 0 0 22 0C27 13.2 16 1.5 16 1.5Z" fill="#C6FF00"/><path d="M9.6 20.6a6.4 6.4 0 0 0 12.8 0" fill="none" stroke="#0A0A0C" stroke-width="2.1" stroke-linecap="round"/><circle cx="16" cy="18.4" r="3.1" fill="#0A0A0C"/><circle cx="20.6" cy="11.2" r="1.25" fill="#0A0A0C" opacity=".85"/></svg>`;
const brand = `<div style="display:flex;align-items:center;gap:10px">${LOGO}<span class="d" style="font-weight:800;font-size:28px;letter-spacing:-1px">tap<span class="lime">drop</span></span></div>`;
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Words drawn inside the images, per language. `limits` and `versus` are the two illustrations the
// translated posts use; the others exist only in English.
const TEXT = {
  en: {
    stays: 'Send a link that stays up', max: 'max file size', mb: 'MB', gb: 'GB',
    limits: ['Max size per file, late 2026', 'How big a file each app lets you send', ['Discord (free)', 'Tapdrop (free, per file)', 'WhatsApp (document)', 'Telegram (free)'], 'Bars use a log scale. WhatsApp and Telegram compress photos and videos sent as media.'],
    versus: ['Attachment vs link', 'Why a link travels better than a file', 'Attachment', ['Bounces above 20–25 MB', 'Compressed in chat apps', 'Stuck forever in their inbox', 'No idea if it was opened'], 'Link', ['Any size your host allows', 'Original quality', 'Password, expiry, open limits', 'See when it was opened']]
  },
  hi: {
    stays: 'Aisa link bhejo jo bana rahe', max: 'file ki limit', mb: 'MB', gb: 'GB',
    limits: ['Ek file ki limit, 2026 ke ant mein', 'Kaunsa app kitni badi file bhejne deta hai', ['Discord (free)', 'Tapdrop (free, ek file)', 'WhatsApp (document)', 'Telegram (free)'], 'Bars log scale par hain. WhatsApp aur Telegram photo aur video ko compress karte hain.'],
    versus: ['Attachment ya link', 'File se behtar link kyun hai', 'Attachment', ['20–25 MB ke upar wapas aata hai', 'Chat apps quality gira dete hain', 'Unke inbox mein pada rehta hai', 'Khula ya nahi, pata nahi'], 'Link', ['Site jitna allow kare, utna bada', 'Original quality', 'Password, expiry, limit', 'Kab khula, dikhta hai']]
  },
  es: {
    stays: 'Envía un enlace que dura', max: 'tamaño máximo', mb: 'MB', gb: 'GB',
    limits: ['Máximo por archivo, finales de 2026', 'Qué tamaño de archivo permite cada aplicación', ['Discord (gratis)', 'Tapdrop (gratis, por archivo)', 'WhatsApp (documento)', 'Telegram (gratis)'], 'Barras en escala logarítmica. WhatsApp y Telegram comprimen fotos y videos.'],
    versus: ['Adjunto o enlace', 'Por qué un enlace viaja mejor que un archivo', 'Adjunto', ['Rebota a partir de 20–25 MB', 'Los chats lo comprimen', 'Se queda en su buzón para siempre', 'No sabes si lo abrieron'], 'Enlace', ['El tamaño que permita el servicio', 'Calidad original', 'Contraseña, caducidad y límites', 'Ves cuándo se abrió']]
  },
  pt: {
    stays: 'Envie um link que dura', max: 'tamanho máximo', mb: 'MB', gb: 'GB',
    limits: ['Máximo por arquivo, fim de 2026', 'Que tamanho de arquivo cada app aceita', ['Discord (grátis)', 'Tapdrop (grátis, por arquivo)', 'WhatsApp (documento)', 'Telegram (grátis)'], 'Barras em escala logarítmica. WhatsApp e Telegram comprimem fotos e vídeos.'],
    versus: ['Anexo ou link', 'Por que um link viaja melhor que um arquivo', 'Anexo', ['Volta acima de 20–25 MB', 'Os chats comprimem', 'Fica para sempre na caixa de entrada', 'Você não sabe se abriram'], 'Link', ['O tamanho que o serviço aceitar', 'Qualidade original', 'Senha, validade e limites', 'Você vê quando foi aberto']]
  },
  fr: {
    stays: 'Envoyez un lien qui dure', max: 'taille maximale', mb: 'Mo', gb: 'Go',
    limits: ['Maximum par fichier, fin 2026', 'La taille de fichier acceptée par chaque appli', ['Discord (gratuit)', 'Tapdrop (gratuit, par fichier)', 'WhatsApp (document)', 'Telegram (gratuit)'], 'Barres en échelle logarithmique. WhatsApp et Telegram compressent photos et vidéos.'],
    versus: ['Pièce jointe ou lien', 'Pourquoi un lien voyage mieux qu’un fichier', 'Pièce jointe', ['Refusée au-delà de 20–25 Mo', 'Compressée par les messageries', 'Coincée dans leur boîte', 'Ouverte ou non, mystère'], 'Lien', ['La taille acceptée par le service', 'Qualité d’origine', 'Mot de passe, expiration, limites', 'Vous voyez quand il est ouvert']]
  }
};

function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

// ---------- right-hand visuals per cover style ----------
const icon = {
  file: `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#0A0A0C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>`,
  link: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#C6FF00" stroke-width="2.4" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  lock: `<svg width="90" height="90" viewBox="0 0 24 24" fill="none" stroke="#0A0A0C" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  warn: `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#ff6b5b" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 17h.01"/></svg>`
};

function visual(p, qrSvg) {
  const words = TEXT[p.lang || 'en'];
  const big = esc(p.coverBig || '');
  switch (p.coverStyle) {
    case 'error':
      return `<div class="card" style="width:440px;padding:34px;box-shadow:0 40px 90px -30px #000">
        <div style="display:flex;gap:8px;margin-bottom:26px"><i style="width:12px;height:12px;border-radius:50%;background:#3a3a42"></i><i style="width:12px;height:12px;border-radius:50%;background:#3a3a42"></i><i style="width:12px;height:12px;border-radius:50%;background:#3a3a42"></i></div>
        ${icon.warn}
        <p class="d" style="margin-top:18px;font-size:34px;font-weight:800;line-height:1.1">${big}</p>
        <div style="margin-top:18px;height:12px;width:85%;border-radius:6px;background:#26262c"></div>
        <div style="margin-top:10px;height:12px;width:60%;border-radius:6px;background:#26262c"></div>
        <div style="margin-top:26px;display:inline-block;border-radius:999px;background:#C6FF00;color:#0A0A0C;font-weight:800;padding:12px 22px;font-size:18px">${words.stays}</div>
      </div>`;
    case 'money':
      return `<div style="position:relative;width:460px;height:400px">
        <div class="card" style="position:absolute;right:0;top:20px;width:400px;padding:26px 28px">
          <p style="font-size:16px;color:#a1a1aa;font-weight:600">Payment received</p>
          <p class="d" style="font-size:${big.length > 16 ? 38 : 50}px;line-height:1.05;font-weight:800;margin-top:6px">${big}</p>
          <div style="display:flex;gap:6px;align-items:flex-end;height:90px;margin-top:18px">${[30, 45, 38, 60, 52, 75, 68, 90].map((h) => `<i style="flex:1;height:${h}%;border-radius:6px;background:${h > 70 ? '#C6FF00' : '#2c2c33'}"></i>`).join('')}</div>
        </div>
        <div style="position:absolute;left:0;bottom:10px;width:280px;border-radius:22px;background:#C6FF00;color:#0A0A0C;padding:20px 22px;box-shadow:0 30px 70px -20px #000">
          <p style="font-weight:800;font-size:19px">Link sent to buyer</p><p style="font-size:15px;margin-top:4px;font-weight:600;opacity:.75">Password · 5 opens max</p>
        </div></div>`;
    case 'stat':
      return `<div style="width:420px;height:420px;border-radius:50%;border:2px dashed #2f2f36;display:grid;place-items:center;position:relative">
        <div style="width:330px;height:330px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#1d1d22,#121215);border:1px solid #26262c;display:grid;place-items:center;text-align:center">
          <div><p class="d lime" style="font-size:${big.length > 6 ? 70 : 104}px;font-weight:800;line-height:1">${big}</p><p style="color:#a1a1aa;font-size:19px;margin-top:10px;font-weight:600">${words.max}</p></div>
        </div></div>`;
    case 'steps':
      return `<div style="display:flex;align-items:center;gap:22px">
        <div style="width:170px;height:210px;border-radius:24px;background:#C6FF00;display:grid;place-items:center;transform:rotate(-6deg);box-shadow:0 30px 70px -20px #000">${icon.file}<p style="position:absolute;bottom:20px;font-weight:800;color:#0A0A0C;font-size:22px">.PDF</p></div>
        <svg width="70" height="30" viewBox="0 0 70 30"><path d="M2 15h60M50 4l12 11-12 11" fill="none" stroke="#C6FF00" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <div class="card" style="padding:22px 24px;display:flex;gap:12px;align-items:center">${icon.link}<span style="font-size:22px;font-weight:700">tapdrop.me/d/<span class="lime">menu</span></span></div>
      </div>`;
    case 'audio':
      return `<div class="card" style="width:470px;padding:32px">
        <div style="display:flex;align-items:center;gap:18px"><div style="width:74px;height:74px;border-radius:50%;background:#C6FF00;display:grid;place-items:center"><svg width="30" height="30" viewBox="0 0 24 24" fill="#0A0A0C"><path d="M7 4v16l13-8z"/></svg></div>
        <div style="display:flex;align-items:center;gap:4px;height:80px;flex:1">${Array.from({ length: 34 }, (_, i) => `<i style="flex:1;border-radius:3px;height:${20 + Math.round(Math.abs(Math.sin(i * 1.7)) * 70)}%;background:${i < 13 ? '#C6FF00' : '#33333b'}"></i>`).join('')}</div></div>
        <div style="display:flex;justify-content:space-between;margin-top:20px;color:#a1a1aa;font-size:18px;font-weight:600"><span>Voice note</span><span class="d" style="color:#fff;font-size:26px;font-weight:800">${big}</span></div>
      </div>`;
    case 'video':
      return `<div style="width:480px;height:300px;border-radius:28px;background:linear-gradient(135deg,#1f2a12,#0f0f12 60%);border:1px solid #2f3a1c;position:relative;display:grid;place-items:center;box-shadow:0 40px 90px -30px #000">
        <div style="width:104px;height:104px;border-radius:50%;background:#C6FF00;display:grid;place-items:center"><svg width="44" height="44" viewBox="0 0 24 24" fill="#0A0A0C"><path d="M7 4v16l13-8z"/></svg></div>
        <div style="position:absolute;left:24px;right:24px;bottom:22px;height:8px;border-radius:4px;background:#2c2c33"><i style="display:block;height:100%;width:38%;border-radius:4px;background:#C6FF00"></i></div>
        <span style="position:absolute;top:20px;right:22px;font-weight:800;font-size:17px;background:#0A0A0Ccc;padding:6px 12px;border-radius:999px">${big}</span>
      </div>`;
    case 'photo': {
      const tones = ['#3b4d1d', '#5a3d2b', '#24384d', '#4a2d4a', '#2d4a3f', '#4d4224'];
      return `<div style="display:grid;grid-template-columns:repeat(3,140px);gap:12px;transform:rotate(3deg)">${tones.map((t, i) => `<div style="height:${i % 2 ? 150 : 120}px;border-radius:18px;background:linear-gradient(160deg,${t},#121214);border:1px solid #2a2a30;position:relative"><i style="position:absolute;left:14px;bottom:14px;width:34px;height:34px;border-radius:50%;background:#ffffff22"></i></div>`).join('')}
        <div style="grid-column:span 3;margin-top:4px;display:flex;justify-content:center"><span style="background:#C6FF00;color:#0A0A0C;font-weight:800;border-radius:999px;padding:10px 20px;font-size:19px">${big}</span></div></div>`;
    }
    case 'qr':
      return `<div style="background:#fff;border-radius:30px;padding:30px;width:340px;text-align:center;transform:rotate(-3deg);box-shadow:0 40px 90px -30px #000">
        <div style="width:280px;height:280px">${qrSvg}</div>
        <p class="d" style="color:#0A0A0C;font-weight:800;font-size:24px;margin-top:10px">${big}</p></div>`;
    case 'clock':
      return `<div class="card" style="width:440px;padding:32px">
        <div style="display:flex;align-items:center;gap:16px"><svg width="58" height="58" viewBox="0 0 24 24" fill="none" stroke="#C6FF00" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg><p class="d" style="font-size:34px;font-weight:800">${big}</p></div>
        ${['Never', '1 day', '7 days', '30 days'].map((t) => `<div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;border:1px solid ${t === '7 days' ? '#C6FF00' : '#26262c'};border-radius:16px;padding:14px 18px;font-size:19px;font-weight:600;color:${t === '7 days' ? '#fff' : '#a1a1aa'}">${t}<i style="width:20px;height:20px;border-radius:50%;border:2px solid ${t === '7 days' ? '#C6FF00' : '#3a3a42'};background:${t === '7 days' ? '#C6FF00' : 'transparent'}"></i></div>`).join('')}
      </div>`;
    case 'lock':
      return `<div style="display:flex;flex-direction:column;align-items:center;gap:22px">
        <div style="width:170px;height:170px;border-radius:40px;background:#C6FF00;display:grid;place-items:center;box-shadow:0 40px 90px -30px #000">${icon.lock}</div>
        <div class="card" style="padding:18px 26px;font-size:34px;letter-spacing:8px;font-weight:800">${big}</div></div>`;
    case 'tracking':
      return `<div class="card" style="width:460px;padding:30px">
        <p style="color:#a1a1aa;font-size:17px;font-weight:600">/d/acme-proposal</p>
        <div style="display:flex;align-items:baseline;gap:12px;margin-top:8px"><p class="d" style="font-size:64px;font-weight:800">14</p><p style="color:#a1a1aa;font-size:20px;font-weight:600">opens</p></div>
        <div style="display:flex;gap:6px;align-items:flex-end;height:90px;margin-top:10px">${[10, 0, 25, 40, 15, 55, 80].map((h) => `<i style="flex:1;height:${Math.max(h, 5)}%;border-radius:6px;background:${h > 50 ? '#C6FF00' : '#2c2c33'}"></i>`).join('')}</div>
        <div style="margin-top:20px;display:flex;align-items:center;gap:10px;border-radius:14px;background:#C6FF0014;border:1px solid #C6FF0055;padding:12px 16px;font-weight:700;font-size:19px"><span class="dot"></span>${big}</div>
      </div>`;
    case 'deck':
      return `<div style="position:relative;width:480px;height:340px">
        <div class="card" style="position:absolute;inset:30px 0 0 40px;background:#1a1a1f"></div>
        <div style="position:absolute;inset:0 40px 30px 0;border-radius:28px;background:linear-gradient(135deg,#C6FF00,#9fd400);padding:34px;color:#0A0A0C">
          <p style="font-weight:800;font-size:18px;opacity:.7">SEED ROUND · 2027</p><p class="d" style="font-weight:800;font-size:44px;line-height:1.05;margin-top:14px">Your startup<br/>in 12 slides</p>
          <p style="position:absolute;bottom:28px;font-weight:800;font-size:19px">● ${big}</p></div></div>`;
    case 'code':
      return `<div class="card" style="width:480px;padding:26px 28px;font-family:ui-monospace,Menlo,monospace;font-size:20px;line-height:1.7">
        <div style="display:flex;gap:8px;margin-bottom:16px"><i style="width:12px;height:12px;border-radius:50%;background:#ff5f57"></i><i style="width:12px;height:12px;border-radius:50%;background:#febc2e"></i><i style="width:12px;height:12px;border-radius:50%;background:#28c840"></i></div>
        <p><span style="color:#a1a1aa">&lt;!doctype</span> html&gt;</p><p><span style="color:#C6FF00">&lt;h1&gt;</span>Hello, world<span style="color:#C6FF00">&lt;/h1&gt;</span></p><p style="color:#71717a">&lt;!-- made with AI --&gt;</p>
        <div style="margin-top:18px;display:flex;align-items:center;gap:10px;font-family:Manrope;font-weight:700;font-size:19px">${icon.link}<span>${big}</span></div></div>`;
    case 'compare':
      return `<div class="card" style="width:470px;padding:28px">${[['Tapdrop', 92, true], ['WeTransfer', 58], ['Google Drive', 70], ['Dropbox', 52], ['Telegram', 64]].map(([n, w, hi]) => `<div style="margin-top:14px"><div style="display:flex;justify-content:space-between;font-weight:700;font-size:18px;color:${hi ? '#fff' : '#a1a1aa'}"><span>${n}</span></div><div style="margin-top:8px;height:14px;border-radius:7px;background:#222228"><i style="display:block;height:100%;width:${w}%;border-radius:7px;background:${hi ? '#C6FF00' : '#3a3a42'}"></i></div></div>`).join('')}
        <p class="d" style="margin-top:20px;font-size:24px;font-weight:800">${big}</p></div>`;
    default:
      return `<div style="width:300px;height:300px;border-radius:50%;background:#C6FF00"></div>`;
  }
}

function coverHtml(p, qrSvg) {
  const h = hash(p.slug);
  const gx = 55 + (h % 40), gy = (h >> 3) % 80;
  return `<!doctype html><html><head>${FONTS}<style>${BASE_CSS}
  .wrap{position:relative;width:1200px;height:630px;overflow:hidden;background:radial-gradient(60% 70% at ${gx}% ${gy}%,rgba(198,255,0,.16),transparent 60%),#0A0A0C}
  </style></head><body><div class="wrap"><div class="grid-dots" style="mask-image:linear-gradient(90deg,#000,transparent 70%)"></div>
  <div style="position:absolute;left:70px;top:64px;bottom:60px;width:560px;display:flex;flex-direction:column">
    <span class="chip" style="align-self:flex-start"><span class="dot"></span>${esc(p.category)}</span>
    <h1 class="d" style="margin-top:28px;font-size:${p.h1.length > 60 ? 46 : 54}px;line-height:1.04;font-weight:800;letter-spacing:-1.2px">${esc(p.h1)}</h1>
    <p style="margin-top:18px;font-size:22px;color:#a1a1aa;font-weight:500;line-height:1.4">${esc(p.coverNote || '')}</p>
    <div style="margin-top:auto">${brand}</div>
  </div>
  <div style="position:absolute;right:60px;top:0;bottom:0;width:500px;display:flex;align-items:center;justify-content:center">${visual(p, qrSvg)}</div>
  </div></body></html>`;
}

// ---------- shared illustrations ----------
const panel = (inner, w = 1200, h = 750) => `<!doctype html><html><head>${FONTS}<style>${BASE_CSS}.wrap{position:relative;width:${w}px;height:${h}px;overflow:hidden;background:radial-gradient(60% 60% at 85% 0%,rgba(198,255,0,.10),transparent 60%),#0A0A0C;padding:60px}</style></head><body><div class="wrap"><div class="grid-dots" style="mask-image:linear-gradient(180deg,#000,transparent 80%)"></div><div style="position:relative;height:100%">${inner}</div></div></body></html>`;

const ILLUSTRATIONS = {
  'app-size-limits': (_, { limits: [chip, title, [discord, tapdrop, whatsapp, telegram], note], mb, gb }) => {
    const rows = [['Outlook.com', `20 ${mb}`, 20], [discord, `20 ${mb}`, 20], ['Gmail', `25 ${mb}`, 25], [tapdrop, `100 ${mb}`, 100], [whatsapp, `2 ${gb}`, 2048], [telegram, `2 ${gb}`, 2048]];
    const scale = (v) => Math.max(2.5, (Math.log10(v) / Math.log10(2048)) * 100);
    return panel(`<p class="chip"><span class="dot"></span>${chip}</p>
      <h2 class="d" style="font-size:46px;font-weight:800;margin-top:20px">${title}</h2>
      <div style="margin-top:34px">${rows.map(([n, l, v]) => `<div style="display:grid;grid-template-columns:330px 1fr 110px;align-items:center;gap:20px;margin-top:20px"><span style="font-size:22px;font-weight:700;color:${n.startsWith('Tapdrop') ? '#C6FF00' : '#e4e4e7'}">${n}</span><div style="height:30px;border-radius:15px;background:#18181c"><i style="display:block;height:100%;width:${scale(v)}%;border-radius:15px;background:${n.startsWith('Tapdrop') ? '#C6FF00' : '#3f3f48'}"></i></div><span class="d" style="font-size:26px;font-weight:800;text-align:right">${l}</span></div>`).join('')}</div>
      <p style="position:absolute;bottom:0;color:#71717a;font-size:17px">${note}</p>`);
  },
  'sell-file-flow': () => {
    const steps = [['1', 'Buyer pays', 'UPI, PayPal, Stripe or a payment link'], ['2', 'You get notified', 'Check the payment came through'], ['3', 'Send a locked link', 'Password + 5 opens max'], ['4', 'Link retires itself', 'Expires after the opens or date you set']];
    return panel(`<p class="chip"><span class="dot"></span>Selling a file, the simple way</p>
      <h2 class="d" style="font-size:46px;font-weight:800;margin-top:20px">From payment to delivered file</h2>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:22px;margin-top:50px">${steps.map(([n, t, d], i) => `<div class="card" style="padding:28px;position:relative;${i === 2 ? 'border-color:#C6FF00' : ''}"><div class="d" style="width:56px;height:56px;border-radius:16px;background:${i === 2 ? '#C6FF00' : '#232329'};color:${i === 2 ? '#0A0A0C' : '#fff'};display:grid;place-items:center;font-size:28px;font-weight:800">${n}</div><p style="font-size:25px;font-weight:800;margin-top:24px">${t}</p><p style="font-size:18px;color:#a1a1aa;margin-top:10px;line-height:1.45">${d}</p></div>`).join('')}</div>
      <p style="position:absolute;bottom:0;color:#a1a1aa;font-size:19px">No store needed for your first sales. Move to a platform when orders pile up.</p>`);
  },
  'pricing-math': () => {
    const rows = [['Chapter summary', '$3', 120, '$360'], ['Template pack', '$9', 80, '$720'], ['Short ebook', '$15', 60, '$900'], ['Bundle', '$25', 40, '$1,000']];
    return panel(`<p class="chip"><span class="dot"></span>Back-of-the-envelope</p>
      <h2 class="d" style="font-size:46px;font-weight:800;margin-top:20px">Small prices add up</h2>
      <div class="card" style="margin-top:36px;overflow:hidden"><div style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr;padding:20px 30px;background:#18181c;color:#a1a1aa;font-weight:700;font-size:19px"><span>Product</span><span>Price</span><span>Sales</span><span>Revenue</span></div>
      ${rows.map(([a, b, c, d], i) => `<div style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr;padding:22px 30px;border-top:1px solid #26262c;font-size:24px;font-weight:700"><span>${a}</span><span style="color:#a1a1aa">${b}</span><span style="color:#a1a1aa">× ${c}</span><span class="d" style="color:${i === 3 ? '#C6FF00' : '#fff'};font-weight:800">${d}</span></div>`).join('')}</div>
      <p style="position:absolute;bottom:0;color:#71717a;font-size:17px">Illustrative numbers, before payment fees. Your audience decides the sales column.</p>`);
  },
  'link-vs-attachment': (_, { versus: [chip, title, file, bad, link, good] }) => panel(`<p class="chip"><span class="dot"></span>${chip}</p>
      <h2 class="d" style="font-size:46px;font-weight:800;margin-top:20px">${title}</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:40px">
        <div class="card" style="padding:32px"><p style="font-size:26px;font-weight:800;color:#a1a1aa">📎 ${file}</p>${bad.map((t) => `<p style="margin-top:20px;font-size:22px;color:#a1a1aa;display:flex;gap:12px"><span style="color:#ff6b5b;font-weight:800">✕</span>${t}</p>`).join('')}</div>
        <div class="card" style="padding:32px;border-color:#C6FF00"><p style="font-size:26px;font-weight:800">🔗 ${link}</p>${good.map((t) => `<p style="margin-top:20px;font-size:22px;display:flex;gap:12px"><span class="lime" style="font-weight:800">✓</span>${t}</p>`).join('')}</div>
      </div>`),
  'open-tracking': () => panel(`<p class="chip"><span class="dot"></span>Your dashboard</p>
      <h2 class="d" style="font-size:46px;font-weight:800;margin-top:20px">Know when it's opened</h2>
      <div class="card" style="margin-top:34px;overflow:hidden">${[['acme-proposal', 'PDF · 2.1 MB', 14, '2 min ago', true], ['invoice-1042-acme', 'PDF · 180 KB', 3, 'yesterday'], ['riya-arjun-album', '146 photos', 212, '1 hour ago'], ['seed-deck-v4', 'PDF · 6.4 MB', 0, 'not opened yet']].map(([n, m, o, l, hi]) => `<div style="display:grid;grid-template-columns:2fr 1fr 1.2fr;align-items:center;padding:24px 30px;border-top:1px solid #26262c;${hi ? 'background:#C6FF000d' : ''}"><div><p style="font-size:23px;font-weight:800">/d/${n}</p><p style="font-size:17px;color:#71717a;margin-top:4px">${m}</p></div><p class="d" style="font-size:30px;font-weight:800">${o} <span style="font-size:17px;color:#a1a1aa;font-family:Manrope">opens</span></p><p style="font-size:19px;color:${o ? '#d4d4d8' : '#ff8f80'};display:flex;align-items:center;gap:10px">${o ? '<span class="dot"></span>' : ''}${l}</p></div>`).join('')}</div>`),
  'voice-note-link': () => panel(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center;height:100%">
      <div><p class="chip"><span class="dot"></span>Voice note as a link</p><h2 class="d" style="font-size:50px;font-weight:800;margin-top:22px;line-height:1.05">Record once. Anyone can listen.</h2><p style="font-size:22px;color:#a1a1aa;margin-top:18px;line-height:1.5">The listener taps the link and it plays in the browser. WhatsApp, email, iMessage, Slack: it doesn't matter.</p></div>
      <div style="display:flex;justify-content:center"><div style="width:340px;border-radius:44px;border:10px solid #1e1e24;background:#0f0f12;padding:30px 24px;box-shadow:0 40px 90px -30px #000">
        <p style="font-size:16px;color:#71717a;font-weight:600">tapdrop.me/d/</p><p style="font-size:22px;font-weight:800">directions-to-shop</p>
        <div style="margin-top:26px;border-radius:24px;background:#18181c;padding:22px"><div style="display:flex;align-items:center;gap:4px;height:70px">${Array.from({ length: 26 }, (_, i) => `<i style="flex:1;border-radius:3px;height:${20 + Math.round(Math.abs(Math.sin(i * 1.3)) * 75)}%;background:${i < 9 ? '#C6FF00' : '#33333b'}"></i>`).join('')}</div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:20px"><div style="width:60px;height:60px;border-radius:50%;background:#C6FF00;display:grid;place-items:center"><svg width="26" height="26" viewBox="0 0 24 24" fill="#0A0A0C"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg></div><span style="font-weight:700;color:#a1a1aa;font-size:18px">3:12 / 12:48</span></div></div>
        <p style="margin-top:20px;font-size:15px;color:#71717a;text-align:center">No app · no account</p></div></div></div>`),
  'qr-print': (qrSvg) => panel(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center;height:100%">
      <div><p class="chip"><span class="dot"></span>Print it anywhere</p><h2 class="d" style="font-size:50px;font-weight:800;margin-top:22px;line-height:1.05">One QR. Swap the file any time.</h2><p style="font-size:22px;color:#a1a1aa;margin-top:18px;line-height:1.5">Menus, thank-you cards, flyers and notice boards. Replace the file behind the link and every printed code shows the new version.</p></div>
      <div style="display:flex;justify-content:center"><div style="width:360px;border-radius:12px;background:#f5f2ea;padding:34px;color:#1a1a1a;text-align:center;transform:rotate(-4deg);box-shadow:0 40px 90px -30px #000">
        <p style="font-family:Georgia,serif;font-size:30px;font-style:italic">Thank you for coming</p><p style="font-size:15px;letter-spacing:3px;margin-top:8px;color:#666">SCAN FOR ALL THE PHOTOS</p>
        <div style="width:230px;height:230px;margin:24px auto 0">${qrSvg}</div></div></div></div>`)
};

async function shot(page, html, file, w, h) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: w, height: h } });
  await sharp(png).webp({ quality: 82 }).toFile(file);
  console.log('wrote', file.replace(resolve('.') + '/', ''));
}

function readPosts(lang) {
  const dir = lang === 'en' ? DIR : resolve(DIR, lang);
  return readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
    const raw = readFileSync(resolve(dir, f), 'utf8');
    const fm = raw.match(/^---\n([\s\S]*?)\n---/)[1];
    const d = {};
    for (const line of fm.split('\n')) { const i = line.indexOf(':'); if (i > 0) { let v = line.slice(i + 1).trim(); if (/^".*"$/.test(v)) v = v.slice(1, -1).replace(/\\"/g, '"'); d[line.slice(0, i).trim()] = v; } }
    d.slug = d.slug || f.replace(/\.md$/, '');
    d.h1 = d.h1 || d.title;
    d.lang = lang;
    d.id = lang === 'en' ? d.slug : `${lang}/${d.slug}`;
    return d;
  });
}

const qrSvg = await QRCode.toString('https://tapdrop.me/d/riya-and-arjun', { type: 'svg', margin: 0, color: { dark: '#0A0A0C', light: '#ffffff00' } });
const browser = await playwright.chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

mkdirSync(resolve(OUT, 'img'), { recursive: true });
if (!only) {
  for (const [name, fn] of Object.entries(ILLUSTRATIONS)) {
    const file = resolve(OUT, 'img', `${name}.webp`);
    if (!force && existsSync(file)) continue;
    await shot(page, fn(qrSvg, TEXT.en), file, 1200, 750);
  }
  for (const lang of Object.keys(TEXT).filter((l) => l !== 'en')) for (const name of ['app-size-limits', 'link-vs-attachment']) {
    const file = resolve(OUT, 'img', lang, `${name}.webp`);
    if (!force && existsSync(file)) continue;
    mkdirSync(resolve(OUT, 'img', lang), { recursive: true });
    await shot(page, ILLUSTRATIONS[name](qrSvg, TEXT[lang]), file, 1200, 750);
  }
}
for (const p of Object.keys(TEXT).flatMap(readPosts)) {
  if (only && p.id !== only) continue;
  const dir = resolve(OUT, p.id);
  const file = resolve(dir, 'cover.webp');
  if (!force && !only && existsSync(file)) continue;
  mkdirSync(dir, { recursive: true });
  await shot(page, coverHtml(p, qrSvg), file, 1200, 630);
}
await browser.close();
