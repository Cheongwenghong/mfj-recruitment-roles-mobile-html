/* Additional mobile demo records. Existing browser records are preserved. */
(function () {
  'use strict';
  const data = window.MFJ_DATA;
  const seed = data.seed;
  const at = `${data.TODAY}T10:00`;
  const history = (text) => [{ at, by: 'System', text }];

  Object.assign(data.OFFICERS, {
    'demo-johor-re': { name: 'Nur Hidayah binti Salleh', short: 'Hidayah', initials: 'NH', state: 'Johor', group: 'RE' },
    'demo-melaka-rs': { name: 'Gan Wei Jian', short: 'Wei Jian', initials: 'GW', state: 'Melaka', group: 'RS' },
    'demo-penang-re': { name: 'Aisyah binti Hamid', short: 'Aisyah', initials: 'AH', state: 'Pulau Pinang', group: 'RE' },
    'demo-kedah-rs': { name: 'Faris bin Malik', short: 'Faris', initials: 'FM', state: 'Kedah', group: 'RS' },
    'demo-sabah-re': { name: 'Lydia Jaini', short: 'Lydia', initials: 'LJ', state: 'Sabah', group: 'RE' },
    'demo-sarawak-rs': { name: 'Gary anak Lian', short: 'Gary', initials: 'GL', state: 'Sarawak', group: 'RS' },
  });

  function addCase(db, { id, vac, title, employer, officer, posts, filledLocally = 0, hiring = 'None', status = 'New' }) {
    if (db.cases.some((record) => record.id === id)) return false;
    const handler = data.OFFICERS[officer];
    db.cases.push({
      id, vac, title, employer, officer, posts, filledLocally, hiring, status,
      salary: hiring === 'Expatriate' ? 12000 : hiring === 'Foreign worker' ? 2100 : handler.group === 'RS' ? 6500 : 3800,
      category: hiring === 'None' ? 'Normal' : 'PAPD', state: handler.state, group: handler.group,
      assignment: 'Demo assignment', msic: '26100', received: at, assignedAt: at, ageing: 0,
      candidates: [], interviews: [], activity: history('Added a mobile demo case.'),
    });
    return true;
  }

  function addPapdSample(db, hiring, complete) {
    const suffix = hiring === 'Expatriate' ? 'EXPAT' : complete ? 'BAT-P5' : 'BAT';
    const id = `PAPD-DEMO-${suffix}`;
    const rc = `RC-DEMO-${suffix}`;
    if (db.papd.some((record) => record.id === id) || db.cases.some((record) => record.id === rc)) return false;
    const expat = hiring === 'Expatriate';
    const title = expat ? 'Demo: Manufacturing Process Engineer' : 'Demo: Production Operator';
    const employer = 'Syarikat Maju Teknologi Sdn Bhd';
    const posts = expat ? 8 : 78;
    const number = expat ? 8 : 5;
    const language = expat ? 'Mandarin' : 'Bahasa Melayu';
    const form = { ref: `${expat ? 'HOR' : 'BAT'}-DEMO-${suffix}`, type: expat ? 'HOR' : 'BAT', submitted: at, endorsed: at,
      postsAsked: posts, language, employer, position: title, officer: 'Siti Aminah binti Yusof', interviewCount: 8 };
    addCase(db, { id: rc, vac: `VAC-DEMO-${suffix}`, title, employer, officer: 'siti', hiring, posts: posts + 2, filledLocally: 2, status: 'Sent to PAPD' });
    Object.assign(db.cases.at(-1), {
      form: { ...form, status: 'Endorsed', kind: expat ? 'hor' : 'bat', submittedAt: at, endorsedAt: at, endorsedBy: 'Siti Aminah binti Yusof' },
      papd: id, advertStart: '2026-11-15', advertDays: 15, employmentType: 'Full-time',
      qualification: expat ? 'Degree' : 'SPM', experienceYears: expat ? 5 : 1,
      skills: expat ? ['Process engineering', 'Quality assurance'] : ['Production operations', 'Workplace safety'],
      jobDescription: expat ? 'Improve manufacturing processes, analyse production performance, and support quality and safety teams.'
        : 'Operate production equipment and complete safety and quality checks.',
      aiSummary: expat ? 'Full-time role for a process engineer with five years of manufacturing experience.'
        : 'Full-time manufacturing role focused on safe equipment operation and quality checks.', demoSummary: true,
    });
    const stages = [{ stage: 'Received', at, officer: 'System' }, { stage: 'Assigned', at, officer: 'Azman bin Yahya' }];
    if (complete) stages.push({ stage: 'Recommended', at, officer: 'Azman bin Yahya' });
    const record = {
      id, rc, hor: form.ref, title, employer, hiring, posts, received: at, workingDays: 0, exempt: false,
      rule: 'No exemption rule applies', language, stage: complete ? 'To certify' : 'To recommend', rec: 'azman', cert: complete ? 'halimah' : null,
      company: { recCase: rc, ...(data.EMPLOYERS[employer] || {}) },
      interview: { at, note: '8 local candidates interviewed (demo)', proof: 'Interview evidence (demo)', endorsedBy: 'Siti Aminah binti Yusof', endorsedAt: at },
      stages, history: history('Added a sample for PAPD review.'), corrections: [], demoFixture: true,
    };
    if (expat) record.expatAssessment = { language, governmentProject: 'Yes', scores: [25, 20, 14, 9, 8, 9], at, by: 'azman' };
    if (!expat && complete) record.advertisingVerification = {
      status: 'Approved', checks: Array(8).fill('Valid'), counts: { applicants: 12, interviewed: 8, successful: 2 }, by: 'azman', at,
    };
    if (complete) {
      record.recommendation = { status: expat ? 'Recommended' : 'Recommended with fewer posts', number,
        comments: expat ? 'The application meets the assessment requirements.' : 'Recommend five positions for review.', by: 'azman', at };
      record.endorsementReview = { status: 'Supported', number, by: 'azman', at };
    }
    db.papd.push(record);
    return true;
  }

  data.upgrade = function upgrade(db) {
    let changed = false;
    const samples = [
      { id: 'RC-DEMO-JOHOR', vac: 'VAC-DEMO-JOHOR', title: 'Demo: Logistics Coordinator', employer: 'Demo Johor Logistics', officer: 'demo-johor-re', posts: 3 },
      { id: 'RC-DEMO-MELAKA', vac: 'VAC-DEMO-MELAKA', title: 'Demo: Operations Supervisor', employer: 'Demo Melaka Manufacturing', officer: 'demo-melaka-rs', posts: 2 },
      { id: 'RC-DEMO-PENANG', vac: 'VAC-DEMO-PENANG', title: 'Demo: Production Technician', employer: 'Demo Penang Electronics', officer: 'demo-penang-re', posts: 3 },
      { id: 'RC-DEMO-KEDAH', vac: 'VAC-DEMO-KEDAH', title: 'Demo: Quality Executive', employer: 'Demo Kedah Manufacturing', officer: 'demo-kedah-rs', posts: 3 },
      { id: 'RC-DEMO-SABAH', vac: 'VAC-DEMO-SABAH', title: 'Demo: Warehouse Assistant', employer: 'Demo Sabah Logistics', officer: 'demo-sabah-re', posts: 3 },
      { id: 'RC-DEMO-SARAWAK', vac: 'VAC-DEMO-SARAWAK', title: 'Demo: Operations Executive', employer: 'Demo Sarawak Services', officer: 'demo-sarawak-rs', posts: 3 },
    ];
    for (const sample of samples) changed = addCase(db, sample) || changed;
    changed = addPapdSample(db, 'Foreign worker', false) || changed;
    changed = addPapdSample(db, 'Foreign worker', true) || changed;
    changed = addPapdSample(db, 'Expatriate', true) || changed;
    return changed;
  };

  data.seed = function seedV4() {
    const db = seed();
    data.upgrade(db);
    return db;
  };
})();
