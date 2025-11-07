// Async/Await Checkpoint: iterate, await a call, handle errors, chain, concurrent & parallel.
// Node 18+ has global fetch. If you're offline, the mockFetch will kick in.

// ---------- helpers ----------
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

// Fallback fetch for offline demos (simulate latency + random failure)
async function mockFetch(url) {
  await sleep(500 + Math.random() * 400);
  if (url.includes("fail") || Math.random() < 0.1) {
    // ~10% random failure or explicit fail keyword
    const err = new Error(`Network error for ${url}`);
    err.status = 503;
    throw err;
  }
  return {
    ok: true,
    json: async () => ({ url, ok: true, ts: Date.now() }),
    text: async () => `OK: ${url}`,
  };
}

// Use real fetch if available; otherwise use mock
const safeFetch = typeof fetch === "function" ? fetch : mockFetch;

// =====================================
// Task 01: Iterating with Async/Await
// =====================================
/**
 * Logs each value with a 1s delay between logs.
 * @param {any[]} values
 */
async function iterateWithAsyncAwait(values) {
  for (const v of values) {
    console.log("[iterate]", v);
    await sleep(1000);
  }
}

// =====================================
// Task 02 + Task 03: Awaiting a Call + Handling Errors
// =====================================
/**
 * Simulates fetching data from an API and logs the result.
 * Errors are handled gracefully with try/catch (Task 03).
 * @param {string} url
 */
async function awaitCall(url = "https://jsonplaceholder.typicode.com/todos/1") {
  try {
    const res = await safeFetch(url).catch(async (e) => {
      // if real fetch fails and we're in Node<18, fallback to mock
      if (safeFetch === fetch && typeof mockFetch === "function") {
        return mockFetch(url);
      }
      throw e;
    });

    if (!res.ok && res.status) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }

    const data = await (res.json ? res.json() : res.text());
    console.log("[awaitCall] success:", data);
    return data;
  } catch (err) {
    console.error("[awaitCall] friendly error:", err.message);
    return null; // return a safe fallback instead of throwing
  }
}

// =====================================
// Chaining Async/Await (sequential calls)
// =====================================
async function chainedAsyncFunctions() {
  const step = async (n) => {
    await sleep(1000);
    console.log(`[chain] step ${n} done`);
    return n;
  };

  const a = await step(1);
  const b = await step(2);
  const c = await step(3);
  return { a, b, c };
}

// =====================================
// Task 04: Awaiting Concurrent Requests
// =====================================
/**
 * Makes two API calls concurrently and logs combined results.
 * @param {string} url1
 * @param {string} url2
 */
async function concurrentRequests(
  url1 = "https://jsonplaceholder.typicode.com/posts/1",
  url2 = "https://jsonplaceholder.typicode.com/users/1"
) {
  try {
    const [r1, r2] = await Promise.all([
      awaitCall(url1), // reuse awaitCall (already robust)
      awaitCall(url2),
    ]);
    console.log("[concurrent] results:", { r1, r2 });
    return { r1, r2 };
  } catch (err) {
    console.error("[concurrent] error:", err.message);
    return { r1: null, r2: null };
  }
}

// =====================================
// Task 05: Awaiting Parallel Calls
// =====================================
/**
 * Fetches an array of URLs in parallel and logs all responses.
 * @param {string[]} urls
 */
async function parallelCalls(
  urls = [
    "https://jsonplaceholder.typicode.com/todos/2",
    "https://jsonplaceholder.typicode.com/todos/3",
    "https://jsonplaceholder.typicode.com/todos/4",
  ]
) {
  // Kick all requests at once
  const promises = urls.map((u) => awaitCall(u));

  // Wait for all to complete
  const results = await Promise.all(promises);
  console.log("[parallel] results:", results);
  return results;
}

// ============ Demo (uncomment to run specific tasks) ============
if (require.main === module) {
  (async () => {
    console.log("— Task 01: iterateWithAsyncAwait —");
    await iterateWithAsyncAwait(["A", "B", "C"]);

    console.log("\n— Task 02/03: awaitCall (+ error handling) —");
    await awaitCall(); // success
    await awaitCall("https://example.com/fail"); // forced failure path

    console.log("\n— Chaining Async/Await —");
    await chainedAsyncFunctions();

    console.log("\n— Task 04: concurrentRequests —");
    await concurrentRequests();

    console.log("\n— Task 05: parallelCalls —");
    await parallelCalls();
  })();
}

// Exports (for testing)
module.exports = {
  iterateWithAsyncAwait,
  awaitCall,
  chainedAsyncFunctions,
  concurrentRequests,
  parallelCalls,
};
