# MYFutureJobs Caseworker – Recruitment & PAPD (mobile demo)

A clickable phone mock-up of the caseworker **mobile app** for Recruitment and PAPD. It follows the Figma file *MYFutureJobs 2.0 – ITMAX › CASEWORKER › MFJ 2.0 - Mobile › Recruitment and PAPD* and the flows in *MFJ2_Recruitment_PAPD_Flowcharts.docx* (SRS-RC-001 to RC-010, SRS-PD-001 to PD-005).

It is plain HTML, CSS and JavaScript. There is no build step and no server.

## How to run

Double-click `index.html`. It opens in your web browser.

- On a computer, the app shows inside a phone frame, with a list of demo accounts beside it.
- On a phone, it fills the screen.
- No installation or internet connection is needed. Keep the `assets` folder next to `index.html`.
- Demo data is saved in the browser. To start over, open **Profile** and choose **Reset demo data**.

## Demo accounts

Sign in from **Demo accounts** on the sign-in screen, or from the list beside the phone. No real password is needed.

| Account | Role | What to try |
| --- | --- | --- |
| Siti Aminah binti Yusof | Recruitment Officer (RE), and Recommending Officer in PAPD | Choose a department, record employer contact, add a candidate with IC look-up, send candidates, upload interview proof, record late results, endorse HOR-2026-00731, switch department |
| Ahmad Faiz bin Rahman | Recruitment Officer (RE) | Receives cases a supervisor reassigns |
| Lim Wei Ming | Recruitment Officer (RS) | Special referrals: send CVs, add follow-ups, confirm return to work, propose closure |
| Rosnah binti Ismail | Supervisor (Selangor) | Filter by officer, reassign cases, approve or return special referral closures, reports, closures and SKT targets. Can also do everything an RE or RS officer can on cases and referrals in Selangor |
| Farah binti Aziz | PAPD Admin Officer | PAPD overview, work basket by stage, reassign the Recommending Officer, correct form information, monthly reports |
| Azman bin Yahya | Recommending Officer | Score breakdown and recommend a number of posts |
| Halimah binti Omar | Certifying Officer | Certify supported or not supported, decision letter with QR code and hand-off |
| Kamal bin Ariffin | Supervisor (HQ) | National scope with a State filter, all states in the work basket and reports, registers special referrals and assigns an RS officer, updates ES inspection action status, audit trail |
| Encik Rahim (HR Manager) | Employer | Dashboard, My Vacancies, set interviews, record results, add the HOR / BAT form and sign it, cancel a vacancy. Sees only their own vacancies |
| Hakim bin Salleh | System Administrator (Recruitment) | Settings (general values, SLA by category, state rules, public holidays), change log, audit trail. Changes apply to the rules the other roles see |
| Nadia binti Rahim | System Administrator (PAPD) | Exemption rules, score weights, letter templates, review target, change log, audit trail. Edited letter wording shows on issued letters |

A full run: as Siti, endorse **RC-2026-000412** (it becomes **PAPD-2026-00043**), then as Azman recommend it, then as Halimah certify it, then as Siti see the result returned to the vacancy.

## Version 2 content

Added from PERKESO Report Card V2.5, as in the web demo's version 2:

