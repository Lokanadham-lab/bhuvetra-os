// =====================================================================
// BhuVetra — India's Verified Real Estate Operating System (v18 Complete)
// 9 Role-Based Panels + Separate Role Logins/PINs + Full Cloud Sync
// Powered by Lokanadh Digital Services
// =====================================================================

const PANELS = [
  { id: 'buyer', label: '1. Buyer / NRI App' },
  { id: 'owner', label: '2. Owner / JV' },
  { id: 'advisor', label: '3. Advisor / CP OS' },
  { id: 'academy', label: '4. Academy (LMS)' },
  { id: 'telecaller', label: '5. Telecaller & AI' },
  { id: 'siteops', label: '6. Site Ops' },
  { id: 'legal', label: '7. Legal & Registry' },
  { id: 'builder', label: '8. Builder Admin' },
  { id: 'superadmin', label: '9. Super Admin OS' }
];

const I18N = {
  en: {
    heroTitle: "India's Verified Real Estate Operating System",
    heroSub: '9 Role-Based Panels • Separate Role Logins • LGD Geo-Tree • Cloud Sync',
    autoLocate: '📍 Auto-Locate'
  },
  te: {
    heroTitle: 'భారతదేశపు వెరిఫైడ్ రియల్ ఎస్టేట్ ఆపరేటింగ్ సిస్టమ్',
    heroSub: '9 రోల్-బేస్డ్ ప్యానెల్స్ • సెపరేట్ లాగిన్లు • LGD జియో-ట్రీ • క్లౌడ్ సింక్',
    autoLocate: '📍 ఆటో-లొకేట్'
  },
  hi: {
    heroTitle: 'भारत का वेरिफाइड रियल एस्टेट ऑपरेटिंग सिस्टम',
    heroSub: '9 रोल-बेस्ड पैनल • अलग लॉगिन • LGD जियो-ट्री • क्लाउड सिंक',
    autoLocate: '📍 ऑटो-लोकेट'
  }
};

const STORAGE_KEY = 'bhuvetra_os_state_v18';
const SUPABASE_CONFIG_KEY = 'bhuvetra_supabase_cfg_v1';
const AUTH_STORAGE_KEY = 'bhuvetra_role_auth_v1';

const DEFAULT_PANEL_CREDENTIALS = {
  buyer:      { user: 'buyer',     pin: '1111', openAccess: true },
  owner:      { user: 'owner01',   pin: '2222', openAccess: false },
  advisor:    { user: 'cp01',      pin: '3333', openAccess: false },
  academy:    { user: 'lms01',     pin: '4444', openAccess: false },
  telecaller: { user: 'caller01',  pin: '5555', openAccess: false },
  siteops:    { user: 'site01',    pin: '6666', openAccess: false },
  legal:      { user: 'legal01',   pin: '7777', openAccess: false },
  builder:    { user: 'builder01', pin: '8888', openAccess: false },
  superadmin: { user: 'admin',     pin: '9999', openAccess: false }
};

const DEFAULT_STATE = {
  lang: 'en',
  currentPanel: 'buyer',
  lastCloudSync: null,
  plots: [
    { id: 'P-101', status: 'available', sqft: 1800, rate: 1850, facing: 'East', holdUntil: null },
    { id: 'P-102', status: 'hold', sqft: 1800, rate: 1850, facing: 'North', holdUntil: Date.now() + 20 * 3600 * 1000 },
    { id: 'P-103', status: 'available', sqft: 2400, rate: 1950, facing: 'Corner', holdUntil: null },
    { id: 'P-104', status: 'sold', sqft: 1800, rate: 1850, facing: 'West', holdUntil: null },
    { id: 'P-105', status: 'mortgage_locked', sqft: 2100, rate: 1850, facing: 'East', holdUntil: null },
    { id: 'P-106', status: 'available', sqft: 1800, rate: 1900, facing: 'North', holdUntil: null }
  ],
  locationFilter: {
    stateId: '', districtId: '', subDistId: '', leafId: '',
    state: 'Andhra Pradesh', district: 'Visakhapatnam', subDist: 'Gajuwaka', village: 'Autonagar', pincode: '530026'
  },
  tourRequests: [],
  ownerListings: [
    { id: 'OL-01', title: '200 Sq.Yd Open Plot - Autonagar', type: 'Resale', price: '₹37,00,000', status: 'Verified' }
  ],
  leads: [
    { id: 'LD-101', name: 'Ramesh Rao', phone: '98****210', lang: 'te', status: 'Hot', cp: 'CP-01', lockDays: 60 }
  ],
  siteVisits: [
    { id: 'SV-01', lead: 'Ramesh Rao', project: 'Green Valley Phase 1', type: 'Physical', gps: '17.6868, 83.2185', time: '10:30 AM' }
  ],
  legalDocs: [
    { id: 'DOC-01', type: 'RERA', ref: 'APRERA-P0324001', status: 'Verified' },
    { id: 'DOC-02', type: 'EC (30 Yrs)', ref: 'EC-2026-8821', status: 'Verified' }
  ],
  lmsProgress: {
    level1: false, level2: false, level3: false, level4: false
  },
  glossary: [],
  unitsConfig: null
};

const LOCAL_GEO_FALLBACK = {
  states: [
    { id: 1, node_type: 'state', name_en: 'Andhra Pradesh', lgd_code: '28' },
    { id: 2, node_type: 'state', name_en: 'Telangana', lgd_code: '36' },
    { id: 3, node_type: 'state', name_en: 'Maharashtra', lgd_code: '27' },
    { id: 4, node_type: 'state', name_en: 'Karnataka', lgd_code: '29' },
    { id: 5, node_type: 'state', name_en: 'Tamil Nadu', lgd_code: '33' }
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
    1001: [
      { id: 9001, parent_id: 1001, node_type: 'locality', name_en: 'Autonagar', pincode: '530026' },
      { id: 9002, parent_id: 1001, node_type: 'locality', name_en: 'Thokada', pincode: '530026' }
    ],
    1004: [
      { id: 9003, parent_id: 1004, node_type: 'revenue_village', name_en: 'Vandrai', pincode: '532426' }
    ]
  }
};

