# Roadmap

| Order | Deliverable | Acceptance test |
| --- | --- | --- |
| 1 | Add a staff calendar with service qualifications, breaks and days off | A stylist on leave never appears available. Any Available chooses a qualified colleague. |
| 2 | Handle retries and catalog changes | Duplicate submissions with one request ID create one visit. A price change triggers customer reconfirmation. |
| 3 | Protect historical records | Archive a user or service without changing completed revenue. Record which administrator changed a booking. |
| 4 | Prepare a controlled pilot | Test password recovery, session revocation, backups and a dry-run migration against a copy of legacy data. Document the rollback procedure. |
| 5 | Improve reporting performance | Paginate lists and aggregate in MongoDB. Compare results against known totals on a large synthetic dataset. |
| 6 | Expand test coverage | Test keyboard-only booking, Firefox and WebKit, expired sessions and two simultaneous reschedules. |
| 7 | Add opt-in reminders | A cancellation suppresses queued reminders. A delivery retry never sends the same reminder twice. |

For a portfolio milestone, implement the first two items and show the failing test before each change. Keep the deployment work ahead of any pilot involving real customer data.
