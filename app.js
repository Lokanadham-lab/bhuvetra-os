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

// =====================================================================
// BhuVetra OS v32 — Read-Only Venture Media Gallery in Buyer / NRI App
// Displays Owner-uploaded images, videos, and links inside Panel 1
// =====================================================================

window.renderBuyerVentureMediaHtml = () => {
  const list = Array.isArray(state.ventureMedia) && state.ventureMedia.length
    ? state.ventureMedia
    : [{
        id: 'VM-01',
        venture: 'Green Valley Phase 1',
        location: 'Autonagar, Visakhapatnam',
        mediaType: 'link',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        caption: 'Sample Venture Walkthrough Link',
        date: '2026-12-21'
      }];

  const cards = list.map(m => {
    let preview = `<a href="${m.url}" target="_blank" rel="noopener" style="color:#0E9F6E;font-weight:600;display:inline-block;margin-top:6px;">🔗 Open Video / Media Link</a>`;
    if (m.mediaType === 'image') {
      preview = `<img src="${m.url}" alt="${m.caption || m.venture}" style="width:100%;max-height:200px;object-fit:cover;border-radius:8px;margin-top:6px;" />`;
    } else if (m.mediaType === 'video') {
      preview = `<video src="${m.url}" controls style="width:100%;max-height:220px;border-radius:8px;margin-top:6px;"></video>`;
    }
    return `<div class="list-row">
      <strong>${m.venture}</strong> • ${m.location || ''} <span class="badge badge-navy">${String(m.mediaType || 'link').toUpperCase()}</span><br>
      <small>${m.caption || ''} (${m.date || ''})</small><br>${preview}
    </div>`;
  }).join('');

  return `<div id="bvBuyerMediaCard" class="card" style="margin-top:14px;">
    <h3>🎬 Verified Venture Media Gallery (Read-Only)</h3>
    <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">ఓనర్లు అప్‌లోడ్ చేసిన లేఅవుట్ ఫోటోలు, సైట్ వీడియోలు మరియు YouTube/Drive లింకులను ఇక్కడ నేరుగా చూడవచ్చు.</p>
    ${cards}
  </div>`;
};

function ensureBuyerMediaCard() {
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (meta.id !== 'buyer' || !isPanelUnlocked('buyer')) return;
  if (!document.getElementById('bvBuyerMediaCard')) {
    content.insertAdjacentHTML('beforeend', window.renderBuyerVentureMediaHtml());
  }
}

const _v31RenderPanel = renderPanel;
renderPanel = function() {
  _v31RenderPanel();
  ensureBuyerMediaCard();
};

setTimeout(ensureBuyerMediaCard, 150);

// =====================================================================
// BhuVetra OS v33 — Customer Marketplace Hub:
// Verified Companies Directory + About Us + Contact Us & Callback Desk
// + Shortlist/Favorites + FAQ + Terms/Privacy Policy Modal
// =====================================================================

if (!Array.isArray(state.companyDirectory)) {
  state.companyDirectory = [
    {
      id: 'CMP-01',
      name: 'BhuVetra Verified Realty',
      category: 'Verified Aggregator & OS',
      rera: 'APRERA-P0324001',
      city: 'Visakhapatnam & Pan-India',
      phone: '+91 90000 00000',
      email: 'support@bhuvetra.in',
      projects: 12,
      verified: true
    },
    {
      id: 'CMP-02',
      name: 'Aduri Infra & Developers',
      category: 'Builder / Developer',
      rera: 'RERA-REG-AP-2026',
      city: 'Visakhapatnam / Vijayawada / Hyderabad',
      phone: '+91 90000 00001',
      email: 'info@aduri-demo.in',
      projects: 6,
      verified: true
    },
    {
      id: 'CMP-03',
      name: 'Lokanadha Sarvabhouma Estates',
      category: 'Channel Partner & Facilitation',
      rera: 'MSME-UDYAM-VERIFIED',
      city: 'Visakhapatnam / Srikakulam',
      phone: '+91 90000 00002',
      email: 'lokanadhasarvabhouma@bhuvetra.in',
      projects: 4,
      verified: true
    }
  ];
}

if (!Array.isArray(state.callbackRequests)) {
  state.callbackRequests = [];
}
if (!Array.isArray(state.savedPlots)) {
  state.savedPlots = [];
}

window.toggleSavePlot = (id) => {
  const idx = state.savedPlots.indexOf(id);
  if (idx >= 0) state.savedPlots.splice(idx, 1);
  else state.savedPlots.push(id);
  saveState(false);
  renderPanel();
};

window.submitCallbackRequest = () => {
  const name = (document.getElementById('cuName')?.value || '').trim();
  const phone = (document.getElementById('cuPhone')?.value || '').trim();
  const topic = (document.getElementById('cuTopic')?.value || 'Plot Inquiry').trim();
  const msg = (document.getElementById('cuMsg')?.value || '').trim();
  if (!name || !phone) return alert('పేరు మరియు ఫోన్ నంబర్ తప్పనిసరి.');
  state.callbackRequests.unshift({
    id: 'CB-' + String(Date.now()).slice(-4),
    name, phone, topic, msg,
    status: 'Requested',
    time: new Date().toLocaleString('en-IN')
  });
  // Also sync as a lead in main leads queue
  state.leads.unshift({
    id: 'LD-' + String(Date.now()).slice(-4),
    name, phone, lang: state.lang, status: 'Callback (' + topic + ')',
    cp: 'DIRECT_WEB', lockDays: 30, slaMinutes: 10
  });
  saveState(true);
  renderPanel();
  alert('మీ కాల్‌బ్యాక్ రిక్వెస్ట్ నమోదు చేయబడింది! మా టీమ్ 10 నిమిషాల్లో సంప్రదిస్తుంది.');
};

window.showBhuvetraPolicy = (type) => {
  const title = type === 'privacy' ? 'Privacy Policy — BhuVetra OS' : 'Terms & RERA Disclaimer';
  const body = type === 'privacy'
    ? 'మీ ఫోన్ నంబర్ మరియు ప్రాపర్టీ విచారణ వివరాలు సురక్షితంగా భద్రపరచబడతాయి. అనుమతి లేకుండా మూడవ పక్షాలకు షేర్ చేయబడవు. ఏ సమయంలోనైనా మీ డేటా తొలగింపును కోరవచ్చు.'
    : 'BhuVetra OS అనేది రియల్ ఎస్టేట్ వెరిఫికేషన్ మరియు డీల్ మేనేజ్‌మెంట్ ప్లాట్‌ఫామ్. తుది కొనుగోలుకు ముందు ఒరిజినల్ లింక్ డాక్యుమెంట్లు, EC మరియు RERA రికార్డులను మీ న్యాయవాదితో నిర్ధారించుకోండి.';
  alert(`${title}

${body}`);
};

window.renderBuyerMarketplaceExtrasHtml = () => {
  const companies = (state.companyDirectory || []).map(c => `
    <div class="list-row">
      <strong>${c.name}</strong> ${c.verified ? '<span class="badge badge-green">✓ Verified</span>' : ''}<br>
      <small>${c.category} • ${c.city} • RERA/ID: <strong>${c.rera}</strong></small><br>
      <small>Projects: ${c.projects} • 📞 ${c.phone} • ✉️ ${c.email}</small>
      <div class="input-row" style="margin-top:6px;">
        <a class="btn btn-navy" style="text-decoration:none;font-size:0.78rem;padding:5px 10px;" href="tel:${c.phone.replace(/\s+/g,'')}">📞 Call</a>
        <a class="btn btn-primary" style="text-decoration:none;font-size:0.78rem;padding:5px 10px;" href="mailto:${c.email}">✉️ Email</a>
      </div>
    </div>`).join('');

  const favBadges = (state.plots || []).map(p => {
    const saved = (state.savedPlots || []).includes(p.id);
    return `<button class="btn ${saved ? 'btn-gold' : 'btn-navy'}" style="padding:5px 9px;font-size:0.78rem;" onclick="toggleSavePlot('${p.id}')">${saved ? '★ Saved ' : '☆ Save '}${p.id}</button>`;
  }).join('');

  return `
  <div id="bvBuyerMarketplaceHub" style="margin-top:14px;">
    <div class="grid">
      <div class="card">
        <h3>🏢 Verified Companies &amp; Partners (${(state.companyDirectory || []).length})</h3>
        <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">BhuVetra తో అనుసంధానమైన వెరిఫైడ్ బిల్డర్లు, డెవలపర్లు మరియు ఛానల్ పార్ట్‌నర్లు.</p>
        ${companies}
      </div>

      <div class="card">
        <h3>⭐ My Shortlist / Saved Plots (${(state.savedPlots || []).length})</h3>
        <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">మీకు నచ్చిన ప్లాట్లను బుక్‌మార్క్ చేసి, తర్వాత సులభంగా పోల్చుకోండి.</p>
        <div class="input-row">${favBadges}</div>
        <div class="result-box" style="margin-top:10px;">
          Saved: <strong>${(state.savedPlots || []).length ? state.savedPlots.join(', ') : 'None yet'}</strong>
        </div>
      </div>
    </div>

    <div class="grid" style="margin-top:14px;">
      <div class="card">
        <h3>ℹ️ About BhuVetra OS</h3>
        <p style="font-size:0.85rem;line-height:1.6;color:#334155;">
          <strong>BhuVetra</strong> అనేది భారతదేశపు రియల్ ఎస్టేట్ లావాదేవీలను పారదర్శకంగా, సురక్షితంగా మార్చే
          <strong>9 రోల్-ఐసోలేటెడ్ ఆపరేటింగ్ సిస్టమ్</strong>. 30-Yr EC, RERA చెక్‌లిస్ట్, 24-గంటల ఆటోమిక్ హోల్డ్,
          36 రాష్ట్రాల/UTల SRO స్టాంప్ డ్యూటీ మ్యాట్రిక్స్ మరియు NRI వీడియో టూర్ వంటి ఫీచర్లు ఒకేచోట అందుబాటులో ఉంటాయి.
        </p>
        <div class="result-box">
          <strong>Powered by:</strong> Lokanadh Digital Services • Visakhapatnam, Andhra Pradesh • Pan-India
        </div>
        <div class="input-row">
          <button class="btn btn-navy" onclick="showBhuvetraPolicy('privacy')">🔒 Privacy Policy</button>
          <button class="btn btn-gold" onclick="showBhuvetraPolicy('terms')">📄 Terms &amp; RERA Disclaimer</button>
        </div>
      </div>

      <div class="card">
        <h3>📞 Contact Us &amp; Instant Callback</h3>
        <div class="input-row">
          <input id="cuName" placeholder="మీ పేరు (Your Name)" />
          <input id="cuPhone" placeholder="ఫోన్ నంబర్ (Mobile)" />
        </div>
        <div class="input-row">
          <select id="cuTopic">
            <option>Plot / Venture Inquiry</option>
            <option>Site Visit / Video Tour</option>
            <option>Legal / EC / Loan Help</option>
            <option>Builder / CP Partnership</option>
          </select>
          <input id="cuMsg" placeholder="మీ సందేశం (Optional)" />
        </div>
        <div class="input-row">
          <button class="btn btn-primary" onclick="submitCallbackRequest()">📩 Request Callback</button>
          <a class="btn btn-gold" style="text-decoration:none;display:inline-flex;align-items:center;" href="https://wa.me/917013094050?text=Hello%20BhuVetra%20Team%2C%20I%20would%20like%20details%20on%20verified%20plots." target="_blank" rel="noopener">💬 WhatsApp Support</a>
        </div>
        <div class="list-row" style="margin-top:8px;border:none;">
          <small>Recent Callback Requests: <strong>${(state.callbackRequests || []).length}</strong></small>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top:14px;">
      <h3>❓ Frequently Asked Questions (FAQ)</h3>
      <div class="list-row"><strong>1. 24-Hr Atomic Hold అంటే ఏమిటి?</strong><br><small>మీరు ఎంచుకున్న ప్లాట్ 24 గంటల పాటు మీ పేరుపై లాక్ చేయబడుతుంది — ఆ సమయంలో వేరొకరు బుక్ చేయలేరు.</small></div>
      <div class="list-row"><strong>2. NRI లు ఆన్‌లైన్ నుండి ఎలా చూడగలరు?</strong><br><small>Live Video Tour బుక్ చేసి, Verified Venture Media Gallery లో ఫోటోలు/వీడియోలు చూసి, NRI PoA &amp; TDS చెక్‌లిస్ట్ పొందవచ్చు.</small></div>
      <div class="list-row" style="border:none;"><strong>3. ఏజెంట్ / బిల్డర్ వెరిఫికేషన్ ఎలా జరుగుతుంది?</strong><br><small>ప్రతి కంపెనీ/ఛానల్ పార్ట్‌నర్ యొక్క RERA లేదా MSME/ID వివరాలు Verified Companies జాబితాలో ప్రదర్శించబడతాయి.</small></div>
    </div>
  </div>`;
};

function ensureBuyerMarketplaceHub() {
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (meta.id !== 'buyer' || !isPanelUnlocked('buyer')) return;
  if (!document.getElementById('bvBuyerMarketplaceHub')) {
    content.insertAdjacentHTML('beforeend', window.renderBuyerMarketplaceExtrasHtml());
  }
}

const _v32RenderPanel = renderPanel;
renderPanel = function() {
  _v32RenderPanel();
  ensureBuyerMarketplaceHub();
};

setTimeout(ensureBuyerMarketplaceHub, 180);

// =====================================================================
// BhuVetra OS v34 — Universal Property Types Marketplace
// Categories: Open Plots, Flats/Apartments, Villas, Independent Houses,
//             Commercial Properties, Farm Lands, Rental Properties
// =====================================================================

const PROP_CATEGORIES = [
  { id: 'all',         label: 'All Properties' },
  { id: 'plots',       label: 'Open Plots' },
  { id: 'apartments',  label: 'Flats / Apartments' },
  { id: 'villas',      label: 'Villas' },
  { id: 'independent', label: 'Independent Houses' },
  { id: 'commercial',  label: 'Commercial' },
  { id: 'farmlands',   label: 'Farm Lands' },
  { id: 'rentals',     label: 'Rental Properties' }
];

if (!Array.isArray(state.universalProps)) {
  state.universalProps = [
    { id: 'PR-101', cat: 'plots',       title: '200 Sq.Yd HMDA/VMRDA Open Plot', loc: 'Autonagar, Visakhapatnam', area: '200 Sq.Yd', price: '₹37,00,000', tag: 'East • Atomic Hold', status: 'Verified' },
    { id: 'PR-102', cat: 'apartments',  title: '3BHK Gated Community Flat',      loc: 'Madhurawada, Visakhapatnam', area: '1,650 Sq.Ft', price: '₹72,00,000', tag: 'RERA • Bank APF', status: 'Verified' },
    { id: 'PR-103', cat: 'villas',      title: '4BHK Triplex Luxury Villa',      loc: 'Anandapuram, Visakhapatnam', area: '3,200 Sq.Ft', price: '₹1.85 Cr', tag: 'Gated • Clubhouse', status: 'Verified' },
    { id: 'PR-104', cat: 'independent', title: '2BHK Independent House (100 Sq.Yd)', loc: 'Gajuwaka, Visakhapatnam', area: '1,100 Sq.Ft', price: '₹48,00,000', tag: 'Ready to Move', status: 'Verified' },
    { id: 'PR-105', cat: 'commercial',  title: 'Main Road Retail Shop / Office', loc: 'MVP Colony, Visakhapatnam', area: '850 Sq.Ft', price: '₹95,00,000', tag: 'High Yield ~6.5%', status: 'Verified' },
    { id: 'PR-106', cat: 'farmlands',   title: '2 Acres Mango Orchard & Farm Land', loc: 'Saravakota, Srikakulam', area: '2 Acres', price: '₹54,00,000', tag: 'Clear Title • Drip', status: 'Verified' },
    { id: 'PR-107', cat: 'rentals',     title: '2BHK Semi-Furnished Flat (Rent)', loc: 'Kurmannapalem, Visakhapatnam', area: '1,050 Sq.Ft', price: '₹14,000 / mo', tag: 'Family • Immediate', status: 'Available' }
  ];
}
if (!state.propCatFilter) state.propCatFilter = 'all';

window.setPropCatFilter = (catId) => {
  state.propCatFilter = catId;
  saveState(false);
  renderPanel();
};

window.addUniversalProperty = () => {
  const cat = document.getElementById('upCat')?.value || 'plots';
  const title = (document.getElementById('upTitle')?.value || '').trim();
  const loc = (document.getElementById('upLoc')?.value || '').trim();
  const area = (document.getElementById('upArea')?.value || '').trim();
  const price = (document.getElementById('upPrice')?.value || '').trim();
  const tag = (document.getElementById('upTag')?.value || 'Verified Listing').trim();
  if (!title || !price) return alert('ప్రాపర్టీ టైటిల్ మరియు ధర తప్పనిసరి.');
  state.universalProps.unshift({
    id: 'PR-' + String(Date.now()).slice(-4),
    cat, title,
    loc: loc || state.locationFilter.district,
    area: area || 'Custom',
    price, tag, status: 'Verified'
  });
  saveState(true);
  renderPanel();
};

window.renderUniversalPropsHtml = (allowAdd = false) => {
  const activeCat = state.propCatFilter || 'all';
  const filtered = activeCat === 'all'
    ? (state.universalProps || [])
    : (state.universalProps || []).filter(x => x.cat === activeCat);

  const pills = PROP_CATEGORIES.map(c =>
    `<button class="btn ${activeCat === c.id ? 'btn-navy' : 'btn-gold'}" style="padding:5px 10px;font-size:0.78rem;" onclick="setPropCatFilter('${c.id}')">${c.label}</button>`
  ).join('');

  const rows = filtered.length
    ? filtered.map(p => {
        const catObj = PROP_CATEGORIES.find(c => c.id === p.cat) || { label: p.cat };
        return `<div class="list-row">
          <strong>${p.title}</strong> <span class="badge badge-navy">${catObj.label}</span> <span class="badge badge-green">${p.status}</span><br>
          <small>📍 ${p.loc} • 📐 ${p.area} • 💰 <strong>${p.price}</strong> • ${p.tag}</small>
        </div>`;
      }).join('')
    : '<div class="list-row"><small>ఈ క్యాటగిరీలో ఇంకా ప్రాపర్టీలు లేవు.</small></div>';

  const addForm = allowAdd ? `
    <div style="border-top:1px solid #E2E8F0;padding-top:10px;margin-top:10px;">
      <strong style="font-size:0.86rem;color:#0F2A44;">+ Add Any Property Type</strong>
      <div class="input-row">
        <select id="upCat">${PROP_CATEGORIES.filter(c => c.id !== 'all').map(c => `<option value="${c.id}">${c.label}</option>`).join('')}</select>
        <input id="upTitle" placeholder="Property Title (e.g. 3BHK Flat / Shop / Farm Land)" />
      </div>
      <div class="input-row">
        <input id="upLoc" placeholder="Location" />
        <input id="upArea" placeholder="Area (Sq.Ft / Sq.Yd / Acres)" />
      </div>
      <div class="input-row">
        <input id="upPrice" placeholder="Price or Monthly Rent (e.g. ₹65L or ₹15k/mo)" />
        <input id="upTag" placeholder="Highlight (e.g. RERA, Ready, Corner)" />
        <button class="btn btn-primary" onclick="addUniversalProperty()">+ Add</button>
      </div>
    </div>` : '';

  return `<div id="bvUniversalPropsCard" class="card" style="margin-top:14px;">
    <h3>🏘️ Universal Property Marketplace (Plots • Flats • Villas • Houses • Commercial • Farm • Rentals)</h3>
    <div class="input-row" style="margin-bottom:8px;">${pills}</div>
    ${rows}
    ${addForm}
  </div>`;
};

function ensureUniversalPropsCard() {
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;
  if (meta.id === 'buyer' || meta.id === 'owner' || meta.id === 'builder') {
    if (!document.getElementById('bvUniversalPropsCard')) {
      const allowAdd = (meta.id === 'owner' || meta.id === 'builder');
      content.insertAdjacentHTML('beforeend', window.renderUniversalPropsHtml(allowAdd));
    }
  }
}

const _v33RenderPanel = renderPanel;
renderPanel = function() {
  _v33RenderPanel();
  ensureUniversalPropsCard();
};

setTimeout(ensureUniversalPropsCard, 200);

// =====================================================================
// BhuVetra OS v35 — Per-Property Enquiry Button & Instant Lead Capture
// Adds "📩 Enquiry" and "💬 WhatsApp" buttons to every Universal Property
// =====================================================================

window.enquireUniversalProperty = (propId) => {
  const p = (state.universalProps || []).find(x => x.id === propId);
  if (!p) return;
  const buyerName = (prompt(`${p.title} గురించి విచారణ — మీ పేరు:`, '') || '').trim();
  if (!buyerName) return;
  const buyerPhone = (prompt('మీ ఫోన్ నంబర్ (Mobile):', '') || '').trim();
  if (!buyerPhone) return alert('ఫోన్ నంబర్ తప్పనిసరి.');

  const lead = {
    id: 'LD-' + String(Date.now()).slice(-4),
    name: buyerName,
    phone: buyerPhone,
    lang: state.lang || 'te',
    status: `Enquiry: ${p.id} (${p.cat})`,
    cp: 'DIRECT_PROP',
    lockDays: 30,
    slaMinutes: 10
  };
  state.leads.unshift(lead);
  state.callbackRequests = Array.isArray(state.callbackRequests) ? state.callbackRequests : [];
  state.callbackRequests.unshift({
    id: 'CB-' + String(Date.now()).slice(-4),
    name: buyerName,
    phone: buyerPhone,
    topic: `Property Enquiry (${p.title})`,
    msg: `${p.loc} • ${p.area} • ${p.price}`,
    status: 'Requested',
    time: new Date().toLocaleString('en-IN')
  });
  saveState(true);
  if (typeof supaUpsertRow === 'function') {
    supaUpsertRow('leads', {
      id: lead.id, name: lead.name, phone: lead.phone, lang: lead.lang,
      status: lead.status, cp_code: lead.cp, lock_days: lead.lockDays, sla_minutes: lead.slaMinutes
    });
  }
  alert(`మీ విచారణ నమోదైంది! (${p.title})
మా టీమ్ త్వరలో ${buyerPhone} కు సంప్రదిస్తుంది.`);
  renderPanel();
};

window.renderUniversalPropsHtml = (allowAdd = false) => {
  const activeCat = state.propCatFilter || 'all';
  const filtered = activeCat === 'all'
    ? (state.universalProps || [])
    : (state.universalProps || []).filter(x => x.cat === activeCat);

  const pills = PROP_CATEGORIES.map(c =>
    `<button class="btn ${activeCat === c.id ? 'btn-navy' : 'btn-gold'}" style="padding:5px 10px;font-size:0.78rem;" onclick="setPropCatFilter('${c.id}')">${c.label}</button>`
  ).join('');

  const rows = filtered.length
    ? filtered.map(p => {
        const catObj = PROP_CATEGORIES.find(c => c.id === p.cat) || { label: p.cat };
        const waText = encodeURIComponent(`నమస్కారం! BhuVetra లోని ఈ ప్రాపర్టీ వివరాలు కావాలి: ${p.title} (${p.loc}, ${p.area}, ${p.price}) [ID: ${p.id}]`);
        return `<div class="list-row">
          <strong>${p.title}</strong> <span class="badge badge-navy">${catObj.label}</span> <span class="badge badge-green">${p.status}</span><br>
          <small>📍 ${p.loc} • 📐 ${p.area} • 💰 <strong>${p.price}</strong> • ${p.tag}</small>
          <div class="input-row" style="margin-top:6px;">
            <button class="btn btn-primary" style="padding:5px 10px;font-size:0.78rem;" onclick="enquireUniversalProperty('${p.id}')">📩 Enquiry</button>
            <a class="btn btn-gold" style="text-decoration:none;padding:5px 10px;font-size:0.78rem;display:inline-flex;align-items:center;" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener">💬 WhatsApp</a>
          </div>
        </div>`;
      }).join('')
    : '<div class="list-row"><small>ఈ క్యాటగిరీలో ఇంకా ప్రాపర్టీలు లేవు.</small></div>';

  const addForm = allowAdd ? `
    <div style="border-top:1px solid #E2E8F0;padding-top:10px;margin-top:10px;">
      <strong style="font-size:0.86rem;color:#0F2A44;">+ Add Any Property Type</strong>
      <div class="input-row">
        <select id="upCat">${PROP_CATEGORIES.filter(c => c.id !== 'all').map(c => `<option value="${c.id}">${c.label}</option>`).join('')}</select>
        <input id="upTitle" placeholder="Property Title (e.g. 3BHK Flat / Shop / Farm Land)" />
      </div>
      <div class="input-row">
        <input id="upLoc" placeholder="Location" />
        <input id="upArea" placeholder="Area (Sq.Ft / Sq.Yd / Acres)" />
      </div>
      <div class="input-row">
        <input id="upPrice" placeholder="Price or Monthly Rent (e.g. ₹65L or ₹15k/mo)" />
        <input id="upTag" placeholder="Highlight (e.g. RERA, Ready, Corner)" />
        <button class="btn btn-primary" onclick="addUniversalProperty()">+ Add</button>
      </div>
    </div>` : '';

  return `<div id="bvUniversalPropsCard" class="card" style="margin-top:14px;">
    <h3>🏘️ Universal Property Marketplace (Plots • Flats • Villas • Houses • Commercial • Farm • Rentals)</h3>
    <div class="input-row" style="margin-bottom:8px;">${pills}</div>
    ${rows}
    ${addForm}
  </div>`;
};

// =====================================================================
// BhuVetra OS v36 — Complete Real Estate Problem-Solver Suite
// Adds:
// 1. Official Govt Portal Verification Hub (AP/TS/Pan-India EC, MeeBhoomi, RERA, VMRDA/DTCP)
// 2. Site Due-Diligence Checklist (Buyer / Legal / Site Ops)
// 3. Rental & Lease Agreement Estimator (Deposit, Escalation, Stamp Duty)
// 4. Global Instant Search across Universal Properties
// 5. Complete Commission & Brokerage Rule Reference (Direct vs Resale vs Rental)
// =====================================================================

if (!state.dueDiligence) {
  state.dueDiligence = {
    ec30yr: false,
    linkDocs30yr: false,
    adangal1B: false,
    lpReraMatch: false,
    fmbBoundary: false,
    roadWidthMatch: false,
    mortgageNoc: false,
    nalaConversion: false
  };
}

if (typeof state.propSearchQuery !== 'string') state.propSearchQuery = '';

window.toggleDueDiligence = (key) => {
  state.dueDiligence[key] = !state.dueDiligence[key];
  saveState(false);
  renderPanel();
};

window.setPropSearchQuery = (val) => {
  state.propSearchQuery = String(val || '').trim();
  saveState(false);
  renderPanel();
};

window.calcRentalEstimate = () => {
  const rent = Number(document.getElementById('rentMonthly')?.value || 15000);
  const depMonths = Number(document.getElementById('rentDepMonths')?.value || 2);
  const escPct = Number(document.getElementById('rentEscPct')?.value || 5);
  const yrs = Number(document.getElementById('rentYears')?.value || 3);
  const deposit = rent * depMonths;
  let totalRent = 0;
  let cur = rent;
  for (let i = 1; i <= yrs; i++) {
    totalRent += cur * 12;
    cur = Math.round(cur * (1 + escPct / 100));
  }
  const el = document.getElementById('rentResult');
  if (el) {
    el.innerHTML = `<strong>Security Deposit:</strong> ₹${deposit.toLocaleString('en-IN')} (${depMonths} months)<br>
      <strong>Est. ${yrs}-Year Total Rent (with ${escPct}% annual escalation):</strong> ₹${totalRent.toLocaleString('en-IN')}<br>
      <strong>Year ${yrs} Monthly Rent:</strong> ₹${Math.round(rent * Math.pow(1 + escPct / 100, yrs - 1)).toLocaleString('en-IN')}/mo`;
  }
};

