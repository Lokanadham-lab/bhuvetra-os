// =====================================================================
// BhuVetra — India's Verified Real Estate Operating System (v20 Complete)
// 9 Role-Isolated Panels + Separate Role Logins (Strict Isolation)
// + Role-Specific Workflows + Atomic Hold + Print Slips + Cloud Sync
// Powered by Lokanadh Digital Services
// =====================================================================

const PANELS = [
  { id: 'buyer',      label: '1. Buyer / NRI App',    roleCode: 'BUYER_NRI' },
  { id: 'owner',      label: '2. Owner / JV',         roleCode: 'LAND_OWNER' },
  { id: 'advisor',    label: '3. Advisor / CP OS',    roleCode: 'CHANNEL_PARTNER' },
  { id: 'academy',    label: '4. Academy (LMS)',      roleCode: 'ACADEMY_LEARNER' },
  { id: 'telecaller', label: '5. Telecaller & AI',    roleCode: 'TELECALLER_AI' },
  { id: 'siteops',    label: '6. Site Ops',           roleCode: 'SITE_OPS' },
  { id: 'legal',      label: '7. Legal & Registry',   roleCode: 'LEGAL_REGISTRY' },
  { id: 'builder',    label: '8. Builder Admin',      roleCode: 'BUILDER_ADMIN' },
  { id: 'superadmin', label: '9. Super Admin OS',     roleCode: 'SUPER_ADMIN' }
];

const I18N = {
  en: {
    heroTitle: "India's Verified Real Estate Operating System",
    heroSub: '9 Role-Isolated Panels • Per-Role Logins • Atomic Holds • Cloud Sync',
    autoLocate: '📍 Auto-Locate'
  },
  te: {
    heroTitle: 'భారతదేశపు వెరిఫైడ్ రియల్ ఎస్టేట్ ఆపరేటింగ్ సిస్టమ్',
    heroSub: '9 రోల్-ఐసోలేటెడ్ ప్యానెల్స్ • సెపరేట్ లాగిన్లు • ఆటోమిక్ హోల్డ్ • క్లౌడ్ సింక్',
    autoLocate: '📍 ఆటో-లొకేట్'
  },
  hi: {
    heroTitle: 'भारत का वेरिफाइड रियल एस्टेट ऑपरेटिंग सिस्टम',
    heroSub: '9 रोल-आइसोलेटेड पैनल • अलग लॉगिन • एटॉमिक होल्ड • क्लाउड सिंक',
    autoLocate: '📍 ऑटो-लोकेट'
  }
};

const STORAGE_KEY = 'bhuvetra_os_state_v20';
const SUPABASE_CONFIG_KEY = 'bhuvetra_supabase_cfg_v1';
const AUTH_STORAGE_KEY = 'bhuvetra_role_auth_v20';

const DEFAULT_PANEL_CREDENTIALS = {
  buyer:      { user: 'buyer',      pin: '1111', openAccess: true,  label: 'Buyer / NRI' },
  owner:      { user: 'owner01',    pin: '2222', openAccess: false, label: 'Owner / JV' },
  advisor:    { user: 'cp01',       pin: '3333', openAccess: false, label: 'Advisor / CP' },
  academy:    { user: 'lms01',      pin: '4444', openAccess: false, label: 'Academy LMS' },
  telecaller: { user: 'caller01',   pin: '5555', openAccess: false, label: 'Telecaller AI' },
  siteops:    { user: 'site01',     pin: '6666', openAccess: false, label: 'Site Ops' },
  legal:      { user: 'legal01',    pin: '7777', openAccess: false, label: 'Legal Desk' },
  builder:    { user: 'builder01',  pin: '8888', openAccess: false, label: 'Builder Admin' },
  superadmin: { user: 'admin',      pin: '9999', openAccess: false, label: 'Super Admin' }
};

const DEFAULT_STATE = {
  lang: 'en',
  currentPanel: 'buyer',
  lastCloudSync: null,
  plots: [
    { id: 'P-101', status: 'available', sqft: 1800, rate: 1850, facing: 'East', holdUntil: null, heldBy: '' },
    { id: 'P-102', status: 'hold', sqft: 1800, rate: 1850, facing: 'North', holdUntil: Date.now() + 20 * 3600 * 1000, heldBy: 'Demo Buyer' },
    { id: 'P-103', status: 'available', sqft: 2400, rate: 1950, facing: 'Corner', holdUntil: null, heldBy: '' },
    { id: 'P-104', status: 'sold', sqft: 1800, rate: 1850, facing: 'West', holdUntil: null, heldBy: '' },
    { id: 'P-105', status: 'mortgage_locked', sqft: 2100, rate: 1850, facing: 'East', holdUntil: null, heldBy: '' },
    { id: 'P-106', status: 'available', sqft: 1800, rate: 1900, facing: 'North', holdUntil: null, heldBy: '' }
  ],
  locationFilter: {
    stateId: '', districtId: '', subDistId: '', leafId: '',
    state: 'Andhra Pradesh', district: 'Visakhapatnam', subDist: 'Gajuwaka', village: 'Autonagar', pincode: '530026'
  },
  lastCostSheet: null,
  tourRequests: [],
  ownerListings: [{ id: 'OL-01', title: '200 Sq.Yd Open Plot - Autonagar', type: 'Resale', price: '₹37,00,000', status: 'Verified', jvShare: '60:40' }],
  leads: [{ id: 'LD-101', name: 'Ramesh Rao', phone: '98****210', lang: 'te', status: 'Hot', cp: 'CP-01', lockDays: 60, slaMinutes: 6 }],
  commissions: [{ id: 'CM-01', cp: 'CP-01', deal: 'P-104', amount: 74000, tds194h: 3700, status: 'Approved' }],
  siteVisits: [{ id: 'SV-01', lead: 'Ramesh Rao', project: 'Green Valley Phase 1', type: 'Physical', gps: '17.6868, 83.2185', time: '10:30 AM', proof: 'Geo-Photo OK' }],
  legalDocs: [{ id: 'DOC-01', type: 'RERA', ref: 'APRERA-P0324001', status: 'Verified', loanApf: 'SBI-APF-09' }],
  lmsProgress: { level1: false, level2: false, level3: false, level4: false },
  tenants: [{ id: 'ORG-01', name: 'Aduri / BhuVetra Demo Org', plan: 'Growth', reraState: 'AP', active: true }],
  glossary: [],
  unitsConfig: null
};

const LOCAL_GEO_FALLBACK = {
  states: [
    { id: 1, node_type: 'state', name_en: 'Andhra Pradesh', lgd_code: '28' },
    { id: 2, node_type: 'state', name_en: 'Telangana', lgd_code: '36' },
    { id: 3, node_type: 'state', name_en: 'Maharashtra', lgd_code: '27' },
    { id: 4, node_type: 'state', name_en: 'Karnataka', lgd_code: '29' }
  ],
  childrenByParent: {
    1: [
      { id: 101, parent_id: 1, node_type: 'district', name_en: 'Visakhapatnam', lgd_code: '544' },
      { id: 102, parent_id: 1, node_type: 'district', name_en: 'Srikakulam', lgd_code: '542' }
    ],
    101: [
      { id: 1001, parent_id: 101, node_type: 'sub_district', name_en: 'Gajuwaka', lgd_code: '5821' },
      { id: 1002, parent_id: 101, node_type: 'sub_district', name_en: 'Pendurthi', lgd_code: '5818' }
    ],
    102: [
      { id: 1003, parent_id: 102, node_type: 'sub_district', name_en: 'Tekkali', lgd_code: '5798' },
      { id: 1004, parent_id: 102, node_type: 'sub_district', name_en: 'Saravakota', lgd_code: '5794' }
    ],
    1001: [{ id: 9001, parent_id: 1001, node_type: 'locality', name_en: 'Autonagar', pincode: '530026' }],
    1004: [{ id: 9003, parent_id: 1004, node_type: 'revenue_village', name_en: 'Vandrai', pincode: '532426' }]
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    return { ...JSON.parse(JSON.stringify(DEFAULT_STATE)), ...JSON.parse(raw) };
  } catch (_) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}
let state = loadState();
const nav = document.getElementById('panelNav');
const content = document.getElementById('panelContent');
const langSelect = document.getElementById('langSelect');

function loadAuthState() {
  try {
    const raw = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || '{}');
    return {
      credentials: { ...DEFAULT_PANEL_CREDENTIALS, ...(raw.credentials || {}) },
      activeRoleSession: raw.activeRoleSession || null, // strict single-role isolation
      audit: Array.isArray(raw.audit) ? raw.audit : []
    };
  } catch (_) {
    return { credentials: JSON.parse(JSON.stringify(DEFAULT_PANEL_CREDENTIALS)), activeRoleSession: null, audit: [] };
  }
}
let authState = loadAuthState();
function saveAuthState() { localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authState)); }
function logAuthAudit(panelId, actor, action) {
  authState.audit.unshift({ time: new Date().toLocaleString('en-IN'), panelId, actor, action });
  authState.audit = authState.audit.slice(0, 80);
  saveAuthState();
}

function isPanelUnlocked(panelId) {
  if (panelId === 'buyer' && authState.credentials.buyer?.openAccess) return true;
  return authState.activeRoleSession?.panelId === panelId;
}

const DEFAULT_SUPABASE_URL = 'https://qhiitbiwqnvrslvbvica.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFoaWl0Yml3cW52cnNsdmJ2aWNhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4MTAwOTMsImV4cCI6MjExMzM4NjA5M30.lFYk8BMpLGfFmPCC8y2KQYIHvVdUn_uin3AqO6w_TAM';

function getSupabaseConfig() {
  try {
    const s = JSON.parse(localStorage.getItem(SUPABASE_CONFIG_KEY) || '{}');
    const storedUrl = (s.url || '').replace(/\/+$/, '');
    const storedKey = (s.anonKey || '').trim();
    const validKey = storedKey.startsWith('eyJ') ? storedKey : DEFAULT_SUPABASE_ANON_KEY;
    return {
      url: storedUrl || DEFAULT_SUPABASE_URL,
      anonKey: validKey
    };
  } catch (_) {
    return { url: DEFAULT_SUPABASE_URL, anonKey: DEFAULT_SUPABASE_ANON_KEY };
  }
}
function saveSupabaseConfig(url, anonKey) {
  localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify({ url: (url || '').trim().replace(/\/+$/, ''), anonKey: (anonKey || '').trim() }));
}
function updateCloudBadge() {
  const btn = document.getElementById('cloudStatusBtn');
  if (!btn) return;
  const { url, anonKey } = getSupabaseConfig();
  btn.textContent = (url && anonKey) ? '☁️ Cloud Connected' : '☁️ Local (Setup Cloud)';
}

// --- Strict Per-Role Login (Server RPC + Local Fallback) ---
window.loginToPanel = async (panelId) => {
  const u = (document.getElementById(`loginUser_${panelId}`)?.value || '').trim();
  const p = (document.getElementById(`loginPin_${panelId}`)?.value || '').trim();
  const errEl = document.getElementById(`loginErr_${panelId}`);
  const { url, anonKey } = getSupabaseConfig();

  if (url && anonKey) {
    try {
      const res = await fetch(`${url}/rest/v1/rpc/verify_panel_pin`, {
        method: 'POST',
        headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_panel_id: panelId, p_role_user: u, p_pin: p })
      });
      if (res.ok && (await res.json()) === true) {
        authState.activeRoleSession = { panelId, user: u, loginAt: Date.now() };
        saveAuthState();
        logAuthAudit(panelId, u, 'SERVER_RPC_LOGIN_OK');
        state.currentPanel = panelId;
        renderNav(); renderPanel();
        return;
      }
    } catch (_) {}
  }

  const cred = authState.credentials[panelId];
  if (!cred || u !== cred.user || p !== cred.pin) {
    if (errEl) errEl.textContent = 'Invalid Role User ID or PIN for this panel.';
    logAuthAudit(panelId, u || 'unknown', 'FAILED_LOGIN');
    return;
  }
  authState.activeRoleSession = { panelId, user: u, loginAt: Date.now() };
  saveAuthState();
  logAuthAudit(panelId, u, 'ROLE_LOGIN_OK');
  state.currentPanel = panelId;
  renderNav(); renderPanel();
};

window.logoutRoleSession = () => {
  const prev = authState.activeRoleSession?.panelId || state.currentPanel;
  logAuthAudit(prev, authState.activeRoleSession?.user || prev, 'LOGOUT');
  authState.activeRoleSession = null;
  saveAuthState();
  state.currentPanel = 'buyer';
  renderNav(); renderPanel();
};

window.updatePanelCredential = (panelId) => {
  const u = (document.getElementById(`cfgUser_${panelId}`)?.value || '').trim();
  const p = (document.getElementById(`cfgPin_${panelId}`)?.value || '').trim();
  if (!u || p.length < 4) return alert('User ID & 4+ digit PIN required.');
  authState.credentials[panelId] = { ...(authState.credentials[panelId] || {}), user: u, pin: p };
  saveAuthState();
  logAuthAudit('superadmin', 'admin', `CRED_UPDATED_${panelId}`);
  alert(`${panelId} credentials saved.`);
};

window.toggleBuyerOpenAccess = () => {
  authState.credentials.buyer.openAccess = !authState.credentials.buyer.openAccess;
  saveAuthState();
  renderPanel();
};

