'use strict';
const CONFIG = {
  CSV_URL: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQiiIF--V0XK3F4_6m8VWC3v2KbxtRqJiuhFVQT7R6YVsqcuY6aK-_4QWPQYAdRBCL3H6fGRsxW_mLd/pub?gid=0&single=true&output=csv',
  API_URL: 'https://script.google.com/macros/s/AKfycbxgdT7GQDeATNpsTnwPVXenLES-Daxe92IfTMuXkvvBRcJWz96-41I7U7sdHMkC99hCGg/exec',
  REFRESH_MS: 120000
};
const STATUSES = ['Request Progress', 'Server Problem', 'Approved'];
const RANK = { 'Request Progress': 0, 'Server Problem': 1, 'Approved': 2 };
const ST_CLS = { 'Request Progress': 'st-rp', 'Server Problem': 'st-sp', 'Approved': 'st-ap' };
const ST_KEY = { 'Request Progress': 'st_rp', 'Server Problem': 'st_sp', 'Approved': 'st_ap' };
const ROLES = ['admin', 'officer', 'agency', 'meter_reader'];

/* ---------- ভাষা ---------- */
const I18N = {
  bn: {
    appTitle: 'মোবাইল নং আপডেট', dash_admin: 'এডমিন ড্যাশবোর্ড', dash_officer: 'অফিসার ড্যাশবোর্ড',
    dash_agency: 'এজেন্সি ড্যাশবোর্ড', dash_meter_reader: 'মিটার রিডার ড্যাশবোর্ড',
    role_admin: 'এডমিন', role_officer: 'অফিসার', role_agency: 'এজেন্সি', role_meter_reader: 'মিটার রিডার',
    st_rp: 'রিকোয়েস্ট প্রগ্রেস', st_sp: 'সার্ভার সমস্যা', st_ap: 'অনুমোদিত',
    tab_entries: 'সব এন্ট্রি', tab_my: 'আমার এন্ট্রি', tab_search: 'খুঁজুন', tab_users: 'ইউজার', tab_report: 'রিপোর্ট', tab_account: 'অ্যাকাউন্ট',
    logout: 'লগআউট', login: 'লগইন', mobile: 'মোবাইল নম্বর', password: 'পাসওয়ার্ড', loadingTxt: 'লোড হচ্ছে...',
    all: 'সব', searchEntries: 'আইডি / নাম / নম্বর দিয়ে খুঁজুন', countShown: '{0} টি এন্ট্রি দেখানো হচ্ছে',
    filterUser: 'ইউজার ফিল্টার', noEntries: 'কোনো এন্ট্রি নেই',
    consumerId: 'কনজিউমার আইডি', name: 'নাম', curMobile: 'বর্তমান মোবাইল', newMobile: 'নতুন মোবাইল নং', confirmMobile: 'নতুন মোবাইল নং (আবার লিখুন)',
    status: 'স্ট্যাটাস', enteredBy: 'এন্ট্রি করেছেন', enteredAt: 'সময়', edit: 'এডিট', changeStatus: 'স্ট্যাটাস বদলান',
    save: 'সংরক্ষণ', cancel: 'বাতিল', close: 'বন্ধ',
    searchPh: 'কনজিউমার আইডি / নাম / মোবাইল লিখুন', typeHint: 'কনজিউমার আইডি লিখে খুঁজুন', noResult: 'কিছু পাওয়া যায়নি',
    details: 'কনজিউমারের তথ্য', pickHint: 'তালিকা থেকে একজন কনজিউমার বেছে নিন',
    newMobileBtn: 'নতুন মোবাইল নং সংযোগ', changeMobile: 'মোবাইল নম্বর পরিবর্তন',
    warnOnce: 'একবার সংরক্ষণ করলে এডমিন ছাড়া এটি আর পরিবর্তন করা যাবে না',
    lockedNote: 'নতুন নম্বর সংরক্ষিত আছে। এটি শুধু এডমিন পরিবর্তন করতে পারবে।',
    setNew: 'নতুন নম্বর ও স্ট্যাটাস সেট করুন', noEntryNote: 'এই কনজিউমারের এখনো কোনো নতুন নম্বর নেই।',
    errInvalid: 'সঠিক ১০ সংখ্যার ভারতীয় মোবাইল নম্বর দিন (6-9 দিয়ে শুরু)', errMismatch: 'দুটি নম্বর মিলছে না',
    errSame: 'নতুন নম্বর বর্তমান নম্বরের সমান হতে পারবে না', confirmSave: 'নম্বর {0} সংরক্ষণ করবেন? পরে শুধু এডমিন বদলাতে পারবে।',
    saved: 'সংরক্ষিত হয়েছে ✔', delConfirm: 'এই এন্ট্রি মুছে ফেলবেন? শিটের নতুন নম্বরও মুছে যাবে।', deleted: 'মুছে ফেলা হয়েছে',
    editEntry: 'এন্ট্রি এডিট', statusUpdated: 'স্ট্যাটাস আপডেট হয়েছে ✔',
    users: 'ইউজার তালিকা', addUser: 'নতুন ইউজার', editUser: 'ইউজার এডিট', resetPw: 'পাসওয়ার্ড রিসেট', delUser: 'ডিলিট',
    active: 'চালু', inactive: 'বন্ধ', activeLbl: 'অ্যাকাউন্ট চালু (Active)', role: 'রোল', newPassword: 'নতুন পাসওয়ার্ড',
    pwKeep: 'নতুন পাসওয়ার্ড (খালি রাখলে আগেরটাই থাকবে)', pwReq: 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)',
    userSaved: 'ইউজার সংরক্ষিত ✔', userDeleted: 'ইউজার ডিলিট হয়েছে', delUserConfirm: 'ইউজার "{0}" ডিলিট করবেন?',
    pwResetDone: 'পাসওয়ার্ড রিসেট হয়েছে ✔', mobileChangeNote: 'মোবাইল নম্বর বদলালে ইউজারকে নতুন নম্বর দিয়ে লগইন করতে হবে।', you: 'আপনি',
    report: 'রিপোর্ট', from: 'শুরুর তারিখ', to: 'শেষ তারিখ', show: 'দেখান', totalUpd: 'মোট আপডেট', usersCount: 'ইউজার',
    created: 'তৈরি', last: 'শেষ এন্ট্রি', total: 'মোট', view: 'এন্ট্রি দেখুন', deletedUser: '(ডিলিটেড)',
    account: 'আমার অ্যাকাউন্ট', curPw: 'বর্তমান পাসওয়ার্ড', newPw: 'নতুন পাসওয়ার্ড', newPw2: 'নতুন পাসওয়ার্ড আবার', changePw: 'পাসওয়ার্ড পরিবর্তন',
    pwChanged: 'পাসওয়ার্ড বদলানো হয়েছে ✔', pwMismatch: 'নতুন পাসওয়ার্ড দুটি মিলছে না', pwShort: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে',
    masterSrc: 'মাস্টার ডেটা সোর্স: Google Sheet', updated: 'সর্বশেষ আপডেট',
    netErr: 'সার্ভারে সংযোগ হয়নি। ইন্টারনেট ও API_URL ঠিক আছে কিনা দেখুন।', csvErr: 'Google Sheet-এর ডেটা লোড করা যায়নি',
    enterMobilePw: 'মোবাইল নম্বর ও পাসওয়ার্ড দিন', invalidMobile: 'সঠিক ১০ সংখ্যার মোবাইল নম্বর দিন', nameReq: 'নাম দিন'
  },
  en: {
    appTitle: 'Mobile No Update', dash_admin: 'Admin Dashboard', dash_officer: 'Officer Dashboard',
    dash_agency: 'Agency Dashboard', dash_meter_reader: 'Meter Reader Dashboard',
    role_admin: 'Admin', role_officer: 'Officer', role_agency: 'Agency', role_meter_reader: 'Meter Reader',
    st_rp: 'Request Progress', st_sp: 'Server Problem', st_ap: 'Approved',
    tab_entries: 'All Entries', tab_my: 'My Entries', tab_search: 'Search', tab_users: 'Users', tab_report: 'Report', tab_account: 'Account',
    logout: 'Logout', login: 'Login', mobile: 'Mobile number', password: 'Password', loadingTxt: 'Loading...',
    all: 'All', searchEntries: 'Search by ID / name / number', countShown: 'Showing {0} entries',
    filterUser: 'User filter', noEntries: 'No entries',
    consumerId: 'Consumer ID', name: 'Name', curMobile: 'Current Mobile', newMobile: 'New Mobile No', confirmMobile: 'New Mobile No (re-enter)',
    status: 'Status', enteredBy: 'Entered by', enteredAt: 'Time', edit: 'Edit', changeStatus: 'Change Status',
    save: 'Save', cancel: 'Cancel', close: 'Close',
    searchPh: 'Type consumer ID / name / mobile', typeHint: 'Type a consumer ID to search', noResult: 'Nothing found',
    details: 'Consumer details', pickHint: 'Pick a consumer from the list',
    newMobileBtn: 'New Mobile No Connection', changeMobile: 'Change mobile number',
    warnOnce: 'Once saved, only admin can change this again',
    lockedNote: 'A new number is already saved. Only admin can change it.',
    setNew: 'Set new number & status', noEntryNote: 'This consumer has no new number yet.',
    errInvalid: 'Enter a valid 10-digit Indian mobile number (starting 6-9)', errMismatch: 'The two numbers do not match',
    errSame: 'New number cannot be the same as the current number', confirmSave: 'Save number {0}? Only admin can change it later.',
    saved: 'Saved ✔', delConfirm: 'Delete this entry? The new number in the sheet will be cleared too.', deleted: 'Deleted',
    editEntry: 'Edit entry', statusUpdated: 'Status updated ✔',
    users: 'User list', addUser: 'Add user', editUser: 'Edit user', resetPw: 'Reset password', delUser: 'Delete',
    active: 'Active', inactive: 'Inactive', activeLbl: 'Account active', role: 'Role', newPassword: 'New password',
    pwKeep: 'New password (leave blank to keep current)', pwReq: 'Password (min 6 characters)',
    userSaved: 'User saved ✔', userDeleted: 'User deleted', delUserConfirm: 'Delete user "{0}"?',
    pwResetDone: 'Password reset ✔', mobileChangeNote: 'If you change the mobile number, the user must log in with the new number.', you: 'You',
    report: 'Report', from: 'From date', to: 'To date', show: 'Show', totalUpd: 'Total updates', usersCount: 'Users',
    created: 'Created', last: 'Last entry', total: 'Total', view: 'View entries', deletedUser: '(deleted)',
    account: 'My account', curPw: 'Current password', newPw: 'New password', newPw2: 'Repeat new password', changePw: 'Change password',
    pwChanged: 'Password changed ✔', pwMismatch: 'New passwords do not match', pwShort: 'Password must be at least 6 characters',
    masterSrc: 'Master data source: Google Sheet', updated: 'Last updated',
    netErr: 'Could not reach the server. Check internet and API_URL.', csvErr: 'Could not load Google Sheet data',
    enterMobilePw: 'Enter mobile number and password', invalidMobile: 'Enter a valid 10-digit mobile number', nameReq: 'Enter name'
  }
};
let LANG = localStorage.getItem('lang') === 'en' ? 'en' : 'bn';
const t = (k, ...a) => { let s = I18N[LANG][k] ?? I18N.en[k] ?? k; a.forEach((v, i) => { s = s.replace('{' + i + '}', v); }); return s; };
const loc = m => { const p = String(m || '').split('||'); return p.length > 1 ? (LANG === 'bn' ? p[0] : p[1]) : p[0]; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);
const stLabel = s => t(ST_KEY[s] || s);
const stCls = s => ST_CLS[s] || '';
const bn2en = s => String(s || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const normMobile = v => { let s = bn2en(v).replace(/\.0+$/, '').replace(/\D/g, ''); if (s.length === 12 && s.startsWith('91')) s = s.slice(2); else if (s.length === 11 && s[0] === '0') s = s.slice(1); return s; };
const validMobile = m => /^[6-9]\d{9}$/.test(m);

/* ---------- স্টেট ---------- */
let MASTER = { list: [], map: {} };
const S = {
  token: localStorage.getItem('token') || '', user: JSON.parse(localStorage.getItem('user') || 'null'),
  view: 'entries', entries: [], entLoaded: false, chip: 'all', q: '', uf: '', users: [], usersLoaded: false,
  report: null, from: '', to: '', sq: '', sel: '', selEntry: null, form: false, masterAt: null
};
function setSession(token, user) {
  S.token = token; S.user = user;
  localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user));
}
function logout(expired) {
  S.token = ''; S.user = null; S.entries = []; S.entLoaded = false; S.users = []; S.report = null; S.uf = ''; S.sel = '';
  localStorage.removeItem('token'); localStorage.removeItem('user');
  closeModal(); render();
  if (expired) toast(t('netErr') && 'Session expired / সেশন শেষ', true);
}
function toast(msg, bad) {
  const d = document.createElement('div'); d.textContent = msg; if (bad) d.className = 'bad';
  $('#toast').appendChild(d); setTimeout(() => d.remove(), 3800);
}

