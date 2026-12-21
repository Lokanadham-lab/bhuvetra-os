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
