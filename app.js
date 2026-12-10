/* ===== কনফিগ ===== */
/* সাদা স্ক্রিনের বদলে error দেখায় — ডিবাগের জন্য */
window.addEventListener('error', function (ev) {
  var el = document.getElementById('app');
  if (el && !el.innerHTML.trim()) el.innerHTML = '<div style="padding:30px;color:#b91c1c;font-family:sans-serif;white-space:pre-wrap">স্ক্রিপ্ট সমস্যা: ' + (ev.message || 'unknown') + '</div>';
});
const CONFIG = {
  CSV_URL: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQiiIF--V0XK3F4_6m8VWC3v2KbxtRqJiuhFVQT7R6YVsqcuY6aK-_4QWPQYAdRBCL3H6fGRsxW_mLd/pub?gid=0&single=true&output=csv',
  API_URL: 'https://script.google.com/macros/s/AKfycbxaux9MhK-mKshh3S8Pia4wNZPvpn--G2p0DPdBXwpKC2lN5B5z8TMs7p29fzvC2psx7A/exec',
  REFRESH_MS: 120000 // প্রতি ২ মিনিটে অটো রিফ্রেশ
};
const STATUSES = ['Request Progress', 'Approved', 'Server Problem'];
const ST_CLASS = { 'Request Progress': 'st-0', 'Approved': 'st-1', 'Server Problem': 'st-2' };
/* হোম সর্ট অর্ডার: Request Progress → Server Problem → Approved */
const ST_ORDER = { 'Request Progress': 0, 'Server Problem': 1, 'Approved': 2 };

/* ===== ভাষা (English / Bengali) ===== */
const I18N = {
  bn: {
    appName: 'মোবাইল নং আপডেট', login: 'লগইন', mobile: 'মোবাইল নং', password: 'পাসওয়ার্ড',
    mobilePh: '98XXXXXXXX (১০ ডিজিট)', forgotPw: 'পাসওয়ার্ড ভুলে গেলে এডমিনের সাথে যোগাযোগ করুন',
    dash: { admin: 'এডমিন ড্যাশবোর্ড', officer: 'অফিসার ড্যাশবোর্ড', agency: 'এজেন্সি ড্যাশবোর্ড', meter_reader: 'মিটার রিডার ড্যাশবোর্ড' },
    role: { admin: 'এডমিন', officer: 'অফিসার', agency: 'এজেন্সি', meter_reader: 'মিটার রিডার' },
    tabEntries: 'এন্ট্রি', tabSearch: 'সার্চ', tabUsers: 'ইউজার', tabReport: 'রিপোর্ট', tabPw: 'পাসওয়ার্ড', logout: 'লগআউট',
    allEntries: 'সব এন্ট্রি', myEntries: 'আমার এন্ট্রি', searchConsumer: 'গ্রাহক অনুসন্ধান করুন (Search Consumer)',
    searchPh: 'কনজিউমার আইডি লিখুন (Consumer ID)...', users: 'ইউজার ব্যবস্থাপনা', report: 'রিপোর্ট',
    changePwT: 'পাসওয়ার্ড পরিবর্তন', oldPw: 'পুরনো পাসওয়ার্ড', newPw: 'নতুন পাসওয়ার্ড', newPw2: 'নতুন পাসওয়ার্ড (আবার)',
    consumerId: 'কনজিউমার আইডি', name: 'নাম', mobileNoL: 'মোবাইল নং (Mobile No.)', newMobileL: 'নতুন মোবাইল নং',
    status: 'স্ট্যাটাস', enteredBy: 'এন্ট্রি করেছেন', save: 'সংরক্ষণ করুন (Save)', cancel: 'বাতিল করুন (Cancel)',
    edit: 'এডিট', del: 'ডিলিট', resetPw: '🔑 নতুন পাসওয়ার্ড', newUser: '＋ নতুন ইউজার', userEdit: 'ইউজার এডিট',
    roleL: 'রোল', active: 'সক্রিয়', inactive: 'নিষ্ক্রিয়', statusL: 'স্ট্যাটাস', all: 'সব',
    total: 'মোট', noEntries: 'কোনো এন্ট্রি নেই', loading: 'লোড হচ্ছে...', updated: 'আপডেট',
    searchPhList: 'আইডি / নাম / মোবাইল দিয়ে খুঁজুন', searchPhUser: 'নাম বা মোবাইল দিয়ে খুঁজুন',
    oldL: 'পুরনো', newL: 'নতুন', setEntry: '✏ এডিট / স্ট্যাটাস', setStatus: '🛠 স্ট্যাটাস সেট করুন',
    editEntry: 'এন্ট্রি সেট / এডিট', currentNo: 'বর্তমান নম্বর', adminUserDetails: 'ইউজার তথ্য ও আপডেট সংখ্যা',
    updates: 'আপডেট', approved: 'Approved', serverProblem: 'Server Problem', requestProgress: 'Request Progress',
    dataSrc: 'মাস্টার ডেটা সোর্স: Google Sheet 📗', back: '← তালিকায় ফিরুন', details: 'গ্রাহকের তথ্য (Consumer Details)',
    submit: 'লগইন', lang: 'EN'
  },
  en: {
    appName: 'Mobile No Update', login: 'Login', mobile: 'Mobile No', password: 'Password',
    mobilePh: '98XXXXXXXX (10 digits)', forgotPw: 'Forgot password? Contact admin',
    dash: { admin: 'Admin Dashboard', officer: 'Officer Dashboard', agency: 'Agency Dashboard', meter_reader: 'Meter Reader Dashboard' },
    role: { admin: 'Admin', officer: 'Officer', agency: 'Agency', meter_reader: 'Meter Reader' },
    tabEntries: 'Entries', tabSearch: 'Search', tabUsers: 'Users', tabReport: 'Report', tabPw: 'Password', logout: 'Logout',
    allEntries: 'All Entries', myEntries: 'My Entries', searchConsumer: 'Search Consumer',
    searchPh: 'Enter Consumer ID...', users: 'User Management', report: 'Report',
    changePwT: 'Change Password', oldPw: 'Old Password', newPw: 'New Password', newPw2: 'New Password (again)',
    consumerId: 'Consumer ID', name: 'Name', mobileNoL: 'Mobile No.', newMobileL: 'New Mobile No',
    status: 'Status', enteredBy: 'Entered by', save: 'Save', cancel: 'Cancel',
    edit: 'Edit', del: 'Delete', resetPw: '🔑 Reset Password', newUser: '＋ New User', userEdit: 'Edit User',
    roleL: 'Role', active: 'Active', inactive: 'Inactive', statusL: 'Status', all: 'All',
    total: 'Total', noEntries: 'No entries', loading: 'Loading...', updated: 'Updated',
    searchPhList: 'Search by ID / name / mobile', searchPhUser: 'Search by name or mobile',
    oldL: 'Old', newL: 'New', setEntry: '✏ Edit / Status', setStatus: '🛠 Set Status',
    editEntry: 'Set / Edit Entry', currentNo: 'Current No', adminUserDetails: 'User Details & Update Counts',
    updates: 'Updates', approved: 'Approved', serverProblem: 'Server Problem', requestProgress: 'Request Progress',
    dataSrc: 'Master data source: Google Sheet 📗', back: '← Back to list', details: 'Consumer Details',
    submit: 'Login', lang: 'বাংলা'
  }
};