/* ---------- API ---------- */
async function api(action, data = {}) {
  let res;
  try {
    const r = await fetch(CONFIG.API_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action, token: S.token }, data))
    });
    res = await r.json();
  } catch (e) { throw new Error(t('netErr')); }
  if (!res.ok) {
    if (res.auth) logout(true);
    throw new Error(loc(res.error));
  }
  return res.data;
}
async function busy(b, fn) {
  if (b) b.disabled = true;
  try { await fn(); } catch (e) { toast(e.message, true); } finally { if (b) b.disabled = false; }
}

/* ---------- মাস্টার CSV ---------- */
function parseCSV(text) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
async function loadMaster() {
  try {
    const resp = await fetch(CONFIG.CSV_URL + '&_=' + Date.now(), { cache: 'no-store' });
    if (!resp.ok) throw 0;
    const rows = parseCSV(await resp.text());
    const h = (rows[0] || []).map(x => x.trim().toLowerCase());
    const ix = { id: h.indexOf('consumer id'), name: h.indexOf('name'), mob: h.indexOf('mobile no'), nw: h.indexOf('new mobile no') };
    if (ix.id < 0) throw 0;
    const list = [], map = {};
    for (let i = 1; i < rows.length; i++) {
      const w = rows[i], id = (w[ix.id] || '').trim();
      if (!id) continue;
      const o = { id, name: ix.name >= 0 ? (w[ix.name] || '').trim() : '', mobile: ix.mob >= 0 ? (w[ix.mob] || '').trim() : '', newMobile: ix.nw >= 0 ? (w[ix.nw] || '').trim() : '' };
      list.push(o); map[id] = o;
    }
    MASTER = { list, map }; S.masterAt = new Date(); updFoot();
    if (S.view === 'search' && $('#results')) $('#results').innerHTML = resultsHTML();
  } catch (e) { toast(t('csvErr'), true); }
}
function updFoot() {
  const f = $('#foot'); if (!f) return;
  f.textContent = t('masterSrc') + (S.masterAt ? ' · ' + t('updated') + ': ' + S.masterAt.toLocaleTimeString() : '');
}
async function loadEntries() {
  try { S.entries = (await api('listEntries')).entries; S.entLoaded = true; } catch (e) { toast(e.message, true); }
}
async function loadUsers() {
  try { S.users = (await api('listUsers')).users; S.usersLoaded = true; } catch (e) { toast(e.message, true); }
}
async function loadSel() {
  if (!S.sel) return;
  const id = S.sel;
  try { const r = await api('getEntry', { consumerId: id }); if (S.sel === id) S.selEntry = r.entry; }
  catch (e) { toast(e.message, true); if (S.sel === id) S.selEntry = null; }
}
const findEntry = id => S.entries.find(e => e.consumerId === id) || (S.selEntry && S.selEntry.consumerId === id ? S.selEntry : null);

