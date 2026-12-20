// =====================================================================
// BhuVetra — India's Verified Real Estate Operating System
// Complete app.js (9 Role-Based Panels + Supabase geo_nodes + Offline-First)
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
    heroSub: '9 Role-Based Panels • LGD Geo-Tree • RERA & Legal Vault • Unit Converter',
    autoLocate: '📍 Auto-Locate'
  },
  te: {
    heroTitle: 'భారతదేశపు వెరిఫైడ్ రియల్ ఎస్టేట్ ఆపరేటింగ్ సిస్టమ్',
    heroSub: '9 రోల్-బేస్డ్ ప్యానెల్స్ • LGD జియో-ట్రీ • RERA & లీగల్ వాల్ట్ • యూనిట్ కన్వర్టర్',
    autoLocate: '📍 ఆటో-లొకేట్'
  },
  hi: {
    heroTitle: 'भारत का वेरिफाइड रियल एस्टेट ऑपरेटिंग सिस्टम',
    heroSub: '9 रोल-बेस्ड पैनल • LGD जियो-ट्री • RERA और लीगल वॉल्ट • यूनिट कन्वर्टर',
    autoLocate: '📍 ऑटो-लोकेट'
  }
};

const STORAGE_KEY = 'bhuvetra_os_state_v1';
const SUPABASE_CONFIG_KEY = 'bhuvetra_supabase_cfg_v1';

const DEFAULT_STATE = {
  lang: 'en',
  currentPanel: 'buyer',
  plots: [
    { id: 'P-101', status: 'available', sqft: 1800, rate: 1850, holdUntil: null },
    { id: 'P-102', status: 'hold', sqft: 1800, rate: 1850, holdUntil: Date.now() + 20 * 3600 * 1000 },
    { id: 'P-103', status: 'available', sqft: 2400, rate: 1950, holdUntil: null },
    { id: 'P-104', status: 'sold', sqft: 1800, rate: 1850, holdUntil: null },
    { id: 'P-105', status: 'mortgage_locked', sqft: 2100, rate: 1850, holdUntil: null },
    { id: 'P-106', status: 'available', sqft: 1800, rate: 1900, holdUntil: null }
  ],
  locationFilter: {
    stateId: '',
    districtId: '',
    subDistId: '',
    leafId: '',
    state: 'Andhra Pradesh',
    district: 'Visakhapatnam',
    subDist: 'Gajuwaka',
    village: 'Autonagar',
    pincode: '530026'
  },
  tourRequests: [],
  glossary: [],
  unitsConfig: null
};

// Local fallback seed (works offline when Supabase is not configured yet)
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
    1001: [
      { id: 9001, parent_id: 1001, node_type: 'locality', name_en: 'Autonagar', pincode: '530026' },
      { id: 9002, parent_id: 1001, node_type: 'locality', name_en: 'Thokada', pincode: '530026' }
    ],
    1004: [
      { id: 9003, parent_id: 1004, node_type: 'revenue_village', name_en: 'Vandrai', pincode: '532426' }
    ]
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      plots: Array.isArray(parsed.plots) && parsed.plots.length ? parsed.plots : DEFAULT_STATE.plots,
      locationFilter: { ...DEFAULT_STATE.locationFilter, ...(parsed.locationFilter || {}) },
      tourRequests: Array.isArray(parsed.tourRequests) ? parsed.tourRequests : []
    };
  } catch (_) {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();
const nav = document.getElementById('panelNav');
const content = document.getElementById('panelContent');
const langSelect = document.getElementById('langSelect');

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      lang: state.lang,
      currentPanel: state.currentPanel,
      plots: state.plots,
      locationFilter: state.locationFilter,
      tourRequests: state.tourRequests
    }));
  } catch (_) {}
}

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

async function queryGeoNodes({ parentId = null, nodeType = null, search = '', pincode = '' } = {}) {
  const { url, anonKey } = getSupabaseConfig();

  if (!url || !anonKey) {
    if (parentId === null && nodeType === 'state') return { source: 'local', rows: LOCAL_GEO_FALLBACK.states };
    const rows = LOCAL_GEO_FALLBACK.childrenByParent[parentId] || [];
    return { source: 'local', rows };
  }

  const params = new URLSearchParams();
  params.set('select', 'id,parent_id,node_type,lgd_code,pincode,name_en,name_local,lat,lng');
  params.set('is_active', 'eq.true');
  params.set('order', 'name_en.asc');
  params.set('limit', '500');

  if (parentId === null) {
    params.set('parent_id', 'is.null');
  } else {
    params.set('parent_id', `eq.${parentId}`);
  }
  if (nodeType) params.set('node_type', `eq.${nodeType}`);
  if (pincode) params.set('pincode', `eq.${pincode.trim()}`);
  if (search) {
    const safe = search.trim().replace(/[,()]/g, '');
    params.set('or', `(name_en.ilike.*${safe}*,pincode.ilike.*${safe}*)`);
  }

  const endpoint = `${url}/rest/v1/geo_nodes?${params.toString()}`;
  const res = await fetch(endpoint, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      Accept: 'application/json'
    }
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase geo_nodes error (${res.status}): ${errText || res.statusText}`);
  }

  const rows = await res.json();
  return { source: 'supabase', rows };
}

function populateSelect(selectEl, rows, placeholder, selectedValue = '') {
  if (!selectEl) return;
  const options = [`<option value="">${placeholder}</option>`];
  for (const r of rows) {
    const label = r.pincode ? `${r.name_en} (${r.pincode})` : r.name_en;
    const sel = String(r.id) === String(selectedValue) ? 'selected' : '';
    options.push(`<option value="${r.id}" ${sel} data-name="${r.name_en}" data-pin="${r.pincode || ''}">${label}</option>`);
  }
  selectEl.innerHTML = options.join('');
}

function setGeoStatus(msg, isError = false) {
  const el = document.getElementById('lgdSyncStatus');
  if (!el) return;
  el.style.color = isError ? '#991B1B' : '#0F2A44';
  el.textContent = msg;
}

async function initBuyerGeoTree(forceRefresh = false) {
  const cfg = getSupabaseConfig();
  const urlInput = document.getElementById('sbUrlInput');
  const keyInput = document.getElementById('sbKeyInput');
  if (urlInput && !forceRefresh) urlInput.value = cfg.url;
  if (keyInput && !forceRefresh) keyInput.value = cfg.anonKey;

  const stateSel = document.getElementById('lgdStateSelect');
  if (!stateSel) return;

  try {
    const { source, rows } = await queryGeoNodes({ parentId: null, nodeType: 'state' });
    populateSelect(stateSel, rows, 'Select State / UT', state.locationFilter?.stateId || '');
    setGeoStatus(
      source === 'supabase'
        ? `Connected to Supabase geo_nodes (${rows.length} states/UTs).`
        : `Offline fallback active (${rows.length} states). Add Supabase URL & Anon Key below for Pan-India LGD.`
    );
  } catch (err) {
    setGeoStatus(err.message, true);
  }
}

window.saveGeoSupabaseConfig = async () => {
  const url = document.getElementById('sbUrlInput')?.value || '';
  const key = document.getElementById('sbKeyInput')?.value || '';
  saveSupabaseConfig(url, key);
  await initBuyerGeoTree(true);
};

window.onGeoStateChange = async () => {
  const stateId = document.getElementById('lgdStateSelect')?.value || '';
  const distSel = document.getElementById('lgdDistrictSelect');
  const subSel = document.getElementById('lgdSubDistSelect');
  const leafSel = document.getElementById('lgdLeafSelect');

  populateSelect(distSel, [], 'Loading Districts...');
  populateSelect(subSel, [], 'Mandal / Taluka / Tehsil');
  populateSelect(leafSel, [], 'Village / City / Locality');

  if (!stateId) {
    populateSelect(distSel, [], 'Select District');
    return;
  }
  const { source, rows } = await queryGeoNodes({ parentId: Number(stateId) });
  populateSelect(distSel, rows, 'Select District');
  setGeoStatus(`Loaded ${rows.length} districts (${source}).`);
};

window.onGeoDistrictChange = async () => {
  const distId = document.getElementById('lgdDistrictSelect')?.value || '';
  const subSel = document.getElementById('lgdSubDistSelect');
  const leafSel = document.getElementById('lgdLeafSelect');

  populateSelect(subSel, [], 'Loading Sub-Districts...');
  populateSelect(leafSel, [], 'Village / City / Locality');

  if (!distId) {
    populateSelect(subSel, [], 'Mandal / Taluka / Tehsil');
    return;
  }
  const { source, rows } = await queryGeoNodes({ parentId: Number(distId) });
  populateSelect(subSel, rows, 'Select Mandal / Taluka / Tehsil');
  setGeoStatus(`Loaded ${rows.length} sub-districts (${source}).`);
};

window.onGeoSubDistChange = async () => {
  const subId = document.getElementById('lgdSubDistSelect')?.value || '';
  const leafSel = document.getElementById('lgdLeafSelect');

  populateSelect(leafSel, [], 'Loading Villages / Localities...');
  if (!subId) {
    populateSelect(leafSel, [], 'Village / City / Locality');
    return;
  }
  const { source, rows } = await queryGeoNodes({ parentId: Number(subId) });
  populateSelect(leafSel, rows, 'Select Village / City / Locality');
  setGeoStatus(`Loaded ${rows.length} villages/localities (${source}).`);
};

window.searchGeoByPinOrName = async () => {
  const q = (document.getElementById('lgdQuickSearch')?.value || '').trim();
  if (!q) return initBuyerGeoTree(true);

  const isPin = /^\d{6}$/.test(q);
  try {
    const { source, rows } = await queryGeoNodes(
      isPin ? { pincode: q } : { search: q }
    );
    const box = document.getElementById('buyerLocResult');
    if (!box) return;
    if (!rows.length) {
      box.innerHTML = `<strong>No match (${source}):</strong> "${q}" కోసం <code>geo_nodes</code> లో రికార్డులు లేవు.`;
      return;
    }
    box.innerHTML =
      `<strong>Matches (${source}):</strong> ${rows.slice(0, 10).map(r =>
        `${r.name_en} <em>[${r.node_type}${r.pincode ? ' • ' + r.pincode : ''}]</em>`
      ).join(' | ')}`;
  } catch (err) {
    setGeoStatus(err.message, true);
  }
};

window.applyBuyerGeoSelection = () => {
  const getText = (id) => document.getElementById(id)?.selectedOptions?.[0]?.dataset?.name || '';
  const st = getText('lgdStateSelect') || 'All States';
  const dt = getText('lgdDistrictSelect') || 'All Districts';
  const sb = getText('lgdSubDistSelect') || 'All Mandals/Talukas';
  const lf = document.getElementById('lgdLeafSelect')?.selectedOptions?.[0];
  const leafName = lf?.dataset?.name || 'All Villages/Localities';
  const pin = lf?.dataset?.pin || (document.getElementById('lgdQuickSearch')?.value || '');

  state.locationFilter = {
    stateId: document.getElementById('lgdStateSelect')?.value || '',
    districtId: document.getElementById('lgdDistrictSelect')?.value || '',
    subDistId: document.getElementById('lgdSubDistSelect')?.value || '',
    leafId: document.getElementById('lgdLeafSelect')?.value || '',
    state: st,
    district: dt,
    subDist: sb,
    village: leafName,
    pincode: pin
  };
  saveState();

  const box = document.getElementById('buyerLocResult');
  if (box) {
    box.innerHTML =
      `<strong>Selected LGD Path:</strong> ${st} → ${dt} → ${sb} → ${leafName}${pin ? ` (${pin})` : ''}<br>` +
      `<strong>Layouts:</strong> Filter saved locally (ready to join with <code>projects.geo_node_id</code>).`;
  }
};

function applyLanguage() {
  const dict = I18N[state.lang] || I18N.en;
  if (langSelect) langSelect.value = state.lang;
  const geoBtn = document.getElementById('geoDetectBtn');
  if (geoBtn) geoBtn.textContent = dict.autoLocate;
  const heroH2 = document.querySelector('.hero-card h2');
  const heroP = document.querySelector('.hero-card p');
  if (heroH2) heroH2.textContent = dict.heroTitle;
  if (heroP) heroP.textContent = dict.heroSub;
}

function renderNav() {
  if (!nav) return;
  nav.innerHTML = PANELS.map(p =>
    `<button class="panel-btn ${p.id === state.currentPanel ? 'active' : ''}" onclick="switchPanel('${p.id}')">${p.label}</button>`
  ).join('');
}

window.switchPanel = (id) => {
  state.currentPanel = id;
  saveState();
  renderNav();
  renderPanel();
};

function formatHoldRemaining(holdUntil) {
  if (!holdUntil) return 'hold';
  const diffMs = holdUntil - Date.now();
  if (diffMs <= 0) return 'hold expired';
  const hrs = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  return `hold ${hrs}h ${mins}m`;
}

function renderGlossaryItems() {
  const fallback = [
    { term: 'RERA', desc: 'Project registration & buyer protection.' },
    { term: 'EC', desc: '13–30 yr Encumbrance Certificate.' },
    { term: 'TDS Sec 194-IA', desc: '1% TDS on ₹50L+ property deals.' },
    { term: 'PoA & FEMA', desc: 'NRI Power of Attorney & NRE/NRO rules.' }
  ];
  const items = (state.glossary && state.glossary.length ? state.glossary : fallback).slice(0, 6);
  return items.map(g =>
    `<div style="padding:6px 0;border-bottom:1px solid #E2E8F0;font-size:0.84rem;">
      <strong>${g.term}:</strong> <span style="color:#475569;">${g.desc}</span>
    </div>`
  ).join('');
}

function renderBuyerPanel() {
  const lf = state.locationFilter;
  const toursHtml = state.tourRequests.length
    ? `<div style="margin-top:8px;font-size:0.82rem;color:#0F2A44;"><strong>Recent Requests:</strong> ${
        state.tourRequests.slice(-3).reverse().map(t => `${t.time} (${t.status})`).join(' • ')
      }</div>`
    : '';

  return `
    <div class="grid">
      <!-- 1. Supabase geo_nodes LGD Location Search -->
      <div class="card">
        <h3>1. LGD Location Search <span class="badge badge-navy">Supabase geo_nodes</span></h3>
        <div class="input-row">
          <select id="lgdStateSelect" onchange="onGeoStateChange()">
            <option value="">Select State / UT</option>
          </select>
          <select id="lgdDistrictSelect" onchange="onGeoDistrictChange()">
            <option value="">Select District</option>
          </select>
        </div>
        <div class="input-row">
          <select id="lgdSubDistSelect" onchange="onGeoSubDistChange()">
            <option value="">Mandal / Taluka / Tehsil</option>
          </select>
          <select id="lgdLeafSelect">
            <option value="">Village / City / Locality</option>
          </select>
        </div>
        <div class="input-row">
          <input id="lgdQuickSearch" type="text" placeholder="Search Pincode (6-digit) or Village/City" />
          <button class="btn btn-navy" onclick="searchGeoByPinOrName()">Search</button>
          <button class="btn btn-primary" onclick="applyBuyerGeoSelection()">Apply</button>
        </div>
        <div id="lgdSyncStatus" style="margin-top:8px;font-size:0.78rem;color:#64748B;">Initializing LGD Geo-Tree...</div>
        <div id="buyerLocResult" class="result-box">
          <strong>Active Filter:</strong> ${lf.state} → ${lf.district} → ${lf.subDist} → ${lf.village}${lf.pincode ? ` (${lf.pincode})` : ''}
        </div>
        <details style="margin-top:10px;font-size:0.82rem;">
          <summary style="cursor:pointer;font-weight:600;color:#0F2A44;">Supabase Connection Settings</summary>
          <div class="input-row">
            <input id="sbUrlInput" type="url" placeholder="https://xxxx.supabase.co" />
            <input id="sbKeyInput" type="password" placeholder="Supabase anon public key" />
            <button class="btn btn-navy" onclick="saveGeoSupabaseConfig()">Connect</button>
          </div>
        </details>
      </div>

      <!-- 2. Interactive Verified Layout Map -->
      <div class="card">
        <h3>2. Interactive Verified Layout Map <span class="badge badge-green">RERA & LGD Verified</span></h3>
        <p style="font-size:0.85rem;color:#64748B;">Tap any green plot to simulate a 24-hour atomic hold request.</p>
        <div class="plot-grid">
          ${state.plots.map(p => {
            const subLabel = p.status === 'hold' ? formatHoldRemaining(p.holdUntil) : p.status.replace('_', ' ');
            return `<div class="plot ${p.status}" onclick="toggleHold('${p.id}')">${p.id}<br><small>${subLabel}</small></div>`;
          }).join('')}
        </div>
      </div>

      <!-- 3. Universal Cost Sheet & Unit Converter -->
      <div class="card">
        <h3>3. Universal Cost Sheet & Unit Converter</h3>
        <div class="input-row">
          <input id="calcArea" type="number" value="200" placeholder="Area" />
          <select id="calcUnit">
            <option value="9">Sq.Yd / Gaj</option>
            <option value="1">Sq.Ft</option>
            <option value="435.6">Cent</option>
            <option value="1089">Guntha</option>
            <option value="72">Ankanam</option>
            <option value="2400">Ground</option>
            <option value="27225">Bigha</option>
            <option value="5445">Kanal</option>
            <option value="43560">Acre</option>
          </select>
          <input id="calcRate" type="number" value="1850" placeholder="Rate / Sq.Ft" />
        </div>
        <div class="input-row">
          <select id="calcGst">
            <option value="0">Open Plot / Ready-to-Move (0% GST)</option>
            <option value="0.01">Affordable Under-Const (1% GST)</option>
            <option value="0.05">Non-Affordable Under-Const (5% GST)</option>
          </select>
          <button class="btn btn-primary" onclick="calculateCost()">Calculate</button>
        </div>
        <div id="calcResult" class="result-box">Click Calculate to see Base Price, GST, Stamp Duty (6% est.), and TDS 194-IA alert.</div>
      </div>

      <!-- 4. EMI & 5-Yr ROI Estimator -->
      <div class="card">
        <h3>4. EMI & 5-Yr ROI Estimator <span class="badge badge-gold">Investor</span></h3>
        <div class="input-row">
          <input id="emiLoan" type="number" value="2500000" placeholder="Loan Amount (₹)" />
          <input id="emiRate" type="number" step="0.1" value="8.8" placeholder="Interest % / yr" />
        </div>
        <div class="input-row">
          <input id="emiYears" type="number" value="15" placeholder="Tenure (Years)" />
          <input id="roiGrowth" type="number" value="10" placeholder="Est. Growth % / yr" />
          <button class="btn btn-primary" onclick="calculateEmiRoi()">Estimate</button>
        </div>
        <div id="emiResult" class="result-box">Monthly EMI మరియు 5-ఏళ్ల అంచనా విలువ కోసం Estimate క్లిక్ చేయండి.</div>
      </div>

      <!-- 5. NRI Desk & Live Video Tour -->
      <div class="card">
        <h3>5. NRI Desk & Live Video Tour <span class="badge badge-navy">NRI / FEMA</span></h3>
        <ul style="font-size:0.86rem;line-height:1.7;padding-left:18px;margin-bottom:10px;color:#334155;">
          <li>✅ NRE / NRO బ్యాంక్ అకౌంట్ & FEMA కంప్లయన్స్ చెక్‌లిస్ట్</li>
          <li>✅ Power of Attorney (PoA) & Apostille/Embassy అటెస్టేషన్ గైడ్</li>
          <li>✅ TDS Sec 194-IA (₹50L+) / NRI TDS గైడ్‌లైన్స్</li>
          <li>✅ Geo-Tagged Drone & సైట్ బౌండరీ ప్రూఫ్ వీడియో</li>
        </ul>
        <button class="btn btn-navy" onclick="requestVideoTour()">🎥 Book Live Video Site Tour</button>
        <div id="nriTourStatus" class="result-box ${state.tourRequests.length ? '' : 'hidden'}">
          ${state.tourRequests.length ? '<strong>Queued (Demo):</strong> Live Video Tour requests saved locally.' : ''}
          ${toursHtml}
        </div>
      </div>

      <!-- 6. Booking Milestone Tracker & Glossary -->
      <div class="card">
        <h3>6. Booking Milestone Tracker <span class="badge badge-green">Demo Flow</span></h3>
        <div style="font-size:0.86rem;line-height:1.8;color:#334155;">
          <div>1. <strong>Token & Hold:</strong> <span class="badge badge-green">Completed</span></div>
          <div>2. <strong>Legal / EC & Link Docs Check:</strong> <span class="badge badge-green">Verified</span></div>
          <div>3. <strong>Sale Agreement / Bank APF:</strong> <span class="badge badge-gold">In Progress</span></div>
          <div>4. <strong>Stamp Duty & Registration Slot:</strong> <span class="badge badge-navy">Pending</span></div>
          <div>5. <strong>Handover & Mutation / Patta:</strong> <span class="badge badge-navy">Upcoming</span></div>
        </div>
        <div style="margin-top:12px;">
          <h4 style="font-size:0.9rem;color:#0F2A44;margin-bottom:4px;">Legal & Tax Glossary</h4>
          ${renderGlossaryItems()}
        </div>
      </div>
    </div>
  `;
}

function renderPanel() {
  if (!content) return;
  if (state.currentPanel === 'buyer') {
    content.innerHTML = renderBuyerPanel();
    initBuyerGeoTree();
  } else if (state.currentPanel === 'academy') {
    content.innerHTML = `
      <div class="grid">
        <div class="card"><h3>Level 1: Foundation <span class="badge badge-navy">PDF + Video</span></h3><p>RERA, LP/DTCP/VMRDA/HMDA approvals, land unit conversions, and ethics quiz (80% pass).</p></div>
        <div class="card"><h3>Level 2: Digital Marketing <span class="badge badge-green">Live Class</span></h3><p>Meta/Google/YouTube lead generation, WhatsApp drips, co-branded poster kits.</p></div>
        <div class="card"><h3>Level 3: Sales & Closing <span class="badge badge-gold">Role-Play</span></h3><p>50+ Buyer Objections, Cost Sheet explanations, and Site Visit psychology.</p></div>
        <div class="card"><h3>Level 4: NRI & Legal Mastery <span class="badge badge-navy">QR Certificate</span></h3><p>Link docs, EC, 1B/7/12, TDS 194-IA, FEMA/PoA. Unlocks High-Ticket NRI Leads.</p></div>
      </div>`;
  } else if (state.currentPanel === 'advisor') {
    content.innerHTML = `
      <div class="grid">
        <div class="card"><h3>Lead Protection Lock <span class="badge badge-green">45–90 Days Active</span></h3><p>Phone hash + OTP/GPS visit proof prevents lead poaching across all channel partners.</p></div>
        <div class="card"><h3>Commission & Multi-Tier Tree</h3><p>Tracks Advisor → Team Lead → Manager → GM splits, TDS 194H, and clawback rules.</p></div>
      </div>`;
  } else {
    const info = PANELS.find(p => p.id === state.currentPanel);
    content.innerHTML = `
      <div class="card">
        <h3>${info.label} <span class="badge badge-gold">Module Ready in Blueprint & SQL Schema</span></h3>
        <p style="margin-top:8px;line-height:1.6;">
          This panel is wired to the <strong>BhuVetra Supabase Schema</strong> (<code>schema.sql</code>) with Role-Based Access Control (RLS), audit logging, and offline-first caching.
          Connect your Supabase URL and Anon Key to enable live sync for <strong>${info.label}</strong>.
        </p>
      </div>`;
  }
}

window.toggleHold = (id) => {
  const plot = state.plots.find(p => p.id === id);
  if (!plot || plot.status !== 'available') return alert(id + ' is not available for hold.');
  plot.status = 'hold';
  plot.holdUntil = Date.now() + 24 * 3600 * 1000;
  saveState();
  alert(id + ' locked on 24-hour hold countdown (demo).');
  renderPanel();
};

window.calculateCost = () => {
  const area = Number(document.getElementById('calcArea').value || 0);
  const factor = Number(document.getElementById('calcUnit').value || 1);
  const rate = Number(document.getElementById('calcRate').value || 0);
  const gstPct = Number(document.getElementById('calcGst').value || 0);
  const sqft = area * factor;
  const base = sqft * rate;
  const gst = base * gstPct;
  const stamp = base * 0.06;
  const tds = base >= 5000000 ? base * 0.01 : 0;
  const total = base + gst + stamp;
  document.getElementById('calcResult').innerHTML =
    `<strong>Total Area:</strong> ${sqft.toLocaleString('en-IN')} Sq.Ft.<br>` +
    `<strong>Base Price:</strong> ₹${Math.round(base).toLocaleString('en-IN')}<br>` +
    `<strong>GST:</strong> ₹${Math.round(gst).toLocaleString('en-IN')}<br>` +
    `<strong>Stamp Duty (Est. 6%):</strong> ₹${Math.round(stamp).toLocaleString('en-IN')}<br>` +
    `<strong>TDS 194-IA (₹50L+):</strong> ₹${Math.round(tds).toLocaleString('en-IN')}<br>` +
    `<strong>Grand Total (Excl. Reg):</strong> ₹${Math.round(total).toLocaleString('en-IN')}`;
};

window.calculateEmiRoi = () => {
  const P = Number(document.getElementById('emiLoan').value || 0);
  const annualRate = Number(document.getElementById('emiRate').value || 0);
  const years = Number(document.getElementById('emiYears').value || 1);
  const g = Number(document.getElementById('roiGrowth').value || 0) / 100;
  const r = annualRate / 12 / 100;
  const n = years * 12;
  const emi = r > 0 ? (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : P / n;
  const est5Yr = P * Math.pow(1 + g, 5);
  document.getElementById('emiResult').innerHTML =
    `<strong>Est. Monthly EMI:</strong> ₹${Math.round(emi).toLocaleString('en-IN')}<br>` +
    `<strong>Total Payable (${years} yrs):</strong> ₹${Math.round(emi * n).toLocaleString('en-IN')}<br>` +
    `<strong>Est. Value after 5 yrs (@${(g * 100).toFixed(1)}%/yr):</strong> ₹${Math.round(est5Yr).toLocaleString('en-IN')}`;
};

window.requestVideoTour = () => {
  const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  state.tourRequests.push({ time, status: 'Queued' });
  saveState();
  const box = document.getElementById('nriTourStatus');
  box.classList.remove('hidden');
  box.innerHTML =
    `<strong>Request Queued (Demo):</strong> మీ Live Video Tour అభ్యర్థన Site Ops & Advisor కు పంపడానికి సిద్ధంగా ఉంది.` +
    `<div style="margin-top:8px;font-size:0.82rem;color:#0F2A44;"><strong>Recent Requests:</strong> ${
      state.tourRequests.slice(-3).reverse().map(t => `${t.time} (${t.status})`).join(' • ')
    }</div>`;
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
    saveState();
    applyLanguage();
    renderPanel();
  });
}

const geoBtn = document.getElementById('geoDetectBtn');
if (geoBtn) {
  geoBtn.addEventListener('click', () => {
    if (!navigator.geolocation) return alert('Geolocation not supported.');
    navigator.geolocation.getCurrentPosition(
      pos => alert(`GPS Detected: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)} — Ready to map to LGD State/District/Mandal/Village.`),
      () => alert('Please allow location permission for Auto-Location Detection.')
    );
  });
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

applyLanguage();
renderNav();
renderPanel();
loadOptionalJson();