const S = {
  token: localStorage.getItem('token'), user: null,
  lang: localStorage.getItem('lang') || 'bn',
  master: [], masterMap: new Map(), loadedAt: null,
  view: 'search',
  query: '', selected: null, entryInfo: undefined, showForm: false,
  entries: null, users: null, filter: '', eq: '', uq: '', rq: ''
};
const HOME = 'search'; // লগইনের পর Search Consumer পেজই হোম
const t = k => (I18N[S.lang] && I18N[S.lang][k]) || I18N.bn[k] || k;

/* ===== ছোট হেল্পার ===== */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(msg, type = 'ok') {
  const el = $('#toast'); el.textContent = msg; el.className = 'show ' + type;
  clearTimeout(toast.t); toast.t = setTimeout(() => el.className = '', 3800);
}
const normDigits = s => String(s).replace(/[০-৯]/g, x => '০১২৩৪৫৬৭৮৯'.indexOf(x)).trim();

/* ভারতীয় নম্বর: সবসময় ১০ ডিজিটে নিয়ে আসে (+91 / 91 / 0 সরিয়ে) */
function normMobile(m) {
  let d = normDigits(m || '').replace(/\D/g, '');
  if (d.length === 14 && d.startsWith('0091')) d = d.slice(4);
  else if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d[0] === '0') d = d.slice(1);
  return d;
}
const validMobile = m => /^[6-9]\d{9}$/.test(m);

const badge = s => `<span class="badge ${ST_CLASS[s] || 'st-n'}">${esc(s || 'জমা হয়েছে')}</span>`;
const isAll = () => S.user && (S.user.role === 'admin' || S.user.role === 'officer');
const canEnter = () => S.user && (S.user.role === 'agency' || S.user.role === 'meter_reader');

async function api(action, data = {}, quiet = false) {
  if (CONFIG.API_URL.indexOf('script.google.com') < 0) throw new Error('app.js-এ API_URL বসানো হয়নি');
  if (!quiet) document.body.classList.add('busy');
  try {
    let res;
    try {
      res = await fetch(CONFIG.API_URL, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, token: S.token, ...data })
      });
    } catch (netErr) {
      throw new Error('সার্ভারে সংযোগ হয়নি। Apps Script-এ কোড/Deploy (New version) ও Access "Anyone" ঠিক আছে কিনা দেখুন');
    }
    let j;
    try { j = await res.json(); } catch (pe) { throw new Error('সার্ভারের উত্তর বোঝা যায়নি। Apps Script নতুন ভার্সনে Deploy করুন'); }
    if (!j.ok) {
      if (j.code === 'AUTH') { doLogout(true); throw new Error('সেশন শেষ হয়েছে, আবার লগইন করুন'); }
      throw new Error(j.error || 'সমস্যা হয়েছে');
    }
    return j;
  } finally { document.body.classList.remove('busy'); }
}