/* ---------- রেন্ডার ---------- */
function tabsFor(r) { return r === 'admin' ? ['entries', 'search', 'users', 'report', 'account'] : ['entries', 'search', 'account']; }
const TAB_IC = { entries: '📋', search: '🔍', users: '👥', report: '📊', account: '👤' };
const tabLabel = v => v === 'entries' ? t(S.user.role === 'agency' || S.user.role === 'meter_reader' ? 'tab_my' : 'tab_entries') : t('tab_' + v);

function render() {
  document.documentElement.lang = LANG;
  const app = $('#app');
  if (!S.user) { app.innerHTML = loginHTML(); return; }
  const tabs = tabsFor(S.user.role);
  if (!tabs.includes(S.view)) S.view = 'entries';
  app.innerHTML = headerHTML() +
    `<nav class="tabs">${tabs.map(v => `<button class="${S.view === v ? 'on' : ''}" data-act="tab" data-v="${v}"><span class="ic">${TAB_IC[v]}</span><span>${esc(tabLabel(v))}</span></button>`).join('')}</nav>` +
    `<main id="main" class="main">${viewHTML()}<div id="foot" class="foot"></div></main>`;
  updFoot();
}
function renderMain() { const m = $('#main'); if (m) { m.innerHTML = viewHTML() + '<div id="foot" class="foot"></div>'; updFoot(); } }
function langBtn() { return `<button class="chip-btn" data-act="lang">${LANG === 'bn' ? 'English' : 'বাংলা'}</button>`; }
function headerHTML() {
  const u = S.user;
  return `<header class="hdr"><div class="hdr-in"><img src="logo.png" class="logo" alt="logo">
    <div class="ttl"><b>${t('appTitle')}</b><small>Katiahat CCC • ${t('dash_' + u.role)}</small></div>
    <div class="hdr-r"><span class="who">👤 ${esc(u.name)}</span>${langBtn()}
    <button class="chip-btn" data-act="logout">⎋ <span class="hide-s">${t('logout')}</span></button></div></div></header>`;
}
function loginHTML() {
  return `<div class="login"><div class="login-card">
    <div class="login-lang">${langBtn()}</div>
    <img class="login-logo" src="logo.png" alt="logo">
    <h1>Katiahat CCC</h1><p>${t('appTitle')}</p>
    <label class="l">${t('mobile')}</label><input id="lg_m" class="inp" inputmode="numeric" autocomplete="username" placeholder="9XXXXXXXXX">
    <label class="l">${t('password')}</label><input id="lg_p" class="inp" type="password" autocomplete="current-password">
    <button class="btn primary block" data-act="login">${t('login')}</button>
    <div id="lg_err" class="err"></div></div></div>`;
}
function viewHTML() {
  switch (S.view) {
    case 'search': return searchHTML();
    case 'users': return usersHTML();
    case 'report': return reportHTML();
    case 'account': return accountHTML();
    default: return entriesHTML();
  }
}

