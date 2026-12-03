/* ===== কনফিগ ===== */
const CONFIG = {
  CSV_URL: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQiiIF--V0XK3F4_6m8VWC3v2KbxtRqJiuhFVQT7R6YVsqcuY6aK-_4QWPQYAdRBCL3H6fGRsxW_mLd/pub?gid=0&single=true&output=csv',
  API_URL: 'https://script.google.com/macros/s/AKfycbyteNfygnkPD-Ak5WHQpnVfQxeEE9FbhqP5UHntGxe0pvAfLnwqxiWjWizpQ7F33kcoEA/exec',
  REFRESH_MS: 120000 // প্রতি ২ মিনিটে অটো রিফ্রেশ
};
const STATUSES = ['Request Progress', 'Approved', 'Server Problem'];
const ST_CLASS = { 'Request Progress': 'st-0', 'Approved': 'st-1', 'Server Problem': 'st-2' };
const ROLE_BN = { admin: 'এডমিন', officer: 'অফিসার', agency: 'এজেন্সি', meter_reader: 'মিটার রিডার' };
const ROLE_DASH = { admin: 'এডমিন ড্যাশবোর্ড', officer: 'অফিসার ড্যাশবোর্ড', agency: 'এজেন্সি ড্যাশবোর্ড', meter_reader: 'মিটার রিডার ড্যাশবোর্ড' };

const S = {
  token: localStorage.getItem('token'), user: null,
  master: [], masterMap: new Map(), loadedAt: null,
  view: 'home', menu: false,
  query: '', selected: null, entryInfo: undefined, showForm: false,
  entries: null, users: null, filter: '', eq: ''
};

/* ===== ছোট হেল্পার ===== */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(msg, type = 'ok') {
  const t = $('#toast'); t.textContent = msg; t.className = 'show ' + type;
  clearTimeout(toast.t); toast.t = setTimeout(() => t.className = '', 3800);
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
      if (S.view === 'home') { renderResults(); renderDetail(); }
      if (S.view === 'entries' && S.entries) await loadEntries(true);
      updateFooter();
    }
    if (manual) toast('ডেটা আপডেট হয়েছে');
  } catch (e) { if (manual) toast('ডেটা আপডেট করা যায়নি', 'err'); }
}

/* ===== রেন্ডার ===== */
function render() {
  if (!S.user) { $('#app').innerHTML = loginView(); return; }
  $('#app').innerHTML = headerHTML() + '<main>' + viewHTML() + '</main>' +
    `<footer>মাস্টার ডেটা সোর্স: Google Sheet 📗 <span id="upd"></span> <button data-act="refresh" title="রিফ্রেশ">🔄</button></footer>`;
  updateFooter();
  if (S.view === 'home') bindHome();
  if (S.view === 'entries') renderEntries();
  if (S.view === 'users') renderUsers();
}
function updateFooter() {
  const el = $('#upd');
  if (el && S.loadedAt) el.textContent = '• আপডেট: ' + S.loadedAt.toLocaleTimeString('bn-IN', { hour: '2-digit', minute: '2-digit' });
}
function loginView() {
  return `<div class="login"><div style="font-size:54px">📱</div><h1>মোবাইল নং আপডেট</h1>
  <div class="muted">লগইন করুন</div>
  <form id="lf"><label>মোবাইল নং</label><input id="lm" inputmode="numeric" placeholder="98XXXXXXXX (১০ ডিজিট)" autocomplete="username">
  <label>পাসওয়ার্ড</label><input id="lp" type="password" autocomplete="current-password">
  <button class="btn">লগইন</button></form>
  <p class="muted">পাসওয়ার্ড ভুলে গেলে এডমিনের সাথে যোগাযোগ করুন</p></div>`;
}
function menuItems() {
  const a = [['home', '🔍 গ্রাহক অনুসন্ধান'], ['entries', isAll() ? '📋 সব এন্ট্রি' : '📋 আমার এন্ট্রি']];
  if (S.user.role === 'admin') a.push(['users', '👥 ইউজার ব্যবস্থাপনা']);
  a.push(['password', '🔑 পাসওয়ার্ড পরিবর্তন']);
  return a;
}
function headerHTML() {
  const u = S.user;
  return `<header><button class="ib" data-act="menu">☰</button>
  <div class="ht"><div class="t1">মোবাইল নং আপডেট</div><div class="t2">${ROLE_DASH[u.role]}</div></div>
  <button class="ib" data-act="menu">👤</button></header>
  <div class="ov ${S.menu ? 'on' : ''}" data-act="menu"></div>
  <nav class="drawer ${S.menu ? 'on' : ''}"><div class="dh"><b>${esc(u.name)}</b><div>${esc(u.mobile)} • ${ROLE_BN[u.role]}</div></div>
  ${menuItems().map(([v, t]) => `<button class="${S.view === v ? 'on' : ''}" data-act="view" data-id="${v}">${t}</button>`).join('')}
  <button data-act="logout">🚪 লগআউট</button></nav>`;
}
function viewHTML() {
  if (S.view === 'entries') return entriesView();
  if (S.view === 'users') return usersView();
  if (S.view === 'password') return passwordView();
  return `<h2 class="sec">গ্রাহক অনুসন্ধান করুন (Search Consumer)</h2>
  <div class="search"><input id="q" inputmode="numeric" placeholder="কনজিউমার আইডি লিখুন (Consumer ID)..." value="${esc(S.query)}" autocomplete="off"><span class="ico">🔍</span></div>
  <div id="results"></div><div id="detail"></div>`;
}
function setView(v) {
  S.view = v; S.menu = false; render();
  if (v === 'entries') loadEntries();
  if (v === 'users') loadUsers();
}

