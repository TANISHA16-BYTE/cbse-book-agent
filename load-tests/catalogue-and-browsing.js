import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  scenarios: {
    // Staggered stress ramp up to 15,000 target
    gradual_ramp: {
      executor: "ramping-vus",
      startVUs: 10,
      stages: [
        { duration: "1m", target: 100 },   // Warm-up baseline
        { duration: "2m", target: 500 },   // Normal operational load
        { duration: "3m", target: 1500 },  // Peak evening revision traffic
        { duration: "3m", target: 5000 },  // Pre-board surge
        { duration: "4m", target: 10000 }, // High-concurrency stress
        { duration: "4m", target: 15000 }, // Target capacity ceiling
        { duration: "2m", target: 0 },     // Graceful ramp-down
      ],
      gracefulRampDown: "30s",
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.02"],          // Less than 2% errors
    http_req_duration: ["p(95)<1500"],       // 95% of requests under 1.5s
  },
};

const BASE_URL = __ENV.TARGET_URL || "http://localhost:3000";

export default function catalogueAndBrowsingLoadTest() {
  // 1. Visit Homepage (Prerendered Static CDN cached)
  const homeRes = http.get(`${BASE_URL}/`);
  check(homeRes, {
    "Homepage returns 200": (r) => r.status === 200,
  });

  sleep(1);

  // 2. Query Public Study Materials API (Edge cached with s-maxage=30)
  const catalogueRes = http.get(`${BASE_URL}/api/books?limit=24&sort=newest`);
  check(catalogueRes, {
    "Catalogue returns 200": (r) => r.status === 200,
    "Catalogue returns success": (r) => {
      try {
        return JSON.parse(r.body).success === true;
      } catch {
        return false;
      }
    },
  });

  sleep(1.5);

  // 3. Health check ping
  const healthRes = http.get(`${BASE_URL}/api/health`);
  check(healthRes, {
    "Health endpoint operational": (r) => r.status === 200,
  });

  sleep(2);
}
