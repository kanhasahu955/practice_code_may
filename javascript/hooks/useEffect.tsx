import { useEffect, useRef, useState } from "react";

// --- 1. Document title sync (deps: [count]) ---
function DocumentTitleDemo() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = `Count: ${count}`;
  }, [count]);

  return (
    <section>
      <p>document.title updates when count changes (check browser tab)</p>
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        Count: {count}
      </button>
    </section>
  );
}

// --- 2. Timer + cleanup ---
function TimerDemo() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);

    return () => clearInterval(id);
  }, [running]);

  return (
    <section>
      <p>Timer: {seconds}s (cleanup clears interval when stopped)</p>
      <button type="button" onClick={() => setRunning((r) => !r)}>
        {running ? "Stop" : "Start"}
      </button>
    </section>
  );
}

// --- 3. Fetch with abort cleanup ---
function FetchUserDemo() {
  const [userId, setUserId] = useState("1");
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const delay = userId === "2" ? 800 : 200;

    const timer = setTimeout(() => {
      fetch(`https://jsonplaceholder.typicode.com/users/${userId}`, {
        signal: controller.signal,
      })
        .then((r) => {
          if (!r.ok) throw new Error("Failed");
          return r.json();
        })
        .then((data) => setUser({ name: data.name }))
        .catch((err) => {
          if (err.name !== "AbortError") setError(err.message);
        })
        .finally(() => setLoading(false));
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [userId]);

  return (
    <section>
      <p>Switch user quickly — abort prevents stale response</p>
      <button type="button" onClick={() => setUserId("1")} style={{ marginRight: 8 }}>
        User 1 (fast)
      </button>
      <button type="button" onClick={() => setUserId("2")}>
        User 2 (slow)
      </button>
      {loading && <p>Loading…</p>}
      {error && <p style={{ color: "#dc2626" }}>{error}</p>}
      {user && <p>Hello, {user.name}</p>}
    </section>
  );
}

// --- 4. Stale closure vs ref fix ---
function StaleClosureDemo() {
  const [count, setCount] = useState(0);
  const [useRefFix, setUseRefFix] = useState(false);
  const countRef = useRef(count);

  countRef.current = count;

  useEffect(() => {
    const id = setInterval(() => {
      if (useRefFix) {
        console.log("[ref fix] latest count =", countRef.current);
      } else {
        console.log("[stale [] deps] count stuck at", count);
      }
    }, 2000);

    return () => clearInterval(id);
  }, [useRefFix]); // re-subscribe when toggle changes; count intentionally omitted for demo

  return (
    <section>
      <p>Count: {count} — open console</p>
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        Increment
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={useRefFix}
          onChange={(e) => setUseRefFix(e.target.checked)}
        />
        Use ref for latest count in interval
      </label>
      <p style={{ fontSize: 13, color: "#71717a" }}>
        Without ref: logs initial count forever. With ref: logs latest.
      </p>
    </section>
  );
}

// --- 5. Mount-only effect ---
function MountOnlyDemo() {
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    setLogs((l) => [...l, "Mounted — ran once (deps [])"]);
    return () => {
      setLogs((l) => [...l, "Cleanup on unmount"]);
    };
  }, []);

  return (
    <section>
      <ul style={{ fontSize: 14, paddingLeft: 20 }}>
        {logs.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
      <p style={{ fontSize: 13, color: "#71717a" }}>
        Unmount this section (hide below) to see cleanup log in Strict Mode dev.
      </p>
    </section>
  );
}

export default function UseEffectDemo() {
  const [showMount, setShowMount] = useState(true);

  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 560 }}>
      <h1>useEffect — Interview demos</h1>
      <p style={{ color: "#52525b", fontSize: 14 }}>
        Side effects run <strong>after paint</strong>. Always consider cleanup.
      </p>

      <section style={{ marginBottom: 24 }}>
        <h2>1. Sync document.title</h2>
        <DocumentTitleDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>2. Timer + cleanup</h2>
        <TimerDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>3. Fetch + AbortController</h2>
        <FetchUserDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>4. Stale closure</h2>
        <StaleClosureDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>5. Mount only (deps [])</h2>
        <label>
          <input
            type="checkbox"
            checked={showMount}
            onChange={(e) => setShowMount(e.target.checked)}
          />
          Show mount demo
        </label>
        {showMount && <MountOnlyDemo />}
      </section>

      <section style={{ background: "#f4f4f5", padding: 12, borderRadius: 8 }}>
        <h3>Dependency array</h3>
        <table style={{ fontSize: 14, width: "100%" }}>
          <tbody>
            <tr>
              <td>
                <code>useEffect(fn)</code>
              </td>
              <td>Every render</td>
            </tr>
            <tr>
              <td>
                <code>useEffect(fn, [])</code>
              </td>
              <td>Mount + unmount cleanup</td>
            </tr>
            <tr>
              <td>
                <code>useEffect(fn, [a])</code>
              </td>
              <td>When a changes</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}