/* ===== হোম: সার্চ ও বিস্তারিত ===== */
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
  if (!S.master.length) { box.innerHTML = '<p class="muted">ডেটা লোড হচ্ছে...</p>'; return; }
  const q = normDigits(S.query);
  let list = S.master.filter(m => m.id.includes(q));
  list.sort((a, b) => (b.id === q) - (a.id === q) || a.id.localeCompare(b.id));
  const total = list.length; list = list.slice(0, 30);
  box.innerHTML = total ? list.map(m => `<div class="item" data-act="pick" data-id="${esc(m.id)}"><div><b>${esc(m.id)}</b><br><small>${esc(m.name)}</small></div><span>›</span></div>`).join('') +
    (total > 30 ? `<p class="muted">আরও ${total - 30}টি আছে, আইডি আরও লিখুন</p>` : '') : '<p class="muted">কোনো গ্রাহক পাওয়া যায়নি</p>';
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
  let html = `<div class="card"><button class="link" data-act="back">← তালিকায় ফিরুন</button>
  <h3>গ্রাহকের তথ্য (Consumer Details)</h3>
  <p>কনজিউমার আইডি (Consumer ID): <b>${esc(m.id)}</b></p>
  <p>নাম (Name): <b>${esc(m.name)}</b></p>
  <p>মোবাইল নং (Mobile No.): <b>${esc(m.mobile || '—')}</b></p>`;
  if (e === undefined) html += '<p class="muted">তথ্য যাচাই হচ্ছে...</p>';
  else if (e && e.exists) {
    html += `<hr><p>নতুন মোবাইল নং: <b>${esc(e.newMobile || 'গোপন')}</b></p>
    <p>স্ট্যাটাস: ${badge(e.status)}</p>`;
    if (e.enteredByName) html += `<p class="muted">এন্ট্রি করেছেন: ${esc(e.enteredByName)} • ${esc(e.enteredAt)}</p>`;
    if (!e.mine && canEnter()) html += '<p class="warn">এই গ্রাহকের নতুন নম্বর আগেই জমা হয়েছে।</p>';
    else if (canEnter()) html += '<p class="warn">⚠ একবার সংরক্ষণ করলে এডমিন ছাড়া এটি আর পরিবর্তন করা যাবে না।</p>';
  } else if (e && canEnter() && !S.showForm)
    html += `<button class="btn" data-act="showForm">📲 নতুন মোবাইল নং সংযোগ</button>`;
  if (S.user.role === 'admin' && e !== undefined)
    html += `<button class="btn" style="background:#7c3aed" data-act="adminEdit" data-id="${esc(m.id)}">🛠 এডমিন: নম্বর/স্ট্যাটাস সেট করুন</button>`;
  html += '</div>';
  if (S.showForm && e && !e.exists && canEnter()) html += `<div class="card form">
    <h3>মোবাইল নম্বর পরিবর্তন করুন</h3>
    <p>বর্তমান মোবাইল নম্বর: <b>${esc(m.mobile || '—')}</b></p>
    <input id="nm1" inputmode="numeric" maxlength="14" placeholder="নতুন মোবাইল নম্বর দিন (Enter New Mobile No.)">
    <input id="nm2" inputmode="numeric" maxlength="14" placeholder="নতুন মোবাইল নম্বরটি নিশ্চিত করুন (Confirm New Mobile No.)">
    <div class="warn">⚠ একবার সংরক্ষণ করলে এডমিন ছাড়া এটি আর পরিবর্তন করা যাবে না।</div>
    <div class="btns"><button class="btn g" data-act="saveNew">সংরক্ষণ করুন (Save)</button>
    <button class="btn r" data-act="cancelForm">বাতিল করুন (Cancel)</button></div></div>`;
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