/* ===== CSV থেকে মাস্টার ডেটা ===== */
function parseCSV(t) {
  const rows = []; let r = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { r.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; r.push(f); rows.push(r); r = []; f = ''; }
    else f += c;
  }
  if (f !== '' || r.length) { r.push(f); rows.push(r); }
  return rows;
}
async function loadMaster() {
  const res = await fetch(CONFIG.CSV_URL + '&_=' + Date.now(), { cache: 'no-store' });
  if (!res.ok) throw new Error('CSV লোড হয়নি');
  const rows = parseCSV(await res.text());
  const h = rows[0].map(x => x.trim().toLowerCase());
  const ix = { id: h.indexOf('consumer id'), name: h.indexOf('name'), mobile: h.indexOf('mobile no'), nw: h.indexOf('new mobile no') };
  S.master = rows.slice(1).filter(r => (r[ix.id] || '').trim()).map(r => ({
    id: r[ix.id].trim(), name: (r[ix.name] || '').trim(), mobile: (r[ix.mobile] || '').trim(), nw: (r[ix.nw] || '').trim()
  }));
  S.masterMap = new Map(S.master.map(m => [m.id, m]));
  S.loadedAt = new Date();
}
async function autoRefresh(manual) {
  try {
    await loadMaster();
    if (S.user) {
      if (S.view === 'search') { renderResults(); renderDetail(); }
      if (S.view === 'entries' && S.entries) await loadEntries(true);
      if (S.view === 'report' && S.entries) renderReport();
      updateFooter();
    }
    if (manual) toast('ডেটা আপডেট হয়েছে');
  } catch (e) { if (manual) toast('ডেটা আপডেট করা যায়নি', 'err'); }
}

/* ===== রেন্ডার ===== */
function render() {
  document.documentElement.lang = S.lang;
  document.title = t('appName');
  if (!S.user) { $('#app').innerHTML = loginView(); return; }
  $('#app').innerHTML = headerHTML() + tabsHTML() + '<main>' + viewHTML() + '</main>' +
    `<footer>${t('dataSrc')} <span id="upd"></span> <button data-act="refresh" title="Refresh">🔄</button></footer>`;
  updateFooter();
  if (S.view === 'search') bindHome();
  if (S.view === 'entries') renderEntries();
  if (S.view === 'users') renderUsers();
  if (S.view === 'report') renderReport();
}
function updateFooter() {
  const el = $('#upd');
  if (el && S.loadedAt) el.textContent = '• ' + t('updated') + ': ' + S.loadedAt.toLocaleTimeString(S.lang === 'bn' ? 'bn-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' });
}
function loginView() {
  return `<div class="login"><img src="logo.png" alt="logo">
  <h1>${t('appName')}</h1><div class="muted">${t('login')}</div>
  <form id="lf"><label>${t('mobile')}</label><input id="lm" inputmode="numeric" placeholder="${t('mobilePh')}" autocomplete="username">
  <label>${t('password')}</label><input id="lp" type="password" autocomplete="current-password">
  <button class="btn">${t('submit')}</button></form>
  <p class="muted">${t('forgotPw')}</p></div>`;
}
function tabsHTML() {
  const u = S.user;
  const items = [['search', '🔍', t('tabSearch')], ['entries', '📋', isAll() ? t('allEntries') : t('myEntries')]];
  if (u.role === 'admin') items.push(['users', '👥', t('tabUsers')], ['report', '📊', t('tabReport')]);
  items.push(['password', '🔑', t('tabPw')]);
  return `<nav class="tabs">${items.map(([v, i, l]) =>
    `<button class="${S.view === v ? 'on' : ''}" data-act="view" data-id="${v}"><span class="ti">${i}</span>${l}</button>`).join('')}
    <button class="out" data-act="logout"><span class="ti">🚪</span>${t('logout')}</button></nav>`;
}
function headerHTML() {
  const u = S.user;
  return `<header><img class="logo" src="logo.png" alt="logo">
  <div class="ht"><div class="t1">${t('appName')}</div><div class="t2">${t('dash')[u.role] || ''}</div></div>
  <button class="langbtn" data-act="lang">${t('lang')}</button>
  <span style="font-size:13px;opacity:.9">${esc(u.name)}</span></header>`;
}
function viewHTML() {
  if (S.view === 'entries') return entriesView();
  if (S.view === 'search') return searchView();
  if (S.view === 'users') return usersView();
  if (S.view === 'report') return reportView();
  if (S.view === 'password') return passwordView();
  return '';
}
function setView(v) { S.view = v; render(); if (v === 'entries') loadEntries(); if (v === 'users') loadUsers(); if (v === 'report') { if (!S.entries) loadEntries(); else renderReport(); } }

/* ===== হোম (Search view) ===== */
function searchView() {
  return `<h2 class="sec">${t('searchConsumer')}</h2>
  <div class="search"><input id="q" inputmode="numeric" placeholder="${t('searchPh')}" value="${esc(S.query)}" autocomplete="off"><span class="ico">🔍</span></div>
  <div id="results"></div><div id="detail"></div>`;
}
function bindHome() {
  $('#q').addEventListener('input', e => {
    S.query = e.target.value.trim(); S.selected = null; S.showForm = false; S.entryInfo = undefined;
    renderResults(); renderDetail();
  });
  renderResults(); renderDetail();
}
function renderResults() {
  const box = $('#results'); if (!box) return;
  if (S.selected || !S.query) { box.innerHTML = ''; return; }
  if (!S.master.length) { box.innerHTML = `<p class="muted">${t('loading')}</p>`; return; }
  const q = normDigits(S.query);
  let list = S.master.filter(m => m.id.includes(q));
  list.sort((a, b) => (b.id === q) - (a.id === q) || a.id.localeCompare(b.id));
  const total = list.length; list = list.slice(0, 30);
  box.innerHTML = total ? list.map(m => `<div class="item" data-act="pick" data-id="${esc(m.id)}"><div><b>${esc(m.id)}</b><br><small>${esc(m.name)}</small></div><span>›</span></div>`).join('') : `<p class="muted">${t('noEntries')}</p>`;
}