- **Home:** figures by status, category, SLA and outcome, a chart of cases by SLA position, and an ageing chart (officers) or a workload chart (supervisor). Past SLA is red and good results are green.
- **Work basket:** a count on every filter, a category filter, salary, posts filled and candidates sent on each case, and CSV download.
- **Employer contact:** the contact person, phone, e-mail, address, last outcome, number of attempts and next follow-up. Only reaching the employer moves a new case to In progress.
- **Special referrals (Rujukan Khas):** for RS officers and the supervisor. HQ registers and assigns referrals on the web. RE officers see the menu with a notice that their access is not configured yet.
- **ES inspection (Naziran ES):** raise a report with evidence files and links, and follow its status. The Naziran ES officer updates the status on the web.
- **Reports** for officers and the supervisor.
- **Jobseeker Management** (Pencari Kerja in the Report Card), in the bottom bar: new candidates, jobseeker records and OB – LOE people, a profile summary, an add and edit form with OB – LOE fields, and sending a person to a case. Officers and the supervisor add, edit and send (the SRS matrix gives supervisors read access only – to be confirmed).
- Menu labels and screen titles are in Title Case.
- **Home charts:** two donuts (cases by SLA position, closed cases against SLA), SLA risk bars by officer (supervisor) or category (officer) whose parts filter a priority list, a candidate funnel, posts filled by category, monthly activity, and charts for Jobseeker Management, Special Referrals, ES Inspection and PAPD. Each chart has **View the numbers**. Charts are drawn with plain SVG and CSS, so there is still no library to load.
- **PAPD home charts (as on the web):** the Admin Officer sees two donuts, review target risk bars by officer that filter a priority list, a PAPD funnel, posts by employer, progress over two weeks, letters by result and working days per stage. Recommending and Certifying Officers see two donuts, their waiting cases against the review target, a funnel and posts by outcome.
- **Job orders:** **＋ Add Job Order** in the work basket, and **Edit Job Order** on the case. The case shows the ASSIST code and job order source (sample values) and the number of profiles sent.
- **Case page:** new **Profile Referral** tab (Send Resume from Jobseeker Management, eligibility checks, experience and expected salary, result and placement proof), an **Interview Action** card on the Interviews tab, case notes with a previous notes list, and a **Closure** tab with closing evidence and **Close Job Order** (with or without an offer; a PAPD job order needs at least one resume sent).
- **Case actions as on the web:** on any case that is not closed, the handling officer or a supervisor can record employer contact, add candidates (with OKU category, or picked from Jobseeker Management), view and edit a candidate, send candidates, upload or replace interview proof, and edit the job order. Supervisors can also reassign from the case page.
- **Case Allocation** (under More): salary-band rules, a routing simulation that saves nothing, and officer workload with an imbalance alert. The supervisor can reassign from it.
- **System Reminders:** the bell shows a dot when cases are past SLA, and Alerts lists them at the top. No e-mail is sent.
- **Supervisors** can do what RE and RS officers can (contact the employer, add and send candidates, record interviews, endorse HOR / BAT, close job orders, and work and propose closure of special referrals), plus their own actions.
- **Reassignment records** are no longer a menu item. The supervisor still reassigns from the work basket, and the case history keeps each move.
- Extra mock records, so each type of figure an officer or PAPD officer sees shows between 2 and 7. Totals, and supervisor and PAPD admin figures that add up several officers, can be higher.

## Roles from the web demo (version 3)

All web roles are here, with the same rules in the mobile design. The PAPD Admin Officer also gets the **Officer List** (title, area and leave), and every supervisor and administrator has an **Audit Trail**. Employers and administrators use their own tab bars. Settings and officer changes are kept in this browser and used by the other roles straight away. Every saved change adds an audit trail entry.

## Mobile Recruitment and PAPD updates

- **Supervisor (HQ)** can use State and Recruitment filters on Home and view capacity warnings and backup-state details. Open the Work Basket to page through results or select a state. The **Officer Achievement** report shows the Officer picker after an RE or RS selection.
- **Recruitment officers and supervisors** can open vacancy details from the case overview, review and update CVs in **Candidate Management**, and match candidates to jobs. **Find Jobs** is available on Special Referral interventions. MYFutureJobs invitations are demonstration records in this browser.
- **PAPD Recommending Officer** Azman can use **PAPD-DEMO-BAT** for Advertising Verification, Recommendation and Endorsement, **PAPD-DEMO-BAT-P5** for a saved five-position review, or **PAPD-DEMO-EXPAT** for the six weighted Expat scores. **Approved** requires a total above 80.
- **PAPD Admin Officer** Farah reviews the saved fields on the same cases. **Certifying Officer** Halimah can issue the decision letter for the five-position Foreign Worker example. The demo keeps mobile data in this browser.

## How the mobile app differs from the web dashboard

- Bottom navigation instead of a sidebar: Home, Work Basket, Jobseeker Management and Profile in Recruitment, and Home, Work Basket, Alerts and Profile in PAPD. Alerts are always one tap away from the bell at the top.
- Case sections are tabs, and actions open as sheets from the bottom of the screen.
- One sign-in for officers who work in two departments, with **Switch department** in the profile.
- Push-style alerts that open the case they are about.
- Only caseworkers use it. Employers use the employer app, and system administrators change settings and SLA rules on the web only (SRS-GN-001). There is no audit trail or settings screen.

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | Page shell and phone frame |
| `assets/app.css` | Styles |
| `assets/data.js` | Demo users, cases and alerts |
| `assets/data-v3.js` | Version 3 data: Employer, HQ and System Administrator accounts, settings, change logs, audit trail, other states for HQ |
| `assets/data-v2.js` | Version 2 data: employer contacts, special referrals, inspection reports and extra mock records |
| `assets/data-v4.js` | Mobile parity demo cases and saved-data upgrade |
| `assets/app.js` | Screens, rules and actions |
| `assets/vendor/qrcode.min.js` | QR code library ([node-qrcode](https://github.com/soldair/node-qrcode) 1.5.4, MIT), bundled for browsers |
| `assets/fonts/` | Plus Jakarta Sans (SIL Open Font License, see `OFL.txt`) |
