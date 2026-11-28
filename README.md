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
| Rosnah binti Ismail | Supervisor (Selangor) | Filter by officer, select cases and reassign them to another officer or state, reassignment records, closures and SKT targets |
| Farah binti Aziz | PAPD Admin Officer | PAPD overview, work basket by stage, reassign the Recommending Officer, correct form information, monthly reports |
| Azman bin Yahya | Recommending Officer | Score breakdown and recommend a number of posts |
| Halimah binti Omar | Certifying Officer | Certify supported or not supported, decision letter with QR code and hand-off |

A full run: as Siti, endorse **RC-2026-000412** (it becomes **PAPD-2026-00043**), then as Azman recommend it, then as Halimah certify it, then as Siti see the result returned to the vacancy.

## How the mobile app differs from the web dashboard

- Bottom navigation (Home, Work basket, Alerts, Profile) instead of a sidebar.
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
| `assets/app.js` | Screens, rules and actions |
| `assets/vendor/qrcode.min.js` | QR code library ([node-qrcode](https://github.com/soldair/node-qrcode) 1.5.4, MIT), bundled for browsers |
| `assets/fonts/` | Plus Jakarta Sans (SIL Open Font License, see `OFL.txt`) |