function cloneDefaultState() {
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaultState();
    const parsed = JSON.parse(raw);
    return {
      ...cloneDefaultState(),
      ...parsed,
      locationFilter: { ...DEFAULT_STATE.locationFilter, ...(parsed.locationFilter || {}) },
      lmsProgress: { ...DEFAULT_STATE.lmsProgress, ...(parsed.lmsProgress || {}) }
    };
  } catch (_) {
    return cloneDefaultState();
  }
}

let state = loadState();
const nav = document.getElementById('panelNav');
const content = document.getElementById('panelContent');
const langSelect = document.getElementById('langSelect');

// --- Per-Panel Auth State ---
function loadAuthState() {
  try {
    const raw = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || '{}');
    return {
      credentials: { ...DEFAULT_PANEL_CREDENTIALS, ...(raw.credentials || {}) },
      sessions: raw.sessions || { buyer: true },
      audit: Array.isArray(raw.audit) ? raw.audit : []
    };
  } catch (_) {
    return {
      credentials: JSON.parse(JSON.stringify(DEFAULT_PANEL_CREDENTIALS)),
      sessions: { buyer: true },
      audit: []
    };
  }
}

let authState = loadAuthState();

function saveAuthState() {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authState));
  } catch (_) {}
}

function logAuthAudit(panelId, actor, action) {
  authState.audit.unshift({
    time: new Date().toLocaleString('en-IN'),
    panelId,
    actor,
    action
  });
  authState.audit = authState.audit.slice(0, 60);
  saveAuthState();
}

function isPanelUnlocked(panelId) {
  const cred = authState.credentials[panelId];
  if (cred && cred.openAccess) return true;
  return Boolean(authState.sessions[panelId]);
}

window.loginToPanel = (panelId) => {
  const u = (document.getElementById(`loginUser_${panelId}`)?.value || '').trim();
  const p = (document.getElementById(`loginPin_${panelId}`)?.value || '').trim();
  const cred = authState.credentials[panelId];
  const errEl = document.getElementById(`loginErr_${panelId}`);

  if (!cred || u !== cred.user || p !== cred.pin) {
    if (errEl) errEl.textContent = 'Invalid Role User ID or PIN.';
    logAuthAudit(panelId, u || 'unknown', 'FAILED_LOGIN');
    return;
  }
  authState.sessions[panelId] = true;
  saveAuthState();
  logAuthAudit(panelId, u, 'LOGIN_SUCCESS');
  renderNav();
  renderPanel();
};

window.logoutPanel = (panelId) => {
  if (panelId === 'buyer') return;
  delete authState.sessions[panelId];
  saveAuthState();
  logAuthAudit(panelId, authState.credentials[panelId]?.user || panelId, 'LOGOUT');
  if (state.currentPanel === panelId) state.currentPanel = 'buyer';
  renderNav();
  renderPanel();
};

window.togglePanelOpenAccess = (panelId) => {
  if (panelId === 'buyer') return;
  const cred = authState.credentials[panelId] || { user: panelId, pin: '1234', openAccess: false };
  cred.openAccess = !cred.openAccess;
  authState.credentials[panelId] = cred;
  saveAuthState();
  logAuthAudit('superadmin', 'admin', `TOGGLE_OPEN_ACCESS_${panelId}_${cred.openAccess}`);
  renderPanel();
};

window.updatePanelCredential = (panelId) => {
  const newUser = (document.getElementById(`cfgUser_${panelId}`)?.value || '').trim();
  const newPin = (document.getElementById(`cfgPin_${panelId}`)?.value || '').trim();
  if (!newUser || newPin.length < 4) return alert('User ID మరియు కనీసం 4 అంకెల PIN అవసరం.');
  authState.credentials[panelId] = {
    ...(authState.credentials[panelId] || {}),
    user: newUser,
    pin: newPin
  };
  saveAuthState();
  logAuthAudit('superadmin', 'admin', `UPDATED_CRED_${panelId}`);
  alert(`${panelId} credentials updated.`);
};

function renderPanelLoginGate(panel) {
  const cred = authState.credentials[panel.id] || { user: panel.id, pin: '' };
  return `
    <div class="card" style="max-width:480px;margin:16px auto;">
      <h3>🔐 ${panel.label} — Separate Role Login</h3>
      <p style="font-size:0.84rem;color:#64748B;margin-bottom:10px;">
        ఈ ప్యానెల్‌లోకి వెళ్ళడానికి ప్రత్యేక Role User ID &amp; PIN ఎంటర్ చేయండి.
      </p>
      <div class="input-row">
        <input id="loginUser_${panel.id}" type="text" placeholder="Role User ID (e.g. ${cred.user})" />
      </div>
      <div class="input-row">
        <input id="loginPin_${panel.id}" type="password" placeholder="4+ Digit PIN" />
      </div>
      <div class="input-row">
        <button class="btn btn-primary" onclick="loginToPanel('${panel.id}')">🔓 Unlock Panel</button>
      </div>
      <div id="loginErr_${panel.id}" style="margin-top:8px;font-size:0.82rem;color:#991B1B;"></div>
      <small style="display:block;margin-top:10px;color:#64748B;">
        Default Demo PINs (Super Admin లో మార్చవచ్చు): Owner 2222 • Advisor 3333 • LMS 4444 • Caller 5555 • Site 6666 • Legal 7777 • Builder 8888 • Admin 9999
      </small>
    </div>
  `;
}

// --- Supabase Config & Cloud Sync ---
function getSupabaseConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(SUPABASE_CONFIG_KEY) || '{}');
    return {
      url: (saved.url || window.BHUVETRA_SUPABASE_URL || '').replace(/\/+$/, ''),
      anonKey: saved.anonKey || window.BHUVETRA_SUPABASE_ANON_KEY || ''
    };
  } catch (_) {
    return { url: '', anonKey: '' };
  }
}

function saveSupabaseConfig(url, anonKey) {
  localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify({
    url: (url || '').trim().replace(/\/+$/, ''),
    anonKey: (anonKey || '').trim()
  }));
}

function updateCloudBadge() {
  const btn = document.getElementById('cloudStatusBtn');
  if (!btn) return;
  const { url, anonKey } = getSupabaseConfig();
  if (url && anonKey) {
    btn.textContent = '☁️ Cloud Connected';
    btn.style.borderColor = '#0E9F6E';
  } else {
    btn.textContent = '☁️ Local (Setup Cloud)';
  }
}

let cloudSyncTimer = null;
function scheduleCloudPush() {
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => {
    pushStateToCloud().catch(() => {});
  }, 800);
}

function saveState(syncToCloud = true) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      lang: state.lang,
      currentPanel: state.currentPanel,
      lastCloudSync: state.lastCloudSync,
      plots: state.plots,
      locationFilter: state.locationFilter,
      tourRequests: state.tourRequests,
      ownerListings: state.ownerListings,
      leads: state.leads,
      siteVisits: state.siteVisits,
      legalDocs: state.legalDocs,
      lmsProgress: state.lmsProgress
    }));
  } catch (_) {}
  if (syncToCloud) scheduleCloudPush();
}

window.pushStateToCloud = async (manual = false) => {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) {
    if (manual) alert('Please enter Supabase URL & Anon Key in Panel 9 (Super Admin OS) first.');
    return false;
  }
  const payload = {
    state_key: 'bhuvetra_main',
    payload: {
      plots: state.plots,
      locationFilter: state.locationFilter,
      tourRequests: state.tourRequests,
      ownerListings: state.ownerListings,
      leads: state.leads,
      siteVisits: state.siteVisits,
      legalDocs: state.legalDocs,
      lmsProgress: state.lmsProgress
    },
    updated_at: new Date().toISOString()
  };
  const res = await fetch(`${url}/rest/v1/app_state_snapshot?on_conflict=state_key`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal'
    },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    state.lastCloudSync = new Date().toLocaleTimeString('en-IN');
    saveState(false);
    updateCloudBadge();
    if (manual) alert('Cloud Sync Complete! All data saved to Supabase.');
    return true;
  } else {
    const t = await res.text().catch(() => '');
    if (manual) alert('Cloud Sync Failed: ' + res.status + ' ' + t);
    return false;
  }
};

window.pullStateFromCloud = async (manual = false) => {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) {
    if (manual) alert('Please enter Supabase URL & Anon Key in Panel 9 (Super Admin OS) first.');
    return false;
  }
  const res = await fetch(`${url}/rest/v1/app_state_snapshot?state_key=eq.bhuvetra_main&select=payload,updated_at`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` }
  });
  if (!res.ok) {
    if (manual) alert('Cloud Pull Failed: ' + res.status);
    return false;
  }
  const rows = await res.json();
  if (rows && rows.length && rows[0].payload) {
    state = { ...state, ...rows[0].payload, lastCloudSync: new Date().toLocaleTimeString('en-IN') };
    saveState(false);
    renderPanel();
    updateCloudBadge();
    if (manual) alert('Cloud Data Restored Successfully!');
    return true;
  }
  if (manual) alert('No cloud snapshot found yet. Push current data first.');
  return false;
};

// --- Supabase geo_nodes query ---
async function queryGeoNodes({ parentId = null, nodeType = null, search = '', pincode = '' } = {}) {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) {
    if (parentId === null && nodeType === 'state') return { source: 'local', rows: LOCAL_GEO_FALLBACK.states };
    return { source: 'local', rows: LOCAL_GEO_FALLBACK.childrenByParent[parentId] || [] };
  }
  const params = new URLSearchParams();
  params.set('select', 'id,parent_id,node_type,lgd_code,pincode,name_en,name_local,lat,lng');
  params.set('is_active', 'eq.true');
  params.set('order', 'name_en.asc');
  params.set('limit', '500');
  params.set('parent_id', parentId === null ? 'is.null' : `eq.${parentId}`);
  if (nodeType) params.set('node_type', `eq.${nodeType}`);
  if (pincode) params.set('pincode', `eq.${pincode.trim()}`);
  if (search) {
    const safe = search.trim().replace(/[,()]/g, '');
    params.set('or', `(name_en.ilike.*${safe}*,pincode.ilike.*${safe}*)`);
  }
  const res = await fetch(`${url}/rest/v1/geo_nodes?${params.toString()}`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, Accept: 'application/json' }
  });
  if (!res.ok) throw new Error(`Supabase geo_nodes error (${res.status})`);
  return { source: 'supabase', rows: await res.json() };
}

function populateSelect(el, rows, placeholder, selVal = '') {
  if (!el) return;
  const opts = [`<option value="">${placeholder}</option>`];
  for (const r of rows) {
    const label = r.pincode ? `${r.name_en} (${r.pincode})` : r.name_en;
    opts.push(`<option value="${r.id}" ${String(r.id) === String(selVal) ? 'selected' : ''} data-name="${r.name_en}" data-pin="${r.pincode || ''}">${label}</option>`);
  }
  el.innerHTML = opts.join('');
}

function setGeoStatus(msg, isErr = false) {
  const el = document.getElementById('lgdSyncStatus');
  if (!el) return;
  el.style.color = isErr ? '#991B1B' : '#0F2A44';
  el.textContent = msg;
}

async function initBuyerGeoTree() {
  const stateSel = document.getElementById('lgdStateSelect');
  if (!stateSel) return;
  try {
    const { source, rows } = await queryGeoNodes({ parentId: null, nodeType: 'state' });
    populateSelect(stateSel, rows, 'Select State / UT', state.locationFilter?.stateId || '');
    setGeoStatus(source === 'supabase' ? `Supabase geo_nodes connected (${rows.length} states).` : `Offline fallback (${rows.length} states).`);
  } catch (err) {
    setGeoStatus(err.message, true);
  }
}

window.onGeoStateChange = async () => {
  const id = document.getElementById('lgdStateSelect')?.value;
  populateSelect(document.getElementById('lgdDistrictSelect'), [], 'Loading...');
  populateSelect(document.getElementById('lgdSubDistSelect'), [], 'Mandal / Taluka / Tehsil');
  populateSelect(document.getElementById('lgdLeafSelect'), [], 'Village / City / Locality');
  if (!id) return;
  const { rows } = await queryGeoNodes({ parentId: Number(id) });
  populateSelect(document.getElementById('lgdDistrictSelect'), rows, 'Select District');
};

window.onGeoDistrictChange = async () => {
  const id = document.getElementById('lgdDistrictSelect')?.value;
  populateSelect(document.getElementById('lgdSubDistSelect'), [], 'Loading...');
  populateSelect(document.getElementById('lgdLeafSelect'), [], 'Village / City / Locality');
  if (!id) return;
  const { rows } = await queryGeoNodes({ parentId: Number(id) });
  populateSelect(document.getElementById('lgdSubDistSelect'), rows, 'Select Mandal / Taluka / Tehsil');
};

window.onGeoSubDistChange = async () => {
  const id = document.getElementById('lgdSubDistSelect')?.value;
  populateSelect(document.getElementById('lgdLeafSelect'), [], 'Loading...');
  if (!id) return;
  const { rows } = await queryGeoNodes({ parentId: Number(id) });
  populateSelect(document.getElementById('lgdLeafSelect'), rows, 'Select Village / City / Locality');
};

window.searchGeoByPinOrName = async () => {
  const q = (document.getElementById('lgdQuickSearch')?.value || '').trim();
  if (!q) return initBuyerGeoTree();
  const isPin = /^\d{6}$/.test(q);
  const { source, rows } = await queryGeoNodes(isPin ? { pincode: q } : { search: q });
  const box = document.getElementById('buyerLocResult');
  if (!box) return;
  box.innerHTML = rows.length
    ? `<strong>Matches (${source}):</strong> ${rows.slice(0, 10).map(r => `${r.name_en} [${r.node_type}${r.pincode ? ' • ' + r.pincode : ''}]`).join(' | ')}`
    : `<strong>No match (${source}):</strong> "${q}"`;
};

window.applyBuyerGeoSelection = () => {
  const get = (id) => document.getElementById(id)?.selectedOptions?.[0]?.dataset?.name || '';
  state.locationFilter = {
    stateId: document.getElementById('lgdStateSelect')?.value || '',
    districtId: document.getElementById('lgdDistrictSelect')?.value || '',
    subDistId: document.getElementById('lgdSubDistSelect')?.value || '',
    leafId: document.getElementById('lgdLeafSelect')?.value || '',
    state: get('lgdStateSelect') || 'All States',
    district: get('lgdDistrictSelect') || 'All Districts',
    subDist: get('lgdSubDistSelect') || 'All Mandals',
    village: get('lgdLeafSelect') || 'All Localities',
    pincode: document.getElementById('lgdLeafSelect')?.selectedOptions?.[0]?.dataset?.pin || ''
  };
  saveState();
  const lf = state.locationFilter;
  document.getElementById('buyerLocResult').innerHTML = `<strong>Saved Filter:</strong> ${lf.state} → ${lf.district} → ${lf.subDist} → ${lf.village}`;
};

// --- Navigation & Language ---
function applyLanguage() {
  const dict = I18N[state.lang] || I18N.en;
  if (langSelect) langSelect.value = state.lang;
  const geoBtn = document.getElementById('geoDetectBtn');
  if (geoBtn) geoBtn.textContent = dict.autoLocate;
  const h2 = document.querySelector('.hero-card h2');
  const p = document.querySelector('.hero-card p');
  if (h2) h2.textContent = dict.heroTitle;
  if (p) p.textContent = dict.heroSub;
}

function renderNav() {
  if (!nav) return;
  nav.innerHTML = PANELS.map(p => {
    const lockIcon = isPanelUnlocked(p.id) ? '🔓' : '🔒';
    return `<button class="panel-btn ${p.id === state.currentPanel ? 'active' : ''}" onclick="switchPanel('${p.id}')">${lockIcon} ${p.label}</button>`;
  }).join('');
}

window.switchPanel = (id) => {
  state.currentPanel = id;
  saveState(false);
  renderNav();
  renderPanel();
};

function formatHoldRemaining(holdUntil) {
  if (!holdUntil) return 'hold';
  const d = holdUntil - Date.now();
  if (d <= 0) return 'hold expired';
  return `hold ${Math.floor(d / 3600000)}h ${Math.floor((d % 3600000) / 60000)}m`;
}

// --- 9 Panel Renderers ---
function renderBuyerPanel() {
  const lf = state.locationFilter;
  const gItems = (state.glossary.length ? state.glossary : [
    { term: 'RERA', desc: 'Project registration & buyer protection.' },
    { term: 'EC', desc: '13–30 yr Encumbrance Certificate.' },
    { term: 'TDS Sec 194-IA', desc: '1% TDS on ₹50L+ deals.' }
  ]).slice(0, 5).map(g => `<div style="padding:5px 0;border-bottom:1px solid #E2E8F0;font-size:0.83rem;"><strong>${g.term}:</strong> ${g.desc}</div>`).join('');

  return `<div class="grid">
    <div class="card">
      <h3>1. LGD Location Search <span class="badge badge-navy">Supabase geo_nodes</span></h3>
      <div class="input-row">
        <select id="lgdStateSelect" onchange="onGeoStateChange()"><option value="">Select State / UT</option></select>
        <select id="lgdDistrictSelect" onchange="onGeoDistrictChange()"><option value="">Select District</option></select>
      </div>
      <div class="input-row">
        <select id="lgdSubDistSelect" onchange="onGeoSubDistChange()"><option value="">Mandal / Taluka / Tehsil</option></select>
        <select id="lgdLeafSelect"><option value="">Village / City / Locality</option></select>
      </div>
      <div class="input-row">
        <input id="lgdQuickSearch" type="text" placeholder="6-digit Pincode or Name" />
        <button class="btn btn-navy" onclick="searchGeoByPinOrName()">Search</button>
        <button class="btn btn-primary" onclick="applyBuyerGeoSelection()">Apply</button>
      </div>
      <div id="lgdSyncStatus" style="margin-top:6px;font-size:0.78rem;color:#64748B;">Loading...</div>
      <div id="buyerLocResult" class="result-box"><strong>Active:</strong> ${lf.state} → ${lf.district} → ${lf.subDist} → ${lf.village}</div>
    </div>

    <div class="card">
      <h3>2. Interactive Verified Layout Map <span class="badge badge-green">Cloud Sync</span></h3>
      <div class="plot-grid">
        ${state.plots.map(p => `<div class="plot ${p.status}" onclick="toggleHold('${p.id}')">${p.id}<br><small>${p.status === 'hold' ? formatHoldRemaining(p.holdUntil) : p.status.replace('_', ' ')}</small></div>`).join('')}
      </div>
    </div>

    <div class="card">
      <h3>3. Universal Cost Sheet &amp; Unit Converter</h3>
      <div class="input-row">
        <input id="calcArea" type="number" value="200" />
        <select id="calcUnit">
          <option value="9">Sq.Yd / Gaj</option><option value="1">Sq.Ft</option><option value="435.6">Cent</option>
          <option value="1089">Guntha</option><option value="72">Ankanam</option><option value="2400">Ground</option>
          <option value="27225">Bigha</option><option value="5445">Kanal</option><option value="43560">Acre</option>
        </select>
        <input id="calcRate" type="number" value="1850" />
      </div>
      <div class="input-row">
        <select id="calcGst">
          <option value="0">Open Plot / Ready (0% GST)</option>
          <option value="0.01">Affordable Under-Const (1%)</option>
          <option value="0.05">Non-Affordable (5%)</option>
        </select>
        <button class="btn btn-primary" onclick="calculateCost()">Calculate</button>
      </div>
      <div id="calcResult" class="result-box">Calculate క్లిక్ చేసి పూర్తి ధర చూడండి.</div>
    </div>

    <div class="card">
      <h3>4. EMI &amp; 5-Yr ROI Estimator <span class="badge badge-gold">Investor</span></h3>
      <div class="input-row">
        <input id="emiLoan" type="number" value="2500000" placeholder="Loan (₹)" />
        <input id="emiRate" type="number" step="0.1" value="8.8" placeholder="Rate %" />
      </div>
      <div class="input-row">
        <input id="emiYears" type="number" value="15" placeholder="Years" />
        <input id="roiGrowth" type="number" value="10" placeholder="Growth %" />
        <button class="btn btn-primary" onclick="calculateEmiRoi()">Estimate</button>
      </div>
      <div id="emiResult" class="result-box">EMI &amp; 5-Yr అంచనా కోసం Estimate క్లిక్ చేయండి.</div>
    </div>

    <div class="card">
      <h3>5. NRI Desk &amp; Live Video Tour <span class="badge badge-navy">FEMA/PoA</span></h3>
      <ul style="font-size:0.84rem;line-height:1.65;padding-left:18px;margin-bottom:8px;">
        <li>✅ NRE / NRO &amp; FEMA చెక్‌లిస్ట్</li>
        <li>✅ PoA &amp; Apostille అటెస్టేషన్ గైడ్</li>
        <li>✅ TDS Sec 194-IA (₹50L+) &amp; Geo-Tagged ప్రూఫ్</li>
      </ul>
      <button class="btn btn-navy" onclick="requestVideoTour()">🎥 Book Live Video Tour</button>
      <div id="nriTourStatus" class="result-box ${state.tourRequests.length ? '' : 'hidden'}">
        ${state.tourRequests.slice(-3).reverse().map(t => `${t.time} (${t.status})`).join(' • ')}
      </div>
    </div>

    <div class="card">
      <h3>6. Milestones &amp; Glossary <span class="badge badge-green">Verified</span></h3>
      <div style="font-size:0.84rem;line-height:1.7;margin-bottom:8px;">
        1. Token &amp; Hold <span class="badge badge-green">Done</span> •
        2. EC / Link Docs <span class="badge badge-green">Verified</span> •
        3. Agreement / APF <span class="badge badge-gold">Active</span>
      </div>
      ${gItems}
    </div>
  </div>`;
}

function renderOwnerPanel() {
  return `<div class="grid">
    <div class="card">
      <h3>List Property / JD / JV Proposal <span class="badge badge-navy">Cloud Sync</span></h3>
      <div class="input-row">
        <input id="ownerTitle" placeholder="Property Title (e.g. 200 Sq.Yd Plot)" />
        <select id="ownerType"><option>Resale</option><option>Rent</option><option>JD / JV Proposal</option></select>
      </div>
      <div class="input-row">
        <input id="ownerPrice" placeholder="Expected Price (₹)" />
        <button class="btn btn-primary" onclick="addOwnerListing()">+ Submit to Cloud</button>
      </div>
    </div>
    <div class="card">
      <h3>My Listings (${state.ownerListings.length})</h3>
      ${state.ownerListings.map(o => `<div style="padding:8px 0;border-bottom:1px solid #E2E8F0;font-size:0.86rem;">
        <strong>${o.title}</strong> <span class="badge badge-green">${o.status}</span><br>
        <small>${o.type} • ${o.price}</small>
      </div>`).join('')}
    </div>
  </div>`;
}

function renderAdvisorPanel() {
  return `<div class="grid">
    <div class="card">
      <h3>Lead Protection Lock <span class="badge badge-green">45–90 Days</span></h3>
      <div class="input-row">
        <input id="leadName" placeholder="Buyer Name" />
        <input id="leadPhone" placeholder="Mobile Number" />
        <button class="btn btn-primary" onclick="addAdvisorLead()">+ Lock Lead</button>
      </div>
      <p style="font-size:0.82rem;color:#64748B;margin-top:8px;">Phone hash + timestamp protects against poaching.</p>
    </div>
    <div class="card">
      <h3>My Protected Leads (${state.leads.length})</h3>
      ${state.leads.map(l => `<div style="padding:8px 0;border-bottom:1px solid #E2E8F0;font-size:0.86rem;">
        <strong>${l.name}</strong> (${l.phone}) <span class="badge badge-gold">${l.lockDays}d Lock</span><br>
        <small>Status: ${l.status} • CP: ${l.cp}</small>
      </div>`).join('')}
    </div>
  </div>`;
}

function renderAcademyPanel() {
  const levels = [
    { k: 'level1', title: 'Level 1: Foundation', desc: 'RERA, LP/DTCP/VMRDA/HMDA, Units & Ethics' },
    { k: 'level2', title: 'Level 2: Digital Marketing', desc: 'Meta/Google/YouTube leads, WhatsApp drips' },
    { k: 'level3', title: 'Level 3: Sales & Closing', desc: '50+ Objections, Cost Sheet & Site Visits' },
    { k: 'level4', title: 'Level 4: NRI & Legal Mastery', desc: 'EC, Link Docs, 1B/7/12, TDS 194-IA, FEMA/PoA' }
  ];
  return `<div class="grid">${levels.map(lv => `
    <div class="card">
      <h3>${lv.title} <span class="badge ${state.lmsProgress[lv.k] ? 'badge-green' : 'badge-navy'}">${state.lmsProgress[lv.k] ? 'Completed' : 'Pending'}</span></h3>
      <p style="font-size:0.85rem;color:#475569;margin-bottom:10px;">${lv.desc}</p>
      <button class="btn ${state.lmsProgress[lv.k] ? 'btn-navy' : 'btn-primary'}" onclick="toggleLms('${lv.k}')">
        ${state.lmsProgress[lv.k] ? '✓ Certified (Undo)' : 'Mark Completed (Cloud)'}
      </button>
    </div>`).join('')}</div>`;
}

function renderTelecallerPanel() {
  return `<div class="grid">
    <div class="card">
      <h3>AI Lead Desk &amp; SLA Queue <span class="badge badge-gold">10-min SLA</span></h3>
      ${state.leads.map(l => `<div style="padding:8px 0;border-bottom:1px solid #E2E8F0;font-size:0.86rem;">
        <strong>${l.name}</strong> • ${l.phone} <span class="badge badge-navy">${l.lang}</span><br>
        <button class="btn btn-primary" style="margin-top:4px;padding:4px 10px;font-size:0.78rem;" onclick="alert('Click-to-Call demo: ' + '${l.phone}')">📞 Call</button>
        <button class="btn btn-navy" style="margin-top:4px;padding:4px 10px;font-size:0.78rem;" onclick="alert('WhatsApp Brochure triggered!')">💬 WhatsApp</button>
      </div>`).join('')}
    </div>
  </div>`;
}

function renderSiteOpsPanel() {
  return `<div class="grid">
    <div class="card">
      <h3>GPS Geo-Fence Site Visit Check-In</h3>
      <div class="input-row">
        <input id="svLead" placeholder="Visitor / Lead Name" />
        <input id="svProject" value="Green Valley Phase 1" placeholder="Project" />
        <button class="btn btn-primary" onclick="logSiteVisit()">📍 Log GPS Visit</button>
      </div>
    </div>
    <div class="card">
      <h3>Recent Site Visits (${state.siteVisits.length})</h3>
      ${state.siteVisits.map(v => `<div style="padding:8px 0;border-bottom:1px solid #E2E8F0;font-size:0.85rem;">
        <strong>${v.lead}</strong> — ${v.project}<br><small>${v.type} • GPS: ${v.gps} • ${v.time}</small>
      </div>`).join('')}
    </div>
  </div>`;
}

function renderLegalPanel() {
  return `<div class="grid">
    <div class="card">
      <h3>Legal &amp; Compliance Vault <span class="badge badge-navy">e-KYC / APF</span></h3>
      <div class="input-row">
        <select id="docType"><option>RERA</option><option>EC (30 Yrs)</option><option>Link Deed</option><option>1B / 7/12</option><option>Bank APF</option></select>
        <input id="docRef" placeholder="Document Ref Number" />
        <button class="btn btn-primary" onclick="addLegalDoc()">+ Add to Vault</button>
      </div>
    </div>
    <div class="card">
      <h3>Verified Documents (${state.legalDocs.length})</h3>
      ${state.legalDocs.map(d => `<div style="padding:8px 0;border-bottom:1px solid #E2E8F0;font-size:0.85rem;">
        <strong>${d.type}</strong> — ${d.ref} <span class="badge badge-green">${d.status}</span>
      </div>`).join('')}
    </div>
  </div>`;
}

function renderBuilderPanel() {
  const avail = state.plots.filter(p => p.status === 'available').length;
  const hold = state.plots.filter(p => p.status === 'hold').length;
  const sold = state.plots.filter(p => p.status === 'sold').length;
  return `<div class="grid">
    <div class="card">
      <h3>Inventory Summary <span class="badge badge-navy">Multi-Project</span></h3>
      <p style="font-size:0.9rem;line-height:1.8;">
        Available: <strong>${avail}</strong> • Hold: <strong>${hold}</strong> • Sold: <strong>${sold}</strong> • Total: <strong>${state.plots.length}</strong>
      </p>
      <div class="input-row">
        <input id="newPlotId" placeholder="Plot Code (e.g. P-107)" />
        <input id="newPlotSqft" type="number" value="1800" placeholder="Sq.Ft" />
        <button class="btn btn-primary" onclick="addBuilderPlot()">+ Add Plot</button>
      </div>
    </div>
    <div class="card">
      <h3>Release / Reset Plot Status</h3>
      <div class="plot-grid">
        ${state.plots.map(p => `<div class="plot ${p.status}" onclick="cyclePlotStatus('${p.id}')">${p.id}<br><small>${p.status.replace('_', ' ')}</small></div>`).join('')}
      </div>
    </div>
  </div>`;
}

function renderSuperAdminPanel() {
  const cfg = getSupabaseConfig();
  const credRows = PANELS.map(p => {
    const c = authState.credentials[p.id] || { user: p.id, pin: '', openAccess: false };
    return `<div style="padding:8px 0;border-bottom:1px solid #E2E8F0;font-size:0.84rem;">
      <strong>${p.label}</strong>
      <div class="input-row" style="margin-top:6px;">
        <input id="cfgUser_${p.id}" type="text" value="${c.user}" placeholder="User ID" />
        <input id="cfgPin_${p.id}" type="text" value="${c.pin}" placeholder="PIN" />
        <button class="btn btn-primary" onclick="updatePanelCredential('${p.id}')">Save</button>
        ${p.id !== 'buyer' ? `<button class="btn btn-navy" onclick="togglePanelOpenAccess('${p.id}')">${c.openAccess ? 'Lock PIN' : 'Open'}</button>` : ''}
      </div>
    </div>`;
  }).join('');

  const auditRows = authState.audit.slice(0, 12).map(a =>
    `<div style="padding:4px 0;border-bottom:1px solid #E2E8F0;font-size:0.8rem;">
      <strong>${a.panelId}</strong> • ${a.actor} • <span style="color:#0F2A44;">${a.action}</span> <small>(${a.time})</small>
    </div>`
  ).join('');

  return `<div class="grid">
    <div class="card">
      <h3>☁️ Supabase Cloud Sync Settings <span class="badge badge-green">${cfg.url ? 'Configured' : 'Not Connected'}</span></h3>
      <p style="font-size:0.84rem;color:#475569;margin-bottom:8px;">ఇక్కడ మీ Supabase Project URL మరియు Anon Key ఇస్తే మొత్తం 9 ప్యానెల్స్ డేటా క్లౌడ్‌లో ఆటో-సేవ్ అవుతుంది.</p>
      <div class="input-row">
        <input id="saSbUrl" type="url" value="${cfg.url}" placeholder="https://xxxx.supabase.co" />
        <input id="saSbKey" type="password" value="${cfg.anonKey}" placeholder="Supabase anon public key" />
      </div>
      <div class="input-row">
        <button class="btn btn-navy" onclick="saveSuperAdminCloud()">💾 Save &amp; Connect</button>
        <button class="btn btn-primary" onclick="pushStateToCloud(true)">⬆️ Push to Cloud</button>
        <button class="btn btn-navy" onclick="pullStateFromCloud(true)">⬇️ Pull from Cloud</button>
      </div>
      <div class="result-box">Last Cloud Sync: <strong>${state.lastCloudSync || 'Not synced yet'}</strong></div>
      <div style="margin-top:12px;">
        <h4>Platform Overview — Powered by Lokanadh Digital Services</h4>
        <p style="font-size:0.86rem;line-height:1.7;margin-top:4px;">
          Plots: <strong>${state.plots.length}</strong> • Listings: <strong>${state.ownerListings.length}</strong> •
          Leads: <strong>${state.leads.length}</strong> • Visits: <strong>${state.siteVisits.length}</strong> •
          Docs: <strong>${state.legalDocs.length}</strong>
        </p>
        <button class="btn btn-navy" style="margin-top:8px;" onclick="exportBackupJson()">⬇️ Export Full JSON Backup</button>
      </div>
    </div>

    <div class="card">
      <h3>🔐 Separate Panel Credentials Manager</h3>
      ${credRows}
    </div>

    <div class="card">
      <h3>📋 Auth Audit Log</h3>
      ${auditRows || '<p style="font-size:0.84rem;color:#64748B;">No auth events yet.</p>'}
    </div>
  </div>`;
}

function renderPanel() {
  if (!content) return;
  const panelMeta = PANELS.find(p => p.id === state.currentPanel) || PANELS[0];

  if (!isPanelUnlocked(panelMeta.id)) {
    content.innerHTML = renderPanelLoginGate(panelMeta);
    return;
  }

  const sessionBar = panelMeta.id !== 'buyer'
    ? `<div style="display:flex;justify-content:flex-end;margin-bottom:10px;">
         <button class="btn btn-navy" onclick="logoutPanel('${panelMeta.id}')">🔒 Lock / Logout ${panelMeta.label}</button>
       </div>`
    : '';

  const map = {
    buyer: renderBuyerPanel,
    owner: renderOwnerPanel,
    advisor: renderAdvisorPanel,
    academy: renderAcademyPanel,
    telecaller: renderTelecallerPanel,
    siteops: renderSiteOpsPanel,
    legal: renderLegalPanel,
    builder: renderBuilderPanel,
    superadmin: renderSuperAdminPanel
  };

  content.innerHTML = sessionBar + (map[state.currentPanel] || renderBuyerPanel)();
  if (state.currentPanel === 'buyer') initBuyerGeoTree();
}

// --- Actions ---
window.toggleHold = (id) => {
  const plot = state.plots.find(p => p.id === id);
  if (!plot || plot.status !== 'available') return alert(id + ' is not available for hold.');
  plot.status = 'hold';
  plot.holdUntil = Date.now() + 24 * 3600 * 1000;
  saveState();
  renderPanel();
};
window.calculateCost = () => {
  const area = Number(document.getElementById('calcArea').value || 0);
  const factor = Number(document.getElementById('calcUnit').value || 1);
  const rate = Number(document.getElementById('calcRate').value || 0);
  const gstPct = Number(document.getElementById('calcGst').value || 0);
  const sqft = area * factor, base = sqft * rate, gst = base * gstPct, stamp = base * 0.06;
  const tds = base >= 5000000 ? base * 0.01 : 0;
  document.getElementById('calcResult').innerHTML =
    `<strong>Area:</strong> ${sqft.toLocaleString('en-IN')} Sq.Ft. | <strong>Base:</strong> ₹${Math.round(base).toLocaleString('en-IN')}<br>` +
    `<strong>GST:</strong> ₹${Math.round(gst).toLocaleString('en-IN')} | <strong>Stamp Duty (~6%):</strong> ₹${Math.round(stamp).toLocaleString('en-IN')}<br>` +
    `<strong>TDS 194-IA:</strong> ₹${Math.round(tds).toLocaleString('en-IN')} | <strong>Total:</strong> ₹${Math.round(base + gst + stamp).toLocaleString('en-IN')}`;
};
window.calculateEmiRoi = () => {
  const P = Number(document.getElementById('emiLoan').value || 0);
  const r = Number(document.getElementById('emiRate').value || 0) / 12 / 100;
  const n = Number(document.getElementById('emiYears').value || 1) * 12;
  const g = Number(document.getElementById('roiGrowth').value || 0) / 100;
  const emi = r > 0 ? (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : P / n;
  document.getElementById('emiResult').innerHTML =
    `<strong>Monthly EMI:</strong> ₹${Math.round(emi).toLocaleString('en-IN')}<br><strong>5-Yr Est. Value:</strong> ₹${Math.round(P * Math.pow(1 + g, 5)).toLocaleString('en-IN')}`;
};
window.requestVideoTour = () => {
  state.tourRequests.push({ time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), status: 'Queued' });
  saveState();
  renderPanel();
};
window.addOwnerListing = () => {
  const title = document.getElementById('ownerTitle')?.value.trim();
  if (!title) return;
  state.ownerListings.unshift({
    id: 'OL-' + Math.floor(100 + Math.random() * 900),
    title,
    type: document.getElementById('ownerType').value,
    price: document.getElementById('ownerPrice').value || 'On Request',
    status: 'Pending Review'
  });
  saveState();
  renderPanel();
};
window.addAdvisorLead = () => {
  const name = document.getElementById('leadName')?.value.trim();
  const phone = document.getElementById('leadPhone')?.value.trim();
  if (!name || !phone) return;
  state.leads.unshift({ id: 'LD-' + Math.floor(100 + Math.random() * 900), name, phone, lang: state.lang, status: 'Locked', cp: 'CP-01', lockDays: 60 });
  saveState();
  renderPanel();
};
window.toggleLms = (k) => {
  state.lmsProgress[k] = !state.lmsProgress[k];
  saveState();
  renderPanel();
};
window.logSiteVisit = () => {
  const lead = document.getElementById('svLead')?.value.trim() || 'Guest Buyer';
  const project = document.getElementById('svProject')?.value.trim() || 'Main Layout';
  state.siteVisits.unshift({ id: 'SV-' + Date.now(), lead, project, type: 'GPS Verified', gps: 'Logged', time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) });
  saveState();
  renderPanel();
};
window.addLegalDoc = () => {
  const ref = document.getElementById('docRef')?.value.trim();
  if (!ref) return;
  state.legalDocs.unshift({ id: 'DOC-' + Date.now(), type: document.getElementById('docType').value, ref, status: 'Verified' });
  saveState();
  renderPanel();
};
window.addBuilderPlot = () => {
  const id = document.getElementById('newPlotId')?.value.trim();
  if (!id) return;
  state.plots.push({ id, status: 'available', sqft: Number(document.getElementById('newPlotSqft').value || 1800), rate: 1850, facing: 'East', holdUntil: null });
  saveState();
  renderPanel();
};
window.cyclePlotStatus = (id) => {
  const order = ['available', 'hold', 'sold', 'mortgage_locked'];
  const p = state.plots.find(x => x.id === id);
  if (!p) return;
  p.status = order[(order.indexOf(p.status) + 1) % order.length];
  p.holdUntil = p.status === 'hold' ? Date.now() + 24 * 3600 * 1000 : null;
  saveState();
  renderPanel();
};
window.saveSuperAdminCloud = async () => {
  const url = document.getElementById('saSbUrl')?.value || '';
  const key = document.getElementById('saSbKey')?.value || '';
  saveSupabaseConfig(url, key);
  updateCloudBadge();
  await pullStateFromCloud(false);
  renderPanel();
};
window.exportBackupJson = () => {
  const blob = new Blob([JSON.stringify({ state, authAudit: authState.audit }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'bhuvetra-cloud-backup.json';
  a.click();
};

async function loadOptionalJson() {
  try {
    const [gRes, uRes] = await Promise.all([
      fetch('./glossary.json').catch(() => null),
      fetch('./india_units_and_terms.json').catch(() => null)
    ]);
    if (gRes && gRes.ok) state.glossary = await gRes.json();
    if (uRes && uRes.ok) state.unitsConfig = await uRes.json();
    if (state.currentPanel === 'buyer') renderPanel();
  } catch (_) {}
}

if (langSelect) {
  langSelect.addEventListener('change', (e) => {
    state.lang = e.target.value;
    saveState(false);
    applyLanguage();
    renderPanel();
  });
}

document.getElementById('geoDetectBtn')?.addEventListener('click', () => {
  if (!navigator.geolocation) return alert('Geolocation not supported.');
  navigator.geolocation.getCurrentPosition(
    pos => alert(`GPS Detected: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`),
    () => alert('Please allow location permission.')
  );
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

applyLanguage();
updateCloudBadge();
renderNav();
renderPanel();
loadOptionalJson();
pullStateFromCloud(false).catch(() => {});
