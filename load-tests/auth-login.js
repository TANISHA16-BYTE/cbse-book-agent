import http from "k6/http";
import { check, fail, sleep } from "k6";
import { SharedArray } from "k6/data";

const users = new SharedArray("staging-auth-users", function () {
  return JSON.parse(open(__ENV.TEST_USERS_FILE || "./load-tests/test-users.json"));
});

export const options = {
  scenarios: {
    staged_login_ramp: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "2m", target: 100 },
        { duration: "3m", target: 500 },
        { duration: "3m", target: 1500 },
        { duration: "4m", target: 5000 },
        { duration: "5m", target: 10000 },
        { duration: "5m", target: 15000 },
        { duration: "3m", target: 0 }
      ],
      gracefulRampDown: "30s"
    }
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<3000"]
  }
};

const baseUrl = (__ENV.SUPABASE_URL || "").replace(/\/$/, "");
const anonKey = __ENV.SUPABASE_ANON_KEY || "";

export default function authLoginLoadTest() {
  if (__ENV.LOAD_TEST_TARGET !== "staging") {
    fail("Safety stop: set LOAD_TEST_TARGET=staging only for a dedicated staging Supabase project.");
  }
  if (!baseUrl || !anonKey) {
    fail("Set SUPABASE_URL and SUPABASE_ANON_KEY for the staging project.");
  }

  if (users.length < __VU) {
    fail(`Need at least ${__VU} unique staging users; found ${users.length}.`);
  }
  const user = users[__VU - 1];
  if (!user || !user.email || !user.password) {
    fail("Provide unique staging email/password pairs in test-users.json.");
  }

  const response = http.post(
    `${baseUrl}/auth/v1/token?grant_type=password`,
    JSON.stringify({ email: user.email, password: user.password }),
    {
      headers: {
        apikey: anonKey,
        "Content-Type": "application/json"
      },
      tags: { operation: "password_login" }
    }
  );

  check(response, {
    "login returned 200": (r) => r.status === 200,
    "response includes access token": (r) => {
      try { return Boolean(JSON.parse(r.body).access_token); }
      catch { return false; }
    }
  });

  // Keep each VU active after its single login so the scenario measures
  // concurrent authenticated sessions without repeatedly logging in.
  sleep(300);
}
