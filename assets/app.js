/* MYFutureJobs Caseworker mobile – Recruitment & PAPD demo.
   Plain JavaScript, no build step: open index.html straight from disk. */
(function () {
  'use strict';

  const D = window.MFJ_DATA;
  const DB_KEY = 'mfj-recruitment-mobile-db-v3';
  const SESSION_KEY = 'mfj-recruitment-mobile-session';

  // ---------- State ----------
  let db = loadDb();
  let session = loadSession();
  const ui = {
    query: '', filter: 'all', sort: 'ageing', slaOnly: false, selected: new Set(), supOfficer: 'all',
    alertFilter: 'All', candSel: {}, checklist: {}, reportMonth: '2026-11', jsTab: 'all', jsQuery: '', cat: 'all', rkQuery: '', rkFilter: 'all', nzQuery: '', nzFilter: 'all',
  };
  let lastRoute = '';

  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch { /* fall back to fresh data */ }
    return D.seed();
  }
  function save() { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
  function loadSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
  }
  function saveSession() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    if (session) (session.keep ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session));
  }

  // ---------- Helpers ----------
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const d = (iso) => new Date(iso);
  const fmtDate = (iso) => (iso ? `${d(iso).getDate()} ${MONTHS[d(iso).getMonth()]} ${d(iso).getFullYear()}` : '—');
  const fmtDM = (iso) => (iso ? `${d(iso).getDate()} ${MONTHS[d(iso).getMonth()]}` : '—');
  const fmtTime = (iso) => {
    const t = d(iso); const h = t.getHours();
    return `${h % 12 || 12}:${String(t.getMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  };
  const fmtDT = (iso) => (iso ? `${fmtDate(iso)}, ${fmtTime(iso)}` : '—');
  const sameDay = (a, b) => a.toDateString() === b.toDateString();
  const nowISO = () => {
    const t = new Date(); const p = (n) => String(n).padStart(2, '0');
    return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}T${p(t.getHours())}:${p(t.getMinutes())}`;
  };
  const rm = (n) => `RM ${Number(n).toLocaleString('en-MY')}`;
  const maskIC = (ic) => `IC ••••••••${String(ic).slice(-4)}`;
  const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Selamat pagi' : h < 15 ? 'Selamat tengah hari' : h < 19 ? 'Selamat petang' : 'Selamat malam'; };

  function icon(name, size = 20, extra = '') {
    const P = {
      home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
      folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
      bell: '<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
      back: '<path d="m15 5-7 7 7 7"/>',
      chev: '<path d="m9 6 6 6-6 6"/>',
      down: '<path d="m6 9 6 6 6-6"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      filter: '<path d="M4 5h16l-6 7.5V19l-4 2v-8.5z"/>',
      sla: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.2v.3"/>',
      form: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',
      case: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18"/>',
      people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
      papd: '<circle cx="12" cy="9" r="5"/><path d="m8.6 13-1.6 8 5-2.6 5 2.6-1.6-8"/>',
      check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
      ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
      no: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
      calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
      upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
      send: '<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4z"/>',
      shuffle: '<path d="M16 4h4v4M4 20 20 4M20 16v4h-4M15 15l5 5M4 4l5 5"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
      help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.4"/>',
      download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.4"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      reset: '<path d="M4 4v6h6"/><path d="M5.5 15a8 8 0 1 0 1-8.5L4 10"/>',
      file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
      chart: '<path d="M5 20V11M11 20V5M17 20v-7M3 20h18"/>',
      target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${P[name] || ''}</svg>`;
  }

  // ---------- Who is signed in ----------
  const me = () => D.USERS.find((u) => u.id === session?.user);
  const access = () => me()?.access.find((a) => a.dept === session.dept);
  const role = () => access()?.role;
  const deptLabel = (dept) => (dept === 'papd' ? 'PAPD' : 'Recruitment');
  const officer = (id) => D.OFFICERS[id] || { name: id, short: id, initials: '?' };
  const papdOfficer = (id) => D.PAPD_OFFICERS[id] || { name: '—', initials: '?' };
  const userByName = (name) => D.USERS.find((u) => u.name === name);

  // ---------- Recruitment rules ----------
  const slaOf = (c) => D.SLA[c.category] ?? 15;
  const slaRunning = (c) => !['Closed', 'Sent to PAPD', 'PAPD result returned'].includes(c.status);
  const pastSla = (c) => slaRunning(c) && c.ageing > slaOf(c);
  const isOpen = (c) => c.status !== 'Closed';
  const proofCount = (c) => (c.interviews || []).filter((i) => i.proof).reduce((s, i) => s + i.candidates.length, 0);
  const hiredCount = (c) => (c.candidates || []).filter((x) => x.result === 'Hired').length + 0;
  function recCases() {
    const r = role();
    if (r === 'ro') return db.cases.filter((c) => c.officer === session.user);
    if (r === 'sup') return db.cases.filter((c) => c.state === 'Selangor');
    return [];
  }
  const caseById = (id) => db.cases.find((c) => c.id === id);
  const canOpenCase = (c) => !!c && recCases().includes(c);
  const isHandling = (c) => role() === 'ro' && c.officer === session.user;

  const STATUS_TONE = {
    New: 'blue', 'In progress': '', 'Waiting for interview result': 'amber', 'Waiting for HOR / BAT': 'amber', 'Waiting for endorsement': 'amber',
    'Returned to employer': 'red', 'Sent to PAPD': 'green', 'PAPD result returned': 'blue', Closed: '',
  };
  const pill = (text, tone = '') => `<span class="pill${tone ? ` pill--${tone}` : ''}">${esc(text)}</span>`;
  const statusPill = (s) => pill(s, STATUS_TONE[s] ?? '');

  // ---------- PAPD rules ----------
  const STAGE_TONE = { 'To recommend': 'blue', 'To certify': 'amber', 'Letter issued': 'green', Exempt: '' };
  const papdById = (id) => db.papd.find((p) => p.id === id);
  const pastTarget = (p) => ['To recommend', 'To certify'].includes(p.stage) && p.workingDays > D.RULES.papdTargetDays;
  function papdCases() {
    const r = role();
    if (r === 'admin') return db.papd;
    if (r === 'rec') return db.papd.filter((p) => p.rec === session.user);
    if (r === 'cert') return db.papd.filter((p) => p.cert === session.user);
    return [];
  }
  function canOpenPapd(p) {
    if (!p) return false;
    if (session.dept === 'papd') return papdCases().includes(p);
    return !!p.rc && canOpenCase(caseById(p.rc));
  }

  // ---------- Alerts ----------
  function addAlert(user, dept, iconName, title, body, link, kind) {
    db.alerts.unshift({ id: `a${Date.now()}${Math.random().toString(36).slice(2, 6)}`, user, dept, at: nowISO(), icon: iconName, title, body, link, kind, read: false });
  }
  const myAlerts = () => db.alerts.filter((a) => a.user === session.user && a.dept === session.dept);
  const unread = () => (db.settings.notifications ? myAlerts().filter((a) => !a.read).length : 0);

  // ---------- Layout ----------
  function bell() {
    const n = unread();
    return `<a class="icon-btn" href="#/alerts" aria-label="Alerts${n ? `, ${n} unread` : ''}">${icon('bell', 22)}${n ? '<span class="icon-btn__dot"></span>' : ''}</a>`;
  }
  const topTitle = (title) => `<header class="topbar"><h1 class="topbar__title" tabindex="-1">${esc(title)}</h1>${bell()}</header>`;
  const topBack = (title, href) => `<header class="topbar topbar--back"><a class="icon-btn" href="${esc(href)}" aria-label="Back">${icon('back', 22)}</a><h1 class="topbar__title" tabindex="-1">${esc(title)}</h1></header>`;
  function topHello() {
    const u = me();
    return `<header class="topbar hello"><span class="avatar">${esc(u.initials)}</span><div class="hello__text"><p class="hello__greet">${greet()}</p><h1 class="hello__name" tabindex="-1">${esc(u.name)}</h1></div>${bell()}</header>`;
  }
  function tabbar(active) {
    const n = unread();
    const item = (key, href, label, ic) => `<a href="${href}"${active === key ? ' aria-current="page"' : ''}>${icon(ic, 22)}<span>${label}</span>${key === 'alerts' && n ? `<span class="tabbar__badge">${n}</span>` : ''}</a>`;
    return `<nav class="tabbar" aria-label="Main">${item('home', '#/home', 'Home', 'home')}${item('basket', '#/basket', 'Work Basket', 'folder')}${session.dept === 'recruitment' ? item('jobseekers', '#/jobseekers', 'Jobseeker Management', 'people') : item('alerts', '#/alerts', 'Alerts', 'bell')}${item('profile', '#/profile', 'Profile', 'user')}</nav>`;
  }
  const layout = ({ top = '', body = '', footer = '', nav = '' }) =>
    `${top}<main class="view" id="view">${body}</main>${footer ? `<div class="footer">${footer}</div>` : ''}${nav ? tabbar(nav) : ''}`;
  const chips = (list) => `<div class="chips">${list.map((t, i) => `<span class="tag${i === 0 ? ' tag--blue' : ''}">${esc(t)}</span>`).join('')}</div>`;
  const stat = (label, value, hint = '', href = '', tone = '') => {
    const inner = `<span class="stat__label">${label}</span><span class="stat__value">${value}</span>${hint ? `<span class="stat__hint">${esc(hint)}</span>` : ''}`;
    return href ? `<a class="stat${tone ? ` stat--${tone}` : ''}" href="${esc(href)}">${inner}</a>` : `<div class="stat${tone ? ` stat--${tone}` : ''}">${inner}</div>`;
  };
  const detail = (label, value, wide = false) => `<div class="${wide ? 'detail--wide' : ''}"><p class="detail__label">${esc(label)}</p><p class="detail__value">${value === undefined || value === null || value === '' ? '—' : esc(value)}</p></div>`;
  const notice = (tone, ic, html) => `<div class="notice notice--${tone}" role="status">${icon(ic, 18)}<div>${html}</div></div>`;
  const empty = (text) => `<p class="empty">${esc(text)}</p>`;
  function activityList(items) {
    return `<ul class="timeline">${items.map((a) => `<li><p class="timeline__when">${esc(fmtDM(a.at))}, ${esc(fmtTime(a.at))}</p><p class="timeline__what"><b>${esc(a.by)}</b> — ${esc(a.text)}</p></li>`).join('')}</ul>`;
  }

  // ---------- Routing ----------
  function parse() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
    return { parts, q: new URLSearchParams(qs || ''), key: raw };
  }
  const go = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };

  function render() {
    const r = parse();
    const name = r.parts[0] || '';
    if (!session || !me()) {
      if (name !== 'signin') return void go('#/signin');
    } else if (!session.dept) {
      if (name !== 'dept') return void go('#/dept');
    } else if (!name || name === 'signin') {
      return void go('#/home');
    }
    const screen = SCREENS[name] || SCREENS.home;
    const routeChanged = r.key !== lastRoute;
    const app = document.getElementById('app');
    const scroll = routeChanged ? 0 : document.getElementById('view')?.scrollTop || 0;
    const active = document.activeElement?.id;
    const caret = document.activeElement?.selectionStart;
    const out = screen(r);
    app.innerHTML = typeof out === 'string' ? out : out.html;
    const view = document.getElementById('view');
    if (view) view.scrollTop = scroll;
    if (!routeChanged && active && document.getElementById(active)) {
      const el = document.getElementById(active);
      el.focus({ preventScroll: true });
      if (caret != null && el.setSelectionRange) el.setSelectionRange(caret, caret);
    } else if (routeChanged && lastRoute) {
      app.querySelector('h1')?.focus({ preventScroll: true });
    }
    lastRoute = r.key;
    if (out.after) out.after();
    document.title = `${app.querySelector('h1')?.textContent || 'Sign in'} · MYFutureJobs Caseworker`;
  }

  // ---------- Screens ----------
  const SCREENS = {};

  SCREENS.signin = () => {
    const body = `<div class="signin">
      <p class="logo"><span class="logo__my">MYFuture</span><span class="logo__jobs">Jobs</span></p>
      <p class="sub" style="margin-block-start:4px">Caseworker</p>
      <h1 class="h1" style="margin-block-start:34px" tabindex="-1">Sign in to the Officer Portal</h1>
      <p class="sub">For PERKESO officers. Use your work email and password.</p>
      <form id="signin-form" class="stack" novalidate>
        <div class="field"><label class="field__label" for="f-email">Work email</label>
          <input class="input" id="f-email" name="email" type="email" autocomplete="username" inputmode="email" placeholder="name@perkeso.gov.my" required></div>
        <div class="field"><label class="field__label" for="f-password">Password</label>
          <input class="input" id="f-password" name="password" type="password" autocomplete="current-password" required></div>
        <p id="signin-error" class="field__error" role="alert" hidden></p>
        <div class="row row--between"><label class="checkbox"><input type="checkbox" name="keep" checked> Keep me signed in</label>
          <button type="button" class="link-btn" data-act="toast" data-msg="Password reset goes through PERKESO single sign-on. Not part of this demo.">Forgot password?</button></div>
        <button class="btn btn--primary btn--block" type="submit">Sign in</button>
      </form>
      <p class="sub row" style="justify-content:center">${icon('shield', 15)} Protected by PERKESO single sign-on</p>
      <button type="button" class="btn btn--soft btn--block" data-act="demo-accounts">Demo accounts</button>
    </div>`;
    return layout({ body });
  };

  SCREENS.dept = () => {
    const u = me();
    const chosen = session.pick || u.access[0].dept;
    const opt = (a) => `<button type="button" class="dept" data-act="pick-dept" data-dept="${a.dept}" aria-pressed="${a.dept === chosen}">
      <span class="dept__head"><span class="dept__icon">${icon(a.dept === 'papd' ? 'papd' : 'case', 18)}</span><span>
      <span class="dept__name">${deptLabel(a.dept)}</span>
      <span class="dept__blurb" style="display:block">${a.dept === 'papd' ? 'Endorsed HOR / BAT forms: scoring, recommendation and certification.' : 'Vacancy cases, candidates, interviews and HOR / BAT endorsement.'}</span></span></span>
      <span style="display:block;margin-block-start:10px">${chips(a.chips)}</span></button>`;
    const body = `<div class="hello" style="padding-block:10px 4px"><span class="avatar">${esc(u.initials)}</span><div class="hello__text"><p class="hello__greet">${greet()}</p><p class="hello__name">${esc(u.name)}</p></div></div>
      <h1 class="h1" tabindex="-1">Choose your department</h1>
      <p class="sub">You have access to ${u.access.length} departments. You can switch later from your profile.</p>
      <div class="list">${u.access.map(opt).join('')}</div>`;
    return layout({ body, footer: `<button class="btn btn--primary" type="button" data-act="enter-dept">Continue to ${deptLabel(chosen)}</button>` });
  };

  SCREENS.home = () => {
    const r = role();
    if (r === 'ro') return homeOfficer();
    if (r === 'sup') return homeSupervisor();
    if (r === 'admin') return homeAdmin();
    if (r === 'rec') return homeRecommending();
    return homeCertifying();
  };

  function caseCard(c, { showOfficer = false } = {}) {
    const late = pastSla(c);
    const tone = late && c.status !== 'In progress' && c.status !== 'New' ? statusPill(c.status) : late ? pill('Past SLA', 'red') : statusPill(c.status);
    const o = officer(c.officer);
    const line2 = showOfficer ? `${o.name} · ${c.group}${o.leave ? ' · on leave' : ''}` : `${c.employer} · ${c.category} · ${c.group}`;
    const line3 = c.status === 'Closed'
      ? `Closed ${fmtDM(c.closed?.date)} · ${c.closed?.reason}`
      : `Received ${fmtDM(c.received)} · ${c.ageing} / ${slaOf(c)} working days${late ? ' · Past SLA' : ''}`;
    return `<a class="case-card" href="#/case/${encodeURIComponent(c.id)}">
      <span class="case-card__top"><span class="case-card__ref">${esc(c.id)}</span>${tone}</span>
      <p class="case-card__title">${esc(c.title)}</p>
      <p class="case-card__meta">${esc(line2)}</p>
      <p class="case-card__meta${late ? ' case-card__meta--late' : ''}">${esc(line3)}</p>
      <p class="case-card__meta">${esc(rm(c.salary))} · ${filledOf(c)} / ${c.posts} posts filled · ${sentOf(c)} candidates sent</p></a>`;
  }

  // ----- Version 2 dashboard: rows by status, category, SLA and outcome, with charts (Report Card V2.5) -----
  const SENT_STATUSES = ['Sent to PAPD', 'PAPD result returned'];
  const dueSoon = (c) => slaRunning(c) && !pastSla(c) && slaOf(c) - c.ageing <= 3;
  const filledOf = (c) => c.closed?.filled ?? c.filledLocally ?? hiredCount(c);
  const sentOf = (c) => (c.candidates || []).filter((x) => x.sentAt).length;
  const STATUS_ROW = [['New', 'new'], ['In progress', 'progress'], ['Waiting for interview result', 'interview'], ['Waiting for endorsement', 'endorsement'], ['Sent to PAPD', 'papd'], ['Closed', 'closed']];

  function donut(slices, total, label) {
    const sum = slices.reduce((n, x) => n + x.value, 0) || 1;
    const R = 34; const C = 2 * Math.PI * R; let start = 0;
    const arcs = slices.filter((x) => x.value).map((x) => {
      const len = (x.value / sum) * C;
      const arc = `<circle cx="45" cy="45" r="${R}" fill="none" stroke="${x.color}" stroke-width="13" stroke-dasharray="${Math.max(0, len - 1.5)} ${C}" stroke-dashoffset="${-start}" transform="rotate(-90 45 45)"><title>${esc(x.label)}: ${x.value}</title></circle>`;
      start += len; return arc;
    }).join('');
    return `<div class="donut-row"><svg viewBox="0 0 90 90" class="donut" role="img" aria-label="${esc(`${label}: ${slices.map((x) => `${x.label} ${x.value}`).join(', ')}`)}">
      <circle cx="45" cy="45" r="${R}" fill="none" stroke="var(--grey-soft)" stroke-width="13"/>${arcs}
      <text x="45" y="47" text-anchor="middle" class="donut__total">${total}</text><text x="45" y="60" text-anchor="middle" class="donut__label">cases</text></svg>
      <ul class="legend">${slices.map((x) => `<li><a href="${esc(x.href)}"><i style="background:${x.color}"></i><span>${esc(x.label)}</span><b>${x.value}</b></a></li>`).join('')}</ul></div>`;
  }
  /** Horizontal bars on one scale, with the value written beside each bar. */
  function bars(rows, max) {
    const top = Math.max(1, max ?? Math.max(...rows.map((x) => x.value)));
    return `<ul class="mbars">${rows.map((x) => {
      const inner = `<span class="mbars__label">${esc(x.label)}${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span><span class="mbars__track"><span class="mbars__fill mbars__fill--${x.tone || 'blue'}" style="inline-size:${Math.min(100, (x.value / top) * 100)}%"></span></span><span class="mbars__value${x.tone === 'red' ? ' text-red' : ''}">${esc(x.text ?? x.value)}</span>`;
      return `<li>${x.href ? `<a href="${esc(x.href)}">${inner}</a>` : `<span>${inner}</span>`}</li>`;
    }).join('')}</ul>`;
  }

  function recDashboard(all) {
    const open = all.filter(isOpen);
    const late = all.filter(pastSla);
    const running = all.filter(slaRunning);
    const by = (s) => all.filter((c) => (s === 'Sent to PAPD' ? SENT_STATUSES.includes(c.status) : c.status === s)).length;
    return `<h2 class="h2">By status</h2><div class="stats">
        ${STATUS_ROW.map(([s, f]) => stat(s, by(s), '', `#/basket?f=${f}`, s === 'Sent to PAPD' ? 'green' : '')).join('')}</div>
      <h2 class="h2">By category</h2><div class="stats">
        ${['PAPD', 'MyStep', 'Protégé', 'Normal'].map((k) => stat(k, all.filter((c) => c.category === k).length, `SLA ${D.SLA[k]} working days`, `#/basket?cat=${encodeURIComponent(k)}`)).join('')}</div>
      <h2 class="h2">By SLA</h2><div class="stats">
        ${stat('Within SLA', running.length - late.length, 'Open and inside the SLA', '#/basket?f=within', 'green')}
        ${stat('Past SLA', late.length, 'Act on these first', '#/basket?f=sla', 'red')}
        ${stat('Due within 3 working days', running.filter(dueSoon).length, 'Close to the SLA', '#/basket?f=due')}</div>
      <h2 class="h2">By outcome</h2><div class="stats">
        ${stat('Posts filled locally', all.reduce((n, c) => n + filledOf(c), 0), `of ${all.reduce((n, c) => n + c.posts, 0)} posts requested`, '', 'green')}
        ${stat('Candidates sent', all.reduce((n, c) => n + sentOf(c), 0), 'To employers')}
        ${stat('Sent to PAPD', by('Sent to PAPD'), '', '#/basket?f=papd')}
        ${stat('Closed', by('Closed'), '', '#/basket?f=closed')}</div>
      <section class="card"><h2 class="card__title">Cases by SLA position</h2>
        ${donut([
          { label: 'Open – past SLA', value: late.length, color: 'var(--red)', href: '#/basket?f=sla' },
          { label: 'Open – within SLA', value: running.length - late.length, color: 'var(--blue)', href: '#/basket?f=within' },
          { label: 'Closed or with PAPD', value: all.length - running.length, color: '#8c96a8', href: '#/basket?f=closed' },
        ], all.length, 'Cases by SLA position')}</section>`;
  }

  function homeOfficer() {
    const mine = recCases();
    const late = mine.filter(pastSla);
    const running = mine.filter(slaRunning).sort((a, b) => b.ageing / slaOf(b) - a.ageing / slaOf(a));
    const body = `${chips(access().chips)}
      ${late.length ? notice('red', 'sla', `<strong>${plural(late.length, 'case is', 'cases are')} past their SLA</strong><br>SLA: PAPD 30 · MyStep 20 · Protégé 20 · Normal 15 working days.`) : notice('green', 'ok', 'All your open cases are within their SLA.')}
      ${recDashboard(mine)}
      <section class="card"><h2 class="card__title">Ageing against SLA</h2><p class="sub">Working days each open case has aged. Red is past SLA.</p>
        ${bars(running.map((c) => ({ label: c.title, sub: `${c.id} · ${c.category}`, value: Math.min(c.ageing, slaOf(c) * 2), tone: pastSla(c) ? 'red' : dueSoon(c) ? 'amber' : 'green', text: `${c.ageing} / ${slaOf(c)}`, href: `#/case/${encodeURIComponent(c.id)}` })))}</section>
      <div class="row row--between"><h2 class="h2">Past SLA – needs attention</h2><a class="link-btn" href="#/basket?f=sla">See all</a></div>
      <div class="list">${late.map((c) => caseCard(c)).join('') || empty('No cases are past their SLA.')}</div>
      ${moreMenu()}`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  function moreMenu() {
    const item = (href, ic, label) => `<a class="menu__item" href="${href}">${icon(ic, 18)}<span class="menu__label">${label}</span>${icon('chev', 18)}</a>`;
    return `<h2 class="h2">More</h2><div class="menu">
      ${item('#/referrals', 'people', 'Special Referrals')}
      ${item('#/recreports', 'chart', 'Reports')}
      ${item('#/nz', 'shield', 'ES Inspection')}
      ${role() === 'sup' ? item('#/closures', 'target', 'Closures and Targets (SKT)') : ''}</div>`;
  }

  function supOfficers() { return Object.keys(D.OFFICERS).filter((k) => D.OFFICERS[k].state === 'Selangor'); }

  function homeSupervisor() {
    const scope = recCases().filter((c) => ui.supOfficer === 'all' || c.officer === ui.supOfficer);
    const options = [['all', 'All officers'], ...supOfficers().map((k) => [k, officer(k).name])];
    const late = scope.filter(pastSla);
    const work = supOfficers().map((k) => {
      const o = officer(k); const theirs = recCases().filter((c) => isOpen(c) && c.officer === k); const over = theirs.filter(pastSla).length;
      return { label: o.name, sub: `${o.group} · ${o.grade}${o.leave ? ' · on leave' : ''}`, value: theirs.length, tone: over ? 'red' : 'blue', text: `${theirs.length} open${over ? ` · ${over} late` : ''}`, href: `#/basket?officer=${k}` };
    }).sort((a, b) => b.value - a.value);
    const body = `${chips(access().chips)}
      <div class="field"><label class="field__label" for="f-sup-officer">Officer</label>
        <select class="select" id="f-sup-officer" data-change="sup-officer">${options.map(([v, l]) => `<option value="${v}"${ui.supOfficer === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
      ${late.length ? notice('red', 'sla', `<strong>${plural(late.length, 'case is', 'cases are')} past their SLA</strong>`) : ''}
      ${recDashboard(scope)}
      <section class="card"><h2 class="card__title">Workload by officer</h2><p class="sub">Open cases held by each officer. Red shows officers with cases past SLA.</p>${bars(work)}</section>
      ${moreMenu()}`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  function papdCard(p) {
    const late = pastTarget(p);
    const who = p.stage === 'To certify' ? papdOfficer(p.cert).name : p.stage === 'Exempt' ? `${p.rule} · directed to XpatGateway` : papdOfficer(p.rec).name;
    const days = ['To recommend', 'To certify'].includes(p.stage) ? ` · ${p.workingDays} of ${D.RULES.papdTargetDays} working days${late ? ' · past target' : ''}` : p.letter ? ` · letter ${p.letter.ref}` : '';
    return `<a class="case-card" href="#/papd/${encodeURIComponent(p.id)}">
      <span class="case-card__top"><span class="case-card__ref">${esc(p.id)}</span>${late ? pill('Past target', 'red') : pill(p.stage, STAGE_TONE[p.stage])}</span>
      <p class="case-card__title">${esc(p.title)}</p>
      <p class="case-card__meta">${esc(p.employer)} · ${esc(p.hiring)} · ${plural(p.posts, 'post')}</p>
      <p class="case-card__meta${late ? ' case-card__meta--late' : ''}">${esc(who + days)}${p.score && role() !== 'admin' ? ` · Score ${p.score.total.toFixed(2)}` : ''}</p></a>`;
  }
  const isNov = (iso) => iso.startsWith(ui.reportMonth);

  function homeAdmin() {
    const all = db.papd;
    const late = all.filter(pastTarget);
    const workload = Object.entries(D.PAPD_OFFICERS).map(([k, o]) => {
      const open = all.filter((p) => (p.stage === 'To recommend' && p.rec === k) || (p.stage === 'To certify' && p.cert === k)).length;
      return `<div class="person"><span class="avatar avatar--sm${o.leave ? ' avatar--grey' : ''}">${esc(o.initials)}</span>
        <span class="person__text"><span class="person__name" style="display:block">${esc(o.name)}</span><span class="person__meta">${esc(o.title)} · ${open} open</span></span>
        ${o.leave ? pill('On leave', 'amber') : pill('Available', 'green')}</div>`;
    }).join('');
    const body = `${chips(access().chips)}
      <h2 class="h1" style="font-size:20px">PAPD overview</h2>
      <div class="stats">
        ${stat('Received this month', all.filter((p) => isNov(p.received)).length, '', '#/basket')}
        ${stat('Past review target', late.length, `Over ${D.RULES.papdTargetDays} working days`, '#/basket?f=late', late.length ? 'red' : '')}
        ${stat('To recommend', all.filter((p) => p.stage === 'To recommend').length, '', '#/basket?f=recommend')}
        ${stat('To certify', all.filter((p) => p.stage === 'To certify').length, '', '#/basket?f=certify')}
        ${stat('Letters issued', all.filter((p) => p.stage === 'Letter issued').length, '', '#/basket?f=letter')}
        ${stat('Exempt', all.filter((p) => p.stage === 'Exempt').length, '', '#/basket?f=exempt')}
      </div>
      <div class="row row--between"><h2 class="h2">Past the review target</h2><a class="link-btn" href="#/basket?f=late">See all</a></div>
      <div class="list">${late.map(papdCard).join('') || empty('No cases are past the review target.')}</div>
      <h2 class="h2">Officer workload</h2>
      <div class="card people" style="padding-block:4px">${workload}</div>
      <div class="menu"><a class="menu__item" href="#/reports">${icon('chart', 18)}<span class="menu__label">Monthly PAPD Reports</span>${icon('chev', 18)}</a></div>`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  function homeRecommending() {
    const mine = papdCases();
    const waiting = mine.filter((p) => p.stage === 'To recommend');
    const body = `${chips(access().chips)}
      <h2 class="h1" style="font-size:20px">My work</h2>
      <div class="stats">
        ${stat('To recommend', waiting.length, '', '#/basket?f=recommend')}
        ${stat('Past review target', waiting.filter(pastTarget).length, `Over ${D.RULES.papdTargetDays} working days`, '#/basket?f=late', waiting.some(pastTarget) ? 'red' : '')}
        ${stat('Recommended by you', mine.filter((p) => p.recommendation).length, '', '#/basket?f=done')}
      </div>
      <h2 class="h2">Waiting for your recommendation</h2>
      <div class="list">${waiting.map(papdCard).join('') || empty('Nothing is waiting for your recommendation.')}</div>`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  function homeCertifying() {
    const mine = papdCases();
    const waiting = mine.filter((p) => p.stage === 'To certify');
    const body = `${chips(access().chips)}
      <h2 class="h1" style="font-size:20px">My work</h2>
      <div class="stats">
        ${stat('To certify', waiting.length, '', '#/basket?f=certify')}
        ${stat('Certified by you', mine.filter((p) => p.decision).length, '', '#/basket?f=done')}
      </div>
      <h2 class="h2">Waiting for your certification</h2>
      <div class="list">${waiting.map(papdCard).join('') || empty('Nothing is waiting for your certification.')}</div>`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  // ----- Work basket -----
  SCREENS.basket = (r) => {
    const f = r.q.get('f');
    if (f) { ui.filter = f; history.replaceState(null, '', '#/basket'); }
    const cat = r.q.get('cat');
    if (cat) { ui.cat = cat; ui.filter = 'all'; history.replaceState(null, '', '#/basket'); }
    const off = r.q.get('officer');
    if (off) { ui.supOfficer = off; ui.filter = 'all'; history.replaceState(null, '', '#/basket'); }
    return session.dept === 'papd' ? basketPapd() : basketRecruitment();
  };

  function searchBar(placeholder) {
    const changed = ui.sort !== 'ageing' || ui.slaOnly;
    return `<div class="search"><label class="search__box">${icon('search', 18)}<span class="sr-only">Search</span>
      <input id="f-search" type="search" data-input="query" value="${esc(ui.query)}" placeholder="${esc(placeholder)}" autocomplete="off"></label>
      <button type="button" class="square-btn" data-act="basket-sort" aria-label="Sort and filter">${icon('filter', 20)}${changed ? '<span class="icon-btn__dot"></span>' : ''}</button></div>`;
  }
  const filterBtns = (defs) => `<div class="filters" role="group" aria-label="Filter by status">${defs.map(([k, label, n]) => `<button type="button" class="filter" data-act="filter" data-f="${k}" aria-pressed="${ui.filter === k}">${esc(label)}${n !== undefined ? ` · ${n}` : ''}</button>`).join('')}</div>`;
  const matches = (q, ...fields) => !q || fields.some((x) => String(x || '').toLowerCase().includes(q));

  function basketRecruitment() {
    const sup = role() === 'sup';
    const q = ui.query.trim().toLowerCase();
    let list = recCases().filter((c) => ui.cat === 'all' || c.category === ui.cat);
    if (sup && ui.supOfficer !== 'all') list = list.filter((c) => c.officer === ui.supOfficer);
    const F = {
      all: isOpen, sla: pastSla, new: (c) => c.status === 'New', progress: (c) => c.status === 'In progress',
      interview: (c) => c.status === 'Waiting for interview result', endorsement: (c) => c.status === 'Waiting for endorsement', papd: (c) => SENT_STATUSES.includes(c.status), closed: (c) => !isOpen(c),
      within: (c) => slaRunning(c) && !pastSla(c), due: dueSoon,
    };
    const base = list;
    const n = (k) => base.filter(F[k]).length;
    list = list.filter(F[ui.filter] || F.all).filter((c) => matches(q, c.id, c.title, c.employer, c.vac)).filter((c) => !ui.slaOnly || pastSla(c));
    list.sort(ui.sort === 'ageing' ? (a, b) => b.ageing - a.ageing : (a, b) => b.received.localeCompare(a.received));
    const defs = [['all', 'Open'], ['sla', 'Past SLA'], ['within', 'Within SLA'], ['due', 'Due soon'], ['new', 'New'], ['progress', 'In progress'], ['interview', 'Interview result'], ['endorsement', 'Endorsement'], ['papd', 'Sent to PAPD'], ['closed', 'Closed']]
      .map(([k, l]) => [k, l, n(k)]);
    for (const id of [...ui.selected]) if (!list.some((c) => c.id === id)) ui.selected.delete(id);
    ui.basketRows = list;
    const officerChip = (sup && ui.supOfficer !== 'all' ? `<div class="row"><span class="tag tag--blue">${esc(officer(ui.supOfficer).name)}</span><button type="button" class="link-btn" data-act="clear-officer">Show all officers</button></div>` : '')
      + (ui.cat !== 'all' ? `<div class="row"><span class="tag tag--blue">Category: ${esc(ui.cat)}</span><button type="button" class="link-btn" data-act="clear-cat">Show all categories</button></div>` : '');
    const rows = list.map((c) => {
      if (!sup) return caseCard(c);
      const on = ui.selected.has(c.id);
      return `<div class="select-row${on ? ' select-row--on' : ''}"><input class="check" type="checkbox" data-act="select-case" data-id="${esc(c.id)}" aria-label="Select ${esc(c.id)}"${on ? ' checked' : ''}${c.status === 'Closed' ? ' disabled' : ''}>${caseCard(c, { showOfficer: true })}</div>`;
    }).join('');
    const selBar = sup && ui.selected.size ? `<div class="notice notice--blue" style="align-items:center">${icon('check', 18)}<div style="flex:1">${ui.selected.size} selected</div><button type="button" class="link-btn" data-act="clear-sel">Clear</button></div>` : '';
    const body = `${searchBar('Case, vacancy or employer')}${filterBtns(defs)}${officerChip}
      <div class="row row--between"><p class="sub">${plural(list.length, 'case')} · <button type="button" class="link-btn" data-act="basket-csv">Download CSV</button></p><button type="button" class="link-btn" data-act="basket-sort">${ui.sort === 'ageing' ? 'Ageing' : 'Newest'} ${icon('down', 14)}</button></div>
      ${selBar}<div class="list">${rows || empty('No cases match.')}</div>`;
    const footer = sup ? `<button type="button" class="btn btn--primary" data-act="reassign" ${ui.selected.size ? '' : 'disabled'}>${ui.selected.size ? `Reassign ${plural(ui.selected.size, 'case')}` : 'Select cases to reassign'}</button>` : '';
    return layout({ top: topTitle('Work Basket'), body, footer, nav: 'basket' });
  }

  function basketPapd() {
    const r = role();
    const q = ui.query.trim().toLowerCase();
    const base = papdCases();
    const F = {
      all: () => true, recommend: (p) => p.stage === 'To recommend', certify: (p) => p.stage === 'To certify', letter: (p) => p.stage === 'Letter issued',
      exempt: (p) => p.stage === 'Exempt', late: pastTarget, done: (p) => (r === 'rec' ? !!p.recommendation : !!p.decision),
    };
    const defs = r === 'admin'
      ? [['all', 'All', base.length], ['recommend', 'To recommend'], ['certify', 'To certify'], ['letter', 'Letter issued'], ['exempt', 'Exempt'], ['late', 'Past target']]
      : r === 'rec' ? [['all', 'All', base.length], ['recommend', 'To recommend'], ['done', 'Recommended'], ['late', 'Past target']]
        : [['all', 'All', base.length], ['certify', 'To certify'], ['done', 'Certified']];
    if (!defs.some(([k]) => k === ui.filter)) ui.filter = 'all';
    const list = base.filter(F[ui.filter]).filter((p) => matches(q, p.id, p.title, p.employer, p.hor)).filter((p) => !ui.slaOnly || pastTarget(p))
      .sort(ui.sort === 'ageing' ? (a, b) => b.workingDays - a.workingDays : (a, b) => b.received.localeCompare(a.received));
    const body = `${searchBar('PAPD reference, post or employer')}${filterBtns(defs)}
      <p class="sub">${plural(list.length, 'case')}</p><div class="list">${list.map(papdCard).join('') || empty('No cases match.')}</div>`;
    return layout({ top: topTitle('Work Basket'), body, nav: 'basket' });
  }

  // ----- Alerts -----
  SCREENS.alerts = () => {
    const ICON_TONE = { sla: 'red', form: 'amber', case: '', people: 'green', papd: '' };
    const all = myAlerts();
    const list = all.filter((a) => ui.alertFilter === 'All' || (ui.alertFilter === 'Unread' ? !a.read : a.kind === ui.alertFilter));
    const now = new Date();
    const today = list.filter((a) => sameDay(d(a.at), now));
    const earlier = list.filter((a) => !sameDay(d(a.at), now));
    const item = (a) => `<a class="alert${a.read ? '' : ' alert--unread'}" href="${esc(a.link)}" data-act="read-alert" data-id="${esc(a.id)}">
      <span class="alert__icon${ICON_TONE[a.icon] ? ` alert__icon--${ICON_TONE[a.icon]}` : ''}">${icon(a.icon, 18)}</span>
      <span><span class="alert__title" style="display:block">${esc(a.title)}</span><span class="alert__body" style="display:block">${esc(a.body)}</span>
      <span class="alert__when" style="display:block">${sameDay(d(a.at), now) ? fmtTime(a.at) : `${DAYS[d(a.at).getDay()]}, ${fmtDM(a.at)}`}</span></span>
      ${a.read ? '' : '<span class="alert__dot" aria-label="Unread"></span>'}</a>`;
    const filters = ['All', 'Unread', 'Cases', 'PAPD'].map((k) => `<button type="button" class="filter" data-act="alert-filter" data-f="${k}" aria-pressed="${ui.alertFilter === k}">${k}</button>`).join('');
    const body = `${db.settings.notifications ? '' : notice('amber', 'bell', 'Notifications are off. Turn them on in your profile to get push alerts.')}
      <div class="row row--between"><div class="filters">${filters}</div></div>
      ${all.some((a) => !a.read) ? '<div class="row" style="justify-content:flex-end"><button type="button" class="link-btn" data-act="read-all">Mark all as read</button></div>' : ''}
      ${today.length ? `<p class="group-label">Today</p><div>${today.map(item).join('')}</div>` : ''}
      ${earlier.length ? `<p class="group-label">Earlier</p><div>${earlier.map(item).join('')}</div>` : ''}
      ${list.length ? '' : empty('No alerts here.')}`;
    return layout({ top: topTitle('Alerts'), body, nav: 'alerts' });
  };

  // ----- Profile -----
  SCREENS.profile = () => {
    const u = me(); const a = access();
    const body = `<div class="card"><div class="row" style="gap:12px"><span class="avatar avatar--lg">${esc(u.initials)}</span><div><p class="h2" style="font-size:16px">${esc(u.name)}</p><p class="sub">${esc(u.email)}</p></div></div>
      <div class="details details--one">${detail('Role', a.roleLabel)}${detail('Department', deptLabel(a.dept))}${detail('Work area', a.scope)}${detail('Office', u.office)}</div></div>
      <div class="menu">
        ${u.access.length > 1 ? `<a class="menu__item" href="#/dept" data-act="switch-dept">${icon('shuffle', 18)}<span class="menu__label">Switch Department</span><span class="menu__value">${deptLabel(a.dept)}</span>${icon('chev', 18)}</a>` : ''}
        <button type="button" class="menu__item" role="switch" aria-checked="${db.settings.notifications}" data-act="toggle-notif">${icon('bell', 18)}<span class="menu__label">Notifications</span><span class="menu__value">${db.settings.notifications ? 'On' : 'Off'}</span>${icon('chev', 18)}</button>
        <button type="button" class="menu__item" data-act="toast" data-msg="Bahasa Melayu is available in the app. This demo is in English only.">${icon('globe', 18)}<span class="menu__label">Language</span><span class="menu__value">English</span>${icon('chev', 18)}</button>
        <button type="button" class="menu__item" data-act="toast" data-msg="Help and support opens the MYFutureJobs help centre. Not part of this demo.">${icon('help', 18)}<span class="menu__label">Help and Support</span>${icon('chev', 18)}</button>
      </div>
      <button type="button" class="btn btn--danger btn--block" data-act="logout">Log out</button>
      <p class="sub" style="text-align:center">Version 2.0.0</p>
      <p style="text-align:center"><button type="button" class="link-btn" data-act="reset">Reset demo data</button></p>`;
    return layout({ top: topTitle('Profile'), body, nav: 'profile' });
  };

  // ----- Recruitment case -----
  function noAccess(title, text, back) {
    return layout({ top: topBack(title, back), body: `<div class="empty">${icon('shield', 34)}<p class="h2" style="margin-block:10px 6px">You can’t open this case</p><p>${esc(text)}</p></div>` });
  }

  SCREENS.case = (r) => {
    const c = caseById(r.parts[1]);
    if (!canOpenCase(c)) {
      const moved = c && db.reassignments.find((x) => x.rc === c.id && x.from.startsWith(me().name.split(' binti')[0].split(' bin')[0]));
      return noAccess(r.parts[1] || 'Case', moved ? 'It was moved to another officer. Your name, actions and dates stay in its case history.' : 'This case is not in your data scope.', '#/basket');
    }
    if (r.parts[2] === 'endorse') return endorseScreen(c);
    const tab = ['overview', 'candidates', 'interviews', 'horbat'].includes(r.parts[2]) ? r.parts[2] : 'overview';
    const base = `#/case/${encodeURIComponent(c.id)}`;
    const tabs = [['overview', 'Overview'], ['candidates', 'Candidates'], ['interviews', 'Interviews'], ['horbat', 'HOR / BAT']]
      .map(([k, l]) => `<a role="tab" href="${base}/${k}" aria-selected="${k === tab}">${l}</a>`).join('');
    const head = `<div class="case-head"><p class="h1">${esc(c.title)}</p><p class="sub">${esc(c.employer)} · ${esc(c.vac)}</p>
      <div class="chips">${statusPill(c.status)}${pastSla(c) ? pill('Past SLA', 'red') : ''}${c.hiring !== 'None' ? pill(c.hiring === 'Expatriate' ? 'PAPD · HOR' : 'PAPD · BAT', 'blue') : ''}</div>
      <nav class="tabs" role="tablist" aria-label="Case sections">${tabs}</nav></div>`;
    const ro = role() === 'sup' ? notice('blue', 'info', 'Read only. Actions on this case are for the handling officer, ' + esc(officer(c.officer).name) + '.') : '';
    const T = { overview: caseOverview, candidates: caseCandidates, interviews: caseInterviews, horbat: caseHorBat }[tab](c);
    return layout({ top: topBack(c.id, '#/basket'), body: head + ro + T.body, footer: T.footer || '' });
  };

  function caseOverview(c) {
    const sla = slaOf(c);
    const pct = Math.min(100, Math.round((c.ageing / sla) * 100));
    const late = c.ageing - sla;
    const contactBy = c.contact ? (c.contact.by === session.user ? 'You' : officer(c.contact.by).name) : '';
    const canAct = isHandling(c) && isOpen(c) && !['Sent to PAPD', 'PAPD result returned'].includes(c.status);
    const body = `
      <section class="card"><h2 class="card__title">Case details</h2><div class="details">
        ${detail('Category', c.category)}${detail('Hiring type', c.hiring)}${detail('Salary', rm(c.salary))}${detail('Officer group', c.group)}
        ${detail('Job location', c.state)}${detail('Assignment', c.assignment)}${detail('Date assigned', fmtDT(c.assignedAt))}${detail('Industry (MSIC)', c.msic)}
        ${role() === 'sup' ? detail('Assigned officer', officer(c.officer).name, true) : ''}
      </div><p class="field__hint">Salary, job location and category are locked after assignment.</p></section>
      <section class="card"><div class="card__head"><h2 class="card__title">Timeline and SLA</h2><span class="${late > 0 && slaRunning(c) ? 'case-card__meta--late' : 'muted'} small" style="font-weight:600">${c.ageing} / ${sla} days</span></div>
        <div class="bar${late > 0 && slaRunning(c) ? ' bar--red' : ''}"><span style="inline-size:${pct}%"></span></div>
        <p class="sub">${!slaRunning(c) ? 'The SLA clock has stopped for this case.' : late > 0 ? `Past SLA by ${plural(late, 'working day')}. Weekends and ${esc(c.state)} public holidays are skipped.` : `${plural(sla - c.ageing, 'working day')} left. Weekends and ${esc(c.state)} public holidays are skipped.`}</p>
        <div class="details">${detail('First profile sent', fmtDate(c.firstSent))}${detail('Final profile sent', fmtDate(c.finalSent))}</div></section>
      ${contactCard(c, contactBy, canAct)}
      ${c.closed ? `<section class="card"><h2 class="card__title">Case closure</h2><div class="details">${detail('Closing reason', c.closed.reason)}${detail('Closing date', fmtDate(c.closed.date))}${detail('Posts filled locally', `${c.closed.filled} of ${c.posts}`)}</div></section>` : ''}
      <section class="card"><h2 class="card__title">Activity</h2>${activityList(c.activity)}</section>`;
    return { body };
  }

  function contactCard(c, contactBy, canAct) {
    const e = D.EMPLOYERS[c.employer] || {};
    const k = c.contact;
    const reached = k?.outcome === 'Reached the employer';
    const due = k?.next && k.next <= D.TODAY;
    const outcomePill = !k ? pill('Not contacted yet', 'amber') : pill(k.outcome, reached ? 'green' : k.outcome === 'Follow-up needed' ? 'amber' : 'red');
    return `<section class="card"><h2 class="card__title">Employer contact</h2>
      <div class="details">${detail('Contact person', e.person ? `${e.person}, ${e.designation}` : '')}${detail('Phone', e.phone)}${detail('E-mail', e.email, true)}
        ${detail('Company registration no.', e.reg)}${detail('Industry (MSIC)', c.msic)}${detail('Address', e.address, true)}</div>
      <div class="inset"><div class="row row--between"><span class="field__label">Last outcome</span>${outcomePill}</div>
        <div class="details">${detail('Employer reached on', k?.reachedAt ? fmtDT(k.reachedAt) : 'Not reached yet')}${detail('Contact attempts', k?.attempts ?? 0)}
          ${detail('Last contact', k ? `${fmtDT(k.at)} · ${k.channel}` : '')}${detail('Contacted by', contactBy)}</div>
        ${k?.next ? `<p class="${due ? 'text-red' : 'sub'}">Next follow-up: ${esc(fmtDate(k.next))}${due ? ' · due' : ''}</p>` : ''}
        ${k?.note ? `<p class="sub"><b>Latest note:</b> ${esc(k.note)}</p>` : ''}</div>
      ${!k ? notice('amber', 'clock', 'Not contacted yet. Reaching the employer moves the case to In progress.') : !reached && c.status === 'New' ? notice('amber', 'clock', 'The employer was not reached yet, so the case stays New.') : ''}
      ${canAct ? `<button type="button" class="btn ${!reached ? 'btn--primary' : 'btn--ghost'} btn--block" data-act="contact" data-id="${esc(c.id)}">${k ? 'Record another contact' : 'Record employer contact'}</button>` : ''}</section>`;
  }

  const PROFILE_PILL = { complete: pill('Profile complete', 'green'), incomplete: pill('Profile incomplete', 'amber'), registration: pill('Registration link sent', 'blue') };

  function caseCandidates(c) {
    const sel = ui.candSel[c.id] || (ui.candSel[c.id] = []);
    const canAct = isHandling(c) && ['In progress', 'Waiting for interview result', 'New'].includes(c.status);
    const sent = c.candidates.filter((x) => x.sentAt).length;
    const items = c.candidates.map((x) => {
      const selectable = canAct && !x.sentAt && x.profile === 'complete';
      const on = sel.includes(x.id);
      return `<div class="cand${on ? ' cand--on' : ''}">
        ${canAct ? `<input class="check" type="checkbox" data-act="select-cand" data-case="${esc(c.id)}" data-id="${x.id}" aria-label="Select ${esc(x.name)}"${on ? ' checked' : ''}${selectable ? '' : ' disabled'}>` : ''}
        <div style="flex:1;min-inline-size:0"><p class="cand__name">${esc(x.name)}</p><p class="cand__meta">${esc(maskIC(x.ic))} · ${esc(x.source)}</p>
        <div class="chips">${x.result ? pill(x.result, x.result === 'Hired' ? 'green' : 'red') : x.interview ? pill('Interview set', 'amber') : ''}${x.sentAt ? pill(`Sent ${fmtDM(x.sentAt)}`, '') : pill('Not sent')}${PROFILE_PILL[x.profile]}${pill(x.education)}</div></div></div>`;
    }).join('');
    const body = `<div class="stats">${stat('Candidates', c.candidates.length)}${stat('Sent to employer', sent)}</div>
      ${c.status === 'New' && isHandling(c) ? notice('amber', 'clock', 'Record the employer contact first. The case then moves to In progress and you can build the candidate list.') : ''}
      <div class="list">${items || empty('No candidates yet.')}</div>
      ${canAct ? '<p class="sub">Select candidates with a complete profile, then send them to the employer. The first and final profile-sent dates are recorded.</p>' : ''}`;
    let footer = '';
    if (canAct && c.status === 'New') footer = `<button type="button" class="btn btn--primary" data-act="contact" data-id="${esc(c.id)}">Record employer contact</button>`;
    else if (canAct) footer = `<button type="button" class="btn btn--ghost" data-act="add-cand" data-id="${esc(c.id)}">Add candidate</button>
      <button type="button" class="btn btn--primary" data-act="send-cands" data-id="${esc(c.id)}"${sel.length ? '' : ' disabled'}>${sel.length ? `Send ${sel.length} to employer` : 'Send to employer'}</button>`;
    return { body, footer };
  }

  function caseInterviews(c) {
    const can = isHandling(c) && isOpen(c);
    const cards = c.interviews.map((i) => {
      const done = i.candidates.every((id) => i.results[id]);
      const late = !done && i.reminderAt;
      const rows = i.candidates.map((id) => {
        const x = c.candidates.find((y) => y.id === id); const res = i.results[id];
        return `<div class="row row--between"><span class="detail__value">${esc(x?.name)}</span>${res ? pill(res, res === 'Hired' ? 'green' : 'red') : pill('Result pending')}</div>`;
      }).join('');
      return `<section class="card"><div class="row" style="gap:12px"><span class="alert__icon">${icon('calendar', 18)}</span><div><p class="h2">${esc(fmtDT(i.at))}</p>
        <p class="sub">${esc(i.mode === 'Employer alone' ? 'Employer interviewed alone' : 'Interviewed with the recruitment officer')} · ${plural(i.candidates.length, 'candidate')}</p></div></div>
        ${rows}
        ${late ? notice('amber', 'clock', `Reminder sent to the employer on ${esc(fmtDM(i.reminderAt))}. You can now record the results on their behalf.`) : ''}
        ${done && i.resultsBy ? `<p class="sub">Results recorded by ${esc(i.resultsBy)}.</p>` : ''}
        <div class="row row--between"><span class="field__label">Interview proof</span>${i.proof ? `<span class="file">${icon('file', 14)}${esc(i.proof)}</span>` : pill('Not uploaded', 'red')}</div>
        ${can && (!i.proof || late) ? `<div class="row">${!i.proof ? `<button type="button" class="btn btn--ghost" style="flex:1" data-act="upload-proof" data-id="${esc(c.id)}" data-i="${i.id}">Upload proof</button>` : ''}
          ${late ? `<button type="button" class="btn btn--primary" style="flex:1" data-act="record-results" data-id="${esc(c.id)}" data-i="${i.id}">Record results</button>` : ''}</div>` : ''}
        ${can && !done && !late ? '<p class="field__hint">The employer records the results. You can record them on the employer’s behalf if they are late after the reminder.</p>' : ''}
      </section>`;
    }).join('');
    const n = proofCount(c);
    const body = `${cards || `<section class="card">${empty('The employer has not set an interview yet. Employers set interviews in the employer app.')}</section>`}
      <section class="card"><h2 class="card__title">Interview evidence</h2><div class="details">${detail('Local candidates with proof', `${n} of ${D.RULES.minProof} needed`)}${detail('Interviews', c.interviews.length)}</div>
      <p class="field__hint">HOR / BAT can be endorsed only after at least ${D.RULES.minProof} local candidates were interviewed with proof.</p></section>`;
    return { body };
  }

  function steps(p) {
    if (p.exempt) return notice('blue', 'info', `Exempt from PAPD (${esc(p.rule)}). The employer was notified and directed to XpatGateway. No PAPD letter is issued.`);
    const st = (name, meta, state) => `<li class="${state}"><span class="step__dot">${state === 'is-done' ? icon('check', 12, 'stroke-width="3"') : ''}</span><span><span class="step__name" style="display:block">${esc(name)}</span><span class="step__meta">${esc(meta)}</span></span></li>`;
    const rec = p.recommendation; const dec = p.decision;
    return `<ol class="steps">
      ${st('Received by PAPD', fmtDate(p.received), 'is-done')}
      ${st('Recommendation', rec ? `${fmtDate(rec.at)} · ${rec.status.toLowerCase()}` : `Recommending Officer · ${papdOfficer(p.rec).name}`, rec ? 'is-done' : 'is-current')}
      ${st('Certification', dec ? `${fmtDate(dec.at)} · ${dec.result.toLowerCase()}` : 'Certifying Officer', dec ? 'is-done' : rec ? 'is-current' : '')}
      ${st('Decision letter', p.letter ? `${fmtDate(p.letter.date)} · ${p.letter.type.toLowerCase()}` : 'Returned to this case', p.letter ? 'is-done' : '')}
    </ol>`;
  }

  function caseHorBat(c) {
    if (c.hiring === 'None') {
      return { body: `<section class="card"><h2 class="card__title">HOR / BAT not needed</h2><p class="sub">This vacancy is not for an expatriate or a foreign worker, so no HOR or BAT is needed. ${isOpen(c) ? 'The case stays with the officer to keep finding candidates until all posts are filled.' : ''}</p></section>` };
    }
    const filled = c.filledLocally ?? hiredCount(c);
    const n = proofCount(c);
    const ok = (good, text, sub) => `<li>${icon(good ? 'ok' : 'no', 18, `class="${good ? 'ok' : 'no'}"`)}<span>${esc(text)}<small>${esc(sub)}</small></span></li>`;
    const windowOpen = c.windowClose && new Date(c.windowClose) >= new Date('2026-11-27');
    const f = c.form;
    let body = `<section class="card"><div class="card__head"><h2 class="card__title">HOR / BAT eligibility</h2>${c.windowClose ? (windowOpen ? pill('Window open', 'green') : pill('Window closed', 'red')) : ''}</div>
      <ul class="checks">
        ${ok(filled < c.posts, 'Posts not filled locally', `${c.posts - filled} of ${plural(c.posts, 'post')}`)}
        ${ok(true, c.hiring === 'Expatriate' ? 'Hiring an expatriate' : 'Hiring a foreign worker', c.hiring === 'Expatriate' ? 'HOR route' : 'BAT route')}
        ${ok((c.advertDays ?? 0) >= D.RULES.minAdvertDays, 'Advertised long enough', `${c.advertDays ?? 0} of ${D.RULES.minAdvertDays} days`)}
        ${ok(n >= D.RULES.minProof, 'Local candidates interviewed with proof', `${n} of ${D.RULES.minProof} needed`)}
      </ul>${c.windowClose ? `<p class="field__hint">The employer can submit until ${esc(fmtDate(c.windowClose))}.</p>` : ''}</section>`;
    if (f) {
      body += `<section class="card"><div class="card__head"><h2 class="card__title">${esc(f.ref)}</h2>${pill(f.status, f.status === 'Endorsed' ? 'green' : f.status === 'Returned to employer' ? 'red' : 'amber')}</div>
        <div class="details">${detail('Form type', f.type)}${detail('Posts asked', f.postsAsked)}${detail('Submitted', fmtDT(f.submittedAt))}${detail('Handling officer', c.officer === session.user ? 'You' : officer(c.officer).name)}
        ${f.endorsedAt ? detail('Endorsed', `${fmtDT(f.endorsedAt)} · ${f.endorsedBy}`, true) : ''}${f.returnReason ? detail('Return reason', f.returnReason, true) : ''}</div>
        ${f.status === 'Waiting for endorsement' && isHandling(c) ? `<a class="btn btn--primary btn--block" href="#/case/${encodeURIComponent(c.id)}/endorse">Review and endorse</a>` : ''}
        ${f.status === 'Waiting for endorsement' && !isHandling(c) ? '<p class="field__hint">Only the handling officer can endorse this form.</p>' : ''}
        ${f.status === 'Returned to employer' ? '<p class="field__hint">Waiting for the employer to correct and resubmit the form in the employer app.</p>' : ''}</section>`;
    } else if (isOpen(c)) {
      body += notice('blue', 'info', c.status === 'Waiting for HOR / BAT' ? 'The form is open to the employer for the unfilled posts only. It is pre-filled with the candidates and interview results.' : 'The form opens to the employer once all the rules above are met.');
    }
    const p = c.papd && papdById(c.papd);
    if (p) {
      if (f?.endorsedAt) body += notice('green', 'ok', `Endorsed and sent to PAPD on ${esc(fmtDT(f.endorsedAt))}.`);
      if (p.letter) {
        const sup = p.decision.result === 'Supported';
        body += `<section class="card"><div class="card__head"><h2 class="card__title">PAPD result</h2>${pill(p.decision.result, sup ? 'green' : 'red')}</div>
          <div class="details">${detail('PAPD reference', p.id)}${detail('Number approved', `${p.letter.approved} of ${p.posts}`)}${detail('Letter', p.letter.ref)}${detail('Letter date', fmtDate(p.letter.date))}</div>
          ${notice('blue', 'info', sup ? `The employer was notified. The case was sent to ${esc(p.handoff?.target)} and the vacancy is closed.` : 'The employer was notified. The vacancy can be advertised again, or the case closed.')}
          <a class="btn btn--ghost btn--block" href="#/letter/${encodeURIComponent(p.id)}">View letter</a></section>`;
      } else {
        body += `<section class="card"><div class="card__head"><h2 class="card__title">PAPD</h2>${p.exempt ? pill('Exempt') : pill('In PAPD review', 'blue')}</div>
          <div class="details">${detail('PAPD reference', p.id)}${detail('Received by PAPD', fmtDT(p.received))}${detail('Exemption result', p.exempt ? 'Exempt' : 'Not exempt')}${detail('Rule applied', p.rule)}</div></section>`;
      }
      body += `<section class="card"><h2 class="card__title">Progress</h2>${steps(p)}</section>`;
    }
    return { body };
  }

  function endorseScreen(c) {
    const f = c.form;
    if (!f || f.status !== 'Waiting for endorsement' || !isHandling(c)) return noAccess(`Endorse ${f?.ref || ''}`, 'This form is not waiting for your endorsement.', `#/case/${encodeURIComponent(c.id)}/horbat`);
    const ck = ui.checklist[c.id] || (ui.checklist[c.id] = {});
    const n = proofCount(c);
    const q = (key, label) => `<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="field__label" style="margin-block-end:6px">${label}</legend><div class="radios">
      <label><input type="radio" name="ck-${key}" value="yes" data-act="check" data-case="${esc(c.id)}" data-k="${key}"${ck[key] === 'yes' ? ' checked' : ''}> Yes</label>
      <label><input type="radio" name="ck-${key}" value="no" data-act="check" data-case="${esc(c.id)}" data-k="${key}"${ck[key] === 'no' ? ' checked' : ''}> No</label></div></fieldset>`;
    const all = ['a', 'b', 'c'].every((k) => ck[k] === 'yes');
    const anyNo = ['a', 'b', 'c'].some((k) => ck[k] === 'no');
    const ev = c.interviews.map((i) => `<div><p class="detail__value" style="font-weight:600">${esc(fmtDT(i.at))} · ${esc(i.mode)}</p>
      <p class="sub">${i.candidates.map((id) => { const x = c.candidates.find((y) => y.id === id); return `${esc(x?.name)} — ${esc(i.results[id] || 'pending')}`; }).join(' · ')}</p>
      ${i.proof ? `<span class="file" style="margin-block-start:6px">${icon('file', 14)}${esc(i.proof)}</span>` : pill('No proof', 'red')}</div>`).join('');
    const body = `<section class="card"><h2 class="card__title">Submitted form</h2><div class="details">
        ${detail('Form type', f.type)}${detail('Posts asked', f.postsAsked)}${detail('Posts requested', c.posts)}${detail('Filled locally', c.filledLocally ?? hiredCount(c))}${detail('Employer justification', f.justification, true)}</div></section>
      <section class="card stack"><h2 class="card__title">Interview evidence</h2>${ev}
        ${n >= D.RULES.minProof ? notice('green', 'ok', `Interview proof for ${n} of the minimum ${D.RULES.minProof} local candidates.`) : notice('red', 'sla', `Only ${n} of ${D.RULES.minProof} local candidates have interview proof. Endorse stays disabled until the minimum is met.`)}</section>
      <section class="card stack"><h2 class="card__title">Endorsement checklist</h2>
        ${q('a', 'Interview done with proof?')}${q('b', 'Candidates met the criteria?')}${q('c', 'Form complete?')}
        <p class="field__hint">All three Yes: endorse and send to PAPD. Any No: return the form to the employer with a reason.</p></section>`;
    const footer = `<button type="button" class="btn btn--ghost" data-act="return-form" data-id="${esc(c.id)}"${anyNo ? '' : ' disabled'}>Return</button>
      <button type="button" class="btn btn--primary" data-act="endorse" data-id="${esc(c.id)}"${all && n >= D.RULES.minProof ? '' : ' disabled'}>Endorse and send to PAPD</button>`;
    return layout({ top: topBack(`Endorse ${f.ref}`, `#/case/${encodeURIComponent(c.id)}/horbat`), body, footer });
  }

  // ----- Supervisor extras -----
  SCREENS.closures = () => {
    if (role() !== 'sup') return SCREENS.home();
    const t = Object.entries(db.targets).map(([k, v]) => {
      const o = officer(k); const open = recCases().filter((c) => isOpen(c) && c.officer === k).length; const pct = Math.round((v.done / v.target) * 100);
      return `<section class="card"><div class="row" style="gap:11px"><span class="avatar avatar--sm">${esc(o.initials)}</span><div style="flex:1"><p class="person__name">${esc(o.name)}</p>
        <p class="person__meta">${esc(o.grade)} · ${open} open · ${plural(v.filled, 'post')} filled locally</p></div><span class="h2" style="color:${pct >= 100 ? 'var(--green)' : 'var(--navy)'}">${v.done} / ${v.target}</span></div>
        <div class="bar${pct >= 100 ? ' bar--green' : ''}" role="img" aria-label="${v.done} of ${v.target} closures"><span style="inline-size:${Math.min(100, pct)}%"></span></div></section>`;
    }).join('');
    const closed = recCases().filter((c) => !isOpen(c)).sort((a, b) => b.closed.date.localeCompare(a.closed.date));
    const body = `<div class="chips"><span class="tag tag--blue">SKT 2026</span><span class="tag">Selangor</span></div>
      <div class="list">${t}</div>
      <h2 class="h2">Closed cases</h2>
      <div class="list">${closed.map((c) => `<a class="case-card" href="#/case/${encodeURIComponent(c.id)}"><span class="case-card__top"><span class="case-card__ref">${esc(c.id)}</span>${pill(c.closed.reason, c.closed.reason === 'All posts filled' ? 'green' : '')}</span>
        <p class="case-card__title">${esc(c.title)}</p><p class="case-card__meta">${esc(officer(c.officer).name)} · ${esc(c.group)}</p>
        <p class="case-card__meta">Closed ${esc(fmtDate(c.closed.date))} · ${c.closed.filled} of ${plural(c.posts, 'post')} filled locally</p></a>`).join('') || empty('No closed cases.')}</div>`;
    return layout({ top: topBack('Closures and Targets', '#/home'), body });
  };

  // ----- PAPD case -----
  SCREENS.papd = (r) => {
    const p = papdById(r.parts[1]);
    if (!canOpenPapd(p) || session.dept !== 'papd') return noAccess(r.parts[1] || 'PAPD case', 'This PAPD case is not in your data scope.', '#/basket');
    const tab = ['overview', 'score', 'decision', 'timeline'].includes(r.parts[2]) ? r.parts[2] : 'overview';
    const base = `#/papd/${encodeURIComponent(p.id)}`;
    const tabs = [['overview', 'Overview'], ['score', 'Score'], ['decision', 'Decision'], ['timeline', 'Timeline']]
      .map(([k, l]) => `<a role="tab" href="${base}/${k}" aria-selected="${k === tab}">${l}</a>`).join('');
    const head = `<div class="case-head"><p class="h1">${esc(p.title)}</p><p class="sub">${esc(p.employer)} · ${esc(p.hiring)} · ${plural(p.posts, 'post')} asked</p>
      <div class="chips">${pill(p.stage, STAGE_TONE[p.stage])}${pastTarget(p) ? pill('Past review target', 'red') : ''}${p.score && role() === 'cert' ? pill(`Score ${p.score.total.toFixed(2)}`) : ''}</div>
      <nav class="tabs" role="tablist" aria-label="PAPD case sections">${tabs}</nav></div>`;
    const T = { overview: papdOverview, score: papdScore, decision: papdDecision, timeline: papdTimeline }[tab](p);
    return layout({ top: topBack(p.id, '#/basket'), body: head + T.body, footer: T.footer || '' });
  };

  function papdOverview(p) {
    const admin = role() === 'admin';
    const body = `<section class="card"><h2 class="card__title">Intake and exemption check</h2><div class="details">
        ${detail('Date received', fmtDT(p.received))}${detail('Exemption result', p.exempt ? 'Exempt' : 'Not exempt')}${detail('Rule applied', p.rule)}${detail('Recommending Officer', p.rec ? papdOfficer(p.rec).name : '—')}
        ${p.cert ? detail('Certifying Officer', papdOfficer(p.cert).name) : ''}${p.stage !== 'Exempt' ? detail('Working days', `${p.workingDays} of ${D.RULES.papdTargetDays}`) : ''}</div>
        ${p.exempt ? notice('blue', 'info', 'The employer was notified by email and push that PAPD is not needed, and directed to XpatGateway.') : ''}
        ${admin && p.stage === 'To recommend' ? `<button type="button" class="btn btn--ghost btn--block" data-act="reassign-rec" data-id="${esc(p.id)}">Reassign officer</button>` : ''}</section>
      <section class="card"><h2 class="card__title">Case and employer</h2><div class="details">
        ${detail('Recruitment case', p.company.recCase)}${detail('Language', p.language)}${detail('Company', p.employer)}${detail('Registration no.', p.company.reg)}
        ${detail('Address', p.company.address, true)}${detail('Contact', p.company.contact, true)}</div>
        ${admin && p.stage !== 'Letter issued' ? `<button type="button" class="btn btn--ghost btn--block" data-act="correct" data-id="${esc(p.id)}">Correct information</button>` : ''}</section>
      <section class="card"><h2 class="card__title">Interview details and endorsed form</h2>
        <p class="sub">${esc(fmtDT(p.interview.at))} · ${esc(p.interview.note)}</p><span class="file">${icon('file', 14)}${esc(p.interview.proof)}</span>
        <div class="details">${detail('Form', p.hor)}${detail('Endorsed by', `${p.interview.endorsedBy} · ${fmtDM(p.interview.endorsedAt)}`)}</div></section>`;
    return { body };
  }

  function papdScore(p) {
    if (!p.score) return { body: `<section class="card">${empty('No score: the case is exempt from PAPD.')}</section>` };
    const rows = p.score.items.map((x) => `<div class="score-row"><div class="score-row__top"><span>${esc(x.label)}</span><span>${x.value.toFixed(2)}</span></div>
      <p class="score-row__meta">${esc(x.detail)} · ${x.points} points × ${x.weight}%</p><div class="bar ${x.points >= 80 ? 'bar--green' : 'bar--amber'}"><span style="inline-size:${x.points}%"></span></div></div>`).join('');
    const body = `<div class="score"><div><p class="score__value">${p.score.total.toFixed(2)}</p><p class="score__of">out of 100</p></div>
      <p class="score__note">Collected from MYFutureJobs, Lindung Kerjaya and ASSIST. Rule based, not an AI model.</p></div>
      <section class="card"><h2 class="card__title">Score breakdown</h2>${rows}</section>`;
    const footer = role() === 'rec' && p.stage === 'To recommend' && p.rec === session.user ? `<button type="button" class="btn btn--primary" data-act="recommend" data-id="${esc(p.id)}">Recommend</button>` : '';
    return { body, footer };
  }

  function papdDecision(p) {
    const r = p.recommendation; const dcs = p.decision;
    let body = '';
    if (p.exempt) body = notice('blue', 'info', 'Exempt cases have no recommendation, certification or PAPD letter.');
    else {
      body += `<section class="card"><div class="card__head"><h2 class="card__title">Recommendation</h2>${r ? pill(r.status, r.status === 'Not recommended' ? 'red' : 'green') : pill('Not yet')}</div>
        ${r ? `<div class="details">${detail('Number recommended', `${r.number} of ${p.posts}`)}${detail('Recommended by', papdOfficer(r.by).name)}${detail('Date', fmtDT(r.at))}${detail('Comments', r.comments, true)}</div>`
          : `<p class="sub">Waiting for ${esc(papdOfficer(p.rec).name)} to review the case and score.</p>`}</section>
        <section class="card"><div class="card__head"><h2 class="card__title">Certification</h2>${dcs ? pill(dcs.result, dcs.result === 'Supported' ? 'green' : 'red') : ''}</div>
        ${dcs ? `<div class="details">${detail('Certified by', papdOfficer(dcs.by).name)}${detail('Date', fmtDT(dcs.at))}${detail('Comments', dcs.comments, true)}</div>`
          : `<p class="sub">${r ? `${esc(papdOfficer(p.cert).name)} reviews the recommendation and score, then decides supported or not supported.` : 'Starts after the recommendation.'}</p>`}</section>`;
      if (p.letter) body += `<section class="card"><div class="card__head"><h2 class="card__title">Decision letter</h2>${pill(p.letter.type, p.letter.approved ? 'green' : 'red')}</div>
        <div class="details">${detail('Letter reference', p.letter.ref)}${detail('Letter date', fmtDate(p.letter.date))}${detail('Number approved', `${p.letter.approved} of ${p.posts}`)}${p.handoff ? detail('Hand-off', `${p.handoff.target} · ${p.handoff.status}`) : ''}</div>
        <a class="btn btn--ghost btn--block" href="#/letter/${encodeURIComponent(p.id)}">View letter</a></section>`;
    }
    const footer = role() === 'cert' && p.stage === 'To certify' && p.cert === session.user ? `<button type="button" class="btn btn--primary" data-act="certify" data-id="${esc(p.id)}">Certify</button>` : '';
    return { body, footer };
  }

  function papdTimeline(p) {
    const stageList = `<ul class="timeline">${p.stages.map((s) => `<li><p class="timeline__when">${esc(fmtDT(s.at))}</p><p class="timeline__what"><b>${esc(s.stage)}</b> — ${esc(s.officer)}</p></li>`).join('')}</ul>`;
    const corr = (p.corrections || []).map((x) => `<li><p class="timeline__when">${esc(fmtDT(x.at))} · ${esc(x.by)}</p><p class="timeline__what"><b>${esc(x.field)}</b>: ${esc(x.from)} → ${esc(x.to)}</p></li>`).join('');
    const body = `<section class="card"><h2 class="card__title">Progress</h2>${steps(p)}</section>
      <section class="card"><h2 class="card__title">Stages reached</h2>${stageList}<p class="field__hint">Working days are counted per stage and officer for the monthly PAPD reports.</p></section>
      ${corr ? `<section class="card"><h2 class="card__title">Correction history</h2><ul class="timeline">${corr}</ul></section>` : ''}
      <section class="card"><h2 class="card__title">Case history</h2>${activityList(p.history)}</section>`;
    return { body };
  }

  // ----- Letter -----
  SCREENS.letter = (r) => {
    const p = papdById(r.parts[1]);
    const back = session.dept === 'papd' ? `#/papd/${encodeURIComponent(r.parts[1])}/decision` : p?.rc ? `#/case/${encodeURIComponent(p.rc)}/horbat` : '#/home';
    if (!p || !p.letter || !canOpenPapd(p)) return noAccess(r.parts[1] || 'Letter', 'This letter is not in your data scope.', back);
    const l = p.letter; const approved = l.approved > 0;
    const body = `${notice('green', 'ok', approved ? `Letter issued and the employer notified. The case was sent to ${esc(p.handoff?.target)}.` : 'Letter issued and the employer notified. The employer can advertise again.')}
      <article class="letter" aria-label="Decision letter">
        <div class="letter__head"><span class="logo"><span class="logo__my">MYFuture</span><span class="logo__jobs">Jobs</span></span><span class="small muted">PERKESO · PAPD</span></div>
        <p style="color:var(--blue);margin-block-start:8px">${esc(l.type)} · ${esc(fmtDate(l.date))}</p>
        <p>To: ${esc(p.employer)}<br>${esc(p.company.address)}</p>
        <p>PAPD reference: ${esc(p.id)}<br>Post: ${esc(p.title)}</p>
        <p>${letterBody(p)}</p>
        <div class="letter__qr"><span id="qr" aria-hidden="true"></span><span class="small">Scan to verify this letter.<br><strong>${esc(l.ref)}</strong></span></div>
      </article>
      ${p.handoff ? `<section class="card"><h2 class="card__title">Hand-off</h2><div class="details">${detail('Target', p.handoff.target)}${detail('Number approved', `${l.approved} of ${p.posts}`)}</div>
        <div class="row"><span class="detail__label">Status</span>${pill(p.handoff.status, 'blue')}</div></section>` : ''}`;
    return {
      html: layout({ top: topBack(l.ref, back), body, footer: `<button type="button" class="btn btn--primary" data-act="download-letter" data-id="${esc(p.id)}">${icon('download', 18)} Download letter</button>` }),
      after: () => qrSvg(verifyUrl(l)).then((svg) => { const el = document.getElementById('qr'); if (el) el.innerHTML = svg; }),
    };
  };
  const verifyUrl = (l) => `https://myfuturejobs.gov.my/verify/${encodeURIComponent(l.ref)}`;
  const qrSvg = (value) => (window.QRCode ? window.QRCode.toString(value, { type: 'svg', margin: 1, color: { dark: '#13235b', light: '#ffffff' } }) : Promise.resolve(''));
  function letterBody(p) {
    const l = p.letter;
    if (l.approved > 0) return `Your application to hire expatriate staff is supported. ${l.approved} of the ${plural(p.posts, 'post')} asked ${l.approved === 1 ? 'is' : 'are'} approved. Your case has been sent to ${esc(p.handoff?.target)}. Please continue your application there.`;
    return 'Your application to hire expatriate staff is not supported, because the post can be filled by local candidates. You can advertise the vacancy again on MYFutureJobs.';
  }

  // ----- Reports -----
  SCREENS.reports = () => {
    if (role() !== 'admin') return SCREENS.home();
    const inMonth = db.papd.filter((p) => p.received.startsWith(ui.reportMonth));
    const issued = db.papd.filter((p) => p.letter && p.letter.date.startsWith(ui.reportMonth));
    const approved = issued.filter((p) => p.letter.approved > 0);
    const perOfficer = Object.entries(D.PAPD_OFFICERS).map(([k, o]) => {
      const mine = db.papd.filter((p) => (o.title === 'Recommending' ? p.rec === k : p.cert === k) && !p.exempt);
      if (!mine.length) return '';
      const avg = mine.reduce((s, p) => s + p.workingDays, 0) / mine.length;
      return `<div class="person"><span class="person__text"><span class="person__name" style="display:block">${esc(o.name)}</span><span class="person__meta">${o.title === 'Recommending' ? 'To recommend' : 'To certify'} · ${plural(mine.length, 'case')}</span></span>
        <span style="text-align:end"><span class="detail__value" style="display:block;font-weight:700">${avg.toFixed(1)} days</span>${avg <= D.RULES.papdTargetDays ? pill('On target', 'green') : pill('Over target', 'red')}</span></div>`;
    }).join('');
    const months = [['2026-11', 'November 2026']];
    const body = `<div class="field"><label class="field__label" for="f-month">Report month</label><div class="with-btn">
        <select class="select" id="f-month" data-change="report-month">${months.map(([v, l]) => `<option value="${v}"${ui.reportMonth === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
        <button type="button" class="square-btn" data-act="download-report" aria-label="Download report as CSV">${icon('download', 20)}</button></div></div>
      <div class="stats">
        ${stat('Received', inMonth.length)}${stat('Letters issued', issued.length)}
        ${stat('Approved', approved.length, `${approved.reduce((s, p) => s + p.letter.approved, 0)} posts approved`)}${stat('Rejected', issued.length - approved.length)}
        ${stat('Exempt', inMonth.filter((p) => p.exempt).length)}${stat('Open, past target', db.papd.filter(pastTarget).length, '', '', db.papd.some(pastTarget) ? 'red' : '')}
      </div>
      <h2 class="h2">Working days per stage</h2><div class="card people" style="padding-block:4px">${perOfficer}</div>
      <p class="field__hint">For the monthly operations meeting. The full reports are also on the web.</p>`;
    return layout({ top: topBack('Reports', '#/home'), body });
  };

  // ===================== Version 2: Special referrals (Rujukan Khas) =====================
  // RS officers work their own referrals; the supervisor reviews closures; HQ registers and assigns on the web.
  const RK = D.REFERRAL;
  function rkAccess() {
    if (session.dept !== 'recruitment') return 'none';
    if (role() === 'ro') return D.OFFICERS[session.user]?.group === 'RS' ? 'officer' : 'none';
    if (role() === 'sup') return 'state';
    return 'none';
  }
  function rkVisible() {
    const a = rkAccess();
    if (a === 'officer') return db.referrals.filter((r) => r.officer === session.user);
    if (a === 'state') return db.referrals.filter((r) => D.OFFICERS[r.officer]?.state === 'Selangor');
    return [];
  }
  const rkInts = (refs) => { const ids = new Set(refs.map((r) => r.id)); return db.interventions.filter((i) => ids.has(i.referralId)); };
  const rkPlaced = (r) => !!(r.rtw?.date && r.rtw.employer && r.rtw.position);
  const rkActive = (r) => ['Open', 'In progress', 'Pending closure'].includes(r.status);
  const rkWork = (r) => !!r && rkAccess() === 'officer' && r.officer === session.user && !['Pending closure', 'Closed', 'Transferred'].includes(r.status);
  const rkAge = (r) => Math.max(0, Math.round((new Date(r.status === 'Closed' && r.closure?.decidedAt ? r.closure.decidedAt : `${D.TODAY}T12:00`) - new Date(r.receivedAt)) / 86400000));
  const RK_TONE = { Open: 'blue', 'In progress': 'amber', 'Pending closure': 'amber', Closed: 'green', Transferred: '', Normal: '', High: 'amber', Critical: 'red',
    'Awaiting feedback': 'amber', Shortlisted: 'blue', 'Interview scheduled': 'blue', 'Not shortlisted': 'red', 'Employer declined': 'red', Offered: 'green', Placed: 'green', Withdrawn: '' };
  const rkPill = (s) => pill(s, RK_TONE[s] ?? '');
  function rkCounts(refs) {
    return { total: refs.length, active: refs.filter(rkActive).length, ints: rkInts(refs).length, placed: refs.filter(rkPlaced).length, pending: refs.filter((r) => r.status === 'Pending closure').length };
  }
  const rkStats = (refs) => { const n = rkCounts(refs); return `<div class="stats">${stat('Special referrals', n.total, 'Unique individuals')}${stat('Active', n.active, 'Open, in progress or pending closure')}${stat('Interventions', n.ints, 'CVs sent to employers')}${stat('Placed', n.placed, 'With a complete RTW', '', 'green')}</div>`; };

  function rkCard(r) {
    const n = db.interventions.filter((i) => i.referralId === r.id).length;
    const age = rkAge(r);
    return `<a class="case-card" href="#/referral/${encodeURIComponent(r.id)}">
      <span class="case-card__top"><span class="case-card__ref">${esc(r.id)}</span>${rkPill(r.status)}</span>
      <p class="case-card__title">${esc(r.name)}</p>
      <p class="case-card__meta">${esc(r.category)} · ${esc(officer(r.officer).name)}</p>
      <p class="case-card__meta${rkActive(r) && age > 30 ? ' case-card__meta--late' : ''}">${esc(`Received ${fmtDM(r.receivedAt)} · ${age} days · ${plural(n, 'intervention')}`)}</p>
      <div class="chips" style="margin-block-start:6px">${rkPill(r.urgency)}${rkPlaced(r) ? pill('Placed', 'green') : ''}</div></a>`;
  }

  function intCard(i, { person = false } = {}) {
    const r = db.referrals.find((x) => x.id === i.referralId);
    const last = i.followUps.at(-1);
    return `<section class="card"><div class="card__head"><span class="case-card__ref">${esc(i.id)}</span>${rkPill(i.status)}</div>
      <p class="case-card__title" style="margin:0">${esc(i.employer)}</p><p class="sub">${esc(i.position)}${i.caseId ? ` · ${esc(i.caseId)}` : ' · outside the work basket'}</p>
      ${person ? `<p class="sub">${esc(r?.name)} · ${esc(officer(r?.officer).name)}</p>` : ''}
      <p class="sub">CV sent ${esc(fmtDate(i.cvDate))} · last follow-up ${esc(fmtDate(last?.date))}</p>
      <div class="row"><button type="button" class="btn btn--ghost btn--sm" style="flex:1" data-act="rk-history" data-id="${esc(i.id)}">History</button>
        ${rkWork(r) ? `<button type="button" class="btn btn--primary btn--sm" style="flex:1" data-act="rk-follow" data-id="${esc(i.id)}">Add follow-up</button>` : ''}</div></section>`;
  }

  SCREENS.referrals = (r) => {
    if (session.dept !== 'recruitment') return SCREENS.home();
    const a = rkAccess();
    if (a === 'none') {
      // As in the Report Card: the RE officer sees the module, but their access is not set up.
      return layout({ top: topBack('Special Referrals', '#/home'), body: `<p class="h1" style="font-size:20px">Special Referrals</p>
        <p class="sub">This module is shown according to the access set out in the attachment.</p>
        ${notice('blue', 'info', 'This demo module follows the RS and HQ roles in the attachment. RE access has not been configured yet.')}` });
    }
    const refs = rkVisible();
    const tabs = [['overview', 'Overview'], ['list', a === 'officer' ? 'My referrals' : 'All'], ['interventions', 'Interventions'], ...(a === 'state' ? [['closure', 'Closure review']] : []), ['performance', 'Performance']];
    const tab = tabs.some(([k]) => k === r.q.get('tab')) ? r.q.get('tab') : 'overview';
    const nav = `<nav class="tabs" role="tablist" aria-label="Special referral views">${tabs.map(([k, l]) => `<a role="tab" href="#/referrals?tab=${k}" aria-selected="${k === tab}">${esc(l)}</a>`).join('')}</nav>`;
    let body = '';
    if (tab === 'overview') {
      const ints = rkInts(refs);
      const watch = refs.filter((x) => rkActive(x) && (x.urgency === 'Critical' || rkAge(x) > 30));
      const n = rkCounts(refs);
      body = `${rkStats(refs)}
        <section class="card"><h2 class="card__title">Referrals by status</h2>${bars(RK.STATUSES.map((s) => ({ label: s, value: refs.filter((x) => x.status === s).length, tone: s === 'Closed' ? 'green' : s === 'Pending closure' ? 'amber' : 'blue', href: `#/referrals?tab=list&s=${encodeURIComponent(s)}` })), refs.length)}</section>
        <section class="card"><h2 class="card__title">Employer responses</h2>${bars(RK.RESPONSES.map((s) => ({ label: s, value: ints.filter((i) => i.status === s).length, tone: RK_TONE[s] === 'green' ? 'green' : RK_TONE[s] === 'red' ? 'red' : 'blue' })).filter((x) => x.value), ints.length)}</section>
        <section class="card"><h2 class="card__title">How a referral moves</h2>
          <div class="flow"><span>Registered by HQ</span><i>→</i><span>Profiling</span><i>→</i><span>CVs sent</span><i>→</i><span>Follow-up</span><i>→</i><span>Return to work</span><i>→</i><span>Closure reviewed</span></div>
          <p class="sub">${n.pending ? `<b class="text-red">${plural(n.pending, 'referral is', 'referrals are')} waiting for closure review.</b> ` : ''}A person can have many interventions but counts as one placement. HQ registers and assigns referrals on the web.</p></section>
        <h2 class="h2">Priority and ageing watchlist</h2><p class="sub">Active referrals marked Critical or open for more than 30 days.</p>
        <div class="list">${watch.map(rkCard).join('') || empty('No active referral is Critical or older than 30 days.')}</div>`;
    } else if (tab === 'list') {
      const s = r.q.get('s');
      if (s) { ui.rkFilter = s; history.replaceState(null, '', '#/referrals?tab=list'); }
      const q = ui.rkQuery.trim().toLowerCase();
      const list = refs.filter((x) => (ui.rkFilter === 'all' || x.status === ui.rkFilter) && matches(q, x.id, x.name, x.ic, officer(x.officer).name));
      body = `<div class="search"><label class="search__box">${icon('search', 18)}<span class="sr-only">Search</span><input id="f-rk-search" type="search" data-input="rkQuery" value="${esc(ui.rkQuery)}" placeholder="Name, referral or officer" autocomplete="off"></label></div>
        <div class="filters" role="group" aria-label="Filter by status">${[['all', 'All', refs.length], ...RK.STATUSES.map((x) => [x, x, refs.filter((y) => y.status === x).length])].map(([k, l, c]) => `<button type="button" class="filter" data-act="rk-filter" data-f="${esc(k)}" aria-pressed="${ui.rkFilter === k}">${esc(l)} · ${c}</button>`).join('')}</div>
        <p class="sub">${plural(list.length, 'individual')} · <button type="button" class="link-btn" data-act="rk-csv">Download CSV</button></p>
        <div class="list">${list.map(rkCard).join('') || empty('No referrals match.')}</div>`;
    } else if (tab === 'interventions') {
      const ints = rkInts(refs).sort((x, y) => y.cvDate.localeCompare(x.cvDate));
      body = `<p class="sub">Each CV sent to an employer has its own record and follow-ups.</p><div class="list">${ints.map((i) => intCard(i, { person: true })).join('') || empty('No interventions yet.')}</div>`;
    } else if (tab === 'closure') {
      const pending = refs.filter((x) => x.status === 'Pending closure');
      body = `<p class="sub">Officers propose closure; you approve it or return it for more action. Closing does not always mean the person was placed.</p>
        <div class="list">${pending.map((x) => `<section class="card"><div class="card__head"><a class="case-card__ref" href="#/referral/${encodeURIComponent(x.id)}/closure">${esc(x.id)}</a>${rkPill(x.status)}</div>
          <p class="case-card__title" style="margin:0">${esc(x.name)}</p><p class="sub">${esc(officer(x.officer).name)} · proposed ${esc(fmtDate(x.closure?.proposedAt))}</p>
          <div class="details">${detail('Closure reason', x.closure?.reason, true)}${detail('Justification', x.closure?.justification, true)}${detail('Return to work', rkPlaced(x) ? 'Complete' : 'None')}</div>
          <div class="row"><button type="button" class="btn btn--ghost btn--sm" style="flex:1" data-act="rk-decide" data-id="${esc(x.id)}" data-ok="0">Return</button>
            <button type="button" class="btn btn--primary btn--sm" style="flex:1" data-act="rk-decide" data-id="${esc(x.id)}" data-ok="1">Approve</button></div></section>`).join('') || empty('No referral is waiting for closure review.')}</div>`;
    } else {
      const ids = [...new Set(refs.map((x) => x.officer))];
      body = `${rkStats(refs)}<h2 class="h2">By officer</h2><div class="list">${ids.map((id) => {
        const n = rkCounts(refs.filter((x) => x.officer === id));
        return `<section class="card"><div class="card__head"><p class="person__name">${esc(officer(id).name)}</p><span class="h2 text-green">${n.total ? ((n.placed / n.total) * 100).toFixed(0) : 0}%</span></div>
          <div class="details">${detail('Referrals', n.total)}${detail('Active', n.active)}${detail('Interventions', n.ints)}${detail('Placed', n.placed)}</div></section>`;
      }).join('')}</div><p class="field__hint">An intervention is one CV sent; a placement is a person with a complete return-to-work record. Placements are not added to the recruitment cases’ posts filled.</p>`;
    }
    return layout({ top: topBack('Special Referrals', '#/home'), body: nav + body });
  };

  SCREENS.referral = (r) => {
    const x = rkVisible().find((y) => y.id === r.parts[1]);
    if (!x) return rkAccess() === 'none' ? SCREENS.referrals(r) : noAccess(r.parts[1] || 'Referral', 'This referral is not assigned to you or is outside your area.', '#/referrals?tab=list');
    const tab = ['profiling', 'interventions', 'rtw', 'closure'].includes(r.parts[2]) ? r.parts[2] : 'profiling';
    const ints = db.interventions.filter((i) => i.referralId === x.id);
    const work = rkWork(x);
    const base = `#/referral/${encodeURIComponent(x.id)}`;
    const tabs = [['profiling', 'Profiling'], ['interventions', `Interventions (${ints.length})`], ['rtw', 'Return to work'], ['closure', 'Closure']]
      .map(([k, l]) => `<a role="tab" href="${base}/${k}" aria-selected="${k === tab}">${l}</a>`).join('');
    const head = `<div class="case-head"><p class="h1">${esc(x.name)}</p><p class="sub">${esc(officer(x.officer).name)} · received ${esc(fmtDate(x.receivedAt))} · ${rkAge(x)} days</p>
      <div class="chips">${rkPill(x.status)}${rkPill(x.urgency)}${rkPlaced(x) ? pill('Placed', 'green') : ''}</div><nav class="tabs" role="tablist" aria-label="Referral sections">${tabs}</nav></div>
      ${x.status === 'Pending closure' ? notice('amber', 'clock', rkAccess() === 'state' ? 'Closure proposed. Approve or return it under Closure.' : 'Closure proposed. The record is locked while your supervisor reviews it.') : ''}
      ${x.closure?.returnNote && x.status === 'In progress' ? notice('red', 'info', `Closure returned: ${esc(x.closure.returnNote)}`) : ''}`;
    const P = x.profile || {};
    let body = ''; let footer = '';
    if (tab === 'profiling') {
      body = `<section class="card"><div class="card__head"><h2 class="card__title">Referral record</h2>${pill('Set by HQ')}</div><div class="details">
          ${detail('IC number', maskIC(x.ic))}${detail('Phone', x.phone)}${detail('E-mail', x.email, true)}${detail('Category', x.category)}${detail('Employment status', x.employmentStatus)}
          ${detail('Caruman Assist', x.carumanAssist)}${detail('Motivation stage', x.motivation)}${detail('MYFutureJobs status', x.mfjStatus)}</div></section>
        <section class="card"><h2 class="card__title">Background and preferences</h2><div class="details">
          ${detail('Education', P.education)}${detail('Field of study', P.studyField)}${detail('Current or last position', P.currentPosition)}${detail('Expected salary', P.expectedSalary ? rm(P.expectedSalary) : '')}
          ${detail('Preferred position 1', P.preferredPosition1)}${detail('Industry 1', P.industry1)}${detail('Preferred position 2', P.preferredPosition2)}${detail('Industry 2', P.industry2)}
          ${detail('Preferred location', P.preferredLocation)}${detail('Availability', P.availability)}${detail('Referring ESO officer', P.referringOfficer, true)}${detail('Officer remarks', x.remarks, true)}</div></section>`;
      if (work) footer = `<button type="button" class="btn btn--primary" data-act="rk-profile" data-id="${esc(x.id)}">Update profiling</button>`;
    } else if (tab === 'interventions') {
      body = `<p class="sub">Add a new intervention for each employer or position. The person is never duplicated.</p><div class="list">${ints.map((i) => intCard(i)).join('') || empty('No CVs sent yet.')}</div>`;
      if (work) footer = `<button type="button" class="btn btn--primary" data-act="rk-add" data-id="${esc(x.id)}">Add intervention</button>`;
    } else if (tab === 'rtw') {
      const t = x.rtw || {};
      body = `${rkPlaced(x) ? notice('green', 'ok', `Placed: started at ${esc(t.employer)} on ${esc(fmtDate(t.date))}. Counted once for this person.`) : notice('blue', 'info', 'A placement counts once per person, when the start date, employer and position are confirmed.')}
        <section class="card"><h2 class="card__title">Return-to-work outcome</h2><div class="details">${detail('Start date', t.date ? fmtDate(t.date) : '')}${detail('Employer', t.employer)}${detail('Position', t.position)}${detail('Salary', t.salary ? rm(t.salary) : '')}${detail('Location', t.location)}${detail('Evidence', t.evidence, true)}</div></section>`;
      if (work) footer = `<button type="button" class="btn btn--primary" data-act="rk-rtw" data-id="${esc(x.id)}">${x.rtw ? 'Update RTW' : 'Confirm RTW'}</button>`;
    } else {
      const k = x.closure;
      body = `${k ? `<section class="card"><h2 class="card__title">Closure</h2><div class="details">${detail('Reason', k.reason, true)}${detail('Justification', k.justification, true)}${detail('Proposed', `${fmtDate(k.proposedAt)} · ${k.proposedBy}`, true)}
          ${detail('Decision', k.decidedAt ? `Approved ${fmtDate(k.decidedAt)} · ${k.decidedBy}` : k.returnNote ? 'Returned for more action' : 'Waiting for review', true)}${k.note ? detail('Approval note', k.note, true) : ''}</div></section>` : `<section class="card">${empty('No closure proposed yet.')}</section>`}
        ${work && !ints.length ? notice('blue', 'info', 'Record at least one intervention before proposing closure.') : ''}
        <section class="card"><h2 class="card__title">Activity</h2>${activityList(x.activity)}</section>`;
      if (work && ints.length) footer = `<button type="button" class="btn btn--primary" data-act="rk-propose" data-id="${esc(x.id)}">Propose closure</button>`;
      if (rkAccess() === 'state' && x.status === 'Pending closure') footer = `<button type="button" class="btn btn--ghost" data-act="rk-decide" data-id="${esc(x.id)}" data-ok="0">Return</button><button type="button" class="btn btn--primary" data-act="rk-decide" data-id="${esc(x.id)}" data-ok="1">Approve</button>`;
    }
    return layout({ top: topBack(x.id, '#/referrals?tab=list'), body: head + body, footer });
  };

  // ===================== Version 2: ES inspection (Naziran ES) =====================
  const NZ = D.INSPECTION;
  const NZ_TONE = { Submitted: 'blue', 'Under review': 'amber', 'In action': 'amber', 'More information needed': 'red', Resolved: 'green' };
  function nzVisible() {
    if (session.dept !== 'recruitment') return [];
    if (role() === 'sup') return db.inspections.filter((x) => x.reporter.state === 'Selangor');
    return db.inspections.filter((x) => x.raisedBy === session.user);
  }
  SCREENS.nz = (r) => {
    if (session.dept !== 'recruitment') return SCREENS.home();
    if (r.parts[1] === 'new') return nzForm();
    if (r.parts[1]) return nzDetail(r.parts[1], r.q.get('new') === '1');
    const all = nzVisible();
    const q = ui.nzQuery.trim().toLowerCase();
    const list = all.filter((x) => (ui.nzFilter === 'all' || x.status === ui.nzFilter) && matches(q, x.id, x.title, x.unit, x.subcategory, x.reporter.name)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const fresh = all.filter((x) => x.status === 'Submitted').length; const done = all.filter((x) => x.status === 'Resolved').length;
    const body = `<p class="sub">Naziran ES: report a problem with an employer, a jobseeker or the system, with evidence. ${role() === 'sup' ? 'You see the reports raised in Selangor.' : 'You see the reports you raised.'}</p>
      <div class="stats">${stat('All reports', all.length)}${stat('New', fresh, 'Waiting for review')}${stat('Being acted on', all.length - fresh - done, 'Under review or in action')}${stat('Resolved', done, '', '', 'green')}</div>
      <div class="search"><label class="search__box">${icon('search', 18)}<span class="sr-only">Search</span><input id="f-nz-search" type="search" data-input="nzQuery" value="${esc(ui.nzQuery)}" placeholder="Ticket, title or officer" autocomplete="off"></label></div>
      <div class="filters" role="group" aria-label="Filter by status">${[['all', 'All', all.length], ...NZ.STATUSES.map((s) => [s, s, all.filter((x) => x.status === s).length])].map(([k, l, c]) => `<button type="button" class="filter" data-act="nz-filter" data-f="${esc(k)}" aria-pressed="${ui.nzFilter === k}">${esc(l)} · ${c}</button>`).join('')}</div>
      <div class="list">${list.map((x) => `<a class="case-card" href="#/nz/${encodeURIComponent(x.id)}"><span class="case-card__top"><span class="case-card__ref">${esc(x.id)}</span>${pill(x.status, NZ_TONE[x.status])}</span>
        <p class="case-card__title">${esc(x.title)}</p><p class="case-card__meta">${esc(x.unit)} · ${esc(x.category)} · ${esc(x.subcategory)}</p>
        <p class="case-card__meta">${esc(x.reporter.name)} · ${esc(fmtDate(x.createdAt))} · ${plural(x.files.length, 'file')}</p></a>`).join('') || empty('No reports found.')}</div>`;
    return layout({ top: topBack('ES Inspection', '#/home'), body, footer: '<a class="btn btn--primary" href="#/nz/new">Raise a report</a>' });
  };

  function nzForm() {
    const u = me();
    const opt = (list, ph) => `<option value="">${esc(ph)}</option>${list.map((x) => `<option>${esc(x)}</option>`).join('')}`;
    const f = (id, label, input, hint = '') => `<div class="field"><label class="field__label" for="nz-${id}">${label}</label>${input}${errSlot(id)}${hint ? `<p class="field__hint">${hint}</p>` : ''}</div>`;
    const body = `<form id="nz-form" class="stack" novalidate>
      <p class="sub">All fields are required unless marked optional. At least one evidence file is needed.</p>
      <h2 class="h2">Report details</h2>
      ${f('title', 'Title', '<input class="input" id="nz-title" name="title" maxlength="180" autocomplete="off">', 'A short summary of the problem.')}
      ${f('unit', 'Unit concerned', `<select class="select" id="nz-unit" name="unit" data-change="nz-unit">${opt(Object.keys(NZ.UNITS), 'Select…')}</select>`)}
      ${f('category', 'Category', `<select class="select" id="nz-category" name="category">${opt(NZ.CATEGORIES, 'Select…')}</select>`)}
      ${f('subcategory', 'Subcategory', `<select class="select" id="nz-subcategory" name="subcategory" disabled>${opt([], 'Choose a unit first')}</select>`)}
      ${f('files', 'Evidence files', '<input class="input" id="nz-files" name="files" type="file" multiple data-change="nz-files">', 'Up to 10 MB each and 20 MB in total. No .exe files.')}
      <p class="sub" id="nz-file-names" aria-live="polite"></p>
      ${f('links', 'Links to the suspected misconduct (optional)', '<textarea class="textarea" id="nz-links" name="links" maxlength="20000" placeholder="https://example.test/advert"></textarea>', 'One full http:// or https:// address per line. Do not open suspicious links.')}
      ${f('description', 'Description', '<textarea class="textarea" id="nz-description" name="description" maxlength="12000" style="min-block-size:120px"></textarea>', 'What happened, the impact, what you have done and the help you need.')}
      <h2 class="h2">Your contact details</h2>
      ${f('name', 'Officer name', `<input class="input" id="nz-name" name="name" value="${esc(u.name)}">`)}
      ${f('email', 'PERKESO e-mail', `<input class="input" id="nz-email" name="email" type="email" value="${esc(u.email)}" placeholder="name@perkeso.gov.my">`)}
      ${f('state', 'State', `<select class="select" id="nz-state" name="state">${NZ.STATES.map((x) => `<option${x === 'Selangor' ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>`)}
      ${f('district', 'District or office', `<input class="input" id="nz-district" name="district" value="${esc(u.office.replace('PERKESO ', ''))}">`)}
      ${f('phone', 'PERKESO phone', '<input class="input" id="nz-phone" name="phone" type="tel" placeholder="Office number or extension">')}
      ${f('personal', 'Personal phone (optional)', '<input class="input" id="nz-personal" name="personal" type="tel">')}
      ${notice('blue', 'info', 'Demo only: the report and files stay on this phone. Nothing is sent to a real Naziran ES officer.')}
      <button type="submit" hidden></button></form>`;
    return layout({ top: topBack('Raise a Report', '#/nz'), body, footer: '<a class="btn btn--ghost" href="#/nz">Cancel</a><button type="submit" form="nz-form" class="btn btn--primary">Submit report</button>' });
  }

  function nzDetail(id, isNew) {
    const x = nzVisible().find((y) => y.id === id);
    if (!x) return noAccess(id, 'This report was raised by someone else or is outside your state.', '#/nz');
    const body = `${isNew ? notice('green', 'ok', `Report ${esc(x.id)} was recorded on this phone (demo).`) : ''}
      <div class="case-head"><p class="h1">${esc(x.title)}</p><p class="sub">Submitted ${esc(fmtDT(x.createdAt))}</p><div class="chips">${pill(x.status, NZ_TONE[x.status])}</div></div>
      <section class="card"><h2 class="card__title">Report</h2><div class="details">${detail('Unit', x.unit)}${detail('Category', x.category)}${detail('Subcategory', x.subcategory)}${detail('Last updated', fmtDT(x.updatedAt))}${detail('Description', x.description, true)}</div></section>
      <section class="card"><h2 class="card__title">Evidence files</h2>${x.files.map((f, i) => `<div class="row row--between"><span class="file">${icon('file', 14)}${esc(f.name)} · ${(f.size / 1024).toFixed(1)} KB</span><button type="button" class="link-btn" data-act="nz-download" data-id="${esc(x.id)}" data-i="${i}">Download</button></div>`).join('')}</section>
      <section class="card"><h2 class="card__title">Links to the suspected misconduct</h2>${x.links.length ? `<p class="field__hint">Shown as text only so they are not opened by accident.</p>${x.links.map((l) => `<p class="link-text">${esc(l)}</p>`).join('')}` : empty('No links given.')}</section>
      <section class="card"><h2 class="card__title">Reporter</h2><div class="details">${detail('Officer', x.reporter.name)}${detail('State', x.reporter.state)}${detail('E-mail', x.reporter.email, true)}${detail('District or office', x.reporter.district)}${detail('PERKESO phone', x.reporter.officePhone)}</div></section>
      <section class="card"><h2 class="card__title">Action history</h2><ul class="timeline">${x.history.map((h) => `<li><p class="timeline__when">${esc(fmtDM(h.at))}, ${esc(fmtTime(h.at))} · ${pill(h.status, NZ_TONE[h.status])}</p><p class="timeline__what"><b>${esc(h.by)}</b> — ${esc(h.text || h.note)}</p></li>`).join('')}</ul>
        <p class="field__hint">The Naziran ES officer at HQ updates the action status on the web. You see the replies here.</p></section>`;
    return layout({ top: topBack(x.id, '#/nz'), body });
  }

  // IndexedDB keeps the evidence files on this phone, apart from the demo data.
  function nzStore() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('mfj-mobile-inspection-files', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('files');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function nzSave(id, files) {
    const s = await nzStore();
    await new Promise((resolve, reject) => { const tx = s.transaction('files', 'readwrite'); files.forEach((f, i) => tx.objectStore('files').put(f, `${id}/${i}`)); tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); });
    s.close();
  }
  async function nzLoad(key) {
    try { const s = await nzStore(); const b = await new Promise((res) => { const q = s.transaction('files').objectStore('files').get(key); q.onsuccess = () => res(q.result); q.onerror = () => res(undefined); }); s.close(); return b; } catch { return undefined; }
  }

  async function nzSubmit(form) {
    const fd = new FormData(form);
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('.field__error[data-for]').forEach((el) => { el.hidden = true; });
    const v = (k) => String(fd.get(k) || '').trim();
    const files = [...form.elements.files.files];
    if (!v('title')) return fieldError(form, 'title', 'Enter a title.');
    if (!v('unit')) return fieldError(form, 'unit', 'Choose the unit concerned.');
    if (!v('category')) return fieldError(form, 'category', 'Choose a category.');
    if (!NZ.UNITS[v('unit')]?.includes(v('subcategory'))) return fieldError(form, 'subcategory', 'Choose a subcategory.');
    if (!files.length) return fieldError(form, 'files', 'Attach at least one evidence file.');
    if (files.some((f) => /\.exe$/i.test(f.name))) return fieldError(form, 'files', '.exe files are not allowed.');
    if (files.some((f) => f.size > 10 * 1024 * 1024)) return fieldError(form, 'files', 'Each file must be 10 MB or smaller.');
    if (files.reduce((n, f) => n + f.size, 0) > 20 * 1024 * 1024) return fieldError(form, 'files', 'All files together must be 20 MB or smaller.');
    const links = [...new Set(v('links').split(/\r?\n/).map((l) => l.trim()).filter(Boolean))];
    if (links.length > 20) return fieldError(form, 'links', 'Up to 20 links per report.');
    for (const l of links) {
      let ok = false;
      try { const url = new URL(l); ok = ['http:', 'https:'].includes(url.protocol) && !!url.hostname && !url.username && !/\s/.test(l); } catch { ok = false; }
      if (!ok) return fieldError(form, 'links', `“${l.slice(0, 40)}” is not a valid link. Use full http:// or https:// addresses, one per line.`);
    }
    if (v('description').length < 10) return fieldError(form, 'description', 'Describe the problem in a few sentences.');
    if (!v('name')) return fieldError(form, 'name', 'Enter your name.');
    if (!/^[^\s@]+@perkeso\.gov\.my$/i.test(v('email'))) return fieldError(form, 'email', 'Use your official @perkeso.gov.my e-mail address.');
    if (!v('district')) return fieldError(form, 'district', 'Enter your district or office.');
    if (!/\d/.test(v('phone'))) return fieldError(form, 'phone', 'Enter your office phone.');
    const id = `NZ-2026-${String(db.next.nz++).padStart(4, '0')}`;
    try { await nzSave(id, files); } catch { return fieldError(form, 'files', 'The files could not be saved on this phone. Check that site storage is allowed.'); }
    const at = nowISO();
    db.inspections.push({
      id, title: v('title'), unit: v('unit'), category: v('category'), subcategory: v('subcategory'), description: v('description'), links, raisedBy: session.user,
      files: files.map((f) => ({ name: f.name, size: f.size })),
      reporter: { name: v('name'), email: v('email'), unit: 'Recruitment', state: v('state'), district: v('district'), officePhone: v('phone'), personalPhone: v('personal') },
      createdAt: at, updatedAt: at, status: 'Submitted', history: [{ at, by: v('name'), status: 'Submitted', text: 'Report received.' }],
    });
    save(); go(`#/nz/${id}?new=1`); toast(`Report ${id} submitted.`);
    return true;
  }

  // ===================== Version 2: Reports (recruitment) =====================
  SCREENS.recreports = () => {
    if (session.dept !== 'recruitment') return SCREENS.home();
    const cases = recCases();
    const closed = cases.filter((c) => c.status === 'Closed');
    const late = cases.filter(pastSla);
    const sup = role() === 'sup';
    const groups = ['RE', 'RS'].filter((g) => sup || cases.some((c) => c.group === g));
    const officers = [...new Set(cases.map((c) => c.officer))];
    const showRk = rkAccess() !== 'none';
    const body = `<p class="sub">Case completion, candidates sent and the RE / RS split for ${esc(access().scope)}.</p>
      <div class="stats">
        ${stat('Cases', cases.length, '', '#/basket')}${stat('Candidates sent', cases.reduce((n, c) => n + sentOf(c), 0), 'To employers')}
        ${stat('Posts filled locally', cases.reduce((n, c) => n + filledOf(c), 0), `of ${cases.reduce((n, c) => n + c.posts, 0)} requested`, '', 'green')}
        ${stat('Closed', closed.length, `${cases.length ? Math.round((closed.length / cases.length) * 100) : 0}% of cases`, '#/basket?f=closed', 'green')}
        ${stat('Past SLA', late.length, 'Open cases over their SLA', '#/basket?f=sla', 'red')}</div>
      <section class="card"><h2 class="card__title">Cases by category</h2>${bars(['PAPD', 'MyStep', 'Protégé', 'Normal'].map((k) => { const rows = cases.filter((c) => c.category === k); const l = rows.filter(pastSla).length; return { label: k, sub: `SLA ${D.SLA[k]} working days`, value: rows.length, text: `${rows.length}${l ? ` · ${l} late` : ''}`, href: `#/basket?cat=${encodeURIComponent(k)}` }; }))}</section>
      ${!sup ? '' : `<section class="card"><h2 class="card__title">Performance by group</h2>${groups.map((g) => { const rows = cases.filter((c) => c.group === g); return `<div class="person"><span class="person__text"><span class="person__name" style="display:block">${g} officers · ${plural(rows.length, 'case')}</span>
        <span class="person__meta">${rows.reduce((n, c) => n + sentOf(c), 0)} candidates sent · <span class="text-green">${rows.filter((c) => c.status === 'Closed').length} closed</span> · <span class="text-red">${rows.filter(pastSla).length} past SLA</span></span></span></div>`; }).join('')}
        <p class="field__hint">Cases go to RE or RS by the salary limit set on the web.</p></section>`}
      ${sup ? `<section class="card"><h2 class="card__title">Officer performance</h2>${officers.map((id) => { const rows = cases.filter((c) => c.officer === id); return `<a class="person" href="#/basket?officer=${id}" style="text-decoration:none;color:inherit"><span class="person__text"><span class="person__name" style="display:block">${esc(officer(id).name)}</span>
        <span class="person__meta">${officer(id).group} · ${plural(rows.length, 'case')} · ${rows.reduce((n, c) => n + sentOf(c), 0)} sent · ${rows.filter((c) => c.status === 'Closed').length} closed</span></span>${rows.filter(pastSla).length ? pill(`${rows.filter(pastSla).length} past SLA`, 'red') : pill('On track', 'green')}</a>`; }).join('')}</section>` : ''}
      ${showRk ? `<h2 class="h2">Special referral performance</h2>${rkStats(rkVisible())}<a class="link-btn" href="#/referrals?tab=performance">Open special referrals</a>` : ''}`;
    return layout({ top: topBack('Reports', '#/home'), body, footer: '<button type="button" class="btn btn--ghost" data-act="rec-report-csv">Download report CSV</button>' });
  };
  const csvOf = (rows) => rows.map((r) => r.map((v) => { let t = String(v ?? ''); if (/^[=+\-@]/.test(t)) t = `'${t}`; return `"${t.replaceAll('"', '""')}"`; }).join(',')).join('\n');

  // ===================== Jobseeker Management (Pencari Kerja, Report Card V2.5) =====================
  const JS_TYPES = [['new', 'New job candidate', 'New candidate'], ['existing', 'Jobseeker record', 'Existing record'], ['ob', 'OB – LOE', 'OB – LOE']];
  const jsTypeLabel = (t) => JS_TYPES.find((x) => x[0] === t)[2];
  const JS_EDU = ['SPM', 'STPM', 'Diploma', "Bachelor's degree", "Master's degree"];
  const JS_SOURCES = ['MYFutureJobs', 'IPE', 'Career carnival', 'ASSIST / OB'];
  const JS_STATES = ['Selangor', 'Kuala Lumpur', 'Johor', 'Pulau Pinang', 'Perak', 'Sabah', 'Sarawak'];
  const JS_OB = ['Profiling in the work basket', 'Profile sent to the employer', 'Profiling and profile sending'];
  const JS_STATUS = ['In process', 'Successful', 'Unsuccessful'];
  const JS_TONE = { 'In process': 'amber', Successful: 'green', Unsuccessful: 'red' };
  const jsCanEdit = () => session.dept === 'recruitment' && role() === 'ro';

  SCREENS.jobseekers = () => {
    if (session.dept !== 'recruitment') return SCREENS.home();
    const all = db.jobseekerRecords;
    const n = (t) => all.filter((x) => x.type === t).length;
    const q = ui.jsQuery.trim().toLowerCase();
    const list = all.filter((x) => (ui.jsTab === 'all' || x.type === ui.jsTab) && matches(q, x.id, x.name, x.source, x.state, x.obOfficer, x.obAction, x.type === 'ob' ? 'OB LOE' : ''));
    const card = (x) => `<a class="case-card" href="#/jobseeker/${encodeURIComponent(x.id)}">
      <span class="case-card__top"><span class="case-card__ref">${esc(x.id)}</span>${pill(x.status, JS_TONE[x.status])}</span>
      <p class="case-card__title">${esc(x.name)}</p>
      <p class="case-card__meta">${esc(jsTypeLabel(x.type))} · ${esc(x.education)} · ${esc(x.state)}</p>
      <p class="case-card__meta">${esc(x.source)} · expects ${esc(rm(x.salary))}</p>
      ${x.type === 'ob' ? `<p class="case-card__meta">${esc(x.obAction || 'Not helped yet')}${x.obOfficer ? ` · ${esc(x.obOfficer)}` : ''}</p>` : ''}</a>`;
    const body = `<p class="sub">Register new candidates, keep existing jobseeker records and OB – LOE people, and see a summary of each profile.</p>
      <div class="stats">${stat('All candidates', all.length, 'Records in this demo')}${stat('New candidates', n('new'), 'Registered by officers', '', '')}
        ${stat('Jobseeker records', n('existing'), 'Existing candidate profiles', '', 'green')}${stat('OB – LOE', n('ob'), `${all.filter((x) => x.type === 'ob' && x.obAction).length} OB helped by RE / RS`)}</div>
      <div class="search"><label class="search__box">${icon('search', 18)}<span class="sr-only">Search</span><input id="f-js-search" type="search" data-input="jsQuery" value="${esc(ui.jsQuery)}" placeholder="Name, source, state or officer" autocomplete="off"></label></div>
      <div class="filters" role="group" aria-label="Candidate category">${[['all', 'All candidates', all.length], ...JS_TYPES.map(([k, l]) => [k, l, n(k)])].map(([k, l, c]) => `<button type="button" class="filter" data-act="js-tab" data-f="${k}" aria-pressed="${ui.jsTab === k}">${esc(l)} · ${c}</button>`).join('')}</div>
      <p class="sub">Showing ${plural(list.length, 'candidate record')}</p>
      <div class="list">${list.map(card).join('') || empty('No candidates found.')}</div>
      <p class="field__hint">Personal data and CVs need controlled access in the real system. This demo uses no real data.</p>`;
    return layout({ top: topTitle('Jobseeker Management'), body, nav: 'jobseekers', footer: jsCanEdit() ? '<button type="button" class="btn btn--primary" data-act="js-form">Add Candidate</button>' : '' });
  };

  SCREENS.jobseeker = (r) => {
    if (session.dept !== 'recruitment') return SCREENS.home();
    const x = db.jobseekerRecords.find((y) => y.id === r.parts[1]);
    if (!x) return noAccess(r.parts[1] || 'Candidate', 'This candidate record was not found.', '#/jobseekers');
    const sent = db.cases.flatMap((c) => c.candidates.filter((y) => y.name === x.name).map(() => c.id));
    const body = `<div class="case-head"><p class="h1">${esc(x.name)}</p><p class="sub">${esc(jsTypeLabel(x.type))} · added ${esc(fmtDate(x.createdAt))} by ${esc(x.createdBy)}</p>
        <div class="chips">${pill(x.status, JS_TONE[x.status])}${pill(x.source, 'blue')}</div></div>
      <section class="card"><h2 class="card__title">Candidate Profile Summary</h2><div class="details">
        ${detail('Education', x.education)}${detail('Expected salary', rm(x.salary))}${detail('Experience', x.experience || 'Not filled in')}${detail('Match score (sample)', `${x.score}%`)}
        ${detail('State', x.state)}${detail('Phone', x.phone)}${detail('E-mail', x.email, true)}${detail('Profile summary', x.summary || 'No summary yet.', true)}</div>
        <p class="field__hint">The match score is sample data for the proposed scoring on education, position and experience, and salary.</p></section>
      ${x.type === 'ob' ? `<section class="card"><h2 class="card__title">OB – LOE Intervention</h2><div class="details">${detail('Recruitment intervention', x.obAction, true)}${detail('Recruitment officer', x.obOfficer)}${detail('Intervention date', x.obDate ? fmtDate(x.obDate) : '')}${detail('Employer or job order', x.obEmployer, true)}</div></section>` : ''}
      <section class="card"><h2 class="card__title">Sent to Recruitment Cases</h2>${sent.length ? sent.map((id) => `<a class="link-btn" href="#/case/${encodeURIComponent(id)}/candidates">${esc(id)}</a>`).join(' · ') : empty('Not sent to a case yet.')}</section>`;
    const footer = jsCanEdit() ? `<button type="button" class="btn btn--ghost" data-act="js-form" data-id="${esc(x.id)}">Edit</button><button type="button" class="btn btn--primary" data-act="js-send" data-id="${esc(x.id)}">Send to a Case</button>` : '';
    return layout({ top: topBack(x.id, '#/jobseekers'), body, footer });
  };

  // ---------- Sheets ----------
  const dlg = document.getElementById('sheet');
  let sheetSubmit = null;
  function placeSheet() {
    const dev = document.querySelector('.device').getBoundingClientRect();
    Object.assign(dlg.style, { left: `${dev.left}px`, top: `${dev.top}px`, width: `${dev.width}px`, height: `${dev.height}px`, borderRadius: getComputedStyle(document.querySelector('.device')).borderRadius });
  }
  function openSheet(inner, onSubmit, { center = false } = {}) {
    if (dlg.open) dlg.close(); // a sheet opened from another sheet replaces it
    sheetSubmit = onSubmit;
    dlg.innerHTML = `<div class="sheet-dialog__scrim" data-act="close-sheet"></div><form class="sheet${center ? ' sheet--center' : ''}" id="sheet-form" novalidate aria-labelledby="sheet-title">${center ? '' : '<div class="sheet__handle"></div>'}${inner}</form>`;
    placeSheet();
    dlg.showModal();
    const first = dlg.querySelector('input:not([type=radio]):not([type=hidden]), textarea, select');
    if (first && !center) first.focus(); else dlg.querySelector('.btn--primary, .btn')?.focus();
  }
  function closeSheet() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', () => { if (!dlg.open) { dlg.innerHTML = ''; sheetSubmit = null; } });
  dlg.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!sheetSubmit) return;
    const form = e.target;
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('.field__error[data-for]').forEach((el) => { el.hidden = true; });
    const result = sheetSubmit(new FormData(form), form);
    if (result !== false) { closeSheet(); render(); }
  });
  window.addEventListener('resize', () => { if (dlg.open) placeSheet(); });
  // clear-error-on-input: a fixed field loses its error message straight away.
  dlg.addEventListener('input', (e) => {
    const name = e.target.name;
    if (!name || !e.target.hasAttribute('aria-invalid')) return;
    e.target.removeAttribute('aria-invalid');
    const err = dlg.querySelector(`.field__error[data-for="${name}"]`);
    if (err) err.hidden = true;
  });
  function fieldError(form, name, msg) {
    const el = form.querySelector(`[name="${name}"]`);
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
    const err = form.querySelector(`.field__error[data-for="${name}"]`);
    if (err) { err.textContent = msg; err.hidden = false; }
    return false;
  }
  const errSlot = (name) => `<p class="field__error" data-for="${name}" role="alert" hidden></p>`;
  const sheetHead = (title, sub = '') => `<div class="sheet__body"><h2 class="sheet__title" id="sheet-title">${esc(title)}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}`;
  const sheetFoot = (submit, tone = 'primary') => `</div><div class="footer"><button type="button" class="btn btn--ghost" data-act="close-sheet">Cancel</button><button type="submit" class="btn btn--${tone}">${esc(submit)}</button></div>`;

  function toast(msg) {
    document.querySelector('.toast')?.remove();
    const t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.querySelector('.device').append(t);
    setTimeout(() => t.remove(), 3200);
  }

  function confirmBox({ title, text, ok, tone = 'primary', ic = 'send' }, onOk) {
    openSheet(`<div class="sheet__body"><span class="confirm-icon">${icon(ic, 22)}</span><h2 class="sheet__title" id="sheet-title">${esc(title)}</h2><p class="sub">${esc(text)}</p></div>
      <div class="footer"><button type="button" class="btn btn--ghost" data-act="close-sheet">Cancel</button><button type="submit" class="btn btn--${tone}">${esc(ok)}</button></div>`, onOk, { center: true });
  }

  // ---------- Actions ----------
  const log = (c, text) => c.activity.unshift({ at: nowISO(), by: me().name, text });
  const EMPLOYER_INFO = {
    'Syarikat Maju Teknologi Sdn Bhd': { reg: '201501012345', address: 'Level 12, Menara Maju, Jalan Teknokrat 5, 63000 Cyberjaya, Selangor', contact: 'hr@majutek.example.my · 03-8318 2200' },
  };

  function pickFrom(listKey, nextKey, skip) {
    const list = db.rr[listKey];
    for (let i = 0; i < list.length; i++) {
      const idx = (db.rr[nextKey] + i) % list.length; const id = list[idx];
      if (D.PAPD_OFFICERS[id].leave || id === skip) continue;
      db.rr[nextKey] = (idx + 1) % list.length;
      return id;
    }
    return list[0];
  }

  /** SRS-PD-001: the endorsed form reaches PAPD, is checked for exemption and assigned by round robin. */
  function intake(c) {
    const max = Math.max(...db.papd.map((p) => Number(p.id.slice(-5))));
    const id = `PAPD-2026-${String(max + 1).padStart(5, '0')}`;
    const exempt = !['English', 'Bahasa Melayu'].includes(c.form.language);
    const rec = exempt ? null : pickFrom('rec', 'recNext');
    const lastI = c.interviews.at(-1);
    const info = EMPLOYER_INFO[c.employer] || { reg: '—', address: '—', contact: '—' };
    const at = nowISO();
    const p = {
      id, rc: c.id, hor: c.form.ref, title: c.title, employer: c.employer, hiring: c.hiring, posts: c.form.postsAsked, received: at, workingDays: 0,
      stage: exempt ? 'Exempt' : 'To recommend', rec, cert: null, exempt, rule: exempt ? `Language requirement: ${c.form.language}` : 'No exemption rule applies', language: c.form.language,
      company: { recCase: c.id, ...info },
      interview: { at: lastI?.at || at, note: `${c.interviews.length} interviews · ${proofCount(c)} local candidates with proof`, proof: lastI?.proof || '—', endorsedBy: me().name, endorsedAt: at },
      score: exempt ? null : D.score([93, 85, 60, 60, 100, 100, 100], [rm(c.salary), 'Master', '6 years', 'Spark, Kafka, Python', 'None this year', 'Active', 'Yes']),
      stages: [{ stage: 'Received', at, officer: 'System' }, ...(exempt ? [{ stage: 'Exempt', at, officer: 'System' }] : [{ stage: 'Assigned', at, officer: papdOfficer(rec).name }])],
      history: [{ at, by: 'System', text: exempt ? `Exempt (${c.form.language} language requirement). Employer notified and directed to XpatGateway.` : `Assigned to ${papdOfficer(rec).name} by round robin, skipping officers on leave` }],
    };
    db.papd.unshift(p);
    if (rec && D.USERS.some((u) => u.id === rec)) addAlert(rec, 'papd', 'papd', 'New PAPD case assigned to you', `${id} · ${c.title}`, `#/papd/${id}`, 'PAPD');
    addAlert('farah', 'papd', 'case', 'PAPD case received', `${id} · ${c.title}${rec ? ` · assigned to ${papdOfficer(rec).name.split(' ')[0]}` : ' · exempt'}`, `#/papd/${id}`, 'PAPD');
    return p;
  }

  const ACTIONS = {
    'close-sheet': () => closeSheet(),
    toast: (el) => toast(el.dataset.msg),
    'demo-accounts': () => {
      openSheet(`${sheetHead('Demo accounts', 'Choose a caseworker to sign in. No real password is needed.')}
        <div class="list">${D.USERS.map((u) => `<button type="button" class="option" style="text-align:start;background:#fff" data-act="use-account" data-id="${u.id}"><span class="avatar avatar--sm">${esc(u.initials)}</span><span><span class="option__name" style="display:block">${esc(u.name)}</span><span class="option__meta">${esc(u.access.map((a) => a.roleLabel).join(' · '))}</span></span></button>`).join('')}</div>
        <p class="field__hint">Employers use the employer app, and system administrators change settings on the web, so they are not in the caseworker app.</p></div><div class="footer"><button type="button" class="btn btn--ghost" data-act="close-sheet">Close</button></div>`, null);
    },
    'use-account': (el) => {
      closeSheet();
      const u = D.USERS.find((x) => x.id === el.dataset.id);
      signIn(u, true);
    },
    'pick-dept': (el) => { session.pick = el.dataset.dept; saveSession(); render(); },
    'enter-dept': () => { session.dept = session.pick || me().access[0].dept; delete session.pick; resetUi(); saveSession(); go('#/home'); },
    'switch-dept': (el, e) => { e.preventDefault(); session.pick = session.dept; session.dept = null; saveSession(); go('#/dept'); },
    logout: () => confirmBox({ title: 'Log out?', text: 'You will need to sign in again to see your cases.', ok: 'Log out', tone: 'primary', ic: 'user' }, () => { session = null; saveSession(); resetUi(); go('#/signin'); }),
    reset: () => confirmBox({ title: 'Reset demo data?', text: 'All cases, alerts and changes go back to the starting demo data.', ok: 'Reset', ic: 'reset' }, () => { db = D.seed(); save(); resetUi(); toast('Demo data reset.'); }),
    'toggle-notif': () => { db.settings.notifications = !db.settings.notifications; save(); render(); toast(`Notifications ${db.settings.notifications ? 'on' : 'off'}.`); },
    filter: (el) => { ui.filter = el.dataset.f; render(); },
    'alert-filter': (el) => { ui.alertFilter = el.dataset.f; render(); },
    'read-alert': (el) => { const a = db.alerts.find((x) => x.id === el.dataset.id); if (a && !a.read) { a.read = true; save(); } },
    'read-all': () => { myAlerts().forEach((a) => { a.read = true; }); save(); render(); },
    'clear-officer': () => { ui.supOfficer = 'all'; render(); },
    'clear-sel': () => { ui.selected.clear(); render(); },
    'select-case': (el) => { if (el.checked) ui.selected.add(el.dataset.id); else ui.selected.delete(el.dataset.id); render(); },
    'select-cand': (el) => {
      const s = ui.candSel[el.dataset.case] || (ui.candSel[el.dataset.case] = []);
      if (el.checked) s.push(el.dataset.id); else s.splice(s.indexOf(el.dataset.id), 1);
      render();
    },
    check: (el) => { (ui.checklist[el.dataset.case] ||= {})[el.dataset.k] = el.value; render(); },
    'basket-sort': () => {
      const papd = session.dept === 'papd';
      openSheet(`${sheetHead('Sort and filter')}
        <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="field__label" style="margin-block-end:8px">Sort by</legend>
          <label class="option"><input type="radio" name="sort" value="ageing"${ui.sort === 'ageing' ? ' checked' : ''}><span><span class="option__name" style="display:block">${papd ? 'Working days' : 'Ageing'}</span><span class="option__meta">Oldest work first</span></span></label>
          <label class="option" style="margin-block-start:8px"><input type="radio" name="sort" value="newest"${ui.sort === 'newest' ? ' checked' : ''}><span><span class="option__name" style="display:block">Date received</span><span class="option__meta">Newest first</span></span></label></fieldset>
        <label class="checkbox"><input type="checkbox" name="sla"${ui.slaOnly ? ' checked' : ''}> ${papd ? 'Past the review target only' : 'Past SLA only'}</label>
        ${papd ? '' : `<div class="field"><label class="field__label" for="f-cat">Category</label><select class="select" id="f-cat" name="cat">${['all', 'PAPD', 'MyStep', 'Protégé', 'Normal'].map((k) => `<option value="${esc(k)}"${ui.cat === k ? ' selected' : ''}>${k === 'all' ? 'All categories' : esc(k)}</option>`).join('')}</select></div>`}
        ${sheetFoot('Apply')}`, (fd) => { ui.sort = fd.get('sort'); ui.slaOnly = fd.has('sla'); if (!papd) ui.cat = fd.get('cat') || 'all'; });
    },

    // Recruitment Officer
    contact: (el) => {
      const c = caseById(el.dataset.id);
      const e = D.EMPLOYERS[c.employer] || {};
      openSheet(`${sheetHead(c.contact ? 'Record another contact' : 'Record employer contact', `${esc(e.person || c.employer)} · ${esc(e.phone || '')}. Only reaching the employer moves a new case to In progress.`)}
        <div class="field"><label class="field__label" for="f-at">Date and time</label><input class="input" id="f-at" name="at" type="datetime-local" value="${nowISO()}" max="${nowISO()}" required>${errSlot('at')}</div>
        <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="field__label" style="margin-block-end:6px">Contact channel</legend><div class="seg">
          ${['Phone', 'Email', 'Visit'].map((x, i) => `<label><input type="radio" name="channel" value="${x}"${i === 0 ? ' checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>
        <div class="field"><label class="field__label" for="f-outcome">Outcome</label><select class="select" id="f-outcome" name="outcome">${D.CONTACT_OUTCOMES.map((o) => `<option>${esc(o)}</option>`).join('')}</select></div>
        <div class="field"><label class="field__label" for="f-next">Next follow-up</label><input class="input" id="f-next" name="next" type="date" min="${nowISO().slice(0, 10)}">${errSlot('next')}<p class="field__hint">Required when the employer was not reached.</p></div>
        <div class="field"><label class="field__label" for="f-note">Note (optional)</label><textarea class="textarea" id="f-note" name="note" maxlength="300"></textarea><p class="field__hint">Up to 300 characters. Kept in the activity log.</p></div>
        ${sheetFoot('Save')}`, (fd, form) => {
        const at = fd.get('at');
        if (!at) return fieldError(form, 'at', 'Enter the date and time you contacted the employer.');
        if (at > nowISO()) return fieldError(form, 'at', 'The contact time can’t be in the future.');
        const outcome = fd.get('outcome');
        const ok = outcome === 'Reached the employer';
        const next = fd.get('next');
        if (!ok && !next) return fieldError(form, 'next', 'Choose when you will follow up.');
        const prev = c.contact;
        c.contact = { at, by: session.user, channel: fd.get('channel'), note: String(fd.get('note') || '').trim() || prev?.note || '', outcome, attempts: (prev?.attempts || 0) + 1, reachedAt: ok ? at : prev?.reachedAt || null, next: next || null };
        const wasNew = c.status === 'New';
        if (ok && wasNew) c.status = 'In progress';
        log(c, ok ? `Recorded employer contact (${c.contact.channel})${wasNew ? '. Case moved to In progress.' : ''}` : `Contact attempt: ${outcome.toLowerCase()}`);
        save(); toast(ok ? (wasNew ? 'Contact recorded. The case is now In progress.' : 'Contact recorded.') : 'Attempt recorded. The case stays as it was.');
      });
    },
    'add-cand': (el) => {
      const c = caseById(el.dataset.id);
      openSheet(`${sheetHead('Add candidate', 'Look up the IC number first. A jobseeker who is not registered gets a registration link.')}
        <div class="field"><label class="field__label" for="f-ic">IC number</label><div class="with-btn">
          <input class="input" id="f-ic" name="ic" inputmode="numeric" autocomplete="off" placeholder="12 digits, no dashes" data-digits>
          <button type="button" class="btn btn--soft" data-act="lookup">Look up</button></div>${errSlot('ic')}<p class="field__hint">Try 940612105577, 970215145522, or any other 12 digits.</p></div>
        <div id="lookup-result" aria-live="polite"></div><input type="hidden" name="found" value="">
        <div class="field"><label class="field__label" for="f-name">Name</label><input class="input" id="f-name" name="name" autocomplete="off">${errSlot('name')}</div>
        <div class="grid-2"><div class="field"><label class="field__label" for="f-phone">Phone</label><input class="input" id="f-phone" name="phone" type="tel" inputmode="tel"></div>
          <div class="field"><label class="field__label" for="f-edu">Education</label><select class="select" id="f-edu" name="education">${['SPM', 'Certificate', 'Diploma', 'Degree', 'Master'].map((x) => `<option${x === 'Diploma' ? ' selected' : ''}>${x}</option>`).join('')}</select></div></div>
        <div class="field"><label class="field__label" for="f-mail">Email</label><input class="input" id="f-mail" name="email" type="email" inputmode="email"></div>
        <div class="field"><label class="field__label" for="f-src">Source</label><select class="select" id="f-src" name="source">${['MYFutureJobs applicant', 'Talent bank', 'Bulk upload', 'Manual entry'].map((x) => `<option>${x}</option>`).join('')}</select></div>
        ${sheetFoot('Add to list')}`, (fd, form) => {
        const ic = String(fd.get('ic') || '');
        if (!/^\d{12}$/.test(ic)) return fieldError(form, 'ic', 'Enter the 12-digit IC number.');
        if (fd.get('found') !== ic) return fieldError(form, 'ic', 'Look up this IC number first.');
        if (c.candidates.some((x) => x.ic === ic)) return fieldError(form, 'ic', 'This person is already on the candidate list.');
        const name = String(fd.get('name') || '').trim();
        if (!name) return fieldError(form, 'name', 'Enter the candidate’s name.');
        const reg = D.REGISTERED[ic];
        const profile = reg ? (reg.complete ? 'complete' : 'incomplete') : 'registration';
        c.candidates.push({ id: `c${Date.now()}`, name, ic, source: fd.get('source'), education: fd.get('education'), phone: fd.get('phone'), email: fd.get('email'), profile, sentAt: null });
        log(c, `Added ${name} to the candidate list${profile === 'registration' ? '. Registration link sent.' : profile === 'incomplete' ? '. Update-your-information notice sent.' : ''}`);
        save(); toast(`${name} added to the candidate list.`);
      });
    },
    lookup: () => {
      const f = dlg.querySelector('form'); const ic = f.ic.value.trim(); const out = document.getElementById('lookup-result');
      f.ic.removeAttribute('aria-invalid'); f.querySelector('[data-for="ic"]').hidden = true;
      if (!/^\d{12}$/.test(ic)) { fieldError(f, 'ic', 'Enter the 12-digit IC number.'); return; }
      const reg = D.REGISTERED[ic];
      f.found.value = ic;
      if (reg) {
        f.name.value = reg.name; f.phone.value = reg.phone; f.email.value = reg.email; f.education.value = reg.education; f.source.value = 'MYFutureJobs applicant';
        out.innerHTML = reg.complete ? notice('green', 'ok', `Found in MYFutureJobs: ${esc(reg.name)}. Profile complete.`) : notice('amber', 'info', `Found in MYFutureJobs: ${esc(reg.name)}. Some details are missing, so an “update your information” notice will be sent.`);
      } else {
        f.name.value = ''; f.phone.value = ''; f.email.value = ''; f.source.value = 'Manual entry';
        out.innerHTML = notice('blue', 'info', 'Not registered on MYFutureJobs. Enter the details. A short registration link will be sent to the candidate.');
        f.name.focus();
      }
    },
    'send-cands': (el) => {
      const c = caseById(el.dataset.id); const ids = ui.candSel[c.id] || [];
      if (!ids.length) return;
      const at = nowISO(); const names = [];
      c.candidates.forEach((x) => { if (ids.includes(x.id)) { x.sentAt = at; names.push(x.name); } });
      if (!c.firstSent) c.firstSent = at;
      c.finalSent = at;
      log(c, `Sent ${plural(names.length, 'candidate')} to the employer: ${names.join(', ')}`);
      ui.candSel[c.id] = [];
      save(); render(); toast(`${plural(names.length, 'candidate')} sent to the employer.`);
    },
    'upload-proof': (el) => {
      const c = caseById(el.dataset.id); const i = c.interviews.find((x) => x.id === el.dataset.i);
      openSheet(`${sheetHead('Upload interview proof', `Interview on ${esc(fmtDT(i.at))}. Upload the attendance sheet or a photo.`)}${proofField()}${sheetFoot('Upload')}`, (fd, form) => {
        const err = checkProof(fd.get('proof'));
        if (err) return fieldError(form, 'proof', err);
        i.proof = fd.get('proof').name;
        log(c, `Uploaded interview proof ${i.proof} for the interview on ${fmtDM(i.at)}`);
        save(); toast('Interview proof uploaded.');
      });
    },
    'record-results': (el) => {
      const c = caseById(el.dataset.id); const i = c.interviews.find((x) => x.id === el.dataset.i);
      const rows = i.candidates.map((id) => {
        const x = c.candidates.find((y) => y.id === id);
        return `<div class="card row row--between" style="padding:11px 12px"><div><p class="cand__name">${esc(x.name)}</p><p class="sub">${esc(x.education)} · ${esc(x.source)}</p></div>
          <div class="toggle" role="radiogroup" aria-label="Result for ${esc(x.name)}"><label class="hired"><input type="radio" name="r_${id}" value="Hired"><span>Hired</span></label><label class="rejected"><input type="radio" name="r_${id}" value="Rejected"><span>Rejected</span></label></div></div>`;
      }).join('');
      openSheet(`${sheetHead('Record interview results', `Interview on ${esc(fmtDT(i.at))}. Recorded on the employer’s behalf after the reminder.`)}${rows}${errSlot('results')}
        ${i.proof ? '' : proofField(true)}${sheetFoot('Save results')}`, (fd, form) => {
        if (i.candidates.some((id) => !fd.get(`r_${id}`))) { const err = form.querySelector('[data-for="results"]'); err.textContent = 'Choose Hired or Rejected for every candidate.'; err.hidden = false; return false; }
        const file = fd.get('proof');
        if (file && file.size) { const err = checkProof(file); if (err) return fieldError(form, 'proof', err); i.proof = file.name; }
        i.candidates.forEach((id) => { const res = fd.get(`r_${id}`); i.results[id] = res; c.candidates.find((y) => y.id === id).result = res; });
        i.resultsBy = `${me().name} (on the employer’s behalf)`;
        const hired = hiredCount(c);
        log(c, `Recorded interview results on the employer’s behalf: ${hired} hired`);
        // SRS-RC-007 eligibility check, then SRS-RC-009 closure.
        if (hired >= c.posts) {
          c.status = 'Closed'; c.closed = { reason: 'All posts filled', date: nowISO(), filled: hired };
          c.activity.unshift({ at: nowISO(), by: 'System', text: `Closed: all posts filled locally (${hired} of ${c.posts}). No HOR or BAT needed.` });
          toast('Results saved. All posts are filled, so the case is closed.');
        } else if (c.hiring === 'None') {
          c.status = 'In progress';
          c.activity.unshift({ at: nowISO(), by: 'System', text: `${c.posts - hired} of ${plural(c.posts, 'post')} still open. Not an expatriate or foreign worker vacancy: keep finding candidates.` });
          toast(`Results saved. ${plural(c.posts - hired, 'post')} still open: keep finding candidates.`);
        } else {
          c.status = 'Waiting for HOR / BAT'; c.filledLocally = hired;
          toast('Results saved. The system checks HOR / BAT eligibility.');
        }
        save();
      });
    },
    'return-form': (el) => {
      const c = caseById(el.dataset.id);
      openSheet(`${sheetHead(`Return ${c.form.ref}`, 'The form goes back to the employer with your reason.')}
        <div class="field"><label class="field__label" for="f-reason">Return reason</label><textarea class="textarea" id="f-reason" name="reason" maxlength="500" required></textarea>${errSlot('reason')}<p class="field__hint">Mandatory, up to 500 characters.</p></div>
        ${sheetFoot('Return form')}`, (fd, form) => {
        const reason = String(fd.get('reason') || '').trim();
        if (!reason) return fieldError(form, 'reason', 'Enter the reason for returning the form.');
        c.form.status = 'Returned to employer'; c.form.returnReason = reason; c.status = 'Returned to employer';
        log(c, `Returned ${c.form.ref} to the employer: ${reason}`);
        delete ui.checklist[c.id];
        save(); go(`#/case/${encodeURIComponent(c.id)}/horbat`); toast('Form returned to the employer.');
      });
    },
    endorse: (el) => {
      const c = caseById(el.dataset.id);
      confirmBox({ title: `Endorse ${c.form.ref}?`, text: 'Your name and the date and time are recorded in place of the counter stamp. The case becomes Sent to PAPD, and PAPD checks exemption and scores it.', ok: 'Endorse' }, () => {
        const at = nowISO();
        Object.assign(c.form, { status: 'Endorsed', endorsedAt: at, endorsedBy: me().name });
        c.status = 'Sent to PAPD';
        const p = intake(c);
        c.papd = p.id;
        log(c, `Endorsed ${c.form.ref} and sent it to PAPD (${p.id})`);
        delete ui.checklist[c.id];
        save(); go(`#/case/${encodeURIComponent(c.id)}/horbat`); toast(`Endorsed and sent to PAPD as ${p.id}.`);
      });
    },

    // Supervisor
    reassign: () => {
      const ids = [...ui.selected]; const sel = ids.map(caseById);
      const current = new Set(sel.map((c) => c.officer));
      const officers = supOfficers().filter((k) => !current.has(k) || current.size > 1);
      openSheet(`${sheetHead(`Reassign ${plural(ids.length, 'case')}`, esc(ids.join(', ')))}
        <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="field__label" style="margin-block-end:6px">Move to</legend><div class="radios">
          <label><input type="radio" name="to" value="officer" checked data-change="move-to"> Another officer</label><label><input type="radio" name="to" value="state" data-change="move-to"> Another state</label></div></fieldset>
        <div class="field" id="move-officer"><label class="field__label" for="f-officer">New officer</label><select class="select" id="f-officer" name="officer">
          ${officers.map((k) => { const o = officer(k); const open = recCases().filter((c) => isOpen(c) && c.officer === k).length; return `<option value="${k}"${o.leave ? ' disabled' : ''}>${esc(o.name)} · ${o.group} · ${o.leave ? 'on leave' : `${open} open`}</option>`; }).join('')}</select></div>
        <div class="field" id="move-state" hidden><label class="field__label" for="f-state">New state</label><select class="select" id="f-state" name="state">${Object.keys(D.OTHER_STATES).map((s) => `<option>${s}</option>`).join('')}</select>
          <p class="field__hint">The case moves to that state’s work basket and leaves your scope.</p></div>
        <div class="field"><label class="field__label" for="f-reason">Reason</label><textarea class="textarea" id="f-reason" name="reason" maxlength="300"></textarea>${errSlot('reason')}<p class="field__hint">Mandatory, up to 300 characters. It stays in the case history.</p></div>
        ${notice('blue', 'info', 'The earlier officer’s name, actions and dates stay in the case history. They can no longer open the case after it moves.')}
        ${sheetFoot('Reassign')}`, (fd, form) => {
        const reason = String(fd.get('reason') || '').trim();
        if (!reason) return fieldError(form, 'reason', 'Enter the reason for the reassignment.');
        const toState = fd.get('to') === 'state';
        const target = toState ? D.OTHER_STATES[fd.get('state')] : fd.get('officer');
        const t = officer(target);
        const at = nowISO();
        sel.forEach((c) => {
          const from = officer(c.officer);
          db.reassignments.unshift({ rc: c.id, from: toState ? `${from.short} (${c.state})` : from.short, to: toState ? `${t.short} (${t.state})` : t.short, at, reason, by: me().name });
          c.activity.unshift({ at, by: me().name, text: `Moved from ${from.name} to ${t.name}${toState ? ` (${t.state})` : ''}: ${reason}` });
          c.officer = target; c.assignment = 'Reassigned'; c.assignedAt = at;
          if (toState) c.state = t.state;
          if (D.USERS.some((u) => u.id === target)) addAlert(target, 'recruitment', 'case', 'Case reassigned to you', `${c.id} · ${c.title} · from ${from.short}`, `#/case/${c.id}`, 'Cases');
        });
        ui.selected.clear(); save();
        toast(`${plural(sel.length, 'case')} moved to ${t.name}${toState ? ` (${t.state})` : ''}.`);
      });
    },

    // PAPD Admin
    'reassign-rec': (el) => {
      const p = papdById(el.dataset.id);
      const opts = Object.entries(D.PAPD_OFFICERS).filter(([k, o]) => o.title === 'Recommending' && k !== p.rec).map(([k, o]) => {
        const open = db.papd.filter((x) => x.stage === 'To recommend' && x.rec === k).length;
        return `<label class="option"><input type="radio" name="rec" value="${k}"${o.leave ? ' disabled' : ''}><span style="flex:1"><span class="option__name" style="display:block">${esc(o.name)}</span><span class="option__meta">${esc(o.area)} · ${o.leave ? `until ${esc(o.leave.replace('until ', ''))}` : plural(open, 'open case')}</span></span>${o.leave ? pill('On leave', 'amber') : ''}</label>`;
      }).join('');
      openSheet(`${sheetHead('Reassign Recommending Officer', `${esc(p.id)} · now with ${esc(papdOfficer(p.rec).name)}`)}<div class="list">${opts}</div>${errSlot('rec')}
        <p class="field__hint">Officers on leave cannot be chosen. The move is kept in the case history and the stage records.</p>${sheetFoot('Reassign')}`, (fd, form) => {
        const k = fd.get('rec');
        if (!k) { const e = form.querySelector('[data-for="rec"]'); e.textContent = 'Choose an officer.'; e.hidden = false; return false; }
        const at = nowISO(); const from = papdOfficer(p.rec).name; p.rec = k;
        p.stages.push({ stage: 'Assigned', at, officer: papdOfficer(k).name });
        p.history.unshift({ at, by: me().name, text: `Reassigned from ${from} to ${papdOfficer(k).name}` });
        if (D.USERS.some((u) => u.id === k)) addAlert(k, 'papd', 'papd', 'PAPD case reassigned to you', `${p.id} · ${p.title}`, `#/papd/${p.id}`, 'PAPD');
        save(); toast(`Reassigned to ${papdOfficer(k).name}.`);
      });
    },
    correct: (el) => {
      const p = papdById(el.dataset.id);
      const fields = [['contact', 'Employer contact'], ['address', 'Address'], ['reg', 'Registration no.']];
      openSheet(`${sheetHead('Correct employer form information', 'The original and new values are kept in the correction history.')}
        <div class="field"><label class="field__label" for="f-field">Field to correct</label><select class="select" id="f-field" name="field" data-change="correct-field" data-id="${esc(p.id)}">${fields.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></div>
        <div class="field"><span class="field__label">Current value</span><p class="input" id="f-current" style="background:var(--page)">${esc(p.company.contact)}</p></div>
        <div class="field"><label class="field__label" for="f-value">Corrected value</label><input class="input" id="f-value" name="value" autocomplete="off">${errSlot('value')}</div>
        ${sheetFoot('Save correction')}`, (fd, form) => {
        const key = fd.get('field'); const value = String(fd.get('value') || '').trim();
        if (!value) return fieldError(form, 'value', 'Enter the corrected value.');
        if (value === p.company[key]) return fieldError(form, 'value', 'The corrected value is the same as the current value.');
        const label = fields.find(([k]) => k === key)[1]; const at = nowISO();
        (p.corrections ||= []).unshift({ field: label, from: p.company[key], to: value, by: me().name, at });
        p.history.unshift({ at, by: me().name, text: `Corrected ${label.toLowerCase()}` });
        p.company[key] = value;
        save(); toast(`${label} corrected.`);
      });
    },

    // Recommending Officer
    recommend: (el) => {
      const p = papdById(el.dataset.id);
      const certPreview = (() => { const save1 = db.rr.certNext; const id = pickFrom('cert', 'certNext', session.user); db.rr.certNext = save1; return papdOfficer(id).name; })();
      openSheet(`${sheetHead('Recommend', `${esc(p.title)} · ${plural(p.posts, 'post')} asked · score ${p.score.total.toFixed(2)}`)}
        <label class="option"><input type="radio" name="status" value="all" data-change="rec-status"><span><span class="option__name" style="display:block">Recommended</span><span class="option__meta">All ${plural(p.posts, 'post')}</span></span></label>
        ${p.posts > 1 ? `<label class="option"><input type="radio" name="status" value="fewer" data-change="rec-status"><span><span class="option__name" style="display:block">Recommended with fewer posts</span><span class="option__meta">${p.posts === 2 ? "1 post" : `Between 1 and ${p.posts - 1}`}</span></span></label>` : ''}
        <label class="option"><input type="radio" name="status" value="none" data-change="rec-status"><span><span class="option__name" style="display:block">Not recommended</span><span class="option__meta">0 posts</span></span></label>${errSlot('status')}
        <div class="row row--between" id="rec-number" hidden><span><span class="field__label" style="display:block">Number recommended</span><span class="field__hint">Cannot be more than the ${plural(p.posts, 'post')} asked.</span></span>
          <span class="stepper"><button type="button" data-act="step" data-d="-1" aria-label="Fewer">−</button><output id="rec-n" aria-live="polite">1</output><button type="button" data-act="step" data-d="1" data-max="${p.posts - 1}" aria-label="More">+</button></span></div>
        <input type="hidden" name="number" value="1">
        <div class="field"><label class="field__label" for="f-comments">Comments</label><textarea class="textarea" id="f-comments" name="comments" maxlength="1000"></textarea>${errSlot('comments')}<p class="field__hint">Required, up to 1,000 characters.</p></div>
        ${notice('blue', 'send', `Goes to ${esc(certPreview)} to certify, chosen by round robin. You cannot certify a case you recommended.`)}
        ${sheetFoot('Submit recommendation')}`, (fd, form) => {
        const s = fd.get('status');
        if (!s) { const e = form.querySelector('[data-for="status"]'); e.textContent = 'Choose a recommendation.'; e.hidden = false; return false; }
        const comments = String(fd.get('comments') || '').trim();
        if (!comments) return fieldError(form, 'comments', 'Enter your comments.');
        const number = s === 'all' ? p.posts : s === 'none' ? 0 : Math.min(p.posts - 1, Math.max(1, Number(fd.get('number'))));
        const status = s === 'none' ? 'Not recommended' : s === 'fewer' ? 'Recommended with fewer posts' : 'Recommended';
        const at = nowISO(); const cert = pickFrom('cert', 'certNext', session.user);
        p.recommendation = { status, number, comments, by: session.user, at };
        p.cert = cert; p.stage = 'To certify';
        p.stages.push({ stage: 'Recommended', at, officer: me().name });
        p.history.unshift({ at, by: me().name, text: `${status}: ${number} of ${plural(p.posts, 'post')}. Sent to ${papdOfficer(cert).name} to certify (round robin).` });
        if (D.USERS.some((u) => u.id === cert)) addAlert(cert, 'papd', 'form', 'Case waiting for your certification', `${p.id} · ${p.title}`, `#/papd/${p.id}/decision`, 'PAPD');
        save(); go(`#/papd/${encodeURIComponent(p.id)}/decision`); toast(`Recommendation sent to ${papdOfficer(cert).name}.`);
      });
    },
    step: (el) => {
      const f = dlg.querySelector('form'); const out = document.getElementById('rec-n');
      const max = Number(dlg.querySelector('[data-max]').dataset.max);
      const n = Math.min(max, Math.max(1, Number(f.number.value) + Number(el.dataset.d)));
      f.number.value = n; out.textContent = n;
    },

    // Certifying Officer
    certify: (el) => {
      const p = papdById(el.dataset.id); const r = p.recommendation;
      openSheet(`${sheetHead('Certify', `${esc(r.status)} ${r.number} of ${plural(p.posts, 'post')} by ${esc(papdOfficer(r.by).name)}`)}
        <label class="option"><input type="radio" name="result" value="Supported" data-change="cert-result"><span><span class="option__name" style="display:block">Supported</span><span class="option__meta">${r.number ? 'An approval letter is issued' : 'Agrees with not recommending: a rejection letter is issued'}</span></span></label>
        <label class="option"><input type="radio" name="result" value="Not supported" data-change="cert-result"><span><span class="option__name" style="display:block">Not supported</span><span class="option__meta">A rejection letter is issued</span></span></label>${errSlot('result')}
        <div class="field"><label class="field__label" for="f-comments">Decision comments</label><textarea class="textarea" id="f-comments" name="comments" maxlength="1000"></textarea>${errSlot('comments')}<p class="field__hint">Required, up to 1,000 characters.</p></div>
        <div id="cert-note">${notice('amber', 'info', 'The system issues the letter with a QR code and notifies the employer. The decision cannot be changed.')}</div>
        ${sheetFoot('Certify and issue letter')}`, (fd, form) => {
        const result = fd.get('result');
        if (!result) { const e = form.querySelector('[data-for="result"]'); e.textContent = 'Choose supported or not supported.'; e.hidden = false; return false; }
        const comments = String(fd.get('comments') || '').trim();
        if (!comments) return fieldError(form, 'comments', 'Enter your decision comments.');
        certify(p, result, comments);
      });
    },
    'download-letter': (el) => downloadLetter(papdById(el.dataset.id)),
    'download-report': () => downloadReport(),
  };

  // ---------- Version 2 actions ----------
  const rkById = (id) => db.referrals.find((x) => x.id === id);
  const intById = (id) => db.interventions.find((x) => x.id === id);
  const rkLog = (x, text) => x.activity.unshift({ at: nowISO(), by: me().name, text });
  const inp = (name, label, value = '', type = 'text', extra = '') => `<div class="field"><label class="field__label" for="f-${name}">${label}</label><input class="input" id="f-${name}" name="${name}" type="${type}" value="${esc(value)}" ${extra}>${errSlot(name)}</div>`;
  Object.assign(ACTIONS, {
    'clear-cat': () => { ui.cat = 'all'; render(); },
    'basket-csv': () => {
      const rows = [['Case', 'Vacancy', 'Employer', 'Category', 'Salary (RM)', 'Officer', 'Status', 'Received', 'Ageing (working days)', 'SLA', 'Past SLA', 'Posts requested', 'Posts filled locally', 'Candidates sent'],
        ...(ui.basketRows || []).map((c) => [c.id, c.title, c.employer, c.category, c.salary, officer(c.officer).name, c.status, fmtDate(c.received), c.ageing, slaOf(c), pastSla(c) ? 'Yes' : 'No', c.posts, filledOf(c), sentOf(c)])];
      download('work-basket.csv', 'text/csv', `﻿${csvOf(rows)}`); toast('Work basket downloaded.');
    },
    'rec-report-csv': () => {
      const rows = [['Case', 'Vacancy', 'Employer', 'Group', 'Officer', 'Category', 'Status', 'Posts requested', 'Posts filled locally', 'Candidates sent', 'Past SLA'],
        ...recCases().map((c) => [c.id, c.title, c.employer, c.group, officer(c.officer).name, c.category, c.status, c.posts, filledOf(c), sentOf(c), pastSla(c) ? 'Yes' : 'No'])];
      download('recruitment-report.csv', 'text/csv', `﻿${csvOf(rows)}`); toast('Report downloaded.');
    },
    'rk-filter': (el) => { ui.rkFilter = el.dataset.f; render(); },
    'nz-filter': (el) => { ui.nzFilter = el.dataset.f; render(); },
    'rk-csv': () => {
      const rows = [['Referral', 'Name', 'RS officer', 'Received', 'Status', 'Urgency', 'Interventions', 'RTW date', 'RTW employer', 'Placed'],
        ...rkVisible().map((x) => [x.id, x.name, officer(x.officer).name, fmtDate(x.receivedAt), x.status, x.urgency, db.interventions.filter((i) => i.referralId === x.id).length, x.rtw?.date || '', x.rtw?.employer || '', rkPlaced(x) ? 1 : 0])];
      download('special-referrals.csv', 'text/csv', `﻿${csvOf(rows)}`); toast('Special referrals downloaded.');
    },
    'rk-history': (el) => {
      const i = intById(el.dataset.id); const x = rkById(i.referralId);
      openSheet(`${sheetHead(`Intervention ${i.id}`, `${esc(i.employer)} · ${esc(i.position)} · ${esc(x.name)}`)}
        <ul class="timeline">${[...i.followUps].reverse().map((f) => `<li><p class="timeline__when">${esc(fmtDate(f.date))} · ${rkPill(f.status)}</p><p class="timeline__what">${esc(f.remark)}</p></li>`).join('')}</ul></div>
        <div class="footer"><button type="button" class="btn btn--ghost" data-act="close-sheet">Close</button>${rkWork(x) ? `<button type="button" class="btn btn--primary" data-act="rk-follow" data-id="${esc(i.id)}">Add follow-up</button>` : ''}</div>`, null);
    },
    'rk-follow': (el) => {
      const i = intById(el.dataset.id); const x = rkById(i.referralId);
      if (!rkWork(x)) return;
      const today = nowISO().slice(0, 10);
      openSheet(`${sheetHead(`Add follow-up – ${i.id}`, `${esc(i.employer)} · ${esc(i.position)}`)}
        ${inp('date', 'Follow-up date', today, 'date', `min="${i.cvDate}" max="${today}"`)}
        <div class="field"><label class="field__label" for="f-status">Employer response</label><select class="select" id="f-status" name="status">${RK.RESPONSES.map((s) => `<option${s === i.status ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
        <div class="field"><label class="field__label" for="f-remark">Remark</label><textarea class="textarea" id="f-remark" name="remark" maxlength="300"></textarea>${errSlot('remark')}</div>
        ${sheetFoot('Save')}`, (fd, form) => {
        const date = fd.get('date'); const remark = String(fd.get('remark') || '').trim();
        if (!date || date < i.cvDate || date > today) return fieldError(form, 'date', `Choose a date between ${fmtDate(i.cvDate)} and today.`);
        if (remark.length < 3) return fieldError(form, 'remark', 'Enter what the employer said.');
        i.followUps.push({ date, status: fd.get('status'), remark });
        i.followUps.sort((a, b) => a.date.localeCompare(b.date));
        i.status = i.followUps.at(-1).status;
        rkLog(x, `Follow-up ${i.id} — ${fd.get('status')}`);
        save(); toast('Follow-up saved.');
      });
    },
    'rk-add': (el) => {
      const x = rkById(el.dataset.id);
      if (!rkWork(x)) return;
      const today = nowISO().slice(0, 10);
      const open = db.cases.filter((c) => isOpen(c) && !SENT_STATUSES.includes(c.status));
      openSheet(`${sheetHead('Record intervention – CV sent', 'One CV to one employer. Follow-ups are added to it later.')}
        <div class="field"><label class="field__label" for="f-case">Recruitment case (optional)</label><select class="select" id="f-case" name="caseId" data-change="rk-case">
          <option value="">Employer outside the work basket</option>${open.map((c) => `<option value="${esc(c.id)}">${esc(`${c.id} · ${c.title}`)}</option>`).join('')}</select></div>
        ${inp('employer', 'Employer')}${inp('position', 'Position')}${inp('cv', 'Date CV sent', today, 'date', `max="${today}"`)}
        ${sheetFoot('Save')}`, (fd, form) => {
        const emp = String(fd.get('employer') || '').trim(); const pos = String(fd.get('position') || '').trim(); const cv = fd.get('cv');
        if (!emp) return fieldError(form, 'employer', 'Enter the employer’s name.');
        if (!pos) return fieldError(form, 'position', 'Enter the position.');
        if (!cv || cv > today) return fieldError(form, 'cv', 'Choose the date the CV was sent.');
        if (db.interventions.some((i) => i.referralId === x.id && i.cvDate === cv && i.employer.toLowerCase() === emp.toLowerCase() && i.position.toLowerCase() === pos.toLowerCase())) return fieldError(form, 'employer', 'This CV is already recorded for this employer, position and date. Add a follow-up to it instead.');
        const id = `INT-${String(db.next.int++).padStart(4, '0')}`;
        db.interventions.push({ id, referralId: x.id, caseId: fd.get('caseId') || null, employer: emp, position: pos, cvDate: cv, status: 'Awaiting feedback', followUps: [{ date: cv, status: 'Awaiting feedback', remark: 'CV sent to the employer.' }] });
        if (x.status === 'Open') x.status = 'In progress';
        rkLog(x, `Recorded employer referral to ${emp}`);
        save(); go(`#/referral/${encodeURIComponent(x.id)}/interventions`); toast(`${id} recorded.`);
      });
    },
    'rk-profile': (el) => {
      const x = rkById(el.dataset.id);
      if (!rkWork(x)) return;
      const P = x.profile;
      const F = [['education', 'Education'], ['studyField', 'Field of study'], ['currentPosition', 'Current or last position'], ['expectedSalary', 'Expected salary (RM)'], ['preferredPosition1', 'Preferred position 1'], ['industry1', 'Industry 1'], ['preferredPosition2', 'Preferred position 2'], ['industry2', 'Industry 2'], ['preferredLocation', 'Preferred location'], ['availability', 'Availability']];
      openSheet(`${sheetHead('Update profiling', esc(x.name))}${F.map(([k, l]) => inp(k, l, P[k] || '', k === 'expectedSalary' ? 'number' : 'text', k === 'expectedSalary' ? 'min="0"' : '')).join('')}
        <div class="field"><label class="field__label" for="f-remarks">Officer remarks</label><textarea class="textarea" id="f-remarks" name="remarks" maxlength="1000">${esc(x.remarks)}</textarea></div>
        ${sheetFoot('Save')}`, (fd) => {
        for (const [k] of F) P[k] = String(fd.get(k) || '').trim();
        x.remarks = String(fd.get('remarks') || '').trim();
        rkLog(x, 'Updated profiling'); save(); toast('Profiling updated.');
      });
    },
    'rk-rtw': (el) => {
      const x = rkById(el.dataset.id);
      if (!rkWork(x)) return;
      const t = x.rtw || {};
      openSheet(`${sheetHead('Confirm return to work', esc(x.name))}
        ${inp('date', 'Start date', t.date || '', 'date', `min="${x.receivedAt.slice(0, 10)}"`)}${inp('employer', 'Confirmed employer', t.employer || '')}${inp('position', 'Job position', t.position || '')}
        ${inp('salary', 'Salary offered (RM, optional)', t.salary || '', 'number', 'min="0"')}${inp('location', 'Work location (optional)', t.location || '')}
        <div class="field"><label class="field__label" for="f-evidence">Evidence or reference (optional)</label><textarea class="textarea" id="f-evidence" name="evidence" maxlength="500">${esc(t.evidence || '')}</textarea></div>
        ${sheetFoot('Save')}`, (fd, form) => {
        const v = (k) => String(fd.get(k) || '').trim();
        if (!v('date')) return fieldError(form, 'date', 'Enter the start date.');
        if (!v('employer')) return fieldError(form, 'employer', 'Enter the employer.');
        if (!v('position')) return fieldError(form, 'position', 'Enter the position.');
        x.rtw = { date: v('date'), employer: v('employer'), position: v('position'), salary: v('salary'), location: v('location'), evidence: v('evidence') };
        x.employmentStatus = 'Employed';
        rkLog(x, 'Confirmed return-to-work outcome'); save(); toast('Return to work confirmed. Counted once as a placement.');
      });
    },
    'rk-propose': (el) => {
      const x = rkById(el.dataset.id);
      if (!rkWork(x)) return;
      openSheet(`${sheetHead('Propose closure', `${esc(x.name)}. Your supervisor reviews it, and the record is locked until then.`)}
        <div class="field"><label class="field__label" for="f-reason">Closure reason</label><select class="select" id="f-reason" name="reason">${RK.CLOSURE_REASONS.map((r) => `<option>${esc(r)}</option>`).join('')}</select>${errSlot('reason')}</div>
        <div class="field"><label class="field__label" for="f-just">Justification and evidence</label><textarea class="textarea" id="f-just" name="just" maxlength="500"></textarea>${errSlot('just')}</div>
        ${sheetFoot('Propose closure')}`, (fd, form) => {
        const reason = fd.get('reason'); const just = String(fd.get('just') || '').trim();
        if (reason === RK.CLOSURE_REASONS[0] && !rkPlaced(x)) return fieldError(form, 'reason', 'Confirm the return to work (start date, employer and position) before closing for employment.');
        if (just.length < 5) return fieldError(form, 'just', 'Explain why the referral can be closed.');
        x.status = 'Pending closure';
        x.closure = { reason, justification: just, proposedAt: nowISO(), proposedBy: me().name };
        rkLog(x, 'Proposed case closure');
        addAlert('rosnah', 'recruitment', 'form', 'Special referral closure to review', `${x.id} · ${x.name}`, `#/referral/${x.id}/closure`, 'Cases');
        save(); toast('Closure proposed.');
      });
    },
    'rk-decide': (el) => {
      const x = rkById(el.dataset.id); const ok = el.dataset.ok === '1';
      if (rkAccess() !== 'state' || x.status !== 'Pending closure') return;
      openSheet(`${sheetHead(ok ? 'Approve closure' : 'Return for more action', `${esc(x.name)} · ${esc(x.closure.reason)}`)}
        <p class="sub"><b>Justification:</b> ${esc(x.closure.justification)}</p>
        <div class="field"><label class="field__label" for="f-note">${ok ? 'Verification note' : 'What still needs to be done'}</label><textarea class="textarea" id="f-note" name="note" maxlength="300"></textarea>${errSlot('note')}</div>
        ${sheetFoot(ok ? 'Approve' : 'Return')}`, (fd, form) => {
        const note = String(fd.get('note') || '').trim();
        if (note.length < 3) return fieldError(form, 'note', 'Enter a note.');
        if (ok && x.closure.reason === RK.CLOSURE_REASONS[0] && !rkPlaced(x)) return fieldError(form, 'note', 'The return to work is not complete, so this closure cannot be approved. Return it instead.');
        if (ok) { x.status = 'Closed'; Object.assign(x.closure, { decidedAt: nowISO(), decidedBy: me().name, note, returnNote: null }); }
        else { x.status = 'In progress'; x.closure.returnNote = note; }
        rkLog(x, ok ? 'Approved case closure' : `Returned closure: ${note}`);
        if (D.USERS.some((u) => u.id === x.officer)) addAlert(x.officer, 'recruitment', ok ? 'ok' : 'form', ok ? 'Special referral closure approved' : 'Special referral closure returned', `${x.id} · ${x.name}`, `#/referral/${x.id}/closure`, 'Cases');
        save(); toast(ok ? 'Closure approved.' : 'Returned to the officer.');
      });
    },
    'nz-download': async (el) => {
      const x = db.inspections.find((y) => y.id === el.dataset.id); const i = Number(el.dataset.i);
      const blob = (await nzLoad(`${x.id}/${i}`)) || new Blob([`DEMO EVIDENCE ONLY\n${x.id}: ${x.title}\n`], { type: 'text/plain' });
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = x.files[i].name; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000); toast('File downloaded.');
    },
  });

  Object.assign(ACTIONS, {
    'js-tab': (el) => { ui.jsTab = el.dataset.f; render(); },
    'js-form': (el) => {
      if (!jsCanEdit()) return;
      const x = el.dataset.id ? db.jobseekerRecords.find((y) => y.id === el.dataset.id) : null;
      const sel = (name, label, list, value, extra = '') => `<div class="field"><label class="field__label" for="f-${name}">${label}</label><select class="select" id="f-${name}" name="${name}" ${extra}>${list.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(l)}</option>`; }).join('')}</select>${errSlot(name)}</div>`;
      const ob = (x?.type || 'new') === 'ob';
      const today = nowISO().slice(0, 10);
      openSheet(`${sheetHead(x ? `Edit ${x.id}` : 'Register a New Candidate', x ? esc(x.name) : 'Demo data only. Use made-up details.')}
        ${inp('name', 'Candidate name', x?.name || '', 'text', 'maxlength="150" placeholder="Name (demo data)"')}
        ${sel('type', 'Category', JS_TYPES.map(([k, l]) => [k, l]), x?.type || 'new', 'data-change="js-type"')}
        <div class="grid-2">${sel('education', 'Education level', JS_EDU, x?.education || 'SPM')}${sel('source', 'Source', JS_SOURCES, ob ? 'ASSIST / OB' : x?.source || 'MYFutureJobs')}</div>
        <div class="grid-2">${sel('state', 'State', JS_STATES, x?.state || 'Selangor')}${inp('salary', 'Expected salary (RM)', x?.salary ?? 3500, 'number', 'min="1000" max="50000" step="50"')}</div>
        <div class="grid-2">${inp('phone', 'Phone (optional)', x?.phone || '', 'tel')}${inp('email', 'E-mail (optional)', x?.email || '', 'email')}</div>
        ${inp('experience', 'Experience (optional)', x?.experience || '', 'text', 'maxlength="60" placeholder="For example, 3 years"')}
        ${x ? sel('status', 'Status', JS_STATUS, x.status) : ''}
        <div id="js-ob" class="stack"${ob ? '' : ' hidden'}>${notice('blue', 'info', 'OB – LOE intervention: choose the recruitment help that has already been given.')}
          ${sel('obAction', 'Recruitment intervention', [['', 'Select…'], ...JS_OB], x?.obAction || '')}
          ${sel('obOfficer', 'Recruitment officer', [['', 'Select…'], ...Object.values(D.OFFICERS).filter((o) => o.state === 'Selangor').map((o) => [o.name, `${o.name} · ${o.group}`])], x?.obOfficer || '')}
          ${inp('obDate', 'Intervention date', x?.obDate || '', 'date', `max="${today}"`)}${inp('obEmployer', 'Employer or job order (if any)', x?.obEmployer || '', 'text', 'maxlength="120"')}</div>
        <div class="field"><label class="field__label" for="f-summary">Profile summary</label><textarea class="textarea" id="f-summary" name="summary" maxlength="1000" placeholder="Education, experience, skills, expected salary…">${esc(x?.summary || '')}</textarea></div>
        ${sheetFoot(x ? 'Save Changes' : 'Save Candidate')}`, (fd, form) => {
        const v = (k) => String(fd.get(k) || '').trim();
        const type = v('type'); const isOb = type === 'ob';
        if (!v('name')) return fieldError(form, 'name', 'Enter the candidate’s name.');
        const salary = Number(v('salary'));
        if (!salary || salary < 1000 || salary > 50000) return fieldError(form, 'salary', 'Enter an amount from RM 1,000 to RM 50,000.');
        if (v('phone') && !/^0\d{1,2}-?\d{7,8}$/.test(v('phone'))) return fieldError(form, 'phone', 'Enter a phone number such as 012-3456789.');
        if (v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) return fieldError(form, 'email', 'Enter an e-mail address such as you@example.com.');
        if (isOb && !v('obAction')) return fieldError(form, 'obAction', 'Choose the intervention given.');
        if (isOb && !v('obOfficer')) return fieldError(form, 'obOfficer', 'Choose the officer who helped.');
        if (isOb && (!v('obDate') || v('obDate') > today)) return fieldError(form, 'obDate', 'Choose a date up to today.');
        const rec = {
          name: v('name'), type, education: v('education'), source: isOb ? 'ASSIST / OB' : v('source'), state: v('state'), salary, phone: v('phone'), email: v('email'),
          experience: v('experience'), summary: v('summary'), status: x ? v('status') : 'In process',
          obAction: isOb ? v('obAction') : undefined, obOfficer: isOb ? v('obOfficer') : undefined, obDate: isOb ? v('obDate') : undefined, obEmployer: isOb ? v('obEmployer') || undefined : undefined,
        };
        if (x) { Object.assign(x, rec); save(); toast(`${x.id} updated.`); return; }
        const id = `C-${Math.max(100, ...db.jobseekerRecords.map((y) => Number(y.id.slice(2)) || 0)) + 1}`;
        db.jobseekerRecords.unshift({ id, ...rec, score: 0, createdAt: nowISO(), createdBy: me().name });
        save(); go(`#/jobseeker/${id}`); toast(`${id} saved.`);
      });
    },
    'js-send': (el) => {
      const x = db.jobseekerRecords.find((y) => y.id === el.dataset.id);
      if (!jsCanEdit()) return;
      const cases = recCases().filter((c) => isOpen(c) && !SENT_STATUSES.includes(c.status));
      openSheet(`${sheetHead(`Send ${esc(x.name)} to a Case`, 'The person is added to the case’s candidate list with the source “Jobseeker Management”.')}
        <div class="field"><label class="field__label" for="f-case">Case</label><select class="select" id="f-case" name="caseId"><option value="">Select…</option>${cases.map((c) => `<option value="${esc(c.id)}">${esc(`${c.id} · ${c.title}`)}</option>`).join('')}</select>${errSlot('caseId')}</div>
        ${sheetFoot('Add to Candidate List')}`, (fd, form) => {
        const c = caseById(fd.get('caseId'));
        if (!c) return fieldError(form, 'caseId', 'Choose one of your open cases.');
        if (c.candidates.some((y) => y.name === x.name)) return fieldError(form, 'caseId', `${x.name} is already in the candidate list of ${c.id}.`);
        c.candidates.push({ id: `js${Date.now()}`, name: x.name, ic: '000000000000', source: 'Jobseeker Management', education: x.education, phone: x.phone, email: x.email, profile: x.phone && x.email ? 'complete' : 'incomplete', sentAt: null });
        log(c, `Added ${x.name} from Jobseeker Management (${x.id})`);
        save(); toast(`Added to ${c.id}.`);
      });
    },
  });

  function proofField(optional = false) {
    return `<div class="field"><span class="field__label">Interview proof${optional ? ' (optional)' : ''}</span>
      <label class="drop">${icon('upload', 22)}<span id="proof-name">Upload attendance sheet or photo</span><small>PDF or image, up to 5 MB</small>
      <input type="file" name="proof" accept="application/pdf,image/*" data-change="proof"></label>${errSlot('proof')}</div>`;
  }
  function checkProof(file) {
    if (!file || !file.size) return 'Choose a PDF or image file.';
    if (!(file.type === 'application/pdf' || file.type.startsWith('image/'))) return 'The file must be a PDF or an image.';
    if (file.size > 5 * 1024 * 1024) return 'The file is larger than 5 MB.';
    return '';
  }

  /** SRS-PD-003 / PD-004: decision, QR-coded letter, hand-off and result back to the vacancy. */
  function certify(p, result, comments) {
    const at = nowISO();
    const approved = result === 'Supported' ? p.recommendation.number : 0;
    const ref = `PAPD/L/2026/${String(db.nextLetter++).padStart(5, '0')}`;
    p.decision = { result, comments, by: session.user, at };
    p.letter = { ref, type: approved ? 'Approval without interview' : 'Rejection', date: at, approved };
    if (approved) p.handoff = { target: p.hiring === 'Foreign worker' ? 'FWCMS' : 'XpatGateway', status: 'Sent' };
    p.stage = 'Letter issued';
    p.stages.push({ stage: 'Certified', at, officer: me().name }, { stage: 'Letter issued', at, officer: 'System' });
    p.history.unshift({ at, by: me().name, text: `${result}. ${approved ? `Approval letter ${ref} issued for ${approved} of ${plural(p.posts, 'post')}. Sent to ${p.handoff.target}.` : `Rejection letter ${ref} issued.`}` });
    addAlert('farah', 'papd', 'papd', 'Letter issued', `${p.id} · ${p.title} · ${approved ? 'approved' : 'rejected'}`, `#/papd/${p.id}/decision`, 'PAPD');
    const recUser = p.recommendation.by;
    if (D.USERS.some((u) => u.id === recUser)) addAlert(recUser, 'papd', 'papd', 'Your recommendation was certified', `${p.id} · ${result.toLowerCase()}`, `#/papd/${p.id}/decision`, 'PAPD');
    const c = p.rc && caseById(p.rc);
    if (c) {
      if (approved) { c.status = 'Closed'; c.closed = { reason: 'PAPD result returned', date: at, filled: c.filledLocally ?? hiredCount(c) }; }
      else c.status = 'PAPD result returned';
      c.activity.unshift({ at, by: 'System', text: `PAPD result returned: ${result.toLowerCase()}. Letter ${ref}.${approved ? ` ${approved} approved; vacancy closed.` : ' The employer can advertise again.'}` });
      if (D.USERS.some((u) => u.id === c.officer)) addAlert(c.officer, 'recruitment', 'papd', 'PAPD result returned', `${c.id} · ${result.toLowerCase()} · letter ${ref}`, `#/case/${c.id}/horbat`, 'PAPD');
    }
    save(); go(`#/letter/${encodeURIComponent(p.id)}`); toast(`Letter ${ref} issued.`);
  }

  function download(name, type, text) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function downloadLetter(p) {
    const l = p.letter; const svg = await qrSvg(verifyUrl(l));
    const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${esc(l.ref)}</title>
<body style="font-family:system-ui,sans-serif;max-width:640px;margin:40px auto;line-height:1.5;color:#1d2a4d">
<h1 style="font-size:18px;border-bottom:2px solid #f26a2e;padding-bottom:6px">PERKESO · MYFutureJobs – PAPD decision letter</h1>
<p><strong>${esc(l.ref)}</strong> · ${esc(fmtDate(l.date))} · ${esc(l.type)}</p>
<p>To: ${esc(p.employer)}<br>${esc(p.company.address)}</p><p>PAPD reference: ${esc(p.id)}<br>Post: ${esc(p.title)}</p>
<p>${letterBody(p)}</p><div style="width:120px">${svg}</div><p><small>Scan to verify: ${esc(verifyUrl(l))}</small></p></body></html>`;
    download(`${l.ref.replaceAll('/', '-')}.html`, 'text/html', html);
    toast('Letter downloaded.');
  }
  function downloadReport() {
    const q = (v) => `"${String(v).replaceAll('"', '""')}"`;
    const rows = [['PAPD reference', 'Post', 'Employer', 'Stage', 'Received', 'Working days', 'Recommending Officer', 'Certifying Officer', 'Letter', 'Approved']];
    db.papd.filter((p) => p.received.startsWith(ui.reportMonth) || p.letter?.date.startsWith(ui.reportMonth)).forEach((p) => rows.push([p.id, p.title, p.employer, p.stage, fmtDate(p.received), p.workingDays, p.rec ? papdOfficer(p.rec).name : '', p.cert ? papdOfficer(p.cert).name : '', p.letter?.ref || '', p.letter ? p.letter.approved : '']));
    download(`PAPD-report-${ui.reportMonth}.csv`, 'text/csv', rows.map((r) => r.map(q).join(',')).join('\n'));
    toast('Report downloaded.');
  }

  function resetUi() {
    Object.assign(ui, { query: '', filter: 'all', sort: 'ageing', slaOnly: false, supOfficer: 'all', alertFilter: 'All', candSel: {}, checklist: {}, jsTab: 'all', jsQuery: '', cat: 'all', rkQuery: '', rkFilter: 'all', nzQuery: '', nzFilter: 'all' });
    ui.selected = new Set();
  }

  function signIn(u, keep) {
    session = { user: u.id, keep, dept: u.access.length === 1 ? u.access[0].dept : null };
    resetUi(); saveSession();
    go(session.dept ? '#/home' : '#/dept');
  }

  // ---------- Events ----------
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = ACTIONS[el.dataset.act];
    if (!fn) return;
    if (el.tagName === 'BUTTON' && el.type !== 'submit') e.preventDefault();
    fn(el, e);
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'nz-form') { e.preventDefault(); nzSubmit(e.target); return; }
    if (e.target.id !== 'signin-form') return;
    e.preventDefault();
    const f = e.target; const err = document.getElementById('signin-error');
    const email = f.email.value.trim().toLowerCase();
    const u = D.USERS.find((x) => x.email === email);
    f.email.removeAttribute('aria-invalid'); f.password.removeAttribute('aria-invalid');
    if (!email || !u) { err.textContent = email ? 'This email is not a demo account. Choose one from Demo accounts below.' : 'Enter your work email.'; err.hidden = false; f.email.setAttribute('aria-invalid', 'true'); f.email.focus(); return; }
    if (!f.password.value) { err.textContent = 'Enter your password.'; err.hidden = false; f.password.setAttribute('aria-invalid', 'true'); f.password.focus(); return; }
    signIn(u, f.keep.checked);
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('[data-digits]')) t.value = t.value.replace(/\D/g, '').slice(0, 12);
    if (t.dataset.input === 'query') { ui.query = t.value; render(); }
    if (t.dataset.input === 'rkQuery') { ui.rkQuery = t.value; render(); }
    if (t.dataset.input === 'jsQuery') { ui.jsQuery = t.value; render(); }
    if (t.dataset.input === 'nzQuery') { ui.nzQuery = t.value; render(); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target; const k = t.dataset.change;
    if (k === 'sup-officer') { ui.supOfficer = t.value; render(); }
    if (k === 'report-month') { ui.reportMonth = t.value; render(); }
    if (k === 'js-type') { const ob = t.value === 'ob'; document.getElementById('js-ob').hidden = !ob; const src = t.form.source; src.disabled = ob; if (ob) src.value = 'ASSIST / OB'; }
    if (k === 'nz-unit') { const sel = document.getElementById('nz-subcategory'); const list = D.INSPECTION.UNITS[t.value] || []; sel.disabled = !list.length; sel.innerHTML = `<option value="">${list.length ? 'Select…' : 'Choose a unit first'}</option>${list.map((x) => `<option>${esc(x)}</option>`).join('')}`; }
    if (k === 'nz-files') { const names = [...t.files].map((f) => `${f.name} (${(f.size / 1024).toFixed(1)} KB)`).join(' · '); document.getElementById('nz-file-names').textContent = names; }
    if (k === 'rk-case') { const c = caseById(t.value); const f = t.form; if (c) { f.employer.value = c.employer; f.position.value = c.title; } f.employer.readOnly = !!c; f.position.readOnly = !!c; }
    if (k === 'move-to') { const st = t.value === 'state'; document.getElementById('move-state').hidden = !st; document.getElementById('move-officer').hidden = st; }
    if (k === 'rec-status') document.getElementById('rec-number').hidden = t.value !== 'fewer';
    if (k === 'correct-field') { const p = papdById(t.dataset.id); document.getElementById('f-current').textContent = p.company[t.value]; }
    if (k === 'proof') { const f = t.files[0]; document.getElementById('proof-name').textContent = f ? f.name : 'Upload attendance sheet or photo'; }
  });
  window.addEventListener('hashchange', render);
  window.addEventListener('storage', (e) => { if (e.key === DB_KEY) { db = loadDb(); render(); } });

  // About panel (desktop only): quick sign-in for showcasing.
  document.getElementById('about-users').innerHTML = D.USERS.map((u) => `<li><button type="button" class="about__user" data-act="use-account" data-id="${u.id}"><strong>${esc(u.name)}</strong><span>${esc(u.access.map((a) => a.roleLabel).join(' · '))}</span></button></li>`).join('');

  render();
})();
