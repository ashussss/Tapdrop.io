import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Zap,
  Upload,
  Download,
  FolderOpen,
  Crown,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Lock,
  Unlock,
  Clock,
  FileText,
  Link2,
  Trash2,
  X,
  QrCode,
  Sparkles,
  IndianRupee,
  Globe,
  UserCheck,
  LogOut,
  ExternalLink,
  Search,
  ShieldCheck
} from 'lucide-react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut
} from 'firebase/auth';

// ============================================================================
// 1. CONSTANTS, CURRENCIES & STORAGE CONFIGURATION
// ============================================================================
const STORAGE_KEY = 'tapdrop_io_state_v1';
const FILE_MEMORY_STORE = new Map(); // Stores live File/Blob objects during session for real downloads
const MAX_FILE_BYTES = 25 * 1024 * 1024 * 1024; // 25 GB max transfer size

// Connected Firebase Auth configuration for TapDropIO
const EXTERNAL_AUTH_CONFIG = {
  provider: 'firebase',
  config: {
    apiKey: 'AIzaSyDLtQ20hgAySBY1V6n-kIuGpj_PBipxkTw',
    authDomain: 'tapdropio.firebaseapp.com',
    projectId: 'tapdropio',
    storageBucket: 'tapdropio.firebasestorage.app',
    messagingSenderId: '135498718581',
    appId: '1:135498718581:web:08e87bbdf54e479d2e873c',
    measurementId: 'G-V6S19GDQH8'
  }
};

let firebaseAuthInstance = null;
try {
  const fbApp = getApps().length ? getApp() : initializeApp(EXTERNAL_AUTH_CONFIG.config);
  firebaseAuthInstance = getAuth(fbApp);
} catch (fbErr) {
  console.warn('Firebase Auth initialization fallback:', fbErr);
}

const DEFAULT_PAYMENT_CONFIG = {
  upiId: 'creator@upi',
  upiName: 'TapDrop Creator',
  paypalHandle: 'https://paypal.me/tapdrop',
  paypalEmail: 'payments@tapdrop.io'
};

const CURRENCIES = {
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'USD ($)',
    proMonthly: '7',
    defaultPaidPrice: '9',
    presets: ['2', '9', '29']
  },
  INR: {
    code: 'INR',
    symbol: '₹',
    label: 'INR (₹)',
    proMonthly: '499',
    defaultPaidPrice: '299',
    presets: ['99', '299', '999']
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: 'EUR (€)',
    proMonthly: '7',
    defaultPaidPrice: '9',
    presets: ['2', '9', '29']
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: 'GBP (£)',
    proMonthly: '6',
    defaultPaidPrice: '8',
    presets: ['2', '8', '25']
  }
};

const EXPIRY_OPTIONS = [
  { id: '10m', label: '10 Mins', ms: 10 * 60 * 1000, proOnly: false },
  { id: '1h', label: '1 Hour', ms: 60 * 60 * 1000, proOnly: false },
  { id: '24h', label: '24 Hours', ms: 24 * 60 * 60 * 1000, proOnly: false },
  { id: '7d', label: '7 Days', ms: 7 * 24 * 60 * 60 * 1000, proOnly: true }
];

function formatBytes(bytes = 0) {
  if (!bytes || bytes <= 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function generateDropCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `DROP-${num}`;
}

function generateQuickPin() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function formatCountdown(expiresAt, now) {
  if (!expiresAt) return 'Never';
  const diff = expiresAt - now;
  if (diff <= 0) return 'Expired';
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${mins}m left`;
  if (mins > 0) return `${mins}m ${secs}s left`;
  return `${secs}s left`;
}

function createSampleBlobUrl(content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  return URL.createObjectURL(blob);
}

const MARQUEE_ITEMS = [
  'UP TO 25 GB FILES • ZIP / MP4 / PDF / FIG / PSD / DOCX',
  '1-CLICK SHORT LINK + 6-DIGIT PIN + QR',
  'PASSWORD LOCKED DROPS',
  'PAID FILE DROPS IN USD ($) & INR (₹)',
  'INSTANT TEXT, CODE SNIPPETS & LINKS',
  'AUTO-EXPIRING TEMPORARY LINKS'
];

// Seed realistic initial drops so the dashboard & receiver flow work immediately on first load
function buildInitialDrops() {
  const now = Date.now();
  const sampleKitId = 'drop-sample-kit';
  const sampleKitUrl = createSampleBlobUrl(
    'Welcome to TapDrop (tapdrop.io)!\n\nThis sample file demonstrates instant file delivery & paid drops.\nCreator tip: Combine instant drops with password protection and paid unlocks to monetize client handoffs, presets, and code bundles.'
  );
  FILE_MEMORY_STORE.set(sampleKitId, {
    url: sampleKitUrl,
    name: 'Creator-Growth-Vault-v2.txt',
    type: 'text/plain'
  });

  return [
    {
      id: sampleKitId,
      code: 'DROP-8492',
      pin: '492810',
      type: 'file',
      title: 'Creator Growth & Launch Vault v2',
      fileName: 'Creator-Growth-Vault-v2.txt',
      fileSize: 48200,
      previewText: 'Launch checklist, creator pricing matrix, and client handoff templates.',
      textContent: '',
      linkUrl: '',
      createdAt: now - 1000 * 60 * 25,
      expiresAt: now + 1000 * 60 * 60 * 23,
      expiryLabel: '24 Hours',
      password: '',
      isPaid: true,
      price: 9,
      currency: 'USD',
      downloads: 4,
      revenueEarned: 36,
      revoked: false
    },
    {
      id: 'drop-sample-snippet',
      code: 'DROP-3107',
      pin: '883120',
      type: 'snippet',
      title: 'Webhook Signature Verifier (Node.js)',
      fileName: '',
      fileSize: 0,
      previewText: '',
      textContent: `import crypto from 'crypto';\n\nexport function verifyWebhookSignature(rawBody, signature, secret) {\n  const digest = crypto\n    .createHmac('sha256', secret)\n    .update(rawBody, 'utf8')\n    .digest('hex');\n  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature || ''));\n}`,
      linkUrl: 'https://github.com',
      createdAt: now - 1000 * 60 * 12,
      expiresAt: now + 1000 * 60 * 48,
      expiryLabel: '1 Hour',
      password: '',
      isPaid: false,
      price: 0,
      currency: 'USD',
      downloads: 11,
      revenueEarned: 0,
      revoked: false
    }
  ];
}

// ============================================================================
// 2. BRAND LOGO & QR CODE VISUAL COMPONENT
// ============================================================================
function TapDropLogo({ onClick, size = 'md' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 text-left group select-none"
    >
      <div
        className={`${
          size === 'sm' ? 'w-8 h-8 rounded-xl' : 'w-9 h-9 rounded-xl'
        } bg-[#C6FF00] text-zinc-950 flex items-center justify-center shadow-[0_0_24px_rgba(198,255,0,0.35)] group-hover:scale-105 transition-transform`}
      >
        <Zap className={`${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} fill-zinc-950`} />
      </div>
      <div className="leading-none">
        <span className="font-black tracking-tight text-lg text-white">
          Tap<span className="text-[#C6FF00]">Drop</span>
        </span>
        <span className="block text-[10px] font-bold text-zinc-500 tracking-wider uppercase">
          tapdrop.io
        </span>
      </div>
    </button>
  );
}

// Deterministic visual QR matrix for shareable drop links & UPI payment URIs
function DropQrMatrix({ value }) {
  const cells = useMemo(() => {
    const size = 15;
    let hash = 2166136261;
    const str = String(value || 'DROP-0000');
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const matrix = [];
    for (let r = 0; r < size; r++) {
      const row = [];
      for (let c = 0; c < size; c++) {
        const inTopLeft = r < 4 && c < 4;
        const inTopRight = r < 4 && c >= size - 4;
        const inBottomLeft = r >= size - 4 && c < 4;

        if (inTopLeft || inTopRight || inBottomLeft) {
          const isBorder =
            r === 0 ||
            c === 0 ||
            (inTopLeft && (r === 3 || c === 3)) ||
            (inTopRight && (r === 3 || c === size - 4)) ||
            (inBottomLeft && (r === size - 4 || c === 3));
          const isCenter =
            (inTopLeft && r >= 1 && r <= 2 && c >= 1 && c <= 2) ||
            (inTopRight && r >= 1 && r <= 2 && c >= size - 3 && c <= size - 2) ||
            (inBottomLeft && r >= size - 3 && r <= size - 2 && c >= 1 && c <= 2);
          row.push(isBorder || isCenter);
        } else {
          const bit = ((hash >>> ((r * size + c) % 28)) ^ (r * 7 + c * 13)) & 1;
          row.push(bit === 1);
        }
      }
      matrix.push(row);
    }
    return matrix;
  }, [value]);

  return (
    <div className="bg-white p-3 rounded-2xl inline-block shadow-inner border border-zinc-200">
      <div className="grid gap-[2px]" style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))' }}>
        {cells.map((row, rIdx) =>
          row.map((filled, cIdx) => (
            <div
              key={`${rIdx}-${cIdx}`}
              className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-[2px] ${
                filled ? 'bg-zinc-950' : 'bg-transparent'
              }`}
            />
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 3. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Persistent App State
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          isPro: Boolean(parsed.isPro),
          currency: CURRENCIES[parsed.currency] ? parsed.currency : 'USD',
          user: parsed.user || null,
          paymentConfig: {
            ...DEFAULT_PAYMENT_CONFIG,
            ...(parsed.paymentConfig || {})
          },
          drops: Array.isArray(parsed.drops) && parsed.drops.length > 0 ? parsed.drops : buildInitialDrops()
        };
      }
    } catch (err) {
      console.error('Error loading TapDrop state:', err);
    }
    return {
      isPro: false,
      currency: 'USD',
      user: null,
      paymentConfig: { ...DEFAULT_PAYMENT_CONFIG },
      drops: buildInitialDrops()
    };
  });

  // Live clock for countdown badges & expiry checks
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      const serializable = {
        isPro: state.isPro,
        currency: state.currency,
        user: state.user,
        paymentConfig: state.paymentConfig,
        drops: state.drops
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch (err) {
      console.error('Error saving TapDrop state:', err);
    }
  }, [state]);

  // Active Screen: 'studio' | 'receiver' | 'dashboard'
  const [activeView, setActiveView] = useState('studio');
  const [selectedDropId, setSelectedDropId] = useState(null);

  // Handle initial ?drop=CODE query parameter if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qDrop = params.get('drop');
    if (qDrop) {
      const matched = state.drops.find(
        (d) => d.code.toLowerCase() === qDrop.toLowerCase() || d.pin === qDrop
      );
      if (matched) {
        setSelectedDropId(matched.id);
        setActiveView('receiver');
      }
    }
  }, []);

  // --------------------------------------------------------------------------
  // SENDER STUDIO FORM STATE
  // --------------------------------------------------------------------------
  const [dropMode, setDropMode] = useState('file'); // 'file' | 'snippet'
  const [dropTitle, setDropTitle] = useState('');
  const [selectedFileMeta, setSelectedFileMeta] = useState(null);
  const [textContent, setTextContent] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [expiryId, setExpiryId] = useState('24h');
  const [passwordEnabled, setPasswordEnabled] = useState(false);
  const [dropPassword, setDropPassword] = useState('');
  const [paidDropEnabled, setPaidDropEnabled] = useState(false);
  const [paidPrice, setPaidPrice] = useState(CURRENCIES[state.currency].defaultPaidPrice);

  // Latest created drop result card
  const [latestDropId, setLatestDropId] = useState(() => state.drops[0]?.id || null);

  // --------------------------------------------------------------------------
  // RECEIVER FLOW STATE
  // --------------------------------------------------------------------------
  const [lookupCodeInput, setLookupCodeInput] = useState('');
  const [unlockedDropIds, setUnlockedDropIds] = useState(() => new Set());
  const [paidDropIds, setPaidDropIds] = useState(() => new Set());
  const [passwordAttempt, setPasswordAttempt] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'paypal'
  const [buyerEmail, setBuyerEmail] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);
  const [proPaymentMethod, setProPaymentMethod] = useState('upi'); // 'upi' | 'paypal'
  const [proPayerRef, setProPayerRef] = useState('');

  // --------------------------------------------------------------------------
  // PRO MODAL, AUTH MODAL, DASHBOARD FILTER & TOAST STATE
  // --------------------------------------------------------------------------
  const [proModalOpen, setProModalOpen] = useState(false);
  const [upgradingPro, setUpgradingPro] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfigDraft, setAuthConfigDraft] = useState('');
  const [dashboardFilter, setDashboardFilter] = useState('all'); // 'all' | 'active' | 'paid'
  const [copiedKey, setCopiedKey] = useState(null);
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);
  const curr = CURRENCIES[state.currency] || CURRENCIES.USD;
  const payCfg = state.paymentConfig || DEFAULT_PAYMENT_CONFIG;

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const triggerCopy = async (text, key, successMsg = 'Copied!') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    showToast(successMsg);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  // Sync default paid price when currency changes
  useEffect(() => {
    const nextCurr = CURRENCIES[state.currency] || CURRENCIES.USD;
    setPaidPrice(nextCurr.defaultPaidPrice);
  }, [state.currency]);

  // Firebase Auth state listener
  useEffect(() => {
    if (!firebaseAuthInstance) return;
    const unsubscribe = onAuthStateChanged(firebaseAuthInstance, (fbUser) => {
      if (fbUser) {
        const displayName =
          fbUser.displayName ||
          (fbUser.email || '')
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (ch) => ch.toUpperCase()) ||
          'Creator';
        setState((prev) => ({
          ...prev,
          user: {
            uid: fbUser.uid,
            name: displayName,
            email: fbUser.email || '',
            authProvider: 'firebase',
            signedInAt: prev.user?.signedInAt || new Date().toISOString()
          }
        }));
      }
    });
    return () => unsubscribe();
  }, []);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = authEmail.trim().toLowerCase();
    if (!cleanEmail) return;

    const fallbackName =
      authName.trim() ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

    if (firebaseAuthInstance && authPassword) {
      try {
        const cred =
          authMode === 'signup'
            ? await createUserWithEmailAndPassword(firebaseAuthInstance, cleanEmail, authPassword)
            : await signInWithEmailAndPassword(firebaseAuthInstance, cleanEmail, authPassword);

        const fbUser = cred.user;
        const resolvedName = fbUser.displayName || fallbackName;
        setState((prev) => ({
          ...prev,
          user: {
            uid: fbUser.uid,
            name: resolvedName,
            email: fbUser.email || cleanEmail,
            authProvider: 'firebase',
            signedInAt: new Date().toISOString()
          }
        }));
        setAuthModalOpen(false);
        setAuthPassword('');
        showToast(
          `${authMode === 'signup' ? 'Account created & signed in' : 'Signed in'} via Firebase as ${resolvedName}`
        );
        return;
      } catch (err) {
        const msg = err?.message || 'Firebase sign-in failed.';
        showToast(msg, 'error');
        return;
      }
    }

    setState((prev) => ({
      ...prev,
      user: {
        name: fallbackName,
        email: cleanEmail,
        authProvider: EXTERNAL_AUTH_CONFIG.provider || 'creator-account',
        signedInAt: new Date().toISOString()
      }
    }));
    setAuthModalOpen(false);
    setAuthPassword('');
    showToast(`Signed in as ${fallbackName}`);
  };

  const handleSignOut = async () => {
    try {
      if (firebaseAuthInstance) {
        await firebaseSignOut(firebaseAuthInstance);
      }
    } catch (err) {
      console.warn('Firebase signOut notice:', err);
    }
    setState((prev) => ({ ...prev, user: null }));
    showToast('Signed out of creator account.');
  };

  const updatePaymentConfig = (patch) => {
    setState((prev) => ({
      ...prev,
      paymentConfig: {
        ...DEFAULT_PAYMENT_CONFIG,
        ...(prev.paymentConfig || {}),
        ...patch
      }
    }));
  };

  const buildUpiUri = (amount, note) => {
    const cleanId = (payCfg.upiId || 'creator@upi').trim();
    const cleanName = (payCfg.upiName || 'TapDrop Creator').trim();
    const params = new URLSearchParams({
      pa: cleanId,
      pn: cleanName,
      tn: note || 'TapDrop Transfer',
      cu: 'INR'
    });
    if (amount && Number(amount) > 0) {
      params.set('am', String(amount));
    }
    return `upi://pay?${params.toString()}`;
  };

  // Handle File Selection (up to 25 GB)
  const handleFileChosen = (file) => {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      showToast('File exceeds 25 GB limit. Please choose a smaller file.', 'error');
      return;
    }

    if (selectedFileMeta?.objectUrl) {
      URL.revokeObjectURL(selectedFileMeta.objectUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    const meta = {
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
      objectUrl,
      previewText: ''
    };

    if (file.size <= 250000 && /^(text\/|application\/(json|javascript|xml|sql))|\.(txt|md|csv|json|js|jsx|ts|tsx|py|html|css)$/i.test(file.name)) {
      file
        .text()
        .then((txt) => {
          setSelectedFileMeta((prev) => (prev ? { ...prev, previewText: txt.slice(0, 600) } : prev));
        })
        .catch(() => {});
    }

    setSelectedFileMeta(meta);
    if (!dropTitle.trim()) {
      setDropTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
    showToast(`Attached ${file.name} (${formatBytes(file.size)})`);
  };

  // Create Drop Handler
  const handleCreateDrop = (e) => {
    e.preventDefault();

    if (dropMode === 'file' && !selectedFileMeta) {
      showToast('Please select or drag a file (up to 25 GB) first.', 'error');
      return;
    }
    if (dropMode === 'snippet' && !textContent.trim() && !linkUrl.trim()) {
      showToast('Enter text/code or paste a link to drop.', 'error');
      return;
    }

    const expiryObj = EXPIRY_OPTIONS.find((opt) => opt.id === expiryId) || EXPIRY_OPTIONS[2];
    if (expiryObj.proOnly && !state.isPro) {
      showToast('7-day expiry requires TapDrop Pro.', 'error');
      return;
    }
    if (passwordEnabled && !state.isPro) {
      showToast('Password-locked drops require TapDrop Pro.', 'error');
      return;
    }
    if (paidDropEnabled && !state.isPro) {
      showToast('Paid File Drops require TapDrop Pro.', 'error');
      return;
    }

    const cleanPassword = passwordEnabled ? dropPassword.trim() : '';
    if (passwordEnabled && !cleanPassword) {
      showToast('Enter a password or turn off Password Lock.', 'error');
      return;
    }

    let formattedLink = linkUrl.trim();
    if (formattedLink && !/^https?:\/\//i.test(formattedLink)) {
      formattedLink = 'https://' + formattedLink;
    }

    const dropId = 'drop-' + Date.now();
    const code = generateDropCode();
    const pin = generateQuickPin();
    const createdAt = Date.now();
    const expiresAt = createdAt + expiryObj.ms;

    if (dropMode === 'file' && selectedFileMeta) {
      FILE_MEMORY_STORE.set(dropId, {
        url: selectedFileMeta.objectUrl,
        name: selectedFileMeta.name,
        type: selectedFileMeta.type
      });
    }

    const numericPrice = paidDropEnabled ? Math.max(1, Number(paidPrice) || 5) : 0;

    const newDrop = {
      id: dropId,
      code,
      pin,
      type: dropMode,
      title:
        dropTitle.trim() ||
        (dropMode === 'file'
          ? selectedFileMeta.name
          : formattedLink || textContent.trim().slice(0, 42) || 'Quick Snippet'),
      fileName: dropMode === 'file' ? selectedFileMeta.name : '',
      fileSize: dropMode === 'file' ? selectedFileMeta.size : 0,
      previewText: dropMode === 'file' ? selectedFileMeta.previewText : '',
      textContent: dropMode === 'snippet' ? textContent : '',
      linkUrl: dropMode === 'snippet' ? formattedLink : '',
      createdAt,
      expiresAt,
      expiryLabel: expiryObj.label,
      password: cleanPassword,
      isPaid: paidDropEnabled,
      price: numericPrice,
      currency: state.currency,
      downloads: 0,
      revenueEarned: 0,
      revoked: false
    };

    setState((prev) => ({
      ...prev,
      drops: [newDrop, ...prev.drops]
    }));
    setLatestDropId(dropId);
    setSelectedDropId(dropId);

    setDropTitle('');
    setSelectedFileMeta(null);
    setTextContent('');
    setLinkUrl('');
    setDropPassword('');
    showToast(`Created ${code} • PIN ${pin}`);
  };

  // --------------------------------------------------------------------------
  // DROP MANAGEMENT & RECEIVER ACTIONS
  // --------------------------------------------------------------------------
  const latestDrop = useMemo(
    () => state.drops.find((d) => d.id === latestDropId) || state.drops[0] || null,
    [state.drops, latestDropId]
  );

  const activeReceiverDrop = useMemo(() => {
    if (selectedDropId) {
      return state.drops.find((d) => d.id === selectedDropId) || state.drops[0] || null;
    }
    return state.drops[0] || null;
  }, [state.drops, selectedDropId]);

  const openReceiverForDrop = (drop) => {
    if (!drop) return;
    setSelectedDropId(drop.id);
    setPasswordAttempt('');
    setPasswordError('');
    setCheckoutOpen(false);
    setActiveView('receiver');
  };

  const handleLookupCode = (e) => {
    e.preventDefault();
    const cleaned = lookupCodeInput.trim().toUpperCase();
    if (!cleaned) return;
    const found = state.drops.find(
      (d) =>
        d.code.toUpperCase() === cleaned ||
        d.code.toUpperCase() === `DROP-${cleaned}` ||
        d.pin === cleaned
    );
    if (found) {
      setSelectedDropId(found.id);
      setPasswordAttempt('');
      setPasswordError('');
      setCheckoutOpen(false);
      setLookupCodeInput('');
      showToast(`Loaded ${found.code}`);
    } else {
      showToast(`No drop found for "${cleaned}". Try DROP-8492 or PIN 492810.`, 'error');
    }
  };

  const isDropExpired = (drop) => {
    if (!drop) return true;
    return Boolean(drop.revoked) || (drop.expiresAt && drop.expiresAt <= now);
  };

  const isPasswordRequiredAndLocked = (drop) => {
    if (!drop || !drop.password) return false;
    return !unlockedDropIds.has(drop.id);
  };

  const isPaymentRequiredAndLocked = (drop) => {
    if (!drop || !drop.isPaid || drop.price <= 0) return false;
    return !paidDropIds.has(drop.id);
  };

  const handleVerifyPassword = (e, drop) => {
    e.preventDefault();
    if (!drop) return;
    if (passwordAttempt === drop.password) {
      setUnlockedDropIds((prev) => new Set([...prev, drop.id]));
      setPasswordError('');
      showToast('Password unlocked!');
    } else {
      setPasswordError('Incorrect password. Please try again.');
    }
  };

  const handleCompletePaidUnlock = (e, drop) => {
    e.preventDefault();
    if (!drop || !buyerEmail.trim()) return;
    setProcessingPayment(true);

    setTimeout(() => {
      const amount = Number(drop.price) || 0;
      setPaidDropIds((prev) => new Set([...prev, drop.id]));
      setState((prev) => ({
        ...prev,
        drops: prev.drops.map((d) =>
          d.id === drop.id
            ? {
                ...d,
                downloads: (d.downloads || 0) + 1,
                revenueEarned: (d.revenueEarned || 0) + amount
              }
            : d
        )
      }));
      setProcessingPayment(false);
      setCheckoutOpen(false);
      setBuyerEmail('');
      showToast(
        `Unlocked ${drop.code} via ${paymentMethod === 'paypal' ? 'PayPal' : 'UPI QR'}!`
      );
    }, 700);
  };

  const handleDownloadDropFile = (drop) => {
    if (!drop) return;
    const mem = FILE_MEMORY_STORE.get(drop.id);
    if (mem?.url) {
      const a = document.createElement('a');
      a.href = mem.url;
      a.download = mem.name || drop.fileName || 'tapdrop-file';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      const fallbackText = `TapDrop File Receipt\nCode: ${drop.code}\nTitle: ${drop.title}\nFile: ${drop.fileName}\nDownloaded at: ${new Date().toISOString()}`;
      const blob = new Blob([fallbackText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = drop.fileName || `${drop.code}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    setState((prev) => ({
      ...prev,
      drops: prev.drops.map((d) =>
        d.id === drop.id ? { ...d, downloads: (d.downloads || 0) + 1 } : d
      )
    }));
    showToast(`Downloading ${drop.fileName || drop.title}...`);
  };

  const handleIncrementSnippetAccess = (drop) => {
    if (!drop) return;
    setState((prev) => ({
      ...prev,
      drops: prev.drops.map((d) =>
        d.id === drop.id ? { ...d, downloads: (d.downloads || 0) + 1 } : d
      )
    }));
  };

  const handleExpireNow = (dropId) => {
    setState((prev) => ({
      ...prev,
      drops: prev.drops.map((d) => (d.id === dropId ? { ...d, revoked: true } : d))
    }));
    showToast('Drop expired & revoked.');
  };

  const handleDeleteDrop = (dropId) => {
    const mem = FILE_MEMORY_STORE.get(dropId);
    if (mem?.url) {
      URL.revokeObjectURL(mem.url);
      FILE_MEMORY_STORE.delete(dropId);
    }
    setState((prev) => ({
      ...prev,
      drops: prev.drops.filter((d) => d.id !== dropId)
    }));
    if (latestDropId === dropId) {
      setLatestDropId(null);
    }
    if (selectedDropId === dropId) {
      setSelectedDropId(null);
    }
    showToast('Drop deleted.');
  };

  const handleToggleProPlan = (enable = true) => {
    setUpgradingPro(true);
    setTimeout(() => {
      setState((prev) => ({ ...prev, isPro: enable }));
      setUpgradingPro(false);
      setProModalOpen(false);
      showToast(
        enable
          ? 'TapDrop Pro Activated! Paid drops, passwords & 7-day expiry unlocked.'
          : 'Switched to Free Starter plan.'
      );
    }, 600);
  };

  // --------------------------------------------------------------------------
  // DASHBOARD STATS
  // --------------------------------------------------------------------------
  const dashboardStats = useMemo(() => {
    const totalDrops = state.drops.length;
    const activeDrops = state.drops.filter((d) => !d.revoked && d.expiresAt > now).length;
    const totalDownloads = state.drops.reduce((acc, d) => acc + (d.downloads || 0), 0);
    const grossSales = state.drops.reduce((acc, d) => acc + (d.revenueEarned || 0), 0);
    return { totalDrops, activeDrops, totalDownloads, grossSales };
  }, [state.drops, now]);

  const getShareLink = (drop) => {
    if (!drop) return '';
    return `${window.location.origin}${window.location.pathname}?drop=${drop.code}`;
  };

  // ==========================================================================
  // 4. TOP NAVIGATION BAR (SHARED ACROSS ALL 3 VIEWS)
  // ==========================================================================
  const renderNavbar = () => (
    <header className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-800/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <TapDropLogo onClick={() => setActiveView('studio')} />

        <nav className="flex items-center gap-1 bg-zinc-900 p-1 rounded-2xl border border-zinc-800">
          <button
            type="button"
            onClick={() => setActiveView('studio')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
              activeView === 'studio'
                ? 'bg-[#C6FF00] text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Drop Studio</span>
          </button>

          <button
            type="button"
            onClick={() => openReceiverForDrop(activeReceiverDrop || latestDrop || state.drops[0])}
            className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
              activeView === 'receiver'
                ? 'bg-[#C6FF00] text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Receiver</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('dashboard')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
              activeView === 'dashboard'
                ? 'bg-[#C6FF00] text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>My Drops</span>
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <select
            aria-label="Select Currency"
            value={state.currency}
            onChange={(e) => setState((prev) => ({ ...prev, currency: e.target.value }))}
            className="bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-extrabold rounded-xl px-2.5 py-2 focus:outline-none focus:border-[#C6FF00]"
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>

          {state.user ? (
            <button
              type="button"
              onClick={handleSignOut}
              title={`Signed in as ${state.user.email} • Click to sign out`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-extrabold text-zinc-200 transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#C6FF00]" />
              <span className="max-w-[110px] truncate">{state.user.name}</span>
              <LogOut className="w-3 h-3 text-zinc-400" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthModalOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-extrabold text-zinc-200 transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#C6FF00]" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setProModalOpen(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all ${
              state.isPro
                ? 'bg-[#C6FF00]/15 text-[#C6FF00] border border-[#C6FF00]/40'
                : 'bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-[#C6FF00]" />
            <span>{state.isPro ? 'PRO ACTIVE' : 'Go Pro'}</span>
          </button>
        </div>
      </div>
    </header>
  );

  // ==========================================================================
  // 5. VIEW 1: DROP STUDIO (SENDER)
  // ==========================================================================
  const renderDropStudio = () => (
    <div>
      {/* Top Auto-Scrolling Marquee */}
      <div className="bg-[#C6FF00] text-zinc-950 border-b border-lime-400 overflow-hidden py-2">
        <div
          className="flex whitespace-nowrap gap-8 text-[11px] font-black tracking-wider uppercase"
          style={{ animation: 'marquee 26s linear infinite', width: 'max-content' }}
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-2">
              <Zap className="w-3 h-3 fill-zinc-950" />
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Hero Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] font-extrabold text-[#C6FF00]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>UP TO 25 GB FILES • INSTANT LINK, 6-DIGIT PIN & QR</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Drop files, code, or links. <span className="text-[#C6FF00]">Sell or share in seconds.</span>
            </h1>
            <p className="text-sm text-zinc-400">
              Send large files up to 25 GB, lock sensitive drops with a password, or monetize instant downloads via India UPI QR and PayPal.
            </p>
          </div>

          {state.user && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 self-start lg:self-auto">
              <UserCheck className="w-4 h-4 text-[#C6FF00]" />
              <span>
                Creator: <strong className="text-white">{state.user.name}</strong> ({state.user.email})
              </span>
            </div>
          )}
        </div>

        {/* Main 2-Column Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Form Column */}
          <form
            onSubmit={handleCreateDrop}
            className="lg:col-span-7 bg-zinc-900/80 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-5"
          >
            {/* Mode Switcher: File vs Snippet/Link */}
            <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-800">
              <button
                type="button"
                onClick={() => setDropMode('file')}
                className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${
                  dropMode === 'file'
                    ? 'bg-[#C6FF00] text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>File Drop (Up to 25 GB)</span>
              </button>
              <button
                type="button"
                onClick={() => setDropMode('snippet')}
                className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${
                  dropMode === 'snippet'
                    ? 'bg-[#C6FF00] text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Text / Code / Link</span>
              </button>
            </div>

            {/* Drop Title */}
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1.5">
                Drop Title (Optional)
              </label>
              <input
                type="text"
                value={dropTitle}
                onChange={(e) => setDropTitle(e.target.value)}
                placeholder="e.g. Q4 Client Footage or Figma Hand-off"
                className="w-full rounded-2xl bg-zinc-950 border border-zinc-800 px-4 py-3 text-sm font-semibold text-white placeholder-zinc-500 focus:outline-none focus:border-[#C6FF00]"
              />
            </div>

            {dropMode === 'file' ? (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileChosen(f);
                  }}
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const f = e.dataTransfer.files?.[0];
                    if (f) handleFileChosen(f);
                  }}
                  className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-all ${
                    isDragging
                      ? 'border-[#C6FF00] bg-[#C6FF00]/10'
                      : 'border-zinc-700 hover:border-[#C6FF00]/70 bg-zinc-950/80'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#C6FF00]/15 text-[#C6FF00] flex items-center justify-center mx-auto mb-3">
                    <Upload className="w-6 h-6" />
                  </div>
                  {selectedFileMeta ? (
                    <div className="space-y-1">
                      <p className="text-sm font-black text-white break-all">
                        {selectedFileMeta.name}
                      </p>
                      <p className="text-xs font-bold text-[#C6FF00]">
                        {formatBytes(selectedFileMeta.size)} • Ready to drop
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-sm font-black text-white">
                        Click to choose or drag & drop any file up to 25 GB
                      </p>
                      <p className="text-xs text-zinc-400">
                        ZIP, MP4, MOV, PDF, PSD, AI, Figma exports, code bundles & more
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Text or Code Snippet
                  </label>
                  <textarea
                    rows={5}
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    placeholder="Paste notes, API keys, prompts, or code snippets..."
                    className="w-full rounded-2xl bg-zinc-950 border border-zinc-800 p-3.5 text-xs sm:text-sm font-mono text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-[#C6FF00]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Attach Link (Optional)
                  </label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://drive.google.com/... or https://github.com/..."
                      className="w-full rounded-2xl bg-zinc-950 border border-zinc-800 pl-10 pr-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#C6FF00]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Expiry Selector */}
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-2">
                Auto-Expiry Window
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {EXPIRY_OPTIONS.map((opt) => {
                  const locked = opt.proOnly && !state.isPro;
                  const active = expiryId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (locked) {
                          setProModalOpen(true);
                        } else {
                          setExpiryId(opt.id);
                        }
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1.5 transition-all ${
                        active
                          ? 'bg-[#C6FF00] text-zinc-950 border-[#C6FF00]'
                          : locked
                          ? 'bg-zinc-950/60 text-zinc-500 border-zinc-800 hover:border-zinc-700'
                          : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>{opt.label}</span>
                      {locked && <Crown className="w-3 h-3 text-[#C6FF00]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Password Lock & Paid Drop Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Password Lock Card */}
              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#C6FF00]" />
                    <span className="text-xs font-black text-white">Password Lock</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!state.isPro) {
                        setProModalOpen(true);
                        return;
                      }
                      setPasswordEnabled((prev) => !prev);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors ${
                      passwordEnabled && state.isPro
                        ? 'bg-[#C6FF00] text-zinc-950'
                        : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {state.isPro ? (passwordEnabled ? 'ON' : 'OFF') : 'PRO'}
                  </button>
                </div>
                {passwordEnabled && state.isPro ? (
                  <input
                    type="text"
                    value={dropPassword}
                    onChange={(e) => setDropPassword(e.target.value)}
                    placeholder="Enter unlock password"
                    className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                ) : (
                  <p className="text-[11px] text-zinc-400">
                    Require a passcode before receivers can view or download.
                  </p>
                )}
              </div>

              {/* Paid Drop Card */}
              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <IndianRupee className="w-4 h-4 text-[#C6FF00]" />
                    <span className="text-xs font-black text-white">Paid Drop</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!state.isPro) {
                        setProModalOpen(true);
                        return;
                      }
                      setPaidDropEnabled((prev) => !prev);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors ${
                      paidDropEnabled && state.isPro
                        ? 'bg-[#C6FF00] text-zinc-950'
                        : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {state.isPro ? (paidDropEnabled ? 'PAID' : 'FREE') : 'PRO'}
                  </button>
                </div>
                {paidDropEnabled && state.isPro ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-[#C6FF00]">{curr.symbol}</span>
                      <input
                        type="number"
                        min="1"
                        value={paidPrice}
                        onChange={(e) => setPaidPrice(e.target.value)}
                        className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-1.5 text-xs font-black text-white focus:outline-none focus:border-[#C6FF00]"
                      />
                    </div>
                    <div className="flex gap-1.5">
                      {curr.presets.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPaidPrice(p)}
                          className="flex-1 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-extrabold text-zinc-300"
                        >
                          {curr.symbol}
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-zinc-400">
                    Charge buyers via India UPI QR or PayPal before unlock.
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-2xl bg-[#C6FF00] hover:bg-[#d4ff33] text-zinc-950 text-sm font-black flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(198,255,0,0.28)] transition-all"
            >
              <Zap className="w-4 h-4 fill-zinc-950" />
              <span>Generate Drop Link, PIN & QR</span>
            </button>
          </form>

          {/* Right Instant Share Output Card */}
          <div className="lg:col-span-5 bg-zinc-900/80 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C6FF00]">
                  Instant Share Pass
                </span>
                <h2 className="text-lg font-black text-white">Ready to Send</h2>
              </div>
              {latestDrop && (
                <span className="px-3 py-1 rounded-full bg-zinc-950 border border-zinc-800 text-xs font-extrabold text-zinc-300">
                  {formatCountdown(latestDrop.expiresAt, now)}
                </span>
              )}
            </div>

            {latestDrop ? (
              <div className="space-y-5">
                <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-4 flex flex-col sm:flex-row items-center gap-4">
                  <DropQrMatrix value={getShareLink(latestDrop)} />
                  <div className="space-y-2.5 flex-1 w-full text-center sm:text-left">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-zinc-500">Drop Code</p>
                      <p className="text-2xl font-black text-[#C6FF00] tracking-wide">
                        {latestDrop.code}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase text-zinc-500">6-Digit PIN</p>
                      <p className="text-lg font-black text-white tracking-widest font-mono">
                        {latestDrop.pin}
                      </p>
                    </div>
                    <p className="text-xs font-bold text-zinc-300 truncate">{latestDrop.title}</p>
                  </div>
                </div>

                {/* Copyable Share Link */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400">
                    Shareable Drop Link
                  </label>
                  <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-2xl p-2 pl-3.5">
                    <input
                      type="text"
                      readOnly
                      value={getShareLink(latestDrop)}
                      className="bg-transparent text-xs font-mono text-zinc-300 flex-1 min-w-0 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        triggerCopy(getShareLink(latestDrop), 'latest-link', 'Drop link copied!')
                      }
                      className="px-3.5 py-2 rounded-xl bg-[#C6FF00] text-zinc-950 text-xs font-black flex items-center gap-1.5 flex-shrink-0"
                    >
                      {copiedKey === 'latest-link' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => triggerCopy(latestDrop.pin, 'latest-pin', '6-digit PIN copied!')}
                    className="py-2.5 px-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-extrabold text-white flex items-center justify-center gap-1.5"
                  >
                    <QrCode className="w-3.5 h-3.5 text-[#C6FF00]" />
                    <span>Copy PIN ({latestDrop.pin})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openReceiverForDrop(latestDrop)}
                    className="py-2.5 px-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-extrabold text-[#C6FF00] flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Receiver</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-8 text-center text-xs text-zinc-400">
                Create a drop on the left to generate a link, 6-digit PIN, and QR pass.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // ==========================================================================
  // 6. VIEW 2: RECEIVER VIEW (UNLOCK, PAY VIA UPI QR / PAYPAL & DOWNLOAD)
  // ==========================================================================
  const renderReceiverView = () => {
    const drop = activeReceiverDrop;
    const expired = drop ? isDropExpired(drop) : true;
    const pwdLocked = drop && !expired ? isPasswordRequiredAndLocked(drop) : false;
    const payLocked = drop && !expired && !pwdLocked ? isPaymentRequiredAndLocked(drop) : false;
    const canAccessContent = Boolean(drop && !expired && !pwdLocked && !payLocked);
    const dropCurr = drop ? CURRENCIES[drop.currency] || curr : curr;

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Lookup by Drop Code or 6-Digit PIN */}
        <form
          onSubmit={handleLookupCode}
          className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={lookupCodeInput}
              onChange={(e) => setLookupCodeInput(e.target.value)}
              placeholder="Enter Drop Code (e.g. DROP-8492) or 6-digit PIN..."
              className="w-full rounded-2xl bg-zinc-950 border border-zinc-800 pl-10 pr-4 py-2.5 text-sm font-bold text-white placeholder-zinc-500 focus:outline-none focus:border-[#C6FF00]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-2xl bg-[#C6FF00] hover:bg-[#d4ff33] text-zinc-950 text-xs font-black transition-all"
          >
            Load Drop
          </button>
        </form>

        {drop ? (
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6">
            {/* Header Info */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#C6FF00]/15 text-[#C6FF00] text-xs font-black">
                    {drop.code}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-zinc-950 border border-zinc-800 text-xs font-bold text-zinc-300">
                    PIN: {drop.pin}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                      expired
                        ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    }`}
                  >
                    {expired ? 'Expired' : formatCountdown(drop.expiresAt, now)}
                  </span>
                </div>
                <h1 className="text-2xl font-black text-white">{drop.title}</h1>
                <p className="text-xs text-zinc-400">
                  {drop.type === 'file'
                    ? `File: ${drop.fileName} (${formatBytes(drop.fileSize)})`
                    : 'Text / Code / Link Snippet'}
                </p>
              </div>

              {drop.isPaid && drop.price > 0 && (
                <div className="rounded-2xl bg-zinc-950 border border-[#C6FF00]/30 px-4 py-2.5 text-right">
                  <p className="text-[10px] font-extrabold uppercase text-zinc-400">Paid Drop</p>
                  <p className="text-xl font-black text-[#C6FF00]">
                    {dropCurr.symbol}
                    {drop.price}
                  </p>
                </div>
              )}
            </div>

            {/* State 1: Expired */}
            {expired && (
              <div className="rounded-2xl bg-rose-950/30 border border-rose-500/30 p-6 text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
                <h2 className="text-base font-black text-white">This Drop Has Expired</h2>
                <p className="text-xs text-zinc-400">
                  The sender’s expiry window ended or the drop was revoked.
                </p>
              </div>
            )}

            {/* State 2: Password Locked */}
            {!expired && pwdLocked && (
              <form
                onSubmit={(e) => handleVerifyPassword(e, drop)}
                className="rounded-2xl bg-zinc-950 border border-zinc-800 p-6 space-y-4 max-w-md mx-auto"
              >
                <div className="flex items-center gap-2.5 text-white">
                  <Lock className="w-5 h-5 text-[#C6FF00]" />
                  <h2 className="text-base font-black">Password Protected Drop</h2>
                </div>
                <p className="text-xs text-zinc-400">
                  Enter the password shared by the sender to unlock this drop.
                </p>
                <input
                  type="password"
                  value={passwordAttempt}
                  onChange={(e) => setPasswordAttempt(e.target.value)}
                  placeholder="Enter drop password"
                  className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6FF00]"
                />
                {passwordError && (
                  <p className="text-xs font-bold text-rose-400">{passwordError}</p>
                )}
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#C6FF00] hover:bg-[#d4ff33] text-zinc-950 text-xs font-black flex items-center justify-center gap-2"
                >
                  <Unlock className="w-4 h-4" />
                  <span>Unlock Drop</span>
                </button>
              </form>
            )}

            {/* State 3: Paid Drop Checkout (India UPI QR + PayPal) */}
            {!expired && !pwdLocked && payLocked && (
              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-6 space-y-5 max-w-lg mx-auto">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-black text-white">Unlock Paid Drop</h2>
                    <p className="text-xs text-zinc-400">
                      Pay via India UPI QR or PayPal to access instant download.
                    </p>
                  </div>
                  <span className="text-xl font-black text-[#C6FF00]">
                    {dropCurr.symbol}
                    {drop.price}
                  </span>
                </div>

                {!checkoutOpen ? (
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="w-full py-3.5 rounded-xl bg-[#C6FF00] hover:bg-[#d4ff33] text-zinc-950 text-xs sm:text-sm font-black flex items-center justify-center gap-2"
                  >
                    <IndianRupee className="w-4 h-4" />
                    <span>
                      Pay {dropCurr.symbol}
                      {drop.price} to Unlock
                    </span>
                  </button>
                ) : (
                  <form onSubmit={(e) => handleCompletePaidUnlock(e, drop)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-2 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('upi')}
                        className={`py-2 px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 ${
                          paymentMethod === 'upi'
                            ? 'bg-[#C6FF00] text-zinc-950'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        <IndianRupee className="w-3.5 h-3.5" />
                        <span>India UPI QR</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('paypal')}
                        className={`py-2 px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 ${
                          paymentMethod === 'paypal'
                            ? 'bg-[#C6FF00] text-zinc-950'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>PayPal</span>
                      </button>
                    </div>

                    {paymentMethod === 'upi' ? (
                      <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 flex flex-col sm:flex-row items-center gap-4">
                        <DropQrMatrix
                          value={buildUpiUri(drop.price, `${drop.code} - ${drop.title}`)}
                        />
                        <div className="space-y-1.5 text-center sm:text-left min-w-0 flex-1">
                          <p className="text-[11px] font-black uppercase text-[#C6FF00]">
                            Scan Personal UPI QR
                          </p>
                          <p className="text-xs font-bold text-white break-all">
                            UPI ID: {payCfg.upiId}
                          </p>
                          <p className="text-xs text-zinc-400">Payee: {payCfg.upiName}</p>
                          <button
                            type="button"
                            onClick={() =>
                              triggerCopy(payCfg.upiId, 'recv-upi', 'Creator UPI ID copied!')
                            }
                            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#C6FF00] hover:underline pt-1"
                          >
                            <Copy className="w-3.5 h-3.5" /> Copy UPI ID
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-2">
                        <p className="text-[11px] font-black uppercase text-[#C6FF00]">
                          PayPal Global Checkout
                        </p>
                        <p className="text-xs text-zinc-200 break-all">
                          PayPal Link: <strong>{payCfg.paypalHandle}</strong>
                        </p>
                        <p className="text-xs text-zinc-400">
                          Recipient Email: {payCfg.paypalEmail}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            triggerCopy(payCfg.paypalHandle, 'recv-paypal', 'PayPal link copied!')
                          }
                          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#C6FF00] hover:underline"
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy PayPal Link
                        </button>
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1">
                        Your Email for Unlock Receipt
                      </label>
                      <input
                        type="email"
                        required
                        value={buyerEmail}
                        onChange={(e) => setBuyerEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6FF00]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={processingPayment}
                      className="w-full py-3.5 rounded-xl bg-[#C6FF00] hover:bg-[#d4ff33] text-zinc-950 text-xs sm:text-sm font-black flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {processingPayment
                          ? 'Confirming Payment...'
                          : `Confirm Payment & Unlock (${dropCurr.symbol}${drop.price})`}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* State 4: Unlocked Content (File Download or Snippet/Link) */}
            {canAccessContent && (
              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-5 sm:p-6 space-y-5">
                {drop.type === 'file' ? (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-extrabold uppercase text-[#C6FF00]">
                          File Ready for Download
                        </p>
                        <p className="text-base font-black text-white break-all">
                          {drop.fileName || drop.title}
                        </p>
                        <p className="text-xs text-zinc-400">
                          Size: {formatBytes(drop.fileSize)} • Downloads: {drop.downloads || 0}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadDropFile(drop)}
                        className="px-5 py-3.5 rounded-2xl bg-[#C6FF00] hover:bg-[#d4ff33] text-zinc-950 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(198,255,0,0.25)]"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download File</span>
                      </button>
                    </div>

                    {drop.previewText && (
                      <pre className="rounded-xl bg-zinc-900 border border-zinc-800 p-3.5 text-xs font-mono text-zinc-300 overflow-x-auto max-h-48">
                        {drop.previewText}
                      </pre>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {drop.textContent && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold uppercase text-[#C6FF00]">
                            Text / Code Snippet
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              handleIncrementSnippetAccess(drop);
                              triggerCopy(drop.textContent, `snip-${drop.id}`, 'Snippet copied!');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-extrabold text-white inline-flex items-center gap-1.5"
                          >
                            <Copy className="w-3.5 h-3.5 text-[#C6FF00]" />
                            <span>Copy Snippet</span>
                          </button>
                        </div>
                        <pre className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 text-xs font-mono text-zinc-200 overflow-x-auto whitespace-pre-wrap">
                          {drop.textContent}
                        </pre>
                      </div>
                    )}

                    {drop.linkUrl && (
                      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] font-extrabold uppercase text-zinc-400">
                            Attached Link
                          </p>
                          <p className="text-xs sm:text-sm font-bold text-[#C6FF00] truncate">
                            {drop.linkUrl}
                          </p>
                        </div>
                        <a
                          href={drop.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => handleIncrementSnippetAccess(drop)}
                          className="px-4 py-2.5 rounded-xl bg-[#C6FF00] text-zinc-950 text-xs font-black inline-flex items-center justify-center gap-1.5 flex-shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Open Link</span>
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center text-sm text-zinc-400">
            No drop selected yet. Create a drop in Drop Studio or enter a code above.
          </div>
        )}
      </div>
    );
  };

  // ==========================================================================
  // 7. VIEW 3: MY DROPS DASHBOARD (STATS, PERSONAL UPI QR + PAYPAL & LIST)
  // ==========================================================================
  const renderDashboardView = () => {
    const filteredDrops = state.drops.filter((d) => {
      if (dashboardFilter === 'active') return !d.revoked && d.expiresAt > now;
      if (dashboardFilter === 'paid') return Boolean(d.isPaid);
      return true;
    });

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Top Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5">
            <p className="text-[11px] font-extrabold uppercase text-zinc-400">Total Drops</p>
            <p className="text-2xl sm:text-3xl font-black text-white mt-1">
              {dashboardStats.totalDrops}
            </p>
          </div>
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5">
            <p className="text-[11px] font-extrabold uppercase text-zinc-400">Active Drops</p>
            <p className="text-2xl sm:text-3xl font-black text-[#C6FF00] mt-1">
              {dashboardStats.activeDrops}
            </p>
          </div>
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5">
            <p className="text-[11px] font-extrabold uppercase text-zinc-400">Total Unlocks</p>
            <p className="text-2xl sm:text-3xl font-black text-white mt-1">
              {dashboardStats.totalDownloads}
            </p>
          </div>
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5">
            <p className="text-[11px] font-extrabold uppercase text-zinc-400">Paid Drop Sales</p>
            <p className="text-2xl sm:text-3xl font-black text-[#C6FF00] mt-1">
              {curr.symbol}
              {dashboardStats.grossSales}
            </p>
          </div>
        </div>

        {/* Personal India UPI QR + PayPal Payout Settings */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#C6FF00]" />
              <h2 className="text-lg font-black text-white">
                Personal India UPI QR & PayPal Payout Setup
              </h2>
            </div>
            <p className="text-xs text-zinc-400">
              Set your personal UPI ID/QR for instant Indian payments and PayPal link/email for global buyers.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1">
                  Your Personal UPI ID
                </label>
                <input
                  type="text"
                  value={payCfg.upiId}
                  onChange={(e) => updatePaymentConfig({ upiId: e.target.value })}
                  placeholder="yourname@okicici"
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-[#C6FF00]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1">
                  UPI Payee Name
                </label>
                <input
                  type="text"
                  value={payCfg.upiName}
                  onChange={(e) => updatePaymentConfig({ upiName: e.target.value })}
                  placeholder="Ashutosh Kumar"
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-[#C6FF00]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1">
                  PayPal.me / Checkout Link
                </label>
                <input
                  type="text"
                  value={payCfg.paypalHandle}
                  onChange={(e) => updatePaymentConfig({ paypalHandle: e.target.value })}
                  placeholder="https://paypal.me/yourhandle"
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6FF00]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1">
                  PayPal Email
                </label>
                <input
                  type="email"
                  value={payCfg.paypalEmail}
                  onChange={(e) => updatePaymentConfig({ paypalEmail: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6FF00]"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-zinc-950 border border-zinc-800 p-4 flex flex-col items-center text-center space-y-2.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#C6FF00]">
              Live Personal UPI QR
            </span>
            <DropQrMatrix value={buildUpiUri('', 'TapDrop Personal QR')} />
            <p className="text-xs font-black text-white break-all">{payCfg.upiId}</p>
            <p className="text-[11px] text-zinc-400">{payCfg.upiName}</p>
            <button
              type="button"
              onClick={() => triggerCopy(payCfg.upiId, 'dash-upi', 'Personal UPI ID copied!')}
              className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-extrabold text-[#C6FF00] inline-flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" /> Copy UPI ID
            </button>
          </div>
        </div>

        {/* Drops List */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-black text-white">Your Drops</h2>
            <div className="flex items-center gap-1.5 bg-zinc-900 p-1 rounded-2xl border border-zinc-800">
              {[
                { id: 'all', label: 'All' },
                { id: 'active', label: 'Active' },
                { id: 'paid', label: 'Paid' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDashboardFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                    dashboardFilter === tab.id
                      ? 'bg-[#C6FF00] text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDrops.map((d) => {
              const expired = isDropExpired(d);
              const dCurr = CURRENCIES[d.currency] || curr;
              return (
                <div
                  key={d.id}
                  className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-xs font-black text-[#C6FF00]">
                          {d.code}
                        </span>
                        <span className="text-xs font-mono text-zinc-400">PIN {d.pin}</span>
                        {d.isPaid && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#C6FF00]/15 text-[#C6FF00] text-[11px] font-black">
                            Paid {dCurr.symbol}
                            {d.price}
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-xs font-extrabold ${
                          expired ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {expired ? 'Expired' : formatCountdown(d.expiresAt, now)}
                      </span>
                    </div>

                    <h3 className="text-base font-black text-white truncate">{d.title}</h3>
                    <p className="text-xs text-zinc-400">
                      {d.type === 'file'
                        ? `${d.fileName || 'File'} • ${formatBytes(d.fileSize)}`
                        : 'Snippet / Link Drop'}{' '}
                      • {d.downloads || 0} unlocks
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-zinc-800">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => triggerCopy(getShareLink(d), `link-${d.id}`, 'Link copied!')}
                        className="px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-extrabold text-zinc-200 inline-flex items-center gap-1"
                      >
                        <Copy className="w-3.5 h-3.5 text-[#C6FF00]" />
                        <span>Copy Link</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openReceiverForDrop(d)}
                        className="px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-extrabold text-[#C6FF00] inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!expired && (
                        <button
                          type="button"
                          onClick={() => handleExpireNow(d.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-extrabold text-amber-300"
                        >
                          Expire Now
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteDrop(d.id)}
                        aria-label={`Delete ${d.code}`}
                        className="p-2 rounded-xl bg-zinc-950 hover:bg-rose-950/50 border border-zinc-800 text-zinc-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // 8. CREATOR AUTH MODAL & PRO UPGRADE MODAL
  // ==========================================================================
  const renderAuthModal = () => {
    if (!authModalOpen) return null;

    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-md w-full p-6 space-y-5 relative shadow-2xl">
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-800 text-zinc-400"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C6FF00]/15 text-[#C6FF00] text-xs font-black">
              <UserCheck className="w-3.5 h-3.5" /> Creator Account Auth
            </span>
            <h2 className="text-xl font-black text-white">
              {authMode === 'login' ? 'Sign In to TapDrop' : 'Create Creator Account'}
            </h2>
            <p className="text-xs text-zinc-400">
              Instant drops work with zero login. Sign in to attach your creator profile, or paste your auth config.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`py-2 px-3 rounded-lg text-xs font-black transition-all ${
                authMode === 'login'
                  ? 'bg-[#C6FF00] text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('signup')}
              className={`py-2 px-3 rounded-lg text-xs font-black transition-all ${
                authMode === 'signup'
                  ? 'bg-[#C6FF00] text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3.5">
            {authMode === 'signup' && (
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Your Name or Studio"
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6FF00]"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="creator@example.com"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6FF00]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6FF00]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 mb-1">
                Optional Auth Config / Keys Note
              </label>
              <textarea
                rows={2}
                value={authConfigDraft}
                onChange={(e) => setAuthConfigDraft(e.target.value)}
                placeholder="Paste Firebase / Supabase / Auth0 config here if staging..."
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs font-mono text-zinc-300 focus:outline-none focus:border-[#C6FF00]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#C6FF00] hover:bg-[#d4ff33] text-zinc-950 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all"
            >
              <UserCheck className="w-4 h-4" />
              <span>{authMode === 'login' ? 'Continue to TapDrop' : 'Create Account'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  };

  const renderProModal = () => {
    if (!proModalOpen) return null;

    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-md w-full p-6 space-y-5 relative shadow-2xl">
          <button
            type="button"
            onClick={() => setProModalOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-800 text-zinc-400"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C6FF00]/15 text-[#C6FF00] text-xs font-black">
              <Crown className="w-3.5 h-3.5" /> TapDrop Pro
            </span>
            <h2 className="text-xl font-black text-white">
              Monetize & Protect Every Drop
            </h2>
            <p className="text-xs text-zinc-400">
              Sell paid file drops, lock sensitive transfers with passwords, and keep drops active up to 7 days.
            </p>
          </div>

          <div className="rounded-2xl bg-zinc-950 border border-[#C6FF00]/40 p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-black text-white">Pro Creator Plan</p>
              <p className="text-xs text-zinc-400">Paid drops • Password lock • 7-day expiry</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-[#C6FF00]">
                {curr.symbol}
                {curr.proMonthly}
              </p>
              <p className="text-[11px] text-zinc-400">per month</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
              <button
                type="button"
                onClick={() => setProPaymentMethod('upi')}
                className={`py-2 px-3 rounded-lg text-xs font-black transition-all ${
                  proPaymentMethod === 'upi'
                    ? 'bg-[#C6FF00] text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                India UPI QR
              </button>
              <button
                type="button"
                onClick={() => setProPaymentMethod('paypal')}
                className={`py-2 px-3 rounded-lg text-xs font-black transition-all ${
                  proPaymentMethod === 'paypal'
                    ? 'bg-[#C6FF00] text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                PayPal
              </button>
            </div>

            {proPaymentMethod === 'upi' ? (
              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-3.5 flex items-center gap-3.5">
                <DropQrMatrix value={buildUpiUri(curr.proMonthly, 'TapDrop Pro Plan')} />
                <div className="space-y-1 min-w-0 flex-1">
                  <p className="text-[11px] font-black uppercase tracking-wider text-[#C6FF00]">
                    Scan UPI QR ({payCfg.upiId})
                  </p>
                  <p className="text-xs text-zinc-300 truncate">{payCfg.upiName}</p>
                  <button
                    type="button"
                    onClick={() => triggerCopy(payCfg.upiId, 'pro-upi', 'UPI ID copied!')}
                    className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#C6FF00] hover:underline"
                  >
                    <Copy className="w-3 h-3" /> Copy UPI ID
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-3.5 space-y-1.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-[#C6FF00]">
                  Pay via PayPal
                </p>
                <p className="text-xs text-zinc-200 break-all">
                  Link: <strong>{payCfg.paypalHandle}</strong> ({payCfg.paypalEmail})
                </p>
                <button
                  type="button"
                  onClick={() =>
                    triggerCopy(payCfg.paypalHandle, 'pro-paypal', 'PayPal link copied!')
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#C6FF00] hover:underline"
                >
                  <Copy className="w-3 h-3" /> Copy PayPal Link
                </button>
              </div>
            )}

            <input
              type="text"
              value={proPayerRef}
              onChange={(e) => setProPayerRef(e.target.value)}
              placeholder={
                proPaymentMethod === 'upi'
                  ? 'Optional: Enter UPI UTR / Reference ID'
                  : 'Optional: Enter PayPal Email / Transaction ID'
              }
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2 text-xs font-semibold text-white placeholder-zinc-500 focus:outline-none focus:border-[#C6FF00]"
            />
          </div>

          <ul className="space-y-2 text-xs text-zinc-300">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#C6FF00]" />
              <span>Up to 25 GB large file transfers & paid file drops</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#C6FF00]" />
              <span>Password-protected links & snippets</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#C6FF00]" />
              <span>Extended 7-day auto-expiry window</span>
            </li>
          </ul>

          <div className="flex gap-2.5 pt-1">
            {state.isPro && (
              <button
                type="button"
                onClick={() => handleToggleProPlan(false)}
                className="px-4 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-300"
              >
                Downgrade
              </button>
            )}
            <button
              type="button"
              disabled={upgradingPro}
              onClick={() => handleToggleProPlan(true)}
              className="flex-1 py-3.5 rounded-xl bg-[#C6FF00] hover:bg-[#d4ff33] text-zinc-950 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all"
            >
              <Zap className="w-4 h-4 fill-zinc-950" />
              <span>
                {upgradingPro
                  ? 'Activating Pro...'
                  : state.isPro
                  ? 'Pro Plan Active'
                  : `Upgrade for ${curr.symbol}${curr.proMonthly}/mo`}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // 9. ROOT RENDER
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white selection:bg-[#C6FF00] selection:text-zinc-950 flex flex-col">
      <style>{`@keyframes marquee { 0% { transform: translateX(0%); } 100% { transform: translateX(-50%); } }`}</style>
      {renderNavbar()}

      <div className="flex-1">
        {activeView === 'studio' && renderDropStudio()}
        {activeView === 'receiver' && renderReceiverView()}
        {activeView === 'dashboard' && renderDashboardView()}
      </div>

      {renderAuthModal()}
      {renderProModal()}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-zinc-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-zinc-700 flex items-center gap-2.5 text-xs font-extrabold">
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#C6FF00] flex-shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}