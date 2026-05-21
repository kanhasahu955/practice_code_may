import { memo, useMemo, useState } from "react";

// --- Demo 1: Expensive computation (useMemo vs no useMemo) ---
function slowFilter(items: number[], query: number) {
  let sum = 0;
  for (let i = 0; i < 8_000_000; i++) sum += i % 10;
  return items.filter((n) => String(n).includes(String(query)));
}

function ExpensiveList({
  items,
  query,
  useMemoEnabled,
}: {
  items: number[];
  query: number;
  useMemoEnabled: boolean;
}) {
  const start = performance.now();

  const filtered = useMemoEnabled
    ? useMemo(() => slowFilter(items, query), [items, query])
    : slowFilter(items, query);

  const ms = (performance.now() - start).toFixed(1);

  return (
    <p>
      Filtered: {filtered.join(", ") || "(none)"} — computed in {ms}ms
      {useMemoEnabled ? " (useMemo)" : " (no memo)"}
    </p>
  );
}

// --- Demo 2: Referential equality + React.memo ---
const MemoChild = memo(function MemoChild({
  config,
}: {
  config: { label: string };
}) {
  console.log("MemoChild rendered");
  return <p className="memo-child">Child sees: {config.label}</p>;
});

function ReferentialDemo() {
  const [count, setCount] = useState(0);
  const [useStableRef, setUseStableRef] = useState(true);

  const unstableConfig = { label: "unstable (new object every render)" };
  const stableConfig = useMemo(
    () => ({ label: "stable (same reference until deps change)" }),
    []
  );

  const config = useStableRef ? stableConfig : unstableConfig;

  return (
    <section>
      <p>Parent count: {count}</p>
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        Re-render parent (check console)
      </button>
      <label>
        <input
          type="checkbox"
          checked={useStableRef}
          onChange={(e) => setUseStableRef(e.target.checked)}
        />
        useMemo for config object
      </label>
      <MemoChild config={config} />
      <small>Open console — with useMemo + memo, child skips re-render on count click</small>
    </section>
  );
}

// --- Main demo screen ---
export default function UseMemoDemo() {
  const [items] = useState([1, 12, 23, 34, 45, 56]);
  const [query, setQuery] = useState(2);
  const [theme, setTheme] = useState("light");
  const [useMemoForFilter, setUseMemoForFilter] = useState(true);

  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 560 }}>
      <h1>useMemo — Interview demos</h1>

      <section style={{ marginBottom: 24 }}>
        <h2>1. Expensive computation</h2>
        <p>
          Toggle theme — parent re-renders. With useMemo, filter runs only when{" "}
          <code>items</code> or <code>query</code> change.
        </p>
        <button type="button" onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}>
          Theme: {theme}
        </button>
        <br />
        <label>
          Query:{" "}
          <input
            type="number"
            value={query}
            onChange={(e) => setQuery(Number(e.target.value))}
          />
        </label>
        <br />
        <label>
          <input
            type="checkbox"
            checked={useMemoForFilter}
            onChange={(e) => setUseMemoForFilter(e.target.checked)}
          />
          useMemo for filter
        </label>
        <ExpensiveList
          items={items}
          query={query}
          useMemoEnabled={useMemoForFilter}
        />
      </section>

      <section>
        <h2>2. Stable reference for React.memo</h2>
        <ReferentialDemo />
      </section>

      <section style={{ marginTop: 24, background: "#f4f4f5", padding: 12, borderRadius: 8 }}>
        <h3>Interview recap</h3>
        <ul>
          <li>Caches a <strong>value</strong>, not a component</li>
          <li>Re-runs when <strong>dependencies</strong> change (Object.is)</li>
          <li>Use for: heavy compute, stable props for memo children, context value</li>
          <li>Don&apos;t use for: cheap math, side effects, default on every line</li>
        </ul>
      </section>
    </div>
  );
}
