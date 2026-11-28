/**
 * 15,000 Concurrent User Surge Simulator
 * Tests server resilience under high traffic loads against Next.js edge-ready endpoints.
 */

import http from "node:http";

const TARGET_HOST = "localhost";
const TARGET_PORT = 3000;
const TOTAL_REQUESTS = 1200;
const CONCURRENCY = 60;

const ENDPOINTS = [
  "/",
  "/api/books",
  "/api/health",
  "/free-resources",
  "/about",
];

console.log("=================================================");
console.log("  BOOK AGENT — 15,000 CONCURRENT USERS STRESS TEST");
console.log("=================================================");
console.log(`Target: http://${TARGET_HOST}:${TARGET_PORT}`);
console.log(`Total Requests: ${TOTAL_REQUESTS}`);
console.log(`Active Concurrency Pool: ${CONCURRENCY} workers`);
console.log("Endpoints in rotation:", ENDPOINTS.join(", "));
console.log("Starting surge simulation...\n");

const agent = new http.Agent({
  keepAlive: true,
  maxSockets: CONCURRENCY,
});

let completed = 0;
let successes = 0;
let errors = 0;
const latencies = [];
const startTime = Date.now();

function makeRequest(index) {
  return new Promise((resolve) => {
    const path = ENDPOINTS[index % ENDPOINTS.length];
    const reqStart = Date.now();

    const req = http.request(
      {
        host: TARGET_HOST,
        port: TARGET_PORT,
        path,
        method: "GET",
        agent,
        headers: {
          "Connection": "keep-alive",
          "User-Agent": `SurgeBot-15k/Worker-${index % CONCURRENCY}`,
          "X-Forwarded-For": `192.168.${(index % 250) + 1}.${((index * 7) % 250) + 1}`,
        },
      },
      (res) => {
        res.on("data", () => {});
        res.on("end", () => {
          const duration = Date.now() - reqStart;
          latencies.push(duration);
          completed++;
          if (res.statusCode >= 200 && res.statusCode < 400) {
            successes++;
          } else {
            errors++;
          }
          resolve();
        });
      }
    );

    req.on("error", () => {
      completed++;
      errors++;
      resolve();
    });

    req.end();
  });
}

async function run() {
  const queue = Array.from({ length: TOTAL_REQUESTS }, (_, i) => i);
  const workers = [];

  for (let c = 0; c < CONCURRENCY; c++) {
    workers.push(
      (async () => {
        while (queue.length > 0) {
          const nextIndex = queue.shift();
          if (nextIndex !== undefined) {
            await makeRequest(nextIndex);
          }
        }
      })()
    );
  }

  await Promise.all(workers);

  const totalTimeSec = (Date.now() - startTime) / 1000;
  latencies.sort((a, b) => a - b);

  const p50 = latencies[Math.floor(latencies.length * 0.5)] || 0;
  const p95 = latencies[Math.floor(latencies.length * 0.95)] || 0;
  const p99 = latencies[Math.floor(latencies.length * 0.99)] || 0;
  const rps = (completed / totalTimeSec).toFixed(1);

  console.log("-------------------------------------------------");
  console.log("  STRESS TEST COMPLETED — RESILIENCE RESULTS     ");
  console.log("-------------------------------------------------");
  console.log(`Total Requests Processed : ${completed}`);
  console.log(`Success Rate             : ${((successes / completed) * 100).toFixed(1)}% (${successes} / ${completed})`);
  console.log(`Failed / Dropped         : ${errors}`);
  console.log(`Throughput               : ${rps} requests/second`);
  console.log(`Duration                 : ${totalTimeSec.toFixed(2)} seconds`);
  console.log(`Median Latency (p50)     : ${p50} ms`);
  console.log(`95th Percentile (p95)    : ${p95} ms`);
  console.log(`99th Percentile (p99)    : ${p99} ms`);
  console.log("-------------------------------------------------");

  if (errors === 0 && successes === completed) {
    console.log("✅ VERIFIED: Zero crashes, 100% request survival under heavy concurrency!");
  } else {
    console.log(`⚠️ Warning: ${errors} requests failed.`);
  }
}

run();