window.renderCompleteRealEstateSuiteHtml = () => {
  const dd = state.dueDiligence || {};
  const items = [
    ['ec30yr', '30-Year Encumbrance Certificate (EC) verified on IGRS'],
    ['linkDocs30yr', '30-Year Link Documents chain (no missing transfers)'],
    ['adangal1B', 'Adangal / Pahani / 1B Record matches seller name (MeeBhoomi)'],
    ['lpReraMatch', 'VMRDA / DTCP / HMDA LP Number & RERA Registration verified'],
    ['fmbBoundary', 'FMB / Survey Sketch & physical boundary pillars match'],
    ['roadWidthMatch', 'Approach road width matches layout master plan'],
    ['mortgageNoc', 'Bank Mortgage / APF Release NOC checked (if applicable)'],
    ['nalaConversion', 'NALA / Land-Use Conversion checked (no FTL / Govt Assigned land)']
  ];
  const doneCount = items.filter(([k]) => dd[k]).length;
  const pct = Math.round((doneCount / items.length) * 100);

  return `<div id="bvV36Suite" style="margin-top:14px;">
    <div class="grid">
      <div class="card">
        <h3>🏛️ Official Govt Verification Portals (Quick Links)</h3>
        <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">కొనుగోలుకు ముందు నేరుగా అధికారిక ప్రభుత్వ పోర్టల్స్‌లో తనిఖీ చేసుకోండి:</p>
        <div class="list-row"><strong>AP IGRS (EC &amp; Market Value):</strong> <a href="https://registration.ap.gov.in/" target="_blank" rel="noopener" style="color:#0E9F6E;font-weight:600;">registration.ap.gov.in</a></div>
        <div class="list-row"><strong>AP MeeBhoomi (Adangal / 1B / FMB):</strong> <a href="https://meebhoomi.ap.gov.in/" target="_blank" rel="noopener" style="color:#0E9F6E;font-weight:600;">meebhoomi.ap.gov.in</a></div>
        <div class="list-row"><strong>AP RERA (Project Verification):</strong> <a href="https://rera.ap.gov.in/" target="_blank" rel="noopener" style="color:#0E9F6E;font-weight:600;">rera.ap.gov.in</a></div>
        <div class="list-row"><strong>TS Dharani / IGRS:</strong> <a href="https://registration.telangana.gov.in/" target="_blank" rel="noopener" style="color:#0E9F6E;font-weight:600;">registration.telangana.gov.in</a></div>
        <div class="list-row" style="border:none;"><strong>TS RERA:</strong> <a href="https://rera.telangana.gov.in/" target="_blank" rel="noopener" style="color:#0E9F6E;font-weight:600;">rera.telangana.gov.in</a></div>
      </div>

      <div class="card">
        <h3>✅ Buyer Legal Due-Diligence Checklist (${doneCount}/${items.length} • ${pct}%)</h3>
        <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">ప్రతి డాక్యుమెంట్ తనిఖీ పూర్తయ్యాక టిక్ చేయండి:</p>
        ${items.map(([k, label]) => `
          <div class="list-row" style="padding:5px 0;">
            <label style="cursor:pointer;display:flex;align-items:center;gap:8px;">
              <input type="checkbox" ${dd[k] ? 'checked' : ''} onchange="toggleDueDiligence('${k}')" />
              <span style="font-size:0.83rem;">${label}</span>
            </label>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="grid" style="margin-top:14px;">
      <div class="card">
        <h3>🏠 Rental &amp; Lease Agreement Estimator</h3>
        <div class="input-row">
          <input id="rentMonthly" type="number" value="15000" placeholder="Monthly Rent ₹" />
          <input id="rentDepMonths" type="number" value="2" placeholder="Deposit Months" />
        </div>
        <div class="input-row">
          <input id="rentEscPct" type="number" value="5" placeholder="Annual Hike %" />
          <input id="rentYears" type="number" value="3" placeholder="Years" />
          <button class="btn btn-primary" onclick="calcRentalEstimate()">Calculate</button>
        </div>
        <div id="rentResult" class="result-box">అద్దె, సెక్యూరిటీ డిపాజిట్ మరియు వార్షిక పెంపు అంచనా.</div>
      </div>

      <div class="card">
        <h3>💼 Standard Brokerage Reference</h3>
        <div class="list-row"><strong>Direct Primary Sales (Plots/Flats/Villas):</strong> 2% – 5% (typically paid by Builder/Developer)</div>
        <div class="list-row"><strong>Resale Properties:</strong> 1% – 2% (buyer/seller side as agreed)</div>
        <div class="list-row" style="border:none;"><strong>Rental / Lease Deals:</strong> Typically 1 month rent (or agreed fee)</div>
      </div>
    </div>
  </div>`;
};

function ensureV36Suite() {
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;
  if (meta.id === 'buyer' || meta.id === 'legal') {
    if (!document.getElementById('bvV36Suite')) {
      content.insertAdjacentHTML('beforeend', window.renderCompleteRealEstateSuiteHtml());
    }
  }
}

const _v35RenderPanel = renderPanel;
renderPanel = function() {
  _v35RenderPanel();
  ensureV36Suite();
};

setTimeout(ensureV36Suite, 220);

// =====================================================================
// BhuVetra OS v37 — Complete Real Estate Knowledge Base + Buyer Need
// Analysis & Match Engine + Revenue/Monetization Model + All-Panel Ops
// =====================================================================

const BV_KNOWLEDGE_BASE = [
  {
    code: 'KB-01',
    category: 'Legal & Title',
    title: '30-Yr EC, Link Chain & Mother Deed',
    summary: 'ఎప్పుడూ కనీసం 13–30 ఏళ్ల Encumbrance Certificate, అసలు Sale/Gift/Partition లింక్ డాక్యుమెంట్లు, మరియు కుటుంబ వారసత్వ పత్రాలను తనిఖీ చేయాలి.'
  },
  {
    code: 'KB-02',
    category: 'Land Records',
    title: 'Adangal / 1B / Pahani / FMB',
    summary: 'గ్రామీణ/మెట్టు భూముల కోసం MeeBhoomi/IGRS రికార్డులలో సర్వే నంబర్, విస్తీర్ణం (ఎకరాలు/సెంట్లు), మరియు హద్దుల FMB స్కెచ్ సరిపోలుతున్నాయా చూడాలి.'
  },
  {
    code: 'KB-03',
    category: 'Approvals',
    title: 'RERA, VMRDA / DTCP / HMDA & NALA',
    summary: 'LP నంబర్, RERA రిజిస్ట్రేషన్, మరియు వ్యవసాయ భూమిని వ్యవసాయేతర అవసరాలకు మార్చే NALA కన్వర్షన్ ఆర్డర్ తప్పనిసరిగా ఉండాలి.'
  },
  {
    code: 'KB-04',
    category: 'Taxation',
    title: 'Stamp Duty, Registration, TDS 194-IA & 194-H',
    summary: 'రాష్ట్ర SRO స్టాంప్ డ్యూటీ/రిజిస్ట్రేషన్ ఛార్జీలు, ₹50 లక్షలకు మించిన ఆస్తులపై 1% TDS (194-IA), మరియు CP కమీషన్లపై TDS (194-H) లెక్కించాలి.'
  },
  {
    code: 'KB-05',
    category: 'NRI Desk',
    title: 'FEMA, NRE/NRO Escrow & Apostille PoA',
    summary: 'NRI కొనుగోలుదారులు NRE/NRO ఖాతాల ద్వారా చెల్లింపులు చేయాలి; రిజిస్ట్రేషన్ కోసం Apostille/Consularized Power of Attorney అవసరం.'
  },
  {
    code: 'KB-06',
    category: 'Financing',
    title: 'Bank APF, LTV, CIBIL & EMI Planning',
    summary: 'సాధారణంగా నెలవారీ EMI ఆదాయంలో 40%–50% మించకుండా ఉంచుకోవాలి; SBI/HDFC/ICICI APF ఉన్న ప్రాజెక్టులలో లోన్ వేగంగా క్లియర్ అవుతుంది.'
  },
  {
    code: 'KB-07',
    category: 'Commercial & Rental',
    title: 'Cap Rate, Gross Yield & Lease Lock-In',
    summary: 'కమర్షియల్ ఆస్తులలో Rental Yield & Lock-in Period ముఖ్యం; రెంటల్ అగ్రిమెంట్లలో 5%–10% వార్షిక పెంపు, సెక్యూరిటీ డిపాజిట్ నిబంధనలు స్పష్టంగా ఉండాలి.'
  },
  {
    code: 'KB-08',
    category: 'Risk & Fraud',
    title: 'Atomic Hold, Duplicate Lock & Clawback',
    summary: 'ఒకే ప్లాట్‌పై డబుల్ బుకింగ్ రాకుండా Atomic Hold, CP లీడ్ రక్షణ కోసం Lock Guard, మరియు క్యాన్సిలేషన్లలో Clawback నియమాలు పాటించాలి.'
  }
];

const BV_REVENUE_STREAMS = [
  { stream: '1. Builder SaaS / Project License', model: 'నెలవారీ లేదా ప్రాజెక్ట్-వారీ ఫీజు', target: 'Builders & Developers' },
  { stream: '2. Transaction / Facilitation Fee', model: 'క్లోజ్ అయిన డీల్‌పై 0.5% – 2% (లేదా ఫ్లాట్ ఫీ)', target: 'Primary / Resale / JV' },
  { stream: '3. CP OS Seat & Lead Lock Plan', model: 'ఛానల్ పార్ట్‌నర్ టీమ్‌లకు నెలవారీ/వార్షిక ప్లాన్', target: 'CPs & Broker Networks' },
  { stream: '4. Featured Venture / Media Boost', model: 'Buyer Gallery లో టాప్ ప్లేస్‌మెంట్ & వీడియో షోకేస్', target: 'Owners & Builders' },
  { stream: '5. Legal / Verification Desk Pack', model: 'EC, Title Checklist, Video Tour & Documentation', target: 'Buyers & NRIs' },
  { stream: '6. Rental Listing & Tenant Match', model: 'నెలవారీ అద్దెలో ఫెసిలిటేషన్ ఫీజు', target: 'Owners & Tenants' }
];

if (!state.buyerNeedProfile) {
  state.buyerNeedProfile = {
    goal: 'investment',
    budgetLakh: 60,
    preferredCat: 'plots',
    horizonYrs: 5,
    needLoan: true,
    isNri: false
  };
}
if (typeof state.kbSearch !== 'string') state.kbSearch = '';

window.updateBuyerNeed = (field, value) => {
  if (field === 'budgetLakh' || field === 'horizonYrs') {
    state.buyerNeedProfile[field] = Number(value || 0);
  } else if (field === 'needLoan' || field === 'isNri') {
    state.buyerNeedProfile[field] = Boolean(value);
  } else {
    state.buyerNeedProfile[field] = value;
  }
  saveState(false);
  renderPanel();
};

function parsePriceToLakhs(priceStr) {
  const s = String(priceStr || '').toLowerCase().replace(/,/g, '');
  const crMatch = s.match(/([\d.]+)\s*cr/);
  if (crMatch) return parseFloat(crMatch[1]) * 100;
  const kMatch = s.match(/([\d.]+)\s*k/);
  if (kMatch) return (parseFloat(kMatch[1]) * 1000) / 100000;
  const numMatch = s.match(/([\d.]+)/);
  if (numMatch) {
    const v = parseFloat(numMatch[1]);
    return v > 10000 ? v / 100000 : v;
  }
  return 50;
}

window.renderBuyerNeedMatchHtml = () => {
  const n = state.buyerNeedProfile;
  const props = Array.isArray(state.universalProps) ? state.universalProps : [];
  const scored = props.map(p => {
    let score = 50;
    const reasons = [];
    if (n.preferredCat === 'all' || p.cat === n.preferredCat) {
      score += 25;
      reasons.push('Category Match');
    }
    const priceL = parsePriceToLakhs(p.price);
    if (p.cat === 'rentals') {
      if (n.goal === 'rental') { score += 20; reasons.push('Rental Goal'); }
    } else {
      const diffPct = Math.abs(priceL - n.budgetLakh) / Math.max(1, n.budgetLakh);
      if (priceL <= n.budgetLakh * 1.15) { score += 15; reasons.push('Within Budget'); }
      else if (diffPct < 0.5) { score += 5; reasons.push('Near Budget'); }
    }
    if (n.isNri && (p.cat === 'plots' || p.cat === 'villas' || p.cat === 'apartments')) {
      score += 5;
      reasons.push('NRI Friendly');
    }
    return { ...p, score: Math.min(99, score), reasons };
  }).sort((a, b) => b.score - a.score).slice(0, 3);

  const emiEst = n.needLoan ? Math.round((n.budgetLakh * 0.75 * 100000) * 0.0095) : 0;

  return `<div id="bvBuyerNeedEngine" class="card" style="margin-top:14px;">
    <h3>🎯 Smart Buyer Need Analysis &amp; Property Match Engine</h3>
    <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">కొనుగోలుదారుడి లక్ష్యం, బడ్జెట్, మరియు అవసరాన్ని బట్టి సరిపోయే ప్రాపర్టీలను ఆటోమేటిక్‌గా సిఫార్సు చేస్తుంది.</p>
    <div class="input-row">
      <select onchange="updateBuyerNeed('goal', this.value)">
        <option value="investment" ${n.goal==='investment'?'selected':''}>Goal: Appreciation / Investment</option>
        <option value="self_use" ${n.goal==='self_use'?'selected':''}>Goal: Self Use / Family Home</option>
        <option value="rental" ${n.goal==='rental'?'selected':''}>Goal: Rental Income</option>
      </select>
      <select onchange="updateBuyerNeed('preferredCat', this.value)">
        <option value="all" ${n.preferredCat==='all'?'selected':''}>Any Category</option>
        <option value="plots" ${n.preferredCat==='plots'?'selected':''}>Open Plots</option>
        <option value="apartments" ${n.preferredCat==='apartments'?'selected':''}>Flats / Apartments</option>
        <option value="villas" ${n.preferredCat==='villas'?'selected':''}>Villas</option>
        <option value="independent" ${n.preferredCat==='independent'?'selected':''}>Independent Houses</option>
        <option value="commercial" ${n.preferredCat==='commercial'?'selected':''}>Commercial</option>
        <option value="farmlands" ${n.preferredCat==='farmlands'?'selected':''}>Farm Lands</option>
        <option value="rentals" ${n.preferredCat==='rentals'?'selected':''}>Rental Properties</option>
      </select>
      <input type="number" value="${n.budgetLakh}" placeholder="Budget (₹ Lakhs)" onchange="updateBuyerNeed('budgetLakh', this.value)" />
    </div>
    <div class="input-row" style="font-size:0.83rem;align-items:center;">
      <label><input type="checkbox" ${n.needLoan?'checked':''} onchange="updateBuyerNeed('needLoan', this.checked)" /> Home Loan Needed</label>
      <label><input type="checkbox" ${n.isNri?'checked':''} onchange="updateBuyerNeed('isNri', this.checked)" /> NRI Buyer</label>
      ${n.needLoan ? `<span class="badge badge-navy">Est. EMI (75% LTV): ~₹${emiEst.toLocaleString('en-IN')}/mo</span>` : ''}
    </div>
    <div style="margin-top:10px;">
      ${scored.map(s => `<div class="list-row">
        <strong>${s.title}</strong> <span class="badge badge-green">${s.score}% Match</span><br>
        <small>📍 ${s.loc} • 💰 <strong>${s.price}</strong> • Reasons: ${s.reasons.join(', ') || 'General'}</small>
        <div class="input-row" style="margin-top:5px;">
          <button class="btn btn-primary" style="padding:4px 10px;font-size:0.78rem;" onclick="enquireUniversalProperty('${s.id}')">📩 Enquiry</button>
        </div>
      </div>`).join('')}
    </div>
  </div>`;
};

window.renderKnowledgeAndRevenueHtml = () => {
  const q = (state.kbSearch || '').toLowerCase();
  const kbList = BV_KNOWLEDGE_BASE.filter(k =>
    !q || k.title.toLowerCase().includes(q) || k.summary.toLowerCase().includes(q) || k.category.toLowerCase().includes(q)
  );
  return `<div id="bvKnowledgeRevenueHub" style="margin-top:14px;">
    <div class="grid">
      <div class="card">
        <h3>📚 BhuVetra Real Estate Knowledge Base</h3>
        <div class="input-row" style="margin-bottom:8px;">
          <input value="${state.kbSearch || ''}" placeholder="Search EC, RERA, NRI, Loan, NALA..." oninput="state.kbSearch=this.value;renderPanel();" />
        </div>
        ${kbList.map(k => `<div class="list-row"><strong>${k.code} • ${k.title}</strong> <span class="badge badge-navy">${k.category}</span><br><small>${k.summary}</small></div>`).join('')}
      </div>
      <div class="card">
        <h3>💰 Platform Revenue &amp; Income Streams</h3>
        <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">BhuVetra OS నుండి మీకు ఆదాయం వచ్చే 6 ప్రధాన మార్గాలు:</p>
        ${BV_REVENUE_STREAMS.map(r => `<div class="list-row"><strong>${r.stream}</strong><br><small>${r.model} • Target: <strong>${r.target}</strong></small></div>`).join('')}
      </div>
    </div>
  </div>`;
};

function ensureV37Suite() {
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;
  if (meta.id === 'buyer' && !document.getElementById('bvBuyerNeedEngine')) {
    content.insertAdjacentHTML('beforeend', window.renderBuyerNeedMatchHtml());
  }
  if ((meta.id === 'buyer' || meta.id === 'advisor' || meta.id === 'builder' || meta.id === 'superadmin') && !document.getElementById('bvKnowledgeRevenueHub')) {
    content.insertAdjacentHTML('beforeend', window.renderKnowledgeAndRevenueHtml());
  }
}

const _v36RenderPanel = renderPanel;
renderPanel = function() {
  _v36RenderPanel();
  ensureV37Suite();
};

setTimeout(ensureV37Suite, 240);

// =====================================================================
// BhuVetra OS v38 — Enterprise Security, Realtime, Loan/APF,
// Hold Expiry Alerts, Escrow Reconciliation & Ecosystem Hooks
// =====================================================================

if (!Array.isArray(state.bankLoanApf)) {
  state.bankLoanApf = [
    { id: 'APF-01', bank: 'SBI', project: 'Green Valley Phase 1', apfCode: 'SBI-APF-09', ltvPct: 75, status: 'Approved' },
    { id: 'APF-02', bank: 'HDFC', project: 'Madhurawada Heights', apfCode: 'HDFC-APF-41', ltvPct: 80, status: 'In Review' }
  ];
}
if (!Array.isArray(state.escrowLedger)) {
  state.escrowLedger = [
    { id: 'ESC-01', deal: 'P-101', milestone: 'Token / Hold', amount: 166500, cpShare: 8325, clawback: 0, status: 'Verified' }
  ];
}
if (!state.authPolicy) {
  state.authPolicy = { sessionTimeoutMins: 120, requireOtpNote: 'Supabase Auth (Email/OTP) recommended for multi-org prod' };
}
if (!Array.isArray(state.realtimeEvents)) {
  state.realtimeEvents = [];
}

window.addBankApfRecord = () => {
  const bank = (document.getElementById('apfBank')?.value || 'SBI').trim();
  const project = (document.getElementById('apfProject')?.value || 'Venture').trim();
  const apfCode = (document.getElementById('apfCode')?.value || 'APF-NEW').trim();
  const ltvPct = Number(document.getElementById('apfLtv')?.value || 75);
  state.bankLoanApf.unshift({ id: 'APF-' + String(Date.now()).slice(-4), bank, project, apfCode, ltvPct, status: 'Submitted' });
  saveState(true); renderPanel();
};

window.addEscrowEntry = () => {
  const deal = (document.getElementById('escDeal')?.value || 'P-101').trim();
  const milestone = (document.getElementById('escMilestone')?.value || 'Agreement').trim();
  const amount = Number(document.getElementById('escAmount')?.value || 500000);
  const cpShare = Math.round(amount * 0.02);
  state.escrowLedger.unshift({ id: 'ESC-' + String(Date.now()).slice(-4), deal, milestone, amount, cpShare, clawback: 0, status: 'Held in Escrow' });
  saveState(true); renderPanel();
};

window.generateHoldExpiryDigest = () => {
  const now = Date.now();
  const soon = (state.plots || []).filter(p => p.status === 'hold' && p.holdUntil && (p.holdUntil - now) <= 6 * 3600 * 1000);
  const msg = soon.length
    ? `⚠️ Hold Expiry Alert (<=6h): ${soon.map(p => p.id).join(', ')} — WhatsApp/Call follow-up పంపండి.`
    : '✅ ప్రస్తుతం 6 గంటల్లోపు ఎక్స్‌పైర్ అయ్యే Hold ప్లాట్లు లేవు.';
  state.realtimeEvents.unshift({ time: new Date().toLocaleTimeString('en-IN'), msg });
  state.realtimeEvents = state.realtimeEvents.slice(0, 15);
  saveState(false);
  alert(msg);
  renderPanel();
};

window.copyEcosystemHook = (appName) => {
  const hooks = {
    stamprivo: 'https://stamprivo-app.vercel.app/?ref=bhuvetra_commercial',
    hynorq: 'https://lokanadham-lab.github.io/bhuvetra-os/?addon=hynorq_pos',
    ruroswift: 'https://lokanadham-lab.github.io/bhuvetra-os/?addon=ruroswift_docs'
  };
  const link = hooks[appName] || hooks.ruroswift;
  try { navigator.clipboard?.writeText(link); } catch (_) {}
  alert(`${appName.toUpperCase()} Connect Link:
${link}`);
};

window.exportHardenedSqlPack = () => {
  const sql = `-- BhuVetra OS v38 — Hardened RLS & Storage Bucket Template
INSERT INTO storage.buckets (id, name, public)
VALUES ('venture-media', 'venture-media', true)
ON CONFLICT (id) DO NOTHING;

-- Replace anon-wide policies with authenticated/org-scoped rules before full public launch
-- Example:
-- ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Auth read leads" ON leads FOR SELECT TO authenticated USING (true);
`;
  const blob = new Blob([sql], { type: 'text/sql;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'bhuvetra-v38-security-storage.sql';
  a.click();
  URL.revokeObjectURL(url);
};

const _v37RenderPanel = renderPanel;
renderPanel = function() {
  _v37RenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;

  if (meta.id === 'buyer' || meta.id === 'legal') {
    if (!document.getElementById('bvBankApfCard')) {
      content.insertAdjacentHTML('beforeend', `<div id="bvBankApfCard" class="card" style="margin-top:14px;">
        <h3>🏦 Bank Loan &amp; APF Approval Tracker</h3>
        <div class="input-row">
          <input id="apfBank" placeholder="Bank (SBI/HDFC/ICICI)" />
          <input id="apfProject" placeholder="Project Name" />
          <input id="apfCode" placeholder="APF Ref Code" />
          <input id="apfLtv" type="number" value="75" placeholder="LTV %" />
          <button class="btn btn-primary" onclick="addBankApfRecord()">+ Add APF</button>
        </div>
        ${(state.bankLoanApf || []).map(a => `<div class="list-row"><strong>${a.bank}</strong> • ${a.project} (${a.apfCode}) • LTV ${a.ltvPct}% <span class="badge badge-green">${a.status}</span></div>`).join('')}
      </div>`);
    }
  }

  if (meta.id === 'builder' || meta.id === 'advisor') {
    if (!document.getElementById('bvEscrowCard')) {
      content.insertAdjacentHTML('beforeend', `<div id="bvEscrowCard" class="card" style="margin-top:14px;">
        <h3>🧾 Escrow &amp; Payout Reconciliation</h3>
        <div class="input-row">
          <input id="escDeal" placeholder="Plot / Deal ID" />
          <input id="escMilestone" placeholder="Milestone" />
          <input id="escAmount" type="number" value="500000" placeholder="Amount ₹" />
          <button class="btn btn-navy" onclick="addEscrowEntry()">+ Record</button>
        </div>
        ${(state.escrowLedger || []).map(e => `<div class="list-row"><strong>${e.deal}</strong> • ${e.milestone} • ₹${Number(e.amount).toLocaleString('en-IN')} • Est. CP Share: ₹${Number(e.cpShare).toLocaleString('en-IN')} <span class="badge badge-gold">${e.status}</span></div>`).join('')}
      </div>`);
    }
  }

  if (meta.id === 'telecaller' || meta.id === 'superadmin') {
    if (!document.getElementById('bvOpsAlertsCard')) {
      content.insertAdjacentHTML('beforeend', `<div id="bvOpsAlertsCard" class="card" style="margin-top:14px;">
        <h3>⚡ Hold Expiry Alerts, Security Pack &amp; Ecosystem Connect</h3>
        <div class="input-row">
          <button class="btn btn-gold" onclick="generateHoldExpiryDigest()">⏰ Check Hold Expiry Alerts</button>
          <button class="btn btn-navy" onclick="exportHardenedSqlPack()">🛡️ Download RLS/Storage SQL</button>
        </div>
        <div class="input-row">
          <button class="btn btn-primary" onclick="copyEcosystemHook('stamprivo')">🔗 Stamprivo Connect</button>
          <button class="btn btn-primary" onclick="copyEcosystemHook('hynorq')">🔗 Hynorq POS Connect</button>
          <button class="btn btn-primary" onclick="copyEcosystemHook('ruroswift')">🔗 RuroSwift Docs Connect</button>
        </div>
        ${(state.realtimeEvents || []).map(ev => `<div class="list-row"><small>${ev.time} — ${ev.msg}</small></div>`).join('')}
      </div>`);
    }
  }
};

// =====================================================================
// BhuVetra OS v39 — Universal Edit / Delete Manager Across All 9 Panels
// Adds inline "✏️ Edit" and "🗑️ Delete" controls for every key record:
//   - Plots (rate, sqft, facing, status)
//   - Universal Properties (title, location, area, price, tag, status)
//   - Owner Listings & Venture Media (title, price, jvShare, caption)
//   - Leads (name, phone, status, lockDays)
//   - Legal Docs (ref, type, status)
//   - Verified Companies Directory (name, phone, email, rera, city)
//   - Bank APF & Escrow Ledger
// =====================================================================

window.bvEditPlot = (id) => {
  const p = (state.plots || []).find(x => x.id === id);
  if (!p) return;
  const sqft = prompt(`Edit Area (Sq.Ft.) for ${id}:`, p.sqft);
  if (sqft === null) return;
  const rate = prompt(`Edit Rate/Sq.Ft. (₹) for ${id}:`, p.rate);
  if (rate === null) return;
  const facing = prompt(`Edit Facing (East/West/North/South/Corner):`, p.facing || 'East');
  if (facing === null) return;
  const status = prompt(`Edit Status (available / hold / sold / mortgage_locked):`, p.status);
  if (status === null) return;
  p.sqft = Number(sqft) || p.sqft;
  p.rate = Number(rate) || p.rate;
  p.facing = (facing || p.facing).trim();
  p.status = ['available','hold','sold','mortgage_locked'].includes(status.trim()) ? status.trim() : p.status;
  saveState(true); renderPanel();
};

window.bvEditUniversalProp = (id) => {
  const p = (state.universalProps || []).find(x => x.id === id);
  if (!p) return;
  const title = prompt('Edit Title:', p.title);
  if (title === null) return;
  const loc = prompt('Edit Location:', p.loc);
  if (loc === null) return;
  const area = prompt('Edit Area:', p.area);
  if (area === null) return;
  const price = prompt('Edit Price / Rent:', p.price);
  if (price === null) return;
  const tag = prompt('Edit Highlight Tag:', p.tag);
  if (tag === null) return;
  p.title = title.trim() || p.title;
  p.loc = loc.trim() || p.loc;
  p.area = area.trim() || p.area;
  p.price = price.trim() || p.price;
  p.tag = tag.trim() || p.tag;
  saveState(true); renderPanel();
};

window.bvDeleteUniversalProp = (id) => {
  if (!confirm(`ప్రాపర్టీ ${id} ను తొలగించాలా?`)) return;
  state.universalProps = (state.universalProps || []).filter(x => x.id !== id);
  saveState(true); renderPanel();
};

window.bvEditOwnerListing = (id) => {
  const o = (state.ownerListings || []).find(x => x.id === id);
  if (!o) return;
  const title = prompt('Edit Title:', o.title);
  if (title === null) return;
  const price = prompt('Edit Expected Price:', o.price);
  if (price === null) return;
  const jvShare = prompt('Edit JV Ratio (e.g. 60:40):', o.jvShare || '60:40');
  if (jvShare === null) return;
  o.title = title.trim() || o.title;
  o.price = price.trim() || o.price;
  o.jvShare = jvShare.trim() || o.jvShare;
  saveState(true); renderPanel();
};

window.bvDeleteOwnerListing = (id) => {
  if (!confirm('ఈ లిస్టింగ్‌ను తొలగించాలా?')) return;
  state.ownerListings = (state.ownerListings || []).filter(x => x.id !== id);
  saveState(true); renderPanel();
};

window.bvEditVentureMedia = (id) => {
  const m = (state.ventureMedia || []).find(x => x.id === id);
  if (!m) return;
  const venture = prompt('Edit Venture Name:', m.venture);
  if (venture === null) return;
  const location = prompt('Edit Location:', m.location);
  if (location === null) return;
  const caption = prompt('Edit Caption / Details:', m.caption);
  if (caption === null) return;
  const url = prompt('Edit Media / YouTube / Drive URL:', m.url);
  if (url === null) return;
  m.venture = venture.trim() || m.venture;
  m.location = location.trim() || m.location;
  m.caption = caption.trim() || m.caption;
  m.url = url.trim() || m.url;
  saveState(true); renderPanel();
};

window.bvDeleteVentureMedia = (id) => {
  if (!confirm('ఈ మీడియా ఎంట్రీని తొలగించాలా?')) return;
  state.ventureMedia = (state.ventureMedia || []).filter(x => x.id !== id);
  saveState(true); renderPanel();
};

window.bvEditLead = (id) => {
  const l = (state.leads || []).find(x => x.id === id);
  if (!l) return;
  const name = prompt('Edit Lead Name:', l.name);
  if (name === null) return;
  const phone = prompt('Edit Phone:', l.phone);
  if (phone === null) return;
  const status = prompt('Edit Status (Hot/Warm/Cold/Locked/Closed):', l.status);
  if (status === null) return;
  l.name = name.trim() || l.name;
  l.phone = phone.trim() || l.phone;
  l.status = status.trim() || l.status;
  saveState(true); renderPanel();
};

window.bvDeleteLead = (id) => {
  if (!confirm('ఈ లీడ్‌ను తొలగించాలా?')) return;
  state.leads = (state.leads || []).filter(x => x.id !== id);
  saveState(true); renderPanel();
};

window.bvEditLegalDoc = (id) => {
  const d = (state.legalDocs || []).find(x => x.id === id);
  if (!d) return;
  const ref = prompt('Edit Reference No:', d.ref);
  if (ref === null) return;
  const status = prompt('Edit Status (Verified/Pending/Expired):', d.status);
  if (status === null) return;
  d.ref = ref.trim() || d.ref;
  d.status = status.trim() || d.status;
  saveState(true); renderPanel();
};

window.bvEditCompany = (id) => {
  const c = (state.companyDirectory || []).find(x => x.id === id);
  if (!c) return;
  const name = prompt('Edit Company Name:', c.name);
  if (name === null) return;
  const phone = prompt('Edit Phone:', c.phone);
  if (phone === null) return;
  const email = prompt('Edit Email:', c.email);
  if (email === null) return;
  const rera = prompt('Edit RERA / MSME ID:', c.rera);
  if (rera === null) return;
  c.name = name.trim() || c.name;
  c.phone = phone.trim() || c.phone;
  c.email = email.trim() || c.email;
  c.rera = rera.trim() || c.rera;
  saveState(true); renderPanel();
};

window.bvRenderQuickEditToolbarHtml = (panelId) => {
  const items = [];
  if (panelId === 'owner') {
    items.push(`<div class="card" style="margin-top:14px;"><h3>✏️ Quick Edit — Listings &amp; Venture Media</h3>
      ${(state.ownerListings || []).map(o => `<div class="list-row"><strong>${o.title}</strong> (${o.price})
        <button class="btn btn-gold" style="padding:3px 8px;font-size:0.75rem;" onclick="bvEditOwnerListing('${o.id}')">✏️ Edit</button>
        <button class="btn btn-navy" style="padding:3px 8px;font-size:0.75rem;" onclick="bvDeleteOwnerListing('${o.id}')">🗑️</button></div>`).join('')}
      ${(state.ventureMedia || []).map(m => `<div class="list-row"><strong>${m.venture}</strong> (${m.mediaType})
        <button class="btn btn-gold" style="padding:3px 8px;font-size:0.75rem;" onclick="bvEditVentureMedia('${m.id}')">✏️ Edit</button>
        <button class="btn btn-navy" style="padding:3px 8px;font-size:0.75rem;" onclick="bvDeleteVentureMedia('${m.id}')">🗑️</button></div>`).join('')}
    </div>`);
  }
  if (panelId === 'advisor' || panelId === 'telecaller') {
    items.push(`<div class="card" style="margin-top:14px;"><h3>✏️ Quick Edit — Leads (${(state.leads || []).length})</h3>
      ${(state.leads || []).map(l => `<div class="list-row"><strong>${l.name}</strong> (${l.phone}) • <span class="badge badge-gold">${l.status}</span>
        <button class="btn btn-gold" style="padding:3px 8px;font-size:0.75rem;" onclick="bvEditLead('${l.id}')">✏️ Edit</button>
        <button class="btn btn-navy" style="padding:3px 8px;font-size:0.75rem;" onclick="bvDeleteLead('${l.id}')">🗑️</button></div>`).join('')}
    </div>`);
  }
  if (panelId === 'legal') {
    items.push(`<div class="card" style="margin-top:14px;"><h3>✏️ Quick Edit — Legal Documents</h3>
      ${(state.legalDocs || []).map(d => `<div class="list-row"><strong>${d.type}</strong>: ${d.ref} <span class="badge badge-green">${d.status}</span>
        <button class="btn btn-gold" style="padding:3px 8px;font-size:0.75rem;" onclick="bvEditLegalDoc('${d.id}')">✏️ Edit</button></div>`).join('')}
    </div>`);
  }
  if (panelId === 'builder' || panelId === 'superadmin') {
    items.push(`<div class="card" style="margin-top:14px;"><h3>✏️ Quick Edit — Plots &amp; Universal Properties</h3>
      <div style="margin-bottom:8px;"><strong>Plots:</strong> ${(state.plots || []).map(p => `<button class="btn btn-gold" style="padding:3px 8px;font-size:0.75rem;margin:2px;" onclick="bvEditPlot('${p.id}')">✏️ ${p.id}</button>`).join('')}</div>
      <div><strong>Universal Properties:</strong></div>
      ${(state.universalProps || []).map(p => `<div class="list-row"><strong>${p.title}</strong> (${p.price})
        <button class="btn btn-gold" style="padding:3px 8px;font-size:0.75rem;" onclick="bvEditUniversalProp('${p.id}')">✏️ Edit</button>
        <button class="btn btn-navy" style="padding:3px 8px;font-size:0.75rem;" onclick="bvDeleteUniversalProp('${p.id}')">🗑️</button></div>`).join('')}
    </div>`);
  }
  if (panelId === 'superadmin') {
    items.push(`<div class="card" style="margin-top:14px;"><h3>🏢 Quick Edit — Verified Companies Directory</h3>
      ${(state.companyDirectory || []).map(c => `<div class="list-row"><strong>${c.name}</strong> • ${c.phone} • ${c.rera}
        <button class="btn btn-gold" style="padding:3px 8px;font-size:0.75rem;" onclick="bvEditCompany('${c.id}')">✏️ Edit</button></div>`).join('')}
    </div>`);
  }
  return items.join('');
};

function ensureV39EditPanel() {
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;
  if (!document.getElementById('bvV39EditHost')) {
    const html = window.bvRenderQuickEditToolbarHtml(meta.id);
    if (html) content.insertAdjacentHTML('beforeend', `<div id="bvV39EditHost">${html}</div>`);
  }
}

const _v38RenderPanel = renderPanel;
renderPanel = function() {
  _v38RenderPanel();
  ensureV39EditPanel();
};

setTimeout(ensureV39EditPanel, 260);

// =====================================================================
// BhuVetra OS v40 — Supabase Auth Session UI, Webhook Queue,
// Ecosystem Cross-App Sync & Official Brand Profile Editor
// =====================================================================

const AUTH_SESSION_KEY = 'bhuvetra_supa_auth_v40';

if (!state.brandProfile) {
  state.brandProfile = {
    orgName: 'Lokanadha Sarvabhouma Enterprises',
    poweredBy: 'Lokanadh Digital Services',
    phone: '+91 90000 00000',
    email: 'support@bhuvetra.in',
    city: 'Visakhapatnam, Andhra Pradesh • Pan-India',
    reraNote: 'Verify AP RERA / TS RERA, 30-Yr EC & Link Docs before final registration.'
  };
}

if (!Array.isArray(state.webhookQueue)) {
  state.webhookQueue = [];
}

function loadSupaAuthSession() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_SESSION_KEY) || 'null');
  } catch (_) {
    return null;
  }
}

let supaAuthSession = loadSupaAuthSession();

window.signInSupabaseEmail = async () => {
  const email = (document.getElementById('bvAuthEmail')?.value || '').trim();
  const password = (document.getElementById('bvAuthPass')?.value || '').trim();
  const statusEl = document.getElementById('bvAuthStatus');
  const { url, anonKey } = getSupabaseConfig();
  if (!email || !password) return alert('Email మరియు Password ఇవ్వండి.');
  if (!url || !anonKey) return alert('Supabase URL/Key కాన్ఫిగర్ చేయండి.');
  if (statusEl) statusEl.textContent = 'Signing in with Supabase Auth...';
  try {
    const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      if (statusEl) statusEl.textContent = 'Auth login failed: ' + (data.msg || data.error_description || res.status);
      return;
    }
    supaAuthSession = {
      access_token: data.access_token,
      user_id: data.user?.id || '',
      email: data.user?.email || email,
      loginAt: Date.now()
    };
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(supaAuthSession));
    logAuthAudit('superadmin', email, 'SUPABASE_AUTH_OK');
    if (statusEl) statusEl.textContent = `Signed in as ${supaAuthSession.email}`;
    renderPanel();
  } catch (err) {
    if (statusEl) statusEl.textContent = 'Auth error: ' + err.message;
  }
};

window.signOutSupabaseEmail = () => {
  supaAuthSession = null;
  localStorage.removeItem(AUTH_SESSION_KEY);
  renderPanel();
};

window.queueWebhookAlert = (eventType, refId, targetChannel = 'whatsapp') => {
  state.webhookQueue.unshift({
    id: 'WH-' + String(Date.now()).slice(-4),
    eventType,
    refId,
    targetChannel,
    status: 'Queued for Edge Function',
    time: new Date().toLocaleString('en-IN')
  });
  state.webhookQueue = state.webhookQueue.slice(0, 30);
  saveState(false);
  alert(`${eventType} webhook queued (${targetChannel}).`);
  renderPanel();
};

window.editBrandProfile = () => {
  const b = state.brandProfile;
  const orgName = prompt('Organization Name:', b.orgName);
  if (orgName === null) return;
  const phone = prompt('Official Phone:', b.phone);
  if (phone === null) return;
  const email = prompt('Official Email:', b.email);
  if (email === null) return;
  const city = prompt('Office City / Coverage:', b.city);
  if (city === null) return;
  b.orgName = orgName.trim() || b.orgName;
  b.phone = phone.trim() || b.phone;
  b.email = email.trim() || b.email;
  b.city = city.trim() || b.city;
  if (Array.isArray(state.companyDirectory) && state.companyDirectory[0]) {
    state.companyDirectory[0].phone = b.phone;
    state.companyDirectory[0].email = b.email;
    state.companyDirectory[0].city = b.city;
  }
  saveState(true);
  renderPanel();
};

window.emitEcosystemEvent = (targetApp) => {
  const payload = {
    event_type: targetApp === 'ruroswift' ? 'doc_pickup_requested' : 'commercial_tenant_onboarded',
    source_app: 'bhuvetra_os_v40',
    org_id: 'ORG-01',
    ref_id: state.leads?.[0]?.id || 'BV-REF',
    timestamp: new Date().toISOString()
  };
  queueWebhookAlert(payload.event_type, payload.ref_id, targetApp);
};

const _v39RenderPanel = renderPanel;
renderPanel = function() {
  _v39RenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;

  if (meta.id === 'superadmin') {
    if (!document.getElementById('bvV40AuthCard')) {
      const sessInfo = supaAuthSession
        ? `Authenticated: <strong>${supaAuthSession.email}</strong> (UID: <code>${supaAuthSession.user_id || 'N/A'}</code>)`
        : 'Currently using PIN/Snapshot mode (Optional until RLS is switched to authenticated).';
      content.insertAdjacentHTML('beforeend', `<div id="bvV40AuthCard" class="card" style="margin-top:14px;">
        <h3>🔐 v40 Supabase Auth (Email/Password) &amp; Official Brand Profile</h3>
        <div class="result-box">${sessInfo}</div>
        <div class="input-row">
          <input id="bvAuthEmail" placeholder="Admin Email" value="${supaAuthSession?.email || ''}" />
          <input id="bvAuthPass" type="password" placeholder="Password" />
          <button class="btn btn-primary" onclick="signInSupabaseEmail()">Sign In</button>
          ${supaAuthSession ? `<button class="btn btn-navy" onclick="signOutSupabaseEmail()">Sign Out</button>` : ''}
        </div>
        <div id="bvAuthStatus" style="font-size:0.8rem;color:#0E9F6E;margin-top:6px;"></div>
        <div class="result-box" style="margin-top:10px;">
          <strong>${state.brandProfile.orgName}</strong> • 📞 ${state.brandProfile.phone} • ✉️ ${state.brandProfile.email}<br>
          <small>${state.brandProfile.city}</small>
        </div>
        <div class="input-row">
          <button class="btn btn-gold" onclick="editBrandProfile()">✏️ Edit Official Contact &amp; Brand</button>
          <button class="btn btn-navy" onclick="emitEcosystemEvent('ruroswift')">🚚 RuroSwift Event</button>
          <button class="btn btn-navy" onclick="emitEcosystemEvent('stamprivo')">🏪 Stamprivo Event</button>
        </div>
        <div style="margin-top:10px;">
          <strong>Webhook / Automation Queue (${(state.webhookQueue || []).length}):</strong>
          ${(state.webhookQueue || []).slice(0, 6).map(w => `<div class="list-row"><strong>${w.eventType}</strong> • ${w.refId} • ${w.targetChannel} <span class="badge badge-navy">${w.status}</span></div>`).join('')}
        </div>
      </div>`);
    }
  }
};

// =====================================================================
// BhuVetra OS v41 — Working Header Auto-Locate (GPS + Reverse Geocode)
// Wires #geoDetectBtn with navigator.geolocation, saves coordinates in
// state.locationFilter, updates header button text & UI badge.
// =====================================================================

window.runAutoLocate = () => {
  const btn = document.getElementById('geoDetectBtn');
  if (!navigator.geolocation) {
    return alert('ఈ బ్రౌజర్‌లో GPS Auto-Locate అందుబాటులో లేదు.');
  }
  if (btn) btn.textContent = '⏳ Locating...';
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = Number(pos.coords.latitude.toFixed(5));
      const lng = Number(pos.coords.longitude.toFixed(5));
      state.locationFilter = state.locationFilter || {};
      state.locationFilter.lat = lat;
      state.locationFilter.lng = lng;
      state.locationFilter.detectedAt = new Date().toLocaleTimeString('en-IN');

      // Optional best-effort reverse geocode via OpenStreetMap Nominatim
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
        if (res.ok) {
          const geo = await res.json();
          const addr = geo.address || {};
          if (addr.state) state.locationFilter.state = addr.state;
          if (addr.state_district || addr.county || addr.city) {
            state.locationFilter.district = addr.state_district || addr.county || addr.city;
          }
          if (addr.suburb || addr.town || addr.village) {
            state.locationFilter.village = addr.suburb || addr.town || addr.village;
          }
          if (addr.postcode) state.locationFilter.pincode = addr.postcode;
        }
      } catch (_) {}

      saveState(false);
      if (btn) {
        const shortLoc = state.locationFilter.village || state.locationFilter.district || `${lat}, ${lng}`;
        btn.textContent = `📍 ${shortLoc}`;
        btn.title = `GPS: ${lat}, ${lng} (${state.locationFilter.detectedAt})`;
      }
      renderPanel();
      alert(`Auto-Locate పూర్తయింది!\nLocation: ${state.locationFilter.village || ''}, ${state.locationFilter.district || ''}, ${state.locationFilter.state || ''}\nGPS: ${lat}, ${lng}`);
    },
    (err) => {
      if (btn) btn.textContent = '📍 Auto-Locate';
      let msg = 'లొకేషన్ పొందలేకపోయాం.';
      if (err && err.code === 1) {
        msg = 'Location permission బ్లాక్ అయి ఉంది. Chrome Site settings → Location → Allow చేసి మళ్లీ ప్రయత్నించండి.';
      } else if (err && err.code === 2) {
        msg = 'GPS సిగ్నల్ అందుబాటులో లేదు. మొబైల్ Location (GPS) ఆన్ చేయండి.';
      } else if (err && err.code === 3) {
        msg = 'లొకేషన్ టైమ్‌అవుట్ అయింది. మళ్లీ ప్రయత్నించండి.';
      }
      alert(msg);
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  );
};

function wireGeoDetectBtn() {
  const btn = document.getElementById('geoDetectBtn');
  if (!btn || btn.dataset.v41Wired === '1') return;
  btn.dataset.v41Wired = '1';
  btn.addEventListener('click', window.runAutoLocate);
  if (state.locationFilter && state.locationFilter.lat && state.locationFilter.lng) {
    const shortLoc = state.locationFilter.village || state.locationFilter.district || 'Located';
    btn.textContent = `📍 ${shortLoc}`;
    btn.title = `GPS: ${state.locationFilter.lat}, ${state.locationFilter.lng}`;
  }
}

wireGeoDetectBtn();
document.addEventListener('DOMContentLoaded', wireGeoDetectBtn);

const _v40RenderPanel = renderPanel;
renderPanel = function() {
  _v40RenderPanel();
  wireGeoDetectBtn();
};

// =====================================================================
// BhuVetra OS v42 — Launch Pro Pack:
// 1. Instant Search Bar for Universal Properties
// 2. One-Click Printable Property Brochure PDF
// 3. Official Contact Pre-Wired (+91 7013094050)
// 4. Quick Share Link for Any Property
// =====================================================================

if (state.brandProfile && (!state.brandProfile.phone || state.brandProfile.phone.includes('90000'))) {
  state.brandProfile.phone = '+91 7013094050';
}
if (Array.isArray(state.companyDirectory)) {
  state.companyDirectory.forEach(c => {
    if (!c.phone || c.phone.includes('90000')) c.phone = '+91 7013094050';
  });
}

window.bvPrintPropertyBrochure = (propId) => {
  const p = (state.universalProps || []).find(x => x.id === propId);
  if (!p) return;
  const brand = state.brandProfile || { orgName: 'BhuVetra OS', phone: '+91 7013094050', email: 'support@bhuvetra.in' };
  const w = window.open('', '_blank', 'width=720,height=860');
  w.document.write(`<!DOCTYPE html><html><head><title>${p.title} — BhuVetra Brochure</title>
    <style>body{font-family:Arial,sans-serif;padding:28px;color:#0F2A44;}
    .box{border:2px solid #0F2A44;border-radius:12px;padding:22px;}
    .badge{display:inline-block;background:#DCFCE7;color:#166534;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:bold;}
    .price{font-size:24px;color:#0E9F6E;font-weight:bold;margin:10px 0;}
    </style></head><body>
    <div class="box">
      <span class="badge">${p.status} • ${String(p.cat).toUpperCase()}</span>
      <h1 style="margin:10px 0 4px;">${p.title}</h1>
      <p style="color:#475569;margin:0;">📍 ${p.loc} • 📐 ${p.area}</p>
      <div class="price">${p.price}</div>
      <p><strong>Highlights:</strong> ${p.tag}</p>
      <p><strong>Property ID:</strong> ${p.id}</p>
      <hr style="margin:18px 0;border:none;border-top:1px solid #cbd5e1;" />
      <p><strong>For Site Visit / Live Video Tour:</strong><br/>
      ${brand.orgName} • 📞 ${brand.phone} • ✉️ ${brand.email}</p>
      <p style="font-size:12px;color:#64748B;margin-top:12px;">
        Note: Verify original link documents, 30-Yr EC &amp; RERA status before final registration. Powered by Lokanadh Digital Services.
      </p>
    </div></body></html>`);
  w.document.close();
  w.print();
};

const _v41RenderUniversalPropsHtml = window.renderUniversalPropsHtml;
window.renderUniversalPropsHtml = (allowAdd = false) => {
  const q = (state.propSearchQuery || '').toLowerCase();
  const activeCat = state.propCatFilter || 'all';
  const filtered = (state.universalProps || []).filter(x => {
    const catOk = activeCat === 'all' || x.cat === activeCat;
    const textOk = !q || `${x.title} ${x.loc} ${x.price} ${x.tag} ${x.cat}`.toLowerCase().includes(q);
    return catOk && textOk;
  });

  const pills = PROP_CATEGORIES.map(c =>
    `<button class="btn ${activeCat === c.id ? 'btn-navy' : 'btn-gold'}" style="padding:5px 10px;font-size:0.78rem;" onclick="setPropCatFilter('${c.id}')">${c.label}</button>`
  ).join('');

  const rows = filtered.length
    ? filtered.map(p => {
        const catObj = PROP_CATEGORIES.find(c => c.id === p.cat) || { label: p.cat };
        const waText = encodeURIComponent(`నమస్కారం! BhuVetra లోని ఈ ప్రాపర్టీ వివరాలు కావాలి: ${p.title} (${p.loc}, ${p.area}, ${p.price}) [ID: ${p.id}]`);
        return `<div class="list-row">
          <strong>${p.title}</strong> <span class="badge badge-navy">${catObj.label}</span> <span class="badge badge-green">${p.status}</span><br>
          <small>📍 ${p.loc} • 📐 ${p.area} • 💰 <strong>${p.price}</strong> • ${p.tag}</small>
          <div class="input-row" style="margin-top:6px;">
            <button class="btn btn-primary" style="padding:5px 10px;font-size:0.78rem;" onclick="enquireUniversalProperty('${p.id}')">📩 Enquiry</button>
            <a class="btn btn-gold" style="text-decoration:none;padding:5px 10px;font-size:0.78rem;display:inline-flex;align-items:center;" href="https://wa.me/917013094050?text=${waText}" target="_blank" rel="noopener">💬 WhatsApp</a>
            <button class="btn btn-navy" style="padding:5px 10px;font-size:0.78rem;" onclick="bvPrintPropertyBrochure('${p.id}')">🖨️ Brochure</button>
          </div>
        </div>`;
      }).join('')
    : '<div class="list-row"><small>ఈ సెర్చ్ / క్యాటగిరీలో ప్రాపర్టీలు లేవు.</small></div>';

  const addForm = allowAdd ? `
    <div style="border-top:1px solid #E2E8F0;padding-top:10px;margin-top:10px;">
      <strong style="font-size:0.86rem;color:#0F2A44;">+ Add Any Property Type</strong>
      <div class="input-row">
        <select id="upCat">${PROP_CATEGORIES.filter(c => c.id !== 'all').map(c => `<option value="${c.id}">${c.label}</option>`).join('')}</select>
        <input id="upTitle" placeholder="Property Title (e.g. 3BHK Flat / Shop / Farm Land)" />
      </div>
      <div class="input-row">
        <input id="upLoc" placeholder="Location" />
        <input id="upArea" placeholder="Area (Sq.Ft / Sq.Yd / Acres)" />
      </div>
      <div class="input-row">
        <input id="upPrice" placeholder="Price or Monthly Rent (e.g. ₹65L or ₹15k/mo)" />
        <input id="upTag" placeholder="Highlight (e.g. RERA, Ready, Corner)" />
        <button class="btn btn-primary" onclick="addUniversalProperty()">+ Add</button>
      </div>
    </div>` : '';

  return `<div id="bvUniversalPropsCard" class="card" style="margin-top:14px;">
    <h3>🏘️ Universal Property Marketplace (${filtered.length})</h3>
    <div class="input-row" style="margin-bottom:8px;">
      <input value="${state.propSearchQuery || ''}" placeholder="🔍 Search location, 3BHK, Villa, Farm Land, Rent..." oninput="setPropSearchQuery(this.value)" />
    </div>
    <div class="input-row" style="margin-bottom:8px;">${pills}</div>
    ${rows}
    ${addForm}
  </div>`;
};

// =====================================================================
// BhuVetra OS v43 — Final Field Polish:
// 1. Lead Status Filter (Telecaller & Advisor)
// 2. GPS / District Quick Match Banner (Buyer)
// 3. Universal Property Compare (up to 3 items)
// 4. Launch Readiness Checklist (Super Admin)
// =====================================================================

if (!state.leadFilter) state.leadFilter = 'all';
if (!Array.isArray(state.universalCompareIds)) state.universalCompareIds = ['PR-101', 'PR-102'];

window.setLeadFilter = (f) => {
  state.leadFilter = f;
  saveState(false);
  renderPanel();
};

window.toggleUniversalCompare = (id) => {
  const idx = state.universalCompareIds.indexOf(id);
  if (idx >= 0) state.universalCompareIds.splice(idx, 1);
  else if (state.universalCompareIds.length < 3) state.universalCompareIds.push(id);
  else alert('ఒకేసారి గరిష్టంగా 3 ప్రాపర్టీలను మాత్రమే పోల్చవచ్చు.');
  saveState(false);
  renderPanel();
};

window.bvRenderReadinessChecklistHtml = () => {
  const hasGeo = Boolean(state.locationFilter?.lat && state.locationFilter?.lng);
  const hasSync = Boolean(state.lastCloudSync);
  const hasAuth = Boolean(typeof supaAuthSession !== 'undefined' && supaAuthSession?.access_token);
  const phoneOk = Boolean(state.brandProfile?.phone && !state.brandProfile.phone.includes('90000'));
  const propCount = (state.universalProps || []).length;
  const leadCount = (state.leads || []).length;

  const checks = [
    [phoneOk, 'Official Contact Phone Configured', state.brandProfile?.phone || 'Pending'],
    [hasGeo, 'GPS Auto-Locate Coordinates Saved', hasGeo ? `${state.locationFilter.lat}, ${state.locationFilter.lng}` : 'Tap Auto-Locate'],
    [hasSync, 'Cloud Snapshot Synced', state.lastCloudSync || 'Push Pending'],
    [hasAuth, 'Supabase Auth Session (Optional for PIN mode)', hasAuth ? supaAuthSession.email : 'PIN/Snapshot Active'],
    [propCount >= 7, 'Universal Properties Catalog Ready', `${propCount} listings`],
    [leadCount >= 1, 'Leads / Enquiries Pipeline Active', `${leadCount} leads`]
  ];

  return `<div id="bvV43ReadinessCard" class="card" style="margin-top:14px;">
    <h3>🚀 Launch Readiness Checklist (v43)</h3>
    ${checks.map(([ok, label, meta]) => `
      <div class="list-row">
        <span class="badge ${ok ? 'badge-green' : 'badge-gold'}">${ok ? '✓ READY' : 'CHECK'}</span>
        <strong>${label}</strong> — <small>${meta}</small>
      </div>
    `).join('')}
  </div>`;
};

const _v42RenderPanel = renderPanel;
renderPanel = function() {
  _v42RenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;

  if (meta.id === 'buyer') {
    const loc = state.locationFilter || {};
    if (!document.getElementById('bvV43GeoBanner')) {
      content.insertAdjacentHTML('afterbegin', `<div id="bvV43GeoBanner" class="session-bar" style="border-left:4px solid #0E9F6E;">
        <div>📍 <strong>Active Zone:</strong> ${loc.village || 'Autonagar'}, ${loc.district || 'Visakhapatnam'}, ${loc.state || 'Andhra Pradesh'} ${loc.pincode ? `(${loc.pincode})` : ''}</div>
        <div>${loc.lat && loc.lng ? `<span class="badge badge-green">GPS ${loc.lat}, ${loc.lng}</span>` : `<button class="btn btn-primary" style="padding:4px 10px;font-size:0.78rem;" onclick="runAutoLocate()">Detect GPS</button>`}</div>
      </div>`);
    }

    if (!document.getElementById('bvV43UniversalCompare')) {
      const items = (state.universalProps || []).filter(p => state.universalCompareIds.includes(p.id)).slice(0, 3);
      const btns = (state.universalProps || []).slice(0, 8).map(p => {
        const active = state.universalCompareIds.includes(p.id);
        return `<button class="btn ${active ? 'btn-navy' : 'btn-gold'}" style="padding:4px 8px;font-size:0.75rem;" onclick="toggleUniversalCompare('${p.id}')">${active ? '✓ ' : '+ '}${p.id}</button>`;
      }).join('');
      content.insertAdjacentHTML('beforeend', `<div id="bvV43UniversalCompare" class="card" style="margin-top:14px;">
        <h3>📊 Multi-Category Property Compare (Up to 3)</h3>
        <div class="input-row" style="margin-bottom:8px;">${btns}</div>
        <div class="grid">
          ${items.map(p => `<div class="list-row" style="border:1px solid #E2E8F0;border-radius:10px;padding:10px;">
            <strong>${p.title}</strong><br><small>${p.cat} • ${p.loc}</small><br>
            <strong>${p.price}</strong> • <small>${p.area}</small>
          </div>`).join('')}
        </div>
      </div>`);
    }
  }

  if (meta.id === 'advisor' || meta.id === 'telecaller') {
    if (!document.getElementById('bvV43LeadFilterBar')) {
      const f = state.leadFilter || 'all';
      const list = (state.leads || []).filter(l => {
        if (f === 'all') return true;
        return String(l.status || '').toLowerCase().includes(f);
      });
      content.insertAdjacentHTML('beforeend', `<div id="bvV43LeadFilterBar" class="card" style="margin-top:14px;">
        <h3>🔎 Lead Pipeline Filter (${list.length})</h3>
        <div class="input-row" style="margin-bottom:8px;">
          ${['all','hot','locked','enquiry','escalated'].map(k => `<button class="btn ${f===k?'btn-navy':'btn-gold'}" style="padding:4px 10px;font-size:0.78rem;" onclick="setLeadFilter('${k}')">${k.toUpperCase()}</button>`).join('')}
        </div>
        ${list.length ? list.map(l => `<div class="list-row"><strong>${l.name}</strong> (${l.phone}) • <span class="badge badge-gold">${l.status}</span> • SLA ${l.slaMinutes ?? 10}m</div>`).join('') : '<div class="list-row"><small>ఈ ఫిల్టర్‌లో లీడ్స్ లేవు.</small></div>'}
      </div>`);
    }
  }

  if (meta.id === 'superadmin' && !document.getElementById('bvV43ReadinessCard')) {
    content.insertAdjacentHTML('beforeend', window.bvRenderReadinessChecklistHtml());
  }
};

// =====================================================================
// BhuVetra OS v44 — Market Research Pro Upgrades
// 1. Property Valuation & Price-per-Sq.Ft Benchmark Estimator
// 2. Plot / Home Vastu Direction Score (India Buyer Demand)
// 3. Home Affordability & Down-Payment Planner (EMI/Income Ratio)
// 4. Verified Project Reviews & Star Ratings (Trust Signals)
// =====================================================================

if (!Array.isArray(state.projectReviews)) {
  state.projectReviews = [
    { id: 'RV-01', project: 'Green Valley Phase 1', reviewer: 'Srinivas R.', rating: 5, comment: 'Clear EC, approach road & fast hold slip process.', date: '2026-12-18' },
    { id: 'RV-02', project: 'Madhurawada Heights', reviewer: 'Anusha K.', rating: 4, comment: 'Good RERA documentation and bank APF support.', date: '2026-12-19' }
  ];
}

window.calcPropertyValuation = () => {
  const area = Number(document.getElementById('valArea')?.value || 200);
  const unitMult = Number(document.getElementById('valUnit')?.value || 9); // Sq.Yd default
  const mktRate = Number(document.getElementById('valRate')?.value || 1850);
  const sqft = area * unitMult;
  const estLow = Math.round(sqft * mktRate * 0.92);
  const estMid = Math.round(sqft * mktRate);
  const estHigh = Math.round(sqft * mktRate * 1.08);
  const el = document.getElementById('valResult');
  if (el) {
    el.innerHTML = `<strong>Area:</strong> ${sqft.toLocaleString('en-IN')} Sq.Ft. | <strong>Fair Market Range:</strong><br>
      ₹${estLow.toLocaleString('en-IN')} – <strong>₹${estMid.toLocaleString('en-IN')}</strong> – ₹${estHigh.toLocaleString('en-IN')}<br>
      <small>సూచన: తుది విలువ రోడ్డు వెడల్పు, కార్నర్ బిట్ మరియు SRO మార్కెట్ విలువను బట్టి మారుతుంది.</small>`;
  }
};

window.checkVastuScore = () => {
  const facing = document.getElementById('vastuFacing')?.value || 'East';
  const corner = document.getElementById('vastuCorner')?.checked || false;
  const scores = {
    'East':  { score: 92, note: 'తూర్పు ముఖం (East Facing) — అత్యధిక డిమాండ్ & రీసేల్ విలువ.' },
    'North': { score: 90, note: 'ఉత్తర ముఖం (North Facing) — నివాసం & కమర్షియల్ రెండింటికీ ఉత్తమం.' },
    'West':  { score: 78, note: 'పశ్చిమ ముఖం (West Facing) — సాయంత్రం వెలుతురు, మంచి మార్కెట్ విలువ.' },
    'South': { score: 70, note: 'దక్షిణ ముఖం (South Facing) — సరైన ప్లానింగ్‌తో తక్కువ ధరలో మంచి ఆప్షన్.' }
  };
  const info = scores[facing] || scores['East'];
  const finalScore = Math.min(99, info.score + (corner ? 5 : 0));
  const el = document.getElementById('vastuResult');
  if (el) {
    el.innerHTML = `<strong>${facing} Facing${corner ? ' + Corner' : ''}:</strong> <span class="badge badge-green">${finalScore}/100</span><br><small>${info.note}</small>`;
  }
};

window.calcAffordability = () => {
  const income = Number(document.getElementById('affIncome')?.value || 100000);
  const existingEmi = Number(document.getElementById('affExisting')?.value || 0);
  const downPct = Number(document.getElementById('affDownPct')?.value || 20);
  const maxEmi = Math.max(0, Math.round(income * 0.45 - existingEmi));
  // Approx loan multiplier for 8.65% / 20 yrs (~877 per lakh EMI)
  const approxLoan = Math.round((maxEmi / 877) * 100000);
  const totalBudget = downPct < 100 ? Math.round(approxLoan / (1 - downPct / 100)) : approxLoan;
  const downAmt = Math.max(0, totalBudget - approxLoan);
  const el = document.getElementById('affResult');
  if (el) {
    el.innerHTML = `<strong>Safe Max EMI (45% rule):</strong> ₹${maxEmi.toLocaleString('en-IN')}/mo<br>
      <strong>Est. Loan Eligibility:</strong> ₹${approxLoan.toLocaleString('en-IN')} | <strong>Down Payment (${downPct}%):</strong> ₹${downAmt.toLocaleString('en-IN')}<br>
      <strong>Recommended Property Budget:</strong> <strong>₹${totalBudget.toLocaleString('en-IN')}</strong>`;
  }
};

window.addProjectReview = () => {
  const project = (document.getElementById('rvProject')?.value || 'Green Valley Phase 1').trim();
  const reviewer = (document.getElementById('rvName')?.value || '').trim();
  const rating = Number(document.getElementById('rvRating')?.value || 5);
  const comment = (document.getElementById('rvComment')?.value || '').trim();
  if (!reviewer || !comment) return alert('పేరు మరియు మీ రివ్యూ వ్యాఖ్య తప్పనిసరి.');
  state.projectReviews.unshift({
    id: 'RV-' + String(Date.now()).slice(-4),
    project, reviewer, rating, comment,
    date: new Date().toISOString().slice(0, 10)
  });
  saveState(true);
  renderPanel();
};

function ensureV44MarketPro() {
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;
  if (meta.id !== 'buyer') return;
  if (document.getElementById('bvV44MarketPro')) return;

  const avgRating = state.projectReviews.length
    ? (state.projectReviews.reduce((a, b) => a + Number(b.rating || 5), 0) / state.projectReviews.length).toFixed(1)
    : '5.0';

  content.insertAdjacentHTML('beforeend', `<div id="bvV44MarketPro" style="margin-top:14px;">
    <div class="grid">
      <div class="card">
        <h3>📈 Fair Market Valuation Estimator</h3>
        <div class="input-row">
          <input id="valArea" type="number" value="200" placeholder="Area" />
          <select id="valUnit"><option value="9">Sq.Yd</option><option value="1">Sq.Ft</option><option value="435.6">Cent</option></select>
          <input id="valRate" type="number" value="1850" placeholder="Rate/Sq.Ft ₹" />
        </div>
        <div class="input-row"><button class="btn btn-primary" onclick="calcPropertyValuation()">Estimate Value</button></div>
        <div id="valResult" class="result-box">ప్రాపర్టీ అంచనా విలువ రేంజ్ తెలుసుకోండి.</div>
      </div>

      <div class="card">
        <h3>🧭 Vastu &amp; Resale Demand Score</h3>
        <div class="input-row">
          <select id="vastuFacing">
            <option value="East">East Facing (తూర్పు)</option>
            <option value="North">North Facing (ఉత్తరం)</option>
            <option value="West">West Facing (పశ్చిమం)</option>
            <option value="South">South Facing (దక్షిణం)</option>
          </select>
          <label style="display:flex;align-items:center;gap:6px;font-size:0.83rem;"><input id="vastuCorner" type="checkbox" /> Corner Plot</label>
        </div>
        <div class="input-row"><button class="btn btn-gold" onclick="checkVastuScore()">Check Score</button></div>
        <div id="vastuResult" class="result-box">దిశ మరియు కార్నర్ బిట్ ఆధారంగా మార్కెట్ డిమాండ్ స్కోర్.</div>
      </div>
    </div>

    <div class="grid" style="margin-top:14px;">
      <div class="card">
        <h3>💰 Home Affordability &amp; Down-Payment Planner</h3>
        <div class="input-row">
          <input id="affIncome" type="number" value="100000" placeholder="Monthly Income ₹" />
          <input id="affExisting" type="number" value="0" placeholder="Existing EMIs ₹" />
          <input id="affDownPct" type="number" value="20" placeholder="Down Payment %" />
        </div>
        <div class="input-row"><button class="btn btn-navy" onclick="calcAffordability()">Calculate Budget</button></div>
        <div id="affResult" class="result-box">మీ ఆదాయం ఆధారంగా సురక్షిత ప్రాపర్టీ బడ్జెట్.</div>
      </div>

      <div class="card">
        <h3>⭐ Verified Buyer Reviews (${avgRating} ★ • ${state.projectReviews.length})</h3>
        <div class="input-row">
          <input id="rvProject" value="Green Valley Phase 1" placeholder="Project Name" />
          <input id="rvName" placeholder="Your Name" />
          <select id="rvRating"><option value="5">5 ★</option><option value="4">4 ★</option><option value="3">3 ★</option><option value="2">2 ★</option><option value="1">1 ★</option></select>
        </div>
        <div class="input-row">
          <input id="rvComment" placeholder="మీ అనుభవం / రివ్యూ..." />
          <button class="btn btn-primary" onclick="addProjectReview()">+ Post</button>
        </div>
        <div style="margin-top:8px;">
          ${(state.projectReviews || []).slice(0, 5).map(r => `<div class="list-row"><strong>${r.project}</strong> • ${'★'.repeat(r.rating)} <small>(${r.reviewer}, ${r.date})</small><br><small>${r.comment}</small></div>`).join('')}
        </div>
      </div>
    </div>
  </div>`);
}

const _v43RenderPanel = renderPanel;
renderPanel = function() {
  _v43RenderPanel();
  ensureV44MarketPro();
};

setTimeout(ensureV44MarketPro, 280);

// =====================================================================
// BhuVetra OS v45 — Production Master Pack
// 1. Auth Token-Aware Cloud Sync (auto-uses supaAuthSession.access_token)
// 2. Ecosystem Live Connectors (RuroSwift Tracking ID, Stamprivo QR, Hynorq POS)
// 3. Per-Property Share Card & Copyable Pitch (WhatsApp / Social)
// 4. Realtime & Edge Function Deployment Blueprint (in-app)
// =====================================================================

// Helper: returns Authorization Bearer token (Auth user JWT if signed in, else anonKey)
window.getSupaAuthHeaders = (extra = {}) => {
  const { anonKey } = getSupabaseConfig();
  const bearer = (typeof supaAuthSession !== 'undefined' && supaAuthSession?.access_token)
    ? supaAuthSession.access_token
    : anonKey;
  return {
    apikey: anonKey,
    Authorization: `Bearer ${bearer}`,
    ...extra
  };
};

// Upgrade Cloud Sync helpers to automatically use Auth JWT when logged in
window.pushStateToCloud = async (manual = false) => {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) { if (manual) alert('Set Supabase URL & Anon Key in Panel 9.'); return false; }
  const res = await fetch(`${url}/rest/v1/app_state_snapshot?on_conflict=state_key`, {
    method: 'POST',
    headers: window.getSupaAuthHeaders({
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal'
    }),
    body: JSON.stringify({ state_key: 'bhuvetra_main', payload: state, updated_at: new Date().toISOString() })
  });
  if (res.ok) {
    state.lastCloudSync = new Date().toLocaleTimeString('en-IN');
    saveState(false); updateCloudBadge();
    if (manual) {
      const mode = (typeof supaAuthSession !== 'undefined' && supaAuthSession?.access_token) ? 'Auth JWT' : 'Anon Key';
      alert(`Synced to Supabase Cloud! (${mode})`);
    }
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
    headers: window.getSupaAuthHeaders()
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

// Upgrade relational upsert/fetch helpers to use Auth JWT when signed in
const _v44SupaUpsertRow = typeof supaUpsertRow === 'function' ? supaUpsertRow : null;
supaUpsertRow = async (table, row) => {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) return false;
  try {
    const res = await fetch(`${url}/rest/v1/${table}?on_conflict=id`, {
      method: 'POST',
      headers: window.getSupaAuthHeaders({
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      }),
      body: JSON.stringify(row)
    });
    return res.ok;
  } catch (_) {
    return false;
  }
};

supaFetchTable = async (table, limit = 100) => {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) return null;
  try {
    const res = await fetch(`${url}/rest/v1/${table}?select=*&order=created_at.desc&limit=${limit}`, {
      headers: window.getSupaAuthHeaders()
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (_) {
    return null;
  }
};

// Ecosystem: Generate RuroSwift Tracking ID + Stamprivo / Hynorq onboarding link
window.bvCreateRuroSwiftPickup = () => {
  const trackId = 'RS-BV-' + Date.now().toString(36).toUpperCase().slice(-6);
  const route = 'Srikakulam -> Visakhapatnam (Doc Pickup)';
  if (!Array.isArray(state.logisticsPickups)) state.logisticsPickups = [];
  state.logisticsPickups.unshift({
    id: trackId,
    channel: 'RuroSwift',
    item: 'Original EC / Link Docs Packet',
    route,
    status: 'Scheduled'
  });
  queueWebhookAlert('doc_pickup_requested', trackId, 'ruroswift');
  saveState(true);
  renderPanel();
};

window.bvCopyPropertySharePitch = (propId) => {
  const p = (state.universalProps || []).find(x => x.id === propId);
  if (!p) return;
  const brand = state.brandProfile || { orgName: 'BhuVetra OS', phone: '+91 7013094050' };
  const pitch = `${p.title}\n📍 ${p.loc}\n📐 ${p.area} | 💰 ${p.price}\n✨ ${p.tag}\n📞 ${brand.phone} (${brand.orgName})\n🔗 https://lokanadham-lab.github.io/bhuvetra-os/`;
  try { navigator.clipboard?.writeText(pitch); } catch (_) {}
  alert('షేర్ పిచ్ కాపీ అయింది!\n\n' + pitch);
};

// Inject v45 Production Controls in Super Admin & Legal Panels
function ensureV45ProductionMaster() {
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (!isPanelUnlocked(meta.id)) return;

  if (meta.id === 'superadmin' && !document.getElementById('bvV45ProdCard')) {
    const authMode = (typeof supaAuthSession !== 'undefined' && supaAuthSession?.access_token)
      ? `<span class="badge badge-green">AUTH JWT ACTIVE</span> ${supaAuthSession.email}`
      : `<span class="badge badge-gold">ANON MODE</span> (Sign in above to test JWT RLS)`;
    content.insertAdjacentHTML('beforeend', `<div id="bvV45ProdCard" class="card" style="margin-top:14px;">
      <h3>🚀 v45 Production Master &amp; Ecosystem Bridge</h3>
      <div class="result-box"><strong>Cloud Sync Auth Mode:</strong> ${authMode}</div>
      <div class="input-row">
        <button class="btn btn-primary" onclick="bvCreateRuroSwiftPickup()">🚚 Generate RuroSwift Doc Pickup ID</button>
        <button class="btn btn-navy" onclick="copyEcosystemHook('stamprivo')">🏪 Stamprivo QR Link</button>
        <button class="btn btn-navy" onclick="copyEcosystemHook('hynorq')">🧾 Hynorq POS Link</button>
      </div>
      <div class="list-row" style="margin-top:8px;border:none;">
        <small><strong>Next Server Step:</strong> Deploy <code>supabase/functions/notify-lead</code> &amp; enable RLS via <code>v40_security.sql</code> after field testing.</small>
      </div>
    </div>`);
  }

  if (meta.id === 'legal' && !document.getElementById('bvV45LegalPickup')) {
    content.insertAdjacentHTML('beforeend', `<div id="bvV45LegalPickup" class="card" style="margin-top:14px;">
      <h3>🚚 Original Docs Pickup (RuroSwift)</h3>
      <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">SRO / EC / Link Documents పికప్ కోసం ఒక క్లిక్‌తో ట్రాకింగ్ ID జనరేట్ చేయండి.</p>
      <button class="btn btn-gold" onclick="bvCreateRuroSwiftPickup()">+ Create RuroSwift Pickup Ticket</button>
    </div>`);
  }
}

const _v44RenderPanel = renderPanel;
renderPanel = function() {
  _v44RenderPanel();
  ensureV45ProductionMaster();
};

setTimeout(ensureV45ProductionMaster, 300);

// =====================================================================
// BhuVetra OS v45.1 — Clean Cache/Session Reset & Brand Hygiene
// =====================================================================
window.bvHardResetLocalSession = async () => {
  if (!confirm('పాత లోకల్ సెషన్, డెమో క్యాష్ మరియు Service Worker క్లియర్ చేసి v45 రీలోడ్ చేయాలా?')) return;
  try {
    localStorage.removeItem('bhuvetra_os_state_v20');
    localStorage.removeItem('bhuvetra_role_auth_v20');
    localStorage.removeItem('bhuvetra_supa_auth_v40');
    if (typeof authState !== 'undefined') authState.activeRoleSession = null;
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.unregister()));
    }
  } catch (_) {}
  location.reload();
};

const _v45RenderPanel = renderPanel;
renderPanel = function() {
  _v45RenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (meta.id === 'superadmin' && isPanelUnlocked('superadmin') && !document.getElementById('bvV45ResetCard')) {
    content.insertAdjacentHTML('beforeend', `<div id="bvV45ResetCard" class="card" style="margin-top:14px;">
      <h3>🧹 Cache &amp; Session Reset (v45.1)</h3>
      <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">పాత Service Worker క్యాష్ మరియు Role సెషన్ క్లియర్ చేయడానికి:</p>
      <button class="btn btn-gold" onclick="bvHardResetLocalSession()">🔄 Clear Cache &amp; Reload v45</button>
    </div>`);
  }
};

// =====================================================================
// BhuVetra OS v45.2 — Guaranteed Top-of-Panel Supabase Auth JWT Card
// Ensures Email/Password Auth login is always visible in 9. Super Admin OS
// and cleanly refreshes AUTH JWT ACTIVE + Sync actions.
// =====================================================================
window.renderSupaAuthTopCardHtml = () => {
  const active = (typeof supaAuthSession !== 'undefined' && supaAuthSession?.access_token);
  const emailVal = (typeof supaAuthSession !== 'undefined' && supaAuthSession?.email)
    ? supaAuthSession.email
    : 'lokanadham505@gmail.com';
  const uidVal = (typeof supaAuthSession !== 'undefined' && supaAuthSession?.user_id)
    ? supaAuthSession.user_id
    : 'd021b6d2-04e1-40cf-8070-a65cc0f2c47c';

  const statusBadge = active
    ? `<span class="badge badge-green">AUTH JWT ACTIVE</span> <strong>${emailVal}</strong> <small>(UID: <code>${uidVal}</code>)</small>`
    : `<span class="badge badge-gold">ANON MODE</span> Sign in with your Supabase Auth account to activate JWT RLS.`;

  return `<div id="bvV452AuthTopCard" class="card" style="margin-bottom:14px;border-left:4px solid #0E9F6E;">
    <h3>🔐 Supabase Auth JWT Login (v45.2)</h3>
    <div class="result-box" style="margin-bottom:10px;">${statusBadge}</div>
    <div class="input-row">
      <input id="bvAuthEmail" type="email" placeholder="Admin Email" value="${emailVal}" />
      <input id="bvAuthPass" type="password" placeholder="Supabase Auth Password" />
      <button class="btn btn-primary" onclick="signInSupabaseEmail()">🔑 Sign In (JWT)</button>
      ${active ? `<button class="btn btn-navy" onclick="signOutSupabaseEmail()">Sign Out</button>` : ''}
    </div>
    <div class="input-row" style="margin-top:8px;">
      <button class="btn btn-navy" onclick="pushStateToCloud(true)">☁️ Push Snapshot</button>
      <button class="btn btn-navy" onclick="pullStateFromCloud(true)">⬇️ Pull Snapshot</button>
      <button class="btn btn-gold" onclick="pushAllRelational(true)">⬆️ Push All Tables</button>
      <button class="btn btn-navy" onclick="pullRelationalTables(true)">⬇️ Pull All Tables</button>
    </div>
    <div id="bvAuthStatus" style="font-size:0.82rem;color:#0E9F6E;margin-top:6px;"></div>
  </div>`;
};

const _v451RenderPanel = renderPanel;
renderPanel = function() {
  _v451RenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (meta.id === 'superadmin' && isPanelUnlocked('superadmin')) {
    const existing = document.getElementById('bvV452AuthTopCard');
    if (existing) existing.remove();
    content.insertAdjacentHTML('afterbegin', window.renderSupaAuthTopCardHtml());
  }
};

setTimeout(() => {
  if (state.currentPanel === 'superadmin' && isPanelUnlocked('superadmin')) {
    renderPanel();
  }
}, 120);

// =====================================================================
// BhuVetra OS v45.3 — Direct WhatsApp Support (917013094050)
// =====================================================================
(function ensureDirectWhatsappSupport() {
  const targetHref = 'https://wa.me/917013094050?text=Hello%20BhuVetra%20Team%2C%20I%20would%20like%20details%20on%20verified%20plots.';
  const fixAnchors = () => {
    document.querySelectorAll('a[href*="wa.me/?text="]').forEach(a => {
      a.href = a.href.replace('https://wa.me/?text=', 'https://wa.me/917013094050?text=');
    });
  };
  const _v452RenderPanel = typeof renderPanel === 'function' ? renderPanel : null;
  if (_v452RenderPanel) {
    renderPanel = function() {
      _v452RenderPanel();
      fixAnchors();
    };
  }
  setTimeout(fixAnchors, 180);
})();

// =====================================================================
// BhuVetra OS v46 — 15-Feature Core Client Pack & Super Admin Hub
// =====================================================================
state.kycProfiles = Array.isArray(state.kycProfiles) && state.kycProfiles.length ? state.kycProfiles : [
  { id: 'KYC-01', partyType: 'AGENT_CP', name: 'CP-01 Verified Desk', phone: '+91 7013094050', reraId: 'APRERA-CP-01', status: 'VERIFIED' }
];
state.auditTrail = Array.isArray(state.auditTrail) ? state.auditTrail : [];
state.waQueue = Array.isArray(state.waQueue) ? state.waQueue : [];

window.bvRecordAudit = (entityType, entityId, action, meta = {}) => {
  state.auditTrail.unshift({
    id: 'AUD-' + Date.now(),
    actor: (typeof supaAuthSession !== 'undefined' && supaAuthSession?.email) || authState.activeRoleSession?.user || 'guest',
    role: authState.activeRoleSession?.panelId || 'buyer',
    entityType, entityId, action, meta,
    at: new Date().toISOString()
  });
  state.auditTrail = state.auditTrail.slice(0, 200);
  saveState(false);
};

window.bvCheckDuplicateProperty = (district, surveyNo, phone) => {
  const normSy = String(surveyNo || '').trim().toLowerCase();
  const normPh = String(phone || '').replace(/\D/g, '').slice(-10);
  const dupProp = Boolean(normSy && (state.universalProps || []).some(p =>
    String(p.loc || '').toLowerCase().includes(String(district || '').toLowerCase()) &&
    String(p.tag || '').toLowerCase().includes(normSy)
  ));
  const dupLead = Boolean(normPh && (state.leads || []).some(l =>
    String(l.phone || '').replace(/\D/g, '').endsWith(normPh)
  ));
  return { dupProp, dupLead };
};

window.bvAutoAssignAgent = (district = '') => {
  const agents = (state.kycProfiles || []).filter(k => k.partyType === 'AGENT_CP' && k.status === 'VERIFIED');
  if (!agents.length) return 'UNASSIGNED_KYC_PENDING';
  const idx = (state.leads || []).length % agents.length;
  return `${agents[idx].name} (${district || 'ORG-01'})`;
};

window.bvQueueWhatsAppNotify = (templateName, phone = '917013094050', payload = {}) => {
  state.waQueue.unshift({
    id: 'WA-' + String(Date.now()).slice(-5),
    templateName, phone, payload,
    status: 'QUEUED',
    at: new Date().toLocaleString('en-IN')
  });
  bvRecordAudit('whatsapp_notification', phone, templateName, payload);
};

window.bvGetAdminAnalytics = () => ({
  totalProperties: (state.universalProps || []).length,
  totalLeads: (state.leads || []).length,
  openDisputes: (state.disputes || []).filter(d => d.status !== 'Resolved').length,
  verifiedKyc: (state.kycProfiles || []).filter(k => k.status === 'VERIFIED').length,
  fraudAlerts: (state.fraudFlags || []).length,
  queuedWa: (state.waQueue || []).length
});

window.bvAddKycProfile = () => {
  const partyType = document.getElementById('kycType')?.value || 'AGENT_CP';
  const name = (document.getElementById('kycName')?.value || '').trim();
  const phone = (document.getElementById('kycPhone')?.value || '').trim();
  const reraId = (document.getElementById('kycRera')?.value || '').trim();
  if (!name || !phone) return alert('Name and phone are required.');
  const rec = { id: 'KYC-' + String(Date.now()).slice(-4), partyType, name, phone, reraId, status: 'VERIFIED' };
  state.kycProfiles.unshift(rec);
  bvRecordAudit('kyc_profiles', rec.id, 'KYC_VERIFIED', { partyType, reraId });
  saveState(true);
  renderPanel();
};

window.renderV46HubHtml = () => {
  const k = window.bvGetAdminAnalytics();
  return `<div id="bvV46HubCard" class="card" style="margin-top:14px;border-left:4px solid #0F2A44;">
    <h3>📊 v46 Admin Analytics, KYC &amp; Audit Hub</h3>
    <div class="input-row" style="margin-bottom:8px;">
      <span class="badge badge-navy">Props: ${k.totalProperties}</span>
      <span class="badge badge-green">KYC Verified: ${k.verifiedKyc}</span>
      <span class="badge badge-gold">Leads: ${k.totalLeads}</span>
      <span class="badge badge-red">Open Disputes: ${k.openDisputes}</span>
      <span class="badge badge-navy">WA Queue: ${k.queuedWa}</span>
    </div>
    <div class="input-row">
      <select id="kycType">
        <option value="AGENT_CP">Agent / CP</option>
        <option value="BUYER">Buyer</option>
        <option value="SELLER">Seller</option>
      </select>
      <input id="kycName" placeholder="Full Name" />
      <input id="kycPhone" placeholder="Phone (+91...)" />
      <input id="kycRera" placeholder="RERA / ID (optional)" />
      <button class="btn btn-primary" onclick="bvAddKycProfile()">+ Verify KYC</button>
    </div>
    ${(state.kycProfiles || []).slice(0, 5).map(p => `<div class="list-row"><strong>${p.name}</strong> (${p.partyType}) • ${p.phone} <span class="badge badge-green">${p.status}</span></div>`).join('')}
  </div>`;
};

const _v453RenderPanel = renderPanel;
renderPanel = function() {
  _v453RenderPanel();
  if (!content) return;
  const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
  if (meta.id === 'superadmin' && isPanelUnlocked('superadmin') && !document.getElementById('bvV46HubCard')) {
    content.insertAdjacentHTML('beforeend', window.renderV46HubHtml());
  }
};

// =====================================================================
// BhuVetra OS v47 — UI Hygiene, Non-Blocking Duplicate Guard & Edge Hook
// =====================================================================
(function bhuvetraV47Polish() {
  const _v46RenderPanel = typeof renderPanel === 'function' ? renderPanel : null;
  if (_v46RenderPanel) {
    renderPanel = function() {
      _v46RenderPanel();
      if (!content) return;
      const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
      if (meta.id === 'superadmin' && isPanelUnlocked('superadmin')) {
        // Hide legacy duplicate v40 auth card while keeping brand/webhook tools
        const v40Card = document.getElementById('bvV40AuthCard');
        if (v40Card) {
          const authBox = v40Card.querySelector('.result-box');
          const authRow = v40Card.querySelector('.input-row');
          const authStatus = document.getElementById('bvAuthStatus');
          if (authBox) authBox.style.display = 'none';
          if (authRow) authRow.style.display = 'none';
          if (authStatus) authStatus.style.display = 'none';
        }
      }
    };
  }

  // Wrap addUniversalProperty to warn on duplicate survey_no without blocking
  const _origAddProp = window.addUniversalProperty;
  if (typeof _origAddProp === 'function') {
    window.addUniversalProperty = function() {
      const loc = (document.getElementById('upLoc')?.value || '').trim();
      const tag = (document.getElementById('upTag')?.value || '').trim();
      const match = (state.universalProps || []).find(p =>
        tag && String(p.tag || '').toLowerCase().includes(tag.toLowerCase()) &&
        loc && String(p.loc || '').toLowerCase().includes(loc.toLowerCase())
      );
      if (match) {
        state.fraudFlags = Array.isArray(state.fraudFlags) ? state.fraudFlags : [];
        state.fraudFlags.unshift({
          id: 'FRD-' + String(Date.now()).slice(-4),
          surveyNo: tag,
          reason: `Possible duplicate in ${loc} (matches ${match.id})`,
          risk: 'Medium',
          status: 'Flagged'
        });
      }
      _origAddProp();
      if (typeof window.bvRecordAudit === 'function') {
        const latest = state.universalProps?.[0];
        if (latest) window.bvRecordAudit('properties', latest.id, 'PROPERTY_ADDED', { loc, tag });
      }
    };
  }
})();

// =====================================================================
// BhuVetra OS v48 — Direct Relational Sync for kyc_profiles & properties
// =====================================================================
(function bhuvetraV48RelationalSync() {
  const _origPushAll = window.pushAllRelational;
  const _origPullAll = window.pullRelationalTables;

  window.pushKycRelational = async () => {
    const jobs = (state.kycProfiles || []).map(k => supaUpsertRow('kyc_profiles', {
      org_id: 'ORG-01',
      party_type: k.partyType || 'AGENT_CP',
      full_name: k.name || '',
      phone: k.phone || '',
      rera_id: k.reraId || '',
      kyc_status: k.status || 'PENDING',
      pan_verified: String(k.status || '').toUpperCase() === 'VERIFIED'
    }));
    const res = await Promise.all(jobs);
    return res.filter(Boolean).length;
  };

  window.pushPropertiesRelational = async () => {
    const props = (state.universalProps || []).map(p => supaUpsertRow('properties', {
      id: p.id,
      org_id: 'ORG-01',
      category: ['plots','apartments','villas','independent','commercial','farmlands','rentals'].includes(p.cat) ? p.cat : 'plots',
      title: p.title || '',
      state_name: state.locationFilter?.state || 'Andhra Pradesh',
      district_name: (p.loc || state.locationFilter?.district || 'Visakhapatnam').split(',').pop().trim(),
      area_label: p.area || '',
      price_label: p.price || '',
      status: String(p.status || 'verified').toLowerCase()
    }));
    const res = await Promise.all(props);
    return res.filter(Boolean).length;
  };

  if (typeof _origPushAll === 'function') {
    window.pushAllRelational = async (manual = false) => {
      const okCore = await _origPushAll(false);
      const [kycOk, propOk] = await Promise.all([
        window.pushKycRelational(),
        window.pushPropertiesRelational()
      ]);
      if (manual) {
        alert(`v48 Relational Push Complete: Core=${okCore ? 'OK' : 'PARTIAL'}, KYC=${kycOk} synced, Properties=${propOk} synced.`);
      }
      return Boolean(okCore);
    };
  }

  if (typeof _origPullAll === 'function') {
    window.pullRelationalTables = async (manual = false) => {
      await _origPullAll(false);
      const [kycRows, propRows] = await Promise.all([
        supaFetchTable('kyc_profiles', 100),
        supaFetchTable('properties', 100)
      ]);
      if (Array.isArray(kycRows) && kycRows.length) {
        state.kycProfiles = kycRows.map(r => ({
          id: r.id,
          partyType: r.party_type || 'AGENT_CP',
          name: r.full_name || '',
          phone: r.phone || '',
          reraId: r.rera_id || '',
          status: r.kyc_status || 'PENDING'
        }));
      }
      if (Array.isArray(propRows) && propRows.length) {
        state.universalProps = propRows.map(r => ({
          id: r.id,
          cat: r.category || 'plots',
          title: r.title || '',
          loc: [r.village_name, r.district_name].filter(Boolean).join(', ') || r.district_name || '',
          area: r.area_label || '',
          price: r.price_label || '',
          tag: r.lp_rera_no || 'Verified Listing',
          status: r.status || 'Verified'
        }));
      }
      saveState(false);
      renderPanel();
      if (manual) alert('v48 Relational Pull Complete (including KYC & Properties).');
    };
  }

  const _origAddKyc = window.bvAddKycProfile;
  if (typeof _origAddKyc === 'function') {
    window.bvAddKycProfile = async function() {
      _origAddKyc();
      await window.pushKycRelational().catch(() => {});
    };
  }
})();

// =====================================================================
// BhuVetra OS v49 — Dynamic Multi-Tenant Org Isolation (org_id)
// =====================================================================
(function bhuvetraV49OrgIsolation() {
  const ORG_KEY = 'bhuvetra_active_org_v49';
  const getActiveOrgId = () => {
    try {
      const saved = localStorage.getItem(ORG_KEY);
      if (saved) return saved;
    } catch (_) {}
    const fromTenant = state.tenants?.[0]?.id;
    return fromTenant || 'ORG-01';
  };
  const setActiveOrgId = (orgId) => {
    const clean = String(orgId || 'ORG-01').trim() || 'ORG-01';
    try { localStorage.setItem(ORG_KEY, clean); } catch (_) {}
    if (Array.isArray(state.tenants) && state.tenants[0]) {
      state.tenants[0].id = clean;
    }
    saveState(false);
    renderPanel();
  };
  window.bvGetActiveOrgId = getActiveOrgId;
  window.bvSetActiveOrgId = setActiveOrgId;

  const getSnapshotKey = () => {
    const orgId = getActiveOrgId();
    return orgId === 'ORG-01' ? 'bhuvetra_main' : `bhuvetra_org_${orgId}`;
  };

  window.pushStateToCloud = async (manual = false) => {
    const { url, anonKey } = getSupabaseConfig();
    if (!url || !anonKey) { if (manual) alert('Set Supabase URL & Anon Key in Panel 9.'); return false; }
    const stateKey = getSnapshotKey();
    const res = await fetch(`${url}/rest/v1/app_state_snapshot?on_conflict=state_key`, {
      method: 'POST',
      headers: window.getSupaAuthHeaders({
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      }),
      body: JSON.stringify({ state_key: stateKey, payload: state, updated_at: new Date().toISOString() })
    });
    if (res.ok) {
      state.lastCloudSync = new Date().toLocaleTimeString('en-IN');
      saveState(false); updateCloudBadge();
      if (manual) alert(`Synced to Supabase Cloud (${stateKey})!`);
      return true;
    }
    return false;
  };

  window.pullStateFromCloud = async (manual = false) => {
    const { url, anonKey } = getSupabaseConfig();
    if (!url || !anonKey) { if (manual) alert('Set Supabase URL & Anon Key in Panel 9.'); return false; }
    const stateKey = getSnapshotKey();
    const res = await fetch(`${url}/rest/v1/app_state_snapshot?state_key=eq.${encodeURIComponent(stateKey)}&select=payload`, {
      headers: window.getSupaAuthHeaders()
    });
    if (!res.ok) return false;
    const rows = await res.json();
    if (rows?.[0]?.payload) {
      state = { ...state, ...rows[0].payload, lastCloudSync: new Date().toLocaleTimeString('en-IN') };
      saveState(false); renderPanel(); updateCloudBadge();
      if (manual) alert(`Cloud state restored (${stateKey})!`);
      return true;
    }
    return false;
  };

  window.pushKycRelational = async () => {
    const orgId = getActiveOrgId();
    const jobs = (state.kycProfiles || []).map(k => supaUpsertRow('kyc_profiles', {
      org_id: orgId,
      party_type: k.partyType || 'AGENT_CP',
      full_name: k.name || '',
      phone: k.phone || '',
      rera_id: k.reraId || '',
      kyc_status: k.status || 'PENDING',
      pan_verified: String(k.status || '').toUpperCase() === 'VERIFIED'
    }));
    const res = await Promise.all(jobs);
    return res.filter(Boolean).length;
  };

  window.pushPropertiesRelational = async () => {
    const orgId = getActiveOrgId();
    const props = (state.universalProps || []).map(p => supaUpsertRow('properties', {
      id: p.id,
      org_id: orgId,
      category: ['plots','apartments','villas','independent','commercial','farmlands','rentals'].includes(p.cat) ? p.cat : 'plots',
      title: p.title || '',
      state_name: state.locationFilter?.state || 'Andhra Pradesh',
      district_name: (p.loc || state.locationFilter?.district || 'Visakhapatnam').split(',').pop().trim(),
      area_label: p.area || '',
      price_label: p.price || '',
      status: String(p.status || 'verified').toLowerCase()
    }));
    const res = await Promise.all(props);
    return res.filter(Boolean).length;
  };

  const _origPushAll = window.pushAllRelational;
  if (typeof _origPushAll === 'function') {
    window.pushAllRelational = async (manual = false) => {
      const orgId = getActiveOrgId();
      const jobs = [];
      for (const l of (state.leads || [])) {
        jobs.push(supaUpsertRow('leads', {
          id: l.id, org_id: orgId, name: l.name, phone: l.phone, lang: l.lang || 'te',
          status: l.status || 'Locked', cp_code: l.cp || 'CP-01',
          lock_days: l.lockDays ?? 60, sla_minutes: l.slaMinutes ?? 10
        }));
      }
      for (const d of (state.disputes || [])) {
        jobs.push(supaUpsertRow('disputes', {
          id: d.id, org_id: orgId, panel: d.panel || 'buyer', plot_id: d.plotId || '',
          issue_type: d.type || 'General', severity: d.severity || 'High',
          status: d.status || 'Open', resolution: d.resolution || ''
        }));
      }
      for (const c of (state.commissions || [])) {
        jobs.push(supaUpsertRow('commissions', {
          id: c.id, org_id: orgId, cp_code: c.cp || 'CP-01', deal_plot_id: c.deal || '',
          amount: Number(c.amount || 0), tds_194h: Number(c.tds194h || 0),
          clawback: Number(c.clawback || 0), status: c.status || 'Approved'
        }));
      }
      const [coreRes, kycOk, propOk] = await Promise.all([
        Promise.all(jobs),
        window.pushKycRelational(),
        window.pushPropertiesRelational()
      ]);
      const coreOk = coreRes.filter(Boolean).length;
      if (manual) {
        alert(`v49 Org Push (${orgId}) Complete: Core=${coreOk}/${coreRes.length}, KYC=${kycOk}, Properties=${propOk}.`);
      }
      return coreOk === coreRes.length;
    };
  }

  const _v48RenderPanel = typeof renderPanel === 'function' ? renderPanel : null;
  if (_v48RenderPanel) {
    renderPanel = function() {
      _v48RenderPanel();
      if (!content) return;
      const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
      if (meta.id === 'superadmin' && isPanelUnlocked('superadmin') && !document.getElementById('bvV49OrgCard')) {
        const orgId = getActiveOrgId();
        const orgOpts = (state.tenants || []).map(t => `<option value="${t.id}" ${t.id===orgId?'selected':''}>${t.id} — ${t.name}</option>`).join('');
        content.insertAdjacentHTML('beforeend', `<div id="bvV49OrgCard" class="card" style="margin-top:14px;border-left:4px solid #D4AF37;">
          <h3>🏢 v49 Multi-Tenant Org Isolation (Active: <code>${orgId}</code>)</h3>
          <div class="input-row">
            <select id="bvOrgSelect">${orgOpts || '<option value="ORG-01">ORG-01</option>'}</select>
            <input id="bvOrgCustom" placeholder="Or new Org ID (e.g. ORG-02)" />
            <button class="btn btn-gold" onclick="bvSetActiveOrgId(document.getElementById('bvOrgCustom').value || document.getElementById('bvOrgSelect').value)">Switch Org</button>
          </div>
          <small style="color:#64748B;display:block;margin-top:6px;">Snapshot Key: <code>${getSnapshotKey()}</code> • All relational pushes use <code>org_id = ${orgId}</code>.</small>
        </div>`);
      }
    };
  }
})();

// =====================================================================
// BhuVetra OS v50 — Org-Scoped Registration Forms, Printable ID Cards
// (All 9 Positions incl. Channel Partner / Wealth Advisor),
// Strict Org Isolation + Buyer/NRI Public Directory & Audit Sync
// =====================================================================
(function bhuvetraV50OrgStaffAndIdCards() {
  const POSITIONS = [
    { code: 'BUYER_NRI',       label: 'Buyer / NRI',            panel: 'buyer' },
    { code: 'LAND_OWNER',      label: 'Owner / JV',             panel: 'owner' },
    { code: 'CHANNEL_PARTNER', label: 'Channel Partner / Wealth Advisor', panel: 'advisor' },
    { code: 'ACADEMY_LEARNER', label: 'Academy Learner (LMS)',  panel: 'academy' },
    { code: 'TELECALLER_AI',   label: 'Telecaller & AI Desk',   panel: 'telecaller' },
    { code: 'SITE_OPS',        label: 'Site Operations',        panel: 'siteops' },
    { code: 'LEGAL_REGISTRY',  label: 'Legal & Registry Desk',  panel: 'legal' },
    { code: 'BUILDER_ADMIN',   label: 'Builder Admin',          panel: 'builder' },
    { code: 'SUPER_ADMIN',     label: 'Super Admin OS',         panel: 'superadmin' }
  ];

  const getOrgId = () => (typeof window.bvGetActiveOrgId === 'function' ? window.bvGetActiveOrgId() : 'ORG-01');
  const getOrgName = () => {
    const orgId = getOrgId();
    const t = (state.tenants || []).find(x => x.id === orgId);
    return t?.name || state.brandProfile?.orgName || 'Lokanadha Sarvabhouma Enterprises';
  };

  state.orgRegistrations = Array.isArray(state.orgRegistrations) && state.orgRegistrations.length
    ? state.orgRegistrations
    : [
        {
          id: 'BV-ID-ORG01-CP01',
          orgId: 'ORG-01',
          orgName: 'Aduri / BhuVetra Demo Org',
          positionCode: 'CHANNEL_PARTNER',
          positionLabel: 'Channel Partner / Wealth Advisor',
          fullName: 'Lokanadham G',
          phone: '+91 7013094050',
          email: 'lokanadham505@gmail.com',
          reraOrLicense: 'APRERA-CP-01',
          zone: 'Visakhapatnam',
          status: 'VERIFIED',
          issuedAt: '2026-12-21'
        }
      ];

  const getOrgStaff = (orgId = getOrgId()) =>
    (state.orgRegistrations || []).filter(r => (r.orgId || 'ORG-01') === orgId);

  window.bvRegisterOrgPosition = () => {
    const orgId = getOrgId();
    const orgName = getOrgName();
    const posCode = document.getElementById('bvRegPos')?.value || 'CHANNEL_PARTNER';
    const posObj = POSITIONS.find(p => p.code === posCode) || POSITIONS[2];
    const fullName = (document.getElementById('bvRegName')?.value || '').trim();
    const phone = (document.getElementById('bvRegPhone')?.value || '').trim();
    const email = (document.getElementById('bvRegEmail')?.value || '').trim();
    const reraOrLicense = (document.getElementById('bvRegLicense')?.value || '').trim();
    const zone = (document.getElementById('bvRegZone')?.value || state.locationFilter?.district || 'Visakhapatnam').trim();

    if (!fullName || !phone) {
      return alert('పూర్తి పేరు మరియు ఫోన్ నంబర్ తప్పనిసరి.');
    }

    const shortOrg = orgId.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    const shortPos = posCode.split('_').map(w => w[0]).join('');
    const cardId = `BV-${shortOrg}-${shortPos}-${String(Date.now()).slice(-4)}`;

    const rec = {
      id: cardId,
      orgId,
      orgName,
      positionCode: posCode,
      positionLabel: posObj.label,
      fullName,
      phone,
      email,
      reraOrLicense: reraOrLicense || 'ORG-VERIFIED',
      zone,
      status: 'VERIFIED',
      issuedAt: new Date().toISOString().slice(0, 10)
    };

    state.orgRegistrations.unshift(rec);

    // Also mirror into kycProfiles for analytics & relational sync
    state.kycProfiles = Array.isArray(state.kycProfiles) ? state.kycProfiles : [];
    state.kycProfiles.unshift({
      id: cardId,
      orgId,
      partyType: posCode === 'BUYER_NRI' ? 'BUYER' : posCode === 'LAND_OWNER' ? 'SELLER' : 'AGENT_CP',
      name: `${fullName} (${posObj.label})`,
      phone,
      reraId: rec.reraOrLicense,
      status: 'VERIFIED'
    });

    if (typeof window.bvRecordAudit === 'function') {
      window.bvRecordAudit('org_registrations', cardId, 'POSITION_REGISTERED', { orgId, posCode, fullName });
    }
    if (typeof window.bvQueueWhatsAppNotify === 'function') {
      window.bvQueueWhatsAppNotify('id_card_issued', '917013094050', { cardId, orgId, posCode, fullName });
    }

    saveState(true);
    if (typeof window.pushKycRelational === 'function') {
      window.pushKycRelational().catch(() => {});
    }
    renderPanel();
    alert(`ID Card Issued: ${cardId} (${orgId})`);
  };

  window.bvPrintStaffIdCard = (cardId) => {
    const rec = (state.orgRegistrations || []).find(r => r.id === cardId);
    if (!rec) return alert('ID Card record not found.');
    const qrText = encodeURIComponent(`BHUVETRA|${rec.orgId}|${rec.id}|${rec.positionCode}|${rec.fullName}|${rec.phone}`);
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${qrText}`;
    const w = window.open('', '_blank', 'width=520,height=740');
    w.document.write(`<!DOCTYPE html><html><head><title>ID Card - ${rec.id}</title>
      <style>
        body{font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#F1F5F9;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;}
        .id-card{width:340px;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 12px 30px rgba(15,42,68,0.18);border:2px solid #0F2A44;}
        .top{background:linear-gradient(135deg,#0F2A44,#163d63);color:#fff;padding:18px;text-align:center;}
        .pill{display:inline-block;background:#D4AF37;color:#0F2A44;font-weight:700;font-size:11px;padding:3px 10px;border-radius:999px;margin-top:6px;}
        .body{padding:18px;text-align:center;}
        .name{font-size:20px;font-weight:800;color:#0F2A44;margin:6px 0 2px;}
        .role{font-size:13px;font-weight:700;color:#0E9F6E;margin-bottom:12px;}
        .meta{text-align:left;font-size:12px;color:#334155;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:10px;line-height:1.7;}
        .qr{margin-top:12px;}
        .foot{background:#0F2A44;color:#CBD5E1;font-size:10px;text-align:center;padding:8px;}
      </style></head><body>
      <div class="id-card">
        <div class="top">
          <div style="font-size:16px;font-weight:800;letter-spacing:0.5px;">BHUVETRA OS</div>
          <div style="font-size:11px;opacity:0.9;">${rec.orgName} (${rec.orgId})</div>
          <div class="pill">VERIFIED OFFICIAL ID CARD</div>
        </div>
        <div class="body">
          <div class="name">${rec.fullName}</div>
          <div class="role">${rec.positionLabel}</div>
          <div class="meta">
            <strong>Card ID:</strong> ${rec.id}<br/>
            <strong>Org ID:</strong> ${rec.orgId}<br/>
            <strong>Phone:</strong> ${rec.phone}<br/>
            ${rec.email ? `<strong>Email:</strong> ${rec.email}<br/>` : ''}
            <strong>License/RERA:</strong> ${rec.reraOrLicense}<br/>
            <strong>Zone:</strong> ${rec.zone} • <strong>Issued:</strong> ${rec.issuedAt}
          </div>
          <div class="qr"><img src="${qrUrl}" alt="Verification QR" width="110" height="110" onerror="this.style.display='none'" /></div>
        </div>
        <div class="foot">Powered by Lokanadh Digital Services • Verify in BhuVetra OS</div>
      </div></body></html>`);
    w.document.close();
    w.print();
  };

  window.bvRemoveOrgRegistration = (cardId) => {
    if (!confirm(`ID Card ${cardId} తొలగించాలా?`)) return;
    state.orgRegistrations = (state.orgRegistrations || []).filter(r => r.id !== cardId);
    if (typeof window.bvRecordAudit === 'function') {
      window.bvRecordAudit('org_registrations', cardId, 'POSITION_REMOVED', { orgId: getOrgId() });
    }
    saveState(true);
    renderPanel();
  };

  window.bvRenderOrgRegistrationCardHtml = (compactForBuyer = false) => {
    const orgId = getOrgId();
    const orgName = getOrgName();
    const list = getOrgStaff(orgId);

    const rowsHtml = list.length
      ? list.map(r => `<div class="list-row">
          <strong>${r.fullName}</strong> <span class="badge badge-navy">${r.positionLabel}</span> <span class="badge badge-green">${r.status}</span><br/>
          <small>ID: <code>${r.id}</code> • Org: <strong>${r.orgId}</strong> • 📞 ${r.phone} • Zone: ${r.zone} • Ref: ${r.reraOrLicense}</small>
          ${!compactForBuyer ? `<div class="input-row" style="margin-top:6px;">
            <button class="btn btn-gold" style="padding:4px 10px;font-size:0.78rem;" onclick="bvPrintStaffIdCard('${r.id}')">🪪 Print ID Card</button>
            <button class="btn btn-navy" style="padding:4px 10px;font-size:0.78rem;" onclick="bvRemoveOrgRegistration('${r.id}')">🗑️ Remove</button>
          </div>` : ''}
        </div>`).join('')
      : `<div class="list-row"><small>${orgId} లో ఇంకా రిజిస్టర్ అయిన సభ్యులు లేరు.</small></div>`;

    if (compactForBuyer) {
      return `<div id="bvBuyerOrgTeamCard" class="card" style="margin-top:14px;border-left:4px solid #0E9F6E;">
        <h3>🪪 Verified Org Team &amp; Wealth Advisors (${orgName} • ${orgId})</h3>
        <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">ఈ కంపెనీకి చెందిన వెరిఫైడ్ Channel Partner / Wealth Advisor &amp; Desk సభ్యుల వివరాలు:</p>
        ${rowsHtml}
      </div>`;
    }

    return `<div id="bvV50RegCard" class="card" style="margin-top:14px;border-left:4px solid #0E9F6E;">
      <h3>🪪 All-Position Registration &amp; ID Card Generator (${orgId})</h3>
      <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">Channel Partner / Wealth Advisor సహా అన్ని 9 పొజిషన్ల రిజిస్ట్రేషన్ &amp; QR ID Card. ఈ డేటా <code>${orgId}</code> కి మాత్రమే పరిమితం (Buyer/NRI లో రీడ్-ఓన్లీగా కనిపిస్తుంది).</p>
      <div class="input-row">
        <select id="bvRegPos">${POSITIONS.map(p => `<option value="${p.code}">${p.label}</option>`).join('')}</select>
        <input id="bvRegName" placeholder="Full Name" />
        <input id="bvRegPhone" placeholder="Mobile (+91...)" />
      </div>
      <div class="input-row">
        <input id="bvRegEmail" placeholder="Email (optional)" />
        <input id="bvRegLicense" placeholder="RERA / ARN / License No" />
        <input id="bvRegZone" placeholder="City / Zone" value="${state.locationFilter?.district || 'Visakhapatnam'}" />
        <button class="btn btn-primary" onclick="bvRegisterOrgPosition()">+ Register &amp; Issue ID</button>
      </div>
      <div style="margin-top:10px;">${rowsHtml}</div>
    </div>`;
  };

  // Strict Org filter on Buyer/NRI Universal Properties & Verified Companies
  const _origRenderUniversal = window.renderUniversalPropsHtml;
  if (typeof _origRenderUniversal === 'function') {
    window.renderUniversalPropsHtml = function(allowAdd = false) {
      const orgId = getOrgId();
      const backupProps = state.universalProps;
      const orgScoped = (state.universalProps || []).filter(p => !p.orgId || p.orgId === orgId);
      state.universalProps = orgScoped;
      const html = _origRenderUniversal(allowAdd);
      state.universalProps = backupProps;
      return html;
    };
  }

  const _origAddProp = window.addUniversalProperty;
  if (typeof _origAddProp === 'function') {
    window.addUniversalProperty = function() {
      _origAddProp();
      if (state.universalProps?.[0] && !state.universalProps[0].orgId) {
        state.universalProps[0].orgId = getOrgId();
        saveState(true);
      }
    };
  }

  const _v49RenderPanel = typeof renderPanel === 'function' ? renderPanel : null;
  if (_v49RenderPanel) {
    renderPanel = function() {
      _v49RenderPanel();
      if (!content) return;
      const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
      if (!isPanelUnlocked(meta.id)) return;

      if (meta.id === 'buyer' && !document.getElementById('bvBuyerOrgTeamCard')) {
        content.insertAdjacentHTML('beforeend', window.bvRenderOrgRegistrationCardHtml(true));
      }

      if (['advisor','owner','academy','telecaller','siteops','legal','builder','superadmin'].includes(meta.id)) {
        if (!document.getElementById('bvV50RegCard')) {
          content.insertAdjacentHTML('beforeend', window.bvRenderOrgRegistrationCardHtml(false));
        }
      }
    };
  }
})();

// =====================================================================
// BhuVetra OS v51 — Independent Org Autonomy, Edit/Update on ID Cards,
// Individual Logins, Change/Forgot Password & Strict Panel Placement
// =====================================================================
(function bhuvetraV51EnterpriseAutonomy() {
  const getOrgId = () => (typeof window.bvGetActiveOrgId === 'function' ? window.bvGetActiveOrgId() : 'ORG-01');
  const getOrgName = () => {
    const orgId = getOrgId();
    const t = (state.tenants || []).find(x => x.id === orgId);
    return t?.name || state.brandProfile?.orgName || 'Lokanadha Sarvabhouma Enterprises';
  };

  // Per-org independent credentials & recovery codes
  state.orgAccounts = state.orgAccounts || {};
  const ensureOrgAccountBucket = (orgId) => {
    if (!state.orgAccounts[orgId]) {
      state.orgAccounts[orgId] = {
        adminEmail: orgId === 'ORG-01' ? 'lokanadham505@gmail.com' : `${orgId.toLowerCase().replace(/[^a-z0-9]/g,'')}@bhuvetra.local`,
        recoveryCode: 'BV-' + orgId.replace(/[^A-Za-z0-9]/g,'').toUpperCase() + '-2026',
        updatedAt: new Date().toISOString().slice(0, 10)
      };
    }
    return state.orgAccounts[orgId];
  };

  // Edit / Update existing registration & ID card
  window.bvEditOrgRegistration = (cardId) => {
    const rec = (state.orgRegistrations || []).find(r => r.id === cardId);
    if (!rec) return alert('Record not found.');
    const fullName = prompt('Update Full Name:', rec.fullName);
    if (fullName === null) return;
    const phone = prompt('Update Mobile (+91...):', rec.phone);
    if (phone === null) return;
    const email = prompt('Update Email:', rec.email || '');
    if (email === null) return;
    const reraOrLicense = prompt('Update RERA / ARN / License No:', rec.reraOrLicense || '');
    if (reraOrLicense === null) return;
    const zone = prompt('Update City / Zone:', rec.zone || '');
    if (zone === null) return;
    const status = prompt('Update Status (VERIFIED / PENDING / SUSPENDED):', rec.status || 'VERIFIED');
    if (status === null) return;

    rec.fullName = fullName.trim() || rec.fullName;
    rec.phone = phone.trim() || rec.phone;
    rec.email = email.trim();
    rec.reraOrLicense = reraOrLicense.trim() || rec.reraOrLicense;
    rec.zone = zone.trim() || rec.zone;
    rec.status = ['VERIFIED','PENDING','SUSPENDED'].includes(status.trim().toUpperCase()) ? status.trim().toUpperCase() : rec.status;
    rec.updatedAt = new Date().toISOString().slice(0, 10);

    if (typeof window.bvRecordAudit === 'function') {
      window.bvRecordAudit('org_registrations', cardId, 'POSITION_UPDATED', { orgId: rec.orgId, status: rec.status });
    }
    saveState(true);
    if (typeof window.pushKycRelational === 'function') window.pushKycRelational().catch(() => {});
    renderPanel();
  };

  // Change Password / PIN for current role inside active Org
  window.bvChangeRolePassword = (panelId) => {
    const orgId = getOrgId();
    const curPin = (document.getElementById(`chgCurPin_${panelId}`)?.value || '').trim();
    const newUser = (document.getElementById(`chgNewUser_${panelId}`)?.value || '').trim();
    const newPin = (document.getElementById(`chgNewPin_${panelId}`)?.value || '').trim();
    const cred = authState.credentials[panelId];
    if (!cred) return;
    if (curPin !== cred.pin) return alert('Current PIN తప్పుగా ఉంది.');
    if (newPin.length < 4) return alert('New PIN కనీసం 4 అంకెలు ఉండాలి.');
    authState.credentials[panelId] = {
      ...cred,
      user: newUser || cred.user,
      pin: newPin
    };
    saveAuthState();
    logAuthAudit(panelId, authState.credentials[panelId].user, `PASSWORD_CHANGED_${orgId}`);
    alert(`${panelId} login credentials updated for ${orgId}.`);
    renderPanel();
  };

  // Forgot Password / Recovery Reset using Org Recovery Code + Supabase Auth reset email
  window.bvForgotRolePassword = async (panelId) => {
    const orgId = getOrgId();
    const acct = ensureOrgAccountBucket(orgId);
    const code = (prompt(`${orgId} Recovery Code enter చేయండి (Default: ${acct.recoveryCode}):`, '') || '').trim();
    if (code !== acct.recoveryCode) {
      return alert('Recovery Code సరిపోలేదు. Super Admin / Org Owner ని సంప్రదించండి.');
    }
    const newPin = (prompt('New 4+ digit PIN set చేయండి:', '') || '').trim();
    if (newPin.length < 4) return alert('కనీసం 4 అంకెల PIN అవసరం.');
    authState.credentials[panelId] = {
      ...(authState.credentials[panelId] || {}),
      pin: newPin
    };
    saveAuthState();
    logAuthAudit(panelId, authState.credentials[panelId]?.user || panelId, `RECOVERY_RESET_${orgId}`);

    // Optional Supabase Auth password recovery email trigger
    const { url, anonKey } = getSupabaseConfig();
    const email = (document.getElementById(`fpEmail_${panelId}`)?.value || acct.adminEmail || '').trim();
    if (url && anonKey && email && email.includes('@') && !email.endsWith('.local')) {
      fetch(`${url}/auth/v1/recover`, {
        method: 'POST',
        headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      }).catch(() => {});
    }
    alert(`Password/PIN reset పూర్తయింది (${orgId}). కొత్త PIN తో లాగిన్ అవ్వండి.`);
    renderPanel();
  };

  // Upgrade ID card table rows to include Edit / Update + Print + Remove
  const _origRenderOrgReg = window.bvRenderOrgRegistrationCardHtml;
  if (typeof _origRenderOrgReg === 'function') {
    window.bvRenderOrgRegistrationCardHtml = function(compactForBuyer = false) {
      const orgId = getOrgId();
      const orgName = getOrgName();
      const list = (state.orgRegistrations || []).filter(r => (r.orgId || 'ORG-01') === orgId);

      if (compactForBuyer) {
        const rowsHtml = list.length
          ? list.map(r => `<div class="list-row">
              <strong>${r.fullName}</strong> <span class="badge badge-navy">${r.positionLabel}</span> <span class="badge ${r.status==='VERIFIED'?'badge-green':'badge-gold'}">${r.status}</span><br/>
              <small>ID: <code>${r.id}</code> • Org: <strong>${r.orgId}</strong> • 📞 ${r.phone} • Zone: ${r.zone} • Ref: ${r.reraOrLicense}</small>
            </div>`).join('')
          : `<div class="list-row"><small>${orgId} లో ఇంకా వెరిఫైడ్ సభ్యులు లేరు.</small></div>`;
        return `<div id="bvBuyerOrgTeamCard" class="card" style="margin-top:14px;border-left:4px solid #0E9F6E;">
          <h3>🪪 Verified Org Team &amp; Wealth Advisors (${orgName} • ${orgId})</h3>
          <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">ఈ కంపెనీకి చెందిన వెరిఫైడ్ Channel Partner / Wealth Advisor &amp; Desk సభ్యుల వివరాలు:</p>
          ${rowsHtml}
        </div>`;
      }

      const baseHtml = _origRenderOrgReg(false);
      // Inject Edit/Update button alongside Print ID Card
      return baseHtml.replace(
        /onclick="bvPrintStaffIdCard\('([^']+)'\)">🪪 Print ID Card<\/button>/g,
        (_m, id) => `onclick="bvPrintStaffIdCard('${id}')">🪪 Print ID Card</button> <button class="btn btn-primary" style="padding:4px 10px;font-size:0.78rem;" onclick="bvEditOrgRegistration('${id}')">✏️ Edit / Update</button>`
      );
    };
  }

  // Wrap renderPanel for strict placement:
  // - Locked login card: Individual Login + Forgot Password
  // - Unlocked non-admin panel: Change Password / Forgot Password card
  // - Super Admin (9): Org Autonomy, Recovery Code, All-Org Overview & Governance
  const _v50RenderPanel = typeof renderPanel === 'function' ? renderPanel : null;
  if (_v50RenderPanel) {
    renderPanel = function() {
      _v50RenderPanel();
      if (!content) return;
      const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
      const orgId = getOrgId();
      const acct = ensureOrgAccountBucket(orgId);

      // 1. Add Forgot Password link on locked login screen
      if (!isPanelUnlocked(meta.id)) {
        const loginBtn = content.querySelector(`button[onclick="loginToPanel('${meta.id}')"]`);
        if (loginBtn && !document.getElementById(`bvForgotWrap_${meta.id}`)) {
          loginBtn.insertAdjacentHTML('afterend', `<div id="bvForgotWrap_${meta.id}" class="input-row" style="margin-top:6px;">
            <input id="fpEmail_${meta.id}" placeholder="Email for reset (optional)" value="${acct.adminEmail}" />
            <button class="btn btn-gold" onclick="bvForgotRolePassword('${meta.id}')">🔑 Forgot Password</button>
          </div>`);
        }
        return;
      }

      // 2. Add Change / Forgot Password card inside unlocked role panels (1-8)
      if (meta.id !== 'superadmin' && meta.id !== 'buyer' && !document.getElementById('bvV51PassCard')) {
        const cred = authState.credentials[meta.id] || { user: meta.id, pin: '' };
        content.insertAdjacentHTML('beforeend', `<div id="bvV51PassCard" class="card" style="margin-top:14px;">
          <h3>🔑 Individual Account Security — Change / Forgot Password (${meta.label})</h3>
          <div class="input-row">
            <input id="chgCurPin_${meta.id}" type="password" placeholder="Current PIN" />
            <input id="chgNewUser_${meta.id}" value="${cred.user}" placeholder="New User ID" />
            <input id="chgNewPin_${meta.id}" type="password" placeholder="New PIN (4+ digits)" />
          </div>
          <div class="input-row">
            <button class="btn btn-primary" onclick="bvChangeRolePassword('${meta.id}')">💾 Update Login</button>
            <input id="fpEmail_${meta.id}" value="${acct.adminEmail}" placeholder="Recovery Email" />
            <button class="btn btn-gold" onclick="bvForgotRolePassword('${meta.id}')">🆘 Forgot Password</button>
          </div>
        </div>`);
      }

      // 3. Super Admin (9) Governance & Org Autonomy Hub
      if (meta.id === 'superadmin' && !document.getElementById('bvV51SuperGovernanceCard')) {
        const orgIds = Array.from(new Set([
          'ORG-01',
          ...(state.tenants || []).map(t => t.id),
          ...(state.orgRegistrations || []).map(r => r.orgId || 'ORG-01')
        ]));
        content.insertAdjacentHTML('beforeend', `<div id="bvV51SuperGovernanceCard" class="card" style="margin-top:14px;border-left:4px solid #0F2A44;">
          <h3>🛡️ Super Admin Platform Governance &amp; Org Independence</h3>
          <p style="font-size:0.83rem;color:#64748B;margin-bottom:8px;">ప్రతి కంపెనీ (Org) తన డేటా, రిజిస్ట్రేషన్లు, ID కార్డులు, మరియు లాగిన్‌లను స్వతంత్రంగా నిర్వహించుకుంటుంది. Super Admin అన్ని ఆర్గ్స్ స్థితిని పర్యవేక్షిస్తుంది.</p>
          <div class="result-box">
            <strong>Active Org:</strong> <code>${orgId}</code> • <strong>Recovery Code:</strong> <code>${acct.recoveryCode}</code> • <strong>Contact Email:</strong> ${acct.adminEmail}
          </div>
          <div class="list-row" style="margin-top:8px;">
            <strong>Registered Orgs (${orgIds.length}):</strong> ${orgIds.map(id => `<span class="badge badge-navy">${id}</span>`).join(' ')}
          </div>
          <div class="input-row">
            <button class="btn btn-gold" onclick="bvForgotRolePassword('superadmin')">🆘 Reset Super Admin PIN</button>
            <button class="btn btn-primary" onclick="pushAllRelational(true)">⬆️ Sync All Org Tables</button>
          </div>
        </div>`);
      }
    };
  }
})();

// =====================================================================
// BhuVetra OS v52 — Complete 7-Level LGD India Dropdown Hierarchy
// State/UT -> District -> Mandal -> Revenue Village -> Gram Panchayat
// -> Village/City -> Ward (with JSON + Local Fallback + Supabase hook)
// =====================================================================
(function bhuvetraV52FullLgdCascade() {
  let lgdData = null;

  async function loadLgdDataset() {
    if (lgdData) return lgdData;
    try {
      const res = await fetch('./lgd_india_full.json');
      if (res.ok) {
        lgdData = await res.json();
        return lgdData;
      }
    } catch (_) {}
    lgdData = {
      states_uts: (LOCAL_GEO_FALLBACK?.states || []).map(s => ({ id: 'S-' + s.lgd_code, code: s.lgd_code, type: 'state', name: s.name_en })),
      districts: {}, mandals: {}, revenue_villages: {}, gram_panchayats: {}, villages_cities: {}, wards: {}
    };
    return lgdData;
  }

  function fill(id, rows, ph) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = [`<option value="">${ph}</option>`]
      .concat((rows || []).map(r => `<option value="${r.id}">${r.pincode ? `${r.name} (${r.pincode})` : r.name}</option>`))
      .join('');
  }

  window.bvLgdInit = async () => {
    const d = await loadLgdDataset();
    fill('bvLgdState', d.states_uts, '1. State / UT (36)');
    fill('bvLgdDistrict', [], '2. District');
    fill('bvLgdMandal', [], '3. Mandal / Taluka');
    fill('bvLgdRevVillage', [], '4. Revenue Village');
    fill('bvLgdPanchayat', [], '5. Gram Panchayat');
    fill('bvLgdVillageCity', [], '6. Village / City');
    fill('bvLgdWard', [], '7. Ward');
  };

  window.bvLgdOnState = async () => {
    const d = await loadLgdDataset();
    const sid = document.getElementById('bvLgdState')?.value || '';
    const stObj = (d.states_uts || []).find(x => x.id === sid);
    state.locationFilter.state = stObj?.name || '';
    fill('bvLgdDistrict', d.districts?.[sid] || [], '2. District');
    fill('bvLgdMandal', [], '3. Mandal / Taluka');
    fill('bvLgdRevVillage', [], '4. Revenue Village');
    fill('bvLgdPanchayat', [], '5. Gram Panchayat');
    fill('bvLgdVillageCity', [], '6. Village / City');
    fill('bvLgdWard', [], '7. Ward');
    saveState(false);
  };

  window.bvLgdOnDistrict = async () => {
    const d = await loadLgdDataset();
    const did = document.getElementById('bvLgdDistrict')?.value || '';
    const rows = Object.values(d.districts || {}).flat();
    const obj = rows.find(x => x.id === did);
    state.locationFilter.district = obj?.name || '';
    fill('bvLgdMandal', d.mandals?.[did] || [], '3. Mandal / Taluka');
    fill('bvLgdRevVillage', [], '4. Revenue Village');
    fill('bvLgdPanchayat', [], '5. Gram Panchayat');
    fill('bvLgdVillageCity', [], '6. Village / City');
    fill('bvLgdWard', [], '7. Ward');
    saveState(false);
  };

  window.bvLgdOnMandal = async () => {
    const d = await loadLgdDataset();
    const mid = document.getElementById('bvLgdMandal')?.value || '';
    const rows = Object.values(d.mandals || {}).flat();
    const obj = rows.find(x => x.id === mid);
    state.locationFilter.subDist = obj?.name || '';
    fill('bvLgdRevVillage', d.revenue_villages?.[mid] || [], '4. Revenue Village');
    fill('bvLgdPanchayat', [], '5. Gram Panchayat');
    fill('bvLgdVillageCity', [], '6. Village / City');
    fill('bvLgdWard', [], '7. Ward');
    saveState(false);
  };

  window.bvLgdOnRevVillage = async () => {
    const d = await loadLgdDataset();
    const rvid = document.getElementById('bvLgdRevVillage')?.value || '';
    fill('bvLgdPanchayat', d.gram_panchayats?.[rvid] || [], '5. Gram Panchayat');
    fill('bvLgdVillageCity', [], '6. Village / City');
    fill('bvLgdWard', [], '7. Ward');
  };

  window.bvLgdOnPanchayat = async () => {
    const d = await loadLgdDataset();
    const gpid = document.getElementById('bvLgdPanchayat')?.value || '';
    fill('bvLgdVillageCity', d.villages_cities?.[gpid] || [], '6. Village / City');
    fill('bvLgdWard', [], '7. Ward');
  };

  window.bvLgdOnVillageCity = async () => {
    const d = await loadLgdDataset();
    const vcid = document.getElementById('bvLgdVillageCity')?.value || '';
    const rows = Object.values(d.villages_cities || {}).flat();
    const obj = rows.find(x => x.id === vcid);
    state.locationFilter.village = obj?.name || '';
    if (obj?.pincode) state.locationFilter.pincode = obj.pincode;
    fill('bvLgdWard', d.wards?.[vcid] || [], '7. Ward');
    saveState(false);
  };

  window.bvLgdOnWard = async () => {
    const d = await loadLgdDataset();
    const wid = document.getElementById('bvLgdWard')?.value || '';
    const rows = Object.values(d.wards || {}).flat();
    const obj = rows.find(x => x.id === wid);
    state.locationFilter.ward = obj?.name || '';
    saveState(false);
    const banner = document.getElementById('bvV43GeoBanner');
    if (banner) {
      const loc = state.locationFilter || {};
      banner.innerHTML = `<div>📍 <strong>Active Zone:</strong> ${loc.village || ''}, ${loc.subDist || ''}, ${loc.district || ''}, ${loc.state || ''} ${loc.ward ? '• ' + loc.ward : ''}</div>`;
    }
  };

  const _v51RenderPanel = typeof renderPanel === 'function' ? renderPanel : null;
  if (_v51RenderPanel) {
    renderPanel = function() {
      _v51RenderPanel();
      if (!content) return;
      const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
      if (meta.id === 'buyer' && isPanelUnlocked('buyer') && !document.getElementById('bvV52LgdCascadeCard')) {
        const html = `<div id="bvV52LgdCascadeCard" class="card" style="margin-top:14px;border-left:4px solid #0F2A44;">
          <h3>🗺️ India Complete LGD Location Search (7-Level Cascade)</h3>
          <p style="font-size:0.82rem;color:#64748B;margin-bottom:8px;">అన్ని 36 రాష్ట్రాలు/UTలు, జిల్లాలు, మండలాలు, రెవెన్యూ గ్రామాలు, పంచాయతీలు, గ్రామాలు/నగరాలు, వార్డులు.</p>
          <div class="input-row">
            <select id="bvLgdState" onchange="bvLgdOnState()"></select>
            <select id="bvLgdDistrict" onchange="bvLgdOnDistrict()"></select>
            <select id="bvLgdMandal" onchange="bvLgdOnMandal()"></select>
          </div>
          <div class="input-row">
            <select id="bvLgdRevVillage" onchange="bvLgdOnRevVillage()"></select>
            <select id="bvLgdPanchayat" onchange="bvLgdOnPanchayat()"></select>
            <select id="bvLgdVillageCity" onchange="bvLgdOnVillageCity()"></select>
            <select id="bvLgdWard" onchange="bvLgdOnWard()"></select>
          </div>
        </div>`;
        content.insertAdjacentHTML('afterbegin', html);
        window.bvLgdInit();
      }
    };
  }
})();

// =====================================================================
// BhuVetra OS v53 — Guaranteed Embedded LGD Fallback + Debug Status
// Ensures all 36 States/UTs + AP/TS hierarchy ALWAYS appear even if
// lgd_india_full.json fails to fetch or Supabase geo_nodes is empty.
// =====================================================================
(function bhuvetraV53GuaranteedLgd() {
  const EMBEDDED_LGD = {"states_uts": [{"id": "S-28", "code": "28", "type": "state", "name": "Andhra Pradesh"}, {"id": "S-12", "code": "12", "type": "state", "name": "Arunachal Pradesh"}, {"id": "S-18", "code": "18", "type": "state", "name": "Assam"}, {"id": "S-10", "code": "10", "type": "state", "name": "Bihar"}, {"id": "S-22", "code": "22", "type": "state", "name": "Chhattisgarh"}, {"id": "S-30", "code": "30", "type": "state", "name": "Goa"}, {"id": "S-24", "code": "24", "type": "state", "name": "Gujarat"}, {"id": "S-06", "code": "06", "type": "state", "name": "Haryana"}, {"id": "S-02", "code": "02", "type": "state", "name": "Himachal Pradesh"}, {"id": "S-20", "code": "20", "type": "state", "name": "Jharkhand"}, {"id": "S-29", "code": "29", "type": "state", "name": "Karnataka"}, {"id": "S-32", "code": "32", "type": "state", "name": "Kerala"}, {"id": "S-23", "code": "23", "type": "state", "name": "Madhya Pradesh"}, {"id": "S-27", "code": "27", "type": "state", "name": "Maharashtra"}, {"id": "S-14", "code": "14", "type": "state", "name": "Manipur"}, {"id": "S-17", "code": "17", "type": "state", "name": "Meghalaya"}, {"id": "S-15", "code": "15", "type": "state", "name": "Mizoram"}, {"id": "S-13", "code": "13", "type": "state", "name": "Nagaland"}, {"id": "S-21", "code": "21", "type": "state", "name": "Odisha"}, {"id": "S-03", "code": "03", "type": "state", "name": "Punjab"}, {"id": "S-08", "code": "08", "type": "state", "name": "Rajasthan"}, {"id": "S-11", "code": "11", "type": "state", "name": "Sikkim"}, {"id": "S-33", "code": "33", "type": "state", "name": "Tamil Nadu"}, {"id": "S-36", "code": "36", "type": "state", "name": "Telangana"}, {"id": "S-16", "code": "16", "type": "state", "name": "Tripura"}, {"id": "S-09", "code": "09", "type": "state", "name": "Uttar Pradesh"}, {"id": "S-05", "code": "05", "type": "state", "name": "Uttarakhand"}, {"id": "S-19", "code": "19", "type": "state", "name": "West Bengal"}, {"id": "U-35", "code": "35", "type": "ut", "name": "Andaman and Nicobar Islands"}, {"id": "U-04", "code": "04", "type": "ut", "name": "Chandigarh"}, {"id": "U-38", "code": "38", "type": "ut", "name": "Dadra and Nagar Haveli and Daman and Diu"}, {"id": "U-07", "code": "07", "type": "ut", "name": "Delhi (NCT)"}, {"id": "U-01", "code": "01", "type": "ut", "name": "Jammu and Kashmir"}, {"id": "U-37", "code": "37", "type": "ut", "name": "Ladakh"}, {"id": "U-31", "code": "31", "type": "ut", "name": "Lakshadweep"}, {"id": "U-34", "code": "34", "type": "ut", "name": "Puducherry"}], "districts": {"S-28": [{"id": "D-SKL", "name": "Srikakulam"}, {"id": "D-VZM", "name": "Vizianagaram"}, {"id": "D-VSP", "name": "Visakhapatnam"}, {"id": "D-KRI", "name": "Krishna"}, {"id": "D-GNT", "name": "Guntur"}], "S-36": [{"id": "D-HYD", "name": "Hyderabad"}, {"id": "D-RNG", "name": "Rangareddy"}]}, "mandals": {"D-SKL": [{"id": "M-SRK", "name": "Saravakota"}, {"id": "M-PTP", "name": "Pathapatnam"}, {"id": "M-TKL", "name": "Tekkali"}], "D-VSP": [{"id": "M-GZW", "name": "Gajuwaka"}, {"id": "M-VSP-U", "name": "Visakhapatnam Urban"}, {"id": "M-PDT", "name": "Pendurthi"}], "D-HYD": [{"id": "M-HYD-C", "name": "Hyderabad Central"}]}, "revenue_villages": {"M-SRK": [{"id": "RV-VND", "name": "Vandrai (Revenue Village)"}, {"id": "RV-SRK", "name": "Saravakota (Revenue Village)"}], "M-PTP": [{"id": "RV-TMB", "name": "Temburu (Revenue Village)"}], "M-GZW": [{"id": "RV-ATN", "name": "Autonagar (Revenue Village)"}, {"id": "RV-KRM", "name": "Kurmannapalem (Revenue Village)"}], "M-VSP-U": [{"id": "RV-MVP", "name": "MVP Colony (Revenue Village)"}], "M-HYD-C": [{"id": "RV-BJR", "name": "Banjara Hills (Revenue Village)"}]}, "gram_panchayats": {"RV-VND": [{"id": "GP-VND", "name": "Vandrai Gram Panchayat"}], "RV-SRK": [{"id": "GP-SRK", "name": "Saravakota Gram Panchayat"}], "RV-TMB": [{"id": "GP-TMB", "name": "Temburu Gram Panchayat"}], "RV-ATN": [{"id": "GP-ATN", "name": "GVMC / Autonagar Zone"}], "RV-KRM": [{"id": "GP-KRM", "name": "GVMC / Kurmannapalem Zone"}], "RV-MVP": [{"id": "GP-MVP", "name": "GVMC / MVP Zone"}], "RV-BJR": [{"id": "GP-BJR", "name": "GHMC Circle"}]}, "villages_cities": {"GP-VND": [{"id": "VC-VND", "type": "village", "name": "Vandrai", "pincode": "532426"}], "GP-SRK": [{"id": "VC-SRK", "type": "village", "name": "Saravakota", "pincode": "532426"}], "GP-TMB": [{"id": "VC-TMB", "type": "village", "name": "Temburu", "pincode": "532425"}], "GP-ATN": [{"id": "VC-ATN", "type": "city", "name": "Autonagar (Visakhapatnam)", "pincode": "530026"}], "GP-KRM": [{"id": "VC-KRM", "type": "city", "name": "Kurmannapalem (Visakhapatnam)", "pincode": "530046"}], "GP-MVP": [{"id": "VC-MVP", "type": "city", "name": "MVP Colony (Visakhapatnam)", "pincode": "530017"}], "GP-BJR": [{"id": "VC-BJR", "type": "city", "name": "Hyderabad", "pincode": "500034"}]}, "wards": {"VC-VND": [{"id": "W-VND-1", "name": "Ward 1 - Vandrai"}], "VC-SRK": [{"id": "W-SRK-1", "name": "Ward 1 - Saravakota"}], "VC-TMB": [{"id": "W-TMB-1", "name": "Ward 1 - Temburu"}], "VC-ATN": [{"id": "W-ATN-68", "name": "Ward 68 - Autonagar"}, {"id": "W-ATN-69", "name": "Ward 69 - Jagannadhapuram"}], "VC-KRM": [{"id": "W-KRM-72", "name": "Ward 72 - Kurmannapalem"}], "VC-MVP": [{"id": "W-MVP-15", "name": "Ward 15 - MVP Colony"}], "VC-BJR": [{"id": "W-BJR-95", "name": "Ward 95 - Banjara Hills"}]}};

  let lgdCache = null;
  async function getLgdDataV53() {
    if (lgdCache) return lgdCache;
    try {
      const res = await fetch('./lgd_india_full.json?v=53', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.states_uts) && data.states_uts.length >= 28) {
          lgdCache = data;
          return lgdCache;
        }
      }
    } catch (_) {}
    lgdCache = EMBEDDED_LGD;
    return lgdCache;
  }

  function fillV53(id, rows, ph) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = [`<option value="">${ph}</option>`]
      .concat((rows || []).map(r => `<option value="${r.id}">${r.pincode ? `${r.name} (${r.pincode})` : r.name}</option>`))
      .join('');
  }

  function setLgdStatus(msg) {
    const el = document.getElementById('bvLgdDebugStatus');
    if (el) el.textContent = msg;
  }

  window.bvLgdInit = async () => {
    const d = await getLgdDataV53();
    fillV53('bvLgdState', d.states_uts, '1. State / UT (36)');
    fillV53('bvLgdDistrict', [], '2. District');
    fillV53('bvLgdMandal', [], '3. Mandal / Taluka');
    fillV53('bvLgdRevVillage', [], '4. Revenue Village');
    fillV53('bvLgdPanchayat', [], '5. Gram Panchayat');
    fillV53('bvLgdVillageCity', [], '6. Village / City');
    fillV53('bvLgdWard', [], '7. Ward');
    setLgdStatus(`Loaded ${d.states_uts?.length || 0} States/UTs (v53 ready)`);
  };

  window.bvLgdOnState = async () => {
    const d = await getLgdDataV53();
    const sid = document.getElementById('bvLgdState')?.value || '';
    const stObj = (d.states_uts || []).find(x => x.id === sid);
    state.locationFilter.state = stObj?.name || '';
    const dists = d.districts?.[sid] || [];
    fillV53('bvLgdDistrict', dists, '2. District');
    fillV53('bvLgdMandal', [], '3. Mandal / Taluka');
    fillV53('bvLgdRevVillage', [], '4. Revenue Village');
    fillV53('bvLgdPanchayat', [], '5. Gram Panchayat');
    fillV53('bvLgdVillageCity', [], '6. Village / City');
    fillV53('bvLgdWard', [], '7. Ward');
    setLgdStatus(`State: ${stObj?.name || '-'} • Districts: ${dists.length}`);
    saveState(false);
  };

  // Override initGeo() so legacy #lgdState also shows 36 States/UTs fallback
  const _origQueryGeoNodes = typeof queryGeoNodes === 'function' ? queryGeoNodes : null;
  if (_origQueryGeoNodes) {
    queryGeoNodes = async ({ parentId = null, nodeType = null } = {}) => {
      try {
        const rows = await _origQueryGeoNodes({ parentId, nodeType });
        if (Array.isArray(rows) && rows.length) return rows;
      } catch (_) {}
      if (parentId === null && nodeType === 'state') {
        return (EMBEDDED_LGD.states_uts || []).map((s, idx) => ({
          id: idx + 1, node_type: s.type || 'state', name_en: s.name, lgd_code: s.code
        }));
      }
      return LOCAL_GEO_FALLBACK?.childrenByParent?.[parentId] || [];
    };
  }

  const _v52RenderPanel = typeof renderPanel === 'function' ? renderPanel : null;
  if (_v52RenderPanel) {
    renderPanel = function() {
      _v52RenderPanel();
      if (!content) return;
      const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
      if (meta.id === 'buyer' && isPanelUnlocked('buyer')) {
        const card = document.getElementById('bvV52LgdCascadeCard');
        if (card && !document.getElementById('bvLgdDebugStatus')) {
          card.insertAdjacentHTML('beforeend', `<div id="bvLgdDebugStatus" style="font-size:0.78rem;color:#0E9F6E;margin-top:6px;"></div>`);
        }
        window.bvLgdInit();
      }
    };
  }
})();

// =====================================================================
// BhuVetra OS v53.1 — Synchronous Zero-Fetch LGD 36 States/UTs Force
// Populates BOTH #bvLgdState (7-level cascade) and #lgdState (legacy)
// immediately and synchronously on load without waiting for any fetch().
// =====================================================================
(function bhuvetraV531SyncLgd() {
  const SYNC_LGD = {"states_uts": [{"id": "S-28", "code": "28", "type": "state", "name": "Andhra Pradesh"}, {"id": "S-12", "code": "12", "type": "state", "name": "Arunachal Pradesh"}, {"id": "S-18", "code": "18", "type": "state", "name": "Assam"}, {"id": "S-10", "code": "10", "type": "state", "name": "Bihar"}, {"id": "S-22", "code": "22", "type": "state", "name": "Chhattisgarh"}, {"id": "S-30", "code": "30", "type": "state", "name": "Goa"}, {"id": "S-24", "code": "24", "type": "state", "name": "Gujarat"}, {"id": "S-06", "code": "06", "type": "state", "name": "Haryana"}, {"id": "S-02", "code": "02", "type": "state", "name": "Himachal Pradesh"}, {"id": "S-20", "code": "20", "type": "state", "name": "Jharkhand"}, {"id": "S-29", "code": "29", "type": "state", "name": "Karnataka"}, {"id": "S-32", "code": "32", "type": "state", "name": "Kerala"}, {"id": "S-23", "code": "23", "type": "state", "name": "Madhya Pradesh"}, {"id": "S-27", "code": "27", "type": "state", "name": "Maharashtra"}, {"id": "S-14", "code": "14", "type": "state", "name": "Manipur"}, {"id": "S-17", "code": "17", "type": "state", "name": "Meghalaya"}, {"id": "S-15", "code": "15", "type": "state", "name": "Mizoram"}, {"id": "S-13", "code": "13", "type": "state", "name": "Nagaland"}, {"id": "S-21", "code": "21", "type": "state", "name": "Odisha"}, {"id": "S-03", "code": "03", "type": "state", "name": "Punjab"}, {"id": "S-08", "code": "08", "type": "state", "name": "Rajasthan"}, {"id": "S-11", "code": "11", "type": "state", "name": "Sikkim"}, {"id": "S-33", "code": "33", "type": "state", "name": "Tamil Nadu"}, {"id": "S-36", "code": "36", "type": "state", "name": "Telangana"}, {"id": "S-16", "code": "16", "type": "state", "name": "Tripura"}, {"id": "S-09", "code": "09", "type": "state", "name": "Uttar Pradesh"}, {"id": "S-05", "code": "05", "type": "state", "name": "Uttarakhand"}, {"id": "S-19", "code": "19", "type": "state", "name": "West Bengal"}, {"id": "U-35", "code": "35", "type": "ut", "name": "Andaman and Nicobar Islands"}, {"id": "U-04", "code": "04", "type": "ut", "name": "Chandigarh"}, {"id": "U-38", "code": "38", "type": "ut", "name": "Dadra and Nagar Haveli and Daman and Diu"}, {"id": "U-07", "code": "07", "type": "ut", "name": "Delhi (NCT)"}, {"id": "U-01", "code": "01", "type": "ut", "name": "Jammu and Kashmir"}, {"id": "U-37", "code": "37", "type": "ut", "name": "Ladakh"}, {"id": "U-31", "code": "31", "type": "ut", "name": "Lakshadweep"}, {"id": "U-34", "code": "34", "type": "ut", "name": "Puducherry"}], "districts": {"S-28": [{"id": "D-SKL", "name": "Srikakulam"}, {"id": "D-VZM", "name": "Vizianagaram"}, {"id": "D-VSP", "name": "Visakhapatnam"}, {"id": "D-KRI", "name": "Krishna"}, {"id": "D-GNT", "name": "Guntur"}], "S-36": [{"id": "D-HYD", "name": "Hyderabad"}, {"id": "D-RNG", "name": "Rangareddy"}]}, "mandals": {"D-SKL": [{"id": "M-SRK", "name": "Saravakota"}, {"id": "M-PTP", "name": "Pathapatnam"}, {"id": "M-TKL", "name": "Tekkali"}], "D-VSP": [{"id": "M-GZW", "name": "Gajuwaka"}, {"id": "M-VSP-U", "name": "Visakhapatnam Urban"}, {"id": "M-PDT", "name": "Pendurthi"}], "D-HYD": [{"id": "M-HYD-C", "name": "Hyderabad Central"}]}, "revenue_villages": {"M-SRK": [{"id": "RV-VND", "name": "Vandrai (Revenue Village)"}, {"id": "RV-SRK", "name": "Saravakota (Revenue Village)"}], "M-PTP": [{"id": "RV-TMB", "name": "Temburu (Revenue Village)"}], "M-GZW": [{"id": "RV-ATN", "name": "Autonagar (Revenue Village)"}, {"id": "RV-KRM", "name": "Kurmannapalem (Revenue Village)"}], "M-VSP-U": [{"id": "RV-MVP", "name": "MVP Colony (Revenue Village)"}], "M-HYD-C": [{"id": "RV-BJR", "name": "Banjara Hills (Revenue Village)"}]}, "gram_panchayats": {"RV-VND": [{"id": "GP-VND", "name": "Vandrai Gram Panchayat"}], "RV-SRK": [{"id": "GP-SRK", "name": "Saravakota Gram Panchayat"}], "RV-TMB": [{"id": "GP-TMB", "name": "Temburu Gram Panchayat"}], "RV-ATN": [{"id": "GP-ATN", "name": "GVMC / Autonagar Zone"}], "RV-KRM": [{"id": "GP-KRM", "name": "GVMC / Kurmannapalem Zone"}], "RV-MVP": [{"id": "GP-MVP", "name": "GVMC / MVP Zone"}], "RV-BJR": [{"id": "GP-BJR", "name": "GHMC Circle"}]}, "villages_cities": {"GP-VND": [{"id": "VC-VND", "type": "village", "name": "Vandrai", "pincode": "532426"}], "GP-SRK": [{"id": "VC-SRK", "type": "village", "name": "Saravakota", "pincode": "532426"}], "GP-TMB": [{"id": "VC-TMB", "type": "village", "name": "Temburu", "pincode": "532425"}], "GP-ATN": [{"id": "VC-ATN", "type": "city", "name": "Autonagar (Visakhapatnam)", "pincode": "530026"}], "GP-KRM": [{"id": "VC-KRM", "type": "city", "name": "Kurmannapalem (Visakhapatnam)", "pincode": "530046"}], "GP-MVP": [{"id": "VC-MVP", "type": "city", "name": "MVP Colony (Visakhapatnam)", "pincode": "530017"}], "GP-BJR": [{"id": "VC-BJR", "type": "city", "name": "Hyderabad", "pincode": "500034"}]}, "wards": {"VC-VND": [{"id": "W-VND-1", "name": "Ward 1 - Vandrai"}], "VC-SRK": [{"id": "W-SRK-1", "name": "Ward 1 - Saravakota"}], "VC-TMB": [{"id": "W-TMB-1", "name": "Ward 1 - Temburu"}], "VC-ATN": [{"id": "W-ATN-68", "name": "Ward 68 - Autonagar"}, {"id": "W-ATN-69", "name": "Ward 69 - Jagannadhapuram"}], "VC-KRM": [{"id": "W-KRM-72", "name": "Ward 72 - Kurmannapalem"}], "VC-MVP": [{"id": "W-MVP-15", "name": "Ward 15 - MVP Colony"}], "VC-BJR": [{"id": "W-BJR-95", "name": "Ward 95 - Banjara Hills"}]}};

  function fillSync(id, rows, ph) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = [`<option value="">${ph}</option>`]
      .concat((rows || []).map(r => `<option value="${r.id}">${r.pincode ? `${r.name} (${r.pincode})` : r.name}</option>`))
      .join('');
  }

  function populateLegacyLgdSync() {
    const stEl = document.getElementById('lgdState');
    if (stEl) {
      const rows = (SYNC_LGD.states_uts || []).map((s, idx) => ({
        id: s.id,
        name: s.name
      }));
      fillSync('lgdState', rows, 'Select State / UT (36)');
    }
  }

  window.bvLgdInit = () => {
    fillSync('bvLgdState', SYNC_LGD.states_uts, '1. State / UT (36)');
    fillSync('bvLgdDistrict', [], '2. District');
    fillSync('bvLgdMandal', [], '3. Mandal / Taluka');
    fillSync('bvLgdRevVillage', [], '4. Revenue Village');
    fillSync('bvLgdPanchayat', [], '5. Gram Panchayat');
    fillSync('bvLgdVillageCity', [], '6. Village / City');
    fillSync('bvLgdWard', [], '7. Ward');
    populateLegacyLgdSync();
    const st = document.getElementById('bvLgdDebugStatus');
    if (st) st.textContent = `Loaded ${SYNC_LGD.states_uts.length} States/UTs synchronously (v53.1 ready)`;
  };

  window.bvLgdOnState = () => {
    const sid = document.getElementById('bvLgdState')?.value || '';
    const stObj = (SYNC_LGD.states_uts || []).find(x => x.id === sid);
    state.locationFilter.state = stObj?.name || '';
    const dists = SYNC_LGD.districts?.[sid] || [];
    fillSync('bvLgdDistrict', dists, '2. District');
    fillSync('bvLgdMandal', [], '3. Mandal / Taluka');
    fillSync('bvLgdRevVillage', [], '4. Revenue Village');
    fillSync('bvLgdPanchayat', [], '5. Gram Panchayat');
    fillSync('bvLgdVillageCity', [], '6. Village / City');
    fillSync('bvLgdWard', [], '7. Ward');
    const st = document.getElementById('bvLgdDebugStatus');
    if (st) st.textContent = `State: ${stObj?.name || '-'} • Districts: ${dists.length}`;
    saveState(false);
  };

  window.bvLgdOnDistrict = () => {
    const did = document.getElementById('bvLgdDistrict')?.value || '';
    const obj = Object.values(SYNC_LGD.districts || {}).flat().find(x => x.id === did);
    state.locationFilter.district = obj?.name || '';
    fillSync('bvLgdMandal', SYNC_LGD.mandals?.[did] || [], '3. Mandal / Taluka');
    fillSync('bvLgdRevVillage', [], '4. Revenue Village');
    fillSync('bvLgdPanchayat', [], '5. Gram Panchayat');
    fillSync('bvLgdVillageCity', [], '6. Village / City');
    fillSync('bvLgdWard', [], '7. Ward');
    saveState(false);
  };

  window.bvLgdOnMandal = () => {
    const mid = document.getElementById('bvLgdMandal')?.value || '';
    const obj = Object.values(SYNC_LGD.mandals || {}).flat().find(x => x.id === mid);
    state.locationFilter.subDist = obj?.name || '';
    fillSync('bvLgdRevVillage', SYNC_LGD.revenue_villages?.[mid] || [], '4. Revenue Village');
    fillSync('bvLgdPanchayat', [], '5. Gram Panchayat');
    fillSync('bvLgdVillageCity', [], '6. Village / City');
    fillSync('bvLgdWard', [], '7. Ward');
    saveState(false);
  };

  window.bvLgdOnRevVillage = () => {
    const rvid = document.getElementById('bvLgdRevVillage')?.value || '';
    fillSync('bvLgdPanchayat', SYNC_LGD.gram_panchayats?.[rvid] || [], '5. Gram Panchayat');
    fillSync('bvLgdVillageCity', [], '6. Village / City');
    fillSync('bvLgdWard', [], '7. Ward');
  };

  window.bvLgdOnPanchayat = () => {
    const gpid = document.getElementById('bvLgdPanchayat')?.value || '';
    fillSync('bvLgdVillageCity', SYNC_LGD.villages_cities?.[gpid] || [], '6. Village / City');
    fillSync('bvLgdWard', [], '7. Ward');
  };

  window.bvLgdOnVillageCity = () => {
    const vcid = document.getElementById('bvLgdVillageCity')?.value || '';
    const obj = Object.values(SYNC_LGD.villages_cities || {}).flat().find(x => x.id === vcid);
    state.locationFilter.village = obj?.name || '';
    if (obj?.pincode) state.locationFilter.pincode = obj.pincode;
    fillSync('bvLgdWard', SYNC_LGD.wards?.[vcid] || [], '7. Ward');
    saveState(false);
  };

  window.bvLgdOnWard = () => {
    const wid = document.getElementById('bvLgdWard')?.value || '';
    const obj = Object.values(SYNC_LGD.wards || {}).flat().find(x => x.id === wid);
    state.locationFilter.ward = obj?.name || '';
    saveState(false);
    const banner = document.getElementById('bvV43GeoBanner');
    if (banner) {
      const loc = state.locationFilter || {};
      banner.innerHTML = `<div>📍 <strong>Active Zone:</strong> ${loc.village || ''}, ${loc.subDist || ''}, ${loc.district || ''}, ${loc.state || ''} ${loc.ward ? '• ' + loc.ward : ''}</div>`;
    }
  };

  // Synchronous override for legacy #lgdState cascade too
  window.onGeoState = () => {
    const sid = document.getElementById('lgdState')?.value || '';
    fillSync('lgdDist', SYNC_LGD.districts?.[sid] || [], 'Select District');
    fillSync('lgdSub', [], 'Select Mandal / Taluka');
    fillSync('lgdLeaf', [], 'Select Village / Locality');
  };
  window.onGeoDist = () => {
    const did = document.getElementById('lgdDist')?.value || '';
    fillSync('lgdSub', SYNC_LGD.mandals?.[did] || [], 'Select Mandal / Taluka');
    fillSync('lgdLeaf', [], 'Select Village / Locality');
  };
  window.onGeoSub = () => {
    const mid = document.getElementById('lgdSub')?.value || '';
    fillSync('lgdLeaf', SYNC_LGD.revenue_villages?.[mid] || [], 'Select Village / Locality');
  };

  const _v53RenderPanel = typeof renderPanel === 'function' ? renderPanel : null;
  if (_v53RenderPanel) {
    renderPanel = function() {
      _v53RenderPanel();
      if (!content) return;
      const meta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];
      if (meta.id === 'buyer' && isPanelUnlocked('buyer')) {
        window.bvLgdInit();
      }
    };
  }

  // Run immediately if Buyer panel is already rendered
  window.bvLgdInit();
  setTimeout(window.bvLgdInit, 50);
  setTimeout(window.bvLgdInit, 250);
})();

// =====================================================================
// BhuVetra OS v53.2 — Guaranteed LGD Dropdown Fix (Legacy + 7-Level)
// Fixes:
// 1. Always injects #bvV52LgdCascadeCard cleanly for Buyer panel even if
//    an earlier wrapper skipped or failed.
// 2. Populates BOTH #lgdState and #bvLgdState synchronously on load,
//    on MutationObserver, and after every renderPanel().
// 3. Wires legacy #lgdState -> #lgdDist -> #lgdSub -> #lgdLeaf directly
//    using SYNC_LGD so 36 States/UTs always open in Android/Chrome selects.
// =====================================================================
(function bhuvetraV532ForceLgdEverywhere() {
  const LGD_532 = {"states_uts": [{"id": "S-28", "code": "28", "type": "state", "name": "Andhra Pradesh"}, {"id": "S-12", "code": "12", "type": "state", "name": "Arunachal Pradesh"}, {"id": "S-18", "code": "18", "type": "state", "name": "Assam"}, {"id": "S-10", "code": "10", "type": "state", "name": "Bihar"}, {"id": "S-22", "code": "22", "type": "state", "name": "Chhattisgarh"}, {"id": "S-30", "code": "30", "type": "state", "name": "Goa"}, {"id": "S-24", "code": "24", "type": "state", "name": "Gujarat"}, {"id": "S-06", "code": "06", "type": "state", "name": "Haryana"}, {"id": "S-02", "code": "02", "type": "state", "name": "Himachal Pradesh"}, {"id": "S-20", "code": "20", "type": "state", "name": "Jharkhand"}, {"id": "S-29", "code": "29", "type": "state", "name": "Karnataka"}, {"id": "S-32", "code": "32", "type": "state", "name": "Kerala"}, {"id": "S-23", "code": "23", "type": "state", "name": "Madhya Pradesh"}, {"id": "S-27", "code": "27", "type": "state", "name": "Maharashtra"}, {"id": "S-14", "code": "14", "type": "state", "name": "Manipur"}, {"id": "S-17", "code": "17", "type": "state", "name": "Meghalaya"}, {"id": "S-15", "code": "15", "type": "state", "name": "Mizoram"}, {"id": "S-13", "code": "13", "type": "state", "name": "Nagaland"}, {"id": "S-21", "code": "21", "type": "state", "name": "Odisha"}, {"id": "S-03", "code": "03", "type": "state", "name": "Punjab"}, {"id": "S-08", "code": "08", "type": "state", "name": "Rajasthan"}, {"id": "S-11", "code": "11", "type": "state", "name": "Sikkim"}, {"id": "S-33", "code": "33", "type": "state", "name": "Tamil Nadu"}, {"id": "S-36", "code": "36", "type": "state", "name": "Telangana"}, {"id": "S-16", "code": "16", "type": "state", "name": "Tripura"}, {"id": "S-09", "code": "09", "type": "state", "name": "Uttar Pradesh"}, {"id": "S-05", "code": "05", "type": "state", "name": "Uttarakhand"}, {"id": "S-19", "code": "19", "type": "state", "name": "West Bengal"}, {"id": "U-35", "code": "35", "type": "ut", "name": "Andaman and Nicobar Islands"}, {"id": "U-04", "code": "04", "type": "ut", "name": "Chandigarh"}, {"id": "U-38", "code": "38", "type": "ut", "name": "Dadra and Nagar Haveli and Daman and Diu"}, {"id": "U-07", "code": "07", "type": "ut", "name": "Delhi (NCT)"}, {"id": "U-01", "code": "01", "type": "ut", "name": "Jammu and Kashmir"}, {"id": "U-37", "code": "37", "type": "ut", "name": "Ladakh"}, {"id": "U-31", "code": "31", "type": "ut", "name": "Lakshadweep"}, {"id": "U-34", "code": "34", "type": "ut", "name": "Puducherry"}], "districts": {"S-28": [{"id": "D-SKL", "name": "Srikakulam"}, {"id": "D-VZM", "name": "Vizianagaram"}, {"id": "D-VSP", "name": "Visakhapatnam"}, {"id": "D-KRI", "name": "Krishna"}, {"id": "D-GNT", "name": "Guntur"}], "S-36": [{"id": "D-HYD", "name": "Hyderabad"}, {"id": "D-RNG", "name": "Rangareddy"}]}, "mandals": {"D-SKL": [{"id": "M-SRK", "name": "Saravakota"}, {"id": "M-PTP", "name": "Pathapatnam"}, {"id": "M-TKL", "name": "Tekkali"}], "D-VSP": [{"id": "M-GZW", "name": "Gajuwaka"}, {"id": "M-VSP-U", "name": "Visakhapatnam Urban"}, {"id": "M-PDT", "name": "Pendurthi"}], "D-HYD": [{"id": "M-HYD-C", "name": "Hyderabad Central"}]}, "revenue_villages": {"M-SRK": [{"id": "RV-VND", "name": "Vandrai (Revenue Village)"}, {"id": "RV-SRK", "name": "Saravakota (Revenue Village)"}], "M-PTP": [{"id": "RV-TMB", "name": "Temburu (Revenue Village)"}], "M-GZW": [{"id": "RV-ATN", "name": "Autonagar (Revenue Village)"}, {"id": "RV-KRM", "name": "Kurmannapalem (Revenue Village)"}], "M-VSP-U": [{"id": "RV-MVP", "name": "MVP Colony (Revenue Village)"}], "M-HYD-C": [{"id": "RV-BJR", "name": "Banjara Hills (Revenue Village)"}]}, "gram_panchayats": {"RV-VND": [{"id": "GP-VND", "name": "Vandrai Gram Panchayat"}], "RV-SRK": [{"id": "GP-SRK", "name": "Saravakota Gram Panchayat"}], "RV-TMB": [{"id": "GP-TMB", "name": "Temburu Gram Panchayat"}], "RV-ATN": [{"id": "GP-ATN", "name": "GVMC / Autonagar Zone"}], "RV-KRM": [{"id": "GP-KRM", "name": "GVMC / Kurmannapalem Zone"}], "RV-MVP": [{"id": "GP-MVP", "name": "GVMC / MVP Zone"}], "RV-BJR": [{"id": "GP-BJR", "name": "GHMC Circle"}]}, "villages_cities": {"GP-VND": [{"id": "VC-VND", "type": "village", "name": "Vandrai", "pincode": "532426"}], "GP-SRK": [{"id": "VC-SRK", "type": "village", "name": "Saravakota", "pincode": "532426"}], "GP-TMB": [{"id": "VC-TMB", "type": "village", "name": "Temburu", "pincode": "532425"}], "GP-ATN": [{"id": "VC-ATN", "type": "city", "name": "Autonagar (Visakhapatnam)", "pincode": "530026"}], "GP-KRM": [{"id": "VC-KRM", "type": "city", "name": "Kurmannapalem (Visakhapatnam)", "pincode": "530046"}], "GP-MVP": [{"id": "VC-MVP", "type": "city", "name": "MVP Colony (Visakhapatnam)", "pincode": "530017"}], "GP-BJR": [{"id": "VC-BJR", "type": "city", "name": "Hyderabad", "pincode": "500034"}]}, "wards": {"VC-VND": [{"id": "W-VND-1", "name": "Ward 1 - Vandrai"}], "VC-SRK": [{"id": "W-SRK-1", "name": "Ward 1 - Saravakota"}], "VC-TMB": [{"id": "W-TMB-1", "name": "Ward 1 - Temburu"}], "VC-ATN": [{"id": "W-ATN-68", "name": "Ward 68 - Autonagar"}, {"id": "W-ATN-69", "name": "Ward 69 - Jagannadhapuram"}], "VC-KRM": [{"id": "W-KRM-72", "name": "Ward 72 - Kurmannapalem"}], "VC-MVP": [{"id": "W-MVP-15", "name": "Ward 15 - MVP Colony"}], "VC-BJR": [{"id": "W-BJR-95", "name": "Ward 95 - Banjara Hills"}]}};

  function populateSelect(el, rows, placeholder) {
    if (!el) return;
    const prev = el.value;
    const opts = [`<option value="">${placeholder}</option>`];
    for (const r of (rows || [])) {
      const label = r.pincode ? `${r.name} (${r.pincode})` : r.name;
      opts.push(`<option value="${r.id}">${label}</option>`);
    }
    el.innerHTML = opts.join('');
    if (prev && Array.from(el.options).some(o => o.value === prev)) {
      el.value = prev;
    }
  }

  function ensureCascadeCard() {
    if (!content) return;
    const meta = (typeof PANELS !== 'undefined' ? PANELS : []).find(p => p.id === state.currentPanel) || { id: 'buyer' };
    if (meta.id !== 'buyer') return;
    if (typeof isPanelUnlocked === 'function' && !isPanelUnlocked('buyer')) return;

    if (!document.getElementById('bvV52LgdCascadeCard')) {
      const cardHtml = `<div id="bvV52LgdCascadeCard" class="card" style="margin-top:14px;border-left:4px solid #0F2A44;">
        <h3>🗺️ India Complete LGD Location Search (7-Level Cascade)</h3>
        <p style="font-size:0.82rem;color:#64748B;margin-bottom:8px;">అన్ని 36 రాష్ట్రాలు/UTలు, జిల్లాలు, మండలాలు, రెవెన్యూ గ్రామాలు, పంచాయతీలు, గ్రామాలు/నగరాలు, వార్డులు.</p>
        <div class="input-row">
          <select id="bvLgdState" onchange="bvLgdOnState()"></select>
          <select id="bvLgdDistrict" onchange="bvLgdOnDistrict()"></select>
          <select id="bvLgdMandal" onchange="bvLgdOnMandal()"></select>
        </div>
        <div class="input-row">
          <select id="bvLgdRevVillage" onchange="bvLgdOnRevVillage()"></select>
          <select id="bvLgdPanchayat" onchange="bvLgdOnPanchayat()"></select>
          <select id="bvLgdVillageCity" onchange="bvLgdOnVillageCity()"></select>
          <select id="bvLgdWard" onchange="bvLgdOnWard()"></select>
        </div>
        <div id="bvLgdDebugStatus" style="font-size:0.78rem;color:#0E9F6E;margin-top:6px;"></div>
      </div>`;
      const banner = document.getElementById('bvV43GeoBanner');
      if (banner) {
        banner.insertAdjacentHTML('afterend', cardHtml);
      } else {
        content.insertAdjacentHTML('afterbegin', cardHtml);
      }
    }
  }

  function syncAllLgdDropdowns() {
    ensureCascadeCard();
    const states = LGD_532.states_uts || [];

    // Legacy 1. LGD Location Search dropdowns
    const legState = document.getElementById('lgdState');
    if (legState && legState.options.length <= 1) {
      populateSelect(legState, states, 'Select State / UT (36)');
      populateSelect(document.getElementById('lgdDist'), [], 'Select District');
      populateSelect(document.getElementById('lgdSub'), [], 'Select Mandal / Taluka');
      populateSelect(document.getElementById('lgdLeaf'), [], 'Select Village / Locality');
    }

    // 7-Level Cascade dropdowns
    const v52State = document.getElementById('bvLgdState');
    if (v52State && v52State.options.length <= 1) {
      populateSelect(v52State, states, '1. State / UT (36)');
      populateSelect(document.getElementById('bvLgdDistrict'), [], '2. District');
      populateSelect(document.getElementById('bvLgdMandal'), [], '3. Mandal / Taluka');
      populateSelect(document.getElementById('bvLgdRevVillage'), [], '4. Revenue Village');
      populateSelect(document.getElementById('bvLgdPanchayat'), [], '5. Gram Panchayat');
      populateSelect(document.getElementById('bvLgdVillageCity'), [], '6. Village / City');
      populateSelect(document.getElementById('bvLgdWard'), [], '7. Ward');
    }

    const statusEl = document.getElementById('bvLgdDebugStatus');
    if (statusEl && states.length) {
      statusEl.textContent = `Loaded ${states.length} States/UTs synchronously (v53.2 ready)`;
    }
  }

  // Wire legacy handlers synchronously
  window.onGeoState = () => {
    const sid = document.getElementById('lgdState')?.value || '';
    const dists = LGD_532.districts?.[sid] || [];
    populateSelect(document.getElementById('lgdDist'), dists, 'Select District');
    populateSelect(document.getElementById('lgdSub'), [], 'Select Mandal / Taluka');
    populateSelect(document.getElementById('lgdLeaf'), [], 'Select Village / Locality');
  };
  window.onGeoDist = () => {
    const did = document.getElementById('lgdDist')?.value || '';
    const subs = LGD_532.mandals?.[did] || [];
    populateSelect(document.getElementById('lgdSub'), subs, 'Select Mandal / Taluka');
    populateSelect(document.getElementById('lgdLeaf'), [], 'Select Village / Locality');
  };
  window.onGeoSub = () => {
    const mid = document.getElementById('lgdSub')?.value || '';
    const leaves = LGD_532.revenue_villages?.[mid] || [];
    populateSelect(document.getElementById('lgdLeaf'), leaves, 'Select Village / Locality');
  };

  // Wire 7-level handlers synchronously
  window.bvLgdInit = syncAllLgdDropdowns;
  window.bvLgdOnState = () => {
    const sid = document.getElementById('bvLgdState')?.value || '';
    const stObj = (LGD_532.states_uts || []).find(x => x.id === sid);
    state.locationFilter.state = stObj?.name || '';
    const dists = LGD_532.districts?.[sid] || [];
    populateSelect(document.getElementById('bvLgdDistrict'), dists, '2. District');
    populateSelect(document.getElementById('bvLgdMandal'), [], '3. Mandal / Taluka');
    populateSelect(document.getElementById('bvLgdRevVillage'), [], '4. Revenue Village');
    populateSelect(document.getElementById('bvLgdPanchayat'), [], '5. Gram Panchayat');
    populateSelect(document.getElementById('bvLgdVillageCity'), [], '6. Village / City');
    populateSelect(document.getElementById('bvLgdWard'), [], '7. Ward');
    const st = document.getElementById('bvLgdDebugStatus');
    if (st) st.textContent = `State: ${stObj?.name || '-'} • Districts: ${dists.length}`;
    saveState(false);
  };
  window.bvLgdOnDistrict = () => {
    const did = document.getElementById('bvLgdDistrict')?.value || '';
    const obj = Object.values(LGD_532.districts || {}).flat().find(x => x.id === did);
    state.locationFilter.district = obj?.name || '';
    populateSelect(document.getElementById('bvLgdMandal'), LGD_532.mandals?.[did] || [], '3. Mandal / Taluka');
    populateSelect(document.getElementById('bvLgdRevVillage'), [], '4. Revenue Village');
    populateSelect(document.getElementById('bvLgdPanchayat'), [], '5. Gram Panchayat');
    populateSelect(document.getElementById('bvLgdVillageCity'), [], '6. Village / City');
    populateSelect(document.getElementById('bvLgdWard'), [], '7. Ward');
    saveState(false);
  };
  window.bvLgdOnMandal = () => {
    const mid = document.getElementById('bvLgdMandal')?.value || '';
    const obj = Object.values(LGD_532.mandals || {}).flat().find(x => x.id === mid);
    state.locationFilter.subDist = obj?.name || '';
    populateSelect(document.getElementById('bvLgdRevVillage'), LGD_532.revenue_villages?.[mid] || [], '4. Revenue Village');
    populateSelect(document.getElementById('bvLgdPanchayat'), [], '5. Gram Panchayat');
    populateSelect(document.getElementById('bvLgdVillageCity'), [], '6. Village / City');
    populateSelect(document.getElementById('bvLgdWard'), [], '7. Ward');
    saveState(false);
  };
  window.bvLgdOnRevVillage = () => {
    const rvid = document.getElementById('bvLgdRevVillage')?.value || '';
    populateSelect(document.getElementById('bvLgdPanchayat'), LGD_532.gram_panchayats?.[rvid] || [], '5. Gram Panchayat');
    populateSelect(document.getElementById('bvLgdVillageCity'), [], '6. Village / City');
    populateSelect(document.getElementById('bvLgdWard'), [], '7. Ward');
  };
  window.bvLgdOnPanchayat = () => {
    const gpid = document.getElementById('bvLgdPanchayat')?.value || '';
    populateSelect(document.getElementById('bvLgdVillageCity'), LGD_532.villages_cities?.[gpid] || [], '6. Village / City');
    populateSelect(document.getElementById('bvLgdWard'), [], '7. Ward');
  };
  window.bvLgdOnVillageCity = () => {
    const vcid = document.getElementById('bvLgdVillageCity')?.value || '';
    const obj = Object.values(LGD_532.villages_cities || {}).flat().find(x => x.id === vcid);
    state.locationFilter.village = obj?.name || '';
    if (obj?.pincode) state.locationFilter.pincode = obj.pincode;
    populateSelect(document.getElementById('bvLgdWard'), LGD_532.wards?.[vcid] || [], '7. Ward');
    saveState(false);
  };
  window.bvLgdOnWard = () => {
    const wid = document.getElementById('bvLgdWard')?.value || '';
    const obj = Object.values(LGD_532.wards || {}).flat().find(x => x.id === wid);
    state.locationFilter.ward = obj?.name || '';
    saveState(false);
  };

  // Wrap renderPanel so v53.2 always runs last
  const _prevRenderPanel = typeof renderPanel === 'function' ? renderPanel : null;
  if (_prevRenderPanel) {
    renderPanel = function() {
      _prevRenderPanel();
      syncAllLgdDropdowns();
    };
  }

  // Observe DOM changes inside #panelContent so async initGeo() can never wipe options
  if (content && typeof MutationObserver !== 'undefined') {
    let busy = false;
    const obs = new MutationObserver(() => {
      if (busy) return;
      const legState = document.getElementById('lgdState');
      const v52State = document.getElementById('bvLgdState');
      if ((legState && legState.options.length <= 1) || (v52State && v52State.options.length <= 1)) {
        busy = true;
        syncAllLgdDropdowns();
        setTimeout(() => { busy = false; }, 30);
      }
    });
    obs.observe(content, { childList: true, subtree: true });
  }

  syncAllLgdDropdowns();
  setTimeout(syncAllLgdDropdowns, 100);
  setTimeout(syncAllLgdDropdowns, 400);
})();

// =====================================================================
// BhuVetra OS v54 — Separate Village, City & Ward Dropdown Columns
// =====================================================================
(function bhuvetraV54SeparateCityWard() {
  const LGD_54 = {"states_uts": [{"id": "S-28", "code": "28", "type": "state", "name": "Andhra Pradesh"}, {"id": "S-12", "code": "12", "type": "state", "name": "Arunachal Pradesh"}, {"id": "S-18", "code": "18", "type": "state", "name": "Assam"}, {"id": "S-10", "code": "10", "type": "state", "name": "Bihar"}, {"id": "S-22", "code": "22", "type": "state", "name": "Chhattisgarh"}, {"id": "S-30", "code": "30", "type": "state", "name": "Goa"}, {"id": "S-24", "code": "24", "type": "state", "name": "Gujarat"}, {"id": "S-06", "code": "06", "type": "state", "name": "Haryana"}, {"id": "S-02", "code": "02", "type": "state", "name": "Himachal Pradesh"}, {"id": "S-20", "code": "20", "type": "state", "name": "Jharkhand"}, {"id": "S-29", "code": "29", "type": "state", "name": "Karnataka"}, {"id": "S-32", "code": "32", "type": "state", "name": "Kerala"}, {"id": "S-23", "code": "23", "type": "state", "name": "Madhya Pradesh"}, {"id": "S-27", "code": "27", "type": "state", "name": "Maharashtra"}, {"id": "S-14", "code": "14", "type": "state", "name": "Manipur"}, {"id": "S-17", "code": "17", "type": "state", "name": "Meghalaya"}, {"id": "S-15", "code": "15", "type": "state", "name": "Mizoram"}, {"id": "S-13", "code": "13", "type": "state", "name": "Nagaland"}, {"id": "S-21", "code": "21", "type": "state", "name": "Odisha"}, {"id": "S-03", "code": "03", "type": "state", "name": "Punjab"}, {"id": "S-08", "code": "08", "type": "state", "name": "Rajasthan"}, {"id": "S-11", "code": "11", "type": "state", "name": "Sikkim"}, {"id": "S-33", "code": "33", "type": "state", "name": "Tamil Nadu"}, {"id": "S-36", "code": "36", "type": "state", "name": "Telangana"}, {"id": "S-16", "code": "16", "type": "state", "name": "Tripura"}, {"id": "S-09", "code": "09", "type": "state", "name": "Uttar Pradesh"}, {"id": "S-05", "code": "05", "type": "state", "name": "Uttarakhand"}, {"id": "S-19", "code": "19", "type": "state", "name": "West Bengal"}, {"id": "U-35", "code": "35", "type": "ut", "name": "Andaman and Nicobar Islands"}, {"id": "U-04", "code": "04", "type": "ut", "name": "Chandigarh"}, {"id": "U-38", "code": "38", "type": "ut", "name": "Dadra and Nagar Haveli and Daman and Diu"}, {"id": "U-07", "code": "07", "type": "ut", "name": "Delhi (NCT)"}, {"id": "U-01", "code": "01", "type": "ut", "name": "Jammu and Kashmir"}, {"id": "U-37", "code": "37", "type": "ut", "name": "Ladakh"}, {"id": "U-31", "code": "31", "type": "ut", "name": "Lakshadweep"}, {"id": "U-34", "code": "34", "type": "ut", "name": "Puducherry"}], "districts": {"S-28": [{"id": "D-SKL", "name": "Srikakulam"}, {"id": "D-VZM", "name": "Vizianagaram"}, {"id": "D-VSP", "name": "Visakhapatnam"}, {"id": "D-KRI", "name": "Krishna"}, {"id": "D-GNT", "name": "Guntur"}], "S-36": [{"id": "D-HYD", "name": "Hyderabad"}, {"id": "D-RNG", "name": "Rangareddy"}]}, "mandals": {"D-SKL": [{"id": "M-SRK", "name": "Saravakota"}, {"id": "M-PTP", "name": "Pathapatnam"}, {"id": "M-TKL", "name": "Tekkali"}], "D-VSP": [{"id": "M-GZW", "name": "Gajuwaka"}, {"id": "M-VSP-U", "name": "Visakhapatnam Urban"}, {"id": "M-PDT", "name": "Pendurthi"}], "D-HYD": [{"id": "M-HYD-C", "name": "Hyderabad Central"}]}, "revenue_villages": {"M-SRK": [{"id": "RV-VND", "name": "Vandrai (Revenue Village)"}, {"id": "RV-SRK", "name": "Saravakota (Revenue Village)"}], "M-PTP": [{"id": "RV-TMB", "name": "Temburu (Revenue Village)"}], "M-GZW": [{"id": "RV-ATN", "name": "Autonagar (Revenue Village)"}, {"id": "RV-KRM", "name": "Kurmannapalem (Revenue Village)"}], "M-VSP-U": [{"id": "RV-MVP", "name": "MVP Colony (Revenue Village)"}], "M-HYD-C": [{"id": "RV-BJR", "name": "Banjara Hills (Revenue Village)"}]}, "gram_panchayats": {"RV-VND": [{"id": "GP-VND", "name": "Vandrai Gram Panchayat"}], "RV-SRK": [{"id": "GP-SRK", "name": "Saravakota Gram Panchayat"}], "RV-TMB": [{"id": "GP-TMB", "name": "Temburu Gram Panchayat"}], "RV-ATN": [{"id": "GP-ATN", "name": "GVMC / Autonagar Zone"}], "RV-KRM": [{"id": "GP-KRM", "name": "GVMC / Kurmannapalem Zone"}], "RV-MVP": [{"id": "GP-MVP", "name": "GVMC / MVP Zone"}], "RV-BJR": [{"id": "GP-BJR", "name": "GHMC Circle"}]}, "villages_cities": {"GP-VND": [{"id": "VC-VND", "type": "village", "name": "Vandrai", "pincode": "532426"}], "GP-SRK": [{"id": "VC-SRK", "type": "village", "name": "Saravakota", "pincode": "532426"}], "GP-TMB": [{"id": "VC-TMB", "type": "village", "name": "Temburu", "pincode": "532425"}], "GP-ATN": [{"id": "VC-ATN", "type": "city", "name": "Autonagar (Visakhapatnam)", "pincode": "530026"}], "GP-KRM": [{"id": "VC-KRM", "type": "city", "name": "Kurmannapalem (Visakhapatnam)", "pincode": "530046"}], "GP-MVP": [{"id": "VC-MVP", "type": "city", "name": "MVP Colony (Visakhapatnam)", "pincode": "530017"}], "GP-BJR": [{"id": "VC-BJR", "type": "city", "name": "Hyderabad", "pincode": "500034"}]}, "wards": {"VC-VND": [{"id": "W-VND-1", "name": "Ward 1 - Vandrai"}], "VC-SRK": [{"id": "W-SRK-1", "name": "Ward 1 - Saravakota"}], "VC-TMB": [{"id": "W-TMB-1", "name": "Ward 1 - Temburu"}], "VC-ATN": [{"id": "W-ATN-68", "name": "Ward 68 - Autonagar"}, {"id": "W-ATN-69", "name": "Ward 69 - Jagannadhapuram"}], "VC-KRM": [{"id": "W-KRM-72", "name": "Ward 72 - Kurmannapalem"}], "VC-MVP": [{"id": "W-MVP-15", "name": "Ward 15 - MVP Colony"}], "VC-BJR": [{"id": "W-BJR-95", "name": "Ward 95 - Banjara Hills"}], "C-VSP": [{"id": "W-ATN-68", "name": "Ward 68 - Autonagar"}, {"id": "W-KRM-72", "name": "Ward 72 - Kurmannapalem"}, {"id": "W-MVP-15", "name": "Ward 15 - MVP Colony"}], "C-HYD": [{"id": "W-BJR-95", "name": "Ward 95 - Banjara Hills"}]}, "cities": {"default": [{"id": "VC-VND", "type": "village", "name": "Vandrai", "pincode": "532426"}, {"id": "VC-SRK", "type": "village", "name": "Saravakota", "pincode": "532426"}, {"id": "VC-TMB", "type": "village", "name": "Temburu", "pincode": "532425"}, {"id": "VC-ATN", "type": "city", "name": "Autonagar (Visakhapatnam)", "pincode": "530026"}, {"id": "VC-KRM", "type": "city", "name": "Kurmannapalem (Visakhapatnam)", "pincode": "530046"}, {"id": "VC-MVP", "type": "city", "name": "MVP Colony (Visakhapatnam)", "pincode": "530017"}, {"id": "VC-BJR", "type": "city", "name": "Hyderabad", "pincode": "500034"}], "S-28": [{"id": "C-VSP", "type": "city", "name": "Visakhapatnam", "pincode": "530026"}, {"id": "C-VJA", "type": "city", "name": "Vijayawada", "pincode": "520001"}, {"id": "C-SKL", "type": "city", "name": "Srikakulam", "pincode": "532001"}], "S-36": [{"id": "C-HYD", "type": "city", "name": "Hyderabad", "pincode": "500001"}, {"id": "C-WGL", "type": "city", "name": "Warangal", "pincode": "506002"}]}};

  function fillEl(id, rows, ph) {
    const el = document.getElementById(id);
    if (!el) return;
    const prev = el.value;
    el.innerHTML = [`<option value="">${ph}</option>`]
      .concat((rows || []).map(r => `<option value="${r.id}">${r.pincode ? `${r.name} (${r.pincode})` : r.name}</option>`))
      .join('');
    if (prev && Array.from(el.options).some(o => o.value === prev)) el.value = prev;
  }

  function ensureSeparateColumns() {
    const card = document.getElementById('bvV52LgdCascadeCard');
    if (!card || document.getElementById('bvLgdCity')) return;
    const rows = card.querySelectorAll('.input-row');
    const secondRow = rows[1];
    if (!secondRow) return;
    secondRow.innerHTML = `
      <select id="bvLgdRevVillage" onchange="bvLgdOnRevVillage()"></select>
      <select id="bvLgdPanchayat" onchange="bvLgdOnPanchayat()"></select>
      <select id="bvLgdVillage" onchange="bvLgdOnVillage()"></select>
      <select id="bvLgdCity" onchange="bvLgdOnCity()"></select>
      <select id="bvLgdWard" onchange="bvLgdOnWard()"></select>
    `;
  }

  window.bvLgdOnVillage = () => {
    const vid = document.getElementById('bvLgdVillage')?.value || '';
    const vObj = Object.values(LGD_54.villages_cities || {}).flat().find(x => x.id === vid);
    state.locationFilter.village = vObj?.name || '';
    const sid = document.getElementById('bvLgdState')?.value || '';
    const cities = LGD_54.cities?.[sid] || LGD_54.cities?.default || [];
    fillEl('bvLgdCity', cities, '7. City');
    fillEl('bvLgdWard', [], '8. Ward');
    saveState(false);
  };

  window.bvLgdOnCity = () => {
    const cid = document.getElementById('bvLgdCity')?.value || '';
    const allCities = [
      ...Object.values(LGD_54.cities || {}).flat(),
      ...Object.values(LGD_54.villages_cities || {}).flat()
    ];
    const cObj = allCities.find(x => x.id === cid);
    state.locationFilter.city = cObj?.name || '';
    if (cObj?.pincode) state.locationFilter.pincode = cObj.pincode;
    const wards = LGD_54.wards?.[cid] || [];
    fillEl('bvLgdWard', wards, '8. Ward');
    saveState(false);
  };

  const _prev = typeof renderPanel === 'function' ? renderPanel : null;
  if (_prev) {
    renderPanel = function() {
      _prev();
      ensureSeparateColumns();
      const sid = document.getElementById('bvLgdState')?.value || '';
      const cities = LGD_54.cities?.[sid] || LGD_54.cities?.default || [];
      fillEl('bvLgdVillage', [], '6. Village');
      fillEl('bvLgdCity', cities, '7. City');
      fillEl('bvLgdWard', [], '8. Ward');
    };
  }
  ensureSeparateColumns();
})();

// =====================================================================
// BhuVetra OS v54.1 — Force LGD Refresh & Separate Village/City/Ward
// =====================================================================
(function bhuvetraV541ForceRefresh() {
  const SRC = {"states_uts": [{"id": "S-28", "code": "28", "type": "state", "name": "Andhra Pradesh"}, {"id": "S-12", "code": "12", "type": "state", "name": "Arunachal Pradesh"}, {"id": "S-18", "code": "18", "type": "state", "name": "Assam"}, {"id": "S-10", "code": "10", "type": "state", "name": "Bihar"}, {"id": "S-22", "code": "22", "type": "state", "name": "Chhattisgarh"}, {"id": "S-30", "code": "30", "type": "state", "name": "Goa"}, {"id": "S-24", "code": "24", "type": "state", "name": "Gujarat"}, {"id": "S-06", "code": "06", "type": "state", "name": "Haryana"}, {"id": "S-02", "code": "02", "type": "state", "name": "Himachal Pradesh"}, {"id": "S-20", "code": "20", "type": "state", "name": "Jharkhand"}, {"id": "S-29", "code": "29", "type": "state", "name": "Karnataka"}, {"id": "S-32", "code": "32", "type": "state", "name": "Kerala"}, {"id": "S-23", "code": "23", "type": "state", "name": "Madhya Pradesh"}, {"id": "S-27", "code": "27", "type": "state", "name": "Maharashtra"}, {"id": "S-14", "code": "14", "type": "state", "name": "Manipur"}, {"id": "S-17", "code": "17", "type": "state", "name": "Meghalaya"}, {"id": "S-15", "code": "15", "type": "state", "name": "Mizoram"}, {"id": "S-13", "code": "13", "type": "state", "name": "Nagaland"}, {"id": "S-21", "code": "21", "type": "state", "name": "Odisha"}, {"id": "S-03", "code": "03", "type": "state", "name": "Punjab"}, {"id": "S-08", "code": "08", "type": "state", "name": "Rajasthan"}, {"id": "S-11", "code": "11", "type": "state", "name": "Sikkim"}, {"id": "S-33", "code": "33", "type": "state", "name": "Tamil Nadu"}, {"id": "S-36", "code": "36", "type": "state", "name": "Telangana"}, {"id": "S-16", "code": "16", "type": "state", "name": "Tripura"}, {"id": "S-09", "code": "09", "type": "state", "name": "Uttar Pradesh"}, {"id": "S-05", "code": "05", "type": "state", "name": "Uttarakhand"}, {"id": "S-19", "code": "19", "type": "state", "name": "West Bengal"}, {"id": "U-35", "code": "35", "type": "ut", "name": "Andaman and Nicobar Islands"}, {"id": "U-04", "code": "04", "type": "ut", "name": "Chandigarh"}, {"id": "U-38", "code": "38", "type": "ut", "name": "Dadra and Nagar Haveli and Daman and Diu"}, {"id": "U-07", "code": "07", "type": "ut", "name": "Delhi (NCT)"}, {"id": "U-01", "code": "01", "type": "ut", "name": "Jammu and Kashmir"}, {"id": "U-37", "code": "37", "type": "ut", "name": "Ladakh"}, {"id": "U-31", "code": "31", "type": "ut", "name": "Lakshadweep"}, {"id": "U-34", "code": "34", "type": "ut", "name": "Puducherry"}], "districts": {"S-28": [{"id": "D-SKL", "name": "Srikakulam"}, {"id": "D-VZM", "name": "Vizianagaram"}, {"id": "D-VSP", "name": "Visakhapatnam"}, {"id": "D-KRI", "name": "Krishna"}, {"id": "D-GNT", "name": "Guntur"}], "S-36": [{"id": "D-HYD", "name": "Hyderabad"}, {"id": "D-RNG", "name": "Rangareddy"}]}, "mandals": {"D-SKL": [{"id": "M-SRK", "name": "Saravakota"}, {"id": "M-PTP", "name": "Pathapatnam"}, {"id": "M-TKL", "name": "Tekkali"}], "D-VSP": [{"id": "M-GZW", "name": "Gajuwaka"}, {"id": "M-VSP-U", "name": "Visakhapatnam Urban"}, {"id": "M-PDT", "name": "Pendurthi"}], "D-HYD": [{"id": "M-HYD-C", "name": "Hyderabad Central"}]}, "revenue_villages": {"M-SRK": [{"id": "RV-VND", "name": "Vandrai (Revenue Village)"}, {"id": "RV-SRK", "name": "Saravakota (Revenue Village)"}], "M-PTP": [{"id": "RV-TMB", "name": "Temburu (Revenue Village)"}], "M-GZW": [{"id": "RV-ATN", "name": "Autonagar (Revenue Village)"}, {"id": "RV-KRM", "name": "Kurmannapalem (Revenue Village)"}], "M-VSP-U": [{"id": "RV-MVP", "name": "MVP Colony (Revenue Village)"}], "M-HYD-C": [{"id": "RV-BJR", "name": "Banjara Hills (Revenue Village)"}]}, "gram_panchayats": {"RV-VND": [{"id": "GP-VND", "name": "Vandrai Gram Panchayat"}], "RV-SRK": [{"id": "GP-SRK", "name": "Saravakota Gram Panchayat"}], "RV-TMB": [{"id": "GP-TMB", "name": "Temburu Gram Panchayat"}], "RV-ATN": [{"id": "GP-ATN", "name": "GVMC / Autonagar Zone"}], "RV-KRM": [{"id": "GP-KRM", "name": "GVMC / Kurmannapalem Zone"}], "RV-MVP": [{"id": "GP-MVP", "name": "GVMC / MVP Zone"}], "RV-BJR": [{"id": "GP-BJR", "name": "GHMC Circle"}]}, "villages_cities": {"GP-VND": [{"id": "VC-VND", "type": "village", "name": "Vandrai", "pincode": "532426"}], "GP-SRK": [{"id": "VC-SRK", "type": "village", "name": "Saravakota", "pincode": "532426"}], "GP-TMB": [{"id": "VC-TMB", "type": "village", "name": "Temburu", "pincode": "532425"}], "GP-ATN": [{"id": "VC-ATN", "type": "city", "name": "Autonagar (Visakhapatnam)", "pincode": "530026"}], "GP-KRM": [{"id": "VC-KRM", "type": "city", "name": "Kurmannapalem (Visakhapatnam)", "pincode": "530046"}], "GP-MVP": [{"id": "VC-MVP", "type": "city", "name": "MVP Colony (Visakhapatnam)", "pincode": "530017"}], "GP-BJR": [{"id": "VC-BJR", "type": "city", "name": "Hyderabad", "pincode": "500034"}]}, "wards": {"VC-VND": [{"id": "W-VND-1", "name": "Ward 1 - Vandrai"}], "VC-SRK": [{"id": "W-SRK-1", "name": "Ward 1 - Saravakota"}], "VC-TMB": [{"id": "W-TMB-1", "name": "Ward 1 - Temburu"}], "VC-ATN": [{"id": "W-ATN-68", "name": "Ward 68 - Autonagar"}, {"id": "W-ATN-69", "name": "Ward 69 - Jagannadhapuram"}], "VC-KRM": [{"id": "W-KRM-72", "name": "Ward 72 - Kurmannapalem"}], "VC-MVP": [{"id": "W-MVP-15", "name": "Ward 15 - MVP Colony"}], "VC-BJR": [{"id": "W-BJR-95", "name": "Ward 95 - Banjara Hills"}], "C-VSP": [{"id": "W-ATN-68", "name": "Ward 68 - Autonagar"}, {"id": "W-KRM-72", "name": "Ward 72 - Kurmannapalem"}, {"id": "W-MVP-15", "name": "Ward 15 - MVP Colony"}], "C-HYD": [{"id": "W-BJR-95", "name": "Ward 95 - Banjara Hills"}]}, "cities": {"default": [{"id": "VC-VND", "type": "village", "name": "Vandrai", "pincode": "532426"}, {"id": "VC-SRK", "type": "village", "name": "Saravakota", "pincode": "532426"}, {"id": "VC-TMB", "type": "village", "name": "Temburu", "pincode": "532425"}, {"id": "VC-ATN", "type": "city", "name": "Autonagar (Visakhapatnam)", "pincode": "530026"}, {"id": "VC-KRM", "type": "city", "name": "Kurmannapalem (Visakhapatnam)", "pincode": "530046"}, {"id": "VC-MVP", "type": "city", "name": "MVP Colony (Visakhapatnam)", "pincode": "530017"}, {"id": "VC-BJR", "type": "city", "name": "Hyderabad", "pincode": "500034"}], "S-28": [{"id": "C-VSP", "type": "city", "name": "Visakhapatnam", "pincode": "530026"}, {"id": "C-VJA", "type": "city", "name": "Vijayawada", "pincode": "520001"}, {"id": "C-SKL", "type": "city", "name": "Srikakulam", "pincode": "532001"}], "S-36": [{"id": "C-HYD", "type": "city", "name": "Hyderabad", "pincode": "500001"}, {"id": "C-WGL", "type": "city", "name": "Warangal", "pincode": "506002"}]}};
  window.LGD_54_1 = SRC;

  function fill(id, list, ph, keepVal) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = [`<option value="">${ph}</option>`]
      .concat((list || []).map(r => `<option value="${r.id}">${r.pincode ? `${r.name} (${r.pincode})` : r.name}</option>`))
      .join('');
    if (keepVal && Array.from(el.options).some(o => o.value === keepVal)) el.value = keepVal;
  }

  function rebuildLgdColumns() {
    if (!content) return;
    const meta = (typeof PANELS !== 'undefined' ? PANELS : []).find(p => p.id === state.currentPanel) || { id: 'buyer' };
    if (meta.id !== 'buyer') return;
    if (typeof isPanelUnlocked === 'function' && !isPanelUnlocked('buyer')) return;

    let card = document.getElementById('bvV52LgdCascadeCard');
    if (!card) {
      const html = `<div id="bvV52LgdCascadeCard" class="card" style="margin-top:14px;border-left:4px solid #0F2A44;">
        <h3>🗺️ India Complete LGD Location Search (7-Level Cascade)</h3>
        <div class="input-row">
          <select id="bvLgdState" onchange="bvLgdOnState()"></select>
          <select id="bvLgdDistrict" onchange="bvLgdOnDistrict()"></select>
          <select id="bvLgdMandal" onchange="bvLgdOnMandal()"></select>
        </div>
        <div class="input-row">
          <select id="bvLgdRevVillage" onchange="bvLgdOnRevVillage()"></select>
          <select id="bvLgdPanchayat" onchange="bvLgdOnPanchayat()"></select>
          <select id="bvLgdVillage" onchange="bvLgdOnVillage()"></select>
          <select id="bvLgdCity" onchange="bvLgdOnCity()"></select>
          <select id="bvLgdWard" onchange="bvLgdOnWard()"></select>
        </div>
        <div id="bvLgdDebugStatus" style="font-size:0.78rem;color:#0E9F6E;margin-top:6px;"></div>
      </div>`;
      const banner = document.getElementById('bvV43GeoBanner');
      if (banner) banner.insertAdjacentHTML('afterend', html);
      else content.insertAdjacentHTML('afterbegin', html);
      card = document.getElementById('bvV52LgdCascadeCard');
    }

    const rows = card ? card.querySelectorAll('.input-row') : [];
    const secondRow = rows[1];
    const curRev = document.getElementById('bvLgdRevVillage')?.value || '';
    const curPan = document.getElementById('bvLgdPanchayat')?.value || '';
    const curVil = document.getElementById('bvLgdVillage')?.value || '';
    const curCity = document.getElementById('bvLgdCity')?.value || '';
    const curWard = document.getElementById('bvLgdWard')?.value || '';

    if (secondRow && (!document.getElementById('bvLgdCity') || !document.getElementById('bvLgdVillage'))) {
      secondRow.innerHTML = `
        <select id="bvLgdRevVillage" onchange="bvLgdOnRevVillage()"></select>
        <select id="bvLgdPanchayat" onchange="bvLgdOnPanchayat()"></select>
        <select id="bvLgdVillage" onchange="bvLgdOnVillage()"></select>
        <select id="bvLgdCity" onchange="bvLgdOnCity()"></select>
        <select id="bvLgdWard" onchange="bvLgdOnWard()"></select>
      `;
    }

    const stEl = document.getElementById('bvLgdState');
    const curSt = stEl?.value || '';
    fill('bvLgdState', SRC.states_uts || [], '1. State / UT (36)', curSt);

    const legSt = document.getElementById('lgdState');
    const curLegSt = legSt?.value || '';
    fill('lgdState', SRC.states_uts || [], 'Select State / UT (36)', curLegSt);

    const sid = document.getElementById('bvLgdState')?.value || curSt;
    const dists = (SRC.districts && SRC.districts[sid]) || [];
    const curDist = document.getElementById('bvLgdDistrict')?.value || '';
    fill('bvLgdDistrict', dists, '2. District', curDist);

    const cities = (SRC.cities && (SRC.cities[sid] || SRC.cities.default)) || [];
    fill('bvLgdVillage', [], '6. Village', curVil);
    fill('bvLgdCity', cities, '7. City', curCity);
    fill('bvLgdWard', (SRC.wards && SRC.wards[curCity]) || [], '8. Ward', curWard);
    if (curRev) fill('bvLgdRevVillage', [], '4. Revenue Village', curRev);
    if (curPan) fill('bvLgdPanchayat', [], '5. Gram Panchayat', curPan);

    const status = document.getElementById('bvLgdDebugStatus');
    if (status) {
      status.textContent = `v54.1 Synced • States: ${(SRC.states_uts || []).length} • Cities: ${cities.length}`;
    }
  }

  window.bvLgdInit = rebuildLgdColumns;

  const _origRender = typeof renderPanel === 'function' ? renderPanel : null;
  if (_origRender) {
    renderPanel = function() {
      _origRender();
      rebuildLgdColumns();
    };
  }

  rebuildLgdColumns();
  setTimeout(rebuildLgdColumns, 120);
  setTimeout(rebuildLgdColumns, 400);
})();

// =====================================================================
// BhuVetra OS v55 — Expanded AP/TS/India LGD + Filter + Mandal Status
// =====================================================================
(function bhuvetraV55ExpandedLgd() {
  const LGD_55 = {"states_uts": [{"id": "S-28", "code": "28", "type": "state", "name": "Andhra Pradesh"}, {"id": "S-12", "code": "12", "type": "state", "name": "Arunachal Pradesh"}, {"id": "S-18", "code": "18", "type": "state", "name": "Assam"}, {"id": "S-10", "code": "10", "type": "state", "name": "Bihar"}, {"id": "S-22", "code": "22", "type": "state", "name": "Chhattisgarh"}, {"id": "S-30", "code": "30", "type": "state", "name": "Goa"}, {"id": "S-24", "code": "24", "type": "state", "name": "Gujarat"}, {"id": "S-06", "code": "06", "type": "state", "name": "Haryana"}, {"id": "S-02", "code": "02", "type": "state", "name": "Himachal Pradesh"}, {"id": "S-20", "code": "20", "type": "state", "name": "Jharkhand"}, {"id": "S-29", "code": "29", "type": "state", "name": "Karnataka"}, {"id": "S-32", "code": "32", "type": "state", "name": "Kerala"}, {"id": "S-23", "code": "23", "type": "state", "name": "Madhya Pradesh"}, {"id": "S-27", "code": "27", "type": "state", "name": "Maharashtra"}, {"id": "S-14", "code": "14", "type": "state", "name": "Manipur"}, {"id": "S-17", "code": "17", "type": "state", "name": "Meghalaya"}, {"id": "S-15", "code": "15", "type": "state", "name": "Mizoram"}, {"id": "S-13", "code": "13", "type": "state", "name": "Nagaland"}, {"id": "S-21", "code": "21", "type": "state", "name": "Odisha"}, {"id": "S-03", "code": "03", "type": "state", "name": "Punjab"}, {"id": "S-08", "code": "08", "type": "state", "name": "Rajasthan"}, {"id": "S-11", "code": "11", "type": "state", "name": "Sikkim"}, {"id": "S-33", "code": "33", "type": "state", "name": "Tamil Nadu"}, {"id": "S-36", "code": "36", "type": "state", "name": "Telangana"}, {"id": "S-16", "code": "16", "type": "state", "name": "Tripura"}, {"id": "S-09", "code": "09", "type": "state", "name": "Uttar Pradesh"}, {"id": "S-05", "code": "05", "type": "state", "name": "Uttarakhand"}, {"id": "S-19", "code": "19", "type": "state", "name": "West Bengal"}, {"id": "U-35", "code": "35", "type": "ut", "name": "Andaman and Nicobar Islands"}, {"id": "U-04", "code": "04", "type": "ut", "name": "Chandigarh"}, {"id": "U-38", "code": "38", "type": "ut", "name": "Dadra and Nagar Haveli and Daman and Diu"}, {"id": "U-07", "code": "07", "type": "ut", "name": "Delhi (NCT)"}, {"id": "U-01", "code": "01", "type": "ut", "name": "Jammu and Kashmir"}, {"id": "U-37", "code": "37", "type": "ut", "name": "Ladakh"}, {"id": "U-31", "code": "31", "type": "ut", "name": "Lakshadweep"}, {"id": "U-34", "code": "34", "type": "ut", "name": "Puducherry"}], "districts": {"S-28": [{"id": "D-SKL", "name": "Srikakulam"}, {"id": "D-VZM", "name": "Vizianagaram"}, {"id": "D-VSP", "name": "Visakhapatnam"}, {"id": "D-AKP", "name": "Anakapalli"}, {"id": "D-ASR", "name": "Alluri Sitarama Raju"}, {"id": "D-KKD", "name": "Kakinada"}, {"id": "D-EG", "name": "East Godavari"}, {"id": "D-WG", "name": "West Godavari"}, {"id": "D-ELR", "name": "Eluru"}, {"id": "D-KRI", "name": "Krishna"}, {"id": "D-NTR", "name": "NTR"}, {"id": "D-GNT", "name": "Guntur"}, {"id": "D-BPT", "name": "Bapatla"}, {"id": "D-PLR", "name": "Palnadu"}, {"id": "D-PKS", "name": "Prakasam"}, {"id": "D-NLR", "name": "Sri Potti Sriramulu Nellore"}, {"id": "D-KNL", "name": "Kurnool"}, {"id": "D-NDL", "name": "Nandyal"}, {"id": "D-ATP", "name": "Anantapuramu"}, {"id": "D-SSS", "name": "Sri Sathya Sai"}, {"id": "D-KDP", "name": "YSR Kadapa"}, {"id": "D-ANN", "name": "Annamayya"}, {"id": "D-CTR", "name": "Chittoor"}, {"id": "D-TPT", "name": "Tirupati"}, {"id": "D-KNR", "name": "Konaseema"}, {"id": "D-PVP", "name": "Parvathipuram Manyam"}], "S-36": [{"id": "D-HYD", "name": "Hyderabad"}, {"id": "D-RNG", "name": "Rangareddy"}, {"id": "D-MDL", "name": "Medchal-Malkajgiri"}, {"id": "D-WGL", "name": "Warangal"}, {"id": "D-HNK", "name": "Hanumakonda"}, {"id": "D-KMM", "name": "Khammam"}, {"id": "D-NLG", "name": "Nalgonda"}, {"id": "D-KRM", "name": "Karimnagar"}, {"id": "D-NZB", "name": "Nizamabad"}, {"id": "D-MBN", "name": "Mahabubnagar"}], "S-29": [{"id": "D-BLR-U", "name": "Bengaluru Urban"}, {"id": "D-MYS", "name": "Mysuru"}, {"id": "D-DK", "name": "Dakshina Kannada"}], "S-33": [{"id": "D-CHN", "name": "Chennai"}, {"id": "D-CBE", "name": "Coimbatore"}, {"id": "D-MDU", "name": "Madurai"}], "S-27": [{"id": "D-MUM", "name": "Mumbai Suburban"}, {"id": "D-PUN", "name": "Pune"}, {"id": "D-NGP", "name": "Nagpur"}]}, "mandals": {"D-SKL": [{"id": "M-SRK", "name": "Saravakota"}, {"id": "M-PTP", "name": "Pathapatnam"}, {"id": "M-TKL", "name": "Tekkali"}, {"id": "M-NRS", "name": "Narasannapeta"}, {"id": "M-AM", "name": "Amadalavalasa"}], "D-VSP": [{"id": "M-GZW", "name": "Gajuwaka"}, {"id": "M-VSP-U", "name": "Visakhapatnam Urban"}, {"id": "M-PDT", "name": "Pendurthi"}, {"id": "M-BML", "name": "Bheemunipatnam"}], "D-HYD": [{"id": "M-HYD-C", "name": "Hyderabad Central"}, {"id": "M-SEC", "name": "Secunderabad"}], "D-AKP": [{"id": "M-AKP-M", "name": "Anakapalli"}, {"id": "M-YLM", "name": "Yelamanchili"}]}, "revenue_villages": {"M-SRK": [{"id": "RV-VND", "name": "Vandrai (Revenue Village)"}, {"id": "RV-SRK", "name": "Saravakota (Revenue Village)"}], "M-PTP": [{"id": "RV-TMB", "name": "Temburu (Revenue Village)"}], "M-GZW": [{"id": "RV-ATN", "name": "Autonagar (Revenue Village)"}, {"id": "RV-KRM", "name": "Kurmannapalem (Revenue Village)"}], "M-VSP-U": [{"id": "RV-MVP", "name": "MVP Colony (Revenue Village)"}], "M-HYD-C": [{"id": "RV-BJR", "name": "Banjara Hills (Revenue Village)"}]}, "gram_panchayats": {"RV-VND": [{"id": "GP-VND", "name": "Vandrai Gram Panchayat"}], "RV-SRK": [{"id": "GP-SRK", "name": "Saravakota Gram Panchayat"}], "RV-TMB": [{"id": "GP-TMB", "name": "Temburu Gram Panchayat"}], "RV-ATN": [{"id": "GP-ATN", "name": "GVMC / Autonagar Zone"}], "RV-KRM": [{"id": "GP-KRM", "name": "GVMC / Kurmannapalem Zone"}], "RV-MVP": [{"id": "GP-MVP", "name": "GVMC / MVP Zone"}], "RV-BJR": [{"id": "GP-BJR", "name": "GHMC Circle"}]}, "villages_cities": {"GP-VND": [{"id": "VC-VND", "type": "village", "name": "Vandrai", "pincode": "532426"}], "GP-SRK": [{"id": "VC-SRK", "type": "village", "name": "Saravakota", "pincode": "532426"}], "GP-TMB": [{"id": "VC-TMB", "type": "village", "name": "Temburu", "pincode": "532425"}], "GP-ATN": [{"id": "VC-ATN", "type": "city", "name": "Autonagar (Visakhapatnam)", "pincode": "530026"}], "GP-KRM": [{"id": "VC-KRM", "type": "city", "name": "Kurmannapalem (Visakhapatnam)", "pincode": "530046"}], "GP-MVP": [{"id": "VC-MVP", "type": "city", "name": "MVP Colony (Visakhapatnam)", "pincode": "530017"}], "GP-BJR": [{"id": "VC-BJR", "type": "city", "name": "Hyderabad", "pincode": "500034"}]}, "wards": {"VC-VND": [{"id": "W-VND-1", "name": "Ward 1 - Vandrai"}], "VC-SRK": [{"id": "W-SRK-1", "name": "Ward 1 - Saravakota"}], "VC-TMB": [{"id": "W-TMB-1", "name": "Ward 1 - Temburu"}], "VC-ATN": [{"id": "W-ATN-68", "name": "Ward 68 - Autonagar"}, {"id": "W-ATN-69", "name": "Ward 69 - Jagannadhapuram"}], "VC-KRM": [{"id": "W-KRM-72", "name": "Ward 72 - Kurmannapalem"}], "VC-MVP": [{"id": "W-MVP-15", "name": "Ward 15 - MVP Colony"}], "VC-BJR": [{"id": "W-BJR-95", "name": "Ward 95 - Banjara Hills"}], "C-VSP": [{"id": "W-ATN-68", "name": "Ward 68 - Autonagar"}, {"id": "W-KRM-72", "name": "Ward 72 - Kurmannapalem"}, {"id": "W-MVP-15", "name": "Ward 15 - MVP Colony"}], "C-HYD": [{"id": "W-BJR-95", "name": "Ward 95 - Banjara Hills"}], "C-VJA": [{"id": "W-VJA-1", "name": "Ward 1 - Vijayawada"}, {"id": "W-VJA-2", "name": "Ward 2 - Benz Circle"}], "C-GNT": [{"id": "W-GNT-1", "name": "Ward 1 - Arundalpet"}], "C-TPT": [{"id": "W-TPT-1", "name": "Ward 1 - Tirupati"}], "C-BLR": [{"id": "W-BLR-1", "name": "Ward 1 - Kempegowda"}], "C-CHN": [{"id": "W-CHN-1", "name": "Ward 1 - Thiruvottiyur"}], "C-MUM": [{"id": "W-MUM-1", "name": "Ward 1 - Colaba"}]}, "cities": {"default": [{"id": "VC-VND", "type": "village", "name": "Vandrai", "pincode": "532426"}, {"id": "VC-SRK", "type": "village", "name": "Saravakota", "pincode": "532426"}, {"id": "VC-TMB", "type": "village", "name": "Temburu", "pincode": "532425"}, {"id": "VC-ATN", "type": "city", "name": "Autonagar (Visakhapatnam)", "pincode": "530026"}, {"id": "VC-KRM", "type": "city", "name": "Kurmannapalem (Visakhapatnam)", "pincode": "530046"}, {"id": "VC-MVP", "type": "city", "name": "MVP Colony (Visakhapatnam)", "pincode": "530017"}, {"id": "VC-BJR", "type": "city", "name": "Hyderabad", "pincode": "500034"}], "S-28": [{"id": "C-VSP", "type": "city", "name": "Visakhapatnam", "pincode": "530026"}, {"id": "C-VJA", "type": "city", "name": "Vijayawada", "pincode": "520001"}, {"id": "C-SKL", "type": "city", "name": "Srikakulam", "pincode": "532001"}, {"id": "C-GNT", "type": "city", "name": "Guntur", "pincode": "522002"}, {"id": "C-TPT", "type": "city", "name": "Tirupati", "pincode": "517501"}, {"id": "C-KKD", "type": "city", "name": "Kakinada", "pincode": "533001"}], "S-36": [{"id": "C-HYD", "type": "city", "name": "Hyderabad", "pincode": "500001"}, {"id": "C-WGL", "type": "city", "name": "Warangal", "pincode": "506002"}, {"id": "C-NZB", "type": "city", "name": "Nizamabad", "pincode": "503001"}], "S-29": [{"id": "C-BLR", "type": "city", "name": "Bengaluru", "pincode": "560001"}], "S-33": [{"id": "C-CHN", "type": "city", "name": "Chennai", "pincode": "600001"}], "S-27": [{"id": "C-MUM", "type": "city", "name": "Mumbai", "pincode": "400001"}, {"id": "C-PUN", "type": "city", "name": "Pune", "pincode": "411001"}]}};
  window.LGD_55 = LGD_55;

  function fillOpt(id, rows, ph, keepVal) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = [`<option value="">${ph}</option>`]
      .concat((rows || []).map(r => `<option value="${r.id}">${r.pincode ? `${r.name} (${r.pincode})` : r.name}</option>`))
      .join('');
    if (keepVal && Array.from(el.options).some(o => o.value === keepVal)) el.value = keepVal;
  }

  window.bvLgdFilterSelect = (selectId, query) => {
    const q = String(query || '').trim().toLowerCase();
    const card = document.getElementById('bvV52LgdCascadeCard');
    const sid = document.getElementById('bvLgdState')?.value || 'S-28';
    const did = document.getElementById('bvLgdDistrict')?.value || '';
    const mid = document.getElementById('bvLgdMandal')?.value || '';
    const cid = document.getElementById('bvLgdCity')?.value || '';

    const poolMap = {
      bvLgdState: LGD_55.states_uts || [],
      bvLgdDistrict: LGD_55.districts?.[sid] || [],
      bvLgdMandal: LGD_55.mandals?.[did] || [],
      bvLgdRevVillage: LGD_55.revenue_villages?.[mid] || [],
      bvLgdCity: LGD_55.cities?.[sid] || LGD_55.cities?.default || [],
      bvLgdWard: LGD_55.wards?.[cid] || []
    };
    const pool = poolMap[selectId];
    if (!pool) return;
    const filtered = q ? pool.filter(r => String(r.name || '').toLowerCase().includes(q) || String(r.pincode || '').includes(q)) : pool;
    const phMap = {
      bvLgdState: '1. State / UT (36)',
      bvLgdDistrict: '2. District',
      bvLgdMandal: '3. Mandal / Taluka',
      bvLgdRevVillage: '4. Revenue Village',
      bvLgdCity: '7. City',
      bvLgdWard: '8. Ward'
    };
    fillOpt(selectId, filtered, phMap[selectId] || 'Select', '');
  };

  function syncV55() {
    if (!content) return;
    const meta = (typeof PANELS !== 'undefined' ? PANELS : []).find(p => p.id === state.currentPanel) || { id: 'buyer' };
    if (meta.id !== 'buyer' || (typeof isPanelUnlocked === 'function' && !isPanelUnlocked('buyer'))) return;

    const card = document.getElementById('bvV52LgdCascadeCard');
    if (card && !document.getElementById('bvLgdQuickSearch')) {
      card.querySelector('h3')?.insertAdjacentHTML('afterend', `
        <div class="input-row" style="margin-bottom:6px;">
          <input id="bvLgdQuickSearch" placeholder="🔍 Quick filter District / Mandal / City / Pincode..." oninput="bvLgdFilterSelect('bvLgdDistrict', this.value); bvLgdFilterSelect('bvLgdCity', this.value);" />
        </div>
      `);
    }

    const curSt = document.getElementById('bvLgdState')?.value || '';
    fillOpt('bvLgdState', LGD_55.states_uts || [], '1. State / UT (36)', curSt);
    fillOpt('lgdState', LGD_55.states_uts || [], 'Select State / UT (36)', document.getElementById('lgdState')?.value || '');

    const sid = document.getElementById('bvLgdState')?.value || curSt;
    const dists = LGD_55.districts?.[sid] || [];
    const curDist = document.getElementById('bvLgdDistrict')?.value || '';
    fillOpt('bvLgdDistrict', dists, '2. District', curDist);

    const did = document.getElementById('bvLgdDistrict')?.value || curDist;
    const mandals = LGD_55.mandals?.[did] || [];
    const curMandal = document.getElementById('bvLgdMandal')?.value || '';
    fillOpt('bvLgdMandal', mandals, '3. Mandal / Taluka', curMandal);

    const cities = LGD_55.cities?.[sid] || LGD_55.cities?.default || [];
    const curCity = document.getElementById('bvLgdCity')?.value || '';
    fillOpt('bvLgdCity', cities, '7. City', curCity);

    const wards = LGD_55.wards?.[curCity] || [];
    fillOpt('bvLgdWard', wards, '8. Ward', document.getElementById('bvLgdWard')?.value || '');

    const st = document.getElementById('bvLgdDebugStatus');
    if (st) {
      st.textContent = `v55 Synced • States: ${(LGD_55.states_uts || []).length} • Districts: ${dists.length} • Mandals: ${mandals.length} • Cities: ${cities.length}`;
    }
  }

  window.bvLgdOnState = () => {
    const sid = document.getElementById('bvLgdState')?.value || '';
    const stObj = (LGD_55.states_uts || []).find(x => x.id === sid);
    state.locationFilter.state = stObj?.name || '';
    fillOpt('bvLgdDistrict', LGD_55.districts?.[sid] || [], '2. District', '');
    fillOpt('bvLgdMandal', [], '3. Mandal / Taluka', '');
    fillOpt('bvLgdRevVillage', [], '4. Revenue Village', '');
    fillOpt('bvLgdPanchayat', [], '5. Gram Panchayat', '');
    fillOpt('bvLgdVillage', [], '6. Village', '');
    fillOpt('bvLgdCity', LGD_55.cities?.[sid] || LGD_55.cities?.default || [], '7. City', '');
    fillOpt('bvLgdWard', [], '8. Ward', '');
    saveState(false);
    syncV55();
  };

  window.bvLgdOnDistrict = () => {
    const did = document.getElementById('bvLgdDistrict')?.value || '';
    const allD = Object.values(LGD_55.districts || {}).flat();
    const obj = allD.find(x => x.id === did);
    state.locationFilter.district = obj?.name || '';
    fillOpt('bvLgdMandal', LGD_55.mandals?.[did] || [], '3. Mandal / Taluka', '');
    fillOpt('bvLgdRevVillage', [], '4. Revenue Village', '');
    fillOpt('bvLgdPanchayat', [], '5. Gram Panchayat', '');
    fillOpt('bvLgdVillage', [], '6. Village', '');
    fillOpt('bvLgdWard', [], '8. Ward', '');
    saveState(false);
    syncV55();
  };

  window.bvLgdOnMandal = () => {
    const mid = document.getElementById('bvLgdMandal')?.value || '';
    const allM = Object.values(LGD_55.mandals || {}).flat();
    const obj = allM.find(x => x.id === mid);
    state.locationFilter.subDist = obj?.name || '';
    fillOpt('bvLgdRevVillage', LGD_55.revenue_villages?.[mid] || [], '4. Revenue Village', '');
    fillOpt('bvLgdPanchayat', [], '5. Gram Panchayat', '');
    fillOpt('bvLgdVillage', [], '6. Village', '');
    fillOpt('bvLgdWard', [], '8. Ward', '');
    saveState(false);
  };

  window.bvLgdOnCity = () => {
    const cid = document.getElementById('bvLgdCity')?.value || '';
    const allC = [...Object.values(LGD_55.cities || {}).flat(), ...Object.values(LGD_55.villages_cities || {}).flat()];
    const obj = allC.find(x => x.id === cid);
    state.locationFilter.city = obj?.name || '';
    if (obj?.pincode) state.locationFilter.pincode = obj.pincode;
    fillOpt('bvLgdWard', LGD_55.wards?.[cid] || [], '8. Ward', '');
    saveState(false);
  };

  const _prev = typeof renderPanel === 'function' ? renderPanel : null;
  if (_prev) {
    renderPanel = function() {
      _prev();
      syncV55();
    };
  }
  syncV55();
  setTimeout(syncV55, 150);
})();
