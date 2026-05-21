import { useMemo, useState, useTransition } from "react";

const ITEMS = Array.from({ length: 10_000 }, (_, i) => ({
  id: i,
  name: `Product ${i} tag-${i % 40}`,
}));

function slowFilter(query: string) {
  const q = query.toLowerCase();
  let burn = 0;
  for (let i = 0; i < 2_000_000; i++) burn += i % 5;
  void burn;
  if (!q) return ITEMS.slice(0, 60);
  return ITEMS.filter((item) => item.name.toLowerCase().includes(q)).slice(0, 60);
}

function ResultList({ query }: { query: string }) {
  const start = performance.now();
  const filtered = useMemo(() => slowFilter(query), [query]);
  const ms = (performance.now() - start).toFixed(0);

  return (
    <>
      <p style={{ fontSize: 14, margin: "0 0 8px" }}>
        {filtered.length} results ({ms}ms)
      </p>
      <ul
        style={{
          maxHeight: 180,
          overflow: "auto",
          margin: 0,
          paddingLeft: 20,
          fontSize: 13,
        }}
      >
        {filtered.map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
    </>
  );
}

// --- Demo 1: split input (urgent) vs filter query (transition) ---
function SearchTransitionDemo() {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [useTransitionMode, setUseTransitionMode] = useState(true);
  const [isPending, startTransition] = useTransition();

  const onChange = (value: string) => {
    setInput(value);
    if (useTransitionMode) {
      startTransition(() => setQuery(value));
    } else {
      setQuery(value);
    }
  };

  return (
    <section>
      <label style={{ display: "block", marginBottom: 8 }}>
        Search:
        <input
          type="text"
          value={input}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. tag-5"
          style={{
            display: "block",
            marginTop: 4,
            padding: 8,
            width: "100%",
            maxWidth: 320,
          }}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={useTransitionMode}
          onChange={(e) => setUseTransitionMode(e.target.checked)}
        />
        startTransition for filter state
      </label>
      {useTransitionMode && isPending && (
        <p style={{ color: "#ca8a04", fontSize: 14 }}>Updating results… (isPending)</p>
      )}
      <div
        style={{
          marginTop: 8,
          opacity: useTransitionMode && isPending ? 0.5 : 1,
          transition: "opacity 0.15s",
        }}
      >
        <p style={{ fontSize: 13, color: "#71717a" }}>
          Input: &quot;{input}&quot; | Filter: &quot;{query}&quot;
        </p>
        <ResultList query={query} />
      </div>
    </section>
  );
}

// --- Demo 2: Tab switch ---
const TAB_CONTENT: Record<string, string[]> = {
  home: ["Welcome", "Dashboard widgets"],
  products: Array.from({ length: 500 }, (_, i) => `Product row ${i + 1}`),
  settings: ["Theme", "Notifications", "Account"],
};

function SlowTabContent({ tab }: { tab: string }) {
  const lines = useMemo(() => {
    let burn = 0;
    for (let i = 0; i < 1_500_000; i++) burn += i % 3;
    void burn;
    return TAB_CONTENT[tab] ?? [];
  }, [tab]);

  return (
    <ul style={{ fontSize: 13, maxHeight: 120, overflow: "auto", paddingLeft: 20 }}>
      {lines.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  );
}

function TabTransitionDemo() {
  const [tab, setTab] = useState<keyof typeof TAB_CONTENT>("home");
  const [useTransitionMode, setUseTransitionMode] = useState(true);
  const [isPending, startTransition] = useTransition();

  const selectTab = (next: keyof typeof TAB_CONTENT) => {
    if (useTransitionMode) {
      startTransition(() => setTab(next));
    } else {
      setTab(next);
    }
  };

  return (
    <section>
      {(Object.keys(TAB_CONTENT) as (keyof typeof TAB_CONTENT)[]).map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => selectTab(t)}
          style={{
            marginRight: 8,
            fontWeight: tab === t ? "bold" : "normal",
          }}
        >
          {t}
        </button>
      ))}
      <br />
      <label>
        <input
          type="checkbox"
          checked={useTransitionMode}
          onChange={(e) => setUseTransitionMode(e.target.checked)}
        />
        startTransition on tab change
      </label>
      {useTransitionMode && isPending && (
        <p style={{ color: "#ca8a04", fontSize: 14 }}>Loading tab…</p>
      )}
      <div style={{ opacity: useTransitionMode && isPending ? 0.5 : 1 }}>
        <SlowTabContent tab={tab} />
      </div>
    </section>
  );
}

export default function UseTransitionDemo() {
  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 560 }}>
      <h1>useTransition — Interview demos</h1>
      <p style={{ color: "#52525b", fontSize: 14 }}>
        <code>const [isPending, startTransition] = useTransition()</code>
      </p>

      <section style={{ marginBottom: 24 }}>
        <h2>1. Search — urgent input + transition filter</h2>
        <SearchTransitionDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>2. Tab switch (heavy content)</h2>
        <TabTransitionDemo />
      </section>

      <section style={{ background: "#f4f4f5", padding: 12, borderRadius: 8 }}>
        <h3>Interview recap</h3>
        <ul>
          <li>
            <code>startTransition(() =&gt; setState(...))</code> = low priority update
          </li>
          <li>
            <code>isPending</code> → loading / faded UI
          </li>
          <li>Keep input state urgent; transition heavy state</li>
          <li>vs useDeferredValue — control setState vs defer value</li>
          <li>React 18+ concurrent rendering</li>
        </ul>
      </section>
    </div>
  );
}
