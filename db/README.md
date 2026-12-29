# Database files

Paste each file into Supabase (SQL Editor) and press Run, **in number order**. On a new project run all of them. After an update, run only the new ones. Each is safe to run twice.

| File | Adds |
|---|---|
| 001_booking_tables.sql | Bookings tables |
| 002_booking_prices_and_deposits.sql | Prices, packages, deposit due dates |
| 003_booking_save_online.sql | Safe saving for the live dashboard |
| 004_dashboard.sql | Website words, settings, team, photo storage |
| 005_usage.sql | Space used, on the Systems page |
| 006_usage_detail.sql | What uses the space, and exact email counting |

These are copies, collected here so they are easy to find. The dashboard keeps its own in `dashboard/src/systems/*/migrations` and `dashboard/supabase/migrations`. A new SQL file goes in both places with the next number here; a test (`dashboard/tests/db-folder.test.ts`) fails if one is missing.

## Updating the live database by itself

`.github/workflows/database.yml` runs the new files here against the live database whenever a commit that changes `db/` reaches `main`. It remembers what it ran (table `applied_db_files`), runs each file all-or-nothing, and stops at the first error, leaving the rest for next time. It needs one secret, `DATABASE_URL` (GitHub, Settings, Secrets and variables, Actions), set by the repo owner. Files must be safe to run twice, as above, because the first run also goes through the files that were pasted by hand.