/* ===== এন্ট্রি তালিকা ===== */
async function loadEntries(quiet) {
  try { S.entries = (await api('listEntries', {}, quiet)).entries; } catch (e) { toast(e.message, 'err'); }
  if (S.view === 'entries') renderEntries();
}
function entriesView() {
  return `<h2 class="sec">${isAll() ? 'সব এন্ট্রি' : 'আমার এন্ট্রি'}</h2>
  <input id="eq" placeholder="আইডি / নাম / মোবাইল দিয়ে খুঁজুন" value="${esc(S.eq)}">
  <div class="chips">${['', ...STATUSES].map(s => `<button class="chip ${S.filter === s ? 'on' : ''}" data-act="filter" data-id="${esc(s)}">${s || 'সব'}</button>`).join('')}</div>
  <div id="elist"><p class="muted">লোড হচ্ছে...</p></div>`;
}
function renderEntries() {
  const box = $('#elist'); if (!box) return;
  const eq = $('#eq'); if (eq && !eq.dataset.b) { eq.dataset.b = 1; eq.addEventListener('input', e => { S.eq = e.target.value.trim(); renderEntries(); }); }
  document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.id === S.filter));
  if (!S.entries) { box.innerHTML = '<p class="muted">লোড হচ্ছে...</p>'; return; }
  const q = S.eq.toLowerCase();
  const list = S.entries.filter(e => (!S.filter || e.status === S.filter) && (!q ||
    (e.consumerId + ' ' + e.newMobile + ' ' + e.enteredByName + ' ' + ((S.masterMap.get(e.consumerId) || {}).name || '')).toLowerCase().includes(q)))
    .slice().reverse();
  box.innerHTML = `<p class="muted">মোট: ${list.length}টি</p>` + (list.map(e => {
    const m = S.masterMap.get(e.consumerId) || {};
    return `<div class="card"><div class="row"><b>${esc(e.consumerId)}</b>${badge(e.status)}</div>
    <p>${esc(m.name || '')}</p>
    <p class="muted">পুরনো: ${esc(m.mobile || '—')} → নতুন: <b style="color:#111">${esc(e.newMobile)}</b></p>
    ${isAll() ? `<p class="muted">এন্ট্রি: ${esc(e.enteredByName)} (${ROLE_BN[e.role] || ''}) • ${esc(e.enteredAt)}</p>` : `<p class="muted">${esc(e.enteredAt)}</p>`}
    ${S.user.role === 'admin' ? `<button class="btn s" data-act="adminEdit" data-id="${esc(e.consumerId)}">✏ এডিট / স্ট্যাটাস</button>
    <button class="btn s r" data-act="delEntry" data-id="${esc(e.consumerId)}">🗑 ডিলিট</button>` : ''}</div>`;
  }).join('') || '<p class="muted">কোনো এন্ট্রি নেই</p>');
}