/* --- সব এন্ট্রি --- */
function baseEntries() { return S.uf ? S.entries.filter(e => e.enteredBy === S.uf) : S.entries; }
function filteredEntries() {
  let l = baseEntries().slice();
  if (S.chip !== 'all') l = l.filter(e => e.status === S.chip);
  const q = S.q.trim().toLowerCase();
  if (q) l = l.filter(e => [e.consumerId, e.name, e.mobile, e.newMobile, e.enteredByName, e.enteredBy].join(' ').toLowerCase().includes(q));
  l.sort((a, b) => (RANK[a.status] ?? 9) - (RANK[b.status] ?? 9) || String(b.enteredAt || '').localeCompare(String(a.enteredAt || '')));
  return l;
}
function chipsHTML() {
  const base = baseEntries();
  const items = [['all', t('all'), base.length]].concat(STATUSES.map(s => [s, stLabel(s), base.filter(e => e.status === s).length]));
  return items.map(i => `<button class="chip ${S.chip === i[0] ? 'on' : ''}" data-act="chip" data-v="${esc(i[0])}">${esc(i[1])}<i>${i[2]}</i></button>`).join('');
}
function cardHTML(e) {
  const role = S.user.role, id = esc(e.consumerId);
  const acts = role === 'admin'
    ? `<button class="btn sm" data-act="editEntry" data-id="${id}">✏️ ${t('edit')}</button><button class="btn sm danger" data-act="delEntry" data-id="${id}">🗑</button>`
    : role === 'officer' ? `<button class="btn sm primary" data-act="statusEdit" data-id="${id}">🔁 ${t('changeStatus')}</button>` : '';
  return `<article class="card ${stCls(e.status)}">
    <div class="card-h"><b class="cid">${id}</b><span class="badge ${stCls(e.status)}">${esc(stLabel(e.status))}</span></div>
    <div class="nm">${esc(e.name || '—')}</div>
    <div class="kv"><span>${t('curMobile')}</span><b>${esc(e.mobile || '—')}</b></div>
    <div class="kv"><span>${t('newMobile')}</span><b class="newm">${esc(e.newMobile)}</b></div>
    <div class="kv"><span>${t('enteredBy')}</span><b>${esc(e.enteredByName || '—')}${e.role ? ' (' + esc(t('role_' + e.role)) + ')' : ''}</b></div>
    <div class="kv"><span>${t('enteredAt')}</span><b>${esc(String(e.enteredAt || '').slice(0, 16) || '—')}</b></div>
    ${acts ? `<div class="acts">${acts}</div>` : ''}</article>`;
}
function listHTML() {
  if (!S.entLoaded) return `<div class="panel center muted">${t('loadingTxt')}</div>`;
  const l = filteredEntries();
  return l.length ? l.map(cardHTML).join('') : `<div class="panel center muted">${t('noEntries')}</div>`;
}
function entriesHTML() {
  let ub = '';
  if (S.uf) {
    const e = S.entries.find(x => x.enteredBy === S.uf), u = S.users.find(x => x.mobile === S.uf);
    ub = `<div class="banner"><span>👤 ${t('filterUser')}: <b>${esc((u && u.name) || (e && e.enteredByName) || S.uf)}</b> (${esc(S.uf)})</span><button class="btn sm" data-act="clearUf">✕</button></div>`;
  }
  return `<div class="bar"><input id="eq" class="inp" placeholder="${t('searchEntries')}" value="${esc(S.q)}"><button class="btn" data-act="refresh">🔄</button></div>
    <div id="chips" class="chips">${chipsHTML()}</div>${ub}
    <div id="ecount" class="muted" style="margin-bottom:8px">${S.entLoaded ? t('countShown', filteredEntries().length) : ''}</div>
    <div id="elist" class="grid">${listHTML()}</div>`;
}
function entriesPartial() {
  if (S.view !== 'entries' || !$('#elist')) return;
  $('#chips').innerHTML = chipsHTML();
  $('#elist').innerHTML = listHTML();
  $('#ecount').textContent = S.entLoaded ? t('countShown', filteredEntries().length) : '';
}

/* --- খুঁজুন --- */
function resultsHTML() {
  const q = S.sq.trim().toLowerCase();
  if (!MASTER.list.length) return `<p class="muted">${t('loadingTxt')}</p>`;
  if (!q) return `<p class="muted">${t('typeHint')}</p>`;
  const r = [];
  for (const c of MASTER.list) {
    if (c.id.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.mobile.includes(q)) { r.push(c); if (r.length >= 30) break; }
  }
  if (!r.length) return `<p class="muted">${t('noResult')}</p>`;
  return r.map(c => `<button class="res" data-act="pick" data-id="${esc(c.id)}"><b>${esc(c.id)}</b><span>${esc(c.name)}</span><small>${esc(c.mobile)}</small></button>`).join('');
}
function detailHTML() {
  if (!S.sel) return `<div class="panel center muted">${t('pickHint')}</div>`;
  const c = MASTER.map[S.sel]; if (!c) return '';
  const e = S.selEntry, role = S.user.role, id = esc(c.id);
  let h = `<div class="panel"><h2>${t('details')}</h2>
    <div class="kv"><span>${t('consumerId')}</span><b>${id}</b></div>
    <div class="kv"><span>${t('name')}</span><b>${esc(c.name)}</b></div>
    <div class="kv"><span>${t('curMobile')}</span><b>${esc(c.mobile)}</b></div>`;
  if (e === undefined) return h + `<p class="muted">${t('loadingTxt')}</p></div>`;
  const nv = (e && e.newMobile) || '';
  h += `<div class="kv"><span>${t('newMobile')}</span><b class="newm">${esc(nv || '—')}</b></div>`;
  if (e) h += `<div class="kv"><span>${t('status')}</span><b><span class="badge ${stCls(e.status)}">${esc(stLabel(e.status))}</span></b></div>
    <div class="kv"><span>${t('enteredBy')}</span><b>${esc(e.enteredByName || '—')}</b></div>`;
  if (role === 'agency' || role === 'meter_reader') {
    if (e) h += `<div class="note">🔒 ${t('lockedNote')}</div>`;
    else if (!S.form) h += `<button class="btn primary block" data-act="openForm">📱 ${t('newMobileBtn')}</button>`;
    else h += `<div class="form"><h3>${t('changeMobile')}</h3>
      <label class="l">${t('newMobile')}</label><input id="f_nm" class="inp" inputmode="numeric" maxlength="16" placeholder="9XXXXXXXXX">
      <label class="l">${t('confirmMobile')}</label><input id="f_nm2" class="inp" inputmode="numeric" maxlength="16" placeholder="9XXXXXXXXX">
      <div class="warn">⚠ ${t('warnOnce')}</div>
      <div class="row-end"><button class="btn" data-act="closeForm">${t('cancel')}</button><button class="btn primary" data-act="saveNew">${t('save')}</button></div></div>`;
  } else if (role === 'admin') {
    h += `<div class="acts"><button class="btn primary" data-act="editEntry" data-id="${id}">${e ? '✏️ ' + t('edit') : '➕ ' + t('setNew')}</button>` +
      (e ? `<button class="btn danger" data-act="delEntry" data-id="${id}">🗑 </button>` : '') + '</div>';
  } else if (role === 'officer') {
    h += e ? `<div class="acts"><button class="btn primary" data-act="statusEdit" data-id="${id}">🔁 ${t('changeStatus')}</button></div>`
           : `<div class="note">${t('noEntryNote')}</div>`;
  }
  return h + '</div>';
}
function searchHTML() {
  return `<div class="split"><section class="panel"><h2>🔍 ${t('tab_search')}</h2>
    <input id="sq" class="inp" inputmode="search" placeholder="${t('searchPh')}" value="${esc(S.sq)}" autocomplete="off">
    <div id="results" style="margin-top:10px">${resultsHTML()}</div></section>
    <section id="detail">${detailHTML()}</section></div>`;
}

/* --- ইউজার (এডমিন) --- */
function usersHTML() {
  let h = `<div class="bar"><h2 style="margin:0;flex:1;color:var(--blue);font-size:18px">👥 ${t('users')}</h2><button class="btn primary" data-act="addUser">➕ ${t('addUser')}</button></div>`;
  if (!S.usersLoaded) return h + `<div class="panel center muted">${t('loadingTxt')}</div>`;
  h += '<div class="grid">' + S.users.map(u => {
    const me = u.mobile === S.user.mobile, m = esc(u.mobile);
    return `<article class="card"><div class="card-h"><b class="cid">${esc(u.name)}${me ? ' (' + t('you') + ')' : ''}</b>
      <span class="badge ${u.active ? 'on' : 'off'}">${u.active ? t('active') : t('inactive')}</span></div>
      <div class="kv"><span>${t('mobile')}</span><b>${m}</b></div>
      <div class="kv"><span>${t('role')}</span><b><span class="badge role">${esc(t('role_' + u.role))}</span></b></div>
      <div class="kv"><span>${t('created')}</span><b>${esc(String(u.createdAt || '').slice(0, 10))}</b></div>
      <div class="acts"><button class="btn sm" data-act="editUser" data-m="${m}">✏️ ${t('edit')}</button>
      <button class="btn sm" data-act="resetPw" data-m="${m}">🔑 ${t('resetPw')}</button>
      ${me ? '' : `<button class="btn sm danger" data-act="delUser" data-m="${m}">🗑 ${t('delUser')}</button>`}</div></article>`;
  }).join('') + '</div>';
  return h;
}

/* --- রিপোর্ট (এডমিন) --- */
function reportHTML() {
  const r = S.report;
  let h = `<div class="panel"><h2>📊 ${t('report')}</h2><div class="bar">
    <label>${t('from')}<input type="date" id="r_from" class="inp" value="${esc(S.from)}"></label>
    <label>${t('to')}<input type="date" id="r_to" class="inp" value="${esc(S.to)}"></label>
    <button class="btn primary" data-act="runReport">${t('show')}</button><button class="btn" data-act="csvReport">⬇ CSV</button></div></div>`;
  if (!r) return h + `<div class="panel center muted">${t('loadingTxt')}</div>`;
  const T = r.totals;
  h += `<div class="sum"><div><b>${T.total}</b><span>${t('totalUpd')}</span></div><div><b>${T.rp}</b><span>${stLabel('Request Progress')}</span></div>
    <div><b>${T.sp}</b><span>${stLabel('Server Problem')}</span></div><div><b>${T.ap}</b><span>${stLabel('Approved')}</span></div>
    <div><b>${r.userCount}</b><span>${t('usersCount')}</span></div></div>`;
  h += `<div class="panel tw"><table><thead><tr><th class="n">#</th><th>${t('name')}</th><th>${t('mobile')}</th><th>${t('role')}</th><th>${t('status')}</th><th>${t('created')}</th>
    <th class="n">${t('total')}</th><th class="n">${stLabel('Request Progress')}</th><th class="n">${stLabel('Server Problem')}</th><th class="n">${stLabel('Approved')}</th><th>${t('last')}</th><th></th></tr></thead><tbody>` +
    r.rows.map((u, i) => `<tr><td class="n">${i + 1}</td><td>${esc(u.name)} ${u.deleted ? t('deletedUser') : ''}</td><td>${esc(u.mobile)}</td><td>${esc(u.role ? t('role_' + u.role) : '')}</td>
      <td><span class="badge ${u.active ? 'on' : 'off'}">${u.active ? t('active') : t('inactive')}</span></td><td>${esc(String(u.createdAt || '').slice(0, 10))}</td>
      <td class="n"><b>${u.total}</b></td><td class="n">${u.rp}</td><td class="n">${u.sp}</td><td class="n">${u.ap}</td><td>${esc(String(u.last || '').slice(0, 16))}</td>
      <td>${u.total ? `<button class="btn sm" data-act="viewUser" data-m="${esc(u.mobile)}">${t('view')}</button>` : ''}</td></tr>`).join('') +
    `</tbody><tfoot><tr><td></td><td colspan="5">${t('total')}</td><td class="n">${T.total}</td><td class="n">${T.rp}</td><td class="n">${T.sp}</td><td class="n">${T.ap}</td><td></td><td></td></tr></tfoot></table></div>`;
  return h;
}

/* --- অ্যাকাউন্ট --- */
function accountHTML() {
  const u = S.user;
  return `<div class="split"><section class="panel"><h2>👤 ${t('account')}</h2>
    <div class="kv"><span>${t('name')}</span><b>${esc(u.name)}</b></div>
    <div class="kv"><span>${t('mobile')}</span><b>${esc(u.mobile)}</b></div>
    <div class="kv"><span>${t('role')}</span><b>${esc(t('role_' + u.role))}</b></div></section>
    <section class="panel"><h2>🔑 ${t('changePw')}</h2>
    <label class="l">${t('curPw')}</label><input id="cp_o" class="inp" type="password" autocomplete="current-password">
    <label class="l">${t('newPw')}</label><input id="cp_n" class="inp" type="password" autocomplete="new-password">
    <label class="l">${t('newPw2')}</label><input id="cp_n2" class="inp" type="password" autocomplete="new-password">
    <button class="btn primary block" data-act="changePw">${t('changePw')}</button></section></div>`;
}

/* ---------- মডাল ---------- */
function modal(html) { $('#modal').innerHTML = `<div class="modal-bg" data-act="closeBg"><div class="modal">${html}</div></div>`; }
function closeModal() { $('#modal').innerHTML = ''; }
const statusOpts = cur => STATUSES.map(s => `<option value="${esc(s)}" ${s === cur ? 'selected' : ''}>${esc(stLabel(s))}</option>`).join('');
const kv = (k, v) => `<div class="kv"><span>${k}</span><b>${esc(v)}</b></div>`;
function consumerInfo(id, e) {
  const c = MASTER.map[id] || {};
  return kv(t('consumerId'), id) + kv(t('name'), c.name || (e && e.name) || '—') + kv(t('curMobile'), c.mobile || (e && e.mobile) || '—');
}
function openEntryModal(id) {
  const e = findEntry(id);
  modal(`<h3>${t('editEntry')}</h3>${consumerInfo(id, e)}
    <label class="l">${t('newMobile')}</label><input id="m_nm" class="inp" inputmode="numeric" maxlength="16" value="${esc(e ? e.newMobile : '')}">
    <label class="l">${t('status')}</label><select id="m_st" class="inp">${statusOpts(e ? e.status : 'Request Progress')}</select>
    <div class="row-end"><button class="btn" data-act="closeModal">${t('cancel')}</button><button class="btn primary" data-act="saveEntryModal" data-id="${esc(id)}">${t('save')}</button></div>`);
}
function openStatusModal(id) {
  const e = findEntry(id);
  modal(`<h3>${t('changeStatus')}</h3>${consumerInfo(id, e)}${kv(t('newMobile'), e ? e.newMobile : '—')}
    <label class="l">${t('status')}</label><select id="m_st" class="inp">${statusOpts(e ? e.status : 'Request Progress')}</select>
    <div class="row-end"><button class="btn" data-act="closeModal">${t('cancel')}</button><button class="btn primary" data-act="saveStatusModal" data-id="${esc(id)}">${t('save')}</button></div>`);
}
function openUserModal(mob) {
  const u = mob ? S.users.find(x => x.mobile === mob) : null, self = u && u.mobile === S.user.mobile;
  modal(`<h3>${u ? t('editUser') : t('addUser')}</h3>
    <label class="l">${t('name')}</label><input id="u_name" class="inp" value="${esc(u ? u.name : '')}">
    <label class="l">${t('mobile')}</label><input id="u_mob" class="inp" inputmode="numeric" maxlength="16" value="${esc(u ? u.mobile : '')}" ${self ? 'disabled' : ''}>
    <label class="l">${t('role')}</label><select id="u_role" class="inp" ${self ? 'disabled' : ''}>${ROLES.map(r => `<option value="${r}" ${u && u.role === r ? 'selected' : ''}>${esc(t('role_' + r))}</option>`).join('')}</select>
    <label class="chk"><input type="checkbox" id="u_act" ${!u || u.active ? 'checked' : ''} ${self ? 'disabled' : ''}> ${t('activeLbl')}</label>
    <label class="l">${u ? t('pwKeep') : t('pwReq')}</label><input id="u_pw" class="inp" type="text" autocomplete="off">
    ${u && !self ? `<p class="muted">${t('mobileChangeNote')}</p>` : ''}
    <div class="row-end"><button class="btn" data-act="closeModal">${t('cancel')}</button><button class="btn primary" data-act="saveUserModal" data-m="${esc(u ? u.mobile : '')}">${t('save')}</button></div>`);
}
function openResetModal(mob) {
  const u = S.users.find(x => x.mobile === mob);
  modal(`<h3>🔑 ${t('resetPw')}</h3>${kv(t('name'), u ? u.name : '')}${kv(t('mobile'), mob)}
    <label class="l">${t('newPassword')} (${t('pwReq')})</label><input id="rp_pw" class="inp" type="text" autocomplete="off">
    <div class="row-end"><button class="btn" data-act="closeModal">${t('cancel')}</button><button class="btn primary" data-act="saveResetModal" data-m="${esc(mob)}">${t('save')}</button></div>`);
}