// --- Cloud Sync ---
let syncTimer = null;
function saveState(sync = true) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  if (sync) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => window.pushStateToCloud(false).catch(() => {}), 800);
  }
}
window.pushStateToCloud = async (manual = false) => {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) { if (manual) alert('Set Supabase URL & Anon Key in Panel 9.'); return false; }
  const res = await fetch(`${url}/rest/v1/app_state_snapshot?on_conflict=state_key`, {
    method: 'POST',
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ state_key: 'bhuvetra_main', payload: state, updated_at: new Date().toISOString() })
  });
  if (res.ok) {
    state.lastCloudSync = new Date().toLocaleTimeString('en-IN');
    saveState(false); updateCloudBadge();
    if (manual) alert('Synced to Supabase Cloud!');
    return true;
  }
  if (manual) {
    let detail = '';
    try { detail = await res.text(); } catch (_) {}
    alert('Cloud sync failed: ' + res.status + (detail ? ' - ' + detail.slice(0, 180) : ''));
  }
  return false;
};
window.pullStateFromCloud = async (manual = false) => {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) { if (manual) alert('Set Supabase URL & Anon Key in Panel 9.'); return false; }
  const res = await fetch(`${url}/rest/v1/app_state_snapshot?state_key=eq.bhuvetra_main&select=payload`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` }
  });
  if (!res.ok) return false;
  const rows = await res.json();
  if (rows?.[0]?.payload) {
    state = { ...state, ...rows[0].payload, lastCloudSync: new Date().toLocaleTimeString('en-IN') };
    saveState(false); renderPanel(); updateCloudBadge();
    if (manual) alert('Cloud state restored!');
    return true;
  }
  return false;
};

// --- Printable Cost Sheet & Hold Slip ---
window.printCostSheet = () => {
  const cs = state.lastCostSheet;
  if (!cs) return alert('Run Calculate first.');
  const w = window.open('', '_blank', 'width=720,height=900');
  w.document.write(`<!DOCTYPE html><html><head><title>BhuVetra Cost Sheet</title><style>body{font-family:Arial;padding:24px;color:#0F2A44;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #cbd5e1;padding:9px;}th{background:#0F2A44;color:#fff;}</style></head><body>
    <h2>BhuVetra — Verified Cost Sheet</h2>
    <p>${state.locationFilter.state} → ${state.locationFilter.district} → ${state.locationFilter.subDist} → ${state.locationFilter.village}</p>
    <table><tr><th>Item</th><th>Amount</th></tr>
    <tr><td>Area</td><td>${cs.sqft.toLocaleString('en-IN')} Sq.Ft.</td></tr>
    <tr><td>Base</td><td>₹${Math.round(cs.base).toLocaleString('en-IN')}</td></tr>
    <tr><td>GST</td><td>₹${Math.round(cs.gst).toLocaleString('en-IN')}</td></tr>
    <tr><td>Stamp Duty (~6%)</td><td>₹${Math.round(cs.stamp).toLocaleString('en-IN')}</td></tr>
    <tr><td>TDS 194-IA (₹50L+)</td><td>₹${Math.round(cs.tds).toLocaleString('en-IN')}</td></tr>
    <tr><th>Grand Total</th><th>₹${Math.round(cs.total).toLocaleString('en-IN')}</th></tr></table>
    <p style="margin-top:18px;font-size:12px;color:#64748B;">Powered by <strong>Lokanadh Digital Services</strong></p></body></html>`);
  w.document.close(); w.print();
};

window.printHoldSlip = (id) => {
  const p = state.plots.find(x => x.id === id);
  if (!p) return;
  const w = window.open('', '_blank', 'width=640,height=700');
  w.document.write(`<!DOCTYPE html><html><head><title>Hold Slip ${p.id}</title><style>body{font-family:Arial;padding:24px;color:#0F2A44;}.box{border:2px solid #0F2A44;padding:18px;border-radius:10px;}</style></head><body>
    <div class="box"><h2>BhuVetra — Hold Confirmation Slip</h2>
    <p>Plot: <strong>${p.id}</strong> • Status: <strong>${p.status}</strong></p>
    <p>Held By: <strong>${p.heldBy || 'Buyer'}</strong></p>
    <p>Expires: <strong>${p.holdUntil ? new Date(p.holdUntil).toLocaleString('en-IN') : 'N/A'}</strong></p>
    <p style="margin-top:14px;font-size:12px;color:#64748B;">Powered by <strong>Lokanadh Digital Services</strong></p></div></body></html>`);
  w.document.close(); w.print();
};

// --- Atomic Hold ---
window.toggleHold = async (id) => {
  const p = state.plots.find(x => x.id === id);
  if (!p) return;
  if (p.status !== 'available') {
    if (p.status === 'hold' && confirm(`${id} Hold లో ఉంది. Slip ప్రింట్ చేయాలా?`)) printHoldSlip(id);
    return;
  }
  const buyerName = prompt('Buyer Name:', 'Verified Buyer') || 'Verified Buyer';
  const buyerPhone = prompt('Mobile:', '') || '';
  const { url, anonKey } = getSupabaseConfig();
  if (url && anonKey) {
    try {
      const r = await fetch(`${url}/rest/v1/rpc/atomic_hold_plot`, {
        method: 'POST',
        headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_plot_id: id, p_buyer_name: buyerName, p_buyer_phone: buyerPhone, p_hours: 24 })
      });
      if (r.ok) {
        const res = await r.json();
        if (!res.ok) return alert(res.message);
      }
    } catch (_) {}
  }
  p.status = 'hold'; p.heldBy = buyerName; p.holdUntil = Date.now() + 24 * 3600 * 1000;
  saveState(); renderPanel();
  if (confirm(`${id} locked for 24h. Print Hold Slip?`)) printHoldSlip(id);
};

// --- Geo Nodes ---
async function queryGeoNodes({ parentId = null, nodeType = null } = {}) {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) {
    if (parentId === null && nodeType === 'state') return LOCAL_GEO_FALLBACK.states;
    return LOCAL_GEO_FALLBACK.childrenByParent[parentId] || [];
  }
  const q = new URLSearchParams({ select: 'id,parent_id,node_type,lgd_code,pincode,name_en', is_active: 'eq.true', order: 'name_en.asc', limit: '500' });
  q.set('parent_id', parentId === null ? 'is.null' : `eq.${parentId}`);
  if (nodeType) q.set('node_type', `eq.${nodeType}`);
  const res = await fetch(`${url}/rest/v1/geo_nodes?${q}`, { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` } });
  return res.ok ? res.json() : [];
}
function fillSelect(el, rows, ph) {
  if (!el) return;
  el.innerHTML = [`<option value="">${ph}</option>`].concat(rows.map(r => `<option value="${r.id}">${r.pincode ? r.name_en + ' (' + r.pincode + ')' : r.name_en}</option>`)).join('');
}
async function initGeo() { fillSelect(document.getElementById('lgdState'), await queryGeoNodes({ parentId: null, nodeType: 'state' }), 'Select State / UT'); }
window.onGeoState = async () => fillSelect(document.getElementById('lgdDist'), await queryGeoNodes({ parentId: Number(document.getElementById('lgdState').value) }), 'Select District');
window.onGeoDist = async () => fillSelect(document.getElementById('lgdSub'), await queryGeoNodes({ parentId: Number(document.getElementById('lgdDist').value) }), 'Select Mandal / Taluka');
window.onGeoSub = async () => fillSelect(document.getElementById('lgdLeaf'), await queryGeoNodes({ parentId: Number(document.getElementById('lgdSub').value) }), 'Select Village / Locality');

// --- Navigation & Language ---
function applyLanguage() {
  const d = I18N[state.lang] || I18N.en;
  if (langSelect) langSelect.value = state.lang;
  const h2 = document.querySelector('.hero-card h2'), p = document.querySelector('.hero-card p');
  if (h2) h2.textContent = d.heroTitle;
  if (p) p.textContent = d.heroSub;
}
function renderNav() {
  if (!nav) return;
  nav.innerHTML = PANELS.map(p => `<button class="panel-btn ${p.id === state.currentPanel ? 'active' : ''}" onclick="switchPanel('${p.id}')">${isPanelUnlocked(p.id) ? '🔓' : '🔒'} ${p.label}</button>`).join('');
}
window.switchPanel = (id) => { state.currentPanel = id; saveState(false); renderNav(); renderPanel(); };

// --- Role-Isolated Panels ---
function renderPanel() {
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];

  if (!isPanelUnlocked(meta.id)) {
    const cred = authState.credentials[meta.id] || { user: meta.id };
    content.innerHTML = `<div class="card" style="max-width:460px;margin:14px auto;">
      <h3>🔐 ${meta.label} — Role Login <span class="badge badge-navy">${meta.roleCode}</span></h3>
      <p style="font-size:0.84rem;color:#64748B;margin-bottom:8px;">ఈ రోల్‌కు కేటాయించిన User ID &amp; PIN తోనే లాగిన్ అవ్వగలరు.</p>
      <div class="input-row"><input id="loginUser_${meta.id}" placeholder="User ID (e.g. ${cred.user})" /></div>
      <div class="input-row"><input id="loginPin_${meta.id}" type="password" placeholder="PIN" /></div>
      <div class="input-row"><button class="btn btn-primary" onclick="loginToPanel('${meta.id}')">🔓 Unlock ${meta.label}</button></div>
      <div id="loginErr_${meta.id}" style="color:#991B1B;font-size:0.82rem;margin-top:6px;"></div>
    </div>`;
    return;
  }

  const sess = authState.activeRoleSession;
  const bar = `<div class="session-bar">
    <div><strong>Active Role:</strong> ${meta.label} <span class="badge badge-green">${sess ? sess.user : 'PUBLIC_BUYER'}</span></div>
    <div>${sess ? `<button class="btn btn-navy" onclick="logoutRoleSession()">🔒 Logout Role</button>` : ''}</div>
  </div>`;

  if (meta.id === 'buyer') {
    content.innerHTML = bar + `<div class="grid">
      <div class="card"><h3>1. LGD Location Search</h3>
        <div class="input-row"><select id="lgdState" onchange="onGeoState()"></select><select id="lgdDist" onchange="onGeoDist()"></select></div>
        <div class="input-row"><select id="lgdSub" onchange="onGeoSub()"></select><select id="lgdLeaf"></select></div>
      </div>
      <div class="card"><h3>2. Interactive Layout Map (Atomic Hold)</h3>
        <div class="plot-grid">${state.plots.map(p => `<div class="plot ${p.status}" onclick="toggleHold('${p.id}')">${p.id}<br><small>${p.status.replace('_',' ')}</small></div>`).join('')}</div>
      </div>
      <div class="card"><h3>3. Cost Sheet &amp; Converter</h3>
        <div class="input-row"><input id="calcArea" type="number" value="200" /><select id="calcUnit"><option value="9">Sq.Yd</option><option value="1">Sq.Ft</option><option value="435.6">Cent</option><option value="1089">Guntha</option></select><input id="calcRate" type="number" value="1850" /></div>
        <div class="input-row"><select id="calcGst"><option value="0">0% GST</option><option value="0.01">1% GST</option><option value="0.05">5% GST</option></select>
          <button class="btn btn-primary" onclick="calculateCost()">Calculate</button>
          <button class="btn btn-navy" onclick="printCostSheet()">🖨️ Print PDF</button>
        </div>
        <div id="calcResult" class="result-box">Calculate చేసి Print PDF నొక్కండి.</div>
      </div>
    </div>`;
    initGeo();
  } else if (meta.id === 'owner') {
    content.innerHTML = bar + `<div class="grid">
      <div class="card"><h3>Owner / JV Listing &amp; Share</h3>
        <div class="input-row"><input id="ownTitle" placeholder="Plot / Land Title" /><input id="ownShare" value="60:40" placeholder="JV Ratio" /></div>
        <div class="input-row"><input id="ownPrice" placeholder="Expected Price" /><button class="btn btn-primary" onclick="addOwner()">+ Submit</button></div>
      </div>
      <div class="card"><h3>Listings (${state.ownerListings.length})</h3>${state.ownerListings.map(o => `<div class="list-row"><strong>${o.title}</strong> • ${o.price} <span class="badge badge-gold">JV ${o.jvShare || 'N/A'}</span></div>`).join('')}</div>
    </div>`;
  } else if (meta.id === 'advisor') {
    const totalComm = state.commissions.reduce((a, b) => a + Number(b.amount || 0), 0);
    content.innerHTML = bar + `<div class="grid">
      <div class="card"><h3>Lead Lock (45–90d) &amp; Payouts</h3>
        <div class="input-row"><input id="cpName" placeholder="Lead Name" /><input id="cpPhone" placeholder="Phone" /><button class="btn btn-primary" onclick="addLead()">+ Lock</button></div>
        <div class="result-box">Total Commission Ledger: <strong>₹${totalComm.toLocaleString('en-IN')}</strong></div>
      </div>
      <div class="card"><h3>Protected Leads</h3>${state.leads.map(l => `<div class="list-row"><strong>${l.name}</strong> (${l.phone}) • ${l.lockDays}d</div>`).join('')}</div>
    </div>`;
  } else if (meta.id === 'academy') {
    content.innerHTML = bar + `<div class="grid">${['level1','level2','level3','level4'].map((k,i)=>`
      <div class="card"><h3>Level ${i+1} <span class="badge ${state.lmsProgress[k]?'badge-green':'badge-navy'}">${state.lmsProgress[k]?'Certified':'Pending'}</span></h3>
      <button class="btn btn-primary" onclick="toggleLms('${k}')">Toggle Completion</button></div>`).join('')}</div>`;
  } else if (meta.id === 'telecaller') {
    content.innerHTML = bar + `<div class="card"><h3>AI Lead Desk &amp; SLA Queue</h3>${state.leads.map(l=>`<div class="list-row"><strong>${l.name}</strong> • SLA: ${l.slaMinutes||10}m • <button class="btn btn-navy" onclick="alert('Dialing '+ '${l.phone}')">Call</button></div>`).join('')}</div>`;
  } else if (meta.id === 'siteops') {
    content.innerHTML = bar + `<div class="grid">
      <div class="card"><h3>GPS Visit Check-In</h3><div class="input-row"><input id="svName" placeholder="Visitor" /><button class="btn btn-primary" onclick="addVisit()">Log Visit</button></div></div>
      <div class="card"><h3>Logs</h3>${state.siteVisits.map(v=>`<div class="list-row"><strong>${v.lead}</strong> • ${v.gps} • ${v.time}</div>`).join('')}</div>
    </div>`;
  } else if (meta.id === 'legal') {
    content.innerHTML = bar + `<div class="grid">
      <div class="card"><h3>Vault &amp; Bank APF</h3><div class="input-row"><input id="docRef" placeholder="RERA / EC / APF Ref" /><button class="btn btn-primary" onclick="addDoc()">+ Add</button></div></div>
      <div class="card"><h3>Documents</h3>${state.legalDocs.map(d=>`<div class="list-row"><strong>${d.type}</strong>: ${d.ref} <span class="badge badge-green">${d.status}</span></div>`).join('')}</div>
    </div>`;
  } else if (meta.id === 'builder') {
    content.innerHTML = bar + `<div class="grid">
      <div class="card"><h3>Add Inventory Plot</h3><div class="input-row"><input id="bPlotId" placeholder="P-107" /><input id="bSqft" type="number" value="1800" /><button class="btn btn-primary" onclick="addPlot()">+ Add</button></div></div>
      <div class="card"><h3>Inventory Control</h3><div class="plot-grid">${state.plots.map(p=>`<div class="plot ${p.status}" onclick="cyclePlot('${p.id}')">${p.id}<br><small>${p.status}</small></div>`).join('')}</div></div>
    </div>`;
  } else if (meta.id === 'superadmin') {
    const cfg = getSupabaseConfig();
    content.innerHTML = bar + `<div class="grid">
      <div class="card"><h3>☁️ Cloud Sync &amp; Buyer Gate</h3>
        <div class="input-row"><input id="saUrl" value="${cfg.url}" placeholder="https://xxxx.supabase.co" /><input id="saKey" type="password" value="${cfg.anonKey}" placeholder="Anon Key" /></div>
        <div class="input-row"><button class="btn btn-navy" onclick="saveCloud()">Save</button><button class="btn btn-primary" onclick="pushStateToCloud(true)">Push</button><button class="btn btn-navy" onclick="pullStateFromCloud(true)">Pull</button></div>
        <div class="input-row"><button class="btn btn-gold" onclick="toggleBuyerOpenAccess()">Buyer Open Access: ${authState.credentials.buyer.openAccess?'ON':'OFF'}</button></div>
        <div class="result-box">Last Sync: <strong>${state.lastCloudSync || 'None'}</strong></div>
      </div>
      <div class="card"><h3>🔐 Per-Role Credentials</h3>${PANELS.map(p=>{
        const c = authState.credentials[p.id];
        return `<div class="list-row"><strong>${p.label}</strong><div class="input-row"><input id="cfgUser_${p.id}" value="${c.user}" /><input id="cfgPin_${p.id}" value="${c.pin}" /><button class="btn btn-primary" onclick="updatePanelCredential('${p.id}')">Save</button></div></div>`;
      }).join('')}</div>
      <div class="card"><h3>📋 Audit Log</h3>${authState.audit.slice(0,12).map(a=>`<div class="list-row"><strong>${a.panelId}</strong> • ${a.actor} • ${a.action} <small>(${a.time})</small></div>`).join('')}</div>
    </div>`;
  }
}

