# Data and deployment

## Appointment lifecycle

The customer selects services in React. The availability request and booking request both ask the API to look up the active services. The server calculates minutes and price. A client-supplied price has no effect.

| Endpoint under /api | Purpose |
| --- | --- |
| POST /auth/register and /auth/login | Create a customer or issue a bearer token |
| GET /bookings/slots | Query date, stylist and comma-separated serviceIds. Supply bookingId instead for an owned reschedule. |
| POST /bookings | Accept serviceIds, stylist, date, timeSlot and optional notes. A single serviceId is also accepted. |
| GET /bookings | Customers see their own records. Administrators see all records. |
| PUT /bookings/:id | Update an open appointment. Only administrators can confirm or complete. |
| PATCH /bookings/:id/cancel | Cancel an open appointment and release its reserved hours |
| GET /bookings/reports | Admin totals and revenue by service and stylist |
| /services, /users and /inventory | Public active catalog. Admin-only catalog changes, account management and stock management. |

## Scheduling decisions

- Dates are calendar days stored at UTC midnight. Start times follow Sri Lanka time (UTC+05:30). Starts remain hourly from 9 am to 5 pm subject to opening hours. Monday through Friday close at 7 pm, Saturday at 6 pm and Sunday runs from 10 am to 4 pm.
- One stylist performs the entire visit. Any Available assigns the first free person on the list. All stylists are assumed to offer all services. There are no breaks, leave records or public holidays.
- The document keeps a primary service reference and a snapshot of every service. The partial unique index includes documents with a nonempty hours array. Completed appointments retain their hours. Cancellation clears the array. A conflicting write returns HTTP 409 and the customer can request updated times. Two simultaneous Any Available requests can receive a conflict even if a second stylist remains free.
- Pending and confirmed visits can be edited. Completed and cancelled visits are closed. Admin deletion is permanent and affects totals. Revenue means the recorded price of completed appointments. The demo does not collect payments.
- Notification preferences are stored only. Pricing and operating details are sample data.

## Existing records

The model requires minutes, items and reserved hours. The API refuses to start with old bookings missing minutes. Keep existing data untouched. A future migration should back up the database, work on a clone, recover historical prices, resolve unnamed stylists and overlapping visits with the salon, populate the new fields and compare counts and revenue before cutover. The old data cannot reliably identify which same-time services were one visit.

## Deployment boundaries

The Vite proxy is for local development. A deployed frontend needs SPA fallback routing and an HTTPS reverse proxy from /api to Express. The backend reads CLIENT_ORIGIN and PORT. Match the Vite proxy if changing the local API port. Set JWT_SECRET separately per environment. Password changes issue a new token and reject previous token versions. Account administration also revokes existing tokens.

Tokens are held in browser local storage. Logging out clears that browser's token. The rate limiter is per process and IP. Before public use, plan session revocation, browser security, shared rate limiting, administrator recovery, audit history, privacy and retention for free-text notes, backups and restore tests. Review image rights and salon details before publishing.
