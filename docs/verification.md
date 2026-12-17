# Verification record

17 December 2026 · Linux · Node.js 24.24.0 · MongoDB 7.0.14 · Chromium 158

| Check | Local result |
| --- | --- |
| Clean dependency installation from three lockfiles | Passed |
| Vite production build | Passed. Third-party "use client" directive warnings remained. |
| Scheduling unit tests | 6 passed |
| Express and real MongoDB integration tests | 5 passed, 0 skipped |
| Chromium at 390 × 844 | Registered, booked two services, edited and cancelled. Width assertions passed on the service, time and booking-list screens. |
| Chromium at 1440 × 940 | Admin login, appointment visibility and report overview passed. |
| npm audit --omit=dev | Zero reported findings in root, frontend and backend at verification time. |

The database test checks a simultaneous booking conflict and also attempts a direct duplicate hour write to verify index enforcement. Browser tests use the Vite development server with external HTTPS resources blocked. The build was compiled separately.

GitHub Actions was configured locally. No hosted run, live deployment, legacy migration, full security assessment, real-device test or complete admin CRUD regression was performed. Dependency audits cover known advisories at the time of the check.