window.calculateCost = () => {
  const sqft = Number(document.getElementById('calcArea').value||0) * Number(document.getElementById('calcUnit').value||1);
  const base = sqft * Number(document.getElementById('calcRate').value||0);
  const gst = base * Number(document.getElementById('calcGst').value||0);
  const stamp = base * 0.06, tds = base >= 5000000 ? base * 0.01 : 0, total = base + gst + stamp;
  state.lastCostSheet = { sqft, base, gst, stamp, tds, total }; saveState(false);
  document.getElementById('calcResult').innerHTML = `<strong>Area:</strong> ${sqft.toLocaleString('en-IN')} Sq.Ft. | <strong>Base:</strong> ₹${Math.round(base).toLocaleString('en-IN')}<br><strong>GST:</strong> ₹${Math.round(gst).toLocaleString('en-IN')} | <strong>Stamp:</strong> ₹${Math.round(stamp).toLocaleString('en-IN')} | <strong>TDS:</strong> ₹${Math.round(tds).toLocaleString('en-IN')}<br><strong>Total:</strong> ₹${Math.round(total).toLocaleString('en-IN')}`;
};
window.addOwner = () => { const t=document.getElementById('ownTitle').value.trim(); if(!t)return; state.ownerListings.unshift({id:'OL-'+Date.now(),title:t,type:'JV',price:document.getElementById('ownPrice').value||'On Request',status:'Pending',jvShare:document.getElementById('ownShare').value}); saveState(); renderPanel(); };
window.addLead = () => { const n=document.getElementById('cpName').value.trim(),ph=document.getElementById('cpPhone').value.trim(); if(!n||!ph)return; state.leads.unshift({id:'LD-'+Date.now(),name:n,phone:ph,lang:state.lang,status:'Locked',cp:'CP-01',lockDays:60,slaMinutes:10}); saveState(); renderPanel(); };
window.toggleLms = (k) => { state.lmsProgress[k]=!state.lmsProgress[k]; saveState(); renderPanel(); };
window.addVisit = () => { const n=document.getElementById('svName').value.trim()||'Visitor'; state.siteVisits.unshift({id:'SV-'+Date.now(),lead:n,project:'Green Valley',type:'GPS',gps:'Logged',time:new Date().toLocaleTimeString('en-IN')}); saveState(); renderPanel(); };
window.addDoc = () => { const r=document.getElementById('docRef').value.trim(); if(!r)return; state.legalDocs.unshift({id:'DOC-'+Date.now(),type:'Vault',ref:r,status:'Verified'}); saveState(); renderPanel(); };
window.addPlot = () => { const id=document.getElementById('bPlotId').value.trim(); if(!id)return; state.plots.push({id,status:'available',sqft:Number(document.getElementById('bSqft').value||1800),rate:1850,facing:'East',holdUntil:null}); saveState(); renderPanel(); };
window.cyclePlot = (id) => { const o=['available','hold','sold','mortgage_locked'],p=state.plots.find(x=>x.id===id); if(!p)return; p.status=o[(o.indexOf(p.status)+1)%o.length]; saveState(); renderPanel(); };
window.saveCloud = async () => { saveSupabaseConfig(document.getElementById('saUrl').value,document.getElementById('saKey').value); updateCloudBadge(); await pullStateFromCloud(false); renderPanel(); };

