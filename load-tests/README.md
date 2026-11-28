# Book Agent authentication load test

This is a staging-only test template, not proof of 15,000-user capacity.

Before running:
1. Create a dedicated Supabase staging project. Never target production.
2. Coordinate the test with Supabase and confirm Auth limits, project capacity and email limits.
3. Create a pool of unique staging users in `load-tests/test-users.json`:
   `[{"email":"load-user-00001@example.test","password":"..."}]`
   Keep this file out of Git and never use real customer credentials.
4. Install k6 and use a load generator with enough CPU/network capacity. A single laptop is not a reliable 15K load generator.

Set:
- `LOAD_TEST_TARGET=staging`
- `SUPABASE_URL=https://YOUR-STAGING-PROJECT.supabase.co`
- `SUPABASE_ANON_KEY=YOUR_STAGING_ANON_KEY`
- `TEST_USERS_FILE=./load-tests/test-users.json`

Run:
`k6 run load-tests/auth-login.js`

The script ramps gradually from 100 to 15,000 virtual users and refuses to run
unless `LOAD_TEST_TARGET=staging` is explicitly set. Do not create 15,000 new
signups or trigger mass verification emails as part of this login test.
