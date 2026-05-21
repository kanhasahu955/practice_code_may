import { useCallback, useEffect, useRef, useState } from "react";
import {
  createFlakyFetch,
  fetchAllSettled,
  fetchWithRetry,
  type SettledResult,
} from "./fetchUtils";

type User = { id: number; name: string; email: string };

const USERS_API = "https://jsonplaceholder.typicode.com/users";

// --- 1. Parallel multiple API calls (Promise.allSettled) ---
function ParallelFetchDemo() {
  const [results, setResults] = useState<SettledResult<User>[]>([]);
  const [loading, setLoading] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    const urls = [`${USERS_API}/1`, `${USERS_API}/2`, `${USERS_API}/3`];
    const settled = await fetchAllSettled<User>(urls, undefined, {
      retries: 2,
      baseDelayMs: 500,
    });
    setResults(settled);
    setLoading(false);
  };

  return (
    <section>
      <p style={{ fontSize: 14, color: "#52525b" }}>
        Fetch 3 users in parallel. Each call retries on failure. Uses{" "}
        <code>Promise.allSettled</code> — one failure does not cancel others.
      </p>
      <button type="button" onClick={loadAll} disabled={loading}>
        {loading ? "Loading…" : "Fetch 3 users (parallel)"}
      </button>
      <ul style={{ fontSize: 14, marginTop: 12 }}>
        {results.map((r) => (
          <li key={r.url} style={{ marginBottom: 6 }}>
            {r.status === "fulfilled" ? (
              <span style={{ color: "#16a34a" }}>
                ✓ {r.data?.name} ({r.url})
              </span>
            ) : (
              <span style={{ color: "#dc2626" }}>
                ✗ {r.url}: {r.error}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

// --- 2. Race condition — abort stale request when id changes ---
function RaceSafeFetchDemo() {
  const [userId, setUserId] = useState("1");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchedFor, setFetchedFor] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setUser(null);

    const slowDelay = userId === "2" ? 1500 : 300;

    const timer = setTimeout(() => {
      fetchWithRetry<User>(`${USERS_API}/${userId}`, {
        signal: controller.signal,
      })
        .then((data) => {
          setUser(data);
          setFetchedFor(userId);
        })
        .catch((err) => {
          if (err.name !== "AbortError") {
            setUser(null);
            setFetchedFor(`error: ${err.message}`);
          }
        })
        .finally(() => setLoading(false));
    }, slowDelay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [userId]);

  return (
    <section>
      <p style={{ fontSize: 14, color: "#52525b" }}>
        User 2 is slow (1.5s). Click 2 then quickly click 1 — abort prevents
        showing wrong user.
      </p>
      <button type="button" onClick={() => setUserId("1")} style={{ marginRight: 8 }}>
        User 1 (fast)
      </button>
      <button type="button" onClick={() => setUserId("2")}>
        User 2 (slow)
      </button>
      <button type="button" onClick={() => setUserId("3")} style={{ marginLeft: 8 }}>
        User 3
      </button>
      {loading && <p style={{ marginTop: 8 }}>Loading user {userId}…</p>}
      {user && (
        <p style={{ marginTop: 8 }}>
          Showing: <strong>{user.name}</strong> (fetched for id {fetchedFor})
        </p>
      )}
    </section>
  );
}

// --- 3. Retry with exponential backoff (flaky API simulation) ---
function RetryDemo() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [attemptLog, setAttemptLog] = useState<string[]>([]);
  const [result, setResult] = useState<User | null>(null);
  const flakyRef = useRef(createFlakyFetch(2));

  const runWithRetry = useCallback(async () => {
    setStatus("loading");
    setAttemptLog([]);
    setResult(null);
    flakyRef.current = createFlakyFetch(2);

    const log: string[] = [];
    const push = (msg: string) => {
      log.push(msg);
      setAttemptLog([...log]);
    };

    try {
      const data = await fetchWithRetry<User>(
        `${USERS_API}/1`,
        undefined,
        {
          retries: 3,
          baseDelayMs: 600,
          backoff: "exponential",
          onAttempt: (attempt, err) => {
            if (err) {
              push(`Attempt ${attempt} failed: ${err.message}`);
            } else {
              push(`Attempt ${attempt}…`);
            }
          },
        },
        flakyRef.current
      );
      push("Success!");
      setResult(data);
      setStatus("success");
    } catch (e) {
      push(e instanceof Error ? e.message : "All retries failed");
      setStatus("error");
    }
  }, []);

  return (
    <section>
      <p style={{ fontSize: 14, color: "#52525b" }}>
        Simulates 2 failures then success. Retries with exponential backoff
        (600ms → 1200ms → 2400ms).
      </p>
      <button
        type="button"
        onClick={runWithRetry}
        disabled={status === "loading"}
      >
        {status === "loading" ? "Retrying…" : "Call flaky API (with retry)"}
      </button>
      <ul style={{ fontSize: 13, marginTop: 12, color: "#3f3f46" }}>
        {attemptLog.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
      {status === "success" && result && (
        <p style={{ color: "#16a34a" }}>Loaded: {result.name}</p>
      )}
      {status === "error" && (
        <p style={{ color: "#dc2626" }}>Failed after all retries</p>
      )}
    </section>
  );
}

// --- 4. Sequential waterfall (2nd call depends on 1st) ---
function SequentialFetchDemo() {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<{ id: number; title: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    setUser(null);
    setPosts([]);

    try {
      const u = await fetchWithRetry<User>(`${USERS_API}/1`, undefined, {
        retries: 2,
      });
      setUser(u);

      const postsData = await fetchWithRetry<{ id: number; title: string }[]>(
        `https://jsonplaceholder.typicode.com/posts?userId=${u.id}`,
        undefined,
        { retries: 2 }
      );
      setPosts(postsData.slice(0, 5));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <p style={{ fontSize: 14, color: "#52525b" }}>
        Sequential: fetch user → then fetch their posts (depends on first response).
      </p>
      <button type="button" onClick={load} disabled={loading}>
        {loading ? "Loading chain…" : "Fetch user → posts"}
      </button>
      {error && <p style={{ color: "#dc2626" }}>{error}</p>}
      {user && (
        <>
          <p style={{ marginTop: 8 }}>
            User: <strong>{user.name}</strong>
          </p>
          <ul style={{ fontSize: 13, paddingLeft: 20 }}>
            {posts.map((p) => (
              <li key={p.id}>{p.title}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default function HandleMultipleApiCall() {
  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 600 }}>
      <h1>Multiple API calls + Retry</h1>
      <p style={{ color: "#52525b", fontSize: 14 }}>
        Interview patterns: parallel, sequential, race-safe abort, exponential
        backoff retry.
      </p>

      <section style={{ marginBottom: 28 }}>
        <h2>1. Parallel (allSettled + retry)</h2>
        <ParallelFetchDemo />
      </section>

      <section style={{ marginBottom: 28 }}>
        <h2>2. Race condition (AbortController)</h2>
        <RaceSafeFetchDemo />
      </section>

      <section style={{ marginBottom: 28 }}>
        <h2>3. Retry + exponential backoff</h2>
        <RetryDemo />
      </section>

      <section style={{ marginBottom: 28 }}>
        <h2>4. Sequential waterfall</h2>
        <SequentialFetchDemo />
      </section>

      <section style={{ background: "#f4f4f5", padding: 12, borderRadius: 8 }}>
        <h3>Interview recap</h3>
        <ul style={{ fontSize: 14, lineHeight: 1.6 }}>
          <li>
            <strong>Parallel:</strong> Promise.allSettled — independent calls
          </li>
          <li>
            <strong>Race:</strong> AbortController when id/query changes
          </li>
          <li>
            <strong>Retry:</strong> loop + backoff; don&apos;t retry 4xx (client errors)
          </li>
          <li>
            <strong>Sequential:</strong> await chain when 2nd needs 1st result
          </li>
          <li>Utils in <code>scenarios/fetchUtils.ts</code></li>
        </ul>
      </section>
    </div>
  );
}
