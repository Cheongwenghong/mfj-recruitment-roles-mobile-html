/* Version 3: the roles the web demo has that the first mobile demo left out (Employer, Supervisor (HQ) and the two
   System Administrators), their settings, change logs and audit trail, other states for HQ, and editable PAPD officers.
   Everything is mock data kept in this browser. */
(function () {
  'use strict';
  const D = window.MFJ_DATA;
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  const TODAY = new Date(`${D.TODAY}T12:00`);
  function ago(days, hour = 10) { const t = new Date(TODAY); t.setDate(t.getDate() - days); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}T${pad(hour)}:00`; }
  const act = (at, by, text) => ({ at, by, text });

  D.USERS.push(
    { id: 'kamal', name: 'Kamal bin Ariffin', initials: 'KA', email: 'kamal.ariffin@perkeso.gov.my', office: 'PERKESO Ibu Pejabat',
      access: [{ dept: 'recruitment', role: 'sup', hq: true, roleLabel: 'Supervisor (HQ)', scope: 'All states (national scope)', chips: ['Supervisor (HQ)', 'All states'] }] },
    { id: 'rahim', name: 'Encik Rahim (HR Manager)', initials: 'ER', email: 'rahim@majutek.example.my', office: 'Syarikat Maju Teknologi Sdn Bhd',
      access: [{ dept: 'recruitment', role: 'emp', employer: 'Syarikat Maju Teknologi Sdn Bhd', roleLabel: 'Employer', scope: 'Own vacancies', chips: ['Employer', 'Own vacancies'] }] },
    { id: 'hakim', name: 'Hakim bin Salleh', initials: 'HS', email: 'hakim.salleh@perkeso.gov.my', office: 'PERKESO Ibu Pejabat',
      access: [{ dept: 'recruitment', role: 'rsa', roleLabel: 'System Administrator', scope: 'Recruitment settings', chips: ['System Administrator', 'Recruitment settings'] }] },
    { id: 'nadia', name: 'Nadia binti Rahim', initials: 'NR', email: 'nadia.rahim@perkeso.gov.my', office: 'PERKESO Ibu Pejabat',
      access: [{ dept: 'papd', role: 'psa', roleLabel: 'System Administrator', scope: 'PAPD settings', chips: ['System Administrator', 'PAPD settings'] }] },
  );

  const LETTER_TEMPLATES = {"Approval with interview": "To: {employer}\n{address}\n\nPAPD reference: {papdRef}\nPost: {jobTitle}\n\nYour application to hire {hiringType} staff is supported. {number} of the {postsAsked} post(s) asked are approved, after the interviews of local candidates.\n\nYour case has been sent to {destination}. Please continue your application there.\n\nThe QR code on this letter can be scanned to check that it is genuine.", "Approval without interview": "To: {employer}\n{address}\n\nPAPD reference: {papdRef}\nPost: {jobTitle}\n\nYour application to hire {hiringType} staff is supported. {number} of the {postsAsked} post(s) asked are approved.\n\nYour case has been sent to {destination}. Please continue your application there.\n\nThe QR code on this letter can be scanned to check that it is genuine.", "Rejection": "To: {employer}\n{address}\n\nPAPD reference: {papdRef}\nPost: {jobTitle}\n\nYour application to hire {hiringType} staff for this post is not supported.\n\nYou may advertise the vacancy again on MYFutureJobs, and PERKESO will continue to send you local candidates.\n\nThe QR code on this letter can be scanned to check that it is genuine."};
  const STATE_RULES = [
    { state: 'Selangor', basketLimit: 120, pairedState: 'Negeri Sembilan', assignByIndustry: false, weekend: 'Saturday, Sunday' },
    { state: 'Kuala Lumpur', basketLimit: 100, pairedState: 'Selangor', assignByIndustry: false, weekend: 'Saturday, Sunday' },
    { state: 'Johor', basketLimit: 90, pairedState: 'Melaka', assignByIndustry: true, weekend: 'Saturday, Sunday' },
    { state: 'Kedah', basketLimit: 60, pairedState: 'Pulau Pinang', assignByIndustry: false, weekend: 'Friday, Saturday' },
  ];
  const HOLIDAYS = [
    { id: 'h1', date: '2026-10-20', name: 'Deepavali', state: 'All states' },
    { id: 'h2', date: '2026-12-11', name: 'Birthday of the Sultan of Selangor', state: 'Selangor' },
    { id: 'h3', date: '2026-12-25', name: 'Christmas Day', state: 'All states' },
  ];
  const WEIGHTS = [['Salary', 20], ['Qualification', 15], ['Experience', 15], ['Skills', 10], ['Company job losses (LOE)', 15], ['Contribution status', 15], ['Interview done', 10]];

  const base = D.seed;
  D.seed = function seedV3() {
    const db = base();
    db.config = { reRsLimit: 6000, resultReminderDays: 5, minAdvertDays: D.RULES.minAdvertDays, submissionWindowDays: 30, minLocalInterviewed: D.RULES.minProof,
      sla: { ...D.SLA }, stateRules: STATE_RULES.map((r) => ({ ...r })), holidays: HOLIDAYS.map((h) => ({ ...h })), skippedStatuses: ['On leave', 'Transferred'] };
    db.papdConfig = { reviewTargetDays: D.RULES.papdTargetDays, weights: WEIGHTS.map(([l, w]) => [l, w]),
      exemptionRules: [
        { id: 'x1', name: 'Language local candidates do not have', kind: 'languageNotIn', value: 'Malay, English, Mandarin, Tamil', active: true },
        { id: 'x2', name: 'Senior expatriate salary', kind: 'salaryAtLeast', value: '25000', active: true },
      ], letterTemplates: { ...LETTER_TEMPLATES } };
    db.papdOfficers = {};
    for (const [k, o] of Object.entries(D.PAPD_OFFICERS)) db.papdOfficers[k] = { ...o, leaveFrom: o.leave ? '2026-11-23' : '', leaveTo: o.leave ? '2026-12-04' : '' };
    db.changeLog = [
      { id: 'cl1', area: 'Recruitment', at: '2026-09-30T10:00', by: 'Hakim bin Salleh', setting: 'SLA duration – PAPD', from: '25 working days', to: '30 working days' },
      { id: 'cl2', area: 'PAPD', at: '2026-10-05T11:30', by: 'Nadia binti Rahim', setting: 'Score weights', from: 'Salary 25%, Qualification 15%, Experience 15%, Skills 10%, LOE 15%, Contribution 15%, Interview 5%', to: 'Salary 20%, Qualification 15%, Experience 15%, Skills 10%, LOE 15%, Contribution 15%, Interview 10%' },
      { id: 'cl3', area: 'Recruitment', at: ago(14), by: 'Hakim bin Salleh', setting: 'Result reminder days', from: '7 days', to: '5 days' },
      { id: 'cl4', area: 'Recruitment', at: ago(8), by: 'Hakim bin Salleh', setting: 'RE / RS salary limit', from: 'RM 5,000', to: 'RM 6,000' },
      { id: 'cl5', area: 'PAPD', at: ago(12), by: 'Nadia binti Rahim', setting: 'Review target', from: '7 working days', to: '5 working days' },
      { id: 'cl6', area: 'PAPD', at: ago(6), by: 'Nadia binti Rahim', setting: 'Exemption rule – Senior expatriate salary', from: 'RM 30,000', to: 'RM 25,000' },
    ];
    const au = (dept, k, user, role, action, record, state) => ({ id: `ga-${dept}-${k}`, dept, at: ago(k, 9 + k), user, role, action, record, state });
    db.audit = [
      au('recruitment', 1, 'Siti Aminah binti Yusof', 'Recruitment Officer (RE)', 'Recorded employer contact', 'RC-2026-000418', 'Selangor'),
      au('recruitment', 2, 'Lim Wei Ming', 'Recruitment Officer (RS)', 'Endorsed HOR and sent to PAPD', 'RC-2026-000402', 'Selangor'),
      au('recruitment', 3, 'Rosnah binti Ismail', 'Supervisor', 'Reassigned 1 case(s)', 'RC-2026-000377', 'Selangor'),
      au('recruitment', 4, 'Encik Rahim (HR Manager)', 'Employer', 'Set interview', 'RC-2026-000418', 'Selangor'),
      au('recruitment', 5, 'Kamal bin Ariffin', 'Supervisor (HQ)', 'Registered special referral', 'RK-2026-101', 'National'),
      au('recruitment', 6, 'Hakim bin Salleh', 'System Administrator', 'Changed RE / RS salary limit', 'RE / RS salary limit', 'National'),
      au('papd', 1, 'Farah binti Aziz', 'PAPD Admin Officer', 'Corrected form information', 'PAPD-2026-00027', 'National'),
      au('papd', 2, 'Azman bin Yahya', 'Recommending Officer', 'Submitted recommendation', 'PAPD-2026-00033', 'National'),
      au('papd', 3, 'Halimah binti Omar', 'Certifying Officer', 'Certified and issued letter', 'PAPD-2026-00027', 'National'),
      au('papd', 4, 'Nadia binti Rahim', 'System Administrator', 'Changed Review target', 'Review target', 'National'),
    ];
    otherStates(db);
    Object.assign(db.targets, { hafiz: { done: 2, target: 4, filled: 2 }, mei: { done: 2, target: 4, filled: 2 }, kumar: { done: 2, target: 4, filled: 3 } });
    db.alerts.push(
      { id: 'a-r1', user: 'rahim', dept: 'recruitment', at: ago(1, 9), icon: 'clock', title: 'Interview results are due', body: 'RC-2026-000418 · Network Technician · record hired or rejected', link: '#/vacancy/RC-2026-000418/interviews', kind: 'Cases', read: false },
      { id: 'a-r2', user: 'rahim', dept: 'recruitment', at: ago(6, 10), icon: 'people', title: 'PERKESO sent you candidates', body: 'RC-2026-000418 · 2 candidates', link: '#/vacancy/RC-2026-000418/candidates', kind: 'Cases', read: true },
      { id: 'a-k1', user: 'kamal', dept: 'recruitment', at: ago(1, 8), icon: 'sla', title: 'Special referral closures need review', body: 'Closure review is waiting for your decision', link: '#/referrals?tab=closure', kind: 'Cases', read: false },
      { id: 'a-k2', user: 'kamal', dept: 'recruitment', at: ago(2, 11), icon: 'people', title: 'New ES inspection report', body: 'A report from Kuala Lumpur needs an action status', link: '#/nz', kind: 'Cases', read: false },
      { id: 'a-h1', user: 'hakim', dept: 'recruitment', at: ago(3, 9), icon: 'form', title: 'Settings changed', body: 'RE / RS salary limit is now RM 6,000', link: '#/changelog', kind: 'Cases', read: true },
      { id: 'a-n1', user: 'nadia', dept: 'papd', at: ago(2, 9), icon: 'form', title: 'Exemption rule changed', body: 'Senior expatriate salary is now RM 25,000', link: '#/changelog', kind: 'PAPD', read: true },
    );
    return db;
  };

  /** HQ has a national scope: some cases in other states, made from Selangor cases of the same group. */
  function otherStates(db) {
    const plan = [['Kuala Lumpur', 'hafiz', 'RE', 8], ['Negeri Sembilan', 'mei', 'RE', 6], ['Perak', 'kumar', 'RS', 6]];
    const OPEN = ['New', 'In progress', 'Waiting for interview result', 'Closed'];
    let n = Math.max(600, ...db.cases.map((c) => Number(c.id.slice(-4)) || 0));
    for (const [state, key, group, count] of plan) {
      const o = D.OFFICERS[key];
      const pool = db.cases.filter((c) => c.state === 'Selangor' && c.group === group && !c.papdOnly && c.interviews.length < 2);
      pool.slice(0, count).forEach((src, i) => {
        n++;
        const c = JSON.parse(JSON.stringify(src));
        c.id = `RC-2026-000${n}`; c.vac = `VAC-89${n}`; c.state = state; c.officer = key; c.assignment = 'Round robin';
        if (!OPEN.includes(c.status)) c.status = i % 2 ? 'In progress' : 'Waiting for interview result';
        delete c.papd; delete c.form; delete c.windowClose; delete c.reassigned;
        if (c.status === 'Closed') c.closed = c.closed || { reason: 'Closed with offer', date: ago(5), filled: c.filledLocally || 2 };
        else delete c.closed;
        if (c.contact) c.contact = { ...c.contact, by: key };
        c.activity = [act(c.received, 'System', `Case created and assigned to ${o.name} by round robin (${group}, ${state})`)];
        db.cases.push(c);
      });
    }
  }
})();
