# Salon Abeela

[Architecture](docs/architecture.md) · [Verification results](docs/verification.md) · [Roadmap](docs/roadmap.md)

Salon Abeela is a salon appointment and operations demo built with React, Vite, Express and MongoDB. A customer can combine services into a single visit, see which starts fit the full duration, and manage that visit. Administrators maintain the catalog, inventory and accounts, manage requests and review completed revenue.

## Why scheduling is the core of this project

A 45-minute manicure and 60-minute pedicure starting at 10 am occupy the 10 am and 11 am starts. Saving one document keeps both services together. A MongoDB unique multikey index on date, stylist and reserved hours prevents competing writes from claiming the same time. Cancellation releases the hours. Prices and names are copied into the visit so later catalog changes preserve the original revenue breakdown.

## Run locally on Windows

### First setup

Use Node.js 24, npm and a running local MongoDB server. MongoDB 7 was used for testing. Open PowerShell in the extracted folder containing this README.

**Use a fresh demo database.** The seed script refuses a database containing collections. Run it before starting the API. Existing records from the older schema need a separate migration. See [Data and deployment](docs/architecture.md).

```powershell
npm run install-all
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
notepad backend/.env
```

For a new setup, paste the generated value into JWT_SECRET. Set SEED_ADMIN_PASSWORD to a separate random password of 12–72 ASCII characters. Keep both private. The example uses the local database abeela_demo on port 27017.

```powershell
npm run seed
if ($LASTEXITCODE -eq 0) { npm run dev }
```

Open [the app](http://localhost:3000) or check [API health](http://localhost:5000/api/health). Register a customer to book. Use admin@example.com with your chosen password in a second browser profile to manage bookings. Remove SEED_ADMIN_PASSWORD from the environment file after seeding. Subsequent starts only need `npm run dev`.

### Starting an existing installation

If you already seeded this version, keep your existing environment file and run `npm run dev`. Use the administrator password you chose during setup. Removing the seed setting does not change that account’s password.

### Troubleshooting

| Symptom | What to check |
| --- | --- |
| MongoDB connection fails | Run `Get-Service MongoDB` for a local Windows service. If it shows Running, check the host and port in MONGO_URI. |
| API exits before listening | Check that backend/.env contains MONGO_URI and a JWT_SECRET of at least 32 characters. Restart the server after changing settings. |
| Seed refuses an existing database | If this version was already seeded, skip the seed step. For a new demo, choose an unused database name in MONGO_URI. Keep existing data intact. |
| Frontend loads but requests fail | Check the API health endpoint and make sure the proxy target in frontend/vite.config.js matches the backend port. |

## Try it in three minutes

1. Choose Manicure and Pedicure. Pick one stylist, a future weekday and 10 am.
2. Submit the request and check that My Bookings shows both services on one card.
3. Start another request for that stylist and date. The 11 am start should be unavailable. A different free stylist can take it.
4. Cancel the original appointment and check that the time is released. Create another visit and use the dashboard to confirm it. Mark a demo visit completed to see the service totals in Reports.

## Verify changes

```powershell
npm run build
npm test
$env:TEST_MONGO_URI = "mongodb://127.0.0.1:27017"
npm test
```

Without TEST_MONGO_URI the API suite is skipped. With it, tests create a randomly named database and drop only that test database. Use a disposable local MongoDB instance.

For the browser test, keep the app running against a seeded disposable database in another terminal. The test creates a demo customer and a cancelled appointment. Set SEED_ADMIN_PASSWORD in the test shell as well to cover the administrator flow. Use a freshly seeded database for each full run.

```powershell
npx playwright install chromium --only-shell
npm run smoke
```

The [GitHub Actions workflow](.github/workflows/ci.yml) installs dependencies, starts MongoDB, runs the tests and build, then exercises the app in Chromium.

## Project map

| Path | Responsibility |
| --- | --- |
| frontend/src/pages | Public website, account, appointments, admin and reports |
| frontend/src/services | API client and availability hook |
| backend/routes and middleware | HTTP endpoints, identity and role checks |
| backend/services | Booking quotes, staff availability and time calculations |
| backend/models | Mongoose validation, password hashing and database indexes |
| backend/test and tests | Scheduling, API integration and browser checks |

Read [Architecture and limitations](docs/architecture.md) and [Roadmap](docs/roadmap.md) before adapting this demo to real appointments.