/* ---------- অ্যাকশন ---------- */
async function afterEntryChange() {
  await loadEntries(); entriesPartial();
  if (S.view === 'search' && S.sel) { await loadSel(); if ($('#detail')) $('#detail').innerHTML = detailHTML(); }
}
function downloadCSV(name, rows) {
  const csv = '\ufeff' + rows.map(r => r.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function runReport() {
  S.from = ($('#r_from') || {}).value || S.from; S.to = ($('#r_to') || {}).value || S.to;
  try { S.report = await api('report', { from: S.from, to: S.to }); } catch (e) { toast(e.message, true); }
  if (S.view === 'report') renderMain();
}
const A = {
  lang() { LANG = LANG === 'bn' ? 'en' : 'bn'; localStorage.setItem('lang', LANG); render(); },
  logout() { logout(false); },
  login(d, b) {
    const m = normMobile(($('#lg_m') || {}).value), p = ($('#lg_p') || {}).value || '';
    const err = $('#lg_err'); err.textContent = '';
    if (!m || !p) { err.textContent = t('enterMobilePw'); return; }
    busy(b, async () => {
      try {
        const r = await api('login', { mobile: m, password: p });
        setSession(r.token, r.user); S.view = 'entries'; S.chip = 'all'; S.q = ''; S.uf = '';
        render(); loadMaster(); await loadEntries(); entriesPartial();
      } catch (e) { err.textContent = e.message; }
    });
  },
  async tab(d) {
    S.view = d.v; S.form = false; render();
    if (d.v === 'entries') { await loadEntries(); entriesPartial(); }
    if (d.v === 'users') { await loadUsers(); if (S.view === 'users') renderMain(); }
    if (d.v === 'report') { await runReport(); }
  },
  chip(d) { S.chip = d.v; entriesPartial(); },
  refresh(d, b) { busy(b, async () => { await Promise.all([loadMaster(), loadEntries()]); entriesPartial(); }); },
  viewUser(d) { S.uf = d.m; S.chip = 'all'; S.q = ''; S.view = 'entries'; render(); loadEntries().then(entriesPartial); },
  clearUf() { S.uf = ''; renderMain(); },
  async pick(d) {
    S.sel = d.id; S.form = false; S.selEntry = undefined; $('#detail').innerHTML = detailHTML();
    $('#detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
    await loadSel(); if (S.sel === d.id && $('#detail')) $('#detail').innerHTML = detailHTML();
  },
  openForm() { S.form = true; $('#detail').innerHTML = detailHTML(); const f = $('#f_nm'); if (f) f.focus(); },
  closeForm() { S.form = false; $('#detail').innerHTML = detailHTML(); },
  saveNew(d, b) {
    const c = MASTER.map[S.sel]; if (!c) return;
    const nm = normMobile($('#f_nm').value), n2 = normMobile($('#f_nm2').value);
    if (!validMobile(nm)) return toast(t('errInvalid'), true);
    if (nm !== n2) return toast(t('errMismatch'), true);
    if (nm === normMobile(c.mobile)) return toast(t('errSame'), true);
    if (!confirm(t('confirmSave', nm))) return;
    busy(b, async () => {
      await api('saveEntry', { consumerId: c.id, newMobile: nm });
      c.newMobile = nm; S.form = false; toast(t('saved'));
      await loadEntries(); await loadSel(); $('#detail').innerHTML = detailHTML();
    });
  },
  editEntry(d) { openEntryModal(d.id); },
  statusEdit(d) { openStatusModal(d.id); },
  closeModal() { closeModal(); },
  closeBg(d, b, e) { if (e.target === b) closeModal(); },
  saveEntryModal(d, b) {
    const c = MASTER.map[d.id] || {}, nm = normMobile($('#m_nm').value), st = $('#m_st').value;
    if (!validMobile(nm)) return toast(t('errInvalid'), true);
    if (c.mobile && nm === normMobile(c.mobile)) return toast(t('errSame'), true);
    busy(b, async () => {
      await api('adminSaveEntry', { consumerId: d.id, newMobile: nm, status: st });
      if (c.id) c.newMobile = nm;
      closeModal(); toast(t('saved')); await afterEntryChange();
    });
  },
  saveStatusModal(d, b) {
    const st = $('#m_st').value;
    busy(b, async () => {
      await api('setStatus', { consumerId: d.id, status: st });
      closeModal(); toast(t('statusUpdated')); await afterEntryChange();
    });
  },
  delEntry(d, b) {
    if (!confirm(t('delConfirm'))) return;
    busy(b, async () => {
      await api('deleteEntry', { consumerId: d.id });
      if (MASTER.map[d.id]) MASTER.map[d.id].newMobile = '';
      toast(t('deleted')); await afterEntryChange();
    });
  },
  addUser() { openUserModal(''); },
  editUser(d) { openUserModal(d.m); },
  resetPw(d) { openResetModal(d.m); },
  saveUserModal(d, b) {
    const name = $('#u_name').value.trim(), mob = normMobile($('#u_mob').value);
    if (!name) return toast(t('nameReq'), true);
    if (!d.m && !validMobile(mob) || d.m && !$('#u_mob').disabled && !validMobile(mob)) return toast(t('invalidMobile'), true);
    busy(b, async () => {
      await api('saveUser', { originalMobile: d.m, mobile: $('#u_mob').disabled ? d.m : mob, name, role: $('#u_role').value, active: $('#u_act').checked, password: $('#u_pw').value });
      closeModal(); toast(t('userSaved')); await loadUsers();
      const me = S.users.find(u => u.mobile === S.user.mobile);
      if (me && me.name !== S.user.name) { setSession(S.token, Object.assign({}, S.user, { name: me.name })); render(); } else renderMain();
    });
  },
  saveResetModal(d, b) {
    busy(b, async () => {
      const r = await api('resetPassword', { mobile: d.m, newPassword: $('#rp_pw').value });
      if (r.token) { S.token = r.token; localStorage.setItem('token', r.token); }
      closeModal(); toast(t('pwResetDone'));
    });
  },
  delUser(d, b) {
    const u = S.users.find(x => x.mobile === d.m);
    if (!confirm(t('delUserConfirm', u ? u.name : d.m))) return;
    busy(b, async () => { await api('deleteUser', { mobile: d.m }); toast(t('userDeleted')); await loadUsers(); renderMain(); });
  },
  runReport(d, b) { busy(b, runReport); },
  csvReport() {
    const r = S.report; if (!r) return;
    const head = [t('name'), t('mobile'), t('role'), t('status'), t('created'), t('total'), stLabel('Request Progress'), stLabel('Server Problem'), stLabel('Approved'), t('last')];
    const rows = r.rows.map(u => [u.name, u.mobile, u.role ? t('role_' + u.role) : '', u.active ? t('active') : t('inactive'), u.createdAt, u.total, u.rp, u.sp, u.ap, u.last]);
    rows.push(['', '', '', '', t('total'), r.totals.total, r.totals.rp, r.totals.sp, r.totals.ap, '']);
    downloadCSV('user-report-' + new Date().toISOString().slice(0, 10) + '.csv', [head].concat(rows));
  },
  changePw(d, b) {
    const o = $('#cp_o').value, n = $('#cp_n').value, n2 = $('#cp_n2').value;
    if (n.length < 6) return toast(t('pwShort'), true);
    if (n !== n2) return toast(t('pwMismatch'), true);
    busy(b, async () => {
      const r = await api('changePassword', { oldPassword: o, newPassword: n });
      S.token = r.token; localStorage.setItem('token', r.token);
      ['#cp_o', '#cp_n', '#cp_n2'].forEach(s => { $(s).value = ''; }); toast(t('pwChanged'));
    });
  }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const f = A[b.dataset.act]; if (f) f(b.dataset, b, e);
});
document.addEventListener('input', e => {
  const id = e.target.id;
  if (id === 'sq') { S.sq = e.target.value; $('#results').innerHTML = resultsHTML(); }
  else if (id === 'eq') { S.q = e.target.value; entriesPartial(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.target.id === 'lg_m' || e.target.id === 'lg_p')) A.login({}, $('[data-act="login"]'));
});

/* ---------- অটো রিফ্রেশ ---------- */
async function refreshData() {
  if (!S.user || document.hidden) return;
  await loadMaster();
  if (S.view === 'entries') { await loadEntries(); entriesPartial(); }
}
setInterval(refreshData, CONFIG.REFRESH_MS);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshData(); });

/* ---------- শুরু ---------- */
async function boot() {
  render();
  if (S.token && S.user) {
    loadMaster();
    try { const r = await api('me'); setSession(S.token, r.user); } catch (e) { return; }
    render(); await loadEntries(); entriesPartial();
  }
}
boot();