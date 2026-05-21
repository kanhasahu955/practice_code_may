import { memo, useCallback, useState } from "react";

// --- Demo: memo child + stable vs unstable callback ---
const MemoButton = memo(function MemoButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  console.log(`MemoButton rendered: ${label}`);
  return (
    <button type="button" onClick={onClick} style={{ marginRight: 8 }}>
      {label}
    </button>
  );
});

function CallbackReferentialDemo() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState("");
  const [useStableCallback, setUseStableCallback] = useState(true);

  // New function reference on every parent render
  const unstableClick = () => alert("Clicked (unstable handler)");

  // Same function reference until deps change (here: never)
  const stableClick = useCallback(() => alert("Clicked (stable handler)"), []);

  const onClick = useStableCallback ? stableClick : unstableClick;

  return (
    <section>
      <p>Parent count: {count}</p>
      <input
        placeholder="Type to re-render parent..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <br />
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        Bump count
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={useStableCallback}
          onChange={(e) => setUseStableCallback(e.target.checked)}
        />
        useCallback for handler
      </label>
      <br />
      <MemoButton label="Notify" onClick={onClick} />
      <small>
        Open console — type in input: with useCallback, MemoButton should NOT log
      </small>
    </section>
  );
}

// --- Demo: dependencies + stale closure ---
function StaleClosureDemo() {
  const [count, setCount] = useState(0);
  const [useCorrectDeps, setUseCorrectDeps] = useState(true);

  const logWithStale = useCallback(() => {
    console.log("[stale deps []] count =", count);
  }, []);

  const logWithFresh = useCallback(() => {
    console.log("[deps: count] count =", count);
  }, [count]);

  const logCount = useCorrectDeps ? logWithFresh : logWithStale;

  return (
    <section>
      <p>Count: {count}</p>
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        Increment
      </button>
      <button type="button" onClick={logCount}>
        Log count (check console)
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={useCorrectDeps}
          onChange={(e) => setUseCorrectDeps(e.target.checked)}
        />
        Include count in useCallback deps
      </label>
      <p>
        <small>
          Without count in deps, Log always prints 0. With [count], it prints the latest value.
        </small>
      </p>
    </section>
  );
}

// --- Demo: list — one stable handler vs per-row inline ---
const Row = memo(function Row({
  id,
  name,
  onSelect,
}: {
  id: number;
  name: string;
  onSelect: (id: number) => void;
}) {
  console.log(`Row rendered: ${id}`);
  return (
    <li>
      {name}{" "}
      <button type="button" onClick={() => onSelect(id)}>
        Select
      </button>
    </li>
  );
});

const ITEMS = [
  { id: 1, name: "Apple" },
  { id: 2, name: "Banana" },
  { id: 3, name: "Cherry" },
];

function ListCallbackDemo() {
  const [selected, setSelected] = useState<number | null>(null);
  const [useStableListHandler, setUseStableListHandler] = useState(true);
  const [tick, setTick] = useState(0);

  const stableOnSelect = useCallback((id: number) => {
    setSelected(id);
  }, []);

  return (
    <section>
      <p>Selected: {selected ?? "none"} | Parent tick: {tick}</p>
      <button type="button" onClick={() => setTick((t) => t + 1)}>
        Re-render list parent (tick++)
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={useStableListHandler}
          onChange={(e) => setUseStableListHandler(e.target.checked)}
        />
        useCallback for onSelect
      </label>
      <ul>
        {ITEMS.map((item) => (
          <Row
            key={item.id}
            id={item.id}
            name={item.name}
            onSelect={
              useStableListHandler
                ? stableOnSelect
                : (id: number) => setSelected(id)
            }
          />
        ))}
      </ul>
      <small>
        Click tick++: with useCallback, rows should not re-log. Without, every row re-renders.
      </small>
    </section>
  );
}

export default function UseCallbackDemo() {
  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 560 }}>
      <h1>useCallback — Interview demos</h1>

      <section style={{ marginBottom: 24 }}>
        <h2>1. Stable handler for React.memo</h2>
        <CallbackReferentialDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>2. Dependencies &amp; stale closure</h2>
        <StaleClosureDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>3. List: one handler vs inline per row</h2>
        <ListCallbackDemo />
      </section>

      <section style={{ background: "#f4f4f5", padding: 12, borderRadius: 8 }}>
        <h3>Interview recap</h3>
        <ul>
          <li>Caches a <strong>function reference</strong>, not the return value</li>
          <li>Same deps rules as <code>useMemo</code> / <code>useEffect</code></li>
          <li>Only helps when child uses <code>React.memo</code> (or similar shallow compare)</li>
          <li><code>useCallback(fn, deps)</code> ≈ <code>useMemo(() =&gt; fn, deps)</code></li>
        </ul>
      </section>
    </div>
  );
}