/* ===== এডমিন: এন্ট্রি এডিট ===== */
function adminEdit(cid) {
  const m = S.masterMap.get(cid) || {};
  const e = (S.entries || []).find(x => x.consumerId === cid) || (S.entryInfo && S.selected === cid && S.entryInfo.exists ? S.entryInfo : null) || {};
  modal(`<h3>এন্ট্রি সেট / এডিট</h3><p>আইডি: <b>${esc(cid)}</b> — ${esc(m.name || '')}</p>
  <p class="muted">বর্তমান নম্বর: ${esc(m.mobile || '—')}</p>
  <label>নতুন মোবাইল নং</label><input id="am" inputmode="numeric" value="${esc(e.newMobile || '')}">
  <label>স্ট্যাটাস</label><select id="as">${STATUSES.map(s => `<option ${s === (e.status || 'Request Progress') ? 'selected' : ''}>${s}</option>`).join('')}</select>
  <div class="btns"><button class="btn g" data-act="adminSave" data-id="${esc(cid)}">সংরক্ষণ</button><button class="btn r" data-act="closeModal">বাতিল</button></div>`);
}
async function adminSave(cid) {
  const nm = normMobile($('#am').value);
  if (!validMobile(nm)) return toast('সঠিক ১০ ডিজিটের মোবাইল নং দিন', 'err');
  try {
    await api('adminSaveEntry', { consumerId: cid, newMobile: nm, status: $('#as').value });
    closeModal(); toast('আপডেট হয়েছে ✔');
    S.entries = null;
    if (S.view === 'entries') await loadEntries();
    if (S.view === 'home' && S.selected === cid) { S.entryInfo = await api('getEntry', { consumerId: cid }, true); renderDetail(); }
  } catch (e) { toast(e.message, 'err'); }
}
async function delEntry(cid) {
  if (!confirm(`${cid} এর এন্ট্রি ডিলিট করবেন? Sheet-এর 'New Mobile no' ঘরও খালি হবে।`)) return;
  try { await api('deleteEntry', { consumerId: cid }); toast('ডিলিট হয়েছে'); await loadEntries(); } catch (e) { toast(e.message, 'err'); }
}

/* ===== এডমিন: ইউজার ===== */
async function loadUsers() {
  try { S.users = (await api('listUsers')).users; } catch (e) { toast(e.message, 'err'); }
  if (S.view === 'users') renderUsers();
}
function usersView() {
  return `<div class="row"><h2 class="sec">ইউজার ব্যবস্থাপনা</h2><button class="btn s g" data-act="addUser">＋ নতুন ইউজার</button></div>
  <input id="uq" placeholder="নাম বা মোবাইল দিয়ে খুঁজুন"><div id="ulist"></div>`;
}
function renderUsers() {
  const box = $('#ulist'); if (!box) return;
  const uq = $('#uq'); if (uq && !uq.dataset.b) { uq.dataset.b = 1; uq.addEventListener('input', renderUsers); }
  if (!S.users) { box.innerHTML = '<p class="muted">লোড হচ্ছে...</p>'; return; }
  const q = (uq ? uq.value : '').toLowerCase();
  box.innerHTML = S.users.filter(u => (u.name + u.mobile).toLowerCase().includes(q)).map(u => `<div class="card">
  <div class="row"><b>${esc(u.name)}</b><span class="badge ${u.active ? 'st-1' : 'st-2'}">${u.active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}</span></div>
  <p class="muted">${esc(u.mobile)} • ${ROLE_BN[u.role]}</p>
  <button class="btn s" data-act="editUser" data-id="${esc(u.mobile)}">✏ এডিট</button>
  <button class="btn s" style="background:#d97706" data-act="resetPw" data-id="${esc(u.mobile)}">🔑 নতুন পাসওয়ার্ড</button>
  ${u.mobile !== S.user.mobile ? `<button class="btn s r" data-act="delUser" data-id="${esc(u.mobile)}">🗑 ডিলিট</button>` : ''}</div>`).join('');
}
function userModal(u) {
  const n = !u;
  modal(`<h3>${n ? 'নতুন ইউজার' : 'ইউজার এডিট'}</h3>
  <label>নাম</label><input id="fn" value="${esc(u ? u.name : '')}">
  <label>মোবাইল নং (১০ ডিজিট)</label><input id="fm" inputmode="numeric" placeholder="98XXXXXXXX" value="${esc(u ? u.mobile : '')}" ${n ? '' : 'disabled'}>
  <label>রোল</label><select id="fr">${Object.keys(ROLE_BN).map(r => `<option value="${r}" ${u && u.role === r ? 'selected' : ''}>${ROLE_BN[r]}</option>`).join('')}</select>
  ${n ? '<label>পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)</label><input id="fp" type="text">' : ''}
  <label>স্ট্যাটাস</label><select id="fa"><option value="1">সক্রিয়</option><option value="0" ${u && !u.active ? 'selected' : ''}>নিষ্ক্রিয়</option></select>
  <div class="btns"><button class="btn g" data-act="saveUser" data-id="${n ? 'new' : 'edit'}">সংরক্ষণ</button><button class="btn r" data-act="closeModal">বাতিল</button></div>`);
}
async function saveUser(mode) {
  const p = { isNew: mode === 'new', name: $('#fn').value, mobile: $('#fm').value, role: $('#fr').value, active: $('#fa').value === '1' };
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
  return `<h2 class="sec">পাসওয়ার্ড পরিবর্তন</h2><div class="card">
  <label>পুরনো পাসওয়ার্ড</label><input id="p0" type="password">
  <label>নতুন পাসওয়ার্ড</label><input id="p1" type="password">
  <label>নতুন পাসওয়ার্ড (আবার)</label><input id="p2" type="password">
  <button class="btn g" data-act="changePw">পরিবর্তন করুন</button></div>`;
}
async function changePw() {
  if ($('#p1').value !== $('#p2').value) return toast('নতুন পাসওয়ার্ড দুটি মিলছে না', 'err');
  try {
    const r = await api('changePassword', { oldPassword: $('#p0').value, newPassword: $('#p1').value });
    S.token = r.token; localStorage.setItem('token', r.token);
    toast('পাসওয়ার্ড পরিবর্তন হয়েছে ✔'); setView('home');
  } catch (e) { toast(e.message, 'err'); }
}