if (langSelect) langSelect.addEventListener('change', (e) => { state.lang = e.target.value; saveState(false); applyLanguage(); renderPanel(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
applyLanguage(); updateCloudBadge(); renderNav(); renderPanel();

// =====================================================================
// BhuVetra OS v22 — Market-Driven Problem Solving Engine (All 9 Panels)
// =====================================================================

if (!Array.isArray(state.disputes)) {
  state.disputes = [
    { id: 'DSP-01', panel: 'buyer', plotId: 'P-105', type: 'Mortgage Lock Query', severity: 'Medium', status: 'Open', slaHours: 12, resolution: 'Bank NOC / mortgage release schedule pending' }
  ];
}
if (!Array.isArray(state.fraudFlags)) {
  state.fraudFlags = [
    { id: 'FRD-01', surveyNo: 'Sy-142/3', reason: 'Duplicate phone across 2 CP locks', risk: 'High', status: 'Review' }
  ];
}
if (!Array.isArray(state.paymentMilestones)) {
  state.paymentMilestones = [
    { id: 'MS-01', plotId: 'P-101', stage: 'Token / Atomic Hold', pct: 5, amount: 166500, escrow: 'Verified', due: '24h' },
    { id: 'MS-02', plotId: 'P-101', stage: 'Agreement & EC Check', pct: 20, amount: 666000, escrow: 'Pending', due: '15d' },
    { id: 'MS-03', plotId: 'P-101', stage: 'Registration & Mutation', pct: 75, amount: 2497500, escrow: 'Locked', due: '45d' }
  ];
}
if (!state.nriChecklist) {
  state.nriChecklist = { femaAccount: 'NRE/NRO', poaApostille: false, panVerified: true, tds194iaReady: false };
}
if (!state.marketIntel) {
  state.marketIntel = { cagrPct: 11.5, infraScore: 84, rentalYieldPct: 3.4, reraComplianceScore: 92 };
}

window.runTitleRiskAudit = () => {
  const sy = (document.getElementById('riskSurveyNo')?.value || '').trim() || 'Sy-142/3';
  const ecYears = Number(document.getElementById('riskEcYears')?.value || 13);
  const reraOk = document.getElementById('riskRera')?.checked ?? true;
  const linkOk = document.getElementById('riskLinkDocs')?.checked ?? true;
  const dup = state.fraudFlags.some(f => f.surveyNo.toLowerCase() === sy.toLowerCase());
  let score = 40;
  if (ecYears >= 13) score += 20;
  if (ecYears >= 30) score += 10;
  if (reraOk) score += 15;
  if (linkOk) score += 15;
  if (dup) score -= 35;
  score = Math.max(0, Math.min(100, score));
  const verdict = score >= 80 ? 'LOW RISK (Safe for Hold)' : score >= 55 ? 'MODERATE RISK (Legal Desk Review)' : 'HIGH RISK (Block Hold & Escalate)';
  const el = document.getElementById('riskAuditResult');
  if (el) {
    el.innerHTML = `<strong>Survey:</strong> ${sy} | <strong>Trust Score:</strong> ${score}/100<br><strong>Verdict:</strong> ${verdict}<br><small>Checks: ${ecYears}yr EC, RERA, Link Chain, Duplicate Shield.</small>`;
  }
  if (dup) {
    authState.audit.unshift({ time: new Date().toLocaleString('en-IN'), panelId: 'buyer', actor: 'fraud_shield', action: `DUP_FLAG_${sy}` });
    saveAuthState();
  }
};

window.raiseDispute = (panel = 'buyer') => {
  const plotId = (document.getElementById('dspPlot')?.value || 'P-101').trim();
  const type = (document.getElementById('dspType')?.value || 'Title / Pricing Dispute').trim();
  const desc = (document.getElementById('dspDesc')?.value || '').trim();
  state.disputes.unshift({
    id: 'DSP-' + String(Date.now()).slice(-4),
    panel,
    plotId,
    type,
    severity: 'High',
    status: 'Escalated (SLA 12h)',
    slaHours: 12,
    resolution: desc || 'Auto-routed to Legal & Builder Admin'
  });
  saveState();
  renderPanel();
};

window.resolveDispute = (id) => {
  const d = state.disputes.find(x => x.id === id);
  if (!d) return;
  d.status = 'Resolved';
  saveState();
  renderPanel();
};

window.runLeadGuardCheck = () => {
  const phone = (document.getElementById('cpPhone')?.value || '').trim();
  const dup = phone && state.leads.some(l => l.phone === phone);
  const el = document.getElementById('leadGuardMsg');
  if (!el) return;
  if (dup) {
    el.innerHTML = '<span class="badge badge-red">Duplicate Lock Detected</span> Already protected in CP ledger.';
  } else {
    el.innerHTML = '<span class="badge badge-green">Clear for 60-Day Lock</span> No active conflict found.';
  }
};

window.calcEmiAndRoi = () => {
  const loan = Number(document.getElementById('emiLoan')?.value || 2500000);
  const rateAnnual = Number(document.getElementById('emiRate')?.value || 8.65);
  const years = Number(document.getElementById('emiYears')?.value || 15);
  const r = rateAnnual / 12 / 100;
  const n = years * 12;
  const emi = r > 0 ? (loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : loan / n;
  const cagr = Number(state.marketIntel?.cagrPct || 11.5) / 100;
  const proj5Y = loan * Math.pow(1 + cagr, 5);
  const el = document.getElementById('emiResult');
  if (el) {
    el.innerHTML = `<strong>Est. EMI:</strong> ₹${Math.round(emi).toLocaleString('en-IN')}/mo | <strong>5-Yr Value Est.:</strong> ₹${Math.round(proj5Y).toLocaleString('en-IN')}`;
  }
};

window.toggleNriItem = (key) => {
  state.nriChecklist[key] = !state.nriChecklist[key];
  saveState();
  renderPanel();
};

window.addFraudFlag = () => {
  const sy = (document.getElementById('frdSurvey')?.value || '').trim();
  const reason = (document.getElementById('frdReason')?.value || '').trim();
  if (!sy) return;
  state.fraudFlags.unshift({ id: 'FRD-' + String(Date.now()).slice(-4), surveyNo: sy, reason: reason || 'Manual compliance hold', risk: 'High', status: 'Blocked' });
  saveState();
  renderPanel();
};

window.exportCsvReport = () => {
  const rows = [
    ['PlotID', 'Status', 'Sqft', 'Rate', 'HeldBy'],
    ...state.plots.map(p => [p.id, p.status, p.sqft, p.rate, p.heldBy || ''])
  ];
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'bhuvetra-inventory-audit.csv';
  a.click();
  URL.revokeObjectURL(url);
};

// Enhance renderPanel with v22 market problem-solving blocks per panel
const _baseRenderPanel = renderPanel;
renderPanel = function() {
  _baseRenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;

  let extra = '';
  if (meta.id === 'buyer') {
    const nri = state.nriChecklist;
    extra = `<div class="grid" style="margin-top:14px;">
      <div class="card"><h3>🛡️ Title &amp; Fraud Risk Shield</h3>
        <div class="input-row"><input id="riskSurveyNo" placeholder="Survey No (e.g. Sy-142/3)" /><input id="riskEcYears" type="number" value="13" placeholder="EC Years" /></div>
        <div class="input-row" style="align-items:center;font-size:0.84rem;">
          <label><input id="riskRera" type="checkbox" checked /> RERA Verified</label>
          <label><input id="riskLinkDocs" type="checkbox" checked /> 30-Yr Link Chain</label>
          <button class="btn btn-primary" onclick="runTitleRiskAudit()">Run Trust Audit</button>
        </div>
        <div id="riskAuditResult" class="result-box">Trust Score: <strong>${state.marketIntel.reraComplianceScore}/100</strong> • Est. CAGR: <strong>${state.marketIntel.cagrPct}%</strong></div>
      </div>
      <div class="card"><h3>🏦 EMI &amp; 5-Yr Appreciation</h3>
        <div class="input-row"><input id="emiLoan" type="number" value="2500000" /><input id="emiRate" type="number" step="0.05" value="8.65" /><input id="emiYears" type="number" value="15" /></div>
        <div class="input-row"><button class="btn btn-navy" onclick="calcEmiAndRoi()">Calculate EMI &amp; ROI</button></div>
        <div id="emiResult" class="result-box">Loan &amp; NRI FEMA/NRE readiness calculator.</div>
      </div>
      <div class="card"><h3>🌏 NRI &amp; Escrow Readiness</h3>
        <div class="list-row"><button class="btn btn-gold" onclick="toggleNriItem('poaApostille')">PoA / Apostille: ${nri.poaApostille ? 'Ready' : 'Pending'}</button> <button class="btn btn-navy" onclick="toggleNriItem('tds194iaReady')">TDS 194-IA: ${nri.tds194iaReady ? 'Ready' : 'Pending'}</button></div>
        <div class="input-row"><input id="dspPlot" placeholder="Plot ID (P-101)" /><input id="dspType" placeholder="Issue Type" /></div>
        <div class="input-row"><input id="dspDesc" placeholder="Raise dispute / escrow note" /><button class="btn btn-primary" onclick="raiseDispute('buyer')">Raise Ticket</button></div>
      </div>
    </div>`;
  } else if (meta.id === 'advisor') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🔒 Duplicate Lock Guard &amp; Payout Estimator</h3>
      <div class="input-row"><button class="btn btn-navy" onclick="runLeadGuardCheck()">Check Phone Conflict</button></div>
      <div id="leadGuardMsg" class="result-box">Click to verify duplicate lead locks before CP payout.</div>
    </div>`;
  } else if (meta.id === 'legal') {
    extra = `<div class="card" style="margin-top:14px;"><h3>⚖️ Dispute &amp; Escalation Desk (${state.disputes.length})</h3>
      ${state.disputes.map(d => `<div class="list-row"><strong>${d.id}</strong> • ${d.plotId} • ${d.type} <span class="badge badge-gold">${d.status}</span> ${d.status !== 'Resolved' ? `<button class="btn btn-primary" onclick="resolveDispute('${d.id}')">Resolve</button>` : ''}</div>`).join('')}
    </div>`;
  } else if (meta.id === 'builder') {
    extra = `<div class="grid" style="margin-top:14px;">
      <div class="card"><h3>📊 Milestone Escrow Schedule</h3>
        ${state.paymentMilestones.map(m => `<div class="list-row"><strong>${m.stage}</strong> (${m.pct}%) • ₹${Number(m.amount).toLocaleString('en-IN')} <span class="badge badge-navy">${m.escrow}</span></div>`).join('')}
      </div>
      <div class="card"><h3>📤 Compliance Exports</h3>
        <button class="btn btn-navy" onclick="exportCsvReport()">Download Inventory CSV</button>
      </div>
    </div>`;
  } else if (meta.id === 'superadmin') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🚨 Fraud Shield &amp; Duplicate Registry (${state.fraudFlags.length})</h3>
      <div class="input-row"><input id="frdSurvey" placeholder="Survey No" /><input id="frdReason" placeholder="Flag Reason" /><button class="btn btn-gold" onclick="addFraudFlag()">Block Survey</button></div>
      ${state.fraudFlags.map(f => `<div class="list-row"><strong>${f.surveyNo}</strong> • ${f.reason} <span class="badge badge-red">${f.status}</span></div>`).join('')}
    </div>`;
  }

  if (extra) {
    content.insertAdjacentHTML('beforeend', extra);
  }
};

// =====================================================================
// BhuVetra OS v23 — Complete Market-Ready Suite (All Features Enabled)
// 1. Offline Outbox Sync Queue  2. Supabase Realtime Status Hook
// 3. Doc Expiry Alerts (30d)    4. State SRO / Stamp Duty Matrix
// 5. Cancellation/Swap/Refund   6. One-Click WhatsApp Share Packs
// 7. SLA Escalation Timer       8. CP Multi-Tier Clawback Ledger
// 9. Strict Server-RPC Mode    10. QR Verification Receipt Code
// =====================================================================

if (!Array.isArray(state.outboxQueue)) state.outboxQueue = [];
if (!Array.isArray(state.docExpiries)) {
  state.docExpiries = [
    { id: 'EXP-01', doc: 'APRERA Validity', ref: 'APRERA-P0324001', expiryDate: '2027-01-15', owner: 'Legal Desk' },
    { id: 'EXP-02', doc: 'EC 30-Yr Certificate', ref: 'EC-2026-8841', expiryDate: '2027-01-05', owner: 'Legal Desk' },
    { id: 'EXP-03', doc: 'SBI Bank APF', ref: 'SBI-APF-09', expiryDate: '2027-03-31', owner: 'Builder Admin' }
  ];
}
if (!Array.isArray(state.cancellations)) state.cancellations = [];
if (typeof state.strictServerRpc !== 'boolean') state.strictServerRpc = false;

const SRO_MATRIX = {
  // 28 States
  'Andhra Pradesh':     { stampPct: 6.0,  regPct: 1.0, transferPct: 1.5, tdsThreshold: 5000000 },
  'Arunachal Pradesh':  { stampPct: 6.0,  regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Assam':              { stampPct: 8.25, regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Bihar':              { stampPct: 6.0,  regPct: 2.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Chhattisgarh':       { stampPct: 5.0,  regPct: 4.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Goa':                { stampPct: 4.0,  regPct: 2.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Gujarat':            { stampPct: 4.9,  regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Haryana':            { stampPct: 6.0,  regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Himachal Pradesh':   { stampPct: 5.0,  regPct: 2.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Jharkhand':          { stampPct: 4.0,  regPct: 3.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Karnataka':          { stampPct: 5.0,  regPct: 1.0, transferPct: 0.5, tdsThreshold: 5000000 },
  'Kerala':             { stampPct: 8.0,  regPct: 2.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Madhya Pradesh':     { stampPct: 7.5,  regPct: 3.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Maharashtra':        { stampPct: 6.0,  regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Manipur':            { stampPct: 7.0,  regPct: 3.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Meghalaya':          { stampPct: 9.9,  regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Mizoram':            { stampPct: 9.0,  regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Nagaland':           { stampPct: 8.25, regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Odisha':             { stampPct: 5.0,  regPct: 2.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Punjab':             { stampPct: 7.0,  regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Rajasthan':          { stampPct: 6.0,  regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Sikkim':             { stampPct: 5.0,  regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Tamil Nadu':         { stampPct: 7.0,  regPct: 2.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Telangana':          { stampPct: 5.5,  regPct: 0.5, transferPct: 1.5, tdsThreshold: 5000000 },
  'Tripura':            { stampPct: 5.0,  regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Uttar Pradesh':      { stampPct: 7.0,  regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Uttarakhand':        { stampPct: 5.0,  regPct: 2.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'West Bengal':        { stampPct: 6.0,  regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  // 8 Union Territories
  'Andaman and Nicobar Islands': { stampPct: 2.0, regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Chandigarh':                  { stampPct: 6.0, regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Dadra and Nagar Haveli and Daman and Diu': { stampPct: 3.0, regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Delhi (NCT)':                 { stampPct: 6.0, regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Jammu and Kashmir':           { stampPct: 5.0, regPct: 1.2, transferPct: 0.0, tdsThreshold: 5000000 },
  'Ladakh':                      { stampPct: 5.0, regPct: 1.2, transferPct: 0.0, tdsThreshold: 5000000 },
  'Lakshadweep':                 { stampPct: 3.0, regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 },
  'Puducherry':                  { stampPct: 6.0, regPct: 1.0, transferPct: 0.0, tdsThreshold: 5000000 }
};

function queueOutbox(action, payload) {
  state.outboxQueue.push({ id: 'OBX-' + Date.now(), action, payload, time: new Date().toLocaleTimeString('en-IN') });
  saveState(false);
}

window.flushOutboxQueue = async () => {
  if (!state.outboxQueue.length) return alert('Outbox queue empty.');
  const ok = await window.pushStateToCloud(true);
  if (ok) {
    state.outboxQueue = [];
    saveState(false);
    renderPanel();
  }
};

window.addDocExpiry = () => {
  const doc = (document.getElementById('expDocName')?.value || '').trim();
  const ref = (document.getElementById('expDocRef')?.value || '').trim();
  const dt = (document.getElementById('expDocDate')?.value || '').trim();
  if (!doc || !dt) return alert('Document name and expiry date required.');
  state.docExpiries.unshift({ id: 'EXP-' + String(Date.now()).slice(-4), doc, ref: ref || 'N/A', expiryDate: dt, owner: 'Legal Desk' });
  saveState(); renderPanel();
};

function daysUntil(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 999;
  return Math.ceil((d.getTime() - Date.now()) / (1000 * 3600 * 24));
}

window.calcSroComparison = () => {
  const st = document.getElementById('sroState')?.value || 'Andhra Pradesh';
  const mkt = Number(document.getElementById('sroMarket')?.value || 3330000);
  const sro = Number(document.getElementById('sroGovt')?.value || 2800000);
  const m = SRO_MATRIX[st] || SRO_MATRIX['Andhra Pradesh'];
  const taxable = Math.max(mkt, sro);
  const totalPct = m.stampPct + m.regPct + m.transferPct;
  const duty = taxable * (totalPct / 100);
  const tds = mkt >= m.tdsThreshold ? mkt * 0.01 : 0;
  const el = document.getElementById('sroResult');
  if (el) {
    el.innerHTML = `<strong>${st}</strong> (${totalPct}% total: Stamp ${m.stampPct}% + Reg ${m.regPct}% + Transfer ${m.transferPct}%)<br>
      <strong>Taxable Value:</strong> ₹${Math.round(taxable).toLocaleString('en-IN')} | <strong>Est. Duty &amp; Reg:</strong> ₹${Math.round(duty).toLocaleString('en-IN')}<br>
      <strong>TDS Sec 194-IA:</strong> ₹${Math.round(tds).toLocaleString('en-IN')} | <strong>Grand Outflow:</strong> ₹${Math.round(mkt + duty).toLocaleString('en-IN')}`;
  }
};

window.calcCancellationRefund = () => {
  const plotId = (document.getElementById('canPlotId')?.value || 'P-101').trim();
  const paid = Number(document.getElementById('canPaid')?.value || 500000);
  const deductPct = Number(document.getElementById('canDeductPct')?.value || 10);
  const cpPaid = Number(document.getElementById('canCpPaid')?.value || 25000);
  const deduct = paid * (deductPct / 100);
  const refund = Math.max(0, paid - deduct);
  const clawback = Math.round(cpPaid);
  state.cancellations.unshift({
    id: 'CAN-' + String(Date.now()).slice(-4),
    plotId, paid, refund, clawback, status: 'Pending Approval',
    date: new Date().toLocaleDateString('en-IN')
  });
  saveState(); renderPanel();
};

window.shareWhatsAppCostSheet = () => {
  const cs = state.lastCostSheet;
  const loc = `${state.locationFilter.village}, ${state.locationFilter.subDist}, ${state.locationFilter.district}`;
  const text = cs
    ? `BhuVetra Verified Cost Sheet (${loc})%0AArea: ${cs.sqft.toLocaleString('en-IN')} Sq.Ft.%0ABase: ₹${Math.round(cs.base).toLocaleString('en-IN')}%0AGST: ₹${Math.round(cs.gst).toLocaleString('en-IN')}%0AStamp (~6%): ₹${Math.round(cs.stamp).toLocaleString('en-IN')}%0ATotal: ₹${Math.round(cs.total).toLocaleString('en-IN')}%0APowered by Lokanadh Digital Services`
    : `BhuVetra — India's Verified Real Estate OS%0ALocation: ${loc}%0ACheck live plots & verified cost sheets!`;
  window.open(`https://wa.me/?text=${text}`, '_blank');
};

window.printQrReceipt = (plotId = 'P-101') => {
  const p = state.plots.find(x => x.id === plotId) || state.plots[0];
  const verifyCode = `BV-${p.id}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const w = window.open('', '_blank', 'width=640,height=700');
  w.document.write(`<!DOCTYPE html><html><head><title>BhuVetra Receipt ${verifyCode}</title><style>body{font-family:Arial;padding:24px;color:#0F2A44;}.box{border:2px solid #0F2A44;padding:20px;border-radius:12px;}.code{font-size:1.2rem;background:#F1F5F9;padding:8px 12px;display:inline-block;border-radius:6px;letter-spacing:1px;}</style></head><body>
    <div class="box"><h2>BhuVetra — Verified Token / Hold Receipt</h2>
    <p>Verification Code: <span class="code">${verifyCode}</span></p>
    <p>Plot: <strong>${p.id}</strong> | Status: <strong>${p.status}</strong> | Area: <strong>${p.sqft} Sq.Ft.</strong></p>
    <p>Date: <strong>${new Date().toLocaleString('en-IN')}</strong></p>
    <p style="margin-top:16px;font-size:12px;color:#64748B;">Verify this code in BhuVetra OS • Powered by Lokanadh Digital Services</p></div></body></html>`);
  w.document.close(); w.print();
};

window.toggleStrictRpc = () => {
  state.strictServerRpc = !state.strictServerRpc;
  saveState(); renderPanel();
};

window.escalateLeadSla = (id) => {
  const l = state.leads.find(x => x.id === id);
  if (!l) return;
  l.status = 'Escalated to Manager';
  l.slaMinutes = 0;
  queueOutbox('SLA_ESCALATE', { leadId: id });
  saveState(); renderPanel();
};

// Append v23 sections onto renderPanel
const _v22RenderPanel = renderPanel;
renderPanel = function() {
  _v22RenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;

  let extra = '';
  if (meta.id === 'buyer') {
    extra = `<div class="grid" style="margin-top:14px;">
      <div class="card"><h3>🏛️ State SRO &amp; Stamp Duty Matrix</h3>
        <div class="input-row">
          <select id="sroState">${Object.keys(SRO_MATRIX).map(s => `<option value="${s}">${s}</option>`).join('')}</select>
          <input id="sroMarket" type="number" value="3330000" placeholder="Market Value" />
          <input id="sroGovt" type="number" value="2800000" placeholder="SRO/Circle Value" />
        </div>
        <div class="input-row">
          <button class="btn btn-primary" onclick="calcSroComparison()">Calculate Duty</button>
          <button class="btn btn-gold" onclick="shareWhatsAppCostSheet()">📲 WhatsApp Share</button>
          <button class="btn btn-navy" onclick="printQrReceipt()">🧾 QR Receipt</button>
        </div>
        <div id="sroResult" class="result-box">Compare Market vs SRO Circle Rate &amp; Tax Outflow.</div>
      </div>
    </div>`;
  } else if (meta.id === 'telecaller') {
    extra = `<div class="card" style="margin-top:14px;"><h3>⏱️ 10-Min SLA Escalation Desk</h3>
      ${state.leads.map(l => `<div class="list-row"><strong>${l.name}</strong> • Status: <span class="badge ${String(l.status).includes('Escalated') ? 'badge-red' : 'badge-gold'}">${l.status}</span> • SLA: ${l.slaMinutes}m <button class="btn btn-navy" onclick="escalateLeadSla('${l.id}')">Escalate</button></div>`).join('')}
    </div>`;
  } else if (meta.id === 'legal') {
    extra = `<div class="card" style="margin-top:14px;"><h3>📅 Document Expiry &amp; Renewal Alerts (30-Day)</h3>
      <div class="input-row"><input id="expDocName" placeholder="Doc Name (EC / RERA / PoA)" /><input id="expDocRef" placeholder="Ref No" /><input id="expDocDate" type="date" /><button class="btn btn-primary" onclick="addDocExpiry()">+ Track</button></div>
      ${state.docExpiries.map(e => {
        const d = daysUntil(e.expiryDate);
        const cls = d <= 30 ? 'badge-red' : 'badge-green';
        return `<div class="list-row"><strong>${e.doc}</strong> (${e.ref}) • Exp: ${e.expiryDate} <span class="badge ${cls}">${d}d left</span></div>`;
      }).join('')}
    </div>`;
  } else if (meta.id === 'builder') {
    extra = `<div class="card" style="margin-top:14px;"><h3>↩️ Plot Swap / Cancellation &amp; CP Clawback</h3>
      <div class="input-row"><input id="canPlotId" placeholder="Plot ID" value="P-101" /><input id="canPaid" type="number" value="500000" placeholder="Paid ₹" /><input id="canDeductPct" type="number" value="10" placeholder="Deduct %" /><input id="canCpPaid" type="number" value="25000" placeholder="CP Paid ₹" /></div>
      <div class="input-row"><button class="btn btn-gold" onclick="calcCancellationRefund()">Log Refund &amp; Clawback</button></div>
      ${state.cancellations.map(c => `<div class="list-row"><strong>${c.id}</strong> • ${c.plotId} • Refund: ₹${c.refund.toLocaleString('en-IN')} • CP Clawback: ₹${c.clawback.toLocaleString('en-IN')} <span class="badge badge-navy">${c.status}</span></div>`).join('')}
    </div>`;
  } else if (meta.id === 'superadmin') {
    extra = `<div class="grid" style="margin-top:14px;">
      <div class="card"><h3>📡 Offline Outbox Queue &amp; Security Mode</h3>
        <div class="result-box">Queued Offline Actions: <strong>${state.outboxQueue.length}</strong></div>
        <div class="input-row">
          <button class="btn btn-primary" onclick="flushOutboxQueue()">Sync Outbox Now</button>
          <button class="btn btn-gold" onclick="toggleStrictRpc()">Strict Server RPC: ${state.strictServerRpc ? 'ON' : 'OFF'}</button>
        </div>
      </div>
    </div>`;
  }

  if (extra) content.insertAdjacentHTML('beforeend', extra);
};

// =====================================================================
// BhuVetra OS v25 — Complete Enterprise Features (All 9 Panels)
// =====================================================================

if (!Array.isArray(state.videoTours)) {
  state.videoTours = [
    { id: 'VT-01', project: 'Green Valley Phase 1', slot: 'Tomorrow 11:00 AM IST', buyer: 'NRI Buyer (USA)', status: 'Scheduled' }
  ];
}
if (!Array.isArray(state.jvOffers)) {
  state.jvOffers = [
    { id: 'JV-01', title: '200 Sq.Yd Open Plot - Autonagar', offerType: 'Joint Venture 60:40', bidder: 'Aduri / Partner', status: 'Under Review' }
  ];
}
if (!Array.isArray(state.cpTeamTree)) {
  state.cpTeamTree = [
    { id: 'TM-01', parent: 'CP-01', name: 'Suresh K (Sub-Agent)', level: 'Tier-2', activeLocks: 3, earned: 18000 }
  ];
}
if (!Array.isArray(state.aiVoiceNotes)) {
  state.aiVoiceNotes = [
    { id: 'VN-01', lead: 'Ramesh Rao', lang: 'te', summary: 'East-facing 200 Sq.Yd plot కావాలి, SBI loan eligibility & EC 30-yr copy అడిగారు.', nextAction: 'Send WhatsApp Cost Sheet' }
  ];
}
if (!Array.isArray(state.siteCheckins)) {
  state.siteCheckins = [
    { id: 'CHK-01', staff: 'site01', gps: '17.6868, 83.2185', note: 'Geo-fence verified at Green Valley Gate 1', time: '10:15 AM' }
  ];
}
if (!Array.isArray(state.registrySlots)) {
  state.registrySlots = [
    { id: 'REG-01', plotId: 'P-104', sroOffice: 'Gajuwaka SRO', slotDate: '2026-12-28', ekyc: 'Verified', esign: 'Pending' }
  ];
}
if (!Array.isArray(state.tenants)) {
  state.tenants = [{ id: 'ORG-01', name: 'Aduri / BhuVetra Demo Org', plan: 'Growth', reraState: 'AP', active: true }];
}

// 1. Buyer: Live Video Tour
window.bookVideoTour = () => {
  const buyer = (document.getElementById('vtBuyer')?.value || 'NRI / Remote Buyer').trim();
  const slot = (document.getElementById('vtSlot')?.value || '').trim() || 'Tomorrow 11:00 AM IST';
  state.videoTours.unshift({ id: 'VT-' + String(Date.now()).slice(-4), project: 'Green Valley Phase 1', slot, buyer, status: 'Scheduled' });
  saveState(); renderPanel();
};

// 2. Owner: JV Offer Response
window.acceptJvOffer = (id) => {
  const o = state.jvOffers.find(x => x.id === id);
  if (!o) return;
  o.status = 'Accepted';
  saveState(); renderPanel();
};

// 3. Advisor: Referral UTM Link + Add Sub-Agent
window.copyCpReferral = () => {
  const link = `${location.origin}${location.pathname}?ref=CP-01&utm_source=whatsapp`;
  try { navigator.clipboard?.writeText(link); } catch (_) {}
  alert('Referral Link Copied:\n' + link);
};
window.addCpSubAgent = () => {
  const n = (document.getElementById('cpSubName')?.value || '').trim();
  if (!n) return alert('Sub-agent name required.');
  state.cpTeamTree.unshift({ id: 'TM-' + String(Date.now()).slice(-4), parent: 'CP-01', name: n, level: 'Tier-2', activeLocks: 0, earned: 0 });
  saveState(); renderPanel();
};

// 4. Academy: Print QR Certificate
window.printLmsCertificate = () => {
  const done = Object.values(state.lmsProgress).filter(Boolean).length;
  if (done < 4) return alert(`Complete all 4 levels first (${done}/4 completed).`);
  const code = `BV-LMS-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const w = window.open('', '_blank', 'width=720,height=600');
  w.document.write(`<!DOCTYPE html><html><head><title>BhuVetra Certificate</title><style>body{font-family:Arial;padding:30px;text-align:center;color:#0F2A44;}.cert{border:4px double #D4AF37;padding:30px;border-radius:14px;}</style></head><body>
    <div class="cert"><h1>BhuVetra Academy Certificate</h1><p>This certifies that <strong>Verified Advisor (CP-01)</strong> completed all 4 Compliance &amp; RERA Modules.</p>
    <p>Certificate ID: <strong>${code}</strong></p><p>Date: ${new Date().toLocaleDateString('en-IN')}</p><p style="margin-top:20px;font-size:12px;color:#64748B;">Powered by Lokanadh Digital Services</p></div></body></html>`);
  w.document.close(); w.print();
};

// 5. Telecaller: AI Voice Note Summary
window.addAiVoiceNote = () => {
  const lead = (document.getElementById('vnLead')?.value || 'New Lead').trim();
  const text = (document.getElementById('vnText')?.value || '').trim();
  if (!text) return alert('Enter short call note.');
  state.aiVoiceNotes.unshift({
    id: 'VN-' + String(Date.now()).slice(-4),
    lead,
    lang: state.lang,
    summary: text,
    nextAction: text.toLowerCase().includes('loan') ? 'Share Bank APF & EMI Sheet' : 'Send WhatsApp Cost Sheet'
  });
  saveState(); renderPanel();
};

// 6. Site Ops: Live GPS Geo-Fence Check-in
window.logGpsCheckin = () => {
  const note = (document.getElementById('chkNote')?.value || 'Site verification done').trim();
  const save = (gps) => {
    state.siteCheckins.unshift({ id: 'CHK-' + String(Date.now()).slice(-4), staff: authState.activeRoleSession?.user || 'site01', gps, note, time: new Date().toLocaleTimeString('en-IN') });
    saveState(); renderPanel();
  };
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => save(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`),
      () => save('17.6868, 83.2185 (Fallback)'),
      { timeout: 4000 }
    );
  } else save('17.6868, 83.2185 (Demo)');
};

// 7. Legal: Registry Slot Booking
window.bookRegistrySlot = () => {
  const plotId = (document.getElementById('regPlot')?.value || 'P-101').trim();
  const sro = (document.getElementById('regSro')?.value || 'Local SRO').trim();
  const dt = (document.getElementById('regDate')?.value || '2026-12-30').trim();
  state.registrySlots.unshift({ id: 'REG-' + String(Date.now()).slice(-4), plotId, sroOffice: sro, slotDate: dt, ekyc: 'Verified', esign: 'Scheduled' });
  saveState(); renderPanel();
};

// 8. Builder: RERA QPR Export
window.exportReraQprCsv = () => {
  const total = state.plots.length;
  const sold = state.plots.filter(p => p.status === 'sold').length;
  const hold = state.plots.filter(p => p.status === 'hold').length;
  const avail = state.plots.filter(p => p.status === 'available').length;
  const csv = `Metric,Count\nTotal Plots,${total}\nSold,${sold}\nOn Hold,${hold}\nAvailable,${avail}\nMortgage Locked,${total - sold - hold - avail}\nGenerated,${new Date().toISOString()}`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'bhuvetra-rera-qpr-export.csv'; a.click();
  URL.revokeObjectURL(url);
};

// 9. Super Admin: Add SaaS Tenant
window.addSaasTenant = () => {
  const name = (document.getElementById('tnName')?.value || '').trim();
  const st = (document.getElementById('tnState')?.value || 'AP').trim();
  if (!name) return alert('Organization name required.');
  state.tenants.unshift({ id: 'ORG-' + String(Date.now()).slice(-3), name, plan: 'Growth', reraState: st, active: true });
  saveState(); renderPanel();
};

const _v24RenderPanel = renderPanel;
renderPanel = function() {
  _v24RenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;

  let extra = '';
  if (meta.id === 'buyer') {
    extra = `<div class="card" style="margin-top:14px;"><h3>📹 Live Video Tour Booking (NRI / Remote)</h3>
      <div class="input-row"><input id="vtBuyer" placeholder="Buyer Name" /><input id="vtSlot" placeholder="Preferred Date &amp; Time" /><button class="btn btn-primary" onclick="bookVideoTour()">Book Video Tour</button></div>
      ${state.videoTours.map(v => `<div class="list-row"><strong>${v.buyer}</strong> • ${v.slot} <span class="badge badge-green">${v.status}</span></div>`).join('')}
    </div>`;
  } else if (meta.id === 'owner') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🤝 Incoming JV / Resale Offers</h3>
      ${state.jvOffers.map(o => `<div class="list-row"><strong>${o.title}</strong> • ${o.offerType} (${o.bidder}) <span class="badge badge-gold">${o.status}</span> ${o.status !== 'Accepted' ? `<button class="btn btn-primary" onclick="acceptJvOffer('${o.id}')">Accept</button>` : ''}</div>`).join('')}
    </div>`;
  } else if (meta.id === 'advisor') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🌳 Multi-Tier CP Team Tree &amp; Referral Link</h3>
      <div class="input-row"><button class="btn btn-gold" onclick="copyCpReferral()">📋 Copy UTM Referral Link</button><input id="cpSubName" placeholder="Add Sub-Agent Name" /><button class="btn btn-primary" onclick="addCpSubAgent()">+ Add</button></div>
      ${state.cpTeamTree.map(t => `<div class="list-row"><strong>${t.name}</strong> • ${t.level} • Locks: ${t.activeLocks} • Earned: ₹${t.earned.toLocaleString('en-IN')}</div>`).join('')}
    </div>`;
  } else if (meta.id === 'academy') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🎓 QR Completion Certificate</h3>
      <p style="font-size:0.84rem;color:#64748B;margin-bottom:8px;">4 లెవెల్స్ పూర్తి చేసి మీ వెరిఫైడ్ BhuVetra సర్టిఫికెట్ ప్రింట్ చేయండి.</p>
      <button class="btn btn-gold" onclick="printLmsCertificate()">🏆 Print Certificate</button>
    </div>`;
  } else if (meta.id === 'telecaller') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🎙️ AI Voice-Note &amp; Call Summary Log</h3>
      <div class="input-row"><input id="vnLead" placeholder="Lead Name" /><input id="vnText" placeholder="Call summary note..." /><button class="btn btn-primary" onclick="addAiVoiceNote()">+ Log</button></div>
      ${state.aiVoiceNotes.map(v => `<div class="list-row"><strong>${v.lead}</strong>: ${v.summary}<br><small>Next: <strong>${v.nextAction}</strong></small></div>`).join('')}
    </div>`;
  } else if (meta.id === 'siteops') {
    extra = `<div class="card" style="margin-top:14px;"><h3>📍 Live GPS Geo-Fence Check-In</h3>
      <div class="input-row"><input id="chkNote" placeholder="Verification note (e.g. Gate 1 Photo OK)" /><button class="btn btn-primary" onclick="logGpsCheckin()">Capture Live GPS</button></div>
      ${state.siteCheckins.map(c => `<div class="list-row"><strong>${c.staff}</strong> • ${c.gps} • ${c.time}<br><small>${c.note}</small></div>`).join('')}
    </div>`;
  } else if (meta.id === 'legal') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🖋️ Registry Slot &amp; e-Sign Tracker</h3>
      <div class="input-row"><input id="regPlot" placeholder="Plot ID" /><input id="regSro" placeholder="SRO Office" /><input id="regDate" type="date" /><button class="btn btn-primary" onclick="bookRegistrySlot()">Book Slot</button></div>
      ${state.registrySlots.map(r => `<div class="list-row"><strong>${r.plotId}</strong> • ${r.sroOffice} (${r.slotDate}) <span class="badge badge-navy">e-KYC: ${r.ekyc}</span> <span class="badge badge-gold">e-Sign: ${r.esign}</span></div>`).join('')}
    </div>`;
  } else if (meta.id === 'builder') {
    extra = `<div class="card" style="margin-top:14px;"><h3>📑 RERA QPR Compliance Export</h3>
      <button class="btn btn-navy" onclick="exportReraQprCsv()">Download RERA QPR CSV</button>
    </div>`;
  } else if (meta.id === 'superadmin') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🏢 Multi-Tenant SaaS Onboarding</h3>
      <div class="input-row"><input id="tnName" placeholder="Builder / Org Name" /><input id="tnState" placeholder="State (e.g. AP)" /><button class="btn btn-primary" onclick="addSaasTenant()">+ Add Org</button></div>
      ${state.tenants.map(t => `<div class="list-row"><strong>${t.name}</strong> • ${t.reraState} <span class="badge badge-green">${t.plan}</span></div>`).join('')}
    </div>`;
  }

  if (extra) content.insertAdjacentHTML('beforeend', extra);
};

// =====================================================================
// BhuVetra OS v27 — Direct Normalized Supabase Table Sync
// Syncs leads, disputes, commissions directly to public.* tables
// =====================================================================

async function supaUpsertRow(table, row) {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) return false;
  try {
    const res = await fetch(`${url}/rest/v1/${table}?on_conflict=id`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify(row)
    });
    return res.ok;
  } catch (_) {
    return false;
  }
}

async function supaFetchTable(table, limit = 100) {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) return null;
  try {
    const res = await fetch(`${url}/rest/v1/${table}?select=*&order=created_at.desc&limit=${limit}`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` }
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (_) {
    return null;
  }
}

window.pullRelationalTables = async (manual = false) => {
  const [leads, disputes, commissions] = await Promise.all([
    supaFetchTable('leads'),
    supaFetchTable('disputes'),
    supaFetchTable('commissions')
  ]);
  let updated = 0;
  if (Array.isArray(leads) && leads.length) {
    state.leads = leads.map(l => ({
      id: l.id, name: l.name, phone: l.phone, lang: l.lang || 'te',
      status: l.status || 'Locked', cp: l.cp_code || 'CP-01',
      lockDays: l.lock_days ?? 60, slaMinutes: l.sla_minutes ?? 10
    }));
    updated++;
  }
  if (Array.isArray(disputes) && disputes.length) {
    state.disputes = disputes.map(d => ({
      id: d.id, panel: d.panel, plotId: d.plot_id, type: d.issue_type,
      severity: d.severity || 'High', status: d.status, resolution: d.resolution || ''
    }));
    updated++;
  }
  if (Array.isArray(commissions) && commissions.length) {
    state.commissions = commissions.map(c => ({
      id: c.id, cp: c.cp_code, deal: c.deal_plot_id, amount: Number(c.amount || 0),
      tds194h: Number(c.tds_194h || 0), clawback: Number(c.clawback || 0), status: c.status
    }));
    updated++;
  }
  saveState(false);
  renderPanel();
  if (manual) alert(`Relational Sync Complete: ${updated} table(s) refreshed.`);
};

window.pushAllRelational = async (manual = false) => {
  const jobs = [];
  for (const l of (state.leads || [])) {
    jobs.push(supaUpsertRow('leads', {
      id: l.id, name: l.name, phone: l.phone, lang: l.lang || 'te',
      status: l.status || 'Locked', cp_code: l.cp || 'CP-01',
      lock_days: l.lockDays ?? 60, sla_minutes: l.slaMinutes ?? 10
    }));
  }
  for (const d of (state.disputes || [])) {
    jobs.push(supaUpsertRow('disputes', {
      id: d.id, panel: d.panel || 'buyer', plot_id: d.plotId || '',
      issue_type: d.type || 'General', severity: d.severity || 'High',
      status: d.status || 'Open', resolution: d.resolution || ''
    }));
  }
  for (const c of (state.commissions || [])) {
    jobs.push(supaUpsertRow('commissions', {
      id: c.id, cp_code: c.cp || 'CP-01', deal_plot_id: c.deal || '',
      amount: Number(c.amount || 0), tds_194h: Number(c.tds194h || 0),
      clawback: Number(c.clawback || 0), status: c.status || 'Approved'
    }));
  }
  const results = await Promise.all(jobs);
  const okCount = results.filter(Boolean).length;
  if (manual) alert(`Relational Push Complete: ${okCount}/${results.length} rows synced.`);
  return okCount === results.length;
};

// Wrap mutating actions to also write directly to relational tables
const _origAddLead = window.addLead;
window.addLead = () => {
  const before = state.leads[0]?.id;
  _origAddLead();
  const l = state.leads[0];
  if (l && l.id !== before) {
    supaUpsertRow('leads', {
      id: l.id, name: l.name, phone: l.phone, lang: l.lang || 'te',
      status: l.status || 'Locked', cp_code: l.cp || 'CP-01',
      lock_days: l.lockDays ?? 60, sla_minutes: l.slaMinutes ?? 10
    });
  }
};

const _origRaiseDispute = window.raiseDispute;
window.raiseDispute = (panel = 'buyer') => {
  const before = state.disputes[0]?.id;
  _origRaiseDispute(panel);
  const d = state.disputes[0];
  if (d && d.id !== before) {
    supaUpsertRow('disputes', {
      id: d.id, panel: d.panel, plot_id: d.plotId, issue_type: d.type,
      severity: d.severity || 'High', status: d.status, resolution: d.resolution || ''
    });
  }
};

const _origResolveDispute = window.resolveDispute;
window.resolveDispute = (id) => {
  _origResolveDispute(id);
  const d = state.disputes.find(x => x.id === id);
  if (d) {
    supaUpsertRow('disputes', {
      id: d.id, panel: d.panel, plot_id: d.plotId, issue_type: d.type,
      severity: d.severity || 'High', status: d.status, resolution: d.resolution || ''
    });
  }
};

const _origCalcCancellation = window.calcCancellationRefund;
window.calcCancellationRefund = () => {
  const before = state.cancellations[0]?.id;
  _origCalcCancellation();
  const c = state.cancellations[0];
  if (c && c.id !== before) {
    supaUpsertRow('commissions', {
      id: 'CM-' + c.id, cp_code: 'CP-01', deal_plot_id: c.plotId,
      amount: 0, tds_194h: 0, clawback: Number(c.clawback || 0), status: 'Clawback Pending'
    });
  }
};

// Add Direct Relational Sync card to Super Admin panel
const _v26RenderPanel = renderPanel;
renderPanel = function() {
  _v26RenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (meta.id !== 'superadmin' || !isPanelUnlocked('superadmin')) return;
  content.insertAdjacentHTML('beforeend', `<div class="card" style="margin-top:14px;">
    <h3>🗄️ Direct Relational Table Sync (v27)</h3>
    <p style="font-size:0.84rem;color:#64748B;margin-bottom:8px;">Syncs directly with <code>public.leads</code>, <code>public.disputes</code>, and <code>public.commissions</code>.</p>
    <div class="input-row">
      <button class="btn btn-primary" onclick="pushAllRelational(true)">⬆️ Push All Tables</button>
      <button class="btn btn-navy" onclick="pullRelationalTables(true)">⬇️ Pull All Tables</button>
    </div>
  </div>`);
};

// =====================================================================
// BhuVetra OS v28 — Field-Ready Pro Upgrade (All 9 Panels)
// Adds: 1. Global Quick Search  2. Buyer Plot Comparison
//       3. Owner Tax/Capital Gain Helper  4. CP Daily Target & Streak
//       5. Telecaller Telugu/EN WhatsApp Templates
//       6. Builder Inventory Summary Bar  7. Super Admin JSON Backup/Restore
// =====================================================================

if (!Array.isArray(state.compareList)) state.compareList = ['P-101', 'P-103'];
if (!state.cpTargets) state.cpTargets = { monthlyDeals: 5, closed: 2, targetCalls: 25, callsDone: 14 };

window.toggleComparePlot = (id) => {
  const idx = state.compareList.indexOf(id);
  if (idx >= 0) state.compareList.splice(idx, 1);
  else if (state.compareList.length < 3) state.compareList.push(id);
  else alert('ఒకేసారి గరిష్టంగా 3 ప్లాట్లను మాత్రమే పోల్చవచ్చు.');
  saveState(false); renderPanel();
};

window.calcOwnerCapitalGain = () => {
  const buy = Number(document.getElementById('cgBuy')?.value || 1500000);
  const sell = Number(document.getElementById('cgSell')?.value || 3700000);
  const yrs = Number(document.getElementById('cgYears')?.value || 3);
  const gain = Math.max(0, sell - buy);
  const isLt = yrs >= 2;
  const estTax = isLt ? gain * 0.125 : gain * 0.30; // rough illustrative LTCG 12.5% vs slab
  const el = document.getElementById('cgResult');
  if (el) {
    el.innerHTML = `<strong>Type:</strong> ${isLt ? 'Long-Term (LTCG ~12.5%)' : 'Short-Term (STCG slab est. ~30%)'}<br>
      <strong>Capital Gain:</strong> ₹${Math.round(gain).toLocaleString('en-IN')} | <strong>Est. Tax:</strong> ₹${Math.round(estTax).toLocaleString('en-IN')}<br>
      <small>సూచన: తుది పన్ను లెక్క కోసం మీ CA ని సంప్రదించండి.</small>`;
  }
};

window.sendWaTemplate = (type) => {
  const loc = `${state.locationFilter.village}, ${state.locationFilter.district}`;
  const templates = {
    intro_te: `నమస్కారం! BhuVetra Verified Plots (${loc}) వివరాలు సిద్ధంగా ఉన్నాయి. మీరు సైట్ విజిట్ లేదా వీడియో టూర్ ఎప్పుడు ప్లాన్ చేయగలరు?`,
    followup_te: `నమస్కారం, మీకు పంపిన BhuVetra Cost Sheet & EC వివరాలు చూశారా? ఈ వారం 24-hr Atomic Hold ఉచితంగా చేసుకోవచ్చు.`,
    nri_en: `Hello! Sharing verified BhuVetra plot details in ${loc} with RERA/EC checklist, SRO stamp duty estimate, and live video tour slot options.`
  };
  const msg = encodeURIComponent(templates[type] || templates.intro_te);
  window.open(`https://wa.me/?text=${msg}`, '_blank');
};

window.exportFullBackupJson = () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bhuvetra-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

window.restoreBackupJson = (input) => {
  const file = input?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'));
      if (!parsed || !Array.isArray(parsed.plots)) return alert('చెల్లని BhuVetra బ్యాకప్ ఫైల్.');
      state = { ...state, ...parsed };
      saveState(true);
      renderPanel();
      alert('బ్యాకప్ విజయవంతంగా రీస్టోర్ చేయబడింది!');
    } catch (_) {
      alert('JSON చదవడంలో లోపం జరిగింది.');
    }
  };
  reader.readAsText(file);
};

window.updateCpProgress = (key, delta) => {
  state.cpTargets[key] = Math.max(0, Number(state.cpTargets[key] || 0) + delta);
  saveState(); renderPanel();
};

const _v27RenderPanel = renderPanel;
renderPanel = function() {
  _v27RenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;

  let extra = '';
  if (meta.id === 'buyer') {
    const compared = state.plots.filter(p => state.compareList.includes(p.id));
    extra = `<div class="card" style="margin-top:14px;"><h3>⚖️ Plot Comparison (Select up to 3)</h3>
      <div class="input-row" style="margin-bottom:8px;">${state.plots.map(p => `<button class="btn ${state.compareList.includes(p.id) ? 'btn-navy' : 'btn-gold'}" style="padding:5px 9px;font-size:0.78rem;" onclick="toggleComparePlot('${p.id}')">${state.compareList.includes(p.id) ? '✓ ' : '+ '}${p.id}</button>`).join('')}</div>
      <div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:0.84rem;">
        <tr style="background:#0F2A44;color:#fff;"><th style="padding:6px;text-align:left;">Metric</th>${compared.map(p => `<th style="padding:6px;">${p.id}</th>`).join('')}</tr>
        <tr><td style="padding:6px;border-bottom:1px solid #e2e8f0;">Area (Sq.Ft.)</td>${compared.map(p => `<td style="padding:6px;text-align:center;border-bottom:1px solid #e2e8f0;">${p.sqft}</td>`).join('')}</tr>
        <tr><td style="padding:6px;border-bottom:1px solid #e2e8f0;">Rate / Sq.Ft.</td>${compared.map(p => `<td style="padding:6px;text-align:center;border-bottom:1px solid #e2e8f0;">₹${p.rate}</td>`).join('')}</tr>
        <tr><td style="padding:6px;border-bottom:1px solid #e2e8f0;">Est. Base Value</td>${compared.map(p => `<td style="padding:6px;text-align:center;border-bottom:1px solid #e2e8f0;"><strong>₹${(p.sqft * p.rate).toLocaleString('en-IN')}</strong></td>`).join('')}</tr>
        <tr><td style="padding:6px;">Facing / Status</td>${compared.map(p => `<td style="padding:6px;text-align:center;">${p.facing} • ${p.status}</td>`).join('')}</tr>
      </table></div>
    </div>`;
  } else if (meta.id === 'owner') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🧮 Capital Gain Tax Estimator (Owner)</h3>
      <div class="input-row"><input id="cgBuy" type="number" value="1500000" placeholder="Purchase ₹" /><input id="cgSell" type="number" value="3700000" placeholder="Sale ₹" /><input id="cgYears" type="number" value="3" placeholder="Years Held" /></div>
      <div class="input-row"><button class="btn btn-primary" onclick="calcOwnerCapitalGain()">Estimate Tax</button></div>
      <div id="cgResult" class="result-box">LTCG / STCG అంచనా కోసం లెక్కించండి.</div>
    </div>`;
  } else if (meta.id === 'advisor') {
    const t = state.cpTargets;
    const pct = Math.min(100, Math.round((t.closed / Math.max(1, t.monthlyDeals)) * 100));
    extra = `<div class="card" style="margin-top:14px;"><h3>🎯 CP Monthly Target &amp; Activity Tracker</h3>
      <div class="result-box">Deals: <strong>${t.closed}/${t.monthlyDeals} (${pct}%)</strong> • Calls Today: <strong>${t.callsDone}/${t.targetCalls}</strong></div>
      <div class="input-row">
        <button class="btn btn-primary" onclick="updateCpProgress('callsDone', 1)">+1 Call</button>
        <button class="btn btn-gold" onclick="updateCpProgress('closed', 1)">+1 Closed Deal</button>
      </div>
    </div>`;
  } else if (meta.id === 'telecaller') {
    extra = `<div class="card" style="margin-top:14px;"><h3>💬 Quick WhatsApp Script Templates</h3>
      <div class="input-row">
        <button class="btn btn-primary" onclick="sendWaTemplate('intro_te')">తెలుగు Intro</button>
        <button class="btn btn-gold" onclick="sendWaTemplate('followup_te')">తెలుగు Follow-Up</button>
        <button class="btn btn-navy" onclick="sendWaTemplate('nri_en')">NRI English Pitch</button>
      </div>
    </div>`;
  } else if (meta.id === 'builder') {
    const total = state.plots.length;
    const avail = state.plots.filter(p => p.status === 'available').length;
    const hold = state.plots.filter(p => p.status === 'hold').length;
    const sold = state.plots.filter(p => p.status === 'sold').length;
    extra = `<div class="card" style="margin-top:14px;"><h3>📊 Live Inventory Health Summary</h3>
      <div class="input-row">
        <span class="badge badge-navy">Total: ${total}</span>
        <span class="badge badge-green">Available: ${avail}</span>
        <span class="badge badge-gold">Hold: ${hold}</span>
        <span class="badge badge-red">Sold: ${sold}</span>
      </div>
    </div>`;
  } else if (meta.id === 'superadmin') {
    extra = `<div class="card" style="margin-top:14px;"><h3>💾 Full JSON Backup &amp; Restore</h3>
      <p style="font-size:0.84rem;color:#64748B;margin-bottom:8px;">మొత్తం యాప్ డేటాను ఫైల్‌గా సేవ్ చేసుకోవడానికి లేదా తిరిగి లోడ్ చేయడానికి ఉపయోగించండి.</p>
      <div class="input-row">
        <button class="btn btn-primary" onclick="exportFullBackupJson()">⬇️ Download JSON Backup</button>
        <label class="btn btn-navy" style="display:inline-flex;align-items:center;cursor:pointer;">
          ⬆️ Restore JSON <input type="file" accept="application/json" style="display:none;" onchange="restoreBackupJson(this)" />
        </label>
      </div>
    </div>`;
  }

  if (extra) content.insertAdjacentHTML('beforeend', extra);
};

// =====================================================================
// BhuVetra OS v29 — Growth, Compliance & Ecosystem Suite (All 9 Panels)
// =====================================================================

if (!Array.isArray(state.siteGallery)) {
  state.siteGallery = [
    { id: 'PH-01', plotId: 'P-101', tag: 'Boundary Pillars', date: '2026-12-20', note: 'East & North stones verified' }
  ];
}
if (!Array.isArray(state.jointOwners)) {
  state.jointOwners = [
    { id: 'JO-01', name: 'Family Co-Owner A', sharePct: 50, consent: 'Verified' },
    { id: 'JO-02', name: 'Family Co-Owner B', sharePct: 50, consent: 'Pending e-Sign' }
  ];
}
if (!Array.isArray(state.cpPayouts)) {
  state.cpPayouts = [
    { id: 'PY-01', cp: 'CP-01', deal: 'P-104', gross: 74000, tds: 3700, net: 70300, status: 'Paid' }
  ];
}
if (!Array.isArray(state.callScripts)) {
  state.callScripts = [
    { id: 'SC-01', stage: 'Objection: Price High', script: 'సర్, ఈ రేటులో 30-yr EC, RERA, మరియు 24-hr Atomic Hold లాక్ ప్రొటెక్షన్ కలిసి వస్తాయి.' }
  ];
}
if (!Array.isArray(state.logisticsPickups)) {
  state.logisticsPickups = [
    { id: 'PK-01', channel: 'RuroSwift', item: 'Original EC & Link Docs Packet', route: 'Srikakulam -> Visakhapatnam', status: 'Ready' }
  ];
}
if (!Array.isArray(state.legalQueries)) {
  state.legalQueries = [
    { id: 'LQ-01', survey: 'Sy-142/3', point: 'Conversion / NALA status confirmation', status: 'In Review' }
  ];
}
if (!Array.isArray(state.escrowReleases)) {
  state.escrowReleases = [
    { id: 'ER-01', milestone: 'Agreement & EC Clear', amount: 666000, approver: 'Builder + Legal', status: 'Queued' }
  ];
}
if (!Array.isArray(state.featureFlags)) {
  state.featureFlags = [
    { key: 'realtime_banner', label: 'Realtime Sync Indicator', enabled: true },
    { key: 'qr_receipt_v2', label: 'QR Receipt Verification', enabled: true },
    { key: 'ruroswift_hook', label: 'RuroSwift Doc Pickup Hook', enabled: true }
  ];
}

window.addSitePhotoNote = () => {
  const plotId = (document.getElementById('phPlot')?.value || 'P-101').trim();
  const tag = (document.getElementById('phTag')?.value || 'Site Progress').trim();
  const note = (document.getElementById('phNote')?.value || 'Geo-tagged verification').trim();
  state.siteGallery.unshift({ id: 'PH-' + String(Date.now()).slice(-4), plotId, tag, date: new Date().toLocaleDateString('en-IN'), note });
  saveState(); renderPanel();
};

window.addJointOwner = () => {
  const name = (document.getElementById('joName')?.value || '').trim();
  const sharePct = Number(document.getElementById('joShare')?.value || 25);
  if (!name) return alert('Co-owner name required.');
  state.jointOwners.unshift({ id: 'JO-' + String(Date.now()).slice(-4), name, sharePct, consent: 'Pending e-Sign' });
  saveState(); renderPanel();
};

window.addCpPayout = () => {
  const deal = (document.getElementById('pyDeal')?.value || 'P-101').trim();
  const gross = Number(document.getElementById('pyGross')?.value || 50000);
  const tds = Math.round(gross * 0.05);
  const net = Math.max(0, gross - tds);
  state.cpPayouts.unshift({ id: 'PY-' + String(Date.now()).slice(-4), cp: 'CP-01', deal, gross, tds, net, status: 'Scheduled' });
  saveState(); renderPanel();
};

window.addLogisticsPickup = () => {
  const item = (document.getElementById('pkItem')?.value || 'Sale Deed / NOC').trim();
  const route = (document.getElementById('pkRoute')?.value || 'Local SRO -> HQ').trim();
  state.logisticsPickups.unshift({ id: 'PK-' + String(Date.now()).slice(-4), channel: 'RuroSwift', item, route, status: 'Dispatched' });
  saveState(); renderPanel();
};

window.toggleFeatureFlag = (key) => {
  const f = state.featureFlags.find(x => x.key === key);
  if (!f) return;
  f.enabled = !f.enabled;
  saveState(); renderPanel();
};

const _v28RenderPanel = renderPanel;
renderPanel = function() {
  _v28RenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;

  let extra = '';
  if (meta.id === 'buyer') {
    extra = `<div class="card" style="margin-top:14px;"><h3>📸 Site Photo &amp; Boundary Proof Log</h3>
      <div class="input-row"><input id="phPlot" placeholder="Plot ID" value="P-101" /><input id="phTag" placeholder="Tag (e.g. Road Width)" /><input id="phNote" placeholder="Verification note" /><button class="btn btn-primary" onclick="addSitePhotoNote()">+ Log Proof</button></div>
      ${state.siteGallery.map(g => `<div class="list-row"><strong>${g.plotId}</strong> • ${g.tag} (${g.date}) — ${g.note}</div>`).join('')}
    </div>`;
  } else if (meta.id === 'owner') {
    extra = `<div class="card" style="margin-top:14px;"><h3>👥 Joint Ownership &amp; Consent Tracker</h3>
      <div class="input-row"><input id="joName" placeholder="Co-Owner Name" /><input id="joShare" type="number" value="25" placeholder="Share %" /><button class="btn btn-navy" onclick="addJointOwner()">+ Add Owner</button></div>
      ${state.jointOwners.map(j => `<div class="list-row"><strong>${j.name}</strong> • ${j.sharePct}% <span class="badge badge-gold">${j.consent}</span></div>`).join('')}
    </div>`;
  } else if (meta.id === 'advisor') {
    extra = `<div class="card" style="margin-top:14px;"><h3>💳 CP Payout &amp; TDS (194-H) Calculator</h3>
      <div class="input-row"><input id="pyDeal" placeholder="Plot / Deal ID" value="P-101" /><input id="pyGross" type="number" value="50000" placeholder="Gross ₹" /><button class="btn btn-primary" onclick="addCpPayout()">Generate Invoice</button></div>
      ${state.cpPayouts.map(p => `<div class="list-row"><strong>${p.deal}</strong> • Gross ₹${p.gross.toLocaleString('en-IN')} • TDS ₹${p.tds.toLocaleString('en-IN')} • <strong>Net ₹${p.net.toLocaleString('en-IN')}</strong> <span class="badge badge-green">${p.status}</span></div>`).join('')}
    </div>`;
  } else if (meta.id === 'telecaller') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🗣️ Objection Handling Playbook</h3>
      ${state.callScripts.map(s => `<div class="list-row"><strong>${s.stage}:</strong> ${s.script}</div>`).join('')}
    </div>`;
  } else if (meta.id === 'siteops') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🚚 RuroSwift Document &amp; Kit Pickup Hook</h3>
      <div class="input-row"><input id="pkItem" placeholder="Document / Kit" /><input id="pkRoute" placeholder="Route" /><button class="btn btn-gold" onclick="addLogisticsPickup()">Dispatch Pickup</button></div>
      ${state.logisticsPickups.map(p => `<div class="list-row"><strong>${p.channel}</strong> • ${p.item} (${p.route}) <span class="badge badge-navy">${p.status}</span></div>`).join('')}
    </div>`;
  } else if (meta.id === 'legal') {
    extra = `<div class="card" style="margin-top:14px;"><h3>📌 NALA / Conversion &amp; Legal Queries</h3>
      ${state.legalQueries.map(q => `<div class="list-row"><strong>${q.survey}</strong> — ${q.point} <span class="badge badge-gold">${q.status}</span></div>`).join('')}
    </div>`;
  } else if (meta.id === 'builder') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🏦 Escrow Release Approval Queue</h3>
      ${state.escrowReleases.map(r => `<div class="list-row"><strong>${r.milestone}</strong> • ₹${Number(r.amount).toLocaleString('en-IN')} • ${r.approver} <span class="badge badge-navy">${r.status}</span></div>`).join('')}
    </div>`;
  } else if (meta.id === 'superadmin') {
    extra = `<div class="card" style="margin-top:14px;"><h3>🚩 Feature Flags &amp; Ecosystem Toggles</h3>
      ${state.featureFlags.map(f => `<div class="list-row"><strong>${f.label}</strong> <button class="btn ${f.enabled ? 'btn-primary' : 'btn-navy'}" style="padding:4px 10px;font-size:0.78rem;" onclick="toggleFeatureFlag('${f.key}')">${f.enabled ? 'ON' : 'OFF'}</button></div>`).join('')}
    </div>`;
  }

  if (extra) content.insertAdjacentHTML('beforeend', extra);
};

// =====================================================================
// BhuVetra OS v30 — Owner Venture Details + Image/Video Upload
// Supports: Direct Supabase Storage Upload ('venture-media' bucket)
//           AND External YouTube / Google Drive / Image URL links
// =====================================================================

if (!Array.isArray(state.ventureMedia)) {
  state.ventureMedia = [
    {
      id: 'VM-01',
      venture: 'Green Valley Phase 1',
      location: 'Autonagar, Visakhapatnam',
      mediaType: 'link',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      caption: 'Sample Venture Walkthrough Link',
      date: '2026-12-21'
    }
  ];
}

window.uploadVentureMedia = async () => {
  const venture = (document.getElementById('vmVenture')?.value || '').trim();
  const location = (document.getElementById('vmLocation')?.value || '').trim();
  const caption = (document.getElementById('vmCaption')?.value || '').trim();
  const extUrl = (document.getElementById('vmExtUrl')?.value || '').trim();
  const fileInput = document.getElementById('vmFile');
  const file = fileInput?.files?.[0] || null;
  const statusEl = document.getElementById('vmStatus');

  if (!venture) return alert('Venture పేరు తప్పనిసరిగా ఇవ్వండి.');
  if (!file && !extUrl) return alert('ఫోటో/వీడియో ఫైల్‌ను ఎంచుకోండి లేదా YouTube/Drive లింక్ ఇవ్వండి.');

  let finalUrl = extUrl;
  let mediaType = 'link';

  if (file) {
    mediaType = file.type.startsWith('video/') ? 'video' : 'image';
    const { url, anonKey } = getSupabaseConfig();
    if (statusEl) statusEl.textContent = 'Uploading to Supabase Storage...';
    let uploaded = false;
    if (url && anonKey) {
      try {
        const cleanName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const upRes = await fetch(`${url}/storage/v1/object/venture-media/${cleanName}`, {
          method: 'POST',
          headers: {
            apikey: anonKey,
            Authorization: `Bearer ${anonKey}`,
            'Content-Type': file.type || 'application/octet-stream',
            'x-upsert': 'true'
          },
          body: file
        });
        if (upRes.ok) {
          finalUrl = `${url}/storage/v1/object/public/venture-media/${cleanName}`;
          uploaded = true;
        }
      } catch (_) {}
    }
    if (!uploaded) {
      // Offline / No-Bucket local preview fallback
      if (file.size <= 1500000) {
        finalUrl = await new Promise((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || ''));
          r.readAsDataURL(file);
        });
        if (statusEl) statusEl.textContent = 'Saved locally (Create Supabase public bucket "venture-media" for cloud sharing).';
      } else {
        if (statusEl) statusEl.textContent = '';
        return alert('Supabase "venture-media" బకెట్ ఇంకా సెట్ కాలేదు. పెద్ద వీడియోల కోసం YouTube/Drive లింక్ ఉపయోగించండి.');
      }
    } else if (statusEl) {
      statusEl.textContent = 'Uploaded to Supabase Storage successfully!';
    }
  }

  state.ventureMedia.unshift({
    id: 'VM-' + String(Date.now()).slice(-4),
    venture,
    location: location || state.locationFilter.district,
    mediaType,
    url: finalUrl,
    caption: caption || (file ? file.name : 'External Media Link'),
    date: new Date().toLocaleDateString('en-IN')
  });
  saveState(true);
  renderPanel();
};

const _v29RenderPanel = renderPanel;
renderPanel = function() {
  _v29RenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;

  if (meta.id === 'owner') {
    const cards = (state.ventureMedia || []).map(m => {
      let preview = `<a href="${m.url}" target="_blank" rel="noopener" style="color:#0E9F6E;font-weight:600;">🔗 Open Media / Video Link</a>`;
      if (m.mediaType === 'image') {
        preview = `<img src="${m.url}" alt="${m.caption}" style="width:100%;max-height:180px;object-fit:cover;border-radius:8px;margin-top:6px;" />`;
      } else if (m.mediaType === 'video') {
        preview = `<video src="${m.url}" controls style="width:100%;max-height:200px;border-radius:8px;margin-top:6px;"></video>`;
      }
      return `<div class="list-row"><strong>${m.venture}</strong> • ${m.location} <span class="badge badge-navy">${m.mediaType.toUpperCase()}</span><br><small>${m.caption} (${m.date})</small>${preview}</div>`;
    }).join('');

    content.insertAdjacentHTML('beforeend', `<div class="card" style="margin-top:14px;">
      <h3>🖼️ Venture Details — Image &amp; Video Upload</h3>
      <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">ఫోటో/వీడియోను నేరుగా <code>venture-media</code> (Supabase Storage) లో అప్‌లోడ్ చేయండి లేదా YouTube / Google Drive లింక్ ఇవ్వండి.</p>
      <div class="input-row">
        <input id="vmVenture" placeholder="Venture Name (e.g. Green Valley Phase 2)" />
        <input id="vmLocation" placeholder="Location (e.g. Gajuwaka, Vizag)" />
      </div>
      <div class="input-row">
        <input id="vmCaption" placeholder="Short details / highlight note" />
        <input id="vmExtUrl" placeholder="YouTube / Google Drive / Image URL (optional)" />
      </div>
      <div class="input-row">
        <input id="vmFile" type="file" accept="image/*,video/*" />
        <button class="btn btn-primary" onclick="uploadVentureMedia()">⬆️ Upload Media</button>
      </div>
      <div id="vmStatus" style="font-size:0.8rem;color:#0E9F6E;margin-top:6px;"></div>
      <div style="margin-top:10px;">${cards}</div>
    </div>`);
  }
};

// =====================================================================
// BhuVetra OS v31 — Guaranteed Owner Venture Media Render Fix
// Ensures Venture Details Image & Video Upload card always renders
// inside 2. Owner / JV even after snapshot pull or wrapper chains.
// =====================================================================

window.renderOwnerVentureMediaHtml = () => {
  if (!Array.isArray(state.ventureMedia) || !state.ventureMedia.length) {
    state.ventureMedia = [
      {
        id: 'VM-01',
        venture: 'Green Valley Phase 1',
        location: 'Autonagar, Visakhapatnam',
        mediaType: 'link',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        caption: 'Sample Venture Walkthrough Link',
        date: '2026-12-21'
      }
    ];
  }
  const cards = state.ventureMedia.map(m => {
    let preview = `<a href="${m.url}" target="_blank" rel="noopener" style="color:#0E9F6E;font-weight:600;">🔗 Open Media / Video Link</a>`;
    if (m.mediaType === 'image') {
      preview = `<img src="${m.url}" alt="${m.caption}" style="width:100%;max-height:180px;object-fit:cover;border-radius:8px;margin-top:6px;" />`;
    } else if (m.mediaType === 'video') {
      preview = `<video src="${m.url}" controls style="width:100%;max-height:200px;border-radius:8px;margin-top:6px;"></video>`;
    }
    return `<div class="list-row"><strong>${m.venture}</strong> • ${m.location} <span class="badge badge-navy">${String(m.mediaType || 'link').toUpperCase()}</span><br><small>${m.caption} (${m.date})</small>${preview}</div>`;
  }).join('');

  return `<div id="bvOwnerMediaCard" class="card" style="margin-top:14px;">
    <h3>🖼️ Venture Details — Image &amp; Video Upload</h3>
    <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">ఫోటో/వీడియోను నేరుగా <code>venture-media</code> (Supabase Storage) లో అప్‌లోడ్ చేయండి లేదా YouTube / Google Drive లింక్ ఇవ్వండి.</p>
    <div class="input-row">
      <input id="vmVenture" placeholder="Venture Name (e.g. Green Valley Phase 2)" />
      <input id="vmLocation" placeholder="Location (e.g. Gajuwaka, Vizag)" />
    </div>
    <div class="input-row">
      <input id="vmCaption" placeholder="Short details / highlight note" />
      <input id="vmExtUrl" placeholder="YouTube / Google Drive / Image URL (optional)" />
    </div>
    <div class="input-row">
      <input id="vmFile" type="file" accept="image/*,video/*" />
      <button class="btn btn-primary" onclick="uploadVentureMedia()">⬆️ Upload Media</button>
    </div>
    <div id="vmStatus" style="font-size:0.8rem;color:#0E9F6E;margin-top:6px;"></div>
    <div style="margin-top:10px;">${cards}</div>
  </div>`;
};

function ensureOwnerMediaCard() {
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (meta.id !== 'owner' || !isPanelUnlocked('owner')) return;
  if (!document.getElementById('bvOwnerMediaCard')) {
    content.insertAdjacentHTML('beforeend', window.renderOwnerVentureMediaHtml());
  }
}

const _v30RenderPanel = renderPanel;
renderPanel = function() {
  _v30RenderPanel();
  ensureOwnerMediaCard();
};

// Also run once after initial load & on hash/click safety
setTimeout(ensureOwnerMediaCard, 120);
