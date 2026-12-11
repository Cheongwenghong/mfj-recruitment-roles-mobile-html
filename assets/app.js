/* MYFutureJobs Caseworker mobile – Recruitment & PAPD demo.
   Plain JavaScript, no build step: open index.html straight from disk. */
(function () {
  'use strict';

  const D = window.MFJ_DATA;
  const DB_KEY = 'mfj-recruitment-mobile-db-v5';
  const SESSION_KEY = 'mfj-recruitment-mobile-session';

  // ---------- State ----------
  let db = loadDb();
  let session = loadSession();
  applyConfig();
  const ui = {
    query: '', filter: 'all', sort: 'ageing', slaOnly: false, selected: new Set(), supOfficer: 'all',
    alertFilter: 'All', candSel: {}, checklist: {}, reportMonth: '2026-11', jsTab: 'all', jsQuery: '', cat: 'all', rkQuery: '', rkFilter: 'all', nzQuery: '', nzFilter: 'all',
  };
  let lastRoute = '';

  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved.cases) && Array.isArray(saved.papd)) {
          if (D.upgrade(saved)) localStorage.setItem(DB_KEY, JSON.stringify(saved));
          return saved;
        }
      }
    } catch { /* fall back to fresh data */ }
    return D.seed();
  }
  /** Settings the System Administrators change are applied to the shared rules every screen reads. */
  function applyConfig() {
    const c = db.config; if (!c) return;
    Object.assign(D.SLA, c.sla); D.RULES.minAdvertDays = c.minAdvertDays; D.RULES.minProof = c.minLocalInterviewed;
    const p = db.papdConfig;
    if (p) { D.RULES.papdTargetDays = p.reviewTargetDays; p.weights.forEach(([, w], i) => { if (D.CRITERIA[i]) D.CRITERIA[i][1] = w; }); }
    for (const [k, o] of Object.entries(db.papdOfficers || {})) if (D.PAPD_OFFICERS[k]) Object.assign(D.PAPD_OFFICERS[k], { title: o.title, area: o.area, leave: o.leave || '' });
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
  const proofCount = (c) => new Set((c.interviews || []).filter((i) => i.proof).flatMap((i) => i.candidates)).size;
  const hiredCount = (c) => (c.candidates || []).filter((x) => x.result === 'Hired').length + 0;
  function recCases() {
    const r = role();
    if (r === 'ro') return db.cases.filter((c) => c.officer === session.user);
    if (r === 'sup') return isHQ() ? db.cases : db.cases.filter((c) => c.state === 'Selangor');
    if (r === 'emp') return db.cases.filter((c) => c.employer === empName());
    return [];
  }
  const caseById = (id) => db.cases.find((c) => c.id === id);
  const canOpenCase = (c) => !!c && recCases().includes(c);
  // The handling officer, or a supervisor: supervisors can do what RE and RS officers can on any case in their scope.
  const isHandling = (c) => (role() === 'ro' && c.officer === session.user) || (role() === 'sup' && canOpenCase(c));

  // ----- Job order details (Report Card V2.5). Cases made before these fields existed get fixed demo values. -----
  const lastDigits = (c) => Number(c.id.slice(-4)) || 0;
  const jobOrderSource = (c) => c.jobOrderSource || (c.category === 'PAPD' ? 'PAPD' : c.category === 'MyStep' ? 'MYSTEP' : c.category === 'Protégé' ? 'Protégé'
    : ['LinkedIn', 'IPE / PCE', 'External source', 'Zero vacancy'][lastDigits(c) % 4]);
  const assistCode = (c) => `AST-${c.assignedAt.slice(2, 4)}-${String(lastDigits(c)).padStart(4, '0')}`;
  const CATEGORIES = ['PAPD', 'MyStep', 'Protégé', 'Normal'];
  const HIRING_TYPES = ['Expatriate', 'Foreign worker', 'None'];
  const JOB_STATES = ['Selangor', 'Kuala Lumpur', 'Negeri Sembilan', 'Perak', 'Johor', 'Pulau Pinang', 'Sabah', 'Sarawak'];
  const msicOf = (employer) => db.cases.find((c) => c.employer === employer)?.msic || '—';

  // ----- Profile referral ("Profil & Penyaluran"): resumes sent to a job order, their result and proof of placement -----
  /** Records made before the referral result existed take it from the interview result. */
  const referralOutcome = (x) => x.referralStatus ?? (x.result === 'Hired' ? 'Successful' : x.result === 'Rejected' ? 'Unsuccessful' : 'In process');
  const personOf = (x) => db.jobseekerRecords.find((j) => x.jobseekerId ? j.id === x.jobseekerId : registrationIdentity(j, x));
  /** Experience, expected salary and a short profile: the jobseeker record first, otherwise fixed made-up values that suit the job order. */
  function candidateProfile(c, x) {
    const seed = [...(x.id + x.name)].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 9973, 7);
    const mostly = (k) => (seed >> k) % 4 !== 0; // about three in four meet each requirement
    const needed = c.group === 'RS' ? 3 : 1;
    const years = Math.max(1, mostly(1) || needed <= 1 ? needed + (seed % 3) : needed - 1);
    const made = {
      experience: `${years} ${years === 1 ? 'year' : 'years'}`,
      salary: Math.round((c.salary * (mostly(5) ? [0.86, 0.92, 0.97][seed % 3] : 1.08)) / 100) * 100,
      summary: mostly(3) ? `Previous work as ${c.title.toLowerCase()}.` : 'Previous work in a different line of duties.',
    };
    const j = personOf(x);
    return j ? { experience: j.experience || made.experience, salary: j.salary, summary: j.summary || made.summary } : made;
  }
  const EDUCATION_RANK = { SPM: 1, Certificate: 2, STPM: 2, Diploma: 3, Degree: 4, "Bachelor's degree": 4, Master: 5, "Master's degree": 5, PhD: 6 };
  const FITS = ['Qualification', 'Experience', 'Occupation', 'Salary'];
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
  /** Cases past SLA in the user's scope: the Report Card's system reminders ("Peringatan Sistem"). */
  const reminders = () => (session.dept === 'recruitment' && ['ro', 'sup'].includes(role()) ? recCases().filter(pastSla) : []);
  function bell() {
    const n = unread(); const late = reminders().length;
    return `<a class="icon-btn" href="#/alerts" aria-label="Alerts${n ? `, ${n} unread` : ''}${late ? `, ${plural(late, 'case')} past SLA` : ''}">${icon('bell', 22)}${n || late ? '<span class="icon-btn__dot"></span>' : ''}</a>`;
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
    const r = role();
    const items = ['rsa', 'psa'].includes(r)
      ? [item('home', '#/home', 'Home', 'home'), item('settings', '#/settings', 'Settings', 'filter'), item('changelog', '#/changelog', 'Change Log', 'file'), item('audit', '#/audit', 'Audit Trail', 'shield'), item('profile', '#/profile', 'Profile', 'user')]
      : [item('home', '#/home', 'Home', 'home'), item('basket', '#/basket', r === 'emp' ? 'My Vacancies' : 'Work Basket', 'folder'),
        session.dept === 'recruitment' && r !== 'emp' ? item('jobseekers', '#/jobseekers', 'Candidate Management', 'people') : item('alerts', '#/alerts', 'Alerts', 'bell'), item('profile', '#/profile', 'Profile', 'user')];
    return `<nav class="tabbar" aria-label="Main" style="grid-template-columns:repeat(${items.length},1fr)">${items.join('')}</nav>`;
  }
  const layout = ({ top = '', body = '', footer = '', nav = '' }) =>
    `${top}<main class="view" id="view">${body}</main>${footer ? `<div class="footer">${footer}</div>` : ''}${nav ? tabbar(nav) : ''}`;
  const chips = (list) => `<div class="chips">${list.map((t, i) => `<span class="tag${i === 0 ? ' tag--blue' : ''}">${esc(t)}</span>`).join('')}</div>`;
  // Material icons (Apache-2.0) and default tones for stat cards, matching the web demo.
  const MAT_ICONS = {
    assignment_turned_in: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="m18 9-1.41-1.42L10 14.17l-2.59-2.58L6 13l4 4zm1-6h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-.14 0-.27.01-.4.04a2.008 2.008 0 0 0-1.44 1.19c-.1.23-.16.49-.16.77v14c0 .27.06.54.16.78s.25.45.43.64c.27.27.62.47 1.01.55.13.02.26.03.4.03h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7-.25c.41 0 .75.34.75.75s-.34.75-.75.75-.75-.34-.75-.75.34-.75.75-.75zM19 19H5V5h14v14z"/></svg>',
    autorenew: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8A5.87 5.87 0 0 1 6 12c0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z"/></svg>',
    cases: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M3 9H1v11c0 1.11.89 2 2 2h17v-2H3V9z"/><path d="M18 5V3c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H5v11c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5h-5zm-6-2h4v2h-4V3zm9 13H7V7h14v9z"/></svg>',
    description: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M8 16h8v2H8zm0-4h8v2H8zm6-10H6c-1.1 0-2 .9-2 2v16c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z"/></svg>',
    fact_check: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill-rule="evenodd"><path d="M20 3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H4V5h16v14z"/><path d="M19.41 10.42 17.99 9l-3.17 3.17-1.41-1.42L12 12.16 14.82 15zM5 7h5v2H5zm0 4h5v2H5zm0 4h5v2H5z"/></g></svg>',
    add_circle: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg>',
    flight_takeoff: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M2.5 19h19v2h-19v-2zm19.57-9.36c-.21-.8-1.04-1.28-1.84-1.06L14.92 10l-6.9-6.43-1.93.51 4.14 7.17-4.97 1.33-1.97-1.54-1.45.39 2.59 4.49L21 11.49c.81-.23 1.28-1.05 1.07-1.85z"/></svg>',
    forward_to_inbox: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h9v-2H4V8l8 5 8-5v5h2V6c0-1.1-.9-2-2-2zm-8 7L4 6h16l-8 5zm7 4 4 4-4 4v-3h-4v-2h4v-3z"/></svg>',
    gavel: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M1 21h12v2H1v-2zM5.24 8.07l2.83-2.83 14.14 14.14-2.83 2.83L5.24 8.07zM12.32 1l5.66 5.66-2.83 2.83-5.66-5.66L12.32 1zM3.83 9.48l5.66 5.66-2.83 2.83L1 12.31l2.83-2.83z"/></svg>',
    group: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M9 13.75c-2.34 0-7 1.17-7 3.5V19h14v-1.75c0-2.33-4.66-3.5-7-3.5zM4.34 17c.84-.58 2.87-1.25 4.66-1.25s3.82.67 4.66 1.25H4.34zM9 12c1.93 0 3.5-1.57 3.5-3.5S10.93 5 9 5 5.5 6.57 5.5 8.5 7.07 12 9 12zm0-5c.83 0 1.5.67 1.5 1.5S9.83 10 9 10s-1.5-.67-1.5-1.5S8.17 7 9 7zm7.04 6.81c1.16.84 1.96 1.96 1.96 3.44V19h4v-1.75c0-2.02-3.5-3.17-5.96-3.44zM15 12c1.93 0 3.5-1.57 3.5-3.5S16.93 5 15 5c-.54 0-1.04.13-1.5.35.63.89 1 1.98 1 3.15s-.37 2.26-1 3.15c.46.22.96.35 1.5.35z"/></svg>',
    handshake: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12.22 19.85c-.18.18-.5.21-.71 0a.504.504 0 0 1 0-.71l3.39-3.39-1.41-1.41-3.39 3.39c-.19.2-.51.19-.71 0a.504.504 0 0 1 0-.71l3.39-3.39-1.41-1.41-3.39 3.39c-.18.18-.5.21-.71 0a.513.513 0 0 1 0-.71l3.39-3.39-1.42-1.41-3.39 3.39c-.18.18-.5.21-.71 0a.513.513 0 0 1 0-.71L9.52 8.4l1.87 1.86c.95.95 2.59.94 3.54 0 .98-.98.98-2.56 0-3.54l-1.86-1.86.28-.28c.78-.78 2.05-.78 2.83 0l4.24 4.24c.78.78.78 2.05 0 2.83l-8.2 8.2zm9.61-6.78a4.008 4.008 0 0 0 0-5.66l-4.24-4.24a4.008 4.008 0 0 0-5.66 0l-.28.28-.28-.28a4.008 4.008 0 0 0-5.66 0L2.17 6.71a3.992 3.992 0 0 0-.4 5.19l1.45-1.45a2 2 0 0 1 .37-2.33l3.54-3.54c.78-.78 2.05-.78 2.83 0l3.56 3.56c.18.18.21.5 0 .71-.21.21-.53.18-.71 0L9.52 5.57l-5.8 5.79c-.98.97-.98 2.56 0 3.54.39.39.89.63 1.42.7a2.458 2.458 0 0 0 2.12 2.12 2.458 2.458 0 0 0 2.12 2.12c.07.54.31 1.03.7 1.42.47.47 1.1.73 1.77.73.67 0 1.3-.26 1.77-.73l8.21-8.19z"/></svg>',
    hourglass_top: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="m6 2 .01 6L10 12l-3.99 4.01L6 22h12v-6l-4-4 4-3.99V2H6zm10 14.5V20H8v-3.5l4-4 4 4z"/></svg>',
    how_to_reg: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M11 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0-6c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zM5 18c.2-.63 2.57-1.68 4.96-1.94l2.04-2a9.34 9.34 0 0 0-1-.06c-2.67 0-8 1.34-8 4v2h9l-2-2H5zm15.6-5.5-5.13 5.17-2.07-2.08L12 17l3.47 3.5L22 13.91z"/></svg>',
    inbox: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5v-3h3.56c.69 1.19 1.97 2 3.45 2s2.75-.81 3.45-2H19v3zm0-5h-4.99c0 1.1-.9 2-2 2s-2-.9-2-2H5V5h14v9z"/></svg>',
    mark_email_read: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h8v-2H4V8l8 5 8-5v5h2V6c0-1.1-.9-2-2-2zm-8 7L4 6h16l-8 5zm5.34 11-3.54-3.54 1.41-1.41 2.12 2.12 4.24-4.24L23 16.34 17.34 22z"/></svg>',
    pending_actions: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M17 12c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm1.65 7.35L16.5 17.2V14h1v2.79l1.85 1.85-.7.71zM18 3h-3.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H6c-1.1 0-2 .9-2 2v15c0 1.1.9 2 2 2h6.11a6.743 6.743 0 0 1-1.42-2H6V5h2v3h8V5h2v5.08c.71.1 1.38.31 2 .6V5c0-1.1-.9-2-2-2zm-6 2c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/></svg>',
    rate_review: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17l-.59.59-.58.58V4h16v12zm-9.5-2H18v-2h-5.5zm3.86-5.87c.2-.2.2-.51 0-.71l-1.77-1.77c-.2-.2-.51-.2-.71 0L6 11.53V14h2.47l5.89-5.87z"/></svg>',
    rule: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M16.54 11 13 7.46l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41L16.54 11zM11 7H2v2h9V7zm10 6.41L19.59 12 17 14.59 14.41 12 13 13.41 15.59 16 13 18.59 14.41 20 17 17.41 19.59 20 21 18.59 18.41 16 21 13.41zM11 15H2v2h9v-2z"/></svg>',
    schedule: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>',
    school: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 3 1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/></svg>',
    send: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="m4.01 6.03 7.51 3.22-7.52-1 .01-2.22m7.5 8.72L4 17.97v-2.22l7.51-1M2.01 3 2 10l15 2-15 2 .01 7L23 12 2.01 3z"/></svg>',
    task_alt: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M22 5.18 10.59 16.6l-4.24-4.24 1.41-1.41 2.83 2.83 10-10L22 5.18zm-2.21 5.04c.13.57.21 1.17.21 1.78 0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8c1.58 0 3.04.46 4.28 1.25l1.44-1.44A9.9 9.9 0 0 0 12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10c0-1.19-.22-2.33-.6-3.39l-1.61 1.61z"/></svg>',
    thumb_down: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm0 12-4.34 4.34L12 14H3v-2l3-7h9v10zm4-12h4v12h-4z"/></svg>',
    thumb_up: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M9 21h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09.23.14-.47.14-.73v-2c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.58 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2zM9 9l4.34-4.34L12 10h9v2l-3 7H9V9zM1 9h4v12H1z"/></svg>',
    verified: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M23 11.99 20.56 9.2l.34-3.69-3.61-.82L15.4 1.5 12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 11.99l2.44 2.79-.34 3.7 3.61.82 1.89 3.2 3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69 2.44-2.8zm-3.95 1.48-.56.65.08.85.18 1.95-1.9.43-.84.19-.44.74-.99 1.68-1.78-.77-.8-.34-.79.34-1.78.77-.99-1.67-.44-.74-.84-.19-1.9-.43.18-1.96.08-.85-.56-.65L3.67 12l1.29-1.48.56-.65-.09-.86-.18-1.94 1.9-.43.84-.19.44-.74.99-1.68 1.78.77.8.34.79-.34 1.78-.77.99 1.68.44.74.84.19 1.9.43-.18 1.95-.08.85.56.65 1.29 1.47-1.28 1.48z"/><path d="m10.09 13.75-2.32-2.33-1.48 1.49 3.8 3.81 7.34-7.36-1.48-1.49z"/></svg>',
    warning: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>',
    work: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/></svg>',
    workspace_premium: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M9.68 13.69 12 11.93l2.31 1.76-.88-2.85L15.75 9h-2.84L12 6.19 11.09 9H8.25l2.31 1.84-.88 2.85zM20 10c0-4.42-3.58-8-8-8s-8 3.58-8 8c0 2.03.76 3.87 2 5.28V23l6-2 6 2v-7.72A7.96 7.96 0 0 0 20 10zm-8-6c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6 2.69-6 6-6zm0 15-4 1.02v-3.1c1.18.68 2.54 1.08 4 1.08s2.82-.4 4-1.08v3.1L12 19z"/></svg>',
  };

  const STAT_META = {
    New: ['add_circle', 'blue'],
    'In progress': ['autorenew', ''],
    'Waiting for interview result': ['hourglass_top', 'amber'],
    'Waiting for endorsement': ['fact_check', 'amber'],
    'Sent to PAPD': ['send', ''],
    Closed: ['task_alt', ''],
    PAPD: ['flight_takeoff', ''],
    MyStep: ['school', ''],
    'Protégé': ['workspace_premium', ''],
    Normal: ['work', ''],
    'Within SLA': ['verified', 'green'],
    'Past SLA': ['warning', 'red'],
    'Due within 3 working days': ['schedule', 'amber'],
    'Posts filled locally': ['how_to_reg', 'green'],
    'Candidates sent': ['forward_to_inbox', 'blue'],
    'Received this month': ['inbox', ''],
    'Past review target': ['warning', 'red'],
    'To recommend': ['rate_review', 'blue'],
    'To certify': ['gavel', 'amber'],
    'Letters issued': ['mark_email_read', 'green'],
    Exempt: ['rule', ''],
    'Recommended by you': ['assignment_turned_in', 'green'],
    'Certified by you': ['assignment_turned_in', 'green'],
    Supported: ['thumb_up', ''],
    'Profiles for this job order': ['description', 'blue'],
    'Successful candidates': ['task_alt', 'green'],
    'In process': ['schedule', 'amber'],
    'Total candidates': ['group', 'blue'],
    'Placements recorded': ['how_to_reg', 'green'],
    Candidates: ['group', 'blue'],
    'Sent to employer': ['forward_to_inbox', ''],
    'RM 5,000 – 9,999': ['autorenew', 'blue'],
    'RM 10,000 and above': ['workspace_premium', 'amber'],
    'Workload monitoring': ['group', 'green'],
    Received: ['inbox', ''],
    Approved: ['thumb_up', 'green'],
    Rejected: ['thumb_down', 'red'],
    'Open, past target': ['warning', 'red'],
    'Special referrals': ['handshake', 'blue'],
    Active: ['pending_actions', 'amber'],
    Interventions: ['forward_to_inbox', ''],
    Placed: ['work', 'green'],
    'All reports': ['description', 'blue'],
    'Being acted on': ['autorenew', ''],
    Resolved: ['task_alt', 'green'],
    Cases: ['cases', 'blue'],
    'All candidates': ['group', 'blue'],
    'New candidates': ['add_circle', ''],
    'Jobseeker records': ['description', 'green'],
    'OB – LOE': ['handshake', ''],
  };

  const stat = (label, value, hint = '', href = '', tone, ic) => {
    const [defIc, defTone] = STAT_META[label] || ['', ''];
    const useIc = ic ?? defIc;
    const rawTone = tone === undefined || tone === '' ? defTone : tone;
    const useTone = rawTone === 'neutral' ? '' : rawTone;
    const badge = useIc && MAT_ICONS[useIc] ? `<span class="stat__icon" data-icon="${useIc}" aria-hidden="true">${MAT_ICONS[useIc]}</span>` : '';
    const inner = `${badge}<span class="stat__label">${label}</span><span class="stat__value">${value}</span>${hint ? `<span class="stat__hint">${esc(hint)}</span>` : ''}`;
    return href ? `<a class="stat${useTone ? ` stat--${useTone}` : ''}" href="${esc(href)}">${inner}</a>` : `<div class="stat${useTone ? ` stat--${useTone}` : ''}">${inner}</div>`;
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
    const tabsScroll = app.querySelector('.tabs')?.scrollLeft || 0;
    const active = document.activeElement?.id;
    const caret = document.activeElement?.selectionStart;
    const out = screen(r);
    app.innerHTML = typeof out === 'string' ? out : out.html;
    const view = document.getElementById('view');
    if (view) view.scrollTop = scroll;
    const tabsEl = app.querySelector('.tabs');
    if (tabsEl) {
      tabsEl.scrollLeft = tabsScroll;
      const selTab = tabsEl.querySelector('[aria-selected="true"]');
      if (selTab) {
        const left = selTab.offsetLeft;
        const right = left + selTab.offsetWidth;
        if (left < tabsEl.scrollLeft) tabsEl.scrollLeft = Math.max(0, left - 16);
        else if (right > tabsEl.scrollLeft + tabsEl.clientWidth) tabsEl.scrollLeft = right - tabsEl.clientWidth + 16;
      }
    }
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
    if (r === 'emp') return homeEmployer();
    if (r === 'rsa') return homeRsa();
    if (r === 'psa') return homePsa();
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

  function donut(slices, total, label, unit = 'cases') {
    const sum = slices.reduce((n, x) => n + x.value, 0) || 1;
    const R = 34; const C = 2 * Math.PI * R; let start = 0;
    const arcs = slices.filter((x) => x.value).map((x) => {
      const len = (x.value / sum) * C;
      const arc = `<circle cx="45" cy="45" r="${R}" fill="none" stroke="${x.color}" stroke-width="13" stroke-dasharray="${Math.max(0, len - 1.5)} ${C}" stroke-dashoffset="${-start}" transform="rotate(-90 45 45)"><title>${esc(x.label)}: ${x.value}</title></circle>`;
      start += len; return arc;
    }).join('');
    return `<div class="donut-row"><svg viewBox="0 0 90 90" class="donut" role="img" aria-label="${esc(`${label}: ${slices.map((x) => `${x.label} ${x.value}`).join(', ')}`)}">
      <circle cx="45" cy="45" r="${R}" fill="none" stroke="var(--grey-soft)" stroke-width="13"/>${arcs}
      <text x="45" y="47" text-anchor="middle" class="donut__total">${total}</text><text x="45" y="60" text-anchor="middle" class="donut__label">${esc(unit)}</text></svg>
      <ul class="legend">${slices.map((x) => `<li><a href="${esc(x.href)}"><i style="background:${x.color}"></i><span>${esc(x.label)}</span><b>${x.value}</b></a></li>`).join('')}</ul></div>`;
  }
  /** Horizontal bars on one scale, with the value written beside each bar. */
  function bars(rows, max, cls = '') {
    const top = Math.max(1, max ?? Math.max(...rows.map((x) => x.value)));
    return `<ul class="mbars${cls ? ` ${cls}` : ''}">${rows.map((x) => {
      const inner = `<span class="mbars__label">${esc(x.label)}${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span><span class="mbars__track"><span class="mbars__fill mbars__fill--${x.tone || 'blue'}" style="inline-size:${Math.min(100, (x.value / top) * 100)}%"></span></span><span class="mbars__value${x.tone === 'red' ? ' text-red' : ''}">${esc(x.text ?? x.value)}</span>`;
      return `<li>${x.href ? `<a href="${esc(x.href)}">${inner}</a>` : `<span>${inner}</span>`}</li>`;
    }).join('')}</ul>`;
  }

  function recDashboard(all, scope = {}) {
    const late = all.filter(pastSla);
    const running = all.filter(slaRunning);
    const by = (s) => all.filter((c) => (s === 'Sent to PAPD' ? SENT_STATUSES.includes(c.status) : c.status === s)).length;
    return `<h2 class="h2">By Status</h2><div class="stats">
        ${STATUS_ROW.map(([s, f]) => stat(s, by(s), '', basketHref(scope, { f }), s === 'Sent to PAPD' ? 'green' : undefined)).join('')}</div>
      <h2 class="h2">By Category</h2><div class="stats">
        ${['PAPD', 'MyStep', 'Protégé', 'Normal'].map((k) => stat(k, all.filter((c) => c.category === k).length, `SLA ${D.SLA[k]} working days`, basketHref(scope, { cat: k, f: 'any' }))).join('')}</div>
      <h2 class="h2">By SLA</h2><div class="stats">
        ${stat('Within SLA', running.length - late.length, 'Open cases still inside their SLA', basketHref(scope, { f: 'within' }), 'green')}
        ${stat('Past SLA', late.length, 'Open cases over their SLA – act first', basketHref(scope, { f: 'sla' }), 'red')}
        ${stat('Due within 3 working days', running.filter(dueSoon).length, 'Open cases close to their SLA', basketHref(scope, { f: 'due' }), 'amber')}</div>
      <h2 class="h2">By Outcome</h2><div class="stats">
        ${stat('Posts filled locally', all.reduce((n, c) => n + filledOf(c), 0), `of ${all.reduce((n, c) => n + c.posts, 0)} posts requested`, '', 'green')}
        ${stat('Candidates sent', all.reduce((n, c) => n + sentOf(c), 0), 'To employers', '', 'blue')}
        ${stat('Sent to PAPD', by('Sent to PAPD'), '', basketHref(scope, { f: 'papd' }), 'neutral')}
        ${stat('Closed', by('Closed'), '', basketHref(scope, { f: 'closed' }), 'neutral')}</div>`;
  }

  // ----- Dashboard charts (Report Card V2.5): donuts, SLA risk, priority list, funnel, posts filled and module charts -----
  const RISK_BANDS = [['over', 'Overdue', 'Overdue'], ['soon', '0–3 days left', 'Due in 0–3 days'], ['next', '4–7 days left', 'Due in 4–7 days'], ['ok', '8+ days left', '8+ days left']];
  const bandOf = (left) => (left < 0 ? 0 : left <= 3 ? 1 : left <= 7 ? 2 : 3);
  const GREY = '#8c96a8'; const TEAL = '#0f8a8a'; const GOLD = '#c98a0b'; const PURPLE = '#6b4fb3';
  const NEXT_ACTION = { New: 'Contact the employer', 'In progress': 'Send candidate resumes', 'Waiting for interview result': 'Get the interview result',
    'Waiting for HOR / BAT': 'Wait for the HOR / BAT form', 'Waiting for endorsement': 'Review and endorse HOR / BAT', 'Returned to employer': 'Wait for the corrected form' };
  const pct = (n, of) => (of ? Math.round((n / of) * 100) : 0);

  /** The numbers behind a chart, for screen readers and anyone who wants exact values. */
  const numbers = (heads, rows) => `<details class="numbers"><summary>View the numbers</summary><div class="numbers__wrap"><table><thead><tr>${heads.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((v, i) => (i ? `<td>${esc(v)}</td>` : `<th scope="row">${esc(v)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></details>`;

  /** Horizontal stacked bars: one row each, split into coloured parts. Parts with data-act can be selected. */
  function stackRows(rows, { legend, tones, act }) {
    const longest = Math.max(1, ...rows.map((r) => r.counts.reduce((n, v) => n + v, 0)));
    return `<ul class="stack-rows">${rows.map((r) => {
      const total = r.counts.reduce((n, v) => n + v, 0);
      const segs = r.counts.map((v, i) => {
        if (!v) return '';
        const lbl = `${r.name}, ${legend[i]}: ${v}`;
        if (!act) return `<span class="seg seg--${tones[i]}" style="flex-grow:${v}" title="${esc(lbl)}">${v}</span>`;
        const on = ui.risk?.key === r.key && ui.risk.band === i;
        return `<button type="button" class="seg seg--${tones[i]}" style="flex-grow:${v}" data-act="${act}" data-k="${esc(r.key)}" data-b="${i}" aria-pressed="${on}" aria-label="${esc(lbl)} open cases">${v}</button>`;
      }).join('');
      return `<li><span class="stack-rows__name">${esc(r.name)}</span><span class="stack-rows__total">${esc(r.total ?? plural(total, 'case'))}</span>
        <span class="stack-rows__track"><span class="stack-rows__bar" style="inline-size:${(total / longest) * 100}%">${segs}</span></span></li>`;
    }).join('')}</ul><ul class="stack-legend">${legend.map((l, i) => `<li><i class="seg--${tones[i]}"></i>${esc(l)}</li>`).join('')}</ul>`;
  }

  /** Grouped vertical bars: one group per month, one bar per series. */
  function monthBars(months, series, { title = 'Monthly activity', values = false } = {}) {
    const top = Math.max(1, ...series.flatMap((s) => s.data));
    const W = 300; const H = 150; const base = 128; const gw = W / months.length; const bw = Math.min(14, (gw - 16) / series.length);
    const bars = months.map((m, mi) => series.map((s, si) => {
      const h = (s.data[mi] / top) * (base - 14); const x = mi * gw + (gw - bw * series.length) / 2 + si * bw;
      return `<rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${s.color}"><title>${esc(`${m.label} · ${s.name}: ${s.data[mi]}`)}</title></rect>`
        + (values ? `<text x="${(x + (bw - 2) / 2).toFixed(1)}" y="${(base - h - 3).toFixed(1)}" text-anchor="middle" class="month-bars__value">${s.data[mi]}</text>` : '');
    }).join('') + `<text x="${(mi * gw + gw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle" class="month-bars__label">${esc(m.label)}</text>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" class="month-bars" role="img" aria-label="${esc(`${title}: ${series.map((s) => `${s.name} ${s.data.join(', ')}`).join('; ')}`)}">
      <line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--line)"/>${bars}</svg>
      <ul class="stack-legend">${series.map((s) => `<li><i style="background:${s.color}"></i>${esc(s.name)}</li>`).join('')}</ul>`;
  }

  function insights(cases, byOfficer) {
    const open = cases.filter(slaRunning).map((c) => { const left = slaOf(c) - c.ageing; return { c, left, band: bandOf(left), key: byOfficer ? c.officer : c.category }; });
    const late = open.filter((x) => x.left < 0);
    const count = (k, b) => open.filter((x) => x.key === k && x.band === b).length;
    const totalOf = (k) => open.filter((x) => x.key === k).length;
    const keys = byOfficer ? [...new Set(open.map((x) => x.key))] : CATEGORIES.filter((k) => open.some((x) => x.key === k));
    keys.sort((a, b) => count(b, 0) - count(a, 0) || totalOf(b) - totalOf(a)); // most overdue first, then the busiest
    const rowName = (k) => (byOfficer ? officer(k).name : k);
    if (ui.risk && !keys.includes(ui.risk.key)) ui.risk = null;
    const cell = ui.risk;
    const urgent = open.filter((x) => (cell ? x.key === cell.key && x.band === cell.band : x.band <= 1)).sort((a, b) => a.left - b.left);

    // Donuts
    const closed = cases.filter((c) => !isOpen(c)); const closedLate = closed.filter((c) => c.ageing > slaOf(c)).length;
    const donutCard = (title, note, slices, unit) => `<section class="card"><h2 class="card__title">${title}</h2><p class="sub">${note}</p>${donut(slices, slices.reduce((n, x) => n + x.value, 0), title, unit)}</section>`;

    // Candidate funnel and posts filled
    const ids = new Set(cases.map((c) => c.id));
    const sent = cases.flatMap((c) => c.candidates.filter((x) => x.sentAt).map((x) => ({ c, x })));
    const atInterview = sent.filter(({ x }) => x.interview || referralOutcome(x) === 'Successful');
    const hired = atInterview.filter(({ x }) => referralOutcome(x) === 'Successful');
    const proven = hired.filter(({ x }) => x.placementProof);
    const stages = [['Resumes sent', sent.length], ['Interviewed', atInterview.length], ['Hired', hired.length], ['Placement proof', proven.length]];
    if (!proven.length) stages.pop(); // the proof stage is drawn once a proof is attached, so the funnel does not end on an empty bar
    const posts = CATEGORIES.map((k) => { const rows = cases.filter((c) => c.category === k); const asked = rows.reduce((n, c) => n + c.posts, 0); return { k, asked, filled: rows.reduce((n, c) => n + Math.min(filledOf(c), c.posts), 0) }; }).filter((x) => x.asked);

    // Other modules, each limited to what the signed-in user may see
    const who = role() === 'sup' && ui.homeScope?.officer !== 'all' ? ui.homeScope?.officer : '';
    const refs = rkAccess() === 'none' ? null : rkVisible().filter((x) => !who || x.officer === who);
    const reports = nzVisible().filter((x) => !who || x.raisedBy === who);
    const papd = db.papd.filter((p) => ids.has(p.rc));
    const months = [2, 1, 0].map((back) => { const t = new Date(`${D.TODAY}T12:00`); t.setDate(1); t.setMonth(t.getMonth() - back); return { key: `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}`, label: `${MONTHS[t.getMonth()]} ${t.getFullYear()}` }; });
    const perMonth = (dates) => months.map((m) => dates.filter((x) => x?.startsWith(m.key)).length);
    const activity = [
      { name: 'Cases received', color: 'var(--blue)', data: perMonth(cases.map((c) => c.received)) },
      { name: 'Resumes sent', color: 'var(--orange)', data: perMonth(sent.map(({ x }) => x.sentAt)) },
      { name: 'Interviews', color: TEAL, data: perMonth(cases.flatMap((c) => c.interviews.map((i) => i.at))) },
      ...(refs ? [{ name: 'Special referral CVs', color: GOLD, data: perMonth(rkInts(refs).map((i) => i.cvDate)) }] : []),
      { name: 'Inspection reports', color: PURPLE, data: perMonth(reports.map((r) => r.createdAt)) },
    ];
    const statusCard = (title, note, rows, href) => `<section class="card"><h2 class="card__title">${title}</h2><p class="sub">${note}</p>${bars(rows.map(([label, value]) => ({ label, value, href })))}
      ${numbers(['Status', 'Count'], rows)}${href ? `<a class="link-btn" href="${href}">Open ${esc(title)}</a>` : ''}</section>`;

    return `${donutCard('Cases by SLA position', 'Every case in your scope. Choose a row to open the cases.', [
        { label: 'Open – past SLA', value: late.length, color: 'var(--red)', href: '#/basket?f=sla' },
        { label: 'Open – within SLA', value: open.length - late.length, color: 'var(--blue)', href: '#/basket?f=within' },
        { label: 'Closed or with PAPD', value: cases.length - open.length, color: GREY, href: '#/basket?f=closed' },
      ], 'cases')}
      ${donutCard('Closed cases against SLA', 'Whether each closed case finished within the SLA of its category.', [
        { label: 'Closed within SLA', value: closed.length - closedLate, color: 'var(--green)', href: '#/basket?f=closed' },
        { label: 'Closed over SLA', value: closedLate, color: 'var(--red)', href: '#/basket?f=closed' },
      ], 'closed')}
      <section class="card"><h2 class="card__title">SLA Risk by ${byOfficer ? 'Officer' : 'Category'}</h2><p class="sub">Open cases by SLA working days left. Choose a part of a bar to list its cases below.</p>
        <dl class="risk-sums">${RISK_BANDS.map(([k, , short], i) => `<div class="risk-sums__item risk-sums__item--${k}"><dt>${short}</dt><dd>${open.filter((x) => x.band === i).length}</dd></div>`).join('')}</dl>
        ${keys.length ? stackRows(keys.map((k) => ({ key: k, name: rowName(k), counts: RISK_BANDS.map((_, b) => count(k, b)) })), { legend: RISK_BANDS.map((b) => b[1]), tones: RISK_BANDS.map((b) => b[0]), act: 'risk' }) : empty('No open cases.')}
        ${numbers([byOfficer ? 'Officer' : 'Category', ...RISK_BANDS.map((b) => b[1])], keys.map((k) => [rowName(k), ...RISK_BANDS.map((_, b) => count(k, b))]))}</section>
      <section class="card"><div class="card__head"><h2 class="card__title">Priority List</h2>${cell ? '<button type="button" class="link-btn" data-act="risk-clear">Show overdue and due soon</button>' : ''}</div>
        <p class="sub" role="status">${esc(cell ? `${rowName(cell.key)} · ${RISK_BANDS[cell.band][1]}` : 'Overdue cases and cases due within 3 working days, most urgent first.')} (${urgent.length})</p>
        <div class="list">${(ui.riskAll ? urgent : urgent.slice(0, 8)).map(({ c, left }) => `<a class="case-card" href="#/case/${encodeURIComponent(c.id)}">
          <span class="case-card__top"><span class="case-card__ref">${esc(c.id)}</span>${pill(left < 0 ? `${plural(-left, 'day')} overdue` : `${plural(left, 'day')} left`, left < 0 ? 'red' : left <= 3 ? 'amber' : 'green')}</span>
          <p class="case-card__title">${esc(c.title)}</p><p class="case-card__meta">${esc(c.employer)}${byOfficer ? ` · ${esc(officer(c.officer).name)}` : ''}</p>
          <p class="case-card__meta">Next: ${esc(NEXT_ACTION[c.status] || 'Review the case')} · ${plural(Math.max(0, c.posts - filledOf(c)), 'post')} still open</p></a>`).join('') || empty('No open case is overdue or due soon.')}</div>
        ${urgent.length > 8 ? `<button type="button" class="link-btn" data-act="risk-all">${ui.riskAll ? 'Show the 8 most urgent' : `Show all ${urgent.length}`}</button>` : ''}</section>
      <section class="card"><h2 class="card__title">Candidate Funnel</h2><p class="sub">From resume sent to hire, then proof of placement once it is attached. The percentage is the share carried over from the stage above.</p>
        ${bars(stages.map(([label, value], i) => ({ label, value, text: i ? `${value} · ${pct(value, stages[i - 1][1])}%` : value })))}${numbers(['Stage', 'Candidates'], stages)}</section>
      <section class="card"><h2 class="card__title">Posts Filled by Category</h2><p class="sub">Posts requested by employers, split into filled locally and still open.</p>
        ${posts.length ? stackRows(posts.map((x) => ({ key: x.k, name: x.k, total: `${pct(x.filled, x.asked)}% filled`, counts: [x.filled, x.asked - x.filled] })), { legend: ['Filled locally', 'Still open'], tones: ['filled', 'open'] }) : empty('No posts requested.')}
        ${numbers(['Category', 'Filled locally', 'Requested'], posts.map((x) => [x.k, x.filled, x.asked]))}</section>
      <h2 class="h2">Across Your Modules</h2>
      <section class="card"><h2 class="card__title">Monthly Activity</h2><p class="sub">Records dated in each of the last three months, across your modules.</p>
        ${monthBars(months, activity)}${numbers(['Month', ...activity.map((a) => a.name)], months.map((m, i) => [m.label, ...activity.map((a) => a.data[i])]))}</section>
      ${donutCard('Jobseeker Management', 'Jobseeker records by category. All records in the module.', JS_TYPES.map(([k, , label], i) => ({ label, value: db.jobseekerRecords.filter((x) => x.type === k).length, color: ['var(--blue)', TEAL, 'var(--orange)'][i], href: '#/jobseekers' })), 'people')}
      ${refs ? statusCard('Special Referrals', 'Referrals in your scope by status.', RK.STATUSES.map((s) => [s, refs.filter((x) => x.status === s).length]), '#/referrals') : ''}
      ${statusCard('ES Inspection', 'Inspection reports you can see, by status.', NZ.STATUSES.map((s) => [s, reports.filter((x) => x.status === s).length]), '#/nz')}
      ${statusCard('PAPD Progress', 'Your cases that were sent to PAPD, by stage.', [['To recommend', 'To recommend'], ['To certify', 'To certify'], ['Letter issued', 'Letter issued'], ['Exempt', 'Exempt']].map(([l, s]) => [l, papd.filter((p) => p.stage === s).length]))}`;
  }

  function homeOfficer() {
    const mine = recCases();
    const late = mine.filter(pastSla);
    const body = `${chips(access().chips)}
      ${late.length ? notice('red', 'sla', `<strong>${plural(late.length, 'case is', 'cases are')} past their SLA</strong><br>SLA: PAPD 30 · MyStep 20 · Protégé 20 · Normal 15 working days.`) : notice('green', 'ok', 'All your open cases are within their SLA.')}
      ${recDashboard(mine)}
      ${insights(mine, false)}
      ${moreMenu()}`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  function moreMenu() {
    const item = (href, ic, label) => `<a class="menu__item" href="${href}">${icon(ic, 18)}<span class="menu__label">${label}</span>${icon('chev', 18)}</a>`;
    return `<h2 class="h2">More</h2><div class="menu">
      ${item('#/referrals', 'people', 'Special Referrals')}
      ${item('#/recreports', 'chart', 'Reports')}
      ${item('#/nz', 'shield', 'ES Inspection')}
      ${item('#/allocation', 'shuffle', 'Case Allocation')}
      ${role() === 'sup' ? item('#/closures', 'target', 'Closures and Targets (SKT)') : ''}
      ${role() === 'sup' ? item('#/audit', 'shield', 'Audit Trail') : ''}</div>`;
  }

  function supOfficers() { return Object.keys(D.OFFICERS).filter((k) => isHQ() || D.OFFICERS[k].state === 'Selangor'); }

  const scopeStates = (cases) => [...new Set(cases.map((c) => c.state).filter(Boolean))].sort();
  const RECRUITMENT_GROUPS = [['all', 'All recruitment roles'], ['RE', 'RE – Recruitment Executive'], ['RS', 'RS – Recruitment Specialist']];
  const recruitmentSelect = (id, label, items, selected) => `<div class="field"><label class="field__label" for="f-${id}">${label}</label>
    <select class="select" id="f-${id}" data-change="${id}">${options(items, selected)}</select></div>`;
  const allRecruitmentScope = () => ({ state: 'all', group: 'all', officer: 'all' });
  const scopedRecruitment = (cases, scope) => cases.filter((c) => (!scope.state || scope.state === 'all' || c.state === scope.state)
    && (!scope.group || scope.group === 'all' || c.group === scope.group)
    && (!scope.officer || scope.officer === 'all' || c.officer === scope.officer));
  const basketHref = (scope = {}, filters = {}) => {
    const q = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...scope, ...filters })) if (value && value !== 'all') q.set(key, value);
    return `#/basket?${q}`;
  };

  function recruitmentFilters(cases, scope, name, { showGroup = true } = {}) {
    const states = scopeStates(cases);
    const ids = [...new Set(scopedRecruitment(cases, { ...scope, officer: 'all' }).map((c) => c.officer))]
      .sort((a, b) => officer(a).name.localeCompare(officer(b).name));
    return `<div class="parity-filters">
      ${isHQ() && states.length > 1 ? recruitmentSelect(`${name}-state`, 'State', [['all', 'All states'], ...states], scope.state) : ''}
      ${showGroup ? recruitmentSelect(`${name}-group`, 'Recruitment', RECRUITMENT_GROUPS, scope.group) : ''}
      ${showGroup && ['RE', 'RS'].includes(scope.group) ? recruitmentSelect(`${name}-officer`, 'Officer',
        [['all', 'All officers'], ...ids.map((id) => [id, officer(id).name])], scope.officer) : ''}</div>`;
  }

  const CAPACITY_THRESHOLDS = [[100, 'Full Overflow', 'red'], [95, 'Priority Overflow', 'red'], [80, 'Warning', 'amber']];
  const DEMO_CAPACITY = [
    { state: 'Selangor', capacity: 500, backupState: 'Negeri Sembilan', priorityCategory: 'PAPD', count: 475 },
    { state: 'Negeri Sembilan', capacity: 300, count: 180 },
    { state: 'Johor', capacity: 400, backupState: 'Melaka', priorityCategory: 'PAPD', count: 340 },
    { state: 'Melaka', capacity: 250, count: 125 },
  ];
  const capacityThreshold = (used, limit) => CAPACITY_THRESHOLDS.find(([min]) => used * 100 / limit >= min);
  const capacityPercent = (used, limit) => `${Math.floor(1000 * used / limit) / 10}%`;

  function capacityAlerts(cases, state) {
    if (!isHQ()) return '';
    const active = cases.filter((c) => !c.papdOnly && !c.vacancyCancelled && isOpen(c));
    const counts = new Map();
    const handlingState = (c) => officer(c.officer).state || c.state;
    for (const c of active) {
      const handled = handlingState(c);
      counts.set(handled, (counts.get(handled) || 0) + 1);
    }
    const config = db.config?.stateCapacity;
    const demo = !Array.isArray(config);
    const rules = (demo ? DEMO_CAPACITY : config).filter((item) => item.state && Number.isFinite(item.capacity) && item.capacity > 0)
      .map((rule) => ({ ...rule, count: demo ? rule.count : counts.get(rule.state) ?? 0 }));
    const alerts = rules.filter((rule) => state === 'all' || rule.state === state)
      .map((rule) => ({ ...rule, threshold: capacityThreshold(rule.count, rule.capacity) }))
      .filter((rule) => rule.threshold)
      .sort((a, b) => b.count / b.capacity - a.count / a.capacity);
    const routed = active.filter((c) => handlingState(c) !== c.state && (state === 'all' || c.state === state));
    if (!alerts.length && !routed.length) return '';
    return `<section class="card"><h2 class="card__title">Capacity Alerts</h2>
      ${alerts.map((rule) => {
        const [, label, tone] = rule.threshold;
        const backup = rules.find((item) => item.state === rule.backupState);
        return `<section class="parity-capacity"><div class="card__head"><h3 class="h2">${esc(rule.state)}</h3>${pill(`${label} Alert`, tone)}</div>
          ${demo ? '<p class="sub">Demo snapshot</p>' : ''}
          <div class="details">${detail('Active cases', `${rule.count} / ${rule.capacity}`)}${detail('Capacity utilisation', capacityPercent(rule.count, rule.capacity))}
            ${detail('Priority category', rule.priorityCategory || 'Not configured')}</div>
          <progress aria-label="${esc(rule.state)} capacity utilisation" value="${Math.min(rule.count, rule.capacity)}" max="${rule.capacity}"></progress>
          ${rule.backupState ? `<h4 class="h2">Backup State · ${esc(rule.backupState)}</h4><div class="details">
            ${detail('Active cases', backup?.count ?? counts.get(rule.backupState) ?? 0)}${detail('Case limit', backup?.capacity)}
            ${detail('Capacity utilisation', backup ? capacityPercent(backup.count, backup.capacity) : 'Not configured')}
            ${detail('Available capacity', backup ? Math.max(0, backup.capacity - backup.count) : 'Not configured')}</div>` : '<p class="sub">Backup state has not been configured.</p>'}</section>`;
      }).join('')}
      ${alerts.length ? '<p class="sub">80% Warning · 95% Priority Overflow · 100% Full Overflow</p>' : ''}
      ${routed.length ? `<h3 class="h2">Cases handled by another state</h3><ul class="parity-links">${routed.map((c) => `<li><a href="#/case/${encodeURIComponent(c.id)}">${esc(c.id)} · ${esc(c.title)}</a><span class="sub">${esc(c.state)} → ${esc(handlingState(c))}</span></li>`).join('')}</ul>` : ''}</section>`;
  }

  function homeSupervisor() {
    const cases = recCases();
    const scope = ui.homeScope ||= allRecruitmentScope();
    const visible = scopedRecruitment(cases, scope);
    const late = visible.filter(pastSla);
    const body = `${chips(access().chips)}
      ${recruitmentFilters(cases, scope, 'home')}
      ${capacityAlerts(cases, scope.state)}
      ${late.length ? notice('red', 'sla', `<strong>${plural(late.length, 'case is', 'cases are')} past their SLA</strong>
        <a class="link-btn" href="${esc(basketHref(scope, { f: 'sla' }))}">View Cases Past SLA</a>`) : ''}
      ${recDashboard(visible, scope)}
      ${insights(visible, true)}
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

  // ----- PAPD dashboard charts, as on the web: donuts, review target risk, priority list, funnels, posts and module charts -----
  const REVIEW_BANDS = [['over', 'Past target', 'Past target'], ['soon', '0–1 days left', 'Due in 0–1 days'], ['next', '2–3 days left', 'Due in 2–3 days'], ['ok', '4+ days left', '4+ days left']];
  const reviewBand = (left) => (left < 0 ? 0 : left <= 1 ? 1 : left <= 3 ? 2 : 3);
  const AMBER = '#e7a21a';
  const isUnderReview = (p) => ['To recommend', 'To certify'].includes(p.stage);
  const holderOf = (p) => (p.stage === 'To certify' ? p.cert : p.rec);
  const donutPanel = (title, note, slices, unit) => `<section class="card"><h2 class="card__title">${title}</h2><p class="sub">${note}</p>${donut(slices, slices.reduce((n, x) => n + x.value, 0), title, unit)}</section>`;
  const funnelCard = (title, note, stages) => `<section class="card"><h2 class="card__title">${title}</h2><p class="sub">${note}</p>
    ${bars(stages.map(([label, value], i) => ({ label, value, text: i ? `${value} · ${pct(value, stages[i - 1][1])}%` : value })))}${numbers(['Stage', 'Cases'], stages)}</section>`;
  const slice = (label, value, color, f) => ({ label, value, color, href: `#/basket?f=${f}` });
  const sumOf = (rows, f) => rows.reduce((n, p) => n + f(p), 0);
  /** Weekdays after the first date, up to and including the second. */
  function weekdaysBetween(from, to) {
    const day = new Date(`${from.slice(0, 10)}T12:00`); const end = new Date(`${to.slice(0, 10)}T12:00`); let n = 0;
    while (day < end) { day.setDate(day.getDate() + 1); if (day.getDay() % 6) n++; }
    return n;
  }

  function papdAdminCharts(all) {
    const target = D.RULES.papdTargetDays;
    const open = all.filter(isUnderReview).map((p) => { const left = target - p.workingDays; return { p, left, band: reviewBand(left), key: holderOf(p) }; });
    const late = open.filter((x) => x.left < 0).length;
    const count = (k, b) => open.filter((x) => x.key === k && x.band === b).length;
    const totalOf = (k) => open.filter((x) => x.key === k).length;
    const keys = [...new Set(open.map((x) => x.key))].sort((a, b) => count(b, 0) - count(a, 0) || totalOf(b) - totalOf(a));
    const rowName = (k) => papdOfficer(k).name;
    if (ui.risk && !keys.includes(ui.risk.key)) ui.risk = null;
    const cell = ui.risk;
    const urgent = open.filter((x) => (cell ? x.key === cell.key && x.band === cell.band : x.band <= 1)).sort((a, b) => a.left - b.left);
    const at = (stage) => all.filter((p) => p.stage === stage).length;
    const decided = all.filter((p) => p.decision);
    const supported = decided.filter((p) => p.decision.result === 'Supported').length;
    const stages = [['Received', all.length], ['Needs PAPD review', all.filter((p) => !p.exempt).length], ['Recommended', all.filter((p) => p.recommendation).length], ['Certified', decided.length], ['Supported', supported]];

    const posts = [...new Set(all.map((p) => p.employer))].map((name) => {
      const rows = all.filter((p) => p.employer === name);
      return { name, asked: sumOf(rows, (p) => p.posts), done: sumOf(rows.filter((p) => !isUnderReview(p)), (p) => p.posts) };
    }).sort((a, b) => b.asked - a.asked);

    // Running totals a fortnight ago, a week ago and today
    const points = [14, 7, 0].map((back) => {
      const t = new Date(`${D.TODAY}T12:00`); t.setDate(t.getDate() - back);
      const key = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
      return { key, label: back ? `By ${t.getDate()} ${MONTHS[t.getMonth()]}` : 'Today' };
    });
    // Cases endorsed during this demo session are dated today.
    const upTo = (dates) => points.map((x) => dates.filter((v) => v && (x.label === 'Today' || v.slice(0, 10) <= x.key)).length);
    const progress = [
      { name: 'Cases received', color: 'var(--blue)', data: upTo(all.map((p) => p.received)) },
      { name: 'Recommendations', color: AMBER, data: upTo(all.map((p) => p.recommendation?.at)) },
      { name: 'Letters issued', color: 'var(--green)', data: upTo(all.map((p) => p.letter?.date)) },
    ];

    // Average working days each officer took to finish their review stage
    const done = [
      ...all.filter((p) => p.recommendation).map((p) => ({ who: p.rec, days: weekdaysBetween(p.received, p.recommendation.at) })),
      ...all.filter((p) => p.recommendation && p.decision).map((p) => ({ who: p.cert, days: weekdaysBetween(p.recommendation.at, p.decision.at) })),
    ];
    const averages = [...new Set(done.map((x) => x.who))].map((who) => {
      const rows = done.filter((x) => x.who === who);
      return [rowName(who), Math.round((sumOf(rows, (x) => x.days) / rows.length) * 10) / 10];
    }).sort((a, b) => b[1] - a[1]);

    const top = `${late ? `<div class="notice notice--red" role="status">${icon('sla', 18)}<div style="flex:1"><b>${plural(late, 'case needs', 'cases need')} attention</b><br>Over the review target of ${target} working days in a stage.<br><a class="link-btn" href="#/basket?f=late">View cases past target</a></div></div>` : ''}
      ${donutPanel('Cases by Review Target Position', 'Every PAPD case. Choose a row to open the cases.', [
        slice('Open – past target', late, 'var(--red)', 'late'), slice('Open – within target', open.length - late, 'var(--blue)', 'within'), slice('Completed', all.length - open.length, GREY, 'completed'),
      ], 'cases')}
      ${donutPanel('Cases by Stage', 'Where every PAPD case is now.', [
        slice('To recommend', at('To recommend'), 'var(--blue)', 'recommend'), slice('To certify', at('To certify'), AMBER, 'certify'), slice('Letter issued', at('Letter issued'), 'var(--green)', 'letter'), slice('Exempt', at('Exempt'), TEAL, 'exempt'),
      ], 'cases')}
      <section class="card"><h2 class="card__title">Review Target Risk by Officer</h2><p class="sub">Open cases by working days left in the ${target}-day review target. Choose a part of a bar to list its cases below.</p>
        <dl class="risk-sums">${REVIEW_BANDS.map(([k, , short], i) => `<div class="risk-sums__item risk-sums__item--${k}"><dt>${short}</dt><dd>${open.filter((x) => x.band === i).length}</dd></div>`).join('')}</dl>
        ${keys.length ? stackRows(keys.map((k) => ({ key: k, name: rowName(k), counts: REVIEW_BANDS.map((_, b) => count(k, b)) })), { legend: REVIEW_BANDS.map((b) => b[1]), tones: REVIEW_BANDS.map((b) => b[0]), act: 'risk' }) : empty('No open cases.')}
        ${numbers(['Officer', ...REVIEW_BANDS.map((b) => b[1])], keys.map((k) => [rowName(k), ...REVIEW_BANDS.map((_, b) => count(k, b))]))}</section>
      <section class="card"><div class="card__head"><h2 class="card__title">Priority List</h2>${cell ? '<button type="button" class="link-btn" data-act="risk-clear">Show past target and due soon</button>' : ''}</div>
        <p class="sub" role="status">${esc(cell ? `${rowName(cell.key)} · ${REVIEW_BANDS[cell.band][1]}` : 'Cases past the review target and cases due within 1 working day, most urgent first.')} (${urgent.length})</p>
        <div class="list">${(ui.riskAll ? urgent : urgent.slice(0, 8)).map(({ p, left, key }) => `<a class="case-card" href="#/papd/${encodeURIComponent(p.id)}">
          <span class="case-card__top"><span class="case-card__ref">${esc(p.id)}</span>${pill(left < 0 ? `${plural(-left, 'day')} past target` : left === 0 ? 'Due today' : `${plural(left, 'day')} left`, left < 0 ? 'red' : left <= 1 ? 'amber' : 'green')}</span>
          <p class="case-card__title">${esc(p.title)}</p><p class="case-card__meta">${esc(p.employer)} · ${esc(rowName(key))}</p>
          <p class="case-card__meta">Next: ${p.stage === 'To certify' ? 'Certify the recommendation' : 'Review and recommend'} · ${plural(p.posts, 'post')} asked</p></a>`).join('') || empty('No open case is past the review target or due soon.')}</div>
        ${urgent.length > 8 ? `<button type="button" class="link-btn" data-act="risk-all">${ui.riskAll ? 'Show the 8 most urgent' : `Show all ${urgent.length}`}</button>` : ''}</section>
      ${funnelCard('PAPD Funnel', 'From a case received to a supported decision. The percentage is the share carried over from the stage above.', stages)}
      <section class="card"><h2 class="card__title">Posts by Employer</h2><p class="sub">Posts asked in PAPD cases, split into decided (letter issued or exempt) and still under review.</p>
        ${stackRows(posts.map((x) => ({ key: x.name, name: x.name, total: `${pct(x.done, x.asked)}% decided`, counts: [x.done, x.asked - x.done] })), { legend: ['Decided', 'Under review'], tones: ['filled', 'open'] })}
        ${numbers(['Employer', 'Decided', 'Posts asked'], posts.map((x) => [x.name, x.done, x.asked]))}</section>`;

    const modules = `<h2 class="h2">Across Your Modules</h2>
      <section class="card"><h2 class="card__title">Progress Over the Last 2 Weeks</h2><p class="sub">Running totals of PAPD cases received, recommendations made and letters issued.</p>
        ${monthBars(points, progress, { title: 'Progress over the last 2 weeks', values: true })}${numbers(['Date', ...progress.map((a) => a.name)], points.map((x, i) => [x.label, ...progress.map((a) => a.data[i])]))}</section>
      ${donutPanel('Letters by Result', 'Certified decisions across all PAPD cases.', [slice('Supported', supported, 'var(--green)', 'supported'), slice('Not supported', decided.length - supported, 'var(--red)', 'unsupported')], 'decisions')}
      <section class="card"><h2 class="card__title">Working Days per Stage</h2><p class="sub">Average working days each officer took to finish their review stage. The target is ${target}.</p>
        ${bars(averages.map(([label, value]) => ({ label, value, tone: value > target ? 'red' : 'blue' })))}${numbers(['Officer', 'Average working days'], averages)}
        <a class="link-btn" href="#/reports">Open Reports</a></section>`;
    return { top, modules };
  }

  /** Recommending and Certifying Officers. The waiting list sits between the two parts. */
  function papdOfficerCharts(mine, rec) {
    const target = D.RULES.papdTargetDays;
    const waiting = mine.filter((p) => p.stage === (rec ? 'To recommend' : 'To certify'));
    const certified = mine.filter((p) => p.decision);
    const supported = certified.filter((p) => p.decision.result === 'Supported');
    const recommended = mine.filter((p) => p.recommendation);
    const yes = recommended.filter((p) => p.recommendation.number > 0).length;
    const byAge = [...waiting].sort((a, b) => b.workingDays - a.workingDays);
    const postsYes = rec ? sumOf(recommended, (p) => p.recommendation.number) : sumOf(certified, (p) => p.letter?.approved ?? 0);
    const postRows = [
      [rec ? 'Recommended' : 'Approved', postsYes, 'green'],
      [rec ? 'Not recommended' : 'Not approved', sumOf(rec ? recommended : certified, (p) => p.posts) - postsYes, 'red'],
      ['Waiting for you', sumOf(waiting, (p) => p.posts), 'grey'],
    ];
    const top = `${donutPanel('Your Cases by Stage', 'Every PAPD case you have worked on or hold now. Choose a row to open the cases.', [
        slice(rec ? 'Waiting for your recommendation' : 'Waiting for your decision', waiting.length, rec ? 'var(--blue)' : AMBER, rec ? 'recommend' : 'certify'),
        ...(rec ? [slice('Waiting for the certifier', mine.filter((p) => p.stage === 'To certify').length, AMBER, 'certify')] : []),
        slice('Letter issued', mine.filter((p) => p.stage === 'Letter issued').length, 'var(--green)', 'letter'),
      ], 'cases')}
      ${rec
        ? donutPanel('Outcome of Your Recommendations', 'Whether you recommended any posts.', [slice('Recommended', yes, 'var(--green)', 'recyes'), slice('Not recommended', recommended.length - yes, 'var(--red)', 'recno')], 'made')
        : donutPanel('Your Decisions', 'The cases you have certified.', [slice('Supported', supported.length, 'var(--green)', 'supported'), slice('Not supported', certified.length - supported.length, 'var(--red)', 'unsupported')], 'decisions')}
      <section class="card"><h2 class="card__title">Waiting Cases Against the Review Target</h2><p class="sub">Working days each waiting case has been in this stage. Red bars are over the ${target}-day target. Choose a row to open the case.</p>
        ${byAge.length ? `${bars(byAge.map((p) => ({ label: p.id, sub: p.title, value: p.workingDays, tone: pastTarget(p) ? 'red' : 'blue', text: `${plural(p.workingDays, 'day')}${pastTarget(p) ? ' · late' : ''}`, href: `#/papd/${encodeURIComponent(p.id)}` })), undefined, 'mbars--wide')}${numbers(['PAPD case', 'Working days in stage', 'Target'], byAge.map((p) => [p.id, p.workingDays, target]))}` : empty('No case is waiting for you.')}</section>`;
    const bottom = `${funnelCard(rec ? 'Your Recommendation Funnel' : 'Your Certification Funnel', 'The percentage is the share carried over from the stage above.',
        rec ? [['Assigned to you', mine.length], ['Recommended', recommended.length], ['Certified', certified.length], ['Supported', supported.length]] : [['Sent to you', mine.length], ['Certified', certified.length], ['Supported', supported.length]])}
      <section class="card"><h2 class="card__title">Posts by Outcome</h2><p class="sub">Posts asked in your cases.</p>
        ${bars(postRows.map(([label, value, tone]) => ({ label, value, tone })))}${numbers(['Outcome', 'Posts'], postRows.map(([l, v]) => [l, v]))}</section>`;
    return { top, bottom };
  }

  function homeAdmin() {
    const all = db.papd;
    const late = all.filter(pastTarget);
    const charts = papdAdminCharts(all);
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
      ${charts.top}
      ${charts.modules}
      <h2 class="h2">Officer workload</h2>
      <div class="card people" style="padding-block:4px">${workload}</div>
      <div class="menu"><a class="menu__item" href="#/officers">${icon('people', 18)}<span class="menu__label">Officer List</span>${icon('chev', 18)}</a>
        <a class="menu__item" href="#/reports">${icon('chart', 18)}<span class="menu__label">Monthly PAPD Reports</span>${icon('chev', 18)}</a>
        <a class="menu__item" href="#/audit">${icon('shield', 18)}<span class="menu__label">Audit Trail</span>${icon('chev', 18)}</a></div>`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  function homeRecommending() {
    const mine = papdCases();
    const waiting = mine.filter((p) => p.stage === 'To recommend');
    const charts = papdOfficerCharts(mine, true);
    const body = `${chips(access().chips)}
      <h2 class="h1" style="font-size:20px">My work</h2>
      <div class="stats">
        ${stat('To recommend', waiting.length, '', '#/basket?f=recommend')}
        ${stat('Past review target', waiting.filter(pastTarget).length, `Over ${D.RULES.papdTargetDays} working days`, '#/basket?f=late', waiting.some(pastTarget) ? 'red' : '')}
        ${stat('Recommended by you', mine.filter((p) => p.recommendation).length, '', '#/basket?f=done')}
      </div>
      ${charts.top}
      <h2 class="h2">Waiting for your recommendation</h2>
      <div class="list">${waiting.map(papdCard).join('') || empty('Nothing is waiting for your recommendation.')}</div>
      ${charts.bottom}`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  function homeCertifying() {
    const mine = papdCases();
    const waiting = mine.filter((p) => p.stage === 'To certify');
    const charts = papdOfficerCharts(mine, false);
    const body = `${chips(access().chips)}
      <h2 class="h1" style="font-size:20px">My work</h2>
      <div class="stats">
        ${stat('To certify', waiting.length, '', '#/basket?f=certify')}
        ${stat('Past review target', waiting.filter(pastTarget).length, `Over ${D.RULES.papdTargetDays} working days`, '#/basket?f=late', waiting.some(pastTarget) ? 'red' : '')}
        ${stat('Certified by you', mine.filter((p) => p.decision).length, '', '#/basket?f=done')}
        ${stat('Supported', mine.filter((p) => p.decision?.result === 'Supported').length, '', '#/basket?f=supported')}
      </div>
      ${charts.top}
      <h2 class="h2">Waiting for your certification</h2>
      <div class="list">${waiting.map(papdCard).join('') || empty('Nothing is waiting for your certification.')}</div>
      ${charts.bottom}`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  // ----- Work basket -----
  SCREENS.basket = (r) => {
    if (r.q.size) {
      ui.query = ''; ui.slaOnly = false; ui.page = 1;
      ui.filter = r.q.get('f') || 'all';
      ui.cat = r.q.get('cat') || 'all';
      ui.basketState = isHQ() ? r.q.get('state') || 'all' : 'all';
      ui.basketGroup = r.q.get('group') || 'all';
      ui.supOfficer = role() === 'sup' ? r.q.get('officer') || 'all' : 'all';
      ui.basketMonths = (r.q.get('months') || '').split(',').filter(Boolean);
      ui.basketFacts = Object.fromEntries(['source', 'occupation', 'employer'].map((key) => [key, r.q.get(key)]));
      history.replaceState(null, '', '#/basket');
    }
    if (role() === 'emp') return basketEmployer();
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
    const cases = recCases();
    const months = ui.basketMonths || [];
    const facts = ui.basketFacts || {};
    const scope = { state: isHQ() ? ui.basketState : 'all', group: ui.basketGroup, officer: sup ? ui.supOfficer : 'all' };
    let list = scopedRecruitment(cases, scope).filter((c) => (ui.cat === 'all' || c.category === ui.cat) && inReportPeriod(c, months)
      && (!facts.source || jobOrderSource(c) === facts.source) && (!facts.occupation || c.title === facts.occupation)
      && (!facts.employer || c.employer === facts.employer));
    const F = {
      all: isOpen, any: () => true, sla: pastSla, new: (c) => c.status === 'New', progress: (c) => c.status === 'In progress',
      interview: (c) => c.status === 'Waiting for interview result', endorsement: (c) => c.status === 'Waiting for endorsement', papd: (c) => SENT_STATUSES.includes(c.status), closed: (c) => !isOpen(c),
      within: (c) => slaRunning(c) && !pastSla(c), due: dueSoon,
    };
    const base = list;
    const n = (k) => base.filter(F[k]).length;
    list = list.filter(F[ui.filter] || F.all).filter((c) => matches(q, c.id, c.title, c.employer, c.vac)).filter((c) => !ui.slaOnly || pastSla(c));
    list.sort(ui.sort === 'ageing' ? (a, b) => b.ageing - a.ageing : (a, b) => b.received.localeCompare(a.received));
    const defs = [['all', 'Open'], ['any', 'All Cases'], ['sla', 'Past SLA'], ['within', 'Within SLA'], ['due', 'Due soon'], ['new', 'New'], ['progress', 'In progress'], ['interview', 'Interview result'], ['endorsement', 'Endorsement'], ['papd', 'Sent to PAPD'], ['closed', 'Closed']]
      .map(([k, l]) => [k, l, n(k)]);
    for (const id of [...ui.selected]) if (!list.some((c) => c.id === id)) ui.selected.delete(id);
    ui.basketRows = list;
    const officerChip = (sup && ui.supOfficer !== 'all' ? `<div class="row"><span class="tag tag--blue">${esc(officer(ui.supOfficer).name)}</span><button type="button" class="link-btn" data-act="clear-officer">Show all officers</button></div>` : '')
      + (ui.cat !== 'all' ? `<div class="row"><span class="tag tag--blue">Category: ${esc(ui.cat)}</span><button type="button" class="link-btn" data-act="clear-cat">Show all categories</button></div>` : '');
    const pageSize = 10;
    const pages = Math.max(1, Math.ceil(list.length / pageSize));
    ui.page = Math.min(Math.max(1, ui.page || 1), pages);
    const offset = (ui.page - 1) * pageSize;
    const rows = list.slice(offset, offset + pageSize).map((c) => {
      if (!sup) return caseCard(c);
      const on = ui.selected.has(c.id);
      return `<div class="select-row${on ? ' select-row--on' : ''}"><input class="check" type="checkbox" data-act="select-case" data-id="${esc(c.id)}" aria-label="Select ${esc(c.id)}"${on ? ' checked' : ''}${c.status === 'Closed' ? ' disabled' : ''}>${caseCard(c, { showOfficer: true })}</div>`;
    }).join('');
    const selBar = sup && ui.selected.size ? `<div class="notice notice--blue" style="align-items:center">${icon('check', 18)}<div style="flex:1">${ui.selected.size} selected</div><button type="button" class="link-btn" data-act="clear-sel">Clear</button></div>` : '';
    const scopeControl = isHQ() ? recruitmentSelect('basket-state', 'State', [['all', 'All states'], ...scopeStates(cases)], ui.basketState || 'all') : '';
    const extras = Object.entries(facts).filter(([, value]) => value).map(([key, value]) => `${key}: ${value}`);
    const extraFilters = extras.length ? `<p class="sub">${esc(extras.join(' · '))} <button type="button" class="link-btn" data-act="clear-basket-facts">Clear</button></p>` : '';
    const period = months.length ? `<p class="sub">Period: ${esc(months.map(reportMonthLabel).join(', '))} <button type="button" class="link-btn" data-act="clear-basket-period">Clear</button></p>` : '';
    const pager = pages > 1 ? `<nav class="parity-pagination" aria-label="Work Basket pages">
      <button type="button" class="btn btn--ghost btn--sm" data-act="basket-page" data-page="${ui.page - 1}"${ui.page <= 1 ? ' disabled' : ''}>Previous</button>
      <span class="sub" aria-live="polite">Page ${ui.page} of ${pages}</span>
      <button type="button" class="btn btn--ghost btn--sm" data-act="basket-page" data-page="${ui.page + 1}"${ui.page >= pages ? ' disabled' : ''}>Next</button></nav>` : '';
    const body = `${searchBar('Case, vacancy or employer')}${scopeControl}${filterBtns(defs)}${officerChip}${period}${extraFilters}
      <div class="row row--between"><p class="sub">${plural(list.length, 'case')} · <button type="button" class="link-btn" data-act="basket-csv">Download CSV</button></p><button type="button" class="link-btn" data-act="basket-sort">${ui.sort === 'ageing' ? 'Ageing' : 'Newest'} ${icon('down', 14)}</button></div>
      ${selBar}<div class="list">${rows || empty('No cases match.')}</div>${pager}`;
    const footer = sup
      ? `<button type="button" class="btn btn--ghost" data-act="job-order">＋ Add Job Order</button><button type="button" class="btn btn--primary" data-act="reassign" ${ui.selected.size ? '' : 'disabled'}>${ui.selected.size ? `Reassign ${plural(ui.selected.size, 'case')}` : 'Select cases to reassign'}</button>`
      : '<button type="button" class="btn btn--primary" data-act="job-order">＋ Add Job Order</button>';
    return layout({ top: topTitle('Work Basket'), body, footer, nav: 'basket' });
  }

  function basketPapd() {
    const r = role();
    const q = ui.query.trim().toLowerCase();
    const base = papdCases();
    const F = {
      all: () => true, recommend: (p) => p.stage === 'To recommend', certify: (p) => p.stage === 'To certify', letter: (p) => p.stage === 'Letter issued',
      exempt: (p) => p.stage === 'Exempt', late: pastTarget, done: (p) => (r === 'rec' ? !!p.recommendation : !!p.decision),
      within: (p) => ['To recommend', 'To certify'].includes(p.stage) && !pastTarget(p), completed: (p) => !['To recommend', 'To certify'].includes(p.stage),
      supported: (p) => p.decision?.result === 'Supported', unsupported: (p) => p.decision?.result === 'Not supported',
      recyes: (p) => !!p.recommendation && p.recommendation.number > 0, recno: (p) => !!p.recommendation && !p.recommendation.number,
    };
    const defs = r === 'admin'
      ? [['all', 'All', base.length], ['recommend', 'To recommend'], ['certify', 'To certify'], ['letter', 'Letter issued'], ['exempt', 'Exempt'], ['late', 'Past target'], ['within', 'Within target'], ['completed', 'Completed'], ['supported', 'Supported'], ['unsupported', 'Not supported']]
      : r === 'rec' ? [['all', 'All', base.length], ['recommend', 'To recommend'], ['certify', 'With certifier'], ['letter', 'Letter issued'], ['done', 'Recommended'], ['recyes', 'You recommended'], ['recno', 'You did not recommend'], ['late', 'Past target']]
        : [['all', 'All', base.length], ['certify', 'To certify'], ['letter', 'Letter issued'], ['done', 'Certified'], ['supported', 'Supported'], ['unsupported', 'Not supported'], ['late', 'Past target']];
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
    const late = reminders();
    const remind = session.dept !== 'recruitment' || !['ro', 'sup'].includes(role()) ? '' : `<section class="card"><div class="card__head"><h2 class="card__title">System Reminders</h2>${late.length ? pill(plural(late.length, 'case past SLA', 'cases past SLA'), 'red') : pill('None past SLA', 'green')}</div>
      ${notice('red', 'info', 'Reminders are shown on screen only in this demo. No automatic e-mail is sent.')}
      ${late.map((c) => `<a class="person" href="#/case/${encodeURIComponent(c.id)}" style="text-decoration:none;color:inherit"><span class="person__text"><span class="person__name" style="display:block">${esc(c.id)} · ${esc(c.employer)}</span>
        <span class="person__meta">${esc(c.title)} · ${esc(officer(c.officer).name)} · ${c.ageing} / ${slaOf(c)} working days</span></span>${icon('chev', 18)}</a>`).join('') || empty('No case is past its SLA.')}
      <p class="field__hint"><b>Proposed escalation:</b> officer and state lead after 3 days with no action; head of unit after 7 days.</p></section>`;
    const body = `${remind}${db.settings.notifications ? '' : notice('amber', 'bell', 'Notifications are off. Turn them on in your profile to get push alerts.')}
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
    if (role() === 'emp') { go(`#/vacancy/${encodeURIComponent(r.parts[1] || '')}`); return ''; }
    const c = caseById(r.parts[1]);
    if (!canOpenCase(c)) {
      const moved = c && db.reassignments.find((x) => x.rc === c.id && x.from.startsWith(me().name.split(' binti')[0].split(' bin')[0]));
      return noAccess(r.parts[1] || 'Case', moved ? 'It was moved to another officer. Your name, actions and dates stay in its case history.' : 'This case is not in your data scope.', '#/basket');
    }
    if (r.parts[2] === 'endorse') return endorseScreen(c);
    const TABS = [['overview', 'Overview'], ['candidates', 'Candidates'], ['profiles', 'Profile Referral'], ['interviews', 'Interviews'],
      ...(reportType(c) ? [['horbat', 'HOR / BAT']] : []), ['closure', 'Closure']];
    const tab = TABS.some(([k]) => k === r.parts[2]) ? r.parts[2] : 'overview';
    const base = `#/case/${encodeURIComponent(c.id)}`;
    const tabs = TABS.map(([k, l]) => `<a role="tab" href="${base}/${k}" aria-selected="${k === tab}">${l}</a>`).join('');
    const head = `<div class="case-head"><p class="h1">${esc(c.title)}</p><p class="sub">${esc(c.employer)} · ${esc(c.vac)}</p>
      <div class="chips">${statusPill(c.status)}${pastSla(c) ? pill('Past SLA', 'red') : ''}${c.hiring !== 'None' ? pill(c.hiring === 'Expatriate' ? 'PAPD · HOR' : 'PAPD · BAT', 'blue') : ''}</div>
      <nav class="tabs" role="tablist" aria-label="Case sections">${tabs}</nav></div>`;
    const ro = role() === 'sup' ? notice('blue', 'info', `Handling officer: ${esc(officer(c.officer).name)}. As the supervisor, you can also act on this case.`) : '';
    const T = { overview: caseOverview, candidates: caseCandidates, profiles: caseProfiles, interviews: caseInterviews, horbat: caseHorBat, closure: caseClosure }[tab](c);
    return layout({ top: topBack(c.id, '#/basket'), body: head + ro + T.body, footer: T.footer || '' });
  };

  function caseOverview(c) {
    const sla = slaOf(c);
    const pct = Math.min(100, Math.round((c.ageing / sla) * 100));
    const late = c.ageing - sla;
    const contactBy = c.contact ? (c.contact.by === session.user ? 'You' : officer(c.contact.by).name) : '';
    // As on the web: the handling officer or a supervisor records employer contact on any case that is not closed.
    const canAct = isHandling(c) && isOpen(c);
    const notes = officerNotes(c);
    const caseActions = isHandling(c) && isOpen(c) ? `<div class="row">${role() === 'sup' ? `<button type="button" class="btn btn--primary btn--sm" data-act="case-reassign" data-id="${esc(c.id)}">Reassign</button>` : ''}<button type="button" class="btn btn--ghost btn--sm" data-act="edit-job-order" data-id="${esc(c.id)}">Edit Job Order</button></div>` : '';
    const body = `
      <section class="card"><div class="card__head"><h2 class="card__title">Case Details</h2>
        <button type="button" class="link-btn" data-act="vacancy-details" data-id="${esc(c.id)}">Job Vacancy Details</button></div>${caseActions}<div class="details">
        ${detail('Category', c.category)}${detail('Hiring type', c.hiring)}${detail('Salary', rm(c.salary))}${detail('Officer group', c.group)}
        ${detail('Job location', c.state)}${detail('Posts requested', c.posts)}${detail('Assignment', c.assignment)}${detail('Date assigned', fmtDT(c.assignedAt))}${detail('Industry (MSIC)', c.msic)}
        ${detail('ASSIST code', assistCode(c))}${detail('Job order source', jobOrderSource(c))}${detail('Profiles sent', sentOf(c))}
        ${role() === 'sup' ? detail('Assigned officer', officer(c.officer).name, true) : ''}
      </div><p class="field__hint">Job Order edits are recorded in the case activity log.</p></section>
      ${contactCard(c, contactBy, canAct)}
      ${(() => { const moves = db.reassignments.filter((x) => x.rc === c.id); return `<section class="card"><h2 class="card__title">Reassignment Record</h2>${moves.length ? `<ul class="timeline">${moves.map((x) => `<li><p class="timeline__when">${esc(fmtDM(x.at))}${x.at && x.at.length > 10 ? `, ${esc(fmtTime(x.at))}` : ''}</p><p class="timeline__what"><b>${esc(x.from)}</b> → <b>${esc(x.to)}</b>${x.reason ? ` — ${esc(x.reason)}` : ''}</p></li>`).join('')}</ul>` : '<p class="sub">This case has not been reassigned.</p>'}</section>`; })()}
      <section class="card"><div class="card__head"><h2 class="card__title">Activity</h2>${isHandling(c) ? `<button type="button" class="btn btn--ghost btn--sm" data-act="case-note" data-id="${esc(c.id)}">＋ Add Note</button>` : ''}</div>${activityList(c.activity)}</section>
      <section class="card"><h2 class="card__title">Previous Notes</h2>${notes.length ? `<ul class="note-list">${notes.map((n) => `<li><span>${esc(n.text)}</span><span class="sub">${esc(n.kind)} · ${esc(n.by)} · ${esc(fmtDT(n.at))}</span></li>`).join('')}</ul>` : empty('No notes yet.')}
        <p class="field__hint">Dates are recorded by the system and cannot be edited.</p></section>
      <section class="card"><div class="card__head"><h2 class="card__title">Timeline &amp; SLA</h2><span class="${late > 0 && slaRunning(c) ? 'case-card__meta--late' : 'muted'} small" style="font-weight:600">${c.ageing} / ${sla} days</span></div>
        <div class="bar${late > 0 && slaRunning(c) ? ' bar--red' : ''}"><span style="inline-size:${pct}%"></span></div>
        <p class="sub">${!slaRunning(c) ? 'The SLA clock has stopped for this case.' : late > 0 ? `Past SLA by ${plural(late, 'working day')}. Weekends and ${esc(c.state)} public holidays are skipped.` : `${plural(sla - c.ageing, 'working day')} left. Weekends and ${esc(c.state)} public holidays are skipped.`}</p>
        <div class="details">${detail('First profile sent', fmtDate(c.firstSent))}${detail('Final profile sent', fmtDate(c.finalSent))}</div></section>`;
    return { body };
  }

  /** Officer notes, call results and closing notes, newest first (the Report Card's "previous notes"). */
  function officerNotes(c) {
    return c.activity.flatMap((a) => {
      const note = /^Case note: ([\s\S]*)$/.exec(a.text);
      if (note) return [{ ...a, kind: 'Case note', text: note[1] }];
      if (/^(Recorded employer contact|Contact attempt)/.test(a.text)) return [{ ...a, kind: 'Employer contact' }];
      if (/^Job Order closed/.test(a.text)) return [{ ...a, kind: 'Closing' }];
      return [];
    });
  }

  // ----- Profile referral: resumes sent to this job order, their result and proof of placement -----
  const OUTCOME_TONE = { 'In process': 'amber', Successful: 'green', Unsuccessful: 'red' };
  function caseProfiles(c) {
    const rows = c.candidates.filter((x) => x.sentAt);
    const canAct = isHandling(c) && isOpen(c);
    const n = (s) => rows.filter((x) => referralOutcome(x) === s).length;
    const card = (x) => {
      const p = candidateProfile(c, x); const match = referralMatchInfo(c, x); const out = referralOutcome(x);
      return `<section class="card"><div class="card__head"><p class="cand__name">${esc(x.name)}</p>${pill(out, OUTCOME_TONE[out])}</div><p>${pill(match.kind, match.kind === 'MFJ' ? 'blue' : '')}</p>
        <p class="sub">Sent ${esc(fmtDate(x.sentAt))} · ${esc(personOf(x)?.source ?? x.source)}</p>
        <div class="details">${detail('Education', x.education)}${detail('Experience', p.experience)}${detail('Expected salary', rm(p.salary))}${detail('Resume', x.file || 'Demo resume')}</div>
        <div><p class="detail__label">Eligibility</p>${match.score != null ? `<p class="detail__value">${match.score}% match</p>` : fitList(match.fits)}</div>
        ${x.referralNote ? `<p class="sub"><b>Referral note:</b> ${esc(x.referralNote)}</p>` : ''}
        <div class="row row--between"><span class="field__label">Placement proof</span>${x.placementProof ? `<span class="file">${icon('file', 14)}${esc(x.placementProof)}</span>` : pill(out === 'Successful' ? 'Not attached' : 'Not needed yet')}</div>
        ${canAct ? `<button type="button" class="btn btn--ghost btn--sm btn--block" data-act="referral-result" data-id="${esc(c.id)}" data-cand="${esc(x.id)}">Update Status and Proof</button>` : ''}</section>`;
    };
    const body = `<p class="sub">Resumes sent to the employer for this job order: candidate, source, eligibility, status, resume and proof of placement.</p>
      ${canAct && c.status === 'New' ? notice('amber', 'clock', 'Record the employer contact first. Then you can send resumes for this job order.') : ''}
      <div class="stats">${stat('Profiles for this job order', rows.length, 'Resumes sent and recorded')}${stat('Successful candidates', n('Successful'), 'With proof of placement, if any', '', 'green')}${stat('In process', n('In process'), 'Waiting for a decision')}</div>
      <div class="list">${rows.map(card).join('') || `<section class="card">${empty('No resume has been sent yet.')}</section>`}</div>`;
    const footer = canAct ? `<button type="button" class="btn btn--primary" data-act="send-resume" data-id="${esc(c.id)}"${c.status === 'New' ? ' disabled' : ''}>Send Resume</button>` : '';
    return { body, footer };
  }

  // ----- Closure: totals, the PAPD closing rule, the evidence behind the closure, and closing the job order -----
  function caseClosure(c) {
    const sent = c.candidates.filter((x) => x.sentAt);
    const placed = sent.filter((x) => referralOutcome(x) === 'Successful');
    const proofs = placed.filter((x) => x.placementProof);
    const papd = c.category === 'PAPD';
    const canClose = isHandling(c) && isOpen(c);
    const papdNeedsProfile = papd && !sent.length;
    const row = (title, sub, right) => `<div class="row row--between" style="align-items:flex-start"><span><span class="detail__value" style="display:block;font-weight:600">${esc(title)}</span><span class="sub">${sub}</span></span>${right}</div>`;
    const body = `<div class="stats">${stat('Total candidates', sent.length, 'Profiles sent')}${stat('Placements recorded', placed.length, 'Successful candidates', '', 'green')}</div>
      <section class="card"><h2 class="card__title">System Logic and Evidence</h2>
        ${row('PAPD job order closing rule', 'Record at least one resume before closing', papd ? pill(sent.length ? 'Met' : 'Not met', sent.length ? 'green' : 'red') : pill('Not a PAPD job order'))}
        ${row('Closed with or without an offer', c.closed ? `${esc(c.closed.reason)} · ${esc(fmtDate(c.closed.date))} · <a class="link-btn" href="#/case/${encodeURIComponent(c.id)}/overview">Audit log</a>` : 'The final status is set after the decision is recorded', c.closed ? pill('Closed', 'green') : pill('Open'))}
        ${row('Proof that successful candidates started work', proofs.length ? esc(proofs.map((x) => `${x.name}: ${x.placementProof}`).join(' · ')) : 'Attach it with Update in Profile Referral', pill(placed.length ? `${proofs.length} of ${placed.length} attached` : 'No placement yet', !placed.length ? '' : proofs.length === placed.length ? 'green' : 'amber'))}
        <p class="field__hint">The demo records the file name of a proof only. No file is sent to a server.</p></section>
      ${papdNeedsProfile && canClose ? notice('amber', 'info', 'Add at least one candidate profile and send it to the employer before closing this PAPD Job Order.') : ''}
      <section class="card"><h2 class="card__title">Case Closure</h2><div class="details">${detail('Closing reason', c.closed?.reason ?? 'Open')}${detail('Closing date', c.closed ? fmtDate(c.closed.date) : '—')}${detail('Posts filled locally', `${filledOf(c)} of ${c.posts}`, true)}</div></section>`;
    const footer = canClose ? `<button type="button" class="btn btn--primary" data-act="close-job-order" data-id="${esc(c.id)}"${papdNeedsProfile ? ' disabled' : ''}>Close Job Order</button>` : '';
    return { body, footer };
  }

  function contactCard(c, contactBy, canAct) {
    const e = D.EMPLOYERS[c.employer] || {};
    const k = c.contact;
    const reached = k?.outcome === 'Reached the employer';
    const due = k?.next && k.next <= D.TODAY;
    const outcomePill = !k ? pill('Not contacted yet', 'amber') : pill(k.outcome, reached ? 'green' : k.outcome === 'Follow-up needed' ? 'amber' : 'red');
    return `<section class="card"><h2 class="card__title">Employer Contact</h2>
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

  const CAND_EDU = ['SPM', 'STPM', 'Certificate', 'Diploma', 'Degree', 'Master', 'PhD'];
  const OKU = ['None', 'Hearing', 'Visual', 'Physical', 'Learning', 'Speech', 'Mental', 'Multiple'];
  /** Jobseeker records use longer education names; the candidate list uses the short ones. */
  const toCandEdu = (e) => ({ "Bachelor's degree": 'Degree', "Master's degree": 'Master' })[e] || (CAND_EDU.includes(e) ? e : 'Diploma');
  const PROFILE_PILL = { complete: pill('Profile complete', 'green'), incomplete: pill('Profile incomplete', 'amber'), registration: pill('Registration link sent', 'blue') };

  function caseCandidates(c) {
    const sel = ui.candSel[c.id] || (ui.candSel[c.id] = []);
    // As on the web: the handling officer or a supervisor adds, edits and sends candidates on any case that is not closed.
    const canAct = isHandling(c) && isOpen(c);
    const sent = c.candidates.filter((x) => x.sentAt).length;
    const items = c.candidates.map((x) => {
      const selectable = canAct && !x.sentAt && x.profile === 'complete';
      const on = sel.includes(x.id);
      return `<div class="cand${on ? ' cand--on' : ''}">
        ${canAct ? `<input class="check" type="checkbox" data-act="select-cand" data-case="${esc(c.id)}" data-id="${x.id}" aria-label="Select ${esc(x.name)}"${on ? ' checked' : ''}${selectable ? '' : ' disabled'}>` : ''}
        <div style="flex:1;min-inline-size:0"><p class="cand__name">${esc(x.name)}</p><p class="cand__meta">${esc(maskIC(x.ic))} · ${esc(x.source)}</p>
        <div class="chips">${x.result ? pill(x.result, x.result === 'Hired' ? 'green' : 'red') : x.interview ? pill('Interview set', 'amber') : ''}${x.sentAt ? pill(`Sent ${fmtDM(x.sentAt)}`, '') : pill('Not sent')}${PROFILE_PILL[x.profile]}${pill(x.education)}</div>
        <div class="row" style="margin-block-start:8px"><button type="button" class="link-btn" data-act="cand-view" data-case="${esc(c.id)}" data-id="${esc(x.id)}">View Details</button>${cvButton('case', x.id, c.id)}${matchButton('case', x.id, 'Match Job Orders', c.id)}${canAct ? `<span class="sub">·</span><button type="button" class="link-btn" data-act="cand-edit" data-case="${esc(c.id)}" data-id="${esc(x.id)}">Edit</button>` : ''}</div></div></div>`;
    }).join('');
    const body = `<div class="stats">${stat('Candidates', c.candidates.length)}${stat('Sent to employer', sent)}</div>
      ${c.status === 'New' && canAct ? `${notice('amber', 'clock', 'Reaching the employer moves the case from New to In progress. An unanswered call is kept as an attempt.')}<button type="button" class="btn btn--ghost btn--block" data-act="contact" data-id="${esc(c.id)}">Record employer contact</button>` : ''}
      <div class="list">${items || empty('No candidates yet.')}</div>
      ${canAct ? '<p class="sub">Select candidates with a complete profile, then send them to the employer. The first and final profile-sent dates are recorded.</p>' : ''}`;
    const footer = canAct ? `<button type="button" class="btn btn--ghost" data-act="add-cand" data-id="${esc(c.id)}">＋ Add Candidate</button>
      <button type="button" class="btn btn--primary" data-act="send-cands" data-id="${esc(c.id)}"${sel.length ? '' : ' disabled'}>${sel.length ? `Send ${sel.length} to employer` : 'Send to employer'}</button>` : '';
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
        ${can ? `<div class="row"><button type="button" class="btn btn--ghost" style="flex:1" data-act="upload-proof" data-id="${esc(c.id)}" data-i="${i.id}">${i.proof ? 'Replace proof' : 'Upload proof'}</button>
          ${late ?`<button type="button" class="btn btn--primary" style="flex:1" data-act="record-results" data-id="${esc(c.id)}" data-i="${i.id}">Record results</button>` : ''}</div>` : ''}
        ${can && !done && !late ? '<p class="field__hint">The employer records the results. You can record them on the employer’s behalf if they are late after the reminder.</p>' : ''}
      </section>`;
    }).join('');
    const n = proofCount(c);
    const a = c.interviewAction;
    // "Tindakan Temu Duga" in Report Card V2.5: the officer's own record of the interview arrangement and attendance.
    const action = `<section class="card"><div class="card__head"><h2 class="card__title">Interview Action</h2>${can ? `<button type="button" class="btn btn--ghost btn--sm" data-act="interview-action" data-id="${esc(c.id)}">${a ? 'Update Schedule' : 'Record Schedule'}</button>` : ''}</div>
      <div class="details">${detail('Interview date', a ? fmtDate(a.date) : 'Not set yet')}${detail('Interview type', a?.type ?? 'Not decided yet')}${detail('Candidates called', a?.called ?? 0)}${detail('Interview attendance', a?.attended ?? 0)}
        ${detail('Job order status', c.status)}${detail('E-mail notification', 'Record only – no e-mail is sent')}</div>
      <p class="field__hint">In the real system, an interview notification to the employer must be confirmed by the user before it is sent.</p></section>`;
    const body = `${action}${cards || `<section class="card">${empty('The employer has not set an interview yet. Employers set interviews in the employer app.')}</section>`}
      ${reportType(c) ? `<section class="card"><h2 class="card__title">Interview Evidence</h2><div class="details">${detail('Local candidates with proof', `${n} of ${D.RULES.minProof} needed`)}${detail('Interviews', c.interviews.length)}</div>
      <p class="field__hint">HOR / BAT can be endorsed only after at least ${D.RULES.minProof} local candidates were interviewed with proof.</p></section>` : ''}`;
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
    const f = c.form;
    const formCard = () => {
      if (f) {
        const viewBtn = `<button type="button" class="btn btn--ghost btn--block" data-act="ef-view" data-id="${esc(c.id)}">View ${reportType(c).toUpperCase()} Form</button>`;
        return `<section class="card"><div class="card__head"><h2 class="card__title">${esc(f.ref)}</h2>${pill(f.status, f.status === 'Endorsed' ? 'green' : f.status === 'Returned to employer' ? 'red' : 'amber')}</div>
          <div class="details">${detail('Form type', f.type)}${detail('Posts asked', f.postsAsked)}${detail('Submitted', fmtDT(f.submittedAt))}${detail('Handling officer', c.officer === session.user ? 'You' : officer(c.officer).name)}
          ${f.endorsedAt ? detail('Endorsed', `${fmtDT(f.endorsedAt)} · ${f.endorsedBy}`, true) : ''}${f.returnReason ? detail('Return reason', f.returnReason, true) : ''}</div>
          ${viewBtn}
          ${f.status === 'Waiting for endorsement' && isHandling(c) ? `<a class="btn btn--primary btn--block" href="#/case/${encodeURIComponent(c.id)}/endorse">Review and endorse</a>` : ''}
          ${f.status === 'Waiting for endorsement' && !isHandling(c) ? '<p class="field__hint">Only the handling officer or a supervisor can endorse this form.</p>' : ''}
          ${f.status === 'Returned to employer' ? (canPrepareForm(c) ? `<p class="field__hint">Correct the form and submit it again.</p><button type="button" class="btn btn--primary btn--block" data-act="add-endorsement" data-id="${esc(c.id)}">Add Endorsement</button>` : '<p class="field__hint">Waiting for the employer to correct and resubmit the form.</p>') : ''}</section>`;
      }
      return efCard(c);
    };
    const filled = c.filledLocally ?? hiredCount(c);
    const n = proofCount(c);
    const ok = (good, text, sub) => `<li>${icon(good ? 'ok' : 'no', 18, `class="${good ? 'ok' : 'no'}"`)}<span>${esc(text)}<small>${esc(sub)}</small></span></li>`;
    const windowOpen = c.windowClose && c.windowClose.slice(0, 10) >= nowISO().slice(0, 10);
    let body = `<section class="card"><div class="card__head"><h2 class="card__title">HOR / BAT Eligibility</h2>${c.windowClose ? (windowOpen ? pill('Window open', 'green') : pill('Window closed', 'red')) : ''}</div>
      <ul class="checks">
        ${ok(filled < c.posts, 'Posts not filled locally', `${c.posts - filled} of ${plural(c.posts, 'post')}`)}
        ${ok(true, c.hiring === 'Expatriate' ? 'Hiring an expatriate' : 'Hiring a foreign worker', c.hiring === 'Expatriate' ? 'HOR route' : 'BAT route')}
        ${ok((c.advertDays ?? 0) >= D.RULES.minAdvertDays, 'Advertised long enough', `${c.advertDays ?? 0} of ${D.RULES.minAdvertDays} days`)}
        ${ok(n >= D.RULES.minProof, 'Local candidates interviewed with proof', `${n} of ${D.RULES.minProof} needed`)}
      </ul>${c.windowClose ? `<p class="field__hint">The employer can submit until ${esc(fmtDate(c.windowClose))}.</p>` : ''}</section>`;
    body += formCard();
    if (!f && isOpen(c)) {
      body += notice('blue', 'info', c.status === 'Waiting for HOR / BAT' ? 'The form is open to the employer for the unfilled posts only. It is pre-filled with the candidates and interview results.' : 'The form opens to the employer once all the rules above are met.');
    }
    const p = c.papd && papdById(c.papd);
    if (p) {
      if (f?.endorsedAt) body += notice('green', 'ok', `Endorsed and sent to PAPD on ${esc(fmtDT(f.endorsedAt))}.`);
      if (p.letter) {
        const sup = p.decision.result === 'Supported';
        body += `<section class="card"><div class="card__head"><h2 class="card__title">PAPD Result</h2>${pill(p.decision.result, sup ? 'green' : 'red')}</div>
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
    if (!canEndorseRecruitmentForm(c)) return noAccess(`Endorse ${f?.ref || ''}`, 'This form is not waiting for endorsement, or only the handling officer or a supervisor can endorse it.', `#/case/${encodeURIComponent(c.id)}/horbat`);
    const ck = ui.checklist[c.id] || (ui.checklist[c.id] = {});
    const n = proofCount(c);
    const q = (key, label) => `<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="field__label" style="margin-block-end:6px">${label}</legend><div class="radios">
      <label><input type="radio" name="ck-${key}" value="yes" data-act="check" data-case="${esc(c.id)}" data-k="${key}"${ck[key] === 'yes' ? ' checked' : ''}> Yes</label>
      <label><input type="radio" name="ck-${key}" value="no" data-act="check" data-case="${esc(c.id)}" data-k="${key}"${ck[key] === 'no' ? ' checked' : ''}> No</label></div></fieldset>`;
    const all = hasEndorsementChecks(c) && !requiresOfficerSignature(c);
    const anyNo = ['a', 'b', 'c'].some((k) => ck[k] === 'no');
    const ev = c.interviews.map((i) => `<div><p class="detail__value" style="font-weight:600">${esc(fmtDT(i.at))} · ${esc(i.mode)}</p>
      <p class="sub">${i.candidates.map((id) => { const x = c.candidates.find((y) => y.id === id); return `${esc(x?.name)} — ${esc(i.results[id] || 'pending')}`; }).join(' · ')}</p>
      ${i.proof ? `<span class="file" style="margin-block-start:6px">${icon('file', 14)}${esc(i.proof)}</span>` : pill('No proof', 'red')}</div>`).join('');
    const body = `<section class="card"><h2 class="card__title">Submitted Form</h2><div class="details">
        ${detail('Form type', f.type)}${detail('Posts asked', f.postsAsked)}${detail('Posts requested', c.posts)}${detail('Filled locally', c.filledLocally ?? hiredCount(c))}${detail('Employer justification', f.justification, true)}</div>
        <button type="button" class="btn btn--ghost btn--block" data-act="ef-view" data-id="${esc(c.id)}">View Signed Form</button>
        ${requiresOfficerSignature(c) ? `<button type="button" class="btn btn--ghost btn--block" data-act="officer-sign" data-id="${esc(c.id)}">Sign Officer Declaration</button>` : ''}</section>
      <section class="card stack"><h2 class="card__title">Interview Evidence</h2>${ev}
        ${n >= D.RULES.minProof ? notice('green', 'ok', `Interview proof for ${n} of the minimum ${D.RULES.minProof} local candidates.`) : notice('red', 'sla', `Only ${n} of ${D.RULES.minProof} local candidates have interview proof. Endorse stays disabled until the minimum is met.`)}</section>
      <section class="card stack"><h2 class="card__title">Endorsement Checklist</h2>
        ${q('a', 'Interview done with proof?')}${q('b', 'Candidates met the criteria?')}${q('c', 'Form complete?')}
        <p class="field__hint">All three Yes: endorse and send to PAPD. Any No: return the form to the employer with a reason.</p></section>`;
    const footer = `<button type="button" class="btn btn--ghost" data-act="return-form" data-id="${esc(c.id)}"${anyNo ? '' : ' disabled'}>Return</button>
      <button type="button" class="btn btn--primary" data-act="endorse" data-id="${esc(c.id)}"${all && n >= D.RULES.minProof ? '' : ' disabled'}>Endorse and send to PAPD</button>`;
    return layout({ top: topBack(`Endorse ${f.ref}`, `#/case/${encodeURIComponent(c.id)}/horbat`), body, footer });
  }

  // ----- Supervisor extras -----
  SCREENS.closures = () => {
    if (role() !== 'sup') return SCREENS.home();
    const t = Object.entries(db.targets).filter(([k]) => isHQ() || officer(k).state === 'Selangor').map(([k, v]) => {
      const o = officer(k); const open = recCases().filter((c) => isOpen(c) && c.officer === k).length; const pct = Math.round((v.done / v.target) * 100);
      return `<section class="card"><div class="row" style="gap:11px"><span class="avatar avatar--sm">${esc(o.initials)}</span><div style="flex:1"><p class="person__name">${esc(o.name)}</p>
        <p class="person__meta">${esc(o.grade)} · ${open} open · ${plural(v.filled, 'post')} filled locally</p></div><span class="h2" style="color:${pct >= 100 ? 'var(--green)' : 'var(--navy)'}">${v.done} / ${v.target}</span></div>
        <div class="bar${pct >= 100 ? ' bar--green' : ''}" role="img" aria-label="${v.done} of ${v.target} closures"><span style="inline-size:${Math.min(100, pct)}%"></span></div></section>`;
    }).join('');
    const closed = recCases().filter((c) => !isOpen(c)).sort((a, b) => b.closed.date.localeCompare(a.closed.date));
    const body = `<div class="chips"><span class="tag tag--blue">SKT 2026</span><span class="tag">${isHQ() ? 'All states' : 'Selangor'}</span></div>
      <div class="list">${t}</div>
      <h2 class="h2">Closed cases</h2>
      <div class="list">${closed.map((c) => `<a class="case-card" href="#/case/${encodeURIComponent(c.id)}"><span class="case-card__top"><span class="case-card__ref">${esc(c.id)}</span>${pill(c.closed.reason, c.closed.reason === 'All posts filled' ? 'green' : '')}</span>
        <p class="case-card__title">${esc(c.title)}</p><p class="case-card__meta">${esc(officer(c.officer).name)} · ${esc(c.group)}</p>
        <p class="case-card__meta">Closed ${esc(fmtDate(c.closed.date))} · ${c.closed.filled} of ${plural(c.posts, 'post')} filled locally</p></a>`).join('') || empty('No closed cases.')}</div>`;
    return layout({ top: topBack('Closures and Targets', '#/home'), body });
  };

  // ----- Case allocation ("Agihan Kes", Report Card V2.5): routing rules, a simulation that saves nothing, and officer workload -----
  const openLoad = (k) => db.cases.filter((c) => c.officer === k && isOpen(c)).length;
  SCREENS.allocation = () => {
    if (session.dept !== 'recruitment' || !['ro', 'sup'].includes(role())) return SCREENS.home();
    const loads = supOfficers().map((k) => ({ k, o: officer(k), n: openLoad(k) })).sort((a, b) => b.n - a.n);
    const active = loads.filter((x) => !x.o.leave);
    const average = active.length ? active.reduce((s, x) => s + x.n, 0) / active.length : 0;
    const heavy = active.filter((x) => average > 0 && x.n >= average * 1.5);
    const states = [...new Set(Object.values(D.OFFICERS).map((o) => o.state))];
    const sim = ui.alloc || { salary: '7500', state: 'Selangor', result: '' };
    const open = recCases().filter((c) => isOpen(c));
    const body = `<p class="sub">Routing by case category, salary band and round robin, with the workload of each officer.</p>
      <div class="stats">${stat('RM 5,000 – 9,999', 'RE + RS', 'PAPD job orders go round robin to RE and RS officers')}${stat('RM 10,000 and above', 'RS only', 'PAPD job orders go round robin to RS officers')}
        ${stat('Workload monitoring', heavy.length, 'Officers at 150% or more of the average open cases', '', heavy.length ? 'red' : 'green')}</div>
      ${notice('amber', 'info', 'These are the rules in Report Card V2.5. The web’s Recruitment Settings split RE and RS by a salary limit; PERKESO needs to confirm which rule applies.')}
      <section class="card"><h2 class="card__title">PAPD Routing Simulation</h2><p class="sub">An example result only. Nothing is saved and nothing is sent to ODM or MYFutureJobs.</p>
        <div class="grid-2">${`<div class="field"><label class="field__label" for="f-sim-salary">Salary offered (RM)</label><input class="input" id="f-sim-salary" type="number" min="0" inputmode="numeric" value="${esc(sim.salary)}" data-input="alloc-salary"></div>`}
          <div class="field"><label class="field__label" for="f-sim-state">State</label><select class="select" id="f-sim-state" data-change="alloc-state">${states.map((s) => `<option${s === sim.state ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></div></div>
        <button type="button" class="btn btn--primary btn--block" data-act="alloc-simulate">Simulate Allocation</button>
        ${sim.result ? notice('green', 'ok', esc(sim.result)) : ''}
        <p class="field__hint">For other sources, and salaries below RM 5,000, the detailed allocation matrix was not attached to the source material, so no rule is assumed.</p></section>
      <section class="card"><h2 class="card__title">Workload by Officer</h2>
        ${heavy.length ? notice('red', 'sla', `Workload imbalance: ${esc(heavy.map((x) => `${x.o.name} (${x.n} open)`).join(', '))} against an average of ${average.toFixed(1)}. Review and reassign if needed.`) : ''}
        ${bars(loads.map(({ k, o, n }) => ({ label: o.name, sub: `${o.group} · ${o.state}${o.leave ? ' · on leave' : ''}`, value: n, text: `${n} open`, tone: heavy.some((x) => x.k === k) ? 'red' : 'blue', href: role() === 'sup' ? `#/basket?officer=${k}` : '' })))}
        ${role() === 'sup' ? `<div class="field"><label class="field__label" for="f-alloc-case">Case to reassign</label><select class="select" id="f-alloc-case"><option value="">Select…</option>${open.map((c) => `<option value="${esc(c.id)}">${esc(`${c.id} · ${officer(c.officer).short}`)}</option>`).join('')}</select></div>
          <button type="button" class="btn btn--ghost btn--block" data-act="alloc-reassign">Reassign</button>` : '<p class="field__hint">Only supervisors can reassign cases.</p>'}</section>`;
    return layout({ top: topBack('Case Allocation', '#/home'), body, footer: '<a class="btn btn--ghost" href="#/basket">Work Basket</a>' });
  };

  // ----- PAPD case -----
  SCREENS.papd = (r) => {
    const p = papdById(r.parts[1]);
    if (!canOpenPapd(p) || session.dept !== 'papd') return noAccess(r.parts[1] || 'PAPD case', 'This PAPD case is not in your data scope.', '#/basket');
    const tab = ['overview', 'score', 'decision', 'timeline'].includes(r.parts[2]) ? r.parts[2] : 'overview';
    const base = `#/papd/${encodeURIComponent(p.id)}`;
    const tabs = [['overview', 'Overview'], ['score', p.hiring === 'Foreign worker' ? 'Advertising Verification' : 'Assessment Score'], ['decision', 'Decision'], ['timeline', 'Timeline']]
      .map(([k, l]) => `<a role="tab" href="${base}/${k}" aria-selected="${k === tab}">${l}</a>`).join('');
    const head = `<div class="case-head"><p class="h1">${esc(p.title)}</p><p class="sub">${esc(p.employer)} · ${esc(p.hiring)} · ${plural(p.posts, 'post')} asked</p>
      <div class="chips">${pill(p.stage, STAGE_TONE[p.stage])}${pastTarget(p) ? pill('Past review target', 'red') : ''}${p.score && role() === 'cert' ? pill(`Score ${p.score.total.toFixed(2)}`) : ''}</div>
      <nav class="tabs" role="tablist" aria-label="PAPD case sections">${tabs}</nav></div>`;
    const T = { overview: papdOverview, score: papdScore, decision: papdDecision, timeline: papdTimeline }[tab](p);
    return layout({ top: topBack(p.id, '#/basket'), body: head + T.body, footer: T.footer || '' });
  };

  function papdOverview(p) {
    const admin = role() === 'admin';
    const body = `<section class="card"><h2 class="card__title">Intake and Exemption Check</h2><div class="details">
        ${detail('Date received', fmtDT(p.received))}${detail('Exemption result', p.exempt ? 'Exempt' : 'Not exempt')}${detail('Rule applied', p.rule)}${detail('Recommending Officer', p.rec ? papdOfficer(p.rec).name : '—')}
        ${p.cert ? detail('Certifying Officer', papdOfficer(p.cert).name) : ''}${p.stage !== 'Exempt' ? detail('Working days', `${p.workingDays} of ${D.RULES.papdTargetDays}`) : ''}</div>
        ${p.exempt ? notice('blue', 'info', 'The employer was notified by email and push that PAPD is not needed, and directed to XpatGateway.') : ''}
        ${admin && p.stage === 'To recommend' ? `<button type="button" class="btn btn--ghost btn--block" data-act="reassign-rec" data-id="${esc(p.id)}">Reassign officer</button>` : ''}</section>
      <section class="card"><h2 class="card__title">Case and Employer</h2><div class="details">
        ${detail('Recruitment case', p.company.recCase)}${detail('Language', p.language)}${detail('Company', p.employer)}${detail('Registration no.', p.company.reg)}
        ${detail('Address', p.company.address, true)}${detail('Contact', p.company.contact, true)}</div>
        ${admin && p.stage !== 'Letter issued' ? `<button type="button" class="btn btn--ghost btn--block" data-act="correct" data-id="${esc(p.id)}">Correct information</button>` : ''}</section>
      <section class="card"><h2 class="card__title">Interview Details and Endorsed Form</h2>
        <p class="sub">${esc(fmtDT(p.interview.at))} · ${esc(p.interview.note)}</p><span class="file">${icon('file', 14)}${esc(p.interview.proof)}</span>
        <div class="details">${detail('Form', p.hor)}${detail('Endorsed by', `${p.interview.endorsedBy} · ${fmtDM(p.interview.endorsedAt)}`)}</div>${linkedPapdForm(p) ? papdReviewButton('papd-form', p, 'View Endorsed Form') : ''}</section>`;
    return { body };
  }

  const EXPAT_SCORES = [
    ['Salary Offered', 25], ['Interview Activities', 25], ['Loss of Employment (LOE)', 20],
    ['Technology Expertise / Industry Needs', 10], ['Special Skills / Certification (Industry & COL)', 10], ['Industry Experience', 10],
  ];
  const FW_CHECKS = ['Advertisement Date', 'Advertisement Link', 'Job Title', 'Local Talent Interview Declaration Form',
    'Number of Vacancies', 'Number of Local Applicants', 'Number of Local Candidates Interviewed', 'Number of Successful Local Candidates'];
  const FW_COUNT_FIELDS = [['applicants', 'Number of Local Applicants'], ['interviewed', 'Number of Local Candidates Interviewed'], ['successful', 'Number of Successful Local Candidates']];
  const integerCount = (value) => value != null && String(value).trim() !== '' && Number.isSafeInteger(Number(value)) && Number(value) >= 0;
  const canEditPapdReview = (p) => p && !p.exempt && session?.dept === 'papd' && role() === 'rec' && p.rec === session.user
    && ['To recommend', 'To certify', 'Letter issued'].includes(p.stage);
  const canCertify = (p) => p && !p.exempt && session?.dept === 'papd' && role() === 'cert' && p.cert === session.user
    && p.rec !== session.user && p.stage === 'To certify' && p.recommendation && !p.decision && !p.letter;
  const reviewCase = (p) => caseById(p.rc || p.company?.recCase);
  const fwVacancies = (p) => reviewCase(p)?.posts ?? p.posts;
  const fwDefaultCounts = (p) => {
    const c = reviewCase(p);
    const rows = c?.form?.data?.rows?.filter((row) => row.name || row.nric);
    return { applicants: c?.candidates?.length || rows?.length || 0, interviewed: rows?.length || proofCount(c || {}), successful: c ? filledOf(c) : 0 };
  };
  const fwCountsValid = (p, counts) => FW_COUNT_FIELDS.every(([key]) => integerCount(counts?.[key]))
    && counts.interviewed <= counts.applicants && counts.successful <= Math.min(counts.interviewed, fwVacancies(p));
  const fwReady = (p) => p.advertisingVerification?.status === 'Approved'
    && p.advertisingVerification.checks?.length === FW_CHECKS.length
    && p.advertisingVerification.checks.every((check) => ['Valid', 'Invalid'].includes(check))
    && fwCountsValid(p, p.advertisingVerification.counts);
  const recommendationLimit = (p) => {
    const c = reviewCase(p);
    const filled = p.hiring === 'Foreign worker' ? p.advertisingVerification?.counts?.successful : undefined;
    return Math.max(0, Math.min(p.posts, (c?.posts ?? p.posts) - (filled ?? (c ? filledOf(c) : 0))));
  };
  function expatResult(scores) {
    if (!scores || !EXPAT_SCORES.every(([, max], index) => integerCount(scores[index]) && Number(scores[index]) <= max)) return null;
    const total = scores.reduce((sum, value) => sum + Number(value), 0);
    return { total, label: total > 80 ? 'Approved' : 'Not Approved' };
  }
  const papdReviewButton = (action, p, label) => `<button type="button" class="btn btn--ghost btn--block" data-act="${action}" data-id="${esc(p.id)}">${label}</button>`;
  const reportType = (c) => c?.category === 'PAPD' ? c.hiring === 'Expatriate' ? 'hor' : c.hiring === 'Foreign worker' ? 'bat' : null : null;
  const linkedPapdForm = (p) => {
    const c = reviewCase(p);
    return reportType(c) && c.form?.ref === p.hor && (!c.form.kind || c.form.kind === reportType(c)) ? c : null;
  };

  function fwChecklist(p) {
    const saved = p.advertisingVerification;
    const c = linkedPapdForm(p);
    const link = c?.form.data?.adLink || (c ? `https://candidates.myfuturejobs.gov.my/jobs/${encodeURIComponent(c.vac)}` : '');
    const safeLink = /^https?:\/\//i.test(link) ? `<a class="link-btn" href="${esc(link)}" target="_blank" rel="noopener">View advertisement</a>` : '—';
    const counts = saved?.counts || fwDefaultCounts(p);
    const values = [esc(fmtDate(c?.advertStart || c?.advert?.from)), safeLink, esc(p.title),
      c ? papdReviewButton('papd-form', p, 'View Form') : esc(p.hor || '—'), esc(fwVacancies(p)),
      esc(counts.applicants), esc(counts.interviewed), esc(counts.successful)];
    const rows = FW_CHECKS.map((label, index) => `<div class="parity-check"><p class="field__label">${label}</p><div class="row row--between"><div>${values[index]}</div><span class="sub">${esc(saved?.checks?.[index] || 'Not verified')}</span></div></div>`).join('');
    return `<section class="card"><h2 class="card__title">Advertising Verification Checklist</h2>${rows}
      <div class="details">${detail('Advertising Verification Status', saved?.status || 'Not saved')}</div>
      ${canEditPapdReview(p) ? papdReviewButton('papd-verification', p, 'Edit Advertising Verification') : ''}</section>`;
  }

  function expatAssessment(p) {
    const assessment = p.expatAssessment;
    const result = expatResult(assessment?.scores);
    const rows = EXPAT_SCORES.map(([label, weight], index) => `<div class="parity-check row row--between"><span>${label}</span>
      <span class="sub parity-score">${assessment?.scores?.[index] ?? '—'} / ${weight}</span></div>`).join('');
    return `<section class="card"><h2 class="card__title">Indicators</h2><div class="details">
      ${detail('Language', assessment?.language || p.language)}${detail('Government Project', assessment?.governmentProject)}</div></section>
      <section class="card"><h2 class="card__title">Assessment Score</h2>${rows}
      <div class="details">${detail('Total Score', result ? `${result.total} / 100` : '—')}${detail('Assessment Result', result?.label)}</div>
      ${canEditPapdReview(p) ? papdReviewButton('papd-assessment', p, 'Edit Indicators and Assessment') : ''}</section>`;
  }

  function papdScore(p) {
    if (!p.exempt && p.hiring === 'Foreign worker') return { body: fwChecklist(p) };
    if (!p.exempt && p.hiring === 'Expatriate' && (p.expatAssessment || canEditPapdReview(p))) return { body: expatAssessment(p) };
    if (!p.score) return { body: `<section class="card">${empty('No score: the case is exempt from PAPD.')}</section>` };
    const rows = p.score.items.map((x) => `<div class="score-row"><div class="score-row__top"><span>${esc(x.label)}</span><span>${x.value.toFixed(2)}</span></div>
      <p class="score-row__meta">${esc(x.detail)} · ${x.points} points × ${x.weight}%</p><div class="bar ${x.points >= 80 ? 'bar--green' : 'bar--amber'}"><span style="inline-size:${x.points}%"></span></div></div>`).join('');
    const body = `<div class="score"><div><p class="score__value">${p.score.total.toFixed(2)}</p><p class="score__of">out of 100</p></div>
      <p class="score__note">Collected from MYFutureJobs, Lindung Kerjaya and ASSIST. Rule based, not an AI model.</p></div>
      <section class="card"><h2 class="card__title">Score Breakdown</h2>${rows}</section>`;
    const footer = role() === 'rec' && p.stage === 'To recommend' && p.rec === session.user ? `<button type="button" class="btn btn--primary" data-act="recommend" data-id="${esc(p.id)}">Recommend</button>` : '';
    return { body, footer };
  }

  function papdDecision(p) {
    const r = p.recommendation; const dcs = p.decision;
    let body = '';
    if (p.exempt) body = notice('blue', 'info', 'Exempt cases have no recommendation, certification or PAPD letter.');
    else {
      const editable = canEditPapdReview(p);
      const expat = p.hiring === 'Expatriate';
      const ready = expat ? !!expatResult(p.expatAssessment?.scores) : fwReady(p);
      const endorsement = p.endorsementReview;
      const local = reviewCase(p);
      const filled = p.advertisingVerification?.counts?.successful ?? (local ? filledOf(local) : null);
      const status = r?.status === 'Not recommended' ? 'Not Recommended' : r ? 'Recommended' : 'Not submitted';
      const formTab = expat ? 'Assessment Score' : 'Advertising Verification';
      const href = `#/papd/${encodeURIComponent(p.id)}/score`;
      body += `<section class="card"><h2 class="card__title">Recommendation</h2><div class="details">
        ${detail('Recommendation Status', status)}
        ${!expat ? detail('Number of Positions Recommended', r?.number) : ''}
        ${detail('Recommending Officer’s Remarks', r?.comments, true)}</div>
        ${editable ? ready ? papdReviewButton('papd-review-recommend', p, 'Edit Recommendation')
          : `<p class="sub">Save ${expat ? 'the assessment' : 'approved advertising verification'} before submitting a recommendation.</p><a class="link-btn" href="${href}">Open ${formTab}</a>` : ''}</section>
        <section class="card"><h2 class="card__title">Endorsement</h2><div class="details">
          ${detail('Endorsement Status', endorsement?.status || dcs?.result || 'Not submitted')}
          ${detail('Number of Positions Recommended', r?.number)}
          ${filled != null ? detail('Positions filled by local talent', filled) : ''}</div>
          ${endorsement ? `<p class="sub">Submitted for PAPD Admin review by ${esc(papdOfficer(endorsement.by).name)} on ${esc(fmtDT(endorsement.at))}.</p>` : ''}
          ${editable && ready && r ? papdReviewButton('papd-review-endorse', p, 'Edit Endorsement') : ''}</section>
        <section class="card"><h2 class="card__title">Decision Letter and Hand-Off</h2><div class="details">
          ${detail('Letter reference', p.letter?.ref)}${detail('Letter type', p.letter?.type || 'Not issued yet')}
          ${detail('Number approved', p.letter?.approved)}${detail('Letter date', fmtDate(p.letter?.date))}
          ${detail('Hand-off target', p.handoff?.target)}${detail('Hand-off status', p.handoff?.status)}</div>
          ${p.letter ? `<a class="btn btn--ghost btn--block" href="#/letter/${encodeURIComponent(p.id)}">View Letter</a>` : ''}</section>`;
    }
    const footer = canCertify(p) ? `<button type="button" class="btn btn--primary" data-act="certify" data-id="${esc(p.id)}">Certify</button>` : '';
    return { body, footer };
  }

  function papdTimeline(p) {
    const stageList = `<ul class="timeline">${p.stages.map((s) => `<li><p class="timeline__when">${esc(fmtDT(s.at))}</p><p class="timeline__what"><b>${esc(s.stage)}</b> — ${esc(s.officer)}</p></li>`).join('')}</ul>`;
    const corr = (p.corrections || []).map((x) => `<li><p class="timeline__when">${esc(fmtDT(x.at))} · ${esc(x.by)}</p><p class="timeline__what"><b>${esc(x.field)}</b>: ${esc(x.from)} → ${esc(x.to)}</p></li>`).join('');
    const body = `<section class="card"><h2 class="card__title">Progress</h2>${steps(p)}</section>
      <section class="card"><h2 class="card__title">Stages Reached</h2>${stageList}<p class="field__hint">Working days are counted per stage and officer for the monthly PAPD reports.</p></section>
      ${corr ? `<section class="card"><h2 class="card__title">Correction History</h2><ul class="timeline">${corr}</ul></section>` : ''}
      <section class="card"><h2 class="card__title">Case History</h2>${activityList(p.history)}</section>`;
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
      ${p.handoff ? `<section class="card"><h2 class="card__title">Hand-Off</h2><div class="details">${detail('Target', p.handoff.target)}${detail('Number approved', `${l.approved} of ${p.posts}`)}</div>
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
    const tpl = db.papdConfig?.letterTemplates?.[l.type];
    if (tpl) {
      const vars = { employer: p.employer, address: p.company.address, papdRef: p.id, jobTitle: p.title, letterRef: l.ref, number: String(l.approved), postsAsked: String(p.posts), hiringType: p.hiring.toLowerCase(), date: fmtDate(l.date), destination: p.handoff?.target === 'FWCMS' ? 'FWCMS' : 'XpatGateway' };
      return esc(tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`).split(/\n\n+/).slice(2).join(' ').replace(/\s+/g, ' ').trim());
    }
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
        ${stat('Received', inMonth.length)}${stat('Letters issued', issued.length, '', '', 'blue')}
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
    if (a === 'state') return isHQ() ? db.referrals : db.referrals.filter((r) => D.OFFICERS[r.officer]?.state === 'Selangor');
    return [];
  }
  const rkInts = (refs) => { const ids = new Set(refs.map((r) => r.id)); return db.interventions.filter((i) => ids.has(i.referralId)); };
  const rkPlaced = (r) => !!(r.rtw?.date && r.rtw.employer && r.rtw.position);
  const rkActive = (r) => ['Open', 'In progress', 'Pending closure'].includes(r.status);
  /** The assigned RS officer, or a supervisor whose scope includes the referral, updates it while it is not waiting for review or closed. */
  const rkWork = (r) => !!r && !['Pending closure', 'Closed', 'Transferred'].includes(r.status)
    && (rkAccess() === 'officer' ? r.officer === session.user : rkAccess() === 'state' && rkVisible().includes(r));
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
      <div class="row"><button type="button" class="btn btn--ghost btn--sm" style="flex:1" data-act="rk-history" data-id="${esc(i.id)}">History</button>${matchButton('referral', i.id, 'Find Jobs')}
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
        <section class="card"><h2 class="card__title">Referrals by Status</h2>${bars(RK.STATUSES.map((s) => ({ label: s, value: refs.filter((x) => x.status === s).length, tone: s === 'Closed' ? 'green' : s === 'Pending closure' ? 'amber' : 'blue', href: `#/referrals?tab=list&s=${encodeURIComponent(s)}` })), refs.length)}</section>
        <section class="card"><h2 class="card__title">Employer Responses</h2>${bars(RK.RESPONSES.map((s) => ({ label: s, value: ints.filter((i) => i.status === s).length, tone: RK_TONE[s] === 'green' ? 'green' : RK_TONE[s] === 'red' ? 'red' : 'blue' })).filter((x) => x.value), ints.length)}</section>
        <section class="card"><h2 class="card__title">How a Referral Moves</h2>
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
    const reg = isHQ() ? `<button type="button" class="btn btn--primary" data-act="rk-register">Register Referral</button>` : '';
    return layout({ top: topBack('Special Referrals', '#/home'), body: nav + body, footer: reg });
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
      ${isHQ() && ['Open', 'In progress'].includes(x.status) ? `<button type="button" class="btn btn--ghost btn--sm btn--block" data-act="rk-register" data-id="${esc(x.id)}">Edit or Reassign</button>` : ''}
      ${x.status === 'Pending closure' ? notice('amber', 'clock', rkAccess() === 'state' ? 'Closure proposed. Approve or return it under Closure.' : 'Closure proposed. The record is locked while your supervisor reviews it.') : ''}
      ${x.closure?.returnNote && x.status === 'In progress' ? notice('red', 'info', `Closure returned: ${esc(x.closure.returnNote)}`) : ''}`;
    const P = x.profile || {};
    let body = ''; let footer = '';
    if (tab === 'profiling') {
      body = `<section class="card"><div class="card__head"><h2 class="card__title">Referral Record</h2>${pill('Set by HQ')}</div><div class="details">
          ${detail('IC number', maskIC(x.ic))}${detail('Phone', x.phone)}${detail('E-mail', x.email, true)}${detail('Category', x.category)}${detail('Employment status', x.employmentStatus)}
          ${detail('Caruman Assist', x.carumanAssist)}${detail('Motivation stage', x.motivation)}${detail('MYFutureJobs status', x.mfjStatus)}</div></section>
        <section class="card"><h2 class="card__title">Background and Preferences</h2><div class="details">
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
        <section class="card"><h2 class="card__title">Return-to-Work Outcome</h2><div class="details">${detail('Start date', t.date ? fmtDate(t.date) : '')}${detail('Employer', t.employer)}${detail('Position', t.position)}${detail('Salary', t.salary ? rm(t.salary) : '')}${detail('Location', t.location)}${detail('Evidence', t.evidence, true)}</div></section>`;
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
    if (role() === 'sup') return isHQ() ? db.inspections : db.inspections.filter((x) => x.reporter.state === 'Selangor');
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
    const body = `<p class="sub">Naziran ES: report a problem with an employer, a jobseeker or the system, with evidence. ${role() === 'sup' ? (isHQ() ? 'You see the reports raised in every state.' : 'You see the reports raised in Selangor.') : 'You see the reports you raised.'}</p>
      <div class="stats">${stat('All reports', all.length, '', '', 'blue', 'description')}${stat('New', fresh, 'Waiting for review', '', 'amber', 'add_circle')}${stat('Being acted on', all.length - fresh - done, 'Under review or in action', '', 'neutral', 'autorenew')}${stat('Resolved', done, '', '', 'green', 'task_alt')}</div>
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
      <section class="card"><h2 class="card__title">Evidence Files</h2>${x.files.map((f, i) => `<div class="row row--between"><span class="file">${icon('file', 14)}${esc(f.name)} · ${(f.size / 1024).toFixed(1)} KB</span><button type="button" class="link-btn" data-act="nz-download" data-id="${esc(x.id)}" data-i="${i}">Download</button></div>`).join('')}</section>
      <section class="card"><h2 class="card__title">Links to the Suspected Misconduct</h2>${x.links.length ? `<p class="field__hint">Shown as text only so they are not opened by accident.</p>${x.links.map((l) => `<p class="link-text">${esc(l)}</p>`).join('')}` : empty('No links given.')}</section>
      <section class="card"><h2 class="card__title">Reporter</h2><div class="details">${detail('Officer', x.reporter.name)}${detail('State', x.reporter.state)}${detail('E-mail', x.reporter.email, true)}${detail('District or office', x.reporter.district)}${detail('PERKESO phone', x.reporter.officePhone)}</div></section>
      <section class="card"><h2 class="card__title">Action History</h2><ul class="timeline">${x.history.map((h) => `<li><p class="timeline__when">${esc(fmtDM(h.at))}, ${esc(fmtTime(h.at))} · ${pill(h.status, NZ_TONE[h.status])}</p><p class="timeline__what"><b>${esc(h.by)}</b> — ${esc(h.text || h.note)}</p></li>`).join('')}</ul>
        <p class="field__hint">${isHQ() ? 'As the Naziran ES officer at HQ, you update the action status. The reporter sees your note.' : 'The Naziran ES officer at HQ updates the action status. You see the replies here.'}</p></section>`;
    return layout({ top: topBack(x.id, '#/nz'), body, footer: isHQ() ? `<button type="button" class="btn btn--primary" data-act="nz-update" data-id="${esc(x.id)}">Update Action Status</button>` : '' });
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
  // Recruitment reports share the Work Basket scope and link back to the cases behind each figure.
  const REPORT_TABS = [['overview', 'Overview'], ['state', 'State Achievement'], ['officer', 'Officer Achievement'], ['mystep', 'MySTEP']];
  const MYSTEP_TABS = [['summary', 'Summary'], ['employer', 'Employer'], ['vacancy', 'Vacancy'], ['jobseeker', 'Jobseeker'], ['placement', 'Placement']];
  const reportMonth = (c) => (c.received || c.assignedAt || '').slice(0, 7);
  const inReportPeriod = (c, months) => !months.length || months.includes(reportMonth(c));
  const reportMonthLabel = (month) => `${MONTHS[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;

  function reportPeriods(cases) {
    const current = nowISO().slice(0, 7);
    const months = [...new Set([current, ...cases.map(reportMonth).filter(Boolean)])].sort().reverse();
    const years = [...new Set(months.map((month) => month.slice(0, 4)))];
    const year = ui.reportYear || 'all';
    const available = months.filter((month) => year === 'all' || month.startsWith(year));
    const selected = ui.reportMonths === null || ui.reportMonths === undefined ? available : available.filter((month) => ui.reportMonths.includes(month));
    return { years, available, selected, active: available.length !== selected.length || year !== 'all' };
  }

  const reportTabbar = (items, selected, href, label) => `<nav class="tabs" aria-label="${label}">${items.map(([id, name]) =>
    `<a href="${href(id)}"${selected === id ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</nav>`;
  const reportCard = (title, content) => `<section class="card"><h2 class="card__title">${title}</h2>${content}</section>`;
  const groupCases = (cases, key) => {
    const groups = new Map();
    for (const c of cases) {
      const label = key(c) || 'Not recorded';
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push(c);
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  };
  const reportCounters = (cases, link) => `<div class="stats">
    ${stat('Job orders', cases.length, '', link({}))}
    ${stat('Closed', cases.filter((c) => c.status === 'Closed').length, '', link({ f: 'closed' }), 'green')}
    ${stat('Past SLA', cases.filter(pastSla).length, '', link({ f: 'sla' }), 'red')}
    ${stat('Posts filled locally', cases.reduce((n, c) => n + filledOf(c), 0), '', '', 'green')}
    </div>`;

  function reportOverview(cases, link) {
    return reportCounters(cases, link) +
      reportCard('Job Orders by Status', bars(STATUS_ROW.map(([label, f]) => ({
        label, value: cases.filter((c) => f === 'papd' ? SENT_STATUSES.includes(c.status) : c.status === label).length, href: link({ f }),
      })))) +
      reportCard('Job Orders by Category', bars(CATEGORIES.map((label) => ({
        label, value: cases.filter((c) => c.category === label).length, href: link({ cat: label }),
      })))) +
      reportCard('Job Order Sources', bars(groupCases(cases, jobOrderSource).map(([label, rows]) => ({ label, value: rows.length, href: link({ source: label }) })))) +
      reportCard('Occupation and Salary', groupCases(cases, (c) => c.title).map(([name, rows]) => `<div class="parity-check">
        <a class="link-btn" href="${esc(link({ occupation: name }))}">${esc(name)} · ${plural(rows.length, 'case')}</a>
        <p class="sub">${rm(Math.min(...rows.map((c) => c.salary)))} – ${rm(Math.max(...rows.map((c) => c.salary)))}</p></div>`).join(''));
  }

  function reportState(cases, link) {
    return reportCounters(cases, link) + reportCard('State Achievement', groupCases(cases, (c) => c.state).map(([state, records]) => `<div class="parity-check">
      <a class="link-btn" href="${esc(link({ state }))}">${esc(state)} · ${plural(records.length, 'job order')}</a>
      <div class="details">${detail('RE', records.filter((c) => c.group === 'RE').length)}${detail('RS', records.filter((c) => c.group === 'RS').length)}
        ${detail('Closed', records.filter((c) => !isOpen(c)).length)}${detail('Posts filled locally', records.reduce((sum, c) => sum + filledOf(c), 0))}</div></div>`).join(''));
  }

  function reportOfficer(cases, link) {
    const groups = groupCases(cases, (c) => c.officer);
    if (!groups.length) return empty('No officers match the selected filters.');
    return reportCard('SKT 1.1: Placement Achievement', groups.map(([id, records]) => {
      const targets = db.targets[id];
      const target = targets?.target;
      const matched = records.reduce((sum, c) => sum + filledOf(c), 0);
      return `<div class="parity-check"><a class="link-btn" href="${esc(link({ officer: id }))}">${esc(officer(id).name)} · ${esc(officer(id).group)}</a>
        <div class="details">${detail('Placement target', target)}${detail('Matched placements', matched)}
          ${detail('Achievement', target ? `${pct(matched, target)}%` : 'Target not configured')}
          ${detail('KPI score', target ? `${(Math.min(1, matched / target) * 30).toFixed(1)} / 30` : '—')}</div>
        <details class="numbers"><summary>Show placements by job order category</summary>
          <div class="details">${CATEGORIES.map((category) => detail(category, records.filter((c) => c.category === category).reduce((sum, c) => sum + filledOf(c), 0))).join('')}</div></details>
      </div>`;
    }).join(''));
  }

  const myStepVacancyViews = (view) => ['summary', 'employer', 'vacancy'].includes(view);
  const myStepCases = (cases, view) => cases.filter((c) => c.category === 'MyStep' && (!myStepVacancyViews(view)
    || (ui.mystepStatus === 'closed' ? !isOpen(c) : ui.mystepStatus !== 'open' || isOpen(c))));
  function reportMyStep(cases, link, view) {
    const list = myStepCases(cases, view);
    const people = new Map();
    for (const c of list) for (const x of (c.candidates || [])) people.set(x.jobseekerId || x.ic || x.id, x);
    const peopleRows = [...people.values()];
    const placementEducation = list.flatMap((c) => c.candidates.filter((x) => x.result === 'Hired' || x.referralStatus === 'Successful'));
    const education = ui.mystepEducation || 'all';
    const breakdown = (title, key, value = (rows) => rows.length, filter) => reportCard(title,
      bars(groupCases(list, key).map(([label, rows]) => ({ label, value: value(rows), href: filter ? link(filter(label)) : '' }))));
    const tabs = reportTabbar(MYSTEP_TABS, view, (id) => `#/recreports?tab=mystep&view=${id}`, 'MySTEP sections');
    const statusFilter = myStepVacancyViews(view) ? recruitmentSelect('mystep-status', 'Vacancy Status',
      [['all', 'All vacancies'], ['open', 'Open'], ['closed', 'Closed']], ui.mystepStatus || 'all') : '';
    let body = '';
    if (view === 'employer') body = breakdown('Vacancies by Employer', (c) => c.employer, (rows) => rows.reduce((n, c) => n + c.posts, 0), (employer) => ({ employer }));
    if (view === 'vacancy') body = breakdown('Vacancies by State', (c) => c.state, (rows) => rows.reduce((n, c) => n + c.posts, 0), (state) => ({ state }))
      + breakdown('Vacancies by Occupation', (c) => c.title, (rows) => rows.reduce((n, c) => n + c.posts, 0), (occupation) => ({ occupation }));
    if (view === 'jobseeker') {
      const levels = [...new Set(peopleRows.map((x) => x.education || 'Not recorded'))].sort();
      body = reportCard('Jobseekers by Education Level', bars(levels.map((label) => ({
        label, value: peopleRows.filter((x) => (x.education || 'Not recorded') === label).length,
      })))) + `<p class="sub">${plural(peopleRows.length, 'unique candidate')} referred to the selected MySTEP cases.</p>`;
    }
    if (view === 'placement') {
      const levels = [...new Set(placementEducation.map((x) => x.education).filter(Boolean))].sort();
      const matched = education === 'all' ? placementEducation : placementEducation.filter((x) => x.education === education);
      body = recruitmentSelect('mystep-education', 'Education Level', [['all', 'All education levels'], ...levels], education)
        + reportCard('Placements by Education Level', bars(levels.filter((level) => education === 'all' || level === education)
          .map((label) => ({ label, value: matched.filter((x) => x.education === label).length }))))
        + (education === 'all' ? breakdown('Placements by Employer', (c) => c.employer, (rows) => rows.reduce((n, c) => n + filledOf(c), 0), (employer) => ({ employer })) : '');
    }
    if (view === 'summary') body = `<div class="stats">${stat('Employers', new Set(list.map((c) => c.employer)).size)}
      ${stat('Vacancies', list.reduce((sum, c) => sum + c.posts, 0), '', link({}))}
      ${stat('Jobseekers', peopleRows.length)}${stat('Placements', list.reduce((sum, c) => sum + filledOf(c), 0), '', '', 'green')}</div>`
      + breakdown('MySTEP Job Orders by State', (c) => c.state, undefined, (state) => ({ state }));
    return tabs + statusFilter + (list.length ? body : empty('No MySTEP records match your filters.'));
  }

  SCREENS.recreports = (route) => {
    if (session.dept !== 'recruitment' || !['ro', 'sup'].includes(role())) return SCREENS.home();
    const selected = route.q.get('tab');
    const tab = REPORT_TABS.some(([id]) => id === selected) && (selected !== 'state' || role() === 'sup') ? selected : 'overview';
    const view = MYSTEP_TABS.some(([id]) => id === route.q.get('view')) ? route.q.get('view') : 'summary';
    const all = recCases();
    const period = reportPeriods(all);
    const scope = ui.reportScope ||= allRecruitmentScope();
    const filterScope = role() === 'sup' ? (tab === 'officer' ? scope : { state: scope.state }) : allRecruitmentScope();
    const cases = (period.selected.length ? scopedRecruitment(all, filterScope) : []).filter((c) => inReportPeriod(c, period.selected));
    const common = { ...filterScope, ...(period.active ? { months: period.selected.join(',') } : {}), ...(tab === 'mystep' ? { cat: 'MyStep' } : {}) };
    const link = (filters) => basketHref(common, {
      f: tab === 'mystep' && myStepVacancyViews(view) && ui.mystepStatus === 'open' ? undefined : tab === 'mystep' && myStepVacancyViews(view) && ui.mystepStatus === 'closed' ? 'closed' : 'any', ...filters,
    });
    ui.reportRows = tab === 'mystep' ? myStepCases(cases, view) : cases;
    const filters = `<section class="card"><div class="parity-filters">
      ${recruitmentSelect('report-year', 'Year', [['all', 'All years'], ...period.years], ui.reportYear || 'all')}
      <details class="numbers"${ui.reportMonthsOpen ? ' open' : ''}><summary>Month · ${period.selected.length} selected</summary><div class="parity-months">
        ${period.available.map((month) => `<label class="checkbox"><input type="checkbox" value="${month}" data-change="report-period"${period.selected.includes(month) ? ' checked' : ''}>${esc(reportMonthLabel(month))}</label>`).join('')}</div></details></div>
      ${role() === 'sup' ? recruitmentFilters(all, scope, 'report', { showGroup: tab === 'officer' }) : ''}</section>`;
    const body = reportTabbar(REPORT_TABS.filter(([id]) => id !== 'state' || role() === 'sup'), tab,
      (id) => `#/recreports?tab=${id}`, 'Recruitment reports') + filters +
      (tab === 'mystep' ? reportMyStep(cases, link, view) : !cases.length ? empty('No cases match your report filters.')
        : { overview: reportOverview, state: reportState, officer: reportOfficer }[tab](cases, link));
    return layout({ top: topBack('Reports', '#/home'), body,
      footer: '<button type="button" class="btn btn--ghost" data-act="rec-report-csv">Download Report CSV</button>' });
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
  // Officers and supervisors add, edit and send jobseekers. The SRS matrix gives supervisors read access only – to be confirmed.
  const jsCanEdit = () => session.dept === 'recruitment' && ['ro', 'sup'].includes(role());

  SCREENS.jobseekers = () => {
    if (!jsCanEdit()) return SCREENS.home();
    const all = db.jobseekerRecords;
    const n = (t) => all.filter((x) => x.type === t).length;
    const q = ui.jsQuery.trim().toLowerCase();
    const list = all.filter((x) => (ui.jsTab === 'all' || x.type === ui.jsTab) && matches(q, x.id, x.name, x.source, x.state, x.obOfficer, x.obAction, x.type === 'ob' ? 'OB LOE' : ''));
    const card = (x) => `<section class="case-card">
      <span class="case-card__top"><span class="case-card__ref">${esc(x.id)}</span>${pill(x.status, JS_TONE[x.status])}</span>
      <p class="case-card__title"><a href="#/jobseeker/${encodeURIComponent(x.id)}">${esc(x.name)}</a></p>
      <p class="case-card__meta">${esc(jsTypeLabel(x.type))} · ${esc(x.education)} · ${esc(x.state)}</p>
      <p class="case-card__meta">${esc(x.source)} · expects ${esc(rm(x.salary))}</p>
      ${x.type === 'ob' ? `<p class="case-card__meta">${esc(x.obAction || 'Not helped yet')}${x.obOfficer ? ` · ${esc(x.obOfficer)}` : ''}</p>` : ''}<div class="row parity-row-actions">${cvButton('candidate', x.id)}${matchButton('candidate', x.id, 'Match Job Orders')}</div></section>`;
    const body = `<p class="sub">Register new candidates, keep existing jobseeker records and OB – LOE people, and see a summary of each profile.</p>
      <div class="stats">${stat('All candidates', all.length, 'Records in this demo')}${stat('New candidates', n('new'), 'Registered by officers', '', '')}
        ${stat('Jobseeker records', n('existing'), 'Existing candidate profiles', '', 'green')}${stat('OB – LOE', n('ob'), `${all.filter((x) => x.type === 'ob' && x.obAction).length} OB helped by RE / RS`)}</div>
      <div class="search"><label class="search__box">${icon('search', 18)}<span class="sr-only">Search</span><input id="f-js-search" type="search" data-input="jsQuery" value="${esc(ui.jsQuery)}" placeholder="Name, source, state or officer" autocomplete="off"></label></div>
      <div class="filters" role="group" aria-label="Candidate category">${[['all', 'All candidates', all.length], ...JS_TYPES.map(([k, l]) => [k, l, n(k)])].map(([k, l, c]) => `<button type="button" class="filter" data-act="js-tab" data-f="${k}" aria-pressed="${ui.jsTab === k}">${esc(l)} · ${c}</button>`).join('')}</div>
      <p class="sub">Showing ${plural(list.length, 'candidate record')}</p>
      <div class="list">${list.map(card).join('') || empty('No candidates found.')}</div>
      <p class="field__hint">Personal data and CVs need controlled access in the real system. This demo uses no real data.</p>`;
    return layout({ top: topTitle('Candidate Management'), body, nav: 'jobseekers', footer: jsCanEdit() ? '<button type="button" class="btn btn--primary" data-act="js-form">＋ Add Candidate</button>' : '' });
  };

  SCREENS.jobseeker = (r) => {
    if (!jsCanEdit()) return SCREENS.home();
    const x = db.jobseekerRecords.find((y) => y.id === r.parts[1]);
    if (!x) return noAccess(r.parts[1] || 'Candidate', 'This candidate record was not found.', '#/jobseekers');
    const sent = recCases().filter((c) => c.candidates.some((y) => y.jobseekerId === x.id || registrationIdentity(y, x))).map((c) => c.id);
    const body = `<div class="case-head"><p class="h1">${esc(x.name)}</p><p class="sub">${esc(jsTypeLabel(x.type))} · added ${esc(fmtDate(x.createdAt))} by ${esc(x.createdBy)}</p>
        <div class="chips">${pill(x.status, JS_TONE[x.status])}${pill(x.source, 'blue')}</div></div>
      <section class="card"><h2 class="card__title">Candidate Profile Summary</h2><div class="details">
        ${detail('Education', x.education)}${detail('Expected salary', rm(x.salary))}${detail('Experience', x.experience || 'Not filled in')}${detail('Match score', `${x.score}%`)}
        ${detail('State', x.state)}${detail('Phone', x.phone)}${detail('E-mail', x.email, true)}${detail('Profile summary', x.summary || 'No summary yet.', true)}</div><div class="row parity-row-actions">${cvButton('candidate', x.id)}${matchButton('candidate', x.id, 'Match Job Orders')}</div></section>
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
  function openSheet(inner, onSubmit, { center = false, tall = false, stickyHead = '' } = {}) {
    if (dlg.open) dlg.close(); // a sheet opened from another sheet replaces it
    sheetSubmit = onSubmit;
    const cls = `sheet${center ? ' sheet--center' : ''}${tall ? ' sheet--tall' : ''}`;
    dlg.innerHTML = `<div class="sheet-dialog__scrim" data-act="close-sheet"></div><form class="${cls}" id="sheet-form" novalidate aria-labelledby="sheet-title">${center ? '' : '<div class="sheet__handle"></div>'}${stickyHead}${inner}</form>`;
    placeSheet();
    dlg.showModal();
    dlg.querySelectorAll('[data-cv-preview]').forEach(renderStoredCv);
    const first = dlg.querySelector('input:not([type=radio]):not([type=hidden]):not([disabled]), textarea:not([disabled]), select:not([disabled])');
    if (first && !center && !tall) first.focus(); else dlg.querySelector('.btn--primary, .btn, .sheet__close')?.focus();
  }
  function closeSheet() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', () => {
    if (dlg.open) return;
    dlg.innerHTML = ''; sheetSubmit = null; matchSheet = null;
    for (const url of cvObjectUrls) URL.revokeObjectURL(url);
    cvObjectUrls.clear();
  });
  dlg.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!sheetSubmit) return;
    const form = e.target;
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('.field__error[data-for]').forEach((el) => { el.hidden = true; });
    if (form.dataset.saving) return;
    const finish = (result) => {
      if (result !== false && form.isConnected) { auditSheet(); closeSheet(); render(); }
      delete form.dataset.saving;
    };
    const result = sheetSubmit(new FormData(form), form);
    if (result?.then) {
      form.dataset.saving = 'true';
      result.then(finish, () => { toast('This change could not be saved.'); finish(false); });
    } else finish(result);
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

  // ---------- HOR / BAT digital endorsement forms (synced from web demo) ----------
  const EF_EDU = {
    hor: [
      'Primary School or Below',
      'PMR / PT3 or Equivalent',
      'SPM / SKM Level 1 / SKM Level 2 / SKM Level 3',
      'STPM or Equivalent',
      'Diploma / Advanced Diploma / Graduate Diploma / DKM Level 4 / DLM Level 5',
      'Bachelor or Equivalent',
      'Master or Equivalent',
      'PhD or Equivalent',
    ],
    bat: [
      'Sekolah Rendah atau Ke Bawah',
      'PMR / PT3 atau Yang Setaraf',
      'SPM / SKM Tahap 1 / SKM Tahap 2 / SKM Tahap 3',
      'STPM atau Yang Setaraf',
      'Diploma / Diploma Lanjutan / Diploma Graduan Atasan / DKM Tahap 4 / DLM Tahap 5',
      'Sarjana Muda atau Yang Setaraf',
      'Sarjana atau Yang Setaraf',
      'Doktor Falsafah (PhD) atau Yang Setaraf',
    ],
  };

  const EF_LBL = {
    hor: {
      title: 'HIRING OUTCOME REPORT', sub: '', short: 'HOR',
      linkIv: 'Link Existing Interview Session', linkIvOpt: 'Select an interview session to fill date and candidates',
      A: 'Position Title (As posted in MYFutureJobs)', B: 'Company Name', C: 'Company Registration No (SSM/ROB/ROC etc)',
      D: 'SOCSO Employer Code (If Applicable)', E: 'Employer Mobile No', F: 'Employer Email',
      G: 'Interview Date & Time', H: 'Interview Location', I: 'Advertisement Link',
      hint: 'Pick an existing candidate or jobseeker in any row to auto-populate their details.',
      addRow: '+ Add Candidate Row', add10: '', row: 'Candidate', pick: 'Select Candidate', pickOpt: '— Pick / Manual —',
      nric: 'NRIC', name: 'Name', phone: 'Mobile No', email: 'Email', gender: 'Gender', genders: ['Male', 'Female'],
      edu: 'Educational Level', eduOpt: '— Level 1–8 —', res: 'Result', results: ['Pass', 'Fail', 'Absent', 'Pending'],
      rem: 'Remark (If Failed)', remReq: 'Reason required', remOpt: 'Remark', remove: 'Remove',
      empDecl: "Employer's Declaration", offDecl: "PERKESO Officer's Declaration", pickOff: 'Select PERKESO Officer',
      dName: 'Name', dPos: 'Position', dDate: 'Date', sig: 'Signature', clear: 'Clear',
      empStamp: 'Official Stamp of Employer', offStamp: 'Official Stamp of PERKESO Officer',
      empNote: 'Only the Employer role can sign. RE, RS, Supervisor and Supervisor (HQ) can edit the other fields.',
      offNote: 'Only Recruitment Officers (RE/RS), Supervisors and Supervisor (HQ) can edit this section.',
      nota: '',
      agree: 'I declare that all information given above is correct and valid. I truly understand that should there be incorrect or false information in this report, may cause delay in processing or potential rejection of the application.',
      submit: 'Submit HOR Endorsement',
      req: (x) => `Enter ${x.toLowerCase()}.`, errEmail: 'Enter a valid e-mail address.',
      errRem: 'Enter the reason for each failed candidate.', errAgree: 'Tick the declaration to continue.',
      posOf: (o) => `Recruitment Officer (${o.group}) · Grade ${o.grade}`,
    },
    bat: {
      title: 'BORANG AKUAN TEMU DUGA BAKAT TEMPATAN', sub: 'Permohonan Pengambilan Pekerja Asing', short: 'BAT',
      linkIv: 'Pautan Sesi Temuduga Sedia Ada', linkIvOpt: 'Pilih sesi temuduga untuk auto-isi tarikh & calon',
      A: 'Nama Jawatan (seperti yang diiklankan)', B: 'Nama Syarikat', C: 'No Pendaftaran Syarikat (SSM/ROB/ROC dll)',
      D: 'No Kod Majikan PERKESO (Sekiranya Ada)', E: 'No Telefon Majikan', F: 'Emel Majikan',
      G: 'Tarikh & Masa Temuduga', H: 'Lokasi Temuduga (ONLINE/FIZIKAL)', I: 'Link Pengiklanan',
      hint: 'Pilih calon atau pencari kerja sedia ada di mana-mana baris untuk auto-isi maklumat mereka.',
      addRow: '+ Tambah Baris', add10: '+ Tambah 10 Baris', row: 'Calon', pick: 'Pilih Calon', pickOpt: '— Pilih / Manual —',
      nric: 'No Kad Pengenalan Malaysia', name: 'Nama Calon', phone: 'No Telefon', email: 'Emel', gender: 'Jantina', genders: ['Lelaki', 'Perempuan'],
      edu: 'Tahap Pendidikan', eduOpt: '— Tahap 1–8 —', res: 'Keputusan', results: ['Lulus', 'Gagal', 'Tidak Hadir', 'Menunggu'],
      rem: 'Ulasan (Sebab Gagal)', remReq: 'Sebab gagal (wajib)', remOpt: 'Ulasan', remove: 'Padam',
      empDecl: 'Pengesahan Majikan', offDecl: 'Pengesahan Pegawai PERKESO', pickOff: 'Pilih Pegawai PERKESO',
      dName: 'Nama', dPos: 'Jawatan', dDate: 'Tarikh', sig: 'Tandatangan', clear: 'Padam',
      empStamp: 'Cop Syarikat', offStamp: 'Cop Pegawai',
      empNote: 'Hanya peranan Majikan boleh menandatangani. Pegawai (RE/RS), Penyelia dan Penyelia (HQ) boleh mengemas kini maklumat lain.',
      offNote: 'Hanya Pegawai Pengambilan (RE/RS), Penyelia dan Penyelia (HQ) boleh mengisi bahagian ini.',
      nota: '**Nota: Borang ini hanya boleh dikemukakan selepas temu duga bersama calon tempatan dilaksanakan dan tempoh minimum pengiklanan selama 7 hari.',
      agree: 'Saya membuat akuan ini dengan kepercayaan bahawa apa-apa yang tersebut di dalamnya adalah benar dan betul. Saya sesungguhnya faham sekiranya apa-apa maklumat yang saya berikan atau pengesahan akuan ini adalah tidak benar, tidak betul atau palsu, boleh menyebabkan kelewatan permohonan ini diproses atau permohonan boleh ditolak.',
      submit: 'Hantar Pengesahan BAT',
      req: (x) => `Isi ${x.toLowerCase()}.`, errEmail: 'Isi emel yang sah.',
      errRem: 'Isi sebab gagal bagi setiap calon yang gagal.', errAgree: 'Tandakan akuan untuk meneruskan.',
      posOf: (o) => `Pegawai Perkhidmatan Pekerjaan (${o.group}) · Gred ${o.grade}`,
    },
  };
  let efCtx = null;

  const efEduLevel = (s) => {
    const t = String(s || '').toLowerCase();
    if (/phd|doktor/.test(t)) return '8';
    if (/sarjana muda|degree|bachelor/.test(t)) return '6';
    if (/master|sarjana/.test(t)) return '7';
    if (/diploma|dkm|dlm/.test(t)) return '5';
    if (/stpm/.test(t)) return '4';
    if (/spm|skm|certificate|sijil/.test(t)) return '3';
    if (/pmr|pt3/.test(t)) return '2';
    if (/primary|rendah/.test(t)) return '1';
    return '';
  };

  const efResult = (type, raw, hasInterview) => {
    const t = String(raw || '').toLowerCase();
    const R = EF_LBL[type].results;
    if (/hired|pass|lulus/.test(t)) return R[0];
    if (/reject|fail|gagal/.test(t)) return R[1];
    if (/absent|no show|tidak hadir/.test(t)) return R[2];
    return raw || hasInterview ? R[3] : '';
  };

  function efPool(c) {
    const seen = new Set();
    const out = [];
    const add = (group, key, x, extra = {}) => {
      out.push({ group, key, ic: x.ic || '', name: x.name || '', phone: x.phone || '', email: x.email || '', education: x.education || '', ...extra });
    };
    c.candidates.forEach((x) => {
      seen.add(x.ic || x.name);
      add(`This Case (${c.id})`, `case:${x.id}`, x, { cid: x.id, result: x.result, interview: x.interview });
    });
    (db.jobseekerRecords || []).forEach((x, i) => {
      if (seen.has(x.ic || x.name)) return;
      seen.add(x.ic || x.name);
      add('Jobseeker Management', `js:${i}`, x);
    });
    db.cases.filter((o) => o.id !== c.id).forEach((o) => {
      o.candidates.forEach((x) => {
        if (seen.has(x.ic || x.name)) return;
        seen.add(x.ic || x.name);
        add('Other Cases', `other:${o.id}:${x.id}`, x);
      });
    });
    return out;
  }

  function efRowFrom(type, c, x, iv) {
    const own = x.cid ? c.interviews.find((i) => i.candidates.includes(x.cid)) : null;
    const use = iv || own || c.interviews.at(-1) || null;
    const raw = x.cid ? (use?.results?.[x.cid] ?? x.result) : '';
    return {
      pick: x.key, nric: x.ic, name: x.name, phone: x.phone, email: x.email,
      gender: '', edu: efEduLevel(x.education), result: x.cid ? efResult(type, raw, !!x.interview) : '', remark: '',
    };
  }

  const efEmptyRow = () => ({ pick: '', nric: '', name: '', phone: '', email: '', gender: '', edu: '', result: '', remark: '' });

  function efInitial(c, type) {
    const L = EF_LBL[type];
    const E = D.EMPLOYERS[c.employer] || {};
    const iv = c.interviews.at(-1) || null;
    const off = D.OFFICERS[c.officer] || {};
    const today = nowISO().slice(0, 10);
    const pool = efPool(c);
    const rows = c.candidates.map((x) => efRowFrom(type, c, pool.find((p) => p.key === `case:${x.id}`), iv));
    while (rows.length < 5) rows.push(efEmptyRow());
    return {
      iv: iv?.id || '', pos: c.title, company: c.employer, reg: E.reg || '', socso: c.msic ? `SOCSO-${c.msic}` : '',
      empMobile: E.phone || '', empEmail: E.email || '', ivDT: iv?.at || '',
      ivLoc: E.address ? (type === 'bat' ? `FIZIKAL - ${E.address}` : E.address) : '',
      adLink: c.vac ? `https://candidates.myfuturejobs.gov.my/jobs/${c.vac}` : '',
      rows, empName: E.person || '', empPos: E.designation || '', empDate: today, empSig: '',
      offId: D.OFFICERS[c.officer] ? c.officer : '', offName: off.name || me().name,
      offPos: off.group ? L.posOf(off) : access().roleLabel, offDate: today, offSig: '', agree: false,
    };
  }

  function efRowHtml(type, i, row, pool, ro, caseId) {
    const L = EF_LBL[type];
    const dis = ro ? ' disabled' : '';
    const opt = (v, l, sel) => `<option value="${esc(v)}"${sel ? ' selected' : ''}>${esc(l)}</option>`;
    const grpNames = [`This Case (${caseId})`, 'Jobseeker Management', 'Other Cases'];
    const groups = grpNames.map((g) => {
      const items = pool.filter((p) => p.group === g);
      return items.length ? `<optgroup label="${esc(g)}">${items.map((p) => opt(p.key, `${p.name} (${p.ic})`, p.key === row.pick)).join('')}</optgroup>` : '';
    }).join('');
    const f = (key, label, val, kind = 'text', extra = '') =>
      `<div class="field"><label class="field__label">${esc(label)}</label><input class="input" data-f="${key}" type="${kind}" value="${esc(val)}"${dis} ${extra}></div>`;
    return `<div class="efrm__row"><div class="efrm__row-head"><span class="efrm__no">${esc(L.row)} ${i + 1}</span>${ro ? '' : `<button type="button" class="link-btn" data-act="ef-del-row">${esc(L.remove)}</button>`}</div>
      <div class="field"><label class="field__label">${esc(L.pick)}</label><select class="select" data-f="pick" data-change="ef-pick"${dis}>${opt('', L.pickOpt, !row.pick)}${groups}</select></div>
      ${f('nric', L.nric, row.nric)}${f('name', L.name, row.name)}${f('phone', L.phone, row.phone, 'tel')}${f('email', L.email, row.email, 'email')}
      <div class="field"><label class="field__label">${esc(L.gender)}</label><select class="select" data-f="gender"${dis}>${opt('', '—', !row.gender)}${L.genders.map((g) => opt(g, g, g === row.gender)).join('')}</select></div>
      <div class="field"><label class="field__label">${esc(L.edu)}</label><select class="select" data-f="edu"${dis}>${opt('', L.eduOpt, !row.edu)}${EF_EDU[type].map((l, k) => opt(String(k + 1), `${k + 1}. ${l}`, String(k + 1) === row.edu)).join('')}</select></div>
      <div class="field"><label class="field__label">${esc(L.res)}</label><select class="select efrm__res" data-f="result" data-change="ef-result" data-res="${esc(row.result)}"${dis}>${opt('', '—', !row.result)}${L.results.map((r) => opt(r, r, r === row.result)).join('')}</select></div>
      ${f('remark', L.rem, row.remark, 'text', `placeholder="${esc(row.result === L.results[1] ? L.remReq : L.remOpt)}"`)}</div>`;
  }

  function efHtml(c, type, d, ro) {
    const L = EF_LBL[type];
    const canEditOfficer = role() === 'ro' || role() === 'sup';
    const canEditEmployer = role() === 'emp';
    const dis = ro ? ' disabled' : '';
    const disEmpDetails = !(canEditOfficer || canEditEmployer) || ro ? ' disabled' : '';
    const disOff = !canEditOfficer || ro ? ' disabled' : '';
    const pool = efCtx.pool;
    const opt = (v, l, sel) => `<option value="${esc(v)}"${sel ? ' selected' : ''}>${esc(l)}</option>`;
    const fld = (code, label, name, val, kind = 'text') =>
      `<div class="field"><label class="field__label" for="ef-${name}"><span class="efrm__code">${code}</span>${esc(label)}</label><input class="input" id="ef-${name}" name="${name}" type="${kind}" value="${esc(val)}"${dis}>${errSlot(name)}</div>`;
    const plain = (label, name, val, kind = 'text', lock = dis) =>
      `<div class="field"><label class="field__label" for="ef-${name}">${esc(label)}</label><input class="input" id="ef-${name}" name="${name}" type="${kind}" value="${esc(val)}"${lock}></div>`;
    const sigBox = (id, locked, aria) =>
      `<div class="field"><div class="row row--between"><span class="field__label">${esc(L.sig)}</span><button type="button" class="btn btn--ghost btn--sm" data-act="ef-sig-clear" data-id="${id}"${locked ? ' disabled' : ''}>${esc(L.clear)}</button></div>
      <canvas class="efrm__sig" id="${id}" data-locked="${locked ? 'true' : 'false'}" aria-label="${esc(aria)}"${locked ? ' aria-disabled="true"' : ''}></canvas></div>`;
    const ivs = c.interviews.length
      ? `<div class="field"><label class="field__label" for="ef-iv">${esc(L.linkIv)}</label><select class="select" id="ef-iv" name="iv" data-change="ef-iv"${dis}>${opt('', L.linkIvOpt, !d.iv)}${c.interviews.map((i) => opt(i.id, `${i.id} · ${fmtDT(i.at)} · ${i.mode} (${plural(i.candidates.length, 'candidate')})`, i.id === d.iv)).join('')}</select></div>`
      : '';
    return `<div class="efrm">${ivs}
      ${fld('A', L.A, 'pos', d.pos)}${fld('B', L.B, 'company', d.company)}${fld('C', L.C, 'reg', d.reg)}${fld('D', L.D, 'socso', d.socso)}
      ${fld('E', L.E, 'empMobile', d.empMobile, 'tel')}${fld('F', L.F, 'empEmail', d.empEmail, 'email')}${fld('G', L.G, 'ivDT', d.ivDT, 'datetime-local')}${fld('H', L.H, 'ivLoc', d.ivLoc)}${fld('I', L.I, 'adLink', d.adLink, 'url')}
      <hr class="efrm__sep"><p class="field__hint">${esc(L.hint)}</p>
      <div id="ef-rows" class="efrm__rows">${d.rows.map((r, i) => efRowHtml(type, i, r, pool, ro, c.id)).join('')}</div>${errSlot('rows')}
      ${ro ? '' : `<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn btn--ghost btn--sm" style="flex:1" data-act="ef-add-row">${esc(L.addRow)}</button>${L.add10 ? `<button type="button" class="btn btn--ghost btn--sm" style="flex:1" data-act="ef-add-10">${esc(L.add10)}</button>` : ''}</div>`}
      ${L.nota ? notice('amber', 'info', esc(L.nota)) : ''}
      <hr class="efrm__sep">
      <div class="efrm__decl"><p class="efrm__decl-title">${esc(L.empDecl)}</p><p class="field__hint">${esc(L.empNote)}</p>
        ${!canEditEmployer ? `<p class="field__hint">${esc(L.empNote)}</p>` : ''}${sigBox('ef-sig-emp', !canEditEmployer || ro, L.empDecl)}${plain(L.dName, 'empName', d.empName, 'text', disEmpDetails)}${plain(L.dPos, 'empPos', d.empPos, 'text', disEmpDetails)}${plain(L.dDate, 'empDate', d.empDate, 'date', disEmpDetails)}<div class="efrm__stamp">${esc(L.empStamp)}</div></div>
      <div class="efrm__decl"><p class="efrm__decl-title">${esc(L.offDecl)}</p>${!canEditOfficer ? `<p class="field__hint">${esc(L.offNote)}</p>` : ''}
        <div class="field"><label class="field__label" for="ef-offId">${esc(L.pickOff)}</label><select class="select" id="ef-offId" name="offId" data-change="ef-off"${disOff}>${opt('', '—', !d.offId)}${Object.entries(D.OFFICERS).map(([id, o]) => opt(id, `${o.name} (${o.group} · ${o.state})`, id === d.offId)).join('')}</select></div>
        ${sigBox('ef-sig-off', !canEditOfficer || ro, L.offDecl)}${plain(L.dName, 'offName', d.offName, 'text', disOff)}${plain(L.dPos, 'offPos', d.offPos, 'text', disOff)}${plain(L.dDate, 'offDate', d.offDate, 'date', disOff)}<div class="efrm__stamp">${esc(L.offStamp)}</div></div>
      <label class="checkbox" style="align-items:flex-start"><input type="checkbox" name="agree"${d.agree ? ' checked' : ''}${dis}><span>${esc(L.agree)}</span></label>${errSlot('agree')}</div>`;
  }

  function efInitSigs() {
    dlg.querySelectorAll('canvas.efrm__sig').forEach((cv) => {
      const r = cv.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      cv.width = Math.max(200, Math.floor(r.width * dpr));
      cv.height = Math.max(92, Math.floor(r.height * dpr));
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1f2937';
      const src = efCtx.sigs[cv.id];
      if (src) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, r.width, r.height); img.src = src; }
    });
  }

  function efOpen(c, type, data, ro = false) {
    const L = EF_LBL[type];
    efCtx = { caseId: c.id, type, ro, pool: ro ? [] : efPool(c), sigs: {} };
    const d = data || efInitial(c, type);
    efCtx.sigs['ef-sig-emp'] = d.empSig || '';
    efCtx.sigs['ef-sig-off'] = d.offSig || '';
    const stickyHead = `<header class="sheet__sticky"><div><h2 class="sheet__title" id="sheet-title">${esc(L.title)}</h2>${L.sub ? `<p class="sub">${esc(L.sub)}</p>` : ''}</div><button type="button" class="sheet__close" data-act="close-sheet" aria-label="Close">✕</button></header>`;
    const foot = ro
      ? `</div><div class="footer"><button type="button" class="btn btn--ghost" data-act="close-sheet">Close</button></div>`
      : `</div><div class="footer"><button type="button" class="btn btn--ghost" data-act="add-endorsement" data-id="${esc(c.id)}">← Back</button><button type="submit" class="btn btn--primary">${esc(L.submit)}</button></div>`;
    openSheet(`<div class="sheet__body">${efHtml(c, type, d, ro)}${foot}`, ro ? null : (fd, form) => {
      if (caseById(c.id) !== c || !canPrepareForm(c)) return fieldError(form, 'agree', 'This vacancy is no longer eligible. Open the latest case.');
      const need = [['pos', L.A], ['company', L.B], ['reg', L.C], ['empMobile', L.E], ['empEmail', L.F], ['ivDT', L.G], ['ivLoc', L.H]];
      for (const [n, label] of need) if (!String(fd.get(n) || '').trim()) return fieldError(form, n, L.req(label));
      if (!/^\S+@\S+\.\S+$/.test(String(fd.get('empEmail')).trim())) return fieldError(form, 'empEmail', L.errEmail);
      const rows = [...form.querySelectorAll('.efrm__row')].map((row) => {
        const o = {}; row.querySelectorAll('[data-f]').forEach((el) => { o[el.dataset.f] = el.value; }); return o;
      });
      const failedEl = [...form.querySelectorAll('.efrm__row')].find((row) => row.querySelector('[data-f=result]').value === L.results[1] && !row.querySelector('[data-f=remark]').value.trim())?.querySelector('[data-f=remark]');
      if (failedEl) { failedEl.setAttribute('aria-invalid', 'true'); failedEl.focus(); return fieldError(form, 'rows', L.errRem); }
      if (!fd.has('agree')) return fieldError(form, 'agree', L.errAgree);
      const g = (k) => String(fd.get(k) ?? d[k] ?? '').trim();
      if (role() === 'emp' && (!g('empName') || !g('empPos') || !efCtx.sigs['ef-sig-emp']))
        return fieldError(form, 'agree', 'Complete the employer declaration and sign before submitting.');
      if (!rows.some((row) => row.name && row.result)) return fieldError(form, 'rows', 'Record at least one candidate and interview result.');
      const data2 = {
        iv: g('iv'), pos: g('pos'), company: g('company'), reg: g('reg'), socso: g('socso'),
        empMobile: g('empMobile'), empEmail: g('empEmail'), ivDT: g('ivDT'), ivLoc: g('ivLoc'), adLink: g('adLink'),
        rows, empName: g('empName'), empPos: g('empPos'), empDate: g('empDate'), empSig: efCtx.sigs['ef-sig-emp'] || '',
        offId: g('offId'), offName: g('offName'), offPos: g('offPos'), offDate: g('offDate'), offSig: efCtx.sigs['ef-sig-off'] || '',
        agree: true, savedWithMobileSignatureRules: true,
      };
      const count = rows.filter((r) => r.nric || r.name).length;
      const prefix = `${L.short}-${nowISO().slice(0, 4)}-`;
      const nextRef = 1 + Math.max(700, ...db.cases.map((job) => job.form?.ref?.startsWith(prefix) ? Number(job.form.ref.slice(prefix.length)) || 0 : 0));
      const ref = c.form?.ref || `${prefix}${String(nextRef).padStart(5, '0')}`;
      const filled = c.filledLocally ?? hiredCount(c);
      c.form = {
        ref, type: type === 'hor' ? 'HOR (Expatriate)' : 'BAT (Foreign Worker)', kind: type,
        postsAsked: c.posts - filled, language: c.form?.language || c.language || 'English', submittedAt: nowISO(),
        status: 'Waiting for endorsement',
        justification: `${L.short} submitted through the digital form (${plural(count, 'candidate')} recorded).`,
        data: data2,
      };
      c.status = 'Waiting for endorsement';
      log(c, `Submitted ${ref} through the digital ${L.short} form`);
      save(); toast(`${L.short} endorsement submitted as ${ref}.`);
    }, { tall: true, stickyHead });
    efInitSigs();
  }

  const efRenumber = () => {
    if (!efCtx) return;
    dlg.querySelectorAll('.efrm__row').forEach((row, i) => {
      row.querySelector('.efrm__no').textContent = `${EF_LBL[efCtx.type].row} ${i + 1}`;
    });
  };

  function efSetRow(row, v) {
    const L = EF_LBL[efCtx.type];
    ['nric', 'name', 'phone', 'email', 'gender', 'edu', 'remark'].forEach((k) => { row.querySelector(`[data-f=${k}]`).value = v[k] ?? ''; });
    const res = row.querySelector('[data-f=result]');
    res.value = v.result || ''; res.dataset.res = res.value;
    row.querySelector('[data-f=remark]').placeholder = res.value === L.results[1] ? L.remReq : L.remOpt;
  }

  function efChange(t, k) {
    if (!efCtx) return;
    const c = caseById(efCtx.caseId);
    const type = efCtx.type;
    const L = EF_LBL[type];
    if (k === 'ef-pick') {
      const x = efCtx.pool.find((p) => p.key === t.value);
      const row = t.closest('.efrm__row');
      if (x) efSetRow(row, { ...efRowFrom(type, c, x, c.interviews.find((i) => i.id === dlg.querySelector('#ef-iv')?.value)), pick: x.key });
    }
    if (k === 'ef-result') {
      const row = t.closest('.efrm__row');
      t.dataset.res = t.value;
      row.querySelector('[data-f=remark]').placeholder = t.value === L.results[1] ? L.remReq : L.remOpt;
    }
    if (k === 'ef-iv') {
      const iv = c.interviews.find((i) => i.id === t.value);
      if (!iv) return;
      dlg.querySelector('#ef-ivDT').value = iv.at;
      const rows = iv.candidates.map((id) => efCtx.pool.find((p) => p.key === `case:${id}`)).filter(Boolean).map((p) => efRowFrom(type, c, p, iv));
      while (rows.length < 5) rows.push(efEmptyRow());
      dlg.querySelector('#ef-rows').innerHTML = rows.map((r, i) => efRowHtml(type, i, r, efCtx.pool, false, c.id)).join('');
    }
    if (k === 'ef-off') {
      const o = D.OFFICERS[t.value];
      if (!o) return;
      dlg.querySelector('#ef-offName').value = o.name;
      dlg.querySelector('#ef-offPos').value = L.posOf(o);
    }
  }

  let efDraw = null;
  document.addEventListener('pointerdown', (e) => {
    const cv = e.target.closest?.('canvas.efrm__sig');
    if (!cv || cv.dataset.locked === 'true') return;
    const r = cv.getBoundingClientRect();
    const ctx = cv.getContext('2d');
    efDraw = cv;
    cv.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
  });
  document.addEventListener('pointermove', (e) => {
    if (!efDraw) return;
    const r = efDraw.getBoundingClientRect();
    const ctx = efDraw.getContext('2d');
    ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
    ctx.stroke();
  });
  const efEnd = () => {
    if (!efDraw || !efCtx) { efDraw = null; return; }
    efCtx.sigs[efDraw.id] = efDraw.toDataURL('image/png');
    efDraw = null;
  };
  document.addEventListener('pointerup', efEnd);
  document.addEventListener('pointercancel', efEnd);

  const efCard = (c) => `<section class="card"><div class="card__head"><h2 class="card__title">HOR / BAT Endorsement</h2></div><p class="sub">No HOR or BAT has been submitted for this vacancy.</p>${canPrepareForm(c) ? `<button type="button" class="btn btn--primary btn--block" data-act="add-endorsement" data-id="${esc(c.id)}">Add Endorsement</button>` : ''}</section>`;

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
    const max = Math.max(0, ...db.papd.map((p) => Number(/^PAPD-\d{4}-(\d+)$/.exec(p.id)?.[1] ?? 0)));
    const id = `PAPD-2026-${String(max + 1).padStart(5, '0')}`;
    const language = c.form.language === 'Bahasa Melayu' ? 'Malay' : c.form.language;
    const rule = db.papdConfig?.exemptionRules?.find((item) => item.active && (
      item.kind === 'languageNotIn' && language && !item.value.split(',').some((value) => value.trim().toLowerCase() === language.toLowerCase())
      || item.kind === 'salaryAtLeast' && c.salary >= Number(item.value)
    ));
    const exempt = Boolean(rule);
    const rec = exempt ? null : pickFrom('rec', 'recNext');
    const lastI = c.interviews.at(-1);
    const info = EMPLOYER_INFO[c.employer] || { reg: '—', address: '—', contact: '—' };
    const at = nowISO();
    const p = {
      id, rc: c.id, hor: c.form.ref, title: c.title, employer: c.employer, hiring: c.hiring, posts: c.form.postsAsked, received: at, workingDays: 0,
      stage: exempt ? 'Exempt' : 'To recommend', rec, cert: null, exempt, rule: rule?.name || 'No exemption rule applies', language: c.form.language,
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
    'focus-phone': () => {
      const on = document.body.classList.toggle('is-focused');
      const exitBtn = document.getElementById('exit-focus-btn');
      if (exitBtn) exitBtn.hidden = !on;
      if (dlg.open) placeSheet();
    },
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
    reset: () => confirmBox({ title: 'Reset demo data?', text: 'All cases, alerts and changes go back to the starting demo data.', ok: 'Reset', ic: 'reset' }, () => { db = D.seed(); applyConfig(); save(); resetUi(); toast('Demo data reset.'); }),
    'toggle-notif': () => { db.settings.notifications = !db.settings.notifications; save(); render(); toast(`Notifications ${db.settings.notifications ? 'on' : 'off'}.`); },
    filter: (el) => { ui.filter = el.dataset.f; ui.page = 1; render(); },
    'basket-page': (el) => { ui.page = Number(el.dataset.page); render(); document.getElementById('view').scrollTop = 0; },
    'clear-basket-period': () => { ui.basketMonths = []; ui.page = 1; render(); },
    'clear-basket-facts': () => { ui.basketFacts = {}; ui.page = 1; render(); },
    'alert-filter': (el) => { ui.alertFilter = el.dataset.f; render(); },
    'read-alert': (el) => { const a = db.alerts.find((x) => x.id === el.dataset.id); if (a && !a.read) { a.read = true; save(); } },
    'read-all': () => { myAlerts().forEach((a) => { a.read = true; }); save(); render(); },
    'clear-officer': () => { ui.supOfficer = 'all'; ui.page = 1; render(); },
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
        ${sheetFoot('Apply')}`, (fd) => { ui.sort = fd.get('sort'); ui.slaOnly = fd.has('sla'); if (!papd) { ui.cat = fd.get('cat') || 'all'; ui.page = 1; } });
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
          <div class="field"><label class="field__label" for="f-edu">Education</label><select class="select" id="f-edu" name="education">${CAND_EDU.map((x) => `<option${x === 'Diploma' ? ' selected' : ''}>${x}</option>`).join('')}</select></div></div>
        <div class="field"><label class="field__label" for="f-mail">Email</label><input class="input" id="f-mail" name="email" type="email" inputmode="email"></div>
        <div class="field"><label class="field__label" for="f-oku">OKU category</label><select class="select" id="f-oku" name="oku">${OKU.map((x) => `<option>${x}</option>`).join('')}</select></div>
        <div class="field"><label class="field__label" for="f-src">Source</label><select class="select" id="f-src" name="source" data-change="cand-source">${['MYFutureJobs applicant', 'Jobseeker Management', 'Talent bank', 'Bulk upload', 'Manual entry'].map((x) => `<option>${x}</option>`).join('')}</select></div>
        <div class="field" id="cand-js" hidden><label class="field__label" for="f-js">Jobseeker</label><select class="select" id="f-js" name="js" data-change="cand-js"><option value="">Select…</option>${db.jobseekerRecords.map((j) => `<option value="${esc(j.id)}">${esc(`${j.id} · ${j.name}`)}</option>`).join('')}</select>${errSlot('js')}<p class="field__hint">Fills in the name, phone, e-mail and education from the jobseeker record.</p></div>
        ${sheetFoot('Add to list')}`, (fd, form) => {
        const ic = String(fd.get('ic') || '');
        if (!/^\d{12}$/.test(ic)) return fieldError(form, 'ic', 'Enter the 12-digit IC number.');
        if (fd.get('found') !== ic) return fieldError(form, 'ic', 'Look up this IC number first.');
        if (c.candidates.some((x) => x.ic === ic)) return fieldError(form, 'ic', 'This person is already on the candidate list.');
        const name = String(fd.get('name') || '').trim();
        if (!name) return fieldError(form, 'name', 'Enter the candidate’s name.');
        const source = fd.get('source');
        const js = source === 'Jobseeker Management' ? db.jobseekerRecords.find((j) => j.id === fd.get('js')) : null;
        if (source === 'Jobseeker Management' && !js) return fieldError(form, 'js', 'Choose a jobseeker.');
        const reg = D.REGISTERED[ic];
        const profile = reg ? (reg.complete ? 'complete' : 'incomplete') : js && fd.get('phone') && fd.get('email') ? 'complete' : 'registration';
        c.candidates.push({ id: `c${Date.now()}`, name, ic, source, education: fd.get('education'), phone: fd.get('phone'), email: fd.get('email'), oku: fd.get('oku'), profile, sentAt: null, ...(js ? { jobseekerId: js.id } : {}) });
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
        f.name.value = reg.name; f.phone.value = reg.phone; f.email.value = reg.email; f.education.value = reg.education; if (f.source.value !== 'Jobseeker Management') f.source.value = 'MYFutureJobs applicant';
        out.innerHTML = reg.complete ? notice('green', 'ok', `Found in MYFutureJobs: ${esc(reg.name)}. Profile complete.`) : notice('amber', 'info', `Found in MYFutureJobs: ${esc(reg.name)}. Some details are missing, so an “update your information” notice will be sent.`);
      } else {
        if (f.source.value !== 'Jobseeker Management') { f.name.value = ''; f.phone.value = ''; f.email.value = ''; f.source.value = 'Manual entry'; }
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
      openSheet(`${sheetHead(i.proof ? 'Replace interview proof' : 'Upload interview proof', `Interview on ${esc(fmtDT(i.at))}. Upload the attendance sheet or a photo.`)}${proofField()}${sheetFoot('Upload')}`, (fd, form) => {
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
      openSheet(`${sheetHead('Record interview results', role() === 'emp' ? `Interview on ${esc(fmtDT(i.at))}. Choose Hired or Rejected for each candidate.` : `Interview on ${esc(fmtDT(i.at))}. Recorded on the employer’s behalf after the reminder.`)}${rows}${errSlot('results')}
        ${i.proof ? '' : proofField(true)}${sheetFoot('Save results')}`, (fd, form) => {
        if (i.candidates.some((id) => !fd.get(`r_${id}`))) { const err = form.querySelector('[data-for="results"]'); err.textContent = 'Choose Hired or Rejected for every candidate.'; err.hidden = false; return false; }
        const file = fd.get('proof');
        if (file && file.size) { const err = checkProof(file); if (err) return fieldError(form, 'proof', err); i.proof = file.name; }
        i.candidates.forEach((id) => { const res = fd.get(`r_${id}`); i.results[id] = res; c.candidates.find((y) => y.id === id).result = res; });
        i.resultsBy = role() === 'emp' ? me().name : `${me().name} (on the employer’s behalf)`;
        const hired = hiredCount(c);
        log(c, role() === 'emp' ? `The employer recorded the interview results: ${hired} hired` : `Recorded interview results on the employer’s behalf: ${hired} hired`);
        if (role() === 'emp' && D.USERS.some((u) => u.id === c.officer)) addAlert(c.officer, 'recruitment', 'case', 'The employer recorded interview results', `${c.id} · ${c.title} · ${hired} hired`, `#/case/${c.id}/interviews`, 'Cases');
        // SRS-RC-007 eligibility check, then SRS-RC-009 closure.
        if (hired >= c.posts) {
          c.status = 'Closed'; c.closed = { reason: 'All posts filled', date: nowISO(), filled: hired };
          c.activity.unshift({ at: nowISO(), by: 'System', text: `Closed: all posts filled locally (${hired} of ${c.posts}). No HOR or BAT needed.` });
          toast('Results saved. All posts are filled, so the case is closed.');
        } else if (!reportType(c)) {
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
      if (!canEndorseRecruitmentForm(c)) return;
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
      if (!canEndorseRecruitmentForm(c) || !hasEndorsementChecks(c) || requiresOfficerSignature(c)) return;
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
    'add-endorsement': (el) => {
      const c = caseById(el.dataset.id);
      if (!canPrepareForm(c)) return;
      efOpen(c, reportType(c), c.form?.data);
    },
    'ef-view': (el) => {
      const c = caseById(el.dataset.id);
      if (canOpenCase(c) && c.form) showEndorsedForm(c);
    },
    'ef-add-row': () => {
      if (!efCtx) return;
      const box = dlg.querySelector('#ef-rows');
      const idx = box.querySelectorAll('.efrm__row').length;
      box.insertAdjacentHTML('beforeend', efRowHtml(efCtx.type, idx, efEmptyRow(), efCtx.pool, false, efCtx.caseId));
    },
    'ef-add-10': () => {
      if (!efCtx) return;
      const box = dlg.querySelector('#ef-rows');
      const start = box.querySelectorAll('.efrm__row').length;
      let html = '';
      for (let i = 0; i < 10; i++) html += efRowHtml(efCtx.type, start + i, efEmptyRow(), efCtx.pool, false, efCtx.caseId);
      box.insertAdjacentHTML('beforeend', html);
    },
    'ef-del-row': (el) => {
      const box = dlg.querySelector('#ef-rows');
      if (box.querySelectorAll('.efrm__row').length <= 1) return;
      el.closest('.efrm__row')?.remove();
      efRenumber();
    },
    'ef-sig-clear': (el) => {
      const cv = dlg.querySelector(`#${el.dataset.id}`);
      if (!cv || cv.dataset.locked === 'true') return;
      const r = cv.getBoundingClientRect();
      cv.getContext('2d').clearRect(0, 0, r.width, r.height);
      if (efCtx) efCtx.sigs[el.dataset.id] = '';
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
      const p = papdById(el.dataset.id);
      if (!canCertify(p)) return;
      const r = p.recommendation;
      const max = Math.min(r.number, recommendationLimit(p));
      openSheet(`${sheetHead('Certify', `${esc(r.status)} ${r.number} of ${plural(p.posts, 'post')} by ${esc(papdOfficer(r.by).name)}`)}
        <label class="option"><input type="radio" name="result" value="Supported" data-change="cert-result"><span><span class="option__name" style="display:block">Supported</span><span class="option__meta">${r.number ? 'An approval letter is issued' : 'Agrees with not recommending: a rejection letter is issued'}</span></span></label>
        <label class="option"><input type="radio" name="result" value="Not supported" data-change="cert-result"><span><span class="option__name" style="display:block">Not supported</span><span class="option__meta">A rejection letter is issued</span></span></label>${errSlot('result')}
        ${max ? inp('approved', 'Positions to Approve', max, 'number', `min="1" max="${max}" step="1" inputmode="numeric"`) : ''}
        <div class="field"><label class="field__label" for="f-comments">Decision comments</label><textarea class="textarea" id="f-comments" name="comments" maxlength="1000"></textarea>${errSlot('comments')}<p class="field__hint">Required, up to 1,000 characters.</p></div>
        <div id="cert-note">${notice('amber', 'info', 'The system issues the letter with a QR code and notifies the employer. The decision cannot be changed.')}</div>
        ${sheetFoot('Certify and issue letter')}`, (fd, form) => {
        const result = fd.get('result');
        if (!result) { const e = form.querySelector('[data-for="result"]'); e.textContent = 'Choose supported or not supported.'; e.hidden = false; return false; }
        const comments = String(fd.get('comments') || '').trim();
        if (!comments) return fieldError(form, 'comments', 'Enter your decision comments.');
        if (papdById(p.id) !== p || !canCertify(p)) return fieldError(form, 'comments', 'This case changed. Close the form and reopen the latest record.');
        if (p.hiring === 'Foreign worker' && p.advertisingVerification && !fwReady(p)) return fieldError(form, 'comments', 'The advertising verification must be approved.');
        const supported = result === 'Supported' && r.number > 0;
        const approved = supported ? fd.get('approved') : 0;
        if (supported && (!integerCount(approved) || Number(approved) < 1 || Number(approved) > max))
          return fieldError(form, max ? 'approved' : 'comments', `Approve no more than the ${plural(max, 'available position')}.`);
        certify(p, result, comments, Number(approved));
      });
    },
    'download-letter': (el) => downloadLetter(papdById(el.dataset.id)),
    'download-report': () => downloadReport(),
  };

  function currentReview(p, form) {
    if (canEditPapdReview(p) && papdById(p.id) === p) return true;
    return fieldError(form, 'review', 'This case changed. Close the form and open the latest record.');
  }

  function assignCertification(p, at) {
    if (p.stage !== 'To recommend') return;
    const cert = pickFrom('cert', 'certNext', p.rec);
    p.cert = cert;
    p.stage = 'To certify';
    p.stages.push({ stage: 'Recommended', at, officer: me().name });
    if (D.USERS.some((user) => user.id === cert)) addAlert(cert, 'papd', 'form', 'Case waiting for your certification',
      `${p.id} · ${p.title}`, `#/papd/${p.id}/decision`, 'PAPD');
  }

  function savePapdRecommendation(p, status, number, comments) {
    const at = nowISO();
    p.recommendation = { status: status === 'Not recommended' ? status : number < p.posts ? 'Recommended with fewer posts' : 'Recommended',
      number, comments, by: session.user, at };
    delete p.endorsementReview;
    assignCertification(p, at);
    p.history.unshift({ at, by: me().name, text: `Recommendation submitted: ${p.recommendation.status} · ${plural(number, 'position')}.` });
    save();
    go(`#/papd/${encodeURIComponent(p.id)}/decision`);
    toast('Recommendation saved.');
  }

  Object.assign(ACTIONS, {
    'papd-form': (el) => {
      const p = papdById(el.dataset.id);
      const c = p && linkedPapdForm(p);
      if (!p || !canOpenPapd(p) || !c) return;
      showEndorsedForm(c);
    },
    'papd-verification': (el) => {
      const p = papdById(el.dataset.id);
      if (!canEditPapdReview(p) || p.hiring !== 'Foreign worker') return;
      const saved = p.advertisingVerification;
      const counts = saved?.counts || fwDefaultCounts(p);
      const items = FW_CHECKS.map((label, index) => selectField(`check-${index}`, label,
        [['', 'Select status…'], 'Valid', 'Invalid'], saved?.checks?.[index] || '')).join('');
      openSheet(`${sheetHead('Advertising Verification', p.id)}${errSlot('review')}
        ${FW_COUNT_FIELDS.map(([key, label]) => inp(key, label, counts[key], 'number', 'min="0" step="1" inputmode="numeric"')).join('')}
        ${items}${selectField('status', 'Advertising Verification Status', [['', 'Select status…'], 'Approved', 'Returned', 'Rejected'], saved?.status || '')}
        ${sheetFoot('Save Verification')}`, (fd, form) => {
        if (!currentReview(p, form)) return false;
        const next = {};
        for (const [key] of FW_COUNT_FIELDS) {
          const value = fd.get(key);
          if (!integerCount(value)) return fieldError(form, key, 'Enter a whole number of zero or more.');
          next[key] = Number(value);
        }
        if (!fwCountsValid(p, next)) return fieldError(form, 'successful', 'Interviewed cannot exceed applicants. Successful cannot exceed interviewed or vacancies.');
        const checks = FW_CHECKS.map((_, index) => fd.get(`check-${index}`));
        const missing = checks.findIndex((value) => !['Valid', 'Invalid'].includes(value));
        if (missing !== -1) return fieldError(form, `check-${missing}`, 'Choose Valid or Invalid.');
        const status = fd.get('status');
        if (!['Approved', 'Returned', 'Rejected'].includes(status)) return fieldError(form, 'status', 'Choose a verification status.');
        const at = nowISO();
        p.advertisingVerification = { checks, counts: next, status, by: session.user, at };
        p.history.unshift({ at, by: me().name, text: `Advertising verification saved: ${status}.` });
        save(); toast('Advertising verification saved.');
      }, { tall: true });
    },
    'papd-assessment': (el) => {
      const p = papdById(el.dataset.id);
      if (!canEditPapdReview(p) || p.hiring !== 'Expatriate') return;
      const a = p.expatAssessment;
      const language = a?.language ?? p.language ?? '';
      const languages = [...new Set(['Bahasa Melayu', 'English', 'Mandarin', 'Tamil', 'Japanese', 'Korean', 'Other', language])].filter(Boolean);
      const result = expatResult(a?.scores);
      openSheet(`${sheetHead('Indicators and Assessment', p.id)}${errSlot('review')}
        ${selectField('language', 'Language', [['', 'Select language…'], ...languages], language)}
        ${selectField('project', 'Government Project', [['', 'Select…'], 'Yes', 'No'], a?.governmentProject || '')}
        ${EXPAT_SCORES.map(([label, weight], index) => inp(`score-${index}`, `${label} (out of ${weight})`, a?.scores?.[index] ?? '', 'number',
          `min="0" max="${weight}" step="1" inputmode="numeric" data-input="expat-score"`)).join('')}
        <p id="expat-score-total" class="sub" aria-live="polite">${result ? `${result.total} / 100 · ${result.label}` : 'Enter all six scores.'}</p>
        ${sheetFoot('Save Assessment')}`, (fd, form) => {
        if (!currentReview(p, form)) return false;
        const scores = [];
        for (const [index, [, max]] of EXPAT_SCORES.entries()) {
          const value = fd.get(`score-${index}`);
          if (!integerCount(value) || Number(value) > max) return fieldError(form, `score-${index}`, `Enter a whole number from 0 to ${max}.`);
          scores.push(Number(value));
        }
        const at = nowISO();
        p.expatAssessment = { language: fd.get('language'), governmentProject: fd.get('project'), scores, by: session.user, at };
        delete p.endorsementReview;
        p.history.unshift({ at, by: me().name, text: `Assessment saved: ${expatResult(scores).total} / 100.` });
        save(); toast('Assessment saved.');
      }, { tall: true });
    },
    'papd-review-recommend': (el) => {
      const p = papdById(el.dataset.id);
      if (!canEditPapdReview(p)) return;
      const expat = p.hiring === 'Expatriate';
      if (expat ? !expatResult(p.expatAssessment?.scores) : !fwReady(p)) return;
      const rec = p.recommendation;
      const selected = rec ? rec.status === 'Not recommended' ? 'Not recommended' : 'Recommended' : '';
      const limit = recommendationLimit(p);
      openSheet(`${sheetHead('Recommendation', p.id)}${errSlot('review')}
        ${selectField('status', 'Recommendation Status', [['', 'Select status…'], 'Recommended', ['Not recommended', 'Not Recommended']], selected)}
        ${expat ? '' : inp('number', 'Number of Positions Recommended', rec?.number ?? limit, 'number', `min="0" max="${limit}" step="1"`)}
        <div class="field"><label class="field__label" for="review-remarks">Recommending Officer’s Remarks</label><textarea class="textarea" id="review-remarks" name="comments" maxlength="1000">${esc(rec?.comments)}</textarea>${errSlot('comments')}</div>
        ${sheetFoot('Submit Recommendation')}`, (fd, form) => {
        if (!currentReview(p, form)) return false;
        const status = fd.get('status');
        if (!['Recommended', 'Not recommended'].includes(status)) return fieldError(form, 'status', 'Choose a recommendation.');
        const comments = String(fd.get('comments') || '').trim();
        if (!comments) return fieldError(form, 'comments', 'Enter your remarks.');
        const value = status === 'Not recommended' ? 0 : expat ? (rec?.number || limit) : fd.get('number');
        if (!integerCount(value) || Number(value) > limit || (status === 'Recommended' && !Number(value)))
          return fieldError(form, expat ? 'status' : 'number', `Enter a recommendation within the ${plural(limit, 'unfilled position')}.`);
        savePapdRecommendation(p, status, Number(value), comments);
      });
    },
    'papd-review-endorse': (el) => {
      const p = papdById(el.dataset.id);
      if (!canEditPapdReview(p) || !p.recommendation || (p.hiring === 'Expatriate' ? !expatResult(p.expatAssessment?.scores) : !fwReady(p))) return;
      const limit = recommendationLimit(p);
      const rec = p.recommendation;
      const notRecommended = rec.status === 'Not recommended';
      openSheet(`${sheetHead('Endorsement', p.id)}${errSlot('review')}
        ${selectField('status', 'Endorsement Status', [['', 'Select status…'], 'Supported', 'Not Supported'], p.endorsementReview?.status || '')}
        ${inp('number', 'Number of Positions Recommended', rec.number, 'number', `min="0" max="${limit}" step="1"${notRecommended ? ' disabled' : ''}`)}
        ${sheetFoot('Submit Endorsement')}`, (fd, form) => {
        if (!currentReview(p, form)) return false;
        const status = fd.get('status');
        if (!['Supported', 'Not Supported'].includes(status)) return fieldError(form, 'status', 'Choose an endorsement status.');
        const value = notRecommended ? 0 : fd.get('number');
        if (!integerCount(value) || Number(value) > limit || (!notRecommended && !Number(value)))
          return fieldError(form, 'number', `Enter a whole number within the ${plural(limit, 'unfilled position')}.`);
        const number = Number(value);
        if (status === 'Supported' && !number) return fieldError(form, 'status', 'Supported requires at least one recommended position.');
        const at = nowISO();
        if (number !== rec.number) Object.assign(rec, { number, status: number < p.posts ? 'Recommended with fewer posts' : 'Recommended', at });
        p.endorsementReview = { status, number: status === 'Supported' ? number : 0, by: session.user, at };
        p.history.unshift({ at, by: me().name, text: `Endorsement submitted for PAPD Admin review: ${status}.` });
        addAlert('farah', 'papd', 'form', 'Endorsement submitted for review', `${p.id} · ${p.title}`, `#/papd/${p.id}/decision`, 'PAPD');
        save(); toast('Endorsement submitted for PAPD Admin review.');
      });
    },
  });

  // ---------- Version 2 actions ----------
  const rkById = (id) => db.referrals.find((x) => x.id === id);
  const intById = (id) => db.interventions.find((x) => x.id === id);
  const rkLog = (x, text) => x.activity.unshift({ at: nowISO(), by: me().name, text });
  const inp = (name, label, value = '', type = 'text', extra = '') => `<div class="field"><label class="field__label" for="f-${name}">${label}</label><input class="input" id="f-${name}" name="${name}" type="${type}" value="${esc(value)}" ${extra}>${errSlot(name)}</div>`;
  Object.assign(ACTIONS, {
    'clear-cat': () => { ui.cat = 'all'; ui.page = 1; render(); },
    'basket-csv': () => {
      const rows = [['Case', 'Vacancy', 'Employer', 'Category', 'Salary (RM)', 'Officer', 'Status', 'Received', 'Ageing (working days)', 'SLA', 'Past SLA', 'Posts requested', 'Posts filled locally', 'Candidates sent'],
        ...(ui.basketRows || []).map((c) => [c.id, c.title, c.employer, c.category, c.salary, officer(c.officer).name, c.status, fmtDate(c.received), c.ageing, slaOf(c), pastSla(c) ? 'Yes' : 'No', c.posts, filledOf(c), sentOf(c)])];
      download('work-basket.csv', 'text/csv', `﻿${csvOf(rows)}`); toast('Work basket downloaded.');
    },
    'rec-report-csv': () => {
      const meta = [['Case', 'Post', 'Employer', 'State', 'Recruitment', 'Officer', 'Category', 'Status', 'Posts requested', 'Posts filled']];
      for (const c of ui.reportRows || []) meta.push([c.id, c.title, c.employer, c.state, c.group, officer(c.officer).name,
        c.category, c.status, c.posts, filledOf(c)]);
      download('recruitment-report.csv', 'text/csv', csvOf(meta));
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
      openSheet(`${sheetHead('Propose closure', `${esc(x.name)}. ${rkAccess() === 'state' ? 'You can then approve or return it under Closure review.' : 'Your supervisor reviews it, and the record is locked until then.'}`)}
        <div class="field"><label class="field__label" for="f-reason">Closure reason</label><select class="select" id="f-reason" name="reason">${RK.CLOSURE_REASONS.map((r) => `<option>${esc(r)}</option>`).join('')}</select>${errSlot('reason')}</div>
        <div class="field"><label class="field__label" for="f-just">Justification and evidence</label><textarea class="textarea" id="f-just" name="just" maxlength="500"></textarea>${errSlot('just')}</div>
        ${sheetFoot('Propose closure')}`, (fd, form) => {
        const reason = fd.get('reason'); const just = String(fd.get('just') || '').trim();
        if (reason === RK.CLOSURE_REASONS[0] && !rkPlaced(x)) return fieldError(form, 'reason', 'Confirm the return to work (start date, employer and position) before closing for employment.');
        if (just.length < 5) return fieldError(form, 'just', 'Explain why the referral can be closed.');
        x.status = 'Pending closure';
        x.closure = { reason, justification: just, proposedAt: nowISO(), proposedBy: me().name };
        rkLog(x, 'Proposed case closure');
        if (session.user !== 'rosnah') addAlert('rosnah', 'recruitment', 'form', 'Special referral closure to review', `${x.id} · ${x.name}`, `#/referral/${x.id}/closure`, 'Cases');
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
        ${cvField(x)}${sheetFoot(x ? 'Save Changes' : 'Save Candidate')}`, async (fd, form) => {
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
        const upload = fd.get('cv');
        if (upload?.size) {
          const error = cvFileError(upload);
          if (error) return fieldError(form, 'cv', error);
          try { rec.cv = await retainCv(upload); } catch { return fieldError(form, 'cv', 'The file could not be saved on this device.'); }
          if (!form.isConnected || (x && !db.jobseekerRecords.includes(x))) return false;
        }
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

  // ---------- Report Card V2.5 case features: job orders, notes, profile referral, interview action and closing ----------
  const options = (list, value) => list.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(l)}</option>`; }).join('');
  const selectField = (name, label, list, value, extra = '') => `<div class="field"><label class="field__label" for="f-${name}">${label}</label><select class="select" id="f-${name}" name="${name}" ${extra}>${options(list, value)}</select>${errSlot(name)}</div>`;
  /** Fields shared by Add Job Order and Edit Job Order. */
  function jobOrderFields(c) {
    const employers = [...new Set([...Object.keys(D.EMPLOYERS), ...(c ? [c.employer] : [])])];
    return `${selectField('employer', 'Employer', [...(c ? [] : [['', 'Select an employer…']]), ...employers], c?.employer ?? '')}
      ${inp('title', 'Job title', c?.title ?? '', 'text', 'maxlength="120" autocomplete="off"')}
      <div class="grid-2">${selectField('category', 'Category', CATEGORIES, c?.category ?? 'Normal')}${selectField('hiring', 'Hiring type', HIRING_TYPES, c?.hiring ?? 'None')}</div>
      <div class="grid-2">${inp('salary', 'Salary (RM)', c?.salary ?? '', 'number', 'min="0" step="0.01" inputmode="decimal"')}${inp('posts', 'Posts requested', c?.posts ?? 1, 'number', 'min="1" step="1" inputmode="numeric"')}</div>
      ${selectField('state', 'Job location state', [...new Set([...JOB_STATES, ...(c ? [c.state] : [])])], c?.state ?? 'Selangor')}
      ${selectField('employment', 'Employment Type', [['', 'Select…'], 'Full-time', 'Part-time', 'Contract', 'Temporary'], c?.employmentType || '')}
      ${selectField('qualification', 'Required Education', [['', 'Select…'], ...CAND_EDU], c?.qualification || '')}
      ${inp('experience', 'Experience required (years)', c?.experienceYears ?? '', 'number', 'min="0" step="1"')}
      ${inp('skills', 'Required Skills (comma-separated)', c?.skills?.join(', ') || '', 'text', 'maxlength="250"')}
      <div class="field"><label class="field__label" for="job-description">Job Description</label><textarea class="textarea" id="job-description" name="jobDescription" maxlength="2400">${esc(c?.jobDescription)}</textarea></div>`;
  }
  /** Checks the shared fields; returns the values, or false after showing the first error. */
  function readJobOrder(fd, form) {
    const v = (k) => String(fd.get(k) || '').trim();
    if (!v('employer')) return fieldError(form, 'employer', 'Choose an employer.');
    if (!v('title')) return fieldError(form, 'title', 'Enter a job title.');
    const salary = Number(v('salary'));
    if (!v('salary') || !(salary >= 0)) return fieldError(form, 'salary', 'Enter a valid salary.');
    const posts = Number(v('posts'));
    if (!Number.isInteger(posts) || posts < 1) return fieldError(form, 'posts', 'Enter at least one post.');
    if (v('experience') && !integerCount(v('experience'))) return fieldError(form, 'experience', 'Enter a whole number of years.');
    return { employer: v('employer'), title: v('title'), category: v('category'), hiring: v('category') === 'PAPD' ? v('hiring') : 'None',
      salary, posts, state: v('state'), msic: msicOf(v('employer')), employmentType: v('employment'), qualification: v('qualification'),
      experienceYears: v('experience') ? Number(v('experience')) : undefined,
      skills: [...new Set(v('skills').split(',').map((skill) => skill.trim()).filter(Boolean))], jobDescription: v('jobDescription') };
  }

  Object.assign(ACTIONS, {
    'job-order': () => {
      if (!['ro', 'sup'].includes(role())) return;
      const me1 = role() === 'ro' ? session.user : supOfficers().find((k) => !officer(k).leave);
      const officers = supOfficers().map((k) => { const o = officer(k); return [k, `${o.name} · ${o.group}${o.leave ? ' · on leave' : ` · ${openLoad(k)} open`}`]; });
      openSheet(`${sheetHead('Add Job Order', 'Create a Job Order and add it to the Work Basket.')}${jobOrderFields(null)}
        ${selectField('officer', 'Assigned officer', officers, me1)}${sheetFoot('Add Job Order')}`, (fd, form) => {
        const j = readJobOrder(fd, form);
        if (!j) return false;
        const k = fd.get('officer'); const o = officer(k);
        if (o.leave) return fieldError(form, 'officer', `${o.name} is on leave. Choose another officer.`);
        const num = (re, s) => Number(re.exec(s)?.[1] ?? 0);
        const at = nowISO();
        const id = `RC-2026-${String(Math.max(0, ...db.cases.map((c) => num(/^RC-\d{4}-(\d+)$/, c.id))) + 1).padStart(6, '0')}`;
        const vac = `VAC-${String(Math.max(0, ...db.cases.map((c) => num(/^VAC-(\d+)$/, c.vac))) + 1).padStart(5, '0')}`;
        db.cases.unshift({
          id, vac, ...j, group: o.group, officer: k, assignment: 'Round robin', assignedAt: at, received: at, ageing: 0, status: 'New',
          contact: null, firstSent: null, finalSent: null, candidates: [], interviews: [],
          activity: [{ at, by: me().name, text: `Job Order added to the Work Basket and assigned to ${o.name}.` }],
        });
        if (k !== session.user && D.USERS.some((u) => u.id === k)) addAlert(k, 'recruitment', 'case', 'New Job Order assigned to you', `${id} · ${j.title}`, `#/case/${id}`, 'Cases');
        save(); go(`#/case/${encodeURIComponent(id)}`); toast(`${id} added to the Work Basket.`);
      });
    },
    'edit-job-order': (el) => {
      const c = caseById(el.dataset.id);
      if (!isHandling(c) || !isOpen(c)) return;
      openSheet(`${sheetHead(`Edit Job Order · ${c.id}`, 'Changes are saved to this demo case and recorded in its activity log.')}${jobOrderFields(c)}${sheetFoot('Save Job Order')}`, (fd, form) => {
        const j = readJobOrder(fd, form);
        if (!j) return false;
        Object.assign(c, j);
        log(c, 'Job Order details edited.');
        save(); toast('Job Order saved.');
      });
    },
    'case-note': (el) => {
      const c = caseById(el.dataset.id);
      if (!isHandling(c)) return;
      openSheet(`${sheetHead('Add Case Note', esc(`${c.id} · ${c.title}`))}
        <div class="field"><label class="field__label" for="f-note">Case note</label><textarea class="textarea" id="f-note" name="note" maxlength="500"></textarea>${errSlot('note')}<p class="field__hint">Added to the case activity log, up to 500 characters.</p></div>
        ${sheetFoot('＋ Add Note')}`, (fd, form) => {
        const note = String(fd.get('note') || '').trim();
        if (!note) return fieldError(form, 'note', 'Enter a case note.');
        log(c, `Case note: ${note}`);
        save(); toast('Note added.');
      });
    },
    'send-resume': (el) => {
      const c = caseById(el.dataset.id);
      if (!isHandling(c) || !isOpen(c) || c.status === 'New') return;
      const choices = db.jobseekerRecords.filter((j) => !alreadyReferred(c, j));
      openSheet(`${sheetHead('Send Resume', 'Pick a candidate from Jobseeker Management to send to this job order.')}
        <div class="field"><label class="field__label" for="f-jo">Job order</label><input class="input" id="f-jo" value="${esc(`${c.id} · ${c.title}`)}" readonly></div>
        ${selectField('referralEducation', 'Education Level', [['', 'All education levels'], ...[...new Set(choices.map((j) => j.education).filter(Boolean))].sort()], '', 'data-change="referral-education"')}
        ${selectField('candidate', 'Select candidate', [['', 'Select…'], ...choices.map((j) => [j.id, `${j.name} · ${j.education} · ${j.source}`])], '')}
        <div class="grid-2">${selectField('method', 'Referral method', ['Resume submission'], 'Resume submission')}<div class="field"><label class="field__label" for="f-initial">Initial status</label><input class="input" id="f-initial" value="In process" readonly></div></div>
        <div class="field"><label class="field__label" for="f-note">Referral note</label><textarea class="textarea" id="f-note" name="note" maxlength="500" placeholder="Profile summary and what the employer needs…"></textarea><p class="field__hint">Up to 500 characters.</p></div>
        ${sheetFoot('Send Profile')}`, (fd, form) => {
        const j = choices.find((x) => x.id === fd.get('candidate'));
        if (!j || alreadyReferred(c, j) || (fd.get('referralEducation') && j.education !== fd.get('referralEducation'))) return fieldError(form, 'candidate', 'Choose an eligible candidate from the filtered list.');
        const at = nowISO();
        const fields = { sentAt: at, referralStatus: 'In process', referralMethod: fd.get('method'), referralNote: String(fd.get('note') || '').trim() || undefined, jobseekerId: j.id };
        // Someone already on the candidate list but not yet sent is updated, not added twice.
        const listed = c.candidates.find((x) => x.jobseekerId === j.id || registrationIdentity(x, j));
        if (listed) Object.assign(listed, fields);
        else c.candidates.push({ id: `js${Date.now()}`, name: j.name, ic: '000000000000', source: 'Jobseeker Management', education: j.education, phone: j.phone, email: j.email, profile: j.phone && j.email ? 'complete' : 'incomplete', ...fields });
        c.firstSent ||= at; c.finalSent = at;
        log(c, `Sent the resume of ${j.name} to the employer`);
        save(); toast(`Resume of ${j.name} sent.`);
      });
    },
    'referral-result': (el) => {
      const c = caseById(el.dataset.id); const x = c.candidates.find((y) => y.id === el.dataset.cand);
      if (!isHandling(c) || !isOpen(c) || !x) return;
      const cur = referralOutcome(x);
      openSheet(`${sheetHead('Update Status and Placement Proof', esc(x.name))}
        ${selectField('status', 'Result', ['In process', 'Successful', 'Unsuccessful'], cur, 'data-change="referral-status"')}
        <div class="field" id="placement-proof"${cur === 'Successful' ? '' : ' hidden'}><label class="field__label" for="f-proof">Proof of placement (optional)</label>
          <input class="input" id="f-proof" name="proof" type="file" accept=".pdf,.jpg,.jpeg,.png">${errSlot('proof')}<p class="field__hint">PDF or image. The demo records the file name only; nothing is uploaded.</p></div>
        ${sheetFoot('Save Result')}`, (fd) => {
        const status = fd.get('status'); const file = fd.get('proof');
        x.referralStatus = status;
        x.placementProof = status === 'Successful' ? (file && file.size ? file.name : x.placementProof) : undefined;
        log(c, `${x.name}: ${status}`);
        save(); toast('Result saved.');
      });
    },
    'interview-action': (el) => {
      const c = caseById(el.dataset.id);
      if (!isHandling(c) || !isOpen(c)) return;
      const a = c.interviewAction || {};
      openSheet(`${sheetHead('Interview Action', esc(c.id))}
        ${inp('date', 'Interview date', a.date || '', 'date')}
        ${selectField('type', 'Interview type', [['', 'Select…'], 'PERKESO', 'Employer', 'Self'], a.type || '')}
        <div class="grid-2">${inp('called', 'Candidates called', a.called ?? 0, 'number', 'min="0" max="999" inputmode="numeric"')}${inp('attended', 'Interview attendance', a.attended ?? 0, 'number', 'min="0" max="999" inputmode="numeric"')}</div>
        ${sheetFoot('Save Schedule')}`, (fd, form) => {
        const date = fd.get('date'); const type = fd.get('type'); const called = Number(fd.get('called')); const attended = Number(fd.get('attended'));
        if (!date) return fieldError(form, 'date', 'Choose the interview date.');
        if (!type) return fieldError(form, 'type', 'Choose the interview type.');
        if (!Number.isInteger(called) || called < 0) return fieldError(form, 'called', 'Enter 0 or more.');
        if (!Number.isInteger(attended) || attended < 0) return fieldError(form, 'attended', 'Enter 0 or more.');
        if (attended > called) return fieldError(form, 'attended', 'Attendance cannot be more than the number of candidates called.');
        c.interviewAction = { date, type, called, attended };
        log(c, `Interview action: ${type} on ${fmtDate(date)}, ${called} called, ${attended} attended`);
        save(); toast('Interview action saved.');
      });
    },
    'close-job-order': (el) => {
      const c = caseById(el.dataset.id);
      if (!isHandling(c) || !isOpen(c)) return;
      if (c.category === 'PAPD' && !c.candidates.some((x) => x.sentAt)) return;
      openSheet(`${sheetHead(`Close Job Order · ${c.id}`, esc(c.title))}
        ${selectField('decision', 'Case outcome', ['With offer', 'Without offer'], 'With offer')}
        ${inp('filled', 'Posts filled locally', filledOf(c), 'number', `min="0" max="${c.posts}" step="1" inputmode="numeric"`)}<p class="field__hint" style="margin-block-start:-4px">Between 0 and ${c.posts}.</p>
        <div class="field"><label class="field__label" for="f-note">Closure note (optional)</label><textarea class="textarea" id="f-note" name="note" maxlength="500"></textarea><p class="field__hint">Up to 500 characters.</p></div>
        ${sheetFoot('Confirm Closure')}`, (fd, form) => {
        const filled = Number(fd.get('filled'));
        if (!Number.isInteger(filled) || filled < 0 || filled > c.posts) return fieldError(form, 'filled', `Enter a number from 0 to ${c.posts}.`);
        const decision = String(fd.get('decision')).toLowerCase(); const note = String(fd.get('note') || '').trim();
        c.status = 'Closed'; c.filledLocally = filled;
        c.closed = { reason: `Closed ${decision}${note ? `: ${note}` : ''}`, date: nowISO(), filled };
        log(c, `Job Order closed ${decision}${note ? ` — ${note}` : ''}.`);
        save(); toast('Job Order closed.');
      });
    },
    'case-reassign': (el) => {
      const c = caseById(el.dataset.id);
      if (role() !== 'sup' || !canOpenCase(c) || !isOpen(c)) return;
      ui.selected = new Set([c.id]);
      ACTIONS.reassign();
    },
    'cand-view': (el) => {
      const c = caseById(el.dataset.case); const x = c?.candidates.find((y) => y.id === el.dataset.id);
      if (!x || !canOpenCase(c)) return;
      const edit = isHandling(c) && isOpen(c);
      const res = x.result || (x.interview ? 'Interview set' : x.sentAt ? 'Sent to employer' : 'Not sent');
      openSheet(`${sheetHead(x.name, 'Candidate')}<div class="details">
          ${detail('IC number', x.ic)}${detail('Phone', x.phone)}${detail('E-mail', x.email, true)}${detail('OKU category', x.oku || 'None')}${detail('Education level', x.education)}
          ${detail('Candidate source', x.source)}${detail('Profile complete', x.profile === 'complete' ? 'Yes' : 'No')}${detail('Candidate file', x.file || '—')}${detail('Interview status', res)}
          ${detail('Date sent to employer', x.sentAt ? fmtDT(x.sentAt) : '—', true)}${x.profile === 'registration' ? detail('Registration link', 'Sent – not yet registered', true) : ''}</div></div>
        <div class="footer"><button type="button" class="btn btn--ghost" data-act="close-sheet">Close</button>${edit ? `<button type="button" class="btn btn--primary" data-act="cand-edit" data-case="${esc(c.id)}" data-id="${esc(x.id)}">Edit Candidate</button>` : ''}</div>`, null);
    },
    'cand-edit': (el) => {
      const c = caseById(el.dataset.case); const x = c?.candidates.find((y) => y.id === el.dataset.id);
      if (!x || !isHandling(c) || !isOpen(c)) return;
      openSheet(`${sheetHead(`Edit ${x.name}`, esc(`${c.title} · ${c.id}`))}
        ${inp('ic', 'IC number', x.ic, 'text', 'readonly')}
        ${inp('name', 'Full name', x.name, 'text', 'maxlength="150" autocomplete="off"')}
        <div class="grid-2">${inp('phone', 'Phone number', x.phone || '', 'tel', 'maxlength="15" inputmode="tel"')}${inp('email', 'E-mail', x.email || '', 'email', 'maxlength="100" inputmode="email"')}</div>
        <div class="grid-2">${selectField('education', 'Education level', [...new Set([...CAND_EDU, x.education])], x.education)}${selectField('oku', 'OKU category', OKU, x.oku || 'None')}</div>
        ${cvField(x)}${sheetFoot('Save Changes')}`, async (fd, form) => {
        const v = (k) => String(fd.get(k) || '').trim();
        if (!v('name')) return fieldError(form, 'name', 'Enter the full name.');
        if (v('phone') && !/^0\d{1,2}-?\d{7,8}$/.test(v('phone'))) return fieldError(form, 'phone', 'Enter a phone number such as 012-3456789.');
        if (v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) return fieldError(form, 'email', 'Enter an e-mail address such as you@example.com.');
        const upload = fd.get('cv');
        if (upload?.size) {
          const error = cvFileError(upload);
          if (error) return fieldError(form, 'cv', error);
          let cv;
          try { cv = await retainCv(upload); } catch { return fieldError(form, 'cv', 'The file could not be saved on this device.'); }
          if (!form.isConnected || caseById(c.id) !== c || !isHandling(c)) return false;
          x.cv = cv;
        }
        Object.assign(x, { name: v('name'), phone: v('phone'), email: v('email'), education: v('education'), oku: v('oku') });
        if (x.profile === 'incomplete' && x.phone && x.email) x.profile = 'complete';
        log(c, `Updated candidate ${x.name}`);
        save(); toast(`${x.name} updated.`);
      });
    },
    risk: (el) => { const k = el.dataset.k; const b = Number(el.dataset.b); ui.risk = ui.risk?.key === k && ui.risk.band === b ? null : { key: k, band: b }; ui.riskAll = false; render(); },
    'risk-clear': () => { ui.risk = null; render(); },
    'risk-all': () => { ui.riskAll = !ui.riskAll; render(); },
    'alloc-simulate': () => {
      const sim = ui.alloc || (ui.alloc = { salary: '7500', state: 'Selangor', result: '' });
      sim.salary = document.getElementById('f-sim-salary').value; sim.state = document.getElementById('f-sim-state').value;
      const amount = Number(sim.salary);
      if (!sim.salary || !(amount >= 0)) sim.result = 'Enter the salary offered.';
      else if (amount < 5000) sim.result = 'Salary below RM 5,000: refer to the approved allocation matrix. No automatic allocation is assumed for this band.';
      else {
        const groups = amount >= 10000 ? ['RS'] : ['RE', 'RS'];
        const next = Object.keys(D.OFFICERS).filter((k) => { const o = officer(k); return o.state === sim.state && !o.leave && groups.includes(o.group); })
          .sort((a, b) => openLoad(a) - openLoad(b) || officer(a).name.localeCompare(officer(b).name))[0];
        sim.result = next ? `Suggested officer for a PAPD job order of ${rm(amount)} in ${sim.state}: ${officer(next).name} (${officer(next).group}, ${plural(openLoad(next), 'open case')}). This has not been saved.` : `No active ${groups.join(' or ')} officer in ${sim.state}.`;
      }
      render();
    },
    'alloc-reassign': () => {
      const id = document.getElementById('f-alloc-case').value;
      if (!id) { toast('Choose a case to reassign.'); return; }
      ui.selected = new Set([id]);
      ACTIONS.reassign();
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
  function certify(p, result, comments, approved) {
    const at = nowISO();
    const ref = `PAPD/L/2026/${String(db.nextLetter++).padStart(5, '0')}`;
    p.decision = { result, number: approved, comments, by: session.user, at };
    p.letter = { ref, type: approved ? (p.interview?.proof && p.interview.proof !== '—' ? 'Approval with interview' : 'Approval without interview') : 'Rejection', date: at, approved };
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

  function asMatchProfile(person, kind) {
    const p = kind === 'referral' ? person.profile || {} : person;
    const summary = [p.summary, p.currentPosition, p.preferredPosition1, p.preferredPosition2, p.studyField].filter(Boolean).join(' ');
    return { education: p.education, experience: p.experience, salary: p.salary ?? p.expectedSalary, state: p.state || person.state,
      summary, location: p.preferredLocation, email: person.email };
  }

  function matchFits(c, p) {
    const words = (value) => String(value || '').toLowerCase().match(/[a-z0-9]{3,}/g) || [];
    const generic = ['assistant', 'executive', 'junior', 'manager', 'officer', 'senior', 'the'];
    const profileTerms = words(p.summary).filter((word) => !generic.includes(word));
    const wantedTerms = words([c.title, c.field, ...(c.skills || [])].join(' '));
    const education = EDUCATION_RANK[p.education];
    const years = parseFloat(p.experience);
    return [
      education == null ? null : education >= (EDUCATION_RANK[c.qualification] ?? (c.group === 'RS' ? 4 : 3)),
      Number.isFinite(years) ? years >= (c.experienceYears ?? (c.group === 'RS' ? 3 : 1)) : null,
      profileTerms.length ? profileTerms.some((word) => wantedTerms.includes(word)) : null,
      integerCount(p.salary) ? Number(p.salary) <= c.salary : null,
    ];
  }

  const fitList = (fits) => `<ul class="fits">${FITS.map((label, index) => {
    const fit = fits[index];
    const status = fit == null ? 'Not enough information' : fit ? 'Met' : 'Not met';
    return `<li class="${fit == null ? 'muted' : fit ? 'fits__yes' : 'fits__no'}"><span aria-hidden="true">${fit == null ? '—' : fit ? '✓' : '✕'}</span>${label}<span class="sr-only"> · ${status}</span></li>`;
  }).join('')}</ul>`;

  const mfjSource = (source) => /^(my\s*future\s*jobs|mfj)\b/i.test(String(source || '').trim());
  const registrationIdentity = (a, b) => {
    const left = String(a?.ic || '').replace(/\D/g, '');
    const right = String(b?.ic || '').replace(/\D/g, '');
    if (left && right && left !== '000000000000' && right !== '000000000000') return left === right;
    if (a?.email && b?.email) return a.email.trim().toLowerCase() === b.email.trim().toLowerCase();
    return Boolean(a?.name && a?.name === b?.name && a.phone && a.phone === b.phone);
  };
  function referralMatchInfo(c, x) {
    const person = x.matchProfile || personOf(x);
    const scored = !x.cv && (mfjSource(x.source) || mfjSource(person?.source));
    const kind = scored ? 'MFJ' : person?.type === 'ob' || /assist.*ob/i.test(x.source) ? 'OB-LOE' : 'Candidate';
    const persisted = Number(x.matchScore ?? person?.score);
    const fits = matchFits(c, asMatchProfile(person || x, 'candidate'));
    const score = scored ? (Number.isFinite(persisted) ? persisted : fits.filter(Boolean).length * 25) : null;
    return { kind, score, fits };
  }

  const matchingCases = () => recCases().filter((c) => isOpen(c) && !c.vacancyCancelled && !SENT_STATUSES.includes(c.status) && isHandling(c));
  const matchButton = (kind, id, label, caseId = '') => `<button type="button" class="link-btn" data-act="match-jobs" data-kind="${kind}"
    data-id="${esc(id)}"${caseId ? ` data-case="${esc(caseId)}"` : ''}>${label}</button>`;
  const cvButton = (kind, id, caseId = '') => `<button type="button" class="link-btn" data-act="cv-review" data-kind="${kind}"
    data-id="${esc(id)}"${caseId ? ` data-case="${esc(caseId)}"` : ''}>CV Review</button>`;

  function matchContext(kind, id, caseId) {
    if (session?.dept !== 'recruitment' || !['ro', 'sup'].includes(role())) return null;
    if (kind === 'referral') {
      const intervention = db.interventions.find((row) => row.id === id);
      const referral = intervention && rkVisible().find((row) => row.id === intervention.referralId);
      return referral ? { person: referral, intervention, writable: rkWork(referral) } : null;
    }
    if (kind === 'case') {
      const c = caseById(caseId);
      const person = canOpenCase(c) && c.candidates.find((row) => row.id === id);
      return person ? { person, sourceCase: c, writable: isHandling(c) && isOpen(c) } : null;
    }
    if (kind !== 'candidate') return null;
    const person = db.jobseekerRecords.find((row) => row.id === id);
    return person ? { person, writable: jsCanEdit() } : null;
  }

  const MFJ_DEMO_JOBS = [
    { id: 'MFJ-DEMO-101', title: 'Customer Service Executive', employer: 'Demo Customer Services', state: 'Selangor', salary: 4200, group: 'RE', qualification: 'Diploma' },
    { id: 'MFJ-DEMO-102', title: 'Warehouse Supervisor', employer: 'Demo Logistics Services', state: 'Johor', salary: 3800, group: 'RE', qualification: 'SPM' },
    { id: 'MFJ-DEMO-103', title: 'Quality Engineer', employer: 'Demo Manufacturing', state: 'Pulau Pinang', salary: 6500, group: 'RS', qualification: 'Degree' },
  ];
  const alreadyReferred = (job, person) => job.candidates.some((x) =>
    x.sentAt && (x.specialReferralId === person.id || x.jobseekerId === person.id || registrationIdentity(x, person)));

  function matchResults(ctx, kind, query, source) {
    const { person, sourceCase } = ctx;
    const profile = asMatchProfile(kind === 'case' ? personOf(person) || person : person, kind);
    const jobs = source === 'mfj' && kind === 'referral' ? MFJ_DEMO_JOBS : matchingCases().filter((c) => c.id !== sourceCase?.id);
    return jobs.filter((c) => matches(query.trim().toLowerCase(), c.id, c.vac, c.title, c.employer, c.state, c.employmentType, c.field)
      && (!matchSheet?.state || c.state === matchSheet.state))
      .map((job) => ({ job, fits: matchFits(job, profile) }))
      .sort((a, b) => b.fits.filter(Boolean).length - a.fits.filter(Boolean).length || a.job.title.localeCompare(b.job.title));
  }

  function matchJobRows(ctx, kind, query, source) {
    const isMfj = source === 'mfj';
    const rows = matchResults(ctx, kind, query, source);
    const size = 5;
    const pages = Math.max(1, Math.ceil(rows.length / size));
    const current = Math.min(matchSheet?.page || 1, pages);
    if (matchSheet) matchSheet.page = current;
    const cards = rows.slice((current - 1) * size, current * size).map(({ job, fits }) => {
      const recorded = isMfj ? ctx.person.vacancyInvitations?.some((item) => item.vacancyId === job.id) : alreadyReferred(job, ctx.person);
      const label = isMfj ? 'Record Demo Invitation' : 'Send Profile';
      return `<section class="card"><h3 class="card__title">${esc(job.title)}</h3><p class="sub">${esc(job.employer)} · ${esc(job.state)} · ${escapeSalary(job.salary)}</p>
        ${fitList(fits)}${recorded ? '<p class="sub">Already recorded</p>' : ctx.writable ? `<button type="button" class="btn btn--ghost btn--sm" data-act="match-send" data-vacancy="${esc(job.id)}">${label}</button>` : ''}</section>`;
    }).join('');
    const pager = pages > 1 ? `<nav class="parity-pagination" aria-label="Job matching pages">
      <button type="button" class="btn btn--ghost btn--sm" data-act="match-page" data-page="${current - 1}"${current <= 1 ? ' disabled' : ''}>Previous</button>
      <span class="sub">Page ${current} of ${pages}</span>
      <button type="button" class="btn btn--ghost btn--sm" data-act="match-page" data-page="${current + 1}"${current >= pages ? ' disabled' : ''}>Next</button></nav>` : '';
    return (cards || empty('No vacancies match your search.')) + pager;
  }

  const escapeSalary = (salary) => Number.isFinite(Number(salary)) ? esc(rm(salary)) : 'Salary not recorded';
  let matchSheet = null;
  function refreshMatches() {
    const form = dlg.querySelector('#match-results')?.closest('form');
    const ctx = matchSheet && matchContext(matchSheet.kind, matchSheet.id, matchSheet.caseId);
    if (!form || !ctx) return;
    form.querySelector('#match-results').innerHTML = matchJobRows(ctx, matchSheet.kind, form.elements.namedItem('matchQuery').value,
      form.elements.namedItem('matchSource')?.value || 'basket');
  }

  function showEndorsedForm(c) {
    const type = reportType(c);
    const f = c.form;
    if (!type || !f) return;
    if (f.data) return efOpen(c, type, f.data, true);
    openSheet(`${sheetHead(type === 'hor' ? 'Hiring Outcome Report (HOR)' : 'BAT Interview Declaration Form', esc(f.ref))}
      <section class="card"><h3 class="card__title">Recorded Form Details</h3><div class="details">
        ${detail('Employer', c.employer)}${detail('Job title', c.title)}${detail('Number of unfilled posts', f.postsAsked)}
        ${detail('Language requirement', f.language)}${detail('Submitted', fmtDT(f.submittedAt || f.submitted))}
        ${detail('Endorsed by', f.endorsedBy || f.officer)}${detail('Endorsement date', fmtDT(f.endorsedAt || f.endorsed))}
        ${detail('Employer justification', f.justification, true)}</div></section>${sheetCloseFoot()}`, null);
  }

  function canPrepareForm(c) {
    return !!reportType(c) && canOpenCase(c) && (role() === 'emp' || isHandling(c)) && isOpen(c) && !c.vacancyCancelled
      && !c.papd && (!c.form || c.form.status === 'Returned to employer')
      && (c.advertDays ?? 0) >= D.RULES.minAdvertDays && proofCount(c) >= D.RULES.minProof && filledOf(c) < c.posts
      && (!c.windowClose || c.windowClose.slice(0, 10) >= nowISO().slice(0, 10));
  }
  const canEndorseRecruitmentForm = (c) => !!reportType(c) && isHandling(c) && isOpen(c)
    && !c.papd && c.form?.status === 'Waiting for endorsement';
  const hasEndorsementChecks = (c) => ['a', 'b', 'c'].every((key) => ui.checklist[c.id]?.[key] === 'yes')
    && proofCount(c) >= D.RULES.minProof && c.form.postsAsked > 0 && c.form.postsAsked <= c.posts - filledOf(c);
  const requiresOfficerSignature = (c) => c.form?.data?.savedWithMobileSignatureRules && !c.form.data.offSig;

  function vacancyDetails(job) {
    return `<section class="card"><h3 class="card__title">Basic Details</h3><div class="details">
      ${detail('Job title', job.title)}${detail('Employer', job.employer)}${detail('Location', job.state)}
      ${detail('Salary', escapeSalary(job.salary))}${detail('Employment type', job.employmentType)}
      ${detail('Qualification', job.qualification)}${detail('Experience', integerCount(job.experienceYears) ? plural(job.experienceYears, 'year') : '—')}</div></section>
      <section class="card"><h3 class="card__title">Job Description</h3><p class="parity-description">${esc(job.jobDescription || 'No job description is available for this vacancy.')}</p></section>
      <section class="card"><h3 class="card__title">Required Skills</h3>${job.skills?.length ? `<ul>${job.skills.map((skill) => `<li>${esc(skill)}</li>`).join('')}</ul>`
        : '<p class="sub">No required skills were listed for this vacancy.</p>'}</section>
      <section class="card"><h3 class="card__title">AI Summary</h3><p class="parity-description">${esc(job.aiSummary || 'No AI summary is available for this vacancy.')}</p>
        ${job.demoSummary ? '<p class="sub">Demo summary. Refer to the job description for the full requirements.</p>' : ''}</section>`;
  }

  Object.assign(ACTIONS, {
    'vacancy-details': (el) => {
      const job = caseById(el.dataset.id);
      if (!canOpenCase(job)) return;
      openSheet(`${sheetHead('Job Vacancy Details', esc(job.vac))}${vacancyDetails(job)}${sheetCloseFoot()}`, null, { tall: true });
    },
    'officer-sign': (el) => {
      const c = caseById(el.dataset.id);
      if (!canEndorseRecruitmentForm(c) || !c.form.data) return;
      efCtx = { caseId: c.id, sigs: {} };
      openSheet(`${sheetHead('Sign Officer Declaration', esc(c.form.ref))}
        <p class="sub">Sign to acknowledge the submitted interview details.</p>
        <canvas class="efrm__sig" id="ef-sig-off" aria-label="Officer signature"></canvas>
        <button type="button" class="btn btn--ghost btn--sm" data-act="ef-sig-clear" data-id="ef-sig-off">Clear signature</button>
        ${errSlot('signature')}${sheetFoot('Save Signature')}`, (_fd, form) => {
        if (caseById(c.id) !== c || !canEndorseRecruitmentForm(c)) return fieldError(form, 'signature', 'Open the latest case before signing.');
        const signature = efCtx?.sigs['ef-sig-off'];
        if (!signature) return fieldError(form, 'signature', 'Sign the declaration first.');
        Object.assign(c.form.data, { offSig: signature, offId: session.user, offName: me().name, offPos: access().roleLabel, offDate: nowISO().slice(0, 10) });
        log(c, `Signed the officer declaration for ${c.form.ref}.`);
        save(); toast('Officer signature saved.');
      });
      efInitSigs();
    },
  });

  const sheetCloseFoot = () => '</div><div class="footer"><button type="button" class="btn btn--ghost" data-act="close-sheet">Close</button></div>';
  const cvObjectUrls = new Set();
  const sampleCv = (p) => p?.id === 'C-101' && p.name === 'Nur Aina binti Hassan' ? 'assets/demo-cv.pdf' : '';
  const cvField = (person) => `<div class="field"><label class="field__label" for="f-cv">CV attachment</label>
    <input class="input" id="f-cv" type="file" name="cv" accept="application/pdf,image/jpeg,image/png" data-change="cv-file">
    ${errSlot('cv')}<p class="field__hint">PDF, PNG or JPEG, up to 5 MB.</p>
    <div id="cv-edit-preview">${person?.cv ? `<p class="sub">${esc(person.cv.name)}</p><div data-cv-preview="${esc(person.cv.key)}"></div>`
      : sampleCv(person) ? '<a href="assets/demo-cv.pdf" target="_blank" rel="noopener">Open sample CV PDF</a>' : ''}</div></div>`;
  function cvPreview(url, type, name) {
    const content = type === 'application/pdf'
      ? `<iframe class="parity-cv-frame" src="${esc(url)}" title="${esc(name)}"></iframe>`
      : `<img class="parity-cv-image" src="${esc(url)}" alt="${esc(name)}">`;
    return `${content}<a class="link-btn" href="${esc(url)}" target="_blank" rel="noopener">Open Full CV</a>`;
  }
  function blobPreview(file) {
    const url = URL.createObjectURL(file);
    cvObjectUrls.add(url);
    return cvPreview(url, file.type, file.name || 'Candidate CV');
  }
  function cvFileError(file) {
    if (!['application/pdf', 'image/png', 'image/jpeg'].includes(file.type)) return 'Choose a PDF, PNG or JPEG file.';
    if (file.size > 5 * 1024 * 1024) return 'Choose a file no larger than 5 MB.';
    return '';
  }
  async function retainCv(file) {
    const key = `cv/${crypto.randomUUID()}`;
    await nzSave(key, [file]);
    return { key: `${key}/0`, name: file.name };
  }
  async function renderStoredCv(container) {
    const blob = await nzLoad(container.dataset.cvPreview);
    if (!container.isConnected) return;
    container.innerHTML = blob ? blobPreview(blob) : '<p class="sub">This CV is unavailable in this browser.</p>';
  }

  Object.assign(ACTIONS, {
    'cv-review': (el) => {
      const ctx = matchContext(el.dataset.kind, el.dataset.id, el.dataset.case);
      if (!ctx) return;
      const p = ctx.person;
      const stored = p.cv || personOf(p)?.cv;
      const sample = sampleCv(p) || sampleCv(personOf(p));
      openSheet(`${sheetHead('CV Review', esc(p.name))}
        ${stored ? `<div data-cv-preview="${esc(stored.key)}"></div>` : sample ? cvPreview(sample, 'application/pdf', 'Demo candidate CV') : empty('No CV is attached to this candidate.')}
        ${sheetCloseFoot()}`, null, { tall: true });
    },
    'match-jobs': (el) => {
      const { kind, id, case: caseId } = el.dataset;
      const ctx = matchContext(kind, id, caseId);
      if (!ctx) return;
      matchSheet = { kind, id, caseId };
      openSheet(`${sheetHead(kind === 'referral' ? 'Find Jobs' : 'Match Job Orders', esc(ctx.person.name))}
        ${kind === 'referral' ? selectField('matchSource', 'Vacancy source', [['basket', 'Work Basket'], ['mfj', 'MYFutureJobs demo vacancies']], 'basket', 'data-change="match-source"') : ''}
        ${selectField('matchState', 'State', [['', 'All states'], ...scopeStates([...matchingCases(), ...(kind === 'referral' ? MFJ_DEMO_JOBS : [])])], '', 'data-change="match-state"')}
        ${inp('matchQuery', 'Search vacancies', '', 'search', 'data-input="match-query" autocomplete="off"')}
        <div id="match-results">${matchJobRows(ctx, kind, '', 'basket')}</div>${sheetCloseFoot()}`, null, { tall: true });
    },
    'match-page': (el) => { if (matchSheet) { matchSheet.page = Number(el.dataset.page); refreshMatches(); } },
    'match-send': (el) => {
      const ctx = matchSheet && matchContext(matchSheet.kind, matchSheet.id, matchSheet.caseId);
      if (!ctx?.writable) return;
      const { person } = ctx;
      const form = el.closest('form');
      const source = form.elements.namedItem('matchSource')?.value || 'basket';
      const job = matchResults(ctx, matchSheet.kind, form.elements.namedItem('matchQuery').value, source).find(({ job }) => job.id === el.dataset.vacancy)?.job;
      if (!job) return;
      const at = nowISO();
      if (source === 'mfj') {
        if (!person.email?.trim()) return toast('Enter the candidate’s e-mail before recording an invitation.');
        person.vacancyInvitations ||= [];
        if (person.vacancyInvitations.some((entry) => entry.vacancyId === job.id)) return;
        person.vacancyInvitations.push({ vacancyId: job.id, at, to: person.email, by: me().name, subject: `MYFutureJobs invitation: ${job.title}` });
        person.activity.unshift({ at, by: me().name, text: `Recorded demo invitation for ${job.title}. No e-mail was sent.` });
      } else {
        if (alreadyReferred(job, person)) return;
        const profile = asMatchProfile(person, matchSheet.kind);
        const referral = matchSheet.kind === 'referral';
        const candidate = job.candidates.find((x) => !x.sentAt && registrationIdentity(x, person));
        const snapshot = { ...profile, by: me().name };
        const fields = { name: person.name, ic: person.ic || '000000000000', education: profile.education || '',
          phone: person.phone || '', email: person.email || '', source: referral ? 'Special Referral' : person.source || 'Candidate',
          profile: person.phone && person.email ? 'complete' : 'incomplete', sentAt: at, referralStatus: 'In process',
          matchProfile: snapshot, ...(referral ? { specialReferralId: person.id } : matchSheet.kind === 'candidate' ? { jobseekerId: person.id } : {}) };
        if (candidate) Object.assign(candidate, fields);
        else job.candidates.push({ id: `match-${crypto.randomUUID()}`, ...fields });
        job.firstSent ||= at;
        job.finalSent = at;
        log(job, `Sent the resume of ${person.name} to the employer`);
        if (referral) {
          const intId = `INT-${String(db.next.int++).padStart(4, '0')}`;
          db.interventions.push({ id: intId, referralId: person.id, caseId: job.id, employer: job.employer, position: job.title,
            cvDate: at.slice(0, 10), status: 'Awaiting feedback', followUps: [{ date: at.slice(0, 10), status: 'Awaiting feedback', remark: 'CV sent to the employer.' }] });
          if (person.status === 'Open') person.status = 'In progress';
          person.activity.unshift({ at, by: me().name, text: `Sent a profile for ${job.title}.` });
        }
      }
      save(); auditSheet(); refreshMatches(); render();
      toast(source === 'mfj' ? 'Demo invitation recorded. No e-mail sent.' : 'Profile recorded on the Job Order.');
    },
  });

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
    Object.assign(ui, { query: '', filter: 'all', sort: 'ageing', slaOnly: false, supOfficer: 'all', alertFilter: 'All', candSel: {}, checklist: {}, jsTab: 'all', jsQuery: '', cat: 'all', rkQuery: '', rkFilter: 'all', nzQuery: '', nzFilter: 'all', risk: null, riskAll: false, alloc: null });
    Object.assign(ui, { homeScope: allRecruitmentScope(), reportScope: allRecruitmentScope(), basketState: 'all',
      basketGroup: 'all', basketMonths: [], basketFacts: {}, page: 1, reportYear: 'all', reportMonths: null, mystepStatus: 'all', mystepEducation: 'all' });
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
    lastSheet = { act: el.dataset.act, id: el.dataset.id || el.dataset.case || '' };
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
    if (t.dataset.input === 'match-query' && matchSheet) { matchSheet.page = 1; refreshMatches(); }
    if (t.dataset.input === 'expat-score') {
      const scores = EXPAT_SCORES.map((_, index) => t.form.elements.namedItem(`score-${index}`).value);
      const result = expatResult(scores);
      document.getElementById('expat-score-total').textContent = result ? `${result.total} / 100 · ${result.label}` : 'Enter all six scores within their limits.';
    }
    if (t.dataset.input === 'query') { ui.query = t.value; ui.page = 1; render(); }
    if (t.dataset.input === 'rkQuery') { ui.rkQuery = t.value; render(); }
    if (t.dataset.input === 'jsQuery') { ui.jsQuery = t.value; render(); }
    if (t.dataset.input === 'nzQuery') { ui.nzQuery = t.value; render(); }
    if (t.dataset.input === 'auQuery') { ui.auQuery = t.value; render(); }
    if (t.dataset.input === 'alloc-salary') (ui.alloc ||= { salary: '7500', state: 'Selangor', result: '' }).salary = t.value;
  });
  document.addEventListener('change', (e) => {
    const t = e.target; const k = t.dataset.change;
    if (k === 'match-source' && matchSheet) {
      matchSheet.page = 1; matchSheet.state = ''; t.form.elements.namedItem('matchState').value = ''; refreshMatches();
    }
    if (k === 'match-state' && matchSheet) { matchSheet.page = 1; matchSheet.state = t.value; refreshMatches(); }
    if (k === 'referral-education') {
      const select = t.form.elements.namedItem('candidate');
      select.value = '';
      for (const option of select.options) {
        const person = option.value && db.jobseekerRecords.find((j) => j.id === option.value);
        option.hidden = option.disabled = Boolean(person && t.value && person.education !== t.value);
      }
    }
    if (k === 'cv-file' && t.files[0]) {
      const file = t.files[0];
      const error = cvFileError(file);
      if (error) fieldError(t.form, 'cv', error);
      else t.form.querySelector('#cv-edit-preview').innerHTML = blobPreview(file);
    }
    if (k === 'basket-state' && isHQ()) {
      ui.basketState = t.value; ui.supOfficer = 'all'; ui.page = 1; ui.selected.clear(); render();
    }
    if (/^(home|report)-(state|group|officer)$/.test(k || '')) {
      const [screen, field] = k.split('-');
      const scope = ui[`${screen}Scope`] ||= allRecruitmentScope();
      scope[field] = t.value;
      if (field !== 'officer') scope.officer = 'all';
      ui.risk = null; render();
    }
    if (k === 'alloc-state') (ui.alloc ||= { salary: '7500', state: 'Selangor', result: '' }).state = t.value;
    if (k === 'cand-source') { const on = t.value === 'Jobseeker Management'; document.getElementById('cand-js').hidden = !on; }
    if (k === 'cand-js') { const j = db.jobseekerRecords.find((y) => y.id === t.value); const f = t.form; if (j) { f.name.value = j.name; f.phone.value = j.phone || ''; f.email.value = j.email || ''; f.education.value = toCandEdu(j.education); } }
    if (k === 'referral-status')document.getElementById('placement-proof').hidden = t.value !== 'Successful';
    if (k === 'report-year') { ui.reportYear = t.value; ui.reportMonths = null; ui.reportMonthsOpen = false; render(); }
    if (k === 'report-period') {
      const selected = new Set(reportPeriods(recCases()).selected);
      if (t.checked) selected.add(t.value); else selected.delete(t.value);
      ui.reportMonths = [...selected]; ui.reportMonthsOpen = true; render();
    }
    if (k === 'mystep-status' || k === 'mystep-education') {
      ui[k === 'mystep-status' ? 'mystepStatus' : 'mystepEducation'] = t.value; render();
    }
    if (k === 'report-month') { ui.reportMonth = t.value; render(); }
    if (k === 'js-type') { const ob = t.value === 'ob'; document.getElementById('js-ob').hidden = !ob; const src = t.form.source; src.disabled = ob; if (ob) src.value = 'ASSIST / OB'; }
    if (k === 'nz-unit') { const sel = document.getElementById('nz-subcategory'); const list = D.INSPECTION.UNITS[t.value] || []; sel.disabled = !list.length; sel.innerHTML = `<option value="">${list.length ? 'Select…' : 'Choose a unit first'}</option>${list.map((x) => `<option>${esc(x)}</option>`).join('')}`; }
    if (k === 'nz-files') { const names = [...t.files].map((f) => `${f.name} (${(f.size / 1024).toFixed(1)} KB)`).join(' · '); document.getElementById('nz-file-names').textContent = names; }
    if (k === 'rk-case') { const c = caseById(t.value); const f = t.form; if (c) { f.employer.value = c.employer; f.position.value = c.title; } f.employer.readOnly = !!c; f.position.readOnly = !!c; }
    if (k === 'move-to') { const st = t.value === 'state'; document.getElementById('move-state').hidden = !st; document.getElementById('move-officer').hidden = st; }
    if (k === 'rec-status') document.getElementById('rec-number').hidden = t.value !== 'fewer';
    if (k === 'correct-field') { const p = papdById(t.dataset.id); document.getElementById('f-current').textContent = p.company[t.value]; }
    if (k === 'proof') { const f = t.files[0]; document.getElementById('proof-name').textContent = f ? f.name : 'Upload attendance sheet or photo'; }
    if (k && k.startsWith('ef-')) efChange(t, k);
  });
  window.addEventListener('hashchange', render);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('is-focused') && !dlg.open) {
      ACTIONS['focus-phone']();
    }
  });
  window.addEventListener('storage', (e) => { if (e.key === DB_KEY) { db = loadDb(); applyConfig(); render(); } });

  // ===================== Version 3: Employer, Supervisor (HQ) and the two System Administrators =====================
  // Roles the web demo has that the first mobile demo left out. Same rules as the web, in the mobile design.
  const isHQ = () => !!access()?.hq;
  const empName = () => access()?.employer;
  const PAPD_TITLES = ['Recommending', 'Certifying'];
  const stateOfRecord = (rec) => db.cases.find((c) => c.id === rec)?.state || 'National';
  const cfgLog = (area, setting, from, to) => db.changeLog.unshift({ id: `cl${Date.now()}`, area, at: nowISO(), by: me().name, setting, from: String(from), to: String(to) });

  // ----- Audit trail: every saved change gets an entry with who, role, record and state (web: SRS-GN-001) -----
  const AUDIT_NAME = {
    'add-cand': 'Added candidate', 'send-cands': 'Sent candidates to the employer', 'record-results': 'Recorded interview results', 'upload-proof': 'Uploaded interview proof',
    'return-form': 'Returned HOR / BAT to the employer', endorse: 'Endorsed HOR / BAT and sent to PAPD', reassign: 'Reassigned case(s)', 'reassign-rec': 'Reassigned the Recommending Officer',
    'papd-verification': 'Saved advertising verification', 'papd-assessment': 'Saved Expat assessment',
    'papd-review-recommend': 'Submitted recommendation', 'papd-review-endorse': 'Submitted endorsement for PAPD Admin review',
    'officer-sign': 'Signed officer declaration', 'job-order': 'Added Job Order', 'edit-job-order': 'Edited Job Order', 'case-note': 'Added case note', 'send-resume': 'Sent resume', 'referral-result': 'Updated resume result',
    'interview-action': 'Saved interview action', 'close-job-order': 'Closed Job Order', recommend: 'Submitted recommendation', certify: 'Certified and issued letter',
    'emp-interview': 'Set interview', 'emp-cancel': 'Cancelled vacancy', 'add-endorsement': null, 'set-num': 'Changed a setting', 'set-sla': 'Changed an SLA duration',
    'set-state': 'Saved a state rule', 'set-holiday': 'Saved a public holiday', 'psa-target': 'Changed the review target', 'psa-weights': 'Changed score weights', 'psa-rule': 'Saved an exemption rule',
    'psa-template': 'Changed a letter template', 'off-edit': 'Updated a PAPD officer', 'rk-register': 'Registered special referral', 'rk-edit': 'Edited special referral', 'nz-update': 'Updated ES inspection action status',
  };
  let lastSheet = null;
  function auditSheet() {
    if (!lastSheet || !session || !me()) return;
    const name = lastSheet.act in AUDIT_NAME ? AUDIT_NAME[lastSheet.act] : lastSheet.act.replace(/-/g, ' ').replace(/^./, (s) => s.toUpperCase());
    if (name) db.audit.unshift({ id: `au${Date.now()}${Math.random().toString(36).slice(2, 5)}`, dept: session.dept, at: nowISO(), user: me().name, role: access().roleLabel, action: name, record: lastSheet.id || '—', state: stateOfRecord(lastSheet.id) });
    lastSheet = null; save();
  }

  // ----- Employer: dashboard, vacancies and the vacancy page -----
  const sentCands = (c) => c.candidates.filter((x) => x.sentAt);
  const pendingIv = (c) => c.interviews.filter((i) => i.candidates.some((id) => !i.results[id]));
  function homeEmployer() {
    const mine = recCases();
    const awaiting = mine.flatMap((c) => pendingIv(c).map((i) => ({ c, i })));
    const body = `${chips(access().chips)}
      <h2 class="h1" style="font-size:20px">Welcome, ${esc(empName())}</h2>
      <p class="sub">Your vacancies, the candidates PERKESO has sent you, your interviews and your HOR / BAT forms.</p>
      <div class="stats">
        ${stat('Open vacancies', mine.filter(isOpen).length, '', '#/basket', '', 'work')}${stat('Candidates received', mine.reduce((n, c) => n + sentCands(c).length, 0), '', '', 'blue', 'group')}
        ${stat('Interviews awaiting your result', awaiting.length, 'Record hired or rejected', '', 'amber', 'rate_review')}${stat('HOR / BAT forms', mine.filter((c) => c.form).length, '', '', '', 'description')}</div>
      <h2 class="h2">Interviews awaiting your result</h2>
      <div class="list">${awaiting.map(({ c, i }) => `<a class="case-card" href="#/vacancy/${encodeURIComponent(c.id)}/interviews"><span class="case-card__top"><span class="case-card__ref">${esc(c.id)}</span>${pill('Result pending', 'amber')}</span>
        <p class="case-card__title">${esc(c.title)}</p><p class="case-card__meta">${esc(fmtDT(i.at))} · ${plural(i.candidates.length, 'candidate')} · ${esc(i.mode)}</p></a>`).join('') || empty('All interview results are recorded.')}</div>`;
    return layout({ top: topHello(), body, nav: 'home' });
  }
  function basketEmployer() {
    const q = ui.query.trim().toLowerCase();
    const list = recCases().filter((c) => matches(q, c.id, c.title, c.vac)).sort((a, b) => Number(isOpen(b)) - Number(isOpen(a)));
    const body = `${searchBar('Vacancy title or ID')}<p class="sub">${plural(list.length, 'vacancy', 'vacancies')} · your own vacancies only</p>
      <div class="list">${list.map((c) => `<a class="case-card" href="#/vacancy/${encodeURIComponent(c.id)}"><span class="case-card__top"><span class="case-card__ref">${esc(c.vac)}</span>${statusPill(c.status)}</span>
        <p class="case-card__title">${esc(c.title)}</p><p class="case-card__meta">${c.id} · ${plural(c.posts, 'post')} requested · ${filledOf(c)} filled locally</p>
        <p class="case-card__meta">${c.advertDays ?? 0} days advertised${c.windowClose ? ` · HOR / BAT window until ${esc(fmtDate(c.windowClose))}` : ''}</p></a>`).join('') || empty('No vacancies match.')}</div>`;
    return layout({ top: topTitle('My Vacancies'), body, nav: 'basket' });
  }
  SCREENS.vacancy = (r) => {
    const c = caseById(r.parts[1]);
    if (role() !== 'emp' || !c || c.employer !== empName()) return noAccess(r.parts[1] || 'Vacancy', 'This vacancy is not one of yours.', '#/basket');
    const TABS = [['candidates', 'Candidates'], ['interviews', 'Interviews'], ...(reportType(c) ? [['horbat', 'HOR / BAT']] : []), ['vacancy', 'Vacancy']];
    const tab = TABS.some(([k]) => k === r.parts[2]) ? r.parts[2] : 'candidates';
    const base = `#/vacancy/${encodeURIComponent(c.id)}`;
    const head = `<div class="case-head"><p class="h1">${esc(c.title)}</p><p class="sub">${esc(c.vac)} · handled by ${esc(officer(c.officer).name)} (PERKESO ${esc(c.state)})</p>
      <div class="chips">${statusPill(c.status)}${c.vacancyCancelled ? pill('Cancelled', 'red') : ''}</div>
      <nav class="tabs" role="tablist" aria-label="Vacancy sections">${TABS.map(([k, l]) => `<a role="tab" href="${base}/${k}" aria-selected="${k === tab}">${l}</a>`).join('')}</nav></div>`;
    let body = ''; let footer = '';
    if (tab === 'candidates') {
      const rows = sentCands(c);
      body = `<p class="sub">The candidates PERKESO has sent you for this vacancy.</p><div class="list">${rows.map((x) => {
        const st = x.result || (x.interview ? 'Interview set' : 'Not interviewed');
        return `<section class="card"><div class="card__head"><p class="cand__name">${esc(x.name)}</p>${pill(st, x.result === 'Hired' ? 'green' : x.result === 'Rejected' ? 'red' : x.interview ? 'blue' : '')}</div>
          <div class="details">${detail('Education', x.education)}${detail('Source', x.source)}${detail('Sent', fmtDate(x.sentAt))}${detail('Profile', x.profile === 'complete' ? 'Complete' : 'Not complete')}${detail('Phone', x.phone)}${detail('E-mail', x.email, true)}</div></section>`;
      }).join('') || `<section class="card">${empty('No candidates have been sent yet.')}</section>`}</div>`;
    } else if (tab === 'interviews') {
      body = `<div class="list">${c.interviews.map((i) => {
        const pending = i.candidates.some((id) => !i.results[id]);
        return `<section class="card"><div class="row" style="gap:12px"><span class="alert__icon">${icon('calendar', 18)}</span><div><p class="h2">${esc(fmtDT(i.at))}</p><p class="sub">${esc(i.mode === 'Employer alone' ? 'You interview alone' : 'With the recruitment officer')} · ${plural(i.candidates.length, 'candidate')}</p></div></div>
          ${i.candidates.map((id) => { const x = c.candidates.find((y) => y.id === id); const res = i.results[id]; return `<div class="row row--between"><span class="detail__value">${esc(x?.name)}</span>${res ? pill(res, res === 'Hired' ? 'green' : 'red') : pill('Result pending')}</div>`; }).join('')}
          <div class="row row--between"><span class="field__label">Interview proof</span>${i.proof ? `<span class="file">${icon('file', 14)}${esc(i.proof)}</span>` : pill('Not uploaded', 'red')}</div>
          ${pending && isOpen(c) ? `<button type="button" class="btn btn--primary btn--block" data-act="record-results" data-id="${esc(c.id)}" data-i="${i.id}">Record results</button>` : ''}</section>`;
      }).join('') || `<section class="card">${empty('You have not set an interview yet.')}</section>`}</div>`;
      if (isOpen(c) && !c.vacancyCancelled) footer = `<button type="button" class="btn btn--primary" data-act="emp-interview" data-id="${esc(c.id)}"${c.candidates.some((x) => x.sentAt && !x.interview) ? '' : ' disabled'}>Set Interview</button>`;
    } else if (tab === 'horbat') {
      const t = caseHorBat(c); body = t.body;
    } else {
      body = `<section class="card"><h2 class="card__title">Vacancy Details</h2><div class="details">${detail('Case reference', c.id)}${detail('Category', c.category)}${detail('Hiring type', c.hiring)}${detail('Salary', rm(c.salary))}
          ${detail('Job location', c.state)}${detail('Posts requested', c.posts)}${detail('Filled locally', filledOf(c))}${detail('Days advertised', c.advertDays ?? 0)}${detail('Status', c.status)}${c.closed ? detail('Closing reason', c.closed.reason, true) : ''}</div></section>
        <section class="card"><h2 class="card__title">Vacancy Status</h2>${isOpen(c) && !c.vacancyCancelled ? `<p class="sub">Cancel the vacancy if you no longer need these posts. PERKESO is told and the case is closed.</p>
          <button type="button" class="btn btn--danger btn--block" data-act="emp-cancel" data-id="${esc(c.id)}">Cancel Vacancy</button>` : `<p class="sub">${c.vacancyCancelled ? 'This vacancy was cancelled.' : 'This vacancy is closed.'}</p>`}</section>`;
    }
    return layout({ top: topBack(c.id, '#/basket'), body: head + body, footer });
  };

  // ----- System Administrators: overview, settings, change log -----
  function homeRsa() {
    const s = db.config;
    const body = `${chips(access().chips)}<h2 class="h1" style="font-size:20px">Recruitment Settings Overview</h2>
      <p class="sub">The rules the Recruitment flows use. Changes apply to new cases from the time they are saved.</p>
      <div class="stats">${stat('RE / RS salary limit', rm(s.reRsLimit), '', '#/settings', '', 'work')}${stat('SLA – PAPD (working days)', s.sla.PAPD, '', '#/settings', '', 'schedule')}
        ${stat('Minimum advert days', s.minAdvertDays, '', '#/settings', '', 'description')}${stat('Minimum local candidates interviewed', s.minLocalInterviewed, '', '#/settings', '', 'group')}
        ${stat('Change log entries', db.changeLog.filter((x) => x.area === 'Recruitment').length, '', '#/changelog', 'blue', 'fact_check')}</div>`;
    return layout({ top: topHello(), body, nav: 'home' });
  }
  function homePsa() {
    const p = db.papdConfig;
    const body = `${chips(access().chips)}<h2 class="h1" style="font-size:20px">PAPD Settings Overview</h2>
      <p class="sub">The rules the PAPD flow uses. Changes apply to new PAPD cases from the time they are saved.</p>
      <div class="stats">${stat('Active exemption rules', p.exemptionRules.filter((x) => x.active).length, '', '#/settings', '', 'rule')}${stat('Score criteria', p.weights.length, `Weights add up to ${p.weights.reduce((n, w) => n + w[1], 0)}%`, '#/settings', '', 'fact_check')}
        ${stat('Letter templates', Object.keys(p.letterTemplates).length, '', '#/settings', '', 'description')}${stat('Review target (working days)', p.reviewTargetDays, '', '#/settings', '', 'schedule')}
        ${stat('Change log entries', db.changeLog.filter((x) => x.area === 'PAPD').length, '', '#/changelog', 'blue', 'fact_check')}</div>`;
    return layout({ top: topHello(), body, nav: 'home' });
  }
  const setRow = (act, data, label, value, hint = '') => `<button type="button" class="menu__item" data-act="${act}" ${Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}><span class="menu__label">${esc(label)}${hint ? `<small style="display:block;color:var(--muted);font-weight:400">${esc(hint)}</small>` : ''}</span><span class="menu__value">${esc(value)}</span>${icon('chev', 18)}</button>`;
  const GENERAL = [['reRsLimit', 'RE / RS salary limit', 'RM', 'Salary above the limit goes to the RS group.', 1000], ['resultReminderDays', 'Interview result reminder', 'days', 'Days after the interview before the employer is reminded.', 0],
    ['minAdvertDays', 'HOR / BAT opens after', 'advert days', 'Minimum advert days.', 0], ['submissionWindowDays', 'HOR / BAT submission window', 'days', 'Days after the advert ends to submit.', 0],
    ['minLocalInterviewed', 'Minimum local candidates interviewed', 'candidates', 'With proof, before the HOR / BAT can open or be endorsed.', 0]];
  const cfgVal = (key, unit) => (unit === 'RM' ? rm(db.config[key]) : `${db.config[key]} ${unit}`);
  SCREENS.settings = () => {
    if (role() === 'rsa') {
      const s = db.config;
      const body = `<p class="sub">Every change is saved with the date, time and your name, and the earlier value is kept. New values apply to new cases only.</p>
        <h2 class="h2">General Values</h2><div class="menu">${GENERAL.map(([k, l, u, h]) => setRow('set-num', { k }, l, cfgVal(k, u), h)).join('')}</div>
        <h2 class="h2">SLA Duration by Category</h2><div class="menu">${Object.keys(s.sla).map((k) => setRow('set-sla', { k }, k, `${s.sla[k]} working days`)).join('')}</div>
        <div class="row row--between"><h2 class="h2">State Rules</h2><button type="button" class="link-btn" data-act="set-state">Add state rule</button></div>
        <div class="menu">${s.stateRules.map((r) => setRow('set-state', { k: r.state }, r.state, `Limit ${r.basketLimit}`, `Paired with ${r.pairedState} · ${r.assignByIndustry ? 'by industry (MSIC)' : 'round robin'} · weekend ${r.weekend}`)).join('')}</div>
        <div class="row row--between"><h2 class="h2">Working Calendar – Public Holidays</h2><button type="button" class="link-btn" data-act="set-holiday">Add holiday</button></div>
        <div class="menu">${[...s.holidays].sort((a, b) => a.date.localeCompare(b.date)).map((h) => setRow('set-holiday', { k: h.id }, h.name, fmtDate(h.date), h.state)).join('')}</div>
        <p class="field__hint">Skipped officer statuses in round robin: ${esc(s.skippedStatuses.join(', '))}. No setting can be deleted; change its value instead.</p>`;
      return layout({ top: topTitle('Recruitment Settings'), body, nav: 'settings' });
    }
    if (role() !== 'psa') return SCREENS.home();
    const p = db.papdConfig;
    const body = `<p class="sub">Every change is saved with the date, time and your name, and the earlier value is kept. New values apply to new PAPD cases only; cases in progress are not re-scored.</p>
      <div class="row row--between"><h2 class="h2">Exemption Rules</h2><button type="button" class="link-btn" data-act="psa-rule">Add rule</button></div>
      <div class="menu">${p.exemptionRules.map((x) => setRow('psa-rule', { k: x.id }, x.name, x.active ? 'Active' : 'Inactive', x.kind === 'languageNotIn' ? `Exempt when the post needs a language other than: ${x.value}` : `Exempt when the salary is ${rm(x.value)} or more`)).join('')}</div>
      <div class="row row--between"><h2 class="h2">Score Criteria and Weights</h2><button type="button" class="link-btn" data-act="psa-weights">Edit weights</button></div>
      <div class="card people" style="padding-block:4px">${p.weights.map(([l, w]) => `<div class="person"><span class="person__text"><span class="person__name">${esc(l)}</span></span><b>${w}%</b></div>`).join('')}</div>
      <p class="field__hint">Weights add up to ${p.weights.reduce((n, w) => n + w[1], 0)}%.</p>
      <h2 class="h2">Letter Templates</h2><div class="menu">${Object.keys(p.letterTemplates).map((k) => setRow('psa-template', { k }, k, 'Edit', p.letterTemplates[k].replace(/\s+/g, ' ').slice(0, 70) + '…')).join('')}</div>
      <h2 class="h2">Review Target</h2><div class="menu">${setRow('psa-target', {}, 'Working days per stage', `${p.reviewTargetDays} working days`, 'Before a case is flagged past the review target.')}</div>`;
    return layout({ top: topTitle('PAPD Settings'), body, nav: 'settings' });
  };
  SCREENS.changelog = () => {
    const area = role() === 'psa' ? 'PAPD' : 'Recruitment';
    if (!['rsa', 'psa'].includes(role())) return SCREENS.home();
    const list = db.changeLog.filter((x) => x.area === area).sort((a, b) => b.at.localeCompare(a.at));
    const body = `<p class="sub">Every saved change with who made it, when, and the earlier and new values.</p><div class="list">${list.map((x) => `<section class="card"><div class="card__head"><p class="h2" style="margin:0">${esc(x.setting)}</p></div>
      <p class="sub">${esc(fmtDT(x.at))} · ${esc(x.by)}</p><div class="details">${detail('Earlier value', x.from, true)}${detail('New value', x.to, true)}</div></section>`).join('') || empty('No changes yet.')}</div>`;
    return layout({ top: topTitle(`${area} Change Log`), body, nav: 'changelog' });
  };
  SCREENS.audit = () => {
    const r = role();
    if (!['rsa', 'psa', 'admin', 'sup'].includes(r)) return SCREENS.home();
    const q = (ui.auQuery || '').trim().toLowerCase();
    let list = db.audit.filter((x) => x.dept === session.dept);
    if (r === 'sup' && !isHQ()) list = list.filter((x) => x.state === 'Selangor');
    list = list.filter((x) => matches(q, x.user, x.action, x.record, x.role)).sort((a, b) => b.at.localeCompare(a.at));
    const body = `<div class="search"><label class="search__box">${icon('search', 18)}<span class="sr-only">Search</span><input id="f-au" type="search" data-input="auQuery" value="${esc(ui.auQuery || '')}" placeholder="User, action or record" autocomplete="off"></label></div>
      <p class="sub">Every ${session.dept === 'papd' ? 'PAPD' : 'Recruitment'} change, with who made it, their role, the record and the state. ${plural(list.length, 'entry', 'entries')}.</p>
      <div class="list">${list.map((x) => `<section class="card"><div class="card__head"><p class="h2" style="margin:0">${esc(x.action)}</p><span class="case-card__ref">${esc(x.record)}</span></div>
        <p class="sub">${esc(x.user)} · ${esc(x.role)}</p><p class="sub">${esc(fmtDT(x.at))} · ${esc(x.state)}</p></section>`).join('') || empty('No entries match.')}</div>`;
    const back = ['rsa', 'psa'].includes(r) ? null : '#/home';
    return layout({ top: back ? topBack('Audit Trail', back) : topTitle('Audit Trail'), body, nav: back ? '' : 'audit' });
  };
  SCREENS.officers = () => {
    if (role() !== 'admin') return SCREENS.home();
    const load = (k) => db.papd.filter((p) => (p.stage === 'To recommend' && p.rec === k) || (p.stage === 'To certify' && p.cert === k)).length;
    const body = `<p class="sub">Officers, their title, area and leave. Round robin skips officers on leave, and reassignment shows each officer’s workload.</p>
      <div class="list">${Object.entries(db.papdOfficers).map(([k, o]) => `<button type="button" class="card person" style="text-align:start;width:100%" data-act="off-edit" data-id="${k}"><span class="avatar avatar--sm${o.leave ? ' avatar--grey' : ''}">${esc(o.initials)}</span>
        <span class="person__text"><span class="person__name" style="display:block">${esc(o.name)}</span><span class="person__meta">${esc(o.title)} · ${esc(o.area)} · ${load(k)} open${o.leave ? ` · leave ${esc(fmtDate(o.leaveFrom))} – ${esc(fmtDate(o.leaveTo))}` : ''}</span></span>
        ${o.leave ? pill('On leave', 'amber') : pill('Available', 'green')}</button>`).join('')}</div>
      <p class="field__hint">Officers are added in user management; here you can change their title, area and leave. No officer can be deleted.</p>`;
    return layout({ top: topBack('PAPD Officer List', '#/home'), body });
  };

  // ----- Actions for the new roles -----
  const dateInp = (name, label, value, extra = '') => inp(name, label, value, 'date', extra);
  const JOB_STATE_LIST = ['Selangor', 'Kuala Lumpur', 'Negeri Sembilan', 'Perak', 'Johor', 'Pulau Pinang', 'Kedah', 'Melaka', 'Sabah', 'Sarawak'];
  function valueSheet(title, hint, unit, value, min, onSave) {
    openSheet(`${sheetHead(title, esc(hint))}${inp('v', `New value (${unit})`, value, 'number', `min="${min}" step="1" inputmode="numeric"`)}<p class="field__hint" style="margin-block-start:-4px">Current value: ${value}. The earlier value is kept in the change log.</p>${sheetFoot('Save with Change Log')}`, (fd, form) => {
      const v = Number(fd.get('v'));
      if (!Number.isInteger(v) || v < min) return fieldError(form, 'v', `Enter a whole number of ${min} or more.`);
      if (v !== value) onSave(v);
      return true;
    });
  }
  Object.assign(ACTIONS, {
    'set-num': (el) => {
      const g = GENERAL.find((x) => x[0] === el.dataset.k); if (!g || role() !== 'rsa') return;
      const old = db.config[g[0]];
      valueSheet(`Edit ${g[1]}`, g[3], g[2], old, g[4], (v) => { cfgLog('Recruitment', g[1], g[2] === 'RM' ? rm(old) : old, g[2] === 'RM' ? rm(v) : v); db.config[g[0]] = v; applyConfig(); save(); toast('Saved and logged.'); });
    },
    'set-sla': (el) => {
      const k = el.dataset.k; if (!(k in db.config.sla) || role() !== 'rsa') return;
      const old = db.config.sla[k];
      valueSheet(`Edit SLA – ${k}`, 'Working days allowed before a case is flagged past SLA.', 'working days', old, 1, (v) => { cfgLog('Recruitment', `SLA duration – ${k}`, `${old} working days`, `${v} working days`); db.config.sla[k] = v; applyConfig(); save(); toast('Saved and logged.'); });
    },
    'set-state': (el) => {
      if (role() !== 'rsa') return;
      const old = db.config.stateRules.find((x) => x.state === el.dataset.k); const x = old || { state: '', basketLimit: 100, pairedState: '', assignByIndustry: false, weekend: 'Saturday, Sunday' };
      openSheet(`${sheetHead(old ? `Edit state rule – ${old.state}` : 'Add state rule', 'Applies to cases received after you save.')}
        ${old ? `<div class="field"><span class="field__label">State</span><p class="detail__value">${esc(x.state)}</p></div>` : selectField('state', 'State', [['', 'Select…'], ...JOB_STATE_LIST.filter((s) => !db.config.stateRules.some((r) => r.state === s))], '')}
        ${inp('limit', 'Work basket limit', x.basketLimit, 'number', 'min="1" step="1" inputmode="numeric"')}${selectField('paired', 'Paired state', [['', 'Select…'], ...JOB_STATE_LIST.filter((s) => s !== x.state)], x.pairedState)}
        ${selectField('mode', 'Assignment', [['rr', 'Round robin'], ['msic', 'By industry (MSIC)']], x.assignByIndustry ? 'msic' : 'rr')}${selectField('weekend', 'Weekend', ['Saturday, Sunday', 'Friday, Saturday'], x.weekend)}
        ${sheetFoot('Save with Change Log')}`, (fd, form) => {
        const state = old ? old.state : String(fd.get('state') || ''); const limit = Number(fd.get('limit'));
        if (!state) return fieldError(form, 'state', 'Choose the state.');
        if (!Number.isInteger(limit) || limit < 1) return fieldError(form, 'limit', 'Enter a limit of 1 or more.');
        if (!fd.get('paired')) return fieldError(form, 'paired', 'Choose the paired state.');
        const n = { state, basketLimit: limit, pairedState: String(fd.get('paired')), assignByIndustry: fd.get('mode') === 'msic', weekend: String(fd.get('weekend')) };
        const show = (r) => (r ? `limit ${r.basketLimit}, paired ${r.pairedState}, ${r.assignByIndustry ? 'by industry' : 'round robin'}, weekend ${r.weekend}` : '—');
        cfgLog('Recruitment', `State rule – ${state}`, show(old), show(n));
        if (old) Object.assign(old, n); else db.config.stateRules.push(n);
        save(); toast('Saved and logged.');
      });
    },
    'set-holiday': (el) => {
      if (role() !== 'rsa') return;
      const old = db.config.holidays.find((h) => h.id === el.dataset.k); const h = old || { date: '', name: '', state: 'All states' };
      openSheet(`${sheetHead(old ? `Edit ${old.name}` : 'Add public holiday', 'Skipped when ageing is counted in working days.')}
        ${dateInp('date', 'Date', h.date)}${inp('name', 'Holiday name', h.name, 'text', 'maxlength="80"')}${selectField('state', 'Applies to', ['All states', ...JOB_STATE_LIST], h.state)}${sheetFoot('Save with Change Log')}`, (fd, form) => {
        const date = String(fd.get('date') || ''); const name = String(fd.get('name') || '').trim();
        if (!date) return fieldError(form, 'date', 'Choose the date.');
        if (!name) return fieldError(form, 'name', 'Enter the holiday name.');
        const n = { id: old?.id || `h${Date.now()}`, date, name, state: String(fd.get('state')) };
        const show = (x) => (x ? `${fmtDate(x.date)} ${x.name} (${x.state})` : '—');
        cfgLog('Recruitment', `Public holiday – ${name}`, show(old), show(n));
        if (old) Object.assign(old, n); else db.config.holidays.push(n);
        save(); toast('Saved and logged.');
      });
    },
    'psa-target': () => {
      if (role() !== 'psa') return;
      const old = db.papdConfig.reviewTargetDays;
      valueSheet('Edit review target', 'Working days per stage before a case is flagged past the review target.', 'working days', old, 1, (v) => { cfgLog('PAPD', 'Review target', `${old} working days`, `${v} working days`); db.papdConfig.reviewTargetDays = v; applyConfig(); save(); toast('Saved and logged.'); });
    },
    'psa-weights': () => {
      if (role() !== 'psa') return;
      const w = db.papdConfig.weights;
      openSheet(`${sheetHead('Edit score weights', 'The weights must add up to 100%. Cases already received keep their score.')}
        ${w.map(([l, v], i) => inp(`w${i}`, `${esc(l)} (%)`, v, 'number', 'min="0" max="100" step="1" inputmode="numeric"')).join('')}${errSlot('sum')}${sheetFoot('Save with Change Log')}`, (fd, form) => {
        const vals = w.map((_, i) => Number(fd.get(`w${i}`)));
        if (vals.some((v) => !Number.isInteger(v) || v < 0 || v > 100)) return fieldError(form, 'w0', 'Every weight must be a whole number from 0 to 100.');
        const sum = vals.reduce((a, b) => a + b, 0);
        if (sum !== 100) { const e = form.querySelector('[data-for="sum"]'); e.textContent = `The weights add up to ${sum}%. They must add up to 100%.`; e.hidden = false; return false; }
        const show = (arr) => arr.map(([l, v]) => `${l.replace('Company job losses (LOE)', 'LOE')} ${v}%`).join(', ');
        const next = w.map(([l], i) => [l, vals[i]]);
        cfgLog('PAPD', 'Score weights', show(w), show(next)); db.papdConfig.weights = next; applyConfig(); save(); toast('Saved and logged.');
      });
    },
    'psa-rule': (el) => {
      if (role() !== 'psa') return;
      const old = db.papdConfig.exemptionRules.find((x) => x.id === el.dataset.k); const x = old || { name: '', kind: 'languageNotIn', value: '', active: true };
      openSheet(`${sheetHead(old ? `Edit ${old.name}` : 'Add exemption rule', 'Applies to cases received after you save.')}
        ${inp('name', 'Rule name', x.name, 'text', 'maxlength="80"')}${selectField('kind', 'Condition', [['languageNotIn', 'Post needs a language other than…'], ['salaryAtLeast', 'Salary is at least…']], x.kind)}
        ${inp('value', 'Value', x.value, 'text', 'maxlength="120"')}<p class="field__hint" style="margin-block-start:-4px">Languages separated by commas, or the salary in RM.</p>${selectField('active', 'Status', [['yes', 'Active'], ['no', 'Inactive']], x.active ? 'yes' : 'no')}
        ${sheetFoot('Save with Change Log')}`, (fd, form) => {
        const name = String(fd.get('name') || '').trim(); const value = String(fd.get('value') || '').trim(); const kind = String(fd.get('kind'));
        if (!name) return fieldError(form, 'name', 'Enter the rule name.');
        if (!value) return fieldError(form, 'value', 'Enter the value.');
        if (kind === 'salaryAtLeast' && !(Number(value) > 0)) return fieldError(form, 'value', 'Enter the salary as a number.');
        const n = { id: old?.id || `x${Date.now()}`, name, kind, value, active: fd.get('active') === 'yes' };
        const show = (r) => (r ? `${r.kind === 'languageNotIn' ? `languages other than ${r.value}` : `salary ${rm(r.value)} or more`} (${r.active ? 'active' : 'inactive'})` : '—');
        cfgLog('PAPD', `Exemption rule – ${name}`, show(old), show(n));
        if (old) Object.assign(old, n); else db.papdConfig.exemptionRules.push(n);
        save(); toast('Saved and logged.');
      });
    },
    'psa-template': (el) => {
      if (role() !== 'psa') return;
      const k = el.dataset.k; const t = db.papdConfig.letterTemplates[k]; if (t === undefined) return;
      openSheet(`${sheetHead(`Edit the ${k} template`, 'Placeholders in braces, such as {employer} and {papdRef}, are filled in from the case when the letter is issued.')}
        <div class="field"><label class="field__label" for="f-text">Wording</label><textarea class="textarea" id="f-text" name="text" rows="12" maxlength="3000">${esc(t)}</textarea>${errSlot('text')}</div>${sheetFoot('Save with Change Log')}`, (fd, form) => {
        const text = String(fd.get('text') || '').trim();
        if (text.length < 40) return fieldError(form, 'text', 'The letter needs at least 40 characters.');
        if (text !== t) { cfgLog('PAPD', `Letter template – ${k}`, 'Earlier wording kept', 'Wording changed'); db.papdConfig.letterTemplates[k] = text; applyConfig(); }
        save(); toast('Saved and logged.');
      });
    },
    'off-edit': (el) => {
      if (role() !== 'admin') return;
      const k = el.dataset.id; const o = db.papdOfficers[k]; if (!o) return;
      openSheet(`${sheetHead(`Edit ${o.name}`, `Updated by ${esc(me().name)}`)}
        ${selectField('title', 'Officer title', PAPD_TITLES, o.title)}${inp('area', 'Area', o.area, 'text', 'maxlength="40"')}${dateInp('from', 'Leave from (optional)', o.leaveFrom || '')}${dateInp('to', 'Leave to (optional)', o.leaveTo || '')}
        <p class="field__hint">Round robin skips an officer while they are on leave.</p>${sheetFoot('Save')}`, (fd, form) => {
        const area = String(fd.get('area') || '').trim(); const from = String(fd.get('from') || ''); const to = String(fd.get('to') || '');
        if (!area) return fieldError(form, 'area', 'Enter the area.');
        if (!!from !== !!to) return fieldError(form, from ? 'to' : 'from', 'Enter both leave dates, or neither.');
        if (from && to < from) return fieldError(form, 'to', 'The leave cannot end before it starts.');
        Object.assign(o, { title: String(fd.get('title')), area, leaveFrom: from, leaveTo: to, leave: to ? `until ${fmtDate(to)}` : '' });
        applyConfig(); save(); toast('Officer updated.');
      });
    },
    'emp-interview': (el) => {
      const c = caseById(el.dataset.id); if (!c || role() !== 'emp' || c.employer !== empName() || !isOpen(c)) return;
      const cands = c.candidates.filter((x) => x.sentAt && !x.interview);
      if (!cands.length) { toast('Every candidate sent to you already has an interview.'); return; }
      openSheet(`${sheetHead('Set Interview', `${esc(c.title)} · ${esc(c.id)}`)}
        ${inp('at', 'Interview date and time', '', 'datetime-local')}${selectField('mode', 'Mode', ['Employer alone', 'With recruitment officer'], 'Employer alone')}
        <div class="field"><span class="field__label">Candidates</span>${cands.map((x) => `<label class="check-row"><input type="checkbox" name="cand" value="${x.id}" checked> <span>${esc(x.name)}</span></label>`).join('')}${errSlot('cand')}</div>
        ${sheetFoot('Set Interview')}`, (fd, form) => {
        const at = String(fd.get('at') || ''); const ids = fd.getAll('cand');
        if (!at) return fieldError(form, 'at', 'Choose the interview date and time.');
        if (!ids.length) { const e = form.querySelector('[data-for="cand"]'); e.textContent = 'Choose at least one candidate.'; e.hidden = false; return false; }
        const id = `i${c.interviews.length + 1}`;
        c.interviews.push({ id, at, mode: String(fd.get('mode')), candidates: ids, reminderAt: null, proof: null, results: {} });
        ids.forEach((cid) => { c.candidates.find((x) => x.id === cid).interview = id; });
        c.status = 'Waiting for interview result';
        log(c, `Interview set for ${fmtDT(at)} with ${plural(ids.length, 'candidate')}`);
        if (D.USERS.some((u) => u.id === c.officer)) addAlert(c.officer, 'recruitment', 'case', 'The employer set an interview', `${c.id} · ${c.title} · ${fmtDM(at)}`, `#/case/${c.id}/interviews`, 'Cases');
        save(); toast('Interview set.');
      });
    },
    'emp-cancel': (el) => {
      const c = caseById(el.dataset.id); if (!c || role() !== 'emp' || c.employer !== empName() || !isOpen(c)) return;
      openSheet(`${sheetHead('Cancel this vacancy?', `${esc(c.title)} · ${esc(c.id)}. PERKESO is told and the case is closed.`)}
        <div class="field"><label class="field__label" for="f-reason">Reason</label><textarea class="textarea" id="f-reason" name="reason" maxlength="500"></textarea>${errSlot('reason')}</div>${sheetFoot('Cancel Vacancy', 'danger')}`, (fd, form) => {
        const reason = String(fd.get('reason') || '').trim();
        if (!reason) return fieldError(form, 'reason', 'Enter why you are cancelling the vacancy.');
        c.status = 'Closed'; c.vacancyCancelled = true; c.closed = { reason: `Vacancy cancelled by the employer: ${reason}`, date: nowISO(), filled: filledOf(c) };
        log(c, `The employer cancelled the vacancy: ${reason}`);
        if (D.USERS.some((u) => u.id === c.officer)) addAlert(c.officer, 'recruitment', 'case', 'Vacancy cancelled by the employer', `${c.id} · ${c.title}`, `#/case/${c.id}`, 'Cases');
        save(); toast('Vacancy cancelled.');
      });
    },
    'rk-register': (el) => rkRegister(el.dataset.id),
    'nz-update': (el) => {
      const x = db.inspections.find((y) => y.id === el.dataset.id); if (!x || !isHQ()) return;
      openSheet(`${sheetHead('Update the action status', `${esc(x.id)} · ${esc(x.title)}`)}${selectField('status', 'Status', NZ.STATUSES, x.status)}
        <div class="field"><label class="field__label" for="f-note">Action note or reply</label><textarea class="textarea" id="f-note" name="note" rows="4" maxlength="2000"></textarea>${errSlot('note')}<p class="field__hint">The reporter sees this note.</p></div>${sheetFoot('Save Action')}`, (fd, form) => {
        const note = String(fd.get('note') || '').trim();
        if (note.length < 3) return fieldError(form, 'note', 'Enter a note.');
        const status = String(fd.get('status'));
        x.status = status; x.updatedAt = nowISO(); x.history.push({ at: nowISO(), by: me().name, status, note });
        if (D.USERS.some((u) => u.id === x.raisedBy)) addAlert(x.raisedBy, 'recruitment', 'case', `ES inspection ${x.id}: ${status}`, note.slice(0, 80), `#/nz/${x.id}`, 'Cases');
        save(); toast('Action saved.');
      });
    },
  });

  /** HQ registers a special referral and assigns an RS officer; the same sheet edits or reassigns an active one. */
  function rkRegister(id) {
    if (!isHQ()) return;
    const r = id ? db.referrals.find((x) => x.id === id) : null; if (id && !r) return;
    const rs = Object.keys(D.OFFICERS).filter((k) => D.OFFICERS[k].group === 'RS' && (!D.OFFICERS[k].leave || k === r?.officer));
    const f = r || { name: '', ic: '', phone: '', email: '', receivedAt: nowISO().slice(0, 10), category: RK.CATEGORIES[0], urgency: 'Normal', officer: '', employmentStatus: 'Unemployed', carumanAssist: '', motivation: '', mfjStatus: '' };
    const sel = (name, label, list, v) => selectField(name, label, list, v);
    openSheet(`${sheetHead(r ? `Edit ${r.id}` : 'Register special referral', 'Set by HQ. The RS officer updates profiling and interventions.')}
      ${inp('name', 'Full name', f.name, 'text', 'maxlength="80"')}${inp('ic', 'IC number', f.ic, 'text', 'inputmode="numeric" data-digits maxlength="12"')}<p class="field__hint" style="margin-block-start:-4px">12 digits</p>
      ${inp('phone', 'Phone (optional)', f.phone, 'tel')}${inp('email', 'E-mail (optional)', f.email, 'email')}${dateInp('receivedAt', 'Date received', f.receivedAt, `max="${nowISO().slice(0, 10)}"`)}
      ${sel('category', 'Category', RK.CATEGORIES, f.category)}${sel('urgency', 'Urgency', ['Normal', 'High', 'Critical'], f.urgency)}
      ${sel('officer', 'Assigned RS officer', [['', 'Select…'], ...rs.map((k) => [k, `${D.OFFICERS[k].name} · ${D.OFFICERS[k].state} · ${db.referrals.filter((x) => x.officer === k && rkActive(x)).length} active`])], f.officer)}
      ${sel('employmentStatus', 'Employment status', ['Unemployed', 'Retrenched', 'Employed', 'Self-employed'], f.employmentStatus)}
      ${sel('carumanAssist', 'Caruman Assist (optional)', [['', '—'], 'Yes', 'No'], f.carumanAssist)}${sel('motivation', 'Motivation stage (optional)', [['', '—'], 'Low', 'Medium', 'High'], f.motivation)}
      ${sel('mfjStatus', 'MYFutureJobs status (optional)', [['', '—'], 'Active', 'Inactive', 'Not registered'], f.mfjStatus)}${sheetFoot(r ? 'Save' : 'Register')}`, (fd, form) => {
      const ic = String(fd.get('ic') || '').replace(/\D/g, ''); const name = String(fd.get('name') || '').trim();
      if (!name) return fieldError(form, 'name', 'Enter the person’s name.');
      if (ic.length !== 12) return fieldError(form, 'ic', 'Enter the 12-digit IC number.');
      if (db.referrals.some((x) => x.id !== r?.id && x.ic === ic)) return fieldError(form, 'ic', 'This person already has a special referral. Open the existing record instead.');
      if (!fd.get('receivedAt')) return fieldError(form, 'receivedAt', 'Choose the date received.');
      if (!fd.get('officer')) return fieldError(form, 'officer', 'Choose an RS officer.');
      const v = { name, ic, phone: String(fd.get('phone') || ''), email: String(fd.get('email') || ''), receivedAt: String(fd.get('receivedAt')), category: String(fd.get('category')), urgency: String(fd.get('urgency')),
        officer: String(fd.get('officer')), employmentStatus: String(fd.get('employmentStatus')), carumanAssist: String(fd.get('carumanAssist') || ''), motivation: String(fd.get('motivation') || ''), mfjStatus: String(fd.get('mfjStatus') || '') };
      const to = D.OFFICERS[v.officer].name;
      if (r) {
        const moved = r.officer !== v.officer;
        Object.assign(r, v); r.activity.unshift({ at: nowISO(), by: me().name, text: moved ? `Reassigned to ${to}` : 'Updated the referral record' });
        toast(moved ? `Reassigned to ${to}.` : 'Referral updated.');
      } else {
        const year = v.receivedAt.slice(0, 4);
        const n = Math.max(0, ...db.referrals.filter((x) => x.id.includes(`-${year}-`)).map((x) => Number(x.id.slice(-3)))) + 1;
        const nid = `RK-${year}-${String(n).padStart(3, '0')}`;
        db.referrals.push({ ...v, id: nid, status: 'Open', remarks: '', profile: {}, activity: [{ at: nowISO(), by: me().name, text: `Registered and assigned to ${to}` }] });
        if (D.USERS.some((u) => u.id === v.officer)) addAlert(v.officer, 'recruitment', 'people', 'New special referral assigned to you', `${nid} · ${name}`, `#/referral/${nid}`, 'Cases');
        lastSheet = { act: 'rk-register', id: nid }; toast(`Registered as ${nid}.`);
      }
      save();
    }, { tall: true });
  }

  // About panel (desktop only): quick sign-in for showcasing.
  document.getElementById('about-users').innerHTML = D.USERS.map((u) => `<li><button type="button" class="about__user" data-act="use-account" data-id="${u.id}"><strong>${esc(u.name)}</strong><span>${esc(u.access.map((a) => a.roleLabel).join(' · '))}</span></button></li>`).join('');

  render();
})();
