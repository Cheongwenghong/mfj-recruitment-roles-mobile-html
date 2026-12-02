/* Version 2 content, following PERKESO Report Card V2.5 and the recruitment feedback:
   employer contact details, special referrals (Rujukan Khas), ES inspection (Naziran ES), and extra mock
   records so that each type of figure an officer sees shows between 2 and 7. Everything is mock data. */
(function () {
  'use strict';

  const D = window.MFJ_DATA;
  /** The demo's "today". The hand-written records are dated around it. */
  D.TODAY = '2026-11-27';

  // An RS officer, so special referrals can be shown on the phone.
  D.USERS.splice(2, 0, {
    id: 'lim', name: 'Lim Wei Ming', initials: 'LW', email: 'lim.weiming@perkeso.gov.my', office: 'PERKESO Petaling Jaya',
    access: [{ dept: 'recruitment', role: 'ro', roleLabel: 'Recruitment Officer (RS)', scope: 'Own cases · Selangor · RS group', chips: ['Recruitment Officer (RS)', 'Selangor · RS group'] }],
  });

  /** Employer details for the employer contact card. */
  D.EMPLOYERS = {
    'Syarikat Maju Teknologi Sdn Bhd': { person: 'Nor Hayati binti Salleh', designation: 'HR Manager', phone: '03-8318 2215', email: 'hayati.salleh@majutek.example.my', reg: '201501012345 (1134567-K)', address: 'Level 12, Menara Maju, Jalan Teknokrat 5, 63000 Cyberjaya, Selangor' },
    'Pelabuhan Logistik Bhd': { person: 'Gopal a/l Krishnan', designation: 'Talent Acquisition Lead', phone: '03-3165 4412', email: 'gopal.k@pelabuhanlog.example.my', reg: '199701004512 (432190-A)', address: 'Lot 5, Jalan Pelabuhan Utara, 42000 Pelabuhan Klang, Selangor' },
    'Kilang Elektronik Selatan Sdn Bhd': { person: 'Tan Siew Lan', designation: 'Senior HR Executive', phone: '07-599 1234', email: 'siewlan.tan@kes.example.my', reg: '200301028811 (612345-M)', address: 'PLO 112, Kawasan Perindustrian Senai, 81400 Senai, Johor' },
    'Hospitaliti Ibu Kota Sdn Bhd': { person: 'Farid bin Mansor', designation: 'Director of People', phone: '03-2141 8820', email: 'farid.mansor@hikota.example.my', reg: '201101034567 (998877-P)', address: 'Lot 3, Jalan Bukit Bintang, 55100 Kuala Lumpur' },
    'Awan Digital Sdn Bhd': { person: 'Jason Chew', designation: 'Head of Talent', phone: '03-7620 1188', email: 'jason.chew@awandigital.example.my', reg: '201801021234 (1287654-X)', address: '8 Jalan PJU 8/3, Damansara Perdana, 47820 Petaling Jaya, Selangor' },
    'Pasar Raya Jaya Sdn Bhd': { person: 'Rohani binti Kassim', designation: 'HR Executive', phone: '03-5541 7720', email: 'rohani.k@pasarrayajaya.example.my', reg: '199501012876 (334455-H)', address: 'No 2, Jalan Kristal 7/71, Seksyen 7, 40000 Shah Alam, Selangor' },
  };
  D.CONTACT_OUTCOMES = ['Reached the employer', 'No response', 'Call not answered', 'Follow-up needed'];

  D.REFERRAL = {
    STATUSES: ['Open', 'In progress', 'Pending closure', 'Closed', 'Transferred'],
    RESPONSES: ['Awaiting feedback', 'Shortlisted', 'Interview scheduled', 'Not shortlisted', 'Employer declined', 'Offered', 'Placed', 'Withdrawn'],
    CATEGORIES: ['Employment assistance', 'Retrenchment', 'Career assistance'],
    CLOSURE_REASONS: ['Candidate secured employment', 'Candidate withdrew or declined', 'Transferred to another service', 'Unable to contact after intervention', 'Other (explain in the justification)'],
  };

  D.INSPECTION = {
    UNITS: {
      ISP: ['Career carnival', 'Interview', 'Employer engagement', 'Industry partnership', 'Other'],
      Recruitment: ['Job order', 'Foreign workers', 'Expatriates', 'Protégé', 'MyStep', 'Profiling and CV referral', 'Special referral', 'Placement', 'Other'],
      Talent: ['Talent engagement', 'Talent pool', 'Jobseeker profiling', 'Career promotion', 'Other'],
      'CM OB LOE': ['OB LOE case management', 'OB profiling', 'OB intervention', 'Return to work (RTW)', 'Other'],
      Training: ['Training provider', 'Training registration', 'Training attendance', 'Training delivery', 'Other'],
      PMO: ['Programme monitoring', 'Performance reporting', 'Project coordination', 'Other'],
      MYFutureJobs: ['Account registration', 'Jobseeker profile', 'Employer portal', 'Job posting', 'Job matching', 'System technical issue', 'Other'],
    },
    CATEGORIES: ['Employer', 'Jobseeker', 'System'],
    STATUSES: ['Submitted', 'Under review', 'In action', 'More information needed', 'Resolved'],
    STATES: ['Johor', 'Kedah', 'Kelantan', 'Kuala Lumpur', 'Labuan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Perak', 'Perlis', 'Pulau Pinang', 'Putrajaya', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu'],
  };

  // ---------- Helpers ----------
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  /** A date `days` calendar days before the demo's today, as yyyy-mm-ddThh:mm. */
  function ago(days, hour = 10) {
    const t = new Date(`${D.TODAY}T${pad(hour)}:00`);
    t.setDate(t.getDate() - days);
    return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}T${pad(t.getHours())}:00`;
  }
  const act = (at, by, text) => ({ at, by, text });
  // Whole made-up names, so bin / binti and a/l / a/p always match the person.
  const NAMES = [
    'Amir bin Razak', 'Nadia binti Yahaya', 'Tan Mei Ling', 'Arjun a/l Suresh', 'Hakim bin Osman', 'Farah binti Khalid', 'Wong Wei Han', 'Priya a/p Ganesan',
    'Izzat bin Jamil', 'Sofea binti Rahman', 'Lim Kok Leong', 'Kavin a/l Raju', 'Haziq bin Ismail', 'Aina binti Zulkifli', 'Chong Siew Yee', 'Balqis binti Hamid',
    'Syahmi bin Ahmad', 'Daniel Lee Jun Hao', 'Nurul Ain binti Musa', 'Thivya a/p Kumar', 'Faris bin Hashim', 'Ong Li Ting', 'Aiman bin Zakaria', 'Siti Hajar binti Omar',
  ];
  const person = (i) => NAMES[i % NAMES.length];
  const icOf = (i) => `9${i % 10}0${1 + (i % 9)}${pad(10 + (i % 18))}14${pad(1000 + i, 4)}`.slice(0, 12);

  const base = D.seed;
  D.seed = function seedV2() {
    seq = 500; cand = 0; form = 900; // the same demo data every time, also after "Reset demo data"
    const db = base();
    contactDetails(db);
    raiseMinimums(db);
    addCases(db);
    addPapd(db);
    db.referrals = referrals();
    db.interventions = interventions(db.referrals);
    db.inspections = inspections();
    db.jobseekerRecords = jobseekers();
    addAlerts(db);
    db.next = { rk: 21, int: 41, nz: 31 };
    return db;
  };

  /** Every contact record gets an outcome, number of attempts and the next follow-up. */
  function contactDetails(db) {
    for (const c of db.cases) {
      if (c.contact) Object.assign(c.contact, { outcome: 'Reached the employer', reachedAt: c.contact.at, attempts: 2 });
    }
    const c418 = db.cases.find((c) => c.id === 'RC-2026-000418');
    Object.assign(c418.contact, { next: '2026-12-02', note: 'Spoke to Puan Nor Hayati; interviews at the Cyberjaya office. Employer confirmed 2 posts.' });
    for (const id of ['RC-2026-000431', 'RC-2026-000433']) {
      const c = db.cases.find((x) => x.id === id);
      c.contact = { at: ago(1, 15), by: c.officer, channel: 'Phone', note: 'No answer. Will call again.', outcome: 'Call not answered', attempts: 2, next: '2026-12-01' };
      c.activity.unshift(act(ago(1, 15), D.OFFICERS[c.officer].name, 'Contact attempt: call not answered'));
    }
  }

  /** Counts of 0 or 1 in the hand-written records go up to 2. */
  function raiseMinimums(db) {
    for (const c of db.cases) {
      const filled = Math.max(2, c.closed?.filled ?? c.filledLocally ?? 0);
      const unfilled = c.form ? Math.max(2, c.form.postsAsked) : c.closed ? 0 : 2;
      if (c.form) c.form.postsAsked = unfilled;
      c.filledLocally = filled;
      c.posts = Math.max(c.posts, filled + unfilled);
      if (c.closed) c.closed.filled = filled;
    }
    for (const p of db.papd) p.posts = Math.max(2, p.posts);
    db.targets.lim = { done: 2, target: 4, filled: 2 };
    db.targets.nurul = { done: 2, target: 4, filled: 2 };
  }

  // ---------- Recruitment cases ----------
  const EMP = {
    RE: ['Pelabuhan Logistik Bhd', 'Pasar Raya Jaya Sdn Bhd', 'Hospitaliti Ibu Kota Sdn Bhd'],
    RS: ['Syarikat Maju Teknologi Sdn Bhd', 'Awan Digital Sdn Bhd', 'Kilang Elektronik Selatan Sdn Bhd'],
  };
  const MSIC = { 'Pelabuhan Logistik Bhd': '52109', 'Pasar Raya Jaya Sdn Bhd': '47111', 'Hospitaliti Ibu Kota Sdn Bhd': '55101', 'Syarikat Maju Teknologi Sdn Bhd': '62010', 'Awan Digital Sdn Bhd': '63111', 'Kilang Elektronik Selatan Sdn Bhd': '26100' };
  const TITLES = {
    RE: ['Admin Assistant', 'Warehouse Assistant', 'Customer Service Officer', 'Production Technician', 'Account Clerk', 'Sales Coordinator', 'Quality Inspector', 'Logistics Clerk'],
    RS: ['Software Architect', 'Finance Manager', 'Process Engineer', 'Operations Manager', 'Data Scientist', 'Project Director', 'Security Lead', 'Design Engineer'],
  };
  const SENT = ['Sent to PAPD', 'PAPD result returned'];
  let seq = 500;
  let cand = 0;
  let form = 900;
  /** Sent-to-PAPD cases made here, linked to the PAPD cases made in addPapd(). */
  const toLink = [];

  function candidates(n, sentAt, extra = {}) {
    return Array.from({ length: n }, () => {
      cand++;
      return { id: `g${cand}`, name: person(cand), ic: icOf(cand), source: ['MYFutureJobs applicant', 'Talent bank', 'Bulk upload', 'Manual entry'][cand % 4], education: ['SPM', 'Diploma', 'Degree'][cand % 3], phone: `012-${pad(3000000 + cand * 137, 7)}`, email: `candidate${cand}@example.my`, profile: 'complete', sentAt, ...extra };
    });
  }

  function makeCase(officerId, status, category, ageing) {
    const o = D.OFFICERS[officerId];
    seq++;
    const employer = EMP[o.group][seq % 3];
    const foreign = status === 'Waiting for endorsement' || SENT.includes(status);
    const hiring = category === 'PAPD' ? 'Expatriate' : foreign ? 'Foreign worker' : 'None';
    const received = ago(Math.round(ageing * 1.45) + 1, 9);
    const sent = ago(Math.max(1, Math.round(ageing * 1.45) - 3), 11);
    const c = {
      id: `RC-2026-000${seq}`, vac: `VAC-${89000 + seq}`, title: TITLES[o.group][seq % 8], employer, category, hiring,
      salary: o.group === 'RS' ? 7500 + (seq % 8) * 900 : 2200 + (seq % 8) * 350, group: o.group, state: 'Selangor', msic: MSIC[employer],
      officer: officerId, assignment: 'Round robin', assignedAt: received, received, ageing, status, posts: 4, filledLocally: 2,
      contact: { at: ago(Math.round(ageing * 1.45), 14), by: officerId, channel: 'Phone', note: '', outcome: 'Reached the employer', reachedAt: ago(Math.round(ageing * 1.45), 14), attempts: 2, next: '2026-12-03' },
      firstSent: sent, finalSent: null, candidates: [], interviews: [],
      activity: [act(received, 'System', `Case created and assigned to ${o.name} by round robin (${o.group}, Selangor)`)],
    };
    if (status === 'New') {
      c.filledLocally = 2;
      c.contact = { at: ago(1, 15), by: officerId, channel: 'Phone', note: 'No answer. Will call again.', outcome: 'Call not answered', attempts: 2, next: '2026-12-01' };
      c.firstSent = null;
      c.candidates = candidates(2, null, { profile: 'complete' });
    } else {
      c.candidates = candidates(2, sent);
      c.activity.unshift(act(c.contact.at, o.name, 'Recorded employer contact (Phone)'), act(sent, o.name, 'Sent 2 candidates to the employer'));
    }
    if (status === 'Waiting for interview result') {
      c.candidates.forEach((x) => { x.interview = 'i1'; });
      c.interviews = [{ id: 'i1', at: ago(9, 10), mode: 'Employer alone', candidates: c.candidates.map((x) => x.id), reminderAt: ago(3, 9), proof: null, results: {} }];
    }
    if (status === 'Waiting for endorsement' || SENT.includes(status) || status === 'Closed') {
      c.candidates.push(...candidates(1, sent));
      c.candidates.forEach((x, i) => { x.interview = 'i1'; x.result = i === 0 ? 'Hired' : 'Rejected'; });
      c.interviews = [{ id: 'i1', at: ago(Math.round(ageing * 1.45) - 6, 10), mode: 'With recruitment officer', candidates: c.candidates.map((x) => x.id), reminderAt: null, proof: 'interview_proof.pdf', results: Object.fromEntries(c.candidates.map((x) => [x.id, x.result])), resultsBy: 'Employer' }];
      c.finalSent = sent;
    }
    if (status === 'Waiting for endorsement' || SENT.includes(status)) {
      form++;
      const type = hiring === 'Expatriate' ? 'HOR' : 'BAT';
      c.advertStart = received.slice(0, 10);
      c.advertDays = 34;
      c.windowClose = '2027-01-15';
      c.form = {
        ref: `${type}-2026-0${form}`, type: `${type} (${hiring})`, postsAsked: 2, language: 'English', submittedAt: ago(4, 16),
        status: status === 'Waiting for endorsement' ? 'Waiting for endorsement' : 'Endorsed', justification: 'The skills needed were not found among the local candidates interviewed.',
      };
      if (c.form.status === 'Endorsed') {
        Object.assign(c.form, { endorsedAt: ago(3, 10), endorsedBy: o.name });
        c.activity.unshift(act(ago(3, 10), o.name, `Endorsed ${c.form.ref} and sent it to PAPD`));
        toLink.push(c);
      } else {
        c.activity.unshift(act(ago(4, 16), 'Employer', `Submitted ${c.form.ref} for 2 unfilled posts`));
      }
    }
    if (status === 'Closed') {
      c.closed = { reason: 'All posts filled', date: ago(5, 16), filled: 4 };
      c.filledLocally = 4;
      c.activity.unshift(act(ago(5, 16), 'System', 'Closed: all posts filled locally (4 of 4)'));
    }
    return c;
  }

  /** Adds only what each officer is missing, so every status and category shows at least two. */
  function addCases(db) {
    const SLA = D.SLA;
    const CATS = ['PAPD', 'MyStep', 'Protégé', 'Normal'];
    const STATUSES = ['Waiting for interview result', 'Waiting for endorsement', 'In progress', 'New', 'Sent to PAPD', 'Closed'];
    const running = (c) => !['Closed', ...SENT].includes(c.status);
    for (const id of ['siti', 'faiz', 'lim', 'nurul']) {
      const own = () => db.cases.filter((c) => c.officer === id);
      const count = (s) => own().filter((c) => (s === 'Sent to PAPD' ? SENT.includes(c.status) : c.status === s)).length;
      for (const status of STATUSES) {
        while (count(status) < 2) {
          const cat = [...CATS].sort((a, b) => own().filter((c) => c.category === a).length - own().filter((c) => c.category === b).length)[0];
          const open = own().filter(running);
          const late = open.filter((c) => c.ageing > SLA[c.category]).length;
          const due = open.filter((c) => SLA[c.category] - c.ageing >= 0 && SLA[c.category] - c.ageing <= 3).length;
          let ageing = 12;
          if (status === 'New') ageing = 2;
          else if (running({ status })) ageing = late < 2 ? SLA[cat] + 4 : due < 2 ? SLA[cat] - 2 : 5;
          db.cases.push(makeCase(id, status, cat, ageing));
        }
      }
      // Make sure every category shows at least two (a closed case adds one without changing open counts much).
      for (const cat of CATS) {
        while (own().filter((c) => c.category === cat).length < 2) db.cases.push(makeCase(id, 'In progress', cat, 4));
      }
    }
  }

  // ---------- PAPD ----------
  function addPapd(db) {
    const S = D.score;
    // Numbered below the hand-written cases, so the next endorsed form still becomes PAPD-2026-00043.
    let n = 15;
    let letter = 20;
    const name = (id) => D.PAPD_OFFICERS[id].name;
    // `got` is how many days ago the case was received; `num` gives a fixed reference below the generated run.
    const make = ({ stage, rec = null, cert = null, days, recommended, certified, supported = true, exempt = false, got = days + 2, num, from }) => {
      const ref0 = num ?? ++n;
      const rc = !exempt && ['To recommend', 'To certify'].includes(stage) ? toLink.shift() : null;
      const employer = rc?.employer || from || ['Kilang Elektronik Selatan Sdn Bhd', 'Hospitaliti Ibu Kota Sdn Bhd', 'Awan Digital Sdn Bhd'][ref0 % 3];
      const title = rc?.title || ['Plant Engineer', 'Sous Chef (Japanese)', 'Cloud Security Engineer'][ref0 % 3];
      const received = ago(got, 9);
      const info = D.EMPLOYERS[employer];
      const p = {
        id: `PAPD-2026-${String(ref0).padStart(5, '0')}`, rc: rc?.id || null, hor: rc?.form.ref || `HOR-2026-00${800 + ref0}`, title, employer, hiring: rc?.hiring === 'Foreign worker' ? 'Foreign worker' : 'Expatriate', posts: 2,
        received, workingDays: days, stage: exempt ? 'Exempt' : stage, rec, cert, exempt, rule: exempt ? 'Language requirement: Japanese' : 'No exemption rule applies', language: exempt ? 'Japanese' : 'English',
        company: { recCase: rc?.id || `RC-2026-000${300 + ref0}`, reg: info.reg, address: info.address, contact: `${info.email} · ${info.phone}` },
        interview: { at: ago(got + 10, 10), note: 'With recruitment officer · 3 local candidates', proof: 'interview_proof.pdf', endorsedBy: rc ? D.OFFICERS[rc.officer].name : 'Tan Mei Ling', endorsedAt: ago(got, 8) },
        score: exempt ? null : S([70 + (ref0 % 4) * 5, 70, 60 + (ref0 % 3) * 10, 60, 85, 100, 100], [`RM ${(9000 + ref0 * 100).toLocaleString('en-MY')}`, 'Degree', `${6 + (ref0 % 3)} years`, 'Process design, ISO 9001', '1 notice this year', 'Active', 'Yes']),
        stages: [{ stage: 'Received', at: received, officer: 'System' }],
        history: [],
      };
      if (exempt) {
        p.stages.push({ stage: 'Exempt', at: received, officer: 'System' });
        p.history.unshift(act(received, 'System', 'Exempt (language requirement: Japanese). Employer notified and directed to XpatGateway. No PAPD letter.'));
      } else {
        p.stages.push({ stage: 'Assigned', at: received, officer: name(rec) });
        p.history.unshift(act(received, 'System', `Assigned to ${name(rec)} by round robin`));
      }
      if (recommended) {
        const number = supported ? 2 : 0;
        p.recommendation = { status: supported ? 'Recommended' : 'Not recommended', number, comments: supported ? 'Two posts are justified by the interviews.' : 'The posts can be filled locally.', by: rec, at: recommended };
        p.stages.push({ stage: 'Recommended', at: recommended, officer: name(rec) });
        p.history.unshift(act(recommended, name(rec), `${p.recommendation.status} (${number} of 2). Sent to ${name(cert)} to certify.`));
      }
      if (certified) {
        letter++;
        const ref = `PAPD/L/2026/000${letter}`;
        p.decision = { result: supported ? 'Supported' : 'Not supported', comments: 'Agree with the recommendation.', by: cert, at: certified };
        p.letter = { ref, type: supported ? 'Approval with interview' : 'Rejection', date: certified, approved: supported ? 2 : 0 };
        if (supported) p.handoff = { target: 'XpatGateway', status: 'Accepted' };
        p.stages.push({ stage: 'Certified', at: certified, officer: name(cert) }, { stage: 'Letter issued', at: certified, officer: 'System' });
        p.history.unshift(act(certified, 'System', `${supported ? 'Approval' : 'Rejection'} letter ${ref} issued.`));
      }
      if (rc) rc.papd = p.id;
      db.papd.push(p);
    };
    // To recommend: Azman (one past the review target), Siti, Nor Azlina, Ravi (assigned before his leave).
    make({ stage: 'To recommend', rec: 'azman', days: 8 });
    make({ stage: 'To recommend', rec: 'azman', days: 1 });
    make({ stage: 'To recommend', rec: 'siti', days: 7 });
    make({ stage: 'To recommend', rec: 'siti', days: 8 });
    make({ stage: 'To recommend', rec: 'azlina', days: 4 });
    make({ stage: 'To recommend', rec: 'ravi', days: 9 });
    make({ stage: 'To recommend', rec: 'ravi', days: 10 });
    // To certify: Halimah (recommended by Siti) and Dr. Wong (recommended by Azman).
    make({ stage: 'To certify', rec: 'siti', cert: 'halimah', days: 1, got: 5, recommended: ago(1, 15) });
    make({ stage: 'To certify', rec: 'siti', cert: 'halimah', days: 6, got: 15, recommended: ago(8, 15) });
    make({ stage: 'To certify', rec: 'azman', cert: 'wong', days: 3, got: 9, recommended: ago(4, 15) });
    make({ stage: 'To certify', rec: 'azman', cert: 'wong', days: 4, got: 11, recommended: ago(5, 15) });
    // Letters issued this month by Halimah on Siti's recommendations, and one more exempt case.
    make({ stage: 'Letter issued', rec: 'siti', cert: 'halimah', days: 4, got: 18, recommended: ago(9, 15), certified: ago(5, 16), from: 'Pelabuhan Logistik Bhd' });
    make({ stage: 'Letter issued', rec: 'siti', cert: 'halimah', days: 3, got: 18, recommended: ago(10, 15), certified: ago(6, 16), supported: false, from: 'Pasar Raya Jaya Sdn Bhd' });
    make({ exempt: true, days: 0 });
    // They give every part of the PAPD dashboard charts at least two records.
    make({ num: 10, stage: 'Letter issued', rec: 'siti', cert: 'halimah', days: 3, got: 19, recommended: ago(11, 15), certified: ago(4, 16), supported: false });
    make({ num: 11, stage: 'Letter issued', rec: 'siti', cert: 'halimah', days: 2, got: 17, recommended: ago(9, 15), certified: ago(3, 16) });
    make({ num: 12, stage: 'Letter issued', rec: 'azman', cert: 'wong', days: 3, got: 18, recommended: ago(10, 15), certified: ago(4, 16), supported: false });
    make({ num: 13, stage: 'Letter issued', rec: 'azman', cert: 'wong', days: 3, got: 20, recommended: ago(12, 15), certified: ago(7, 16) });
    make({ num: 14, stage: 'To certify', rec: 'azlina', cert: 'halimah', days: 7, got: 16, recommended: ago(10, 15) });
    // Any Sent-to-PAPD case still unlinked gets a PAPD case of its own.
    while (toLink.length) make({ stage: 'To recommend', rec: 'azlina', days: 1 });
  }

  // ---------- Special referrals ----------
  function referrals() {
    const out = [];
    let n = 0;
    const positions = ['Operations Executive', 'Account Executive', 'Customer Service Lead', 'Admin Executive', 'Network Technician'];
    const employers = ['Klang Freight Services Sdn Bhd', 'Mydin Retail Shah Alam', 'Pelabuhan Logistik Bhd', 'Syarikat Maju Teknologi Sdn Bhd', 'Hospitaliti Ibu Kota Sdn Bhd'];
    for (const officer of ['lim', 'nurul']) {
      const o = D.OFFICERS[officer];
      ['Open', 'Open', 'In progress', 'In progress', 'Pending closure', 'Pending closure', 'Closed', 'Closed', 'Transferred', 'Transferred'].forEach((status, i) => {
        n++;
        const received = ago(14 + i * 6, 9);
        const proposed = status === 'Pending closure' || status === 'Closed';
        out.push({
          id: `RK-2026-${pad(n, 3)}`, name: person(300 + n), ic: icOf(700 + n), phone: `013-${pad(4000000 + n * 211, 7)}`, email: `referral${n}@example.my`,
          receivedAt: received, status, category: D.REFERRAL.CATEGORIES[i % 3], urgency: ['Normal', 'High', 'Critical'][(i + n) % 3], officer,
          employmentStatus: proposed ? 'Employed' : 'Unemployed', carumanAssist: i % 2 ? 'Yes' : 'No', motivation: ['High', 'Medium'][i % 2], mfjStatus: 'Active',
          remarks: 'Open to roles near public transport.',
          profile: {
            oku: 'None', state: 'Selangor', education: ['Diploma', 'Degree', 'SPM'][i % 3], studyField: ['Business Administration', 'Accounting', 'Computer Networking'][i % 3],
            currentPosition: 'Executive', expectedSalary: String(3000 + i * 150), preferredPosition1: positions[i % 5], industry1: 'Services',
            preferredPosition2: positions[(i + 1) % 5], industry2: 'Retail', preferredLocation: ['Shah Alam', 'Petaling Jaya', 'Klang'][i % 3], availability: ['Immediate', '2 weeks', '1 month'][i % 3], referringOfficer: 'Zulkifli bin Hassan (ESO)',
          },
          rtw: proposed ? { date: ago(6).slice(0, 10), employer: employers[i % 5], position: positions[i % 5], salary: String(3400 + i * 100), location: 'Selangor', evidence: 'Offer letter checked with HR.' } : null,
          closure: proposed ? { reason: 'Candidate secured employment', justification: 'Start of employment confirmed with the employer.', proposedAt: ago(4), proposedBy: o.name, ...(status === 'Closed' ? { decidedAt: ago(2), decidedBy: 'Rosnah binti Ismail', note: 'RTW evidence checked.' } : {}) } : null,
          activity: [
            ...(proposed ? [act(ago(4), o.name, 'Proposed case closure')] : []),
            ...(status === 'Transferred' ? [act(ago(3), 'Kamal bin Ariffin', 'Transferred to the counselling service')] : []),
            act(ago(8), o.name, 'Updated profiling'),
            act(received, 'Kamal bin Ariffin', `Registered and assigned to ${o.name}`),
          ],
        });
      });
    }
    return out;
  }

  function interventions(refs) {
    const out = [];
    const employers = ['Klang Freight Services Sdn Bhd', 'Mydin Retail Shah Alam', 'Pelabuhan Logistik Bhd', 'Syarikat Maju Teknologi Sdn Bhd', 'Hospitaliti Ibu Kota Sdn Bhd'];
    const positions = ['Operations Executive', 'Account Executive', 'Customer Service Lead', 'Admin Executive'];
    const R = D.REFERRAL.RESPONSES;
    const others = R.filter((x) => x !== 'Placed');
    const turn = {};
    let n = 0;
    refs.forEach((r, i) => {
      for (let k = 0; k < 2; k++) {
        n++;
        // Placed only for people whose return to work is confirmed; the other responses take turns per officer.
        turn[r.officer] = turn[r.officer] ?? 0;
        const status = ['Pending closure', 'Closed'].includes(r.status) && k === 1 ? 'Placed' : others[turn[r.officer]++ % others.length];
        const cvDate = ago(20 - (i % 10) + k, 10).slice(0, 10);
        out.push({
          id: `INT-${pad(n, 4)}`, referralId: r.id, caseId: n % 5 === 0 ? 'RC-2026-000418' : null, employer: employers[n % 5], position: positions[n % 4], cvDate, status,
          followUps: [{ date: cvDate, status: 'Awaiting feedback', remark: 'CV sent to the employer.' }, ...(status === 'Awaiting feedback' ? [] : [{ date: ago(5 - k).slice(0, 10), status, remark: 'Employer replied by phone.' }])],
        });
      }
    });
    return out;
  }

  // ---------- ES inspection ----------
  function inspections() {
    const out = [];
    let n = 0;
    const topics = [
      ['Vacancy advert with a wrong salary range', 'Recruitment', 'Employer', 'Job order'],
      ['Jobseeker profile used without consent', 'Talent', 'Jobseeker', 'Jobseeker profiling'],
      ['Employer portal rejects valid uploads', 'MYFutureJobs', 'System', 'System technical issue'],
      ['Suspected fake job advert asking for a payment', 'MYFutureJobs', 'Employer', 'Job posting'],
      ['Interview attendance not recorded', 'ISP', 'Employer', 'Interview'],
    ];
    const S = D.INSPECTION.STATUSES;
    for (const [user, district] of [['siti', 'Shah Alam'], ['faiz', 'Shah Alam'], ['lim', 'Petaling Jaya']]) {
      const o = D.OFFICERS[user];
      [...S, ...S].forEach((status, i) => {
        n++;
        const [title, unit, category, subcategory] = topics[(i + n) % topics.length];
        const at = ago(3 + i, 9 + (i % 6));
        out.push({
          id: `NZ-2026-${pad(n, 4)}`, title, unit, category, subcategory, raisedBy: user,
          description: `${title}. Raised for follow-up by the Naziran ES officer.`,
          links: ['https://example.test/advert-a', 'https://example.test/advert-b'],
          files: [{ name: 'Evidence_1.txt', size: 2048 }, { name: 'Evidence_2.txt', size: 3072 }],
          reporter: { name: o.name, email: `${user}@perkeso.gov.my`, unit: 'Recruitment', state: 'Selangor', district, officePhone: '03-5512 3300', personalPhone: '' },
          createdAt: at, updatedAt: status === 'Submitted' ? at : ago(1 + (i % 2), 11), status,
          history: [
            ...(status === 'Submitted' ? [] : [act(ago(1 + (i % 2), 11), 'Kamal bin Ariffin', status === 'Resolved' ? 'The employer corrected the advert. Closed.' : status === 'More information needed' ? 'Please attach the advert screenshot with its date.' : 'First check under way.')]),
            act(at, o.name, 'Report received.'),
          ].map((h, k) => ({ ...h, status: k === 0 ? status : 'Submitted' })),
        });
      });
    }
    return out;
  }

  /** Jobseeker Management (Pencari Kerja in Report Card V2.5): the same people as the web demo. */
  function jobseekers() {
    const j = (id, name, type, education, source, state, salary, experience, phone, email, score, status, summary, at, by, ob = {}) =>
      ({ id, name, type, education, source, state, salary, experience, phone, email, score, status, summary, createdAt: at, createdBy: by, ...ob });
    return [
      j('C-101', 'Nur Aina binti Hassan', 'new', "Bachelor's degree", 'MYFutureJobs', 'Selangor', 4800, '3 years', '012-7781234', 'nuraina.h@example.my', 82, 'In process', 'Business analyst with 3 years in retail banking. Strong in SQL and reporting.', '2026-11-02T10:00', 'Siti Aminah binti Yusof'),
      j('C-102', 'Amir Hakim bin Daud', 'existing', 'Diploma', 'IPE', 'Johor', 3000, '5 years', '016-3398877', 'amir.hakim@example.my', 90, 'In process', 'Warehouse operations, SAP and a forklift licence.', '2026-10-11T14:00', 'Siti Aminah binti Yusof'),
      j('C-103', 'Kavitha a/p Selvam', 'new', 'STPM', 'Career carnival', 'Perak', 2500, '2 years', '017-5540921', 'kavitha.s@example.my', 43, 'Unsuccessful', 'Customer service, 2 years. Did not pass the employer interview.', '2026-10-20T09:00', 'Ahmad Faiz bin Rahman'),
      j('C-104', 'Muhammad Danish bin Azlan', 'existing', "Bachelor's degree", 'MYFutureJobs', 'Selangor', 5500, '4 years', '012-4456781', 'danish.a@example.my', 75, 'Successful', 'Network engineer. Placed with Syarikat Maju Teknologi.', '2026-09-15T10:00', 'Lim Wei Ming'),
      j('C-105', 'Lim Wei Jun', 'new', 'Diploma', 'MYFutureJobs', 'Pulau Pinang', 4000, '2 years', '016-2219087', 'weijun.lim@example.my', 70, 'Successful', 'Production technician with SMT line experience.', '2026-10-28T11:00', 'Ahmad Faiz bin Rahman'),
      j('C-106', 'Dayang Nurul binti Jaini', 'existing', 'Diploma', 'Career carnival', 'Sarawak', 4100, '3 years', '019-3304471', 'dayang.n@example.my', 67, 'Unsuccessful', 'Accounts assistant, 3 years. Prefers Kuching.', '2026-10-05T09:00', 'Siti Aminah binti Yusof'),
      j('C-107', 'Ahmad Hakim bin Salleh', 'ob', 'Diploma', 'ASSIST / OB', 'Selangor', 4500, '5 years', '013-7788120', 'ahmad.hakim@example.my', 64, 'In process', 'Lost his job in a logistics closure. Looking for supervisor roles.', '2026-11-20T09:00', 'Siti Aminah binti Yusof',
        { obAction: 'Profiling in the work basket', obOfficer: 'Siti Aminah binti Yusof', obDate: '2026-11-20' }),
      j('C-108', 'Siti Sarah binti Kamal', 'ob', "Bachelor's degree", 'ASSIST / OB', 'Johor', 8000, '7 years', '011-2309871', 'sitisarah.k@example.my', 78, 'In process', 'Finance manager, 7 years. Open to Iskandar Puteri.', '2026-11-21T10:00', 'Lim Wei Ming',
        { obAction: 'Profile sent to the employer', obOfficer: 'Lim Wei Ming', obDate: '2026-11-21', obEmployer: 'RC-2026-000420 · Awan Digital Sdn Bhd' }),
      j('C-109', 'Rajesh a/l Kumar', 'ob', 'SPM', 'ASSIST / OB', 'Selangor', 2600, '6 years', '014-7765432', 'rajesh.k@example.my', 58, 'Successful', 'Forklift operator. Started work after profile sending.', '2026-11-08T10:00', 'Ahmad Faiz bin Rahman',
        { obAction: 'Profiling and profile sending', obOfficer: 'Ahmad Faiz bin Rahman', obDate: '2026-11-10', obEmployer: 'RC-2026-000377 · Pelabuhan Logistik Bhd' }),
    ];
  }

  function addAlerts(db) {
    const a = (id, user, at, icon, title, body, link, kind = 'Cases') => db.alerts.push({ id, user, dept: 'recruitment', at, icon, title, body, link, kind, read: false });
    a('v1', 'lim', ago(0, 9), 'people', 'Employer replied to a special referral', 'INT-0004 · interview scheduled', '#/referral/RK-2026-002/interventions');
    a('v2', 'lim', ago(1, 10), 'sla', 'RC-2026-000425 is past its SLA', 'Software QA Lead · 22 of 15 working days', '#/case/RC-2026-000425');
    a('v3', 'rosnah', ago(0, 8), 'form', '4 special referral closures to review', 'Lim Wei Ming 2 · Nurul Izzah 2', '#/referrals?tab=closure');
    a('v4', 'siti', ago(1, 11), 'info', 'ES inspection report updated', 'NZ-2026-0002 · under review', '#/nz/NZ-2026-0002');
  }
})();