async function pick(id) {
  S.selected = id; S.showForm = false; S.entryInfo = undefined;
  renderResults(); renderDetail();
  try { S.entryInfo = await api('getEntry', { consumerId: id }, true); }
  catch (e) { toast(e.message, 'err'); S.entryInfo = null; }
  renderDetail();
}
function renderDetail() {
  const box = $('#detail'); if (!box) return;
  const m = S.masterMap.get(S.selected);
  if (!m) { box.innerHTML = ''; return; }
  const e = S.entryInfo;
  let html = `<div class="card"><button class="link" data-act="back">${t('back')}</button>
  <h3>${t('details')}</h3>
  <p>${t('consumerId')}: <b>${esc(m.id)}</b></p>
  <p>${t('name')}: <b>${esc(m.name)}</b></p>
  <p>${t('mobileNoL')}: <b>${esc(m.mobile || '—')}</b></p>`;
  if (e === undefined) html += `<p class="muted">${t('loading')}</p>`;
  else if (e && e.exists) {
    html += `<hr><p>${t('newMobileL')}: <b>${esc(e.newMobile || 'গোপন')}</b></p>
    <p>${t('status')}: ${badge(e.status)}</p>`;
    if (e.enteredByName) html += `<p class="muted">${t('enteredBy')}: ${esc(e.enteredByName)} • ${esc(e.enteredAt)}</p>`;
    if (!e.mine && canEnter() && e.pending) html += '<p class="warn">এই গ্রাহকের নতুন নম্বর আগেই জমা হয়েছে।</p>';
    else if (canEnter() && e.pending) html += '<p class="warn">⚠ Approved হওয়ার পর আবার নতুন নম্বর দেওয়া যাবে।</p>';
    if (canEnter() && !e.pending && !S.showForm) html += `<button class="btn" data-act="showForm">📲 ${t('newMobileL')}</button>`;
    if (e.history && e.history.length) html += `<p style="margin:10px 0 2px"><b>আগের রেকর্ড (${e.history.length}):</b></p>` +
      e.history.slice().reverse().map(h => `<div class="item" style="cursor:default"><div><small>${esc(h.enteredAt)} • ${esc(h.enteredByName || '')}</small><br><b>${esc(h.newMobile || '—')}</b></div>${badge(h.status)}</div>`).join('');
  } else if (e && canEnter() && !S.showForm && !e.pending)
    html += `<button class="btn" data-act="showForm">📲 ${t('newMobileL')}</button>`;
  if (isAll() && e !== undefined)
    html += `<button class="btn" style="background:#7c3aed" data-act="adminEdit" data-id="${esc(m.id)}">${S.user.role === 'admin' ? t('setEntry') : t('setStatus')}</button>`;
  html += '</div>';
  if (S.showForm && e && !e.pending && canEnter()) html += `<div class="card form">
    <h3>${t('newMobileL')}</h3>
    <p>${t('currentNo')}: <b>${esc(m.mobile || '—')}</b></p>
    <input id="nm1" inputmode="numeric" maxlength="14" placeholder="${t('newMobileL')}">
    <input id="nm2" inputmode="numeric" maxlength="14" placeholder="${t('newMobileL')} (Confirm)">
    <div class="warn">⚠ একবার সংরক্ষণ করলে এডমিন ছাড়া এটি আর পরিবর্তন করা যাবে না।</div>
    <div class="btns"><button class="btn g" data-act="saveNew">${t('save')}</button>
    <button class="btn r" data-act="cancelForm">${t('cancel')}</button></div></div>`;
  box.innerHTML = html;
}
async function saveNew() {
  const m = S.masterMap.get(S.selected);
  const a = normMobile($('#nm1').value), b = normMobile($('#nm2').value);
  if (!validMobile(a)) return toast('সঠিক ১০ ডিজিটের মোবাইল নং দিন (যেমন 9876543210)', 'err');
  if (a !== b) return toast('দুটি নম্বর মিলছে না', 'err');
  if (a === normMobile(m.mobile)) return toast('নতুন নম্বরটি বর্তমান নম্বরের সাথে মিলে গেছে, সেভ করা যাবে না', 'err');
  if (!confirm(`নতুন নম্বর: ${a}\nএকবার সংরক্ষণ করলে এডমিন ছাড়া পরিবর্তন করা যাবে না। নিশ্চিত?`)) return;
  try {
    await api('saveEntry', { consumerId: m.id, newMobile: a });
    toast('সফলভাবে সংরক্ষিত হয়েছে ✔');
    S.showForm = false; S.entries = null;
    S.entryInfo = await api('getEntry', { consumerId: m.id }, true);
  } catch (e) { toast(e.message, 'err'); }
  renderDetail();
}

/* ===== এন্ট্রি তালিকা (হোম পেজ) ===== */
async function loadEntries(quiet) {
  try { S.entries = (await api('listEntries', {}, quiet)).entries; } catch (e) { toast(e.message, 'err'); }
  if (S.view === 'entries') renderEntries();
  if (S.view === 'report' && S.entries) renderReport();
}
function entriesView() {
  return `<h2 class="sec">${isAll() ? t('allEntries') : t('myEntries')}</h2>
  <input id="eq" placeholder="${t('searchPhList')}" value="${esc(S.eq)}">
  <div class="chips">${['', ...STATUSES].map(s => `<button class="chip ${S.filter === s ? 'on' : ''}" data-act="filter" data-id="${esc(s)}">${s || t('all')}</button>`).join('')}</div>
  <div id="elist"><p class="muted">${t('loading')}</p></div>`;
}
function sortedEntries() {
  if (!S.entries) return [];
  return S.entries.map((e, i) => ({ e, i }))
    .sort((a, b) => (ST_ORDER[a.e.status] ?? 3) - (ST_ORDER[b.e.status] ?? 3) || b.i - a.i)
    .map(x => x.e);
}
function renderEntries() {
  const box = $('#elist'); if (!box) return;
  const eq = $('#eq'); if (eq && !eq.dataset.b) { eq.dataset.b = 1; eq.addEventListener('input', e => { S.eq = e.target.value.trim(); renderEntries(); }); }
  document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.id === S.filter));
  if (!S.entries) { box.innerHTML = `<p class="muted">${t('loading')}</p>`; return; }
  const q = S.eq.toLowerCase();
  const list = sortedEntries().filter(e => (!S.filter || e.status === S.filter) && (!q ||
    (e.consumerId + ' ' + e.newMobile + ' ' + e.enteredByName + ' ' + ((S.masterMap.get(e.consumerId) || {}).name || '')).toLowerCase().includes(q)));
  box.innerHTML = `<p class="muted">${t('total')}: ${list.length}</p>` + (list.map(e => {
    const m = S.masterMap.get(e.consumerId) || {};
    return `<div class="card"><div class="row"><b>${esc(e.consumerId)}</b>${badge(e.status)}</div>
    <p>${esc(e.name || m.name || '')}</p>
    <p class="muted">${t('oldL')}: ${esc(e.oldMobile || m.mobile || '—')} → ${t('newL')}: <b style="color:#111">${esc(e.newMobile)}</b></p>
    ${isAll() ? `<p class="muted">${t('enteredBy')}: ${esc(e.enteredByName)} (${t('role')[e.role] || ''}) • ${esc(e.enteredAt)}</p>` : `<p class="muted">${esc(e.enteredAt)}</p>`}
    ${isAll() ? `<button class="btn s" style="background:#7c3aed" data-act="adminEdit" data-id="${esc(e.consumerId)}">${S.user.role === 'admin' ? t('setEntry') : t('setStatus')}</button>` : ''}
    ${S.user.role === 'admin' ? `<button class="btn s r" data-act="delEntry" data-id="${esc(e.consumerId)}">🗑 ${t('del')}</button>` : ''}</div>`;
  }).join('') || `<p class="muted">${t('noEntries')}</p>`);
}

/* ===== অফিসার/এডমিন: এন্ট্রি এডিট ===== */
function adminEdit(cid) {
  const m = S.masterMap.get(cid) || {};
  const e = (S.entries || []).find(x => x.consumerId === cid) || (S.entryInfo && S.selected === cid && S.entryInfo.exists ? S.entryInfo : null) || {};
  const officer = S.user.role === 'officer';
  modal(`<h3>${t('editEntry')}</h3><p>${t('consumerId')}: <b>${esc(cid)}</b> — ${esc(m.name || '')}</p>
  <p class="muted">${t('currentNo')}: ${esc(m.mobile || '—')}</p>
  <label>${t('newMobileL')}</label><input id="am" inputmode="numeric" value="${esc(e.newMobile || '')}" ${officer ? 'disabled' : ''}>
  ${officer ? '<p class="muted">অফিসার শুধু স্ট্যাটাস পরিবর্তন করতে পারবেন।</p>' : ''}
  <label>${t('statusL')}</label><select id="as">${STATUSES.map(s => `<option ${s === (e.status || 'Request Progress') ? 'selected' : ''}>${s}</option>`).join('')}</select>
  <div class="btns"><button class="btn g" data-act="adminSave" data-id="${esc(cid)}">${t('save')}</button><button class="btn r" data-act="closeModal">${t('cancel')}</button></div>`);
}
async function adminSave(cid) {
  const officer = S.user.role === 'officer';
  const prev = (S.entries || []).find(x => x.consumerId === cid) || (S.entryInfo && S.selected === cid && S.entryInfo.exists ? S.entryInfo : null) || {};
  let nm;
  if (officer) { nm = prev.newMobile || ''; if (!nm) return toast('এই এন্ট্রিতে নম্বর নেই, শুধু স্ট্যাটাস পরিবর্তন করা যাবে না', 'err'); }
  else {
    nm = normMobile($('#am').value);
    if (!validMobile(nm)) return toast('সঠিক ১০ ডিজিটের মোবাইল নং দিন', 'err');
  }
  try {
    await api('adminSaveEntry', { consumerId: cid, newMobile: nm, status: $('#as').value });
    closeModal(); toast('আপডেট হয়েছে ✔');
    S.entries = null;
    if (S.view === 'entries' || S.view === 'report') await loadEntries();
    if (S.view === 'search' && S.selected === cid) { S.entryInfo = await api('getEntry', { consumerId: cid }, true); renderDetail(); }
  } catch (e) { toast(e.message, 'err'); }
}
async function delEntry(cid) {
  if (!confirm(`${cid} এর এন্ট্রি ডিলিট করবেন? Sheet-এর 'New Mobile no' ঘরও খালি হবে।`)) return;
  try { await api('deleteEntry', { consumerId: cid }); toast('ডিলিট হয়েছে'); await loadEntries(); } catch (e) { toast(e.message, 'err'); }
}

