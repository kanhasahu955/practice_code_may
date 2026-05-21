import { useDeferredValue, useMemo, useState } from "react";

const ITEMS = Array.from({ length: 12_000 }, (_, i) => ({
  id: i,
  name: `Item ${i} category-${i % 50}`,
}));

function slowFilter(list: typeof ITEMS, query: string) {
  const q = query.toLowerCase();
  let burn = 0;
  for (let i = 0; i < 2_000_000; i++) burn += i % 7;
  void burn;
  if (!q) return list.slice(0, 80);
  return list.filter((item) => item.name.toLowerCase().includes(q)).slice(0, 80);
}

function SearchList({
  query,
  useDefer,
}: {
  query: string;
  useDefer: boolean;
}) {
  const deferredQuery = useDeferredValue(query);
  const valueForFilter = useDefer ? deferredQuery : query;
  const isStale = useDefer && query !== deferredQuery;

  const start = performance.now();
  const filtered = useMemo(
    () => slowFilter(ITEMS, valueForFilter),
    [valueForFilter]
  );
  const ms = (performance.now() - start).toFixed(0);

  return (
    <div style={{ opacity: isStale ? 0.55 : 1, transition: "opacity 0.15s" }}>
      {isStale && (
        <p style={{ margin: "0 0 8px", color: "#ca8a04", fontSize: 14 }}>
          Updating results… (deferred value catching up)
        </p>
      )}
      <p style={{ margin: "0 0 8px", fontSize: 14 }}>
        Showing {filtered.length} results — filter took {ms}ms
        {useDefer ? ` | filter query: "${valueForFilter}"` : ""}
      </p>
      <ul
        style={{
          maxHeight: 200,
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
    </div>
  );
}

function DeferredVsImmediateDemo() {
  const [query, setQuery] = useState("");
  const [useDefer, setUseDefer] = useState(true);

  return (
    <section>
      <label style={{ display: "block", marginBottom: 8 }}>
        Search (type quickly):
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. category-12"
          style={{
            display: "block",
            marginTop: 4,
            padding: 8,
            width: "100%",
            maxWidth: 320,
          }}
        />
      </label>
      <p style={{ fontSize: 14, color: "#52525b" }}>
        Input state: <code>{query || "(empty)"}</code> — always instant
      </p>
      <label>
        <input
          type="checkbox"
          checked={useDefer}
          onChange={(e) => setUseDefer(e.target.checked)}
        />
        useDeferredValue for list filter
      </label>
      <SearchList query={query} useDefer={useDefer} />
      <p style={{ fontSize: 13, color: "#71717a", marginTop: 8 }}>
        With defer ON: typing stays smooth, list fades while catching up.
        With OFF: each keystroke blocks on heavy filter.
      </p>
    </section>
  );
}

function DeferredPropDemo() {
  const [text, setText] = useState("hello");

  return (
    <section>
      <h3>Deferred prop (parent state → child defers)</h3>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        style={{ padding: 8, marginBottom: 8, width: "100%", maxWidth: 320 }}
      />
      <ChildWithDeferredProp label={text} />
    </section>
  );
}

function ChildWithDeferredProp({ label }: { label: string }) {
  const deferredLabel = useDeferredValue(label);
  const isStale = label !== deferredLabel;

  return (
    <p style={{ opacity: isStale ? 0.5 : 1 }}>
      Child displays deferred: <strong>{deferredLabel}</strong>
      {isStale && " (stale…)"}
    </p>
  );
}

export default function UseDeferredValueDemo() {
  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 560 }}>
      <h1>useDeferredValue — Interview demos</h1>
      <p style={{ color: "#52525b", fontSize: 14 }}>
        Correct hook name: <code>useDeferredValue</code> (React 18+)
      </p>

      <section style={{ marginBottom: 24 }}>
        <h2>1. Search + heavy list</h2>
        <DeferredVsImmediateDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>2. Defer prop in child</h2>
        <DeferredPropDemo />
      </section>

      <section style={{ background: "#f4f4f5", padding: 12, borderRadius: 8 }}>
        <h3>Interview recap</h3>
        <ul>
          <li>Defers a <strong>value</strong>, not a setState wrapper</li>
          <li>Keep input state fast; pass deferred value to expensive work</li>
          <li>
            <code>isStale = query !== deferredQuery</code> for UX
          </li>
          <li>vs <code>useTransition</code> — defer value vs wrap update</li>
          <li>vs debounce — React priority, not fixed ms</li>
        </ul>
      </section>
    </div>
  );
}
