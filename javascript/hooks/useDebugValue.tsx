import { useDebugValue, useEffect, useState } from "react";

// --- Custom hook 1: counter with simple debug label ---
function useCounter(initial = 0) {
  const [count, setCount] = useState(initial);

  useDebugValue(count);

  return {
    count,
    increment: () => setCount((c) => c + 1),
    decrement: () => setCount((c) => c - 1),
  };
}

// --- Custom hook 2: online status with formatted debug label ---
function useOnlineStatus() {
  const [online, setOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useDebugValue(online, (isOnline) =>
    isOnline ? "Online" : "Offline"
  );

  return online;
}

// --- Custom hook 3: mock fetch with status debug ---
type FetchStatus = "idle" | "loading" | "done" | "error";

function useMockFetch(delayMs = 800) {
  const [data, setData] = useState<string[] | null>(null);
  const [status, setStatus] = useState<FetchStatus>("idle");

  const refetch = () => {
    setStatus("loading");
    setData(null);

    const timer = setTimeout(() => {
      setData(["item-a", "item-b", "item-c"]);
      setStatus("done");
    }, delayMs);

    return () => clearTimeout(timer);
  };

  useEffect(() => {
    return refetch();
  }, [delayMs]);

  useDebugValue(status, (s) => {
    if (s === "done" && data) return `Done (${data.length} items)`;
    if (s === "loading") return "Loading...";
    if (s === "error") return "Error";
    return "Idle";
  });

  return { data, status, refetch };
}

// --- Demo UI ---
export default function UseDebugValueDemo() {
  const { count, increment, decrement } = useCounter(0);
  const online = useOnlineStatus();
  const { data, status, refetch } = useMockFetch();

  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 560 }}>
      <h1>useDebugValue — Interview demos</h1>

      <p style={{ color: "#52525b", fontSize: 14 }}>
        Open <strong>React DevTools</strong> → Components → select this component →
        check the <strong>Hooks</strong> panel. You will see labels from{" "}
        <code>useDebugValue</code> (not on this page UI).
      </p>

      <section style={{ marginBottom: 24 }}>
        <h2>1. useCounter</h2>
        <p>Count: {count}</p>
        <button type="button" onClick={increment} style={{ marginRight: 8 }}>
          +
        </button>
        <button type="button" onClick={decrement}>
          -
        </button>
        <p>
          <small>DevTools: useCounter → current number</small>
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>2. useOnlineStatus</h2>
        <p>
          Network:{" "}
          <strong style={{ color: online ? "#16a34a" : "#dc2626" }}>
            {online ? "Online" : "Offline"}
          </strong>
        </p>
        <p>
          <small>
            DevTools: useOnlineStatus → &quot;Online&quot; / &quot;Offline&quot;
            (formatter)
          </small>
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>3. useMockFetch</h2>
        <p>Status: {status}</p>
        <p>Data: {data ? data.join(", ") : "—"}</p>
        <button type="button" onClick={() => refetch()}>
          Refetch
        </button>
        <p>
          <small>DevTools: useMockFetch → &quot;Loading...&quot; / &quot;Done (3 items)&quot;</small>
        </p>
      </section>

      <section style={{ background: "#f4f4f5", padding: 12, borderRadius: 8 }}>
        <h3>Interview recap</h3>
        <ul>
          <li>Only for <strong>React DevTools</strong> — not visible in app UI</li>
          <li>Use inside <strong>custom hooks</strong> to expose internal state</li>
          <li>Optional formatter — runs when DevTools inspects</li>
          <li>Does not affect renders, logic, or production UX</li>
          <li>Not a replacement for <code>console.log</code> everywhere or Sentry</li>
        </ul>
      </section>
    </div>
  );
}