/* ===== এডমিন: রিপোর্ট ট্যাব ===== */
function reportView() {
  const users = S.users || [];
  return `<h2 class="sec">${t('report')} — ${t('adminUserDetails')}</h2>
  <label>ইউজার ফিল্টার (User Filter)</label>
  <select id="ruf"><option value="">${t('all')} ইউজার</option>${users.map(u => `<option value="${esc(u.mobile)}">${esc(u.name)} (${esc(u.mobile)})</option>`).join('')}</select>
  <label>রোল ফিল্টার (Role Filter)</label>
  <select id="rrf"><option value="">${t('all')} রোল</option>${Object.keys(t('role')).map(r => `<option value="${r}">${t('role')[r]}</option>`).join('')}</select>
  <label>ফরম্যাট (Format)</label>
  <select id="rff"><option value="pdf">PDF</option><option value="excel">Excel</option></select>
  <label>পেজ সাইজ: A4 — কোন দিকে? (Page Orientation)</label>
  <select id="ror"><option value="portrait">Portrait (লম্বালম্বি)</option><option value="landscape">Landscape (আড়াআড়ি)</option></select>
  <div class="btns"><button class="btn g" data-act="pdfUsers">📄 রিপোর্ট: ইউজার wise details</button>
  <button class="btn" style="background:#7c3aed" data-act="pdfUpdates">📄 রিপোর্ট: ইউজার wise Mobile No আপডেট details</button></div>
  <input id="rq" placeholder="${t('searchPhUser')}" value="${esc(S.rq)}" style="margin-top:12px">
  <div id="rlist"><p class="muted">${t('loading')}</p></div>`;
}
/* PDF রিপোর্ট: ব্রাউজারের প্রিন্ট উইন্ডো (Destination: Save as PDF), A4 Portrait/Landscape */
function pdfDoc(title, bodyHtml, orient) {
  const w = window.open('', '_blank');
  if (!w) { toast('পপ-আপ ব্লক হয়েছে, পপ-আপ অনুমতি দিন', 'err'); return; }
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
  <style>@page{size:A4 ${orient === 'landscape' ? 'landscape' : 'portrait'};margin:12mm}
  body{font-family:'Noto Sans Bengali',system-ui,sans-serif;padding:0;font-size:12px}
  h2{color:#0f4c98;margin:0 0 4px}p.mut{color:#666;font-size:11px;margin:0 0 12px}
  table{width:100%;border-collapse:collapse}th,td{border:1px solid #bbb;padding:5px 7px;text-align:left}
  th{background:#eaf2fc}</style></head><body>
  <h2>${esc(title)}</h2><p class="mut">তৈরি: ${new Date().toLocaleString('bn-IN')} • মোবাইল নং আপডেট সিস্টেম</p>
  ${bodyHtml}</body></html>`);
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 400);
}
/* Excel রিপোর্ট: .xls ফাইল ডাউনলোড */
function downloadExcel(title, tableHtml, fname) {
  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><h3>${esc(title)}</h3><table border="1">${tableHtml}</table></body></html>`;
  const blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = fname;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Excel ফাইল ডাউনলোড হয়েছে ✔');
}
function generateReport(kind) {
  if (!S.entries) { toast('ডেটা লোড হচ্ছে, একটু পরে চেষ্টা করুন', 'err'); return; }
  const mob = $('#ruf') ? $('#ruf').value : '';
  const role = $('#rrf') ? $('#rrf').value : '';
  const fmt = $('#rff') ? $('#rff').value : 'pdf';
  const orient = $('#ror') ? $('#ror').value : 'portrait';
  const users = (S.users || []).filter(u => (!mob || u.mobile === mob) && (!role || u.role === role));
  const entries = (S.entries || []).filter(e => (!mob || e.enteredBy === mob) && (!role || e.role === role));
  const who = mob ? (S.users.find(u => u.mobile === mob) || {}).name : '';
  const roleN = role ? t('role')[role] : '';
  let title = kind === 'users' ? 'ইউজার wise details' : 'ইউজার wise Mobile No আপডেট details';
  if (who) title += ' — ' + who;
  if (roleN) title += ' (' + roleN + ')';
  let table;
  if (kind === 'users') {
    const cnt = name => { const g = entries.filter(e => e.enteredByName === name); return [g.length, g.filter(e => e.status === 'Approved').length, g.filter(e => e.status === 'Request Progress').length, g.filter(e => e.status === 'Server Problem').length]; };
    table = `<tr><th>নাম</th><th>মোবাইল</th><th>ইমেইল</th><th>রোল</th><th>স্ট্যাটাস</th><th>মোট আপডেট</th><th>Approved</th><th>Request Progress</th><th>Server Problem</th></tr>` +
      users.map(u => { const c = cnt(u.name);
        return `<tr><td>${esc(u.name)}</td><td>${esc(u.mobile)}</td><td>${esc(u.email || '—')}</td><td>${esc(t('role')[u.role] || u.role)}</td><td>${u.active ? t('active') : t('inactive')}</td><td>${c[0]}</td><td>${c[1]}</td><td>${c[2]}</td><td>${c[3]}</td></tr>`; }).join('');
  } else {
    table = `<tr><th>তারিখ</th><th>এন্ট্রি করেছেন</th><th>রোল</th><th>Consumer ID</th><th>গ্রাহকের নাম</th><th>পুরনো নং</th><th>নতুন নং</th><th>স্ট্যাটাস</th><th>শেষ আপডেট</th></tr>` +
      (entries.map(e => { const m = S.masterMap.get(e.consumerId) || {};
        return `<tr><td>${esc(e.enteredAt)}</td><td>${esc(e.enteredByName)}</td><td>${esc(t('role')[e.role] || e.role || '')}</td><td>${esc(e.consumerId)}</td><td>${esc(e.name || m.name || '')}</td><td>${esc(e.oldMobile || m.mobile || '—')}</td><td>${esc(e.newMobile)}</td><td>${esc(e.status)}</td><td>${esc(e.updatedAt || '—')}${e.updatedBy ? ' (' + esc(e.updatedBy) + ')' : ''}</td></tr>`; }).join('') || '<tr><td colspan="9">কোনো এন্ট্রি নেই</td></tr>');
  }
  if (fmt === 'excel') downloadExcel(title, table, (kind === 'users' ? 'user-details' : 'mobile-update-details') + '.xls');
  else pdfDoc(title, `<table>${table}</table>`, orient);
}
function renderReport() {
  const box = $('#rlist'); if (!box) return;
  const rq = $('#rq'); if (rq && !rq.dataset.b) { rq.dataset.b = 1; rq.addEventListener('input', renderReport); }
  if (!S.entries) { box.innerHTML = `<p class="muted">${t('loading')}</p>`; return; }
  const q = (rq ? rq.value : S.rq).toLowerCase();
  const users = (S.users || []).filter(u => (u.name + u.mobile).toLowerCase().includes(q));
  const groups = {};
  S.entries.forEach(e => {
    const key = e.enteredByName || '—';
    if (!groups[key]) groups[key] = { name: key, role: e.role, total: 0, approved: 0, pending: 0, problem: 0 };
    const g = groups[key];
    g.total++;
    if (e.status === 'Approved') g.approved++;
    else if (e.status === 'Server Problem') g.problem++;
    else g.pending++;
  });
  let list = Object.values(groups).filter(g => g.name.toLowerCase().includes(q));
  list.sort((a, b) => b.total - a.total);
  const userCards = users.map(u => {
    const g = groups[u.name];
    return `<div class="card"><div class="row"><b>${esc(u.name)}</b><span class="badge ${u.active ? 'st-1' : 'st-2'}">${u.active ? t('active') : t('inactive')}</span></div>
    <p class="muted">${esc(u.mobile)} • ${t('role')[u.role] || ''}</p>
    ${g ? `<p>${t('updates')}: <b>${g.total}</b> • ✅ ${t('approved')}: <b>${g.approved}</b> • ⏳ ${t('requestProgress')}: <b>${g.pending}</b> • ⚠ ${t('serverProblem')}: <b>${g.problem}</b></p>`
        : `<p class="muted">${t('updates')}: 0</p>`}</div>`;
  }).join('');
  const extra = list.filter(g => !users.some(u => u.name === g.name)).map(g =>
    `<div class="card"><div class="row"><b>${esc(g.name)}</b><span class="badge st-n">${t('role')[g.role] || ''}</span></div>
    <p>${t('updates')}: <b>${g.total}</b> • ✅ ${t('approved')}: <b>${g.approved}</b> • ⏳ ${t('requestProgress')}: <b>${g.pending}</b> • ⚠ ${t('serverProblem')}: <b>${g.problem}</b></p></div>`).join('');
  box.innerHTML = userCards + extra || `<p class="muted">${t('noEntries')}</p>`;
}

/* ===== এডমিন: ইউজার ===== */
async function loadUsers() {
  try { S.users = (await api('listUsers')).users; } catch (e) { toast(e.message, 'err'); }
  if (S.view === 'users') renderUsers();
  if (S.view === 'report' && S.entries) renderReport();
}
function usersView() {
  return `<div class="row"><h2 class="sec">${t('users')}</h2><button class="btn s g" data-act="addUser">${t('newUser')}</button></div>
  <input id="uq" placeholder="${t('searchPhUser')}" value="${esc(S.uq)}"><div id="ulist"></div>`;
}
function renderUsers() {
  const box = $('#ulist'); if (!box) return;
  const uq = $('#uq'); if (uq && !uq.dataset.b) { uq.dataset.b = 1; uq.addEventListener('input', e => { S.uq = e.target.value.trim(); renderUsers(); }); }
  if (!S.users) { box.innerHTML = `<p class="muted">${t('loading')}</p>`; return; }
  const q = (uq ? uq.value : S.uq).toLowerCase();
  box.innerHTML = S.users.filter(u => (u.name + u.mobile).toLowerCase().includes(q)).map(u => `<div class="card">
  <div class="row"><b>${esc(u.name)}</b><span class="badge ${u.active ? 'st-1' : 'st-2'}">${u.active ? t('active') : t('inactive')}</span></div>
  <p class="muted">${esc(u.mobile)} • ${t('role')[u.role] || ''}</p>
  <button class="btn s" data-act="editUser" data-id="${esc(u.mobile)}">✏ ${t('edit')}</button>
  <button class="btn s" style="background:#d97706" data-act="resetPw" data-id="${esc(u.mobile)}">${t('resetPw')}</button>
  ${u.mobile !== S.user.mobile ? `<button class="btn s r" data-act="delUser" data-id="${esc(u.mobile)}">🗑 ${t('del')}</button>` : ''}</div>`).join('');
}
function userModal(u) {
  const n = !u;
  modal(`<h3>${n ? t('newUser') : t('userEdit')}</h3>
  <label>${t('name')}</label><input id="fn" value="${esc(u ? u.name : '')}">
  <label>${t('mobile')} (১০ ডিজিট)</label><input id="fm" inputmode="numeric" placeholder="98XXXXXXXX" value="${esc(u ? u.mobile : '')}" ${n ? '' : 'disabled'}>
  <label>Email (Approved মেইল পাঠানোর জন্য)</label><input id="fe" type="email" placeholder="user@gmail.com" value="${esc(u ? (u.email || '') : '')}">
  <label>${t('roleL')}</label><select id="fr">${Object.keys(t('role')).map(r => `<option value="${r}" ${u && u.role === r ? 'selected' : ''}>${t('role')[r]}</option>`).join('')}</select>
  ${n ? `<label>${t('password')} (কমপক্ষে ৬ অক্ষর)</label><input id="fp" type="text">` : ''}
  <label>${t('statusL')}</label><select id="fa"><option value="1">${t('active')}</option><option value="0" ${u && !u.active ? 'selected' : ''}>${t('inactive')}</option></select>
  <div class="btns"><button class="btn g" data-act="saveUser" data-id="${n ? 'new' : 'edit'}">${t('save')}</button><button class="btn r" data-act="closeModal">${t('cancel')}</button></div>`);
}
async function saveUser(mode) {
  const p = { isNew: mode === 'new', name: $('#fn').value, mobile: $('#fm').value, email: ($('#fe') ? $('#fe').value : '').trim(), role: $('#fr').value, active: $('#fa').value === '1' };
  if (p.isNew) p.password = $('#fp').value;
  try { await api('saveUser', p); closeModal(); toast('সংরক্ষিত হয়েছে ✔'); loadUsers(); } catch (e) { toast(e.message, 'err'); }
}
async function resetPw(mobile) {
  const pw = prompt('এই ইউজারের নতুন পাসওয়ার্ড দিন (কমপক্ষে ৬ অক্ষর):');
  if (!pw) return;
  try { await api('resetPassword', { mobile, password: pw }); toast('নতুন পাসওয়ার্ড সেট হয়েছে ✔'); } catch (e) { toast(e.message, 'err'); }
}
async function delUser(mobile) {
  if (!confirm(mobile + ' ইউজারটি ডিলিট করবেন?')) return;
  try { await api('deleteUser', { mobile }); toast('ডিলিট হয়েছে'); loadUsers(); } catch (e) { toast(e.message, 'err'); }
}

/* ===== পাসওয়ার্ড পরিবর্তন ===== */
function passwordView() {
  return `<h2 class="sec">${t('changePwT')}</h2><div class="card">
  <label>${t('oldPw')}</label><input id="p0" type="password">
  <label>${t('newPw')}</label><input id="p1" type="password">
  <label>${t('newPw2')}</label><input id="p2" type="password">
  <button class="btn g" data-act="changePw">${t('changePwT')}</button></div>`;
}
async function changePw() {
  if ($('#p1').value !== $('#p2').value) return toast('নতুন পাসওয়ার্ড দুটি মিলছে না', 'err');
  try {
    const r = await api('changePassword', { oldPassword: $('#p0').value, newPassword: $('#p1').value });
    S.token = r.token; localStorage.setItem('token', r.token);
    toast('পাসওয়ার্ড পরিবর্তন হয়েছে ✔'); setView(HOME);
  } catch (e) { toast(e.message, 'err'); }
}

/* ===== মডাল / লগইন / লগআউট / ভাষা ===== */
function modal(html) { $('#modal').innerHTML = `<div class="mb" data-act="closeModal"></div><div class="mc">${html}</div>`; }
function closeModal() { $('#modal').innerHTML = ''; }
function doLogout(silent) {
  S.token = null; S.user = null; S.entries = null; S.users = null; S.selected = null; S.query = ''; S.view = HOME;
  localStorage.removeItem('token'); closeModal(); render();
}
function toggleLang() {
  S.lang = S.lang === 'bn' ? 'en' : 'bn';
  localStorage.setItem('lang', S.lang); render();
}

/* ===== ইভেন্ট ===== */
document.addEventListener('submit', async e => {
  if (e.target.id !== 'lf') return;
  e.preventDefault();
  try {
    const r = await api('login', { mobile: $('#lm').value, password: $('#lp').value });
    S.token = r.token; S.user = r.user; localStorage.setItem('token', r.token);
    S.view = HOME; render();
  } catch (err) { toast(err.message, 'err'); }
});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const id = el.dataset.id;
  const H = {
    lang: toggleLang,
    view: () => setView(id),
    logout: () => doLogout(),
    refresh: () => autoRefresh(true),
    pick: () => pick(id),
    back: () => { S.selected = null; S.showForm = false; S.entryInfo = undefined; renderResults(); renderDetail(); },
    showForm: () => { S.showForm = true; renderDetail(); },
    cancelForm: () => { S.showForm = false; renderDetail(); },
    saveNew, filter: () => { S.filter = id; renderEntries(); },
    adminEdit: () => adminEdit(id), adminSave: () => adminSave(id), delEntry: () => delEntry(id),
    pdfUsers: () => generateReport('users'), pdfUpdates: () => generateReport('updates'),
    addUser: () => userModal(null),
    editUser: () => userModal(S.users.find(u => u.mobile === id)),
    saveUser: () => saveUser(id), resetPw: () => resetPw(id), delUser: () => delUser(id),
    changePw, closeModal
  };
  if (H[el.dataset.act]) H[el.dataset.act]();
});

/* ===== শুরু ===== */
(async function boot() {
  loadMaster().then(() => { if (S.user) { if (S.view === 'search') { renderResults(); renderDetail(); } if (S.view === 'entries') renderEntries(); } updateFooter(); })
    .catch(() => toast('গ্রাহক ডেটা লোড করা যায়নি', 'err'));
  if (S.token) {
    try { S.user = (await api('me')).user; } catch (e) { S.token = null; localStorage.removeItem('token'); }
  }
  render();
  if (S.user && S.view === 'entries') loadEntries();
  setInterval(() => autoRefresh(), CONFIG.REFRESH_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) autoRefresh(); });
})();