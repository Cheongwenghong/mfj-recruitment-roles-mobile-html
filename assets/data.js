/* Demo data for the caseworker mobile app. Everything is mock data and is kept in this browser only. */
(function () {
  'use strict';

  /** People who can sign in to the caseworker app. Employers use the employer app, and settings are web only (SRS-GN-001). */
  const USERS = [
    {
      id: 'siti', name: 'Siti Aminah binti Yusof', initials: 'SA', email: 'siti.aminah@perkeso.gov.my', office: 'PERKESO Shah Alam',
      access: [
        { dept: 'recruitment', role: 'ro', roleLabel: 'Recruitment Officer (RE)', scope: 'Own cases · Selangor · RE group', chips: ['Recruitment Officer (RE)', 'Selangor · RE group'] },
        { dept: 'papd', role: 'rec', roleLabel: 'Recommending Officer', scope: 'Cases assigned to me · National', chips: ['Recommending Officer', 'National'] },
      ],
    },
    {
      id: 'faiz', name: 'Ahmad Faiz bin Rahman', initials: 'AF', email: 'ahmad.faiz@perkeso.gov.my', office: 'PERKESO Shah Alam',
      access: [{ dept: 'recruitment', role: 'ro', roleLabel: 'Recruitment Officer (RE)', scope: 'Own cases · Selangor · RE group', chips: ['Recruitment Officer (RE)', 'Selangor · RE group'] }],
    },
    {
      id: 'rosnah', name: 'Rosnah binti Ismail', initials: 'RI', email: 'rosnah.ismail@perkeso.gov.my', office: 'PERKESO Negeri Selangor',
      access: [{ dept: 'recruitment', role: 'sup', roleLabel: 'Supervisor', scope: 'All cases in Selangor', chips: ['Supervisor', 'All cases in Selangor'] }],
    },
    {
      id: 'farah', name: 'Farah binti Aziz', initials: 'FA', email: 'farah.aziz@perkeso.gov.my', office: 'PERKESO Ibu Pejabat',
      access: [{ dept: 'papd', role: 'admin', roleLabel: 'PAPD Admin Officer', scope: 'All PAPD cases', chips: ['PAPD Admin Officer', 'All PAPD cases'] }],
    },
    {
      id: 'azman', name: 'Azman bin Yahya', initials: 'AY', email: 'azman.yahya@perkeso.gov.my', office: 'PERKESO Ibu Pejabat',
      access: [{ dept: 'papd', role: 'rec', roleLabel: 'Recommending Officer', scope: 'Cases assigned to me', chips: ['Recommending Officer', 'Cases assigned to me'] }],
    },
    {
      id: 'halimah', name: 'Halimah binti Omar', initials: 'HO', email: 'halimah.omar@perkeso.gov.my', office: 'PERKESO Ibu Pejabat',
      access: [{ dept: 'papd', role: 'cert', roleLabel: 'Certifying Officer', scope: 'Cases sent to me to certify', chips: ['Certifying Officer', 'Cases sent to me'] }],
    },
  ];

  /** Recruitment officers by state, for routing and reassignment. */
  const OFFICERS = {
    siti: { name: 'Siti Aminah binti Yusof', short: 'Siti Aminah', initials: 'SA', group: 'RE', grade: 'S41', state: 'Selangor' },
    faiz: { name: 'Ahmad Faiz bin Rahman', short: 'Ahmad Faiz', initials: 'AF', group: 'RE', grade: 'S41', state: 'Selangor' },
    lim: { name: 'Lim Wei Ming', short: 'Lim Wei Ming', initials: 'LW', group: 'RS', grade: 'S44', state: 'Selangor' },
    nurul: { name: 'Nurul Izzah binti Kamal', short: 'Nurul Izzah', initials: 'NI', group: 'RS', grade: 'S44', state: 'Selangor', leave: 'on leave until 4 Dec' },
    hafiz: { name: 'Hafiz bin Othman', short: 'Hafiz bin Othman', initials: 'HO', group: 'RE', grade: 'S41', state: 'Kuala Lumpur' },
    mei: { name: 'Tan Mei Ling', short: 'Tan Mei Ling', initials: 'TM', group: 'RE', grade: 'S41', state: 'Negeri Sembilan' },
    kumar: { name: 'Kumar a/l Subramaniam', short: 'Kumar', initials: 'KS', group: 'RS', grade: 'S44', state: 'Perak' },
  };
  const OTHER_STATES = { 'Kuala Lumpur': 'hafiz', 'Negeri Sembilan': 'mei', Perak: 'kumar' };

  /** PAPD officers, with their title, area and leave (SRS-PD-002). */
  const PAPD_OFFICERS = {
    azman: { name: 'Azman bin Yahya', initials: 'AY', title: 'Recommending', area: 'Southern' },
    azlina: { name: 'Nor Azlina binti Musa', initials: 'NA', title: 'Recommending', area: 'Southern' },
    ravi: { name: 'Ravi a/l Chandran', initials: 'RC', title: 'Recommending', area: 'Northern', leave: 'until 4 Dec 2026' },
    siti: { name: 'Siti Aminah binti Yusof', initials: 'SA', title: 'Recommending', area: 'Central' },
    wong: { name: 'Dr. Wong Kah Wai', initials: 'WK', title: 'Certifying', area: 'National' },
    halimah: { name: 'Halimah binti Omar', initials: 'HO', title: 'Certifying', area: 'National' },
  };

  const SLA = { Normal: 15, MyStep: 20, 'Protégé': 20, PAPD: 30 };
  const RULES = { minAdvertDays: 30, minProof: 3, papdTargetDays: 5, reAdvertDays: 30 };

  /** Score criteria and weights (SRS-PD-003). Points come from MYFutureJobs, Lindung Kerjaya and ASSIST. */
  const CRITERIA = [
    ['Salary', 20], ['Qualification', 15], ['Experience', 15], ['Skills', 10],
    ['Company job losses (LOE)', 15], ['Contribution status', 15], ['Interview done', 10],
  ];
  function score(points, details) {
    const items = CRITERIA.map(([label, weight], i) => ({ label, weight, points: points[i], detail: details[i], value: Math.round(points[i] * weight) / 100 }));
    return { total: Math.round(items.reduce((s, x) => s + x.value, 0) * 100) / 100, items };
  }

  function act(at, by, text) { return { at, by, text }; }

  function seed() {
    const cases = [
      {
        id: 'RC-2026-000377', vac: 'VAC-88010', title: 'Forklift Operator', employer: 'Pelabuhan Logistik Bhd', category: 'Protégé', hiring: 'None',
        salary: 2200, group: 'RE', state: 'Selangor', msic: '52291', officer: 'siti', assignment: 'Reassigned', assignedAt: '2026-10-01T09:00',
        received: '2026-10-01T09:00', ageing: 40, status: 'In progress', posts: 3, contact: { at: '2026-10-02T11:20', by: 'siti', channel: 'Phone', note: 'Spoke to Puan Lee about shift hours.' },
        firstSent: '2026-10-20T10:00', finalSent: null,
        candidates: [
          { id: 'c1', name: 'Mohd Hafiz bin Kassim', ic: '890214105231', source: 'MYFutureJobs applicant', education: 'SPM', phone: '013-2245561', email: 'hafiz.k@example.my', profile: 'complete', sentAt: '2026-10-20T10:00' },
          { id: 'c2', name: 'Rajesh a/l Muthu', ic: '920503145519', source: 'Talent bank', education: 'SPM', phone: '017-3381220', email: 'rajesh.m@example.my', profile: 'complete', sentAt: '2026-10-20T10:00' },
        ],
        interviews: [],
        activity: [
          act('2026-10-20T10:00', 'Siti Aminah binti Yusof', 'Sent 2 candidates to the employer'),
          act('2026-10-02T11:20', 'Siti Aminah binti Yusof', 'Recorded employer contact'),
          act('2026-10-01T09:00', 'Rosnah binti Ismail', 'Moved from Hafiz bin Othman (Kuala Lumpur) to Siti Aminah: Kuala Lumpur work basket over its limit'),
          act('2026-10-01T08:15', 'System', 'Case created and assigned to Hafiz bin Othman by round robin (RE, Kuala Lumpur)'),
        ],
      },
      {
        id: 'RC-2026-000418', vac: 'VAC-88134', title: 'Network Technician', employer: 'Syarikat Maju Teknologi Sdn Bhd', category: 'Normal', hiring: 'None',
        salary: 3800, group: 'RE', state: 'Selangor', msic: '62010', officer: 'siti', assignment: 'Round robin', assignedAt: '2026-11-03T08:40',
        received: '2026-11-03T08:40', ageing: 18, status: 'Waiting for interview result', posts: 2,
        contact: { at: '2026-11-03T14:10', by: 'siti', channel: 'Phone', note: 'Spoke to Encik Rahim; interviews to be held at the Cyberjaya office.' },
        firstSent: '2026-11-06T09:30', finalSent: null,
        candidates: [
          { id: 'c1', name: 'Faizal bin Hassan', ic: '950611105512', source: 'MYFutureJobs applicant', education: 'Diploma', phone: '012-3345120', email: 'faizal.h@example.my', profile: 'complete', sentAt: '2026-11-06T09:30', interview: 'i1' },
          { id: 'c2', name: 'Ng Jia Hui', ic: '980122145566', source: 'Bulk upload', education: 'Diploma', phone: '016-7781204', email: '', profile: 'incomplete', sentAt: '2026-11-06T09:30', interview: 'i1' },
          { id: 'c3', name: 'Aiman bin Rosli', ic: '000317105432', source: 'Manual entry', education: 'Certificate', phone: '011-2309871', email: '', profile: 'registration', sentAt: null },
        ],
        interviews: [{ id: 'i1', at: '2026-11-12T10:00', mode: 'Employer alone', candidates: ['c1', 'c2'], reminderAt: '2026-11-19T09:00', proof: null, results: {} }],
        activity: [
          act('2026-11-19T09:00', 'System', 'Reminded the employer to record the interview results'),
          act('2026-11-06T09:30', 'Siti Aminah binti Yusof', 'Sent 2 candidates to the employer'),
          act('2026-11-03T14:10', 'Siti Aminah binti Yusof', 'Recorded employer contact'),
          act('2026-11-03T08:40', 'System', 'Case created and assigned to you by round robin (RE, Selangor)'),
        ],
      },
      {
        id: 'RC-2026-000431', vac: 'VAC-88301', title: 'Warehouse Supervisor', employer: 'Pelabuhan Logistik Bhd', category: 'MyStep', hiring: 'None',
        salary: 3000, group: 'RE', state: 'Selangor', msic: '52109', officer: 'siti', assignment: 'Round robin', assignedAt: '2026-11-24T10:05',
        received: '2026-11-24T10:05', ageing: 3, status: 'New', posts: 1, contact: null, firstSent: null, finalSent: null, candidates: [], interviews: [],
        activity: [act('2026-11-24T10:05', 'System', 'Case created and assigned to you by round robin (RE, Selangor)')],
      },
      {
        id: 'RC-2026-000412', vac: 'VAC-88120', title: 'Senior Data Engineer', employer: 'Syarikat Maju Teknologi Sdn Bhd', category: 'PAPD', hiring: 'Expatriate',
        salary: 18500, group: 'RS', state: 'Selangor', msic: '62010', officer: 'siti', assignment: 'Reassigned', assignedAt: '2026-10-20T15:00',
        received: '2026-10-15T09:10', ageing: 25, status: 'Waiting for endorsement', posts: 3, filledLocally: 1,
        contact: { at: '2026-10-16T10:00', by: 'lim', channel: 'Visit', note: 'Met the HR manager at Cyberjaya.' },
        firstSent: '2026-10-22T09:00', finalSent: '2026-11-01T09:00', advertStart: '2026-10-15', advertDays: 39, windowClose: '2027-01-17',
        candidates: [
          { id: 'c1', name: 'Mohd Arif bin Salleh', ic: '900817105577', source: 'MYFutureJobs applicant', education: 'Degree', phone: '012-6670213', email: 'arif.s@example.my', profile: 'complete', sentAt: '2026-10-22T09:00', interview: 'i1', result: 'Hired' },
          { id: 'c2', name: 'Tan Siew Ling', ic: '930304145508', source: 'Talent bank', education: 'Degree', phone: '016-2215598', email: 'siewling.t@example.my', profile: 'complete', sentAt: '2026-10-22T09:00', interview: 'i1', result: 'Rejected' },
          { id: 'c3', name: 'Kavitha a/p Raman', ic: '910920105544', source: 'MYFutureJobs applicant', education: 'Master', phone: '019-3304471', email: 'kavitha.r@example.my', profile: 'complete', sentAt: '2026-11-01T09:00', interview: 'i2', result: 'Rejected' },
        ],
        interviews: [
          { id: 'i1', at: '2026-10-28T10:00', mode: 'Employer alone', candidates: ['c1', 'c2'], reminderAt: null, proof: 'interview_proof_28oct.pdf', results: { c1: 'Hired', c2: 'Rejected' }, resultsBy: 'Employer' },
          { id: 'i2', at: '2026-11-04T14:00', mode: 'With recruitment officer', candidates: ['c3'], reminderAt: null, proof: 'attendance_4nov.jpg', results: { c3: 'Rejected' }, resultsBy: 'Employer' },
        ],
        form: {
          ref: 'HOR-2026-00731', type: 'HOR (Expatriate)', postsAsked: 2, language: 'English', submittedAt: '2026-11-24T16:40', status: 'Waiting for endorsement',
          justification: 'Specialised Spark and Kafka platform experience not found among local candidates interviewed.',
        },
        activity: [
          act('2026-11-24T16:40', 'Employer', 'Submitted HOR-2026-00731 for 2 unfilled posts'),
          act('2026-11-20T09:00', 'System', 'HOR form opened for 2 unfilled posts'),
          act('2026-11-04T14:00', 'Siti Aminah binti Yusof', 'Interviewed Kavitha a/p Raman with the employer'),
          act('2026-10-20T15:00', 'Rosnah binti Ismail', 'Moved from Lim Wei Ming to Siti Aminah: Lim Wei Ming’s RS basket is over its limit'),
          act('2026-10-15T09:10', 'System', 'Case created and assigned to Lim Wei Ming by round robin (RS, Selangor)'),
        ],
      },
      {
        id: 'RC-2026-000347', vac: 'VAC-87930', title: 'Mobile App Developer', employer: 'Syarikat Maju Teknologi Sdn Bhd', category: 'PAPD', hiring: 'Expatriate',
        salary: 14200, group: 'RS', state: 'Selangor', msic: '62010', officer: 'siti', assignment: 'Reassigned', assignedAt: '2026-09-02T09:00',
        received: '2026-09-01T09:00', ageing: 47, status: 'PAPD result returned', posts: 1, filledLocally: 0, papd: 'PAPD-2026-00033',
        contact: { at: '2026-09-03T10:00', by: 'siti', channel: 'Email', note: '' }, firstSent: '2026-09-10T09:00', finalSent: '2026-09-24T09:00',
        candidates: [{ id: 'c1', name: 'Wan Nurul Huda', ic: '960707035560', source: 'MYFutureJobs applicant', education: 'Degree', phone: '013-4456781', email: 'huda.w@example.my', profile: 'complete', sentAt: '2026-09-10T09:00', interview: 'i1', result: 'Hired' }],
        interviews: [{ id: 'i1', at: '2026-10-14T10:00', mode: 'Employer alone', candidates: ['c1'], reminderAt: null, proof: 'proof_14oct.pdf', results: { c1: 'Hired' }, resultsBy: 'Employer' }],
        form: { ref: 'HOR-2026-00668', type: 'HOR (Expatriate)', postsAsked: 1, language: 'English', submittedAt: '2026-10-30T11:00', status: 'Endorsed', endorsedAt: '2026-11-02T10:00', endorsedBy: 'Siti Aminah binti Yusof', justification: 'Needs native iOS and Kotlin Multiplatform experience.' },
        activity: [
          act('2026-11-12T15:00', 'System', 'PAPD result returned: not supported. Letter PAPD/L/2026/00011. The employer can advertise again.'),
          act('2026-11-02T10:00', 'Siti Aminah binti Yusof', 'Endorsed HOR-2026-00668 and sent it to PAPD'),
        ],
      },
      {
        id: 'RC-2026-000420', vac: 'VAC-88240', title: 'Cloud Solutions Architect', employer: 'Awan Digital Sdn Bhd', category: 'PAPD', hiring: 'Expatriate',
        salary: 16000, group: 'RS', state: 'Selangor', msic: '63111', officer: 'nurul', assignment: 'Round robin', assignedAt: '2026-11-05T09:00',
        received: '2026-11-05T09:00', ageing: 16, status: 'In progress', posts: 2, contact: { at: '2026-11-06T10:00', by: 'nurul', channel: 'Phone', note: '' },
        firstSent: null, finalSent: null, candidates: [], interviews: [],
        activity: [act('2026-11-05T09:00', 'System', 'Case created and assigned to Nurul Izzah binti Kamal by round robin (RS, Selangor)')],
      },
      {
        id: 'RC-2026-000425', vac: 'VAC-88199', title: 'Software QA Lead', employer: 'Kilang Elektronik Selatan Sdn Bhd', category: 'Normal', hiring: 'None',
        salary: 9500, group: 'RS', state: 'Selangor', msic: '26100', officer: 'lim', assignment: 'Round robin', assignedAt: '2026-10-28T09:00',
        received: '2026-10-28T09:00', ageing: 22, status: 'In progress', posts: 1, contact: { at: '2026-10-29T09:30', by: 'lim', channel: 'Phone', note: '' },
        firstSent: null, finalSent: null, candidates: [], interviews: [],
        activity: [act('2026-10-28T09:00', 'System', 'Case created and assigned to Lim Wei Ming by round robin (RS, Selangor)')],
      },
      {
        id: 'RC-2026-000402', vac: 'VAC-88022', title: 'Mechanical Design Engineer', employer: 'Syarikat Maju Teknologi Sdn Bhd', category: 'PAPD', hiring: 'Expatriate',
        salary: 12800, group: 'RS', state: 'Selangor', msic: '71102', officer: 'lim', assignment: 'Round robin', assignedAt: '2026-10-06T09:00',
        received: '2026-10-06T09:00', ageing: 31, status: 'Sent to PAPD', posts: 2, filledLocally: 0, papd: 'PAPD-2026-00038',
        contact: { at: '2026-10-07T09:00', by: 'lim', channel: 'Phone', note: '' }, firstSent: '2026-10-09T09:00', finalSent: '2026-10-09T09:00',
        candidates: [{ id: 'c1', name: 'Hairul Nizam bin Ali', ic: '880412105590', source: 'MYFutureJobs applicant', education: 'Degree', phone: '012-9988776', email: 'hairul.n@example.my', profile: 'complete', sentAt: '2026-10-09T09:00', interview: 'i1', result: 'Rejected' }],
        interviews: [{ id: 'i1', at: '2026-10-14T10:00', mode: 'Employer alone', candidates: ['c1'], reminderAt: null, proof: 'proof_mde.pdf', results: { c1: 'Rejected' }, resultsBy: 'Employer' }],
        form: { ref: 'HOR-2026-00702', type: 'HOR (Expatriate)', postsAsked: 2, language: 'English', submittedAt: '2026-11-16T10:00', status: 'Endorsed', endorsedAt: '2026-11-18T09:30', endorsedBy: 'Lim Wei Ming', justification: 'CATIA surface design for automotive moulds.' },
        activity: [act('2026-11-18T09:30', 'Lim Wei Ming', 'Endorsed HOR-2026-00702 and sent it to PAPD')],
      },
      {
        id: 'RC-2026-000433', vac: 'VAC-88315', title: 'Electrical Technician', employer: 'Kilang Elektronik Selatan Sdn Bhd', category: 'Normal', hiring: 'None',
        salary: 2800, group: 'RE', state: 'Selangor', msic: '26100', officer: 'faiz', assignment: 'Round robin', assignedAt: '2026-11-25T11:00',
        received: '2026-11-25T11:00', ageing: 2, status: 'New', posts: 2, contact: null, firstSent: null, finalSent: null, candidates: [], interviews: [],
        activity: [act('2026-11-25T11:00', 'System', 'Case created and assigned to you by round robin (RE, Selangor)')],
      },
      {
        id: 'RC-2026-000365', vac: 'VAC-87990', title: 'Accounts Executive', employer: 'Hospitaliti Ibu Kota Sdn Bhd', category: 'Normal', hiring: 'None',
        salary: 3500, group: 'RE', state: 'Selangor', msic: '55101', officer: 'faiz', assignment: 'Round robin', assignedAt: '2026-09-20T09:00',
        received: '2026-09-20T09:00', ageing: 15, status: 'Closed', posts: 1, closed: { reason: 'All posts filled', date: '2026-10-12T16:00', filled: 1 },
        contact: { at: '2026-09-21T09:00', by: 'faiz', channel: 'Phone', note: '' }, firstSent: '2026-09-25T09:00', finalSent: '2026-09-25T09:00', candidates: [], interviews: [],
        activity: [act('2026-10-12T16:00', 'System', 'Closed: all posts filled locally (1 of 1)')],
      },
      {
        id: 'RC-2026-000380', vac: 'VAC-88041', title: 'Retail Supervisor', employer: 'Pasar Raya Jaya Sdn Bhd', category: 'MyStep', hiring: 'None',
        salary: 2900, group: 'RE', state: 'Selangor', msic: '47111', officer: 'siti', assignment: 'Round robin', assignedAt: '2026-10-08T09:00',
        received: '2026-10-08T09:00', ageing: 18, status: 'Closed', posts: 2, closed: { reason: 'Cancelled by the employer', date: '2026-11-02T12:00', filled: 0 },
        contact: { at: '2026-10-09T09:00', by: 'siti', channel: 'Phone', note: '' }, firstSent: null, finalSent: null, candidates: [], interviews: [],
        activity: [act('2026-11-02T12:00', 'Employer', 'Cancelled the vacancy. Case closed.')],
      },
    ];

    const papd = [
      {
        id: 'PAPD-2026-00042', rc: null, hor: 'HOR-2026-00725', title: 'Marine Engineer', employer: 'Pelabuhan Logistik Bhd', hiring: 'Expatriate', posts: 1,
        received: '2026-11-25T09:00', workingDays: 2, stage: 'To recommend', rec: 'azlina', cert: null, exempt: false, rule: 'No exemption rule applies', language: 'English',
        company: { recCase: 'RC-2026-000399', reg: '199701004512', address: 'Lot 5, Jalan Pelabuhan Utara, 42000 Pelabuhan Klang, Selangor', contact: 'hr@pelabuhan-logistik.example.my · 03-3168 2200' },
        interview: { at: '2026-11-10T09:00', note: 'Employer alone · 2 local candidates rejected', proof: 'proof_marine.pdf', endorsedBy: 'Ahmad Faiz bin Rahman', endorsedAt: '2026-11-25T08:40' },
        score: score([88, 70, 90, 70, 100, 100, 100], ['RM 15,000', 'Degree', '12 years', 'Marine diesel, IMO rules', 'None this year', 'Active', 'Yes']),
        stages: [{ stage: 'Received', at: '2026-11-25T09:00', officer: 'System' }, { stage: 'Assigned', at: '2026-11-25T09:00', officer: 'Nor Azlina binti Musa' }],
        history: [act('2026-11-25T09:00', 'System', 'Assigned to Nor Azlina binti Musa by round robin')],
      },
      {
        id: 'PAPD-2026-00041', rc: null, hor: 'HOR-2026-00722', title: 'Process Engineer', employer: 'Kilang Elektronik Selatan Sdn Bhd', hiring: 'Expatriate', posts: 1,
        received: '2026-11-24T14:00', workingDays: 3, stage: 'To recommend', rec: 'siti', cert: null, exempt: false, rule: 'No exemption rule applies', language: 'English',
        company: { recCase: 'RC-2026-000390', reg: '200301028811', address: 'PLO 112, Kawasan Perindustrian Senai, 81400 Senai, Johor', contact: 'hr@kes.example.my · 07-599 1200' },
        interview: { at: '2026-11-05T10:00', note: 'With recruitment officer · 3 local candidates rejected', proof: 'attendance_kes.pdf', endorsedBy: 'Tan Mei Ling', endorsedAt: '2026-11-24T13:30' },
        score: score([75, 85, 70, 60, 85, 100, 100], ['RM 11,000', 'Master', '8 years', 'Six Sigma, SPC', '1 notice this year', 'Active', 'Yes']),
        stages: [{ stage: 'Received', at: '2026-11-24T14:00', officer: 'System' }, { stage: 'Assigned', at: '2026-11-24T14:00', officer: 'Siti Aminah binti Yusof' }],
        history: [act('2026-11-24T14:00', 'System', 'Assigned to Siti Aminah binti Yusof by round robin')],
      },
      {
        id: 'PAPD-2026-00040', rc: null, hor: 'HOR-2026-00719', title: 'Quality Assurance Manager', employer: 'Kilang Elektronik Selatan Sdn Bhd', hiring: 'Expatriate', posts: 1,
        received: '2026-11-21T10:00', workingDays: 2, stage: 'To certify', rec: 'azlina', cert: 'halimah', exempt: false, rule: 'No exemption rule applies', language: 'English',
        company: { recCase: 'RC-2026-000386', reg: '200301028811', address: 'PLO 112, Kawasan Perindustrian Senai, 81400 Senai, Johor', contact: 'hr@kes.example.my · 07-599 1200' },
        interview: { at: '2026-11-03T10:00', note: 'Employer alone · 2 local candidates rejected', proof: 'proof_qa.pdf', endorsedBy: 'Tan Mei Ling', endorsedAt: '2026-11-21T09:00' },
        score: score([70, 70, 75, 60, 70, 85, 100], ['RM 12,000', 'Degree', '10 years', 'Six Sigma Black Belt', '2 notices this year', 'Active, late once', 'Yes']),
        recommendation: { status: 'Recommended', number: 1, comments: 'No local candidate holds a Six Sigma Black Belt with semiconductor audit experience. Score is above the panel norm.', by: 'azlina', at: '2026-11-25T15:00' },
        stages: [
          { stage: 'Received', at: '2026-11-21T10:00', officer: 'System' }, { stage: 'Assigned', at: '2026-11-21T10:00', officer: 'Nor Azlina binti Musa' },
          { stage: 'Recommended', at: '2026-11-25T15:00', officer: 'Nor Azlina binti Musa' },
        ],
        history: [act('2026-11-25T15:00', 'Nor Azlina binti Musa', 'Recommended 1 of 1 post. Sent to Halimah binti Omar to certify (round robin).')],
      },
      {
        id: 'PAPD-2026-00038', rc: 'RC-2026-000402', hor: 'HOR-2026-00702', title: 'Mechanical Design Engineer', employer: 'Syarikat Maju Teknologi Sdn Bhd', hiring: 'Expatriate', posts: 2,
        received: '2026-11-18T09:30', workingDays: 7, stage: 'To recommend', rec: 'azman', cert: null, exempt: false, rule: 'No exemption rule applies', language: 'English',
        company: { recCase: 'RC-2026-000402', reg: '201501012345', address: 'Level 12, Menara Maju, Jalan Teknokrat 5, 63000 Cyberjaya, Selangor', contact: 'hr@majutek.example.my · 03-8318 2200' },
        interview: { at: '2026-10-14T10:00', note: 'Employer alone · Hairul Nizam — Rejected', proof: 'proof_mde.pdf', endorsedBy: 'Lim Wei Ming', endorsedAt: '2026-11-18T09:30' },
        score: score([80, 85, 70, 70, 100, 100, 100], ['RM 12,800', 'Master', '9 years', 'CATIA, automotive moulds', 'None this year', 'Active', 'Yes']),
        stages: [{ stage: 'Received', at: '2026-11-18T09:30', officer: 'System' }, { stage: 'Assigned', at: '2026-11-18T09:30', officer: 'Azman bin Yahya' }],
        history: [act('2026-11-18T09:30', 'System', 'Assigned to Azman bin Yahya by round robin, skipping officers on leave')],
      },
      {
        id: 'PAPD-2026-00035', rc: null, hor: 'HOR-2026-00690', title: 'Production Engineer', employer: 'Kilang Elektronik Selatan Sdn Bhd', hiring: 'Expatriate', posts: 10,
        received: '2026-10-27T09:00', workingDays: 5, stage: 'Letter issued', rec: 'azman', cert: 'wong', exempt: false, rule: 'No exemption rule applies', language: 'English',
        company: { recCase: 'RC-2026-000361', reg: '200301028811', address: 'PLO 112, Kawasan Perindustrian Senai, 81400 Senai, Johor', contact: 'hr@kes.example.my · 07-599 1200' },
        interview: { at: '2026-10-10T10:00', note: 'With recruitment officer · 12 local candidates', proof: 'attendance_10oct.pdf', endorsedBy: 'Tan Mei Ling', endorsedAt: '2026-10-27T08:30' },
        score: score([82, 70, 80, 70, 100, 100, 100], ['RM 9,800', 'Degree', '7 years', 'SMT lines', 'None this year', 'Active', 'Yes']),
        recommendation: { status: 'Recommended', number: 10, comments: 'New production line; local hires fill only the junior posts.', by: 'azman', at: '2026-10-30T11:00' },
        decision: { result: 'Supported', comments: 'Agree.', by: 'wong', at: '2026-11-03T16:00' },
        letter: { ref: 'PAPD/L/2026/00009', type: 'Approval with interview', date: '2026-11-03T16:00', approved: 10 },
        handoff: { target: 'XpatGateway', status: 'Accepted' },
        stages: [
          { stage: 'Received', at: '2026-10-27T09:00', officer: 'System' }, { stage: 'Assigned', at: '2026-10-27T09:00', officer: 'Azman bin Yahya' },
          { stage: 'Recommended', at: '2026-10-30T11:00', officer: 'Azman bin Yahya' }, { stage: 'Certified', at: '2026-11-03T16:00', officer: 'Dr. Wong Kah Wai' },
          { stage: 'Letter issued', at: '2026-11-03T16:00', officer: 'System' },
        ],
        history: [act('2026-11-03T16:00', 'System', 'Approval letter PAPD/L/2026/00009 issued. Sent to XpatGateway.')],
      },
      {
        id: 'PAPD-2026-00033', rc: 'RC-2026-000347', hor: 'HOR-2026-00668', title: 'Mobile App Developer', employer: 'Syarikat Maju Teknologi Sdn Bhd', hiring: 'Expatriate', posts: 1,
        received: '2026-11-02T10:00', workingDays: 6, stage: 'Letter issued', rec: 'azman', cert: 'wong', exempt: false, rule: 'No exemption rule applies', language: 'English',
        company: { recCase: 'RC-2026-000347', reg: '201501012345', address: 'Level 12, Menara Maju, Jalan Teknokrat 5, 63000 Cyberjaya, Selangor', contact: 'hr@majutek.example.my · 03-8318 2200' },
        interview: { at: '2026-10-14T10:00', note: 'Employer alone · Wan Nurul Huda — Hired', proof: 'proof_14oct.pdf', endorsedBy: 'Siti Aminah binti Yusof', endorsedAt: '2026-11-02T10:00' },
        score: score([70, 70, 50, 60, 70, 100, 100], ['RM 14,200', 'Degree', '4 years', 'Kotlin, Swift', '2 notices this year', 'Active', 'Yes']),
        recommendation: { status: 'Not recommended', number: 0, comments: 'One local candidate was hired and the post can be filled locally.', by: 'azman', at: '2026-11-09T11:00' },
        decision: { result: 'Not supported', comments: 'Agree with the recommendation.', by: 'wong', at: '2026-11-12T15:00' },
        letter: { ref: 'PAPD/L/2026/00011', type: 'Rejection', date: '2026-11-12T15:00', approved: 0 },
        stages: [
          { stage: 'Received', at: '2026-11-02T10:00', officer: 'System' }, { stage: 'Assigned', at: '2026-11-02T10:00', officer: 'Azman bin Yahya' },
          { stage: 'Recommended', at: '2026-11-09T11:00', officer: 'Azman bin Yahya' }, { stage: 'Certified', at: '2026-11-12T15:00', officer: 'Dr. Wong Kah Wai' },
          { stage: 'Letter issued', at: '2026-11-12T15:00', officer: 'System' },
        ],
        history: [act('2026-11-12T15:00', 'System', 'Rejection letter PAPD/L/2026/00011 issued. Result returned to RC-2026-000347.')],
      },
      {
        id: 'PAPD-2026-00031', rc: null, hor: 'HOR-2026-00655', title: 'Executive Chef (Kaiseki)', employer: 'Hospitaliti Ibu Kota Sdn Bhd', hiring: 'Expatriate', posts: 1,
        received: '2026-11-02T09:00', workingDays: 0, stage: 'Exempt', rec: null, cert: null, exempt: true, rule: 'Language requirement: Japanese', language: 'Japanese',
        company: { recCase: 'RC-2026-000352', reg: '201101034567', address: 'Lot 3, Jalan Bukit Bintang, 55100 Kuala Lumpur', contact: 'hr@hospitaliti.example.my · 03-2141 5500' },
        interview: { at: '2026-10-20T10:00', note: 'Employer alone · 1 local candidate rejected', proof: 'proof_chef.pdf', endorsedBy: 'Hafiz bin Othman', endorsedAt: '2026-11-02T08:50' },
        stages: [{ stage: 'Received', at: '2026-11-02T09:00', officer: 'System' }, { stage: 'Exempt', at: '2026-11-02T09:00', officer: 'System' }],
        history: [act('2026-11-02T09:00', 'System', 'Exempt (language requirement: Japanese). Employer notified and directed to XpatGateway. No PAPD letter.')],
      },
    ];

    const reassignments = [
      { rc: 'RC-2026-000412', from: 'Lim Wei Ming', to: 'Siti Aminah', at: '2026-10-20T15:00', reason: 'Lim Wei Ming’s RS basket is over its limit; Siti Aminah has handled this employer.', by: 'Rosnah binti Ismail' },
      { rc: 'RC-2026-000377', from: 'Hafiz bin Othman (Kuala Lumpur)', to: 'Siti Aminah (Selangor)', at: '2026-10-01T09:00', reason: 'Kuala Lumpur work basket over its limit; moved to the paired state officer.', by: 'Rosnah binti Ismail' },
    ];

    /** Officer targets (SKT 2026): cases closed against target, and posts filled locally. */
    const targets = { faiz: { done: 6, target: 6, filled: 9 }, siti: { done: 4, target: 6, filled: 7 }, lim: { done: 2, target: 4, filled: 1 }, nurul: { done: 1, target: 4, filled: 0 } };

    const alerts = [
      { id: 'a1', user: 'siti', dept: 'recruitment', at: '2026-11-27T09:05', icon: 'sla', title: 'RC-2026-000377 is past its SLA', body: 'Forklift Operator · 40 of 20 working days', link: '#/case/RC-2026-000377', kind: 'Cases', read: false },
      { id: 'a2', user: 'siti', dept: 'recruitment', at: '2026-11-27T08:40', icon: 'form', title: 'HOR submitted for endorsement', body: 'HOR-2026-00731 · Senior Data Engineer', link: '#/case/RC-2026-000412/horbat', kind: 'Cases', read: false },
      { id: 'a3', user: 'siti', dept: 'recruitment', at: '2026-11-24T10:05', icon: 'case', title: 'New case assigned to you', body: 'RC-2026-000431 · Warehouse Supervisor · round robin', link: '#/case/RC-2026-000431', kind: 'Cases', read: true },
      { id: 'a4', user: 'siti', dept: 'recruitment', at: '2026-11-19T09:00', icon: 'people', title: 'Interview results are late', body: 'RC-2026-000418 · reminder sent to the employer', link: '#/case/RC-2026-000418/interviews', kind: 'Cases', read: true },
      { id: 'a5', user: 'siti', dept: 'recruitment', at: '2026-11-12T15:00', icon: 'papd', title: 'PAPD result returned', body: 'RC-2026-000347 · not supported · letter PAPD/L/2026/00011', link: '#/case/RC-2026-000347/horbat', kind: 'PAPD', read: true },
      { id: 'a6', user: 'siti', dept: 'papd', at: '2026-11-24T14:00', icon: 'papd', title: 'New PAPD case assigned to you', body: 'PAPD-2026-00041 · Process Engineer', link: '#/papd/PAPD-2026-00041', kind: 'PAPD', read: false },
      { id: 'a7', user: 'rosnah', dept: 'recruitment', at: '2026-11-27T09:05', icon: 'sla', title: '4 cases in Selangor are past their SLA', body: 'Siti Aminah 2 · Lim Wei Ming 1 · Nurul Izzah 1', link: '#/basket?f=sla', kind: 'Cases', read: false },
      { id: 'a8', user: 'rosnah', dept: 'recruitment', at: '2026-11-26T08:00', icon: 'people', title: 'Nurul Izzah is on leave until 4 Dec', body: '1 open case may need to be reassigned', link: '#/basket', kind: 'Cases', read: false },
      { id: 'a9', user: 'farah', dept: 'papd', at: '2026-11-27T08:00', icon: 'sla', title: 'PAPD-2026-00038 is past the review target', body: 'Mechanical Design Engineer · 7 of 5 working days', link: '#/papd/PAPD-2026-00038', kind: 'PAPD', read: false },
      { id: 'a10', user: 'farah', dept: 'papd', at: '2026-11-25T09:00', icon: 'case', title: 'PAPD case received', body: 'PAPD-2026-00042 · Marine Engineer · assigned to Nor Azlina', link: '#/papd/PAPD-2026-00042', kind: 'PAPD', read: true },
      { id: 'a11', user: 'azman', dept: 'papd', at: '2026-11-27T08:00', icon: 'sla', title: 'PAPD-2026-00038 is past the review target', body: 'Mechanical Design Engineer · 7 of 5 working days', link: '#/papd/PAPD-2026-00038', kind: 'PAPD', read: false },
      { id: 'a12', user: 'halimah', dept: 'papd', at: '2026-11-25T15:00', icon: 'form', title: 'Case waiting for your certification', body: 'PAPD-2026-00040 · Quality Assurance Manager', link: '#/papd/PAPD-2026-00040/decision', kind: 'PAPD', read: false },
      { id: 'a13', user: 'faiz', dept: 'recruitment', at: '2026-11-25T11:00', icon: 'case', title: 'New case assigned to you', body: 'RC-2026-000433 · Electrical Technician · round robin', link: '#/case/RC-2026-000433', kind: 'Cases', read: false },
    ];

    return {
      cases, papd, reassignments, targets, alerts,
      rr: { rec: ['azman', 'azlina', 'ravi', 'siti'], recNext: 0, cert: ['halimah', 'wong'], certNext: 0 },
      nextLetter: 12,
      settings: { notifications: true },
    };
  }

  /** MYFutureJobs registered people, for the IC number look-up (SRS-RC-004). */
  const REGISTERED = {
    '940612105577': { name: 'Amirul Hakim bin Daud', phone: '012-5567890', email: 'amirul.daud@example.my', education: 'Diploma', complete: true },
    '970215145522': { name: 'Lee Chun Wei', phone: '017-2203345', email: '', education: 'Degree', complete: false },
    '990830105588': { name: 'Nur Aisyah binti Karim', phone: '019-8812034', email: 'aisyah.k@example.my', education: 'SPM', complete: true },
  };

  window.MFJ_DATA = { USERS, OFFICERS, OTHER_STATES, PAPD_OFFICERS, SLA, RULES, REGISTERED, CRITERIA, seed, score };
})();