/* ===== মডাল / লগইন / লগআউট ===== */
function modal(html) { $('#modal').innerHTML = `<div class="mb" data-act="closeModal"></div><div class="mc">${html}</div>`; }
function closeModal() { $('#modal').innerHTML = ''; }
function doLogout(silent) {
  S.token = null; S.user = null; S.entries = null; S.users = null; S.selected = null; S.query = ''; S.view = 'home'; S.menu = false;
  localStorage.removeItem('token'); closeModal(); render();
}

/* ===== ইভেন্ট ===== */
document.addEventListener('submit', async e => {
  if (e.target.id !== 'lf') return;
  e.preventDefault();
  try {
    const r = await api('login', { mobile: $('#lm').value, password: $('#lp').value });
    S.token = r.token; S.user = r.user; localStorage.setItem('token', r.token);
    S.view = 'home'; render();
  } catch (err) { toast(err.message, 'err'); }
});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const id = el.dataset.id;
  const H = {
    menu: () => { S.menu = !S.menu; render(); },
    view: () => setView(id),
    logout: () => doLogout(),
    refresh: () => autoRefresh(true),
    pick: () => pick(id),
    back: () => { S.selected = null; S.showForm = false; S.entryInfo = undefined; renderResults(); renderDetail(); },
    showForm: () => { S.showForm = true; renderDetail(); },
    cancelForm: () => { S.showForm = false; renderDetail(); },
    saveNew, filter: () => { S.filter = id; renderEntries(); },
    adminEdit: () => adminEdit(id), adminSave: () => adminSave(id), delEntry: () => delEntry(id),
    addUser: () => userModal(null),
    editUser: () => userModal(S.users.find(u => u.mobile === id)),
    saveUser: () => saveUser(id), resetPw: () => resetPw(id), delUser: () => delUser(id),
    changePw, closeModal
  };
  if (H[el.dataset.act]) H[el.dataset.act]();
});

/* ===== শুরু ===== */
(async function boot() {
  loadMaster().then(() => { if (S.user && S.view === 'home') { renderResults(); renderDetail(); } updateFooter(); })
    .catch(() => toast('গ্রাহক ডেটা লোড করা যায়নি', 'err'));
  if (S.token) {
    try { S.user = (await api('me')).user; } catch (e) { S.token = null; localStorage.removeItem('token'); }
  }
  render();
  setInterval(() => autoRefresh(), CONFIG.REFRESH_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) autoRefresh(); });
})();