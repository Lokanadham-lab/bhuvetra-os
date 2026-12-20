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
    state: 'AP',
    district: 'Visakhapatnam',
    subDist: 'Gajuwaka',
    village: 'Autonagar / 530026'
  },
  tourRequests: [],
  glossary: [],
  unitsConfig: null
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
      <div class="card">
        <h3>1. LGD Location Search <span class="badge badge-navy">Pan-India</span></h3>
        <div class="input-row">
          <select id="buyerState">
            <option value="AP" ${lf.state === 'AP' ? 'selected' : ''}>Andhra Pradesh (Mandal)</option>
            <option value="TG" ${lf.state === 'TG' ? 'selected' : ''}>Telangana (Mandal)</option>
            <option value="MH" ${lf.state === 'MH' ? 'selected' : ''}>Maharashtra (Taluka)</option>
            <option value="KA" ${lf.state === 'KA' ? 'selected' : ''}>Karnataka (Taluk)</option>
            <option value="TN" ${lf.state === 'TN' ? 'selected' : ''}>Tamil Nadu (Taluk)</option>
            <option value="UP" ${lf.state === 'UP' ? 'selected' : ''}>Uttar Pradesh (Tehsil)</option>
          </select>
          <input id="buyerDistrict" type="text" value="${lf.district}" placeholder="District (e.g. Visakhapatnam)" />
        </div>
        <div class="input-row">
          <input id="buyerSubDist" type="text" value="${lf.subDist}" placeholder="Mandal / Taluka / Tehsil" />
          <input id="buyerVillage" type="text" value="${lf.village}" placeholder="Village / Locality / Pincode" />
        </div>
        <div class="input-row">
          <button class="btn btn-navy" onclick="filterBuyerLocation()">🔍 Search Verified Layouts</button>
        </div>
        <div id="buyerLocResult" class="result-box">
          <strong>Active Filter:</strong> ${lf.state} → ${lf.district} → ${lf.subDist} → ${lf.village}<br>
          <strong>Status:</strong> 6 demo plots loaded from local cache (Connect Supabase for live LGD query).
        </div>
      </div>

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
  if (state.currentPanel === 'buyer') {
    content.innerHTML = renderBuyerPanel();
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

window.filterBuyerLocation = () => {
  const sel = document.getElementById('buyerState');
  state.locationFilter = {
    state: sel.value,
    district: document.getElementById('buyerDistrict').value.trim() || 'All Districts',
    subDist: document.getElementById('buyerSubDist').value.trim() || 'All Mandals/Talukas',
    village: document.getElementById('buyerVillage').value.trim() || 'All Localities'
  };
  saveState();
  const lf = state.locationFilter;
  document.getElementById('buyerLocResult').innerHTML =
    `<strong>Filter Applied:</strong> ${sel.selectedOptions[0].text} → ${lf.district} → ${lf.subDist} → ${lf.village}<br>` +
    `<strong>Status:</strong> ${state.plots.length} demo plots loaded from local cache (Connect Supabase for live LGD query).`;
};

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
  });
}

document.getElementById('geoDetectBtn').addEventListener('click', () => {
  if (!navigator.geolocation) return alert('Geolocation not supported.');
  navigator.geolocation.getCurrentPosition(
    pos => alert(`GPS Detected: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)} — Ready to map to LGD State/District/Mandal/Village.`),
    () => alert('Please allow location permission for Auto-Location Detection.')
  );
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

applyLanguage();
renderNav();
renderPanel();
loadOptionalJson()
