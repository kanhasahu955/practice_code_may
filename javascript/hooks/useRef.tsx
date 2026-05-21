import { useEffect, useRef, useState } from "react";

// --- 1. DOM ref: focus input ---
function FocusInputDemo() {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <section>
      <input
        ref={inputRef}
        type="text"
        placeholder="Click button to focus me"
        style={{ padding: 8, width: "100%", maxWidth: 280 }}
      />
      <br />
      <button
        type="button"
        style={{ marginTop: 8 }}
        onClick={() => inputRef.current?.focus()}
      >
        Focus input (DOM via ref)
      </button>
    </section>
  );
}

// --- 2. Scroll container ---
function ScrollDemo() {
  const listRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  };

  return (
    <section>
      <div
        ref={listRef}
        style={{
          height: 80,
          overflow: "auto",
          border: "1px solid #e4e4e7",
          padding: 8,
          fontSize: 14,
        }}
      >
        {Array.from({ length: 20 }, (_, i) => (
          <p key={i} style={{ margin: "2px 0" }}>
            Line {i + 1}
          </p>
        ))}
      </div>
      <button type="button" onClick={scrollToBottom} style={{ marginTop: 8 }}>
        Scroll to bottom (ref.current.scrollTop)
      </button>
    </section>
  );
}

// --- 3. Mutable value — changing ref does NOT re-render ---
function NoRerenderDemo() {
  const [count, setCount] = useState(0);
  const renderCountRef = useRef(0);
  const clickCountRef = useRef(0);

  renderCountRef.current += 1;

  const handleClick = () => {
    clickCountRef.current += 1;
    setCount((c) => c + 1);
  };

  return (
    <section>
      <p>UI count (state): {count}</p>
      <button type="button" onClick={handleClick}>
        Increment state
      </button>
      <p style={{ fontSize: 14, color: "#52525b" }}>
        Renders so far: {renderCountRef.current} (ref updates every render)
        <br />
        Clicks stored in ref: {clickCountRef.current} (only visible after re-render
        from state)
      </p>
      <p style={{ fontSize: 13, color: "#71717a" }}>
        clickCountRef++ alone would NOT update the screen — state drives UI
      </p>
    </section>
  );
}

// --- 4. Previous value pattern ---
function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined);

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref.current;
}

function PreviousValueDemo() {
  const [count, setCount] = useState(0);
  const prev = usePrevious(count);

  return (
    <section>
      <p>
        Current: {count} | Previous: {prev ?? "—"}
      </p>
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        +1
      </button>
    </section>
  );
}

// --- 5. Timer id in ref (no extra renders) ---
function IntervalRefDemo() {
  const [ticks, setTicks] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = () => {
    if (intervalRef.current) return;
    setRunning(true);
    intervalRef.current = setInterval(() => {
      setTicks((t) => t + 1);
    }, 500);
  };

  const stop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setRunning(false);
  };

  useEffect(() => () => stop(), []);

  return (
    <section>
      <p>Ticks: {ticks}</p>
      <button type="button" onClick={start} disabled={running}>
        Start
      </button>
      <button type="button" onClick={stop} disabled={!running} style={{ marginLeft: 8 }}>
        Stop
      </button>
      <p style={{ fontSize: 13, color: "#71717a" }}>
        Interval id stored in ref — assigning id does not re-render
      </p>
    </section>
  );
}

// --- 6. Latest value for callback (stale closure fix) ---
function LatestValueDemo() {
  const [count, setCount] = useState(0);
  const countRef = useRef(count);
  countRef.current = count;

  const logLatest = () => {
    alert(`Ref (latest): ${countRef.current}\nClosure would be stale in async without ref`);
  };

  return (
    <section>
      <p>Count: {count}</p>
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        +
      </button>
      <button type="button" onClick={logLatest} style={{ marginLeft: 8 }}>
        Log via ref
      </button>
    </section>
  );
}

// --- 7. Uncontrolled input read on submit ---
function UncontrolledRefDemo() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [submitted, setSubmitted] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(inputRef.current?.value ?? "");
  };

  return (
    <section>
      <form onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          defaultValue="hello"
          style={{ padding: 8, marginRight: 8 }}
        />
        <button type="submit">Read value</button>
      </form>
      {submitted && <p>Submitted: {submitted}</p>}
    </section>
  );
}

export default function UseRefDemo() {
  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 560 }}>
      <h1>useRef — Interview demos</h1>
      <p style={{ color: "#52525b", fontSize: 14 }}>
        <code>ref.current</code> persists across renders; updating it does{" "}
        <strong>not</strong> re-render.
      </p>

      <section style={{ marginBottom: 24 }}>
        <h2>1. Focus input (DOM ref)</h2>
        <FocusInputDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>2. Scroll container</h2>
        <ScrollDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>3. Ref vs state (re-render)</h2>
        <NoRerenderDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>4. Previous value</h2>
        <PreviousValueDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>5. Store interval id</h2>
        <IntervalRefDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>6. Latest value in handler</h2>
        <LatestValueDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>7. Uncontrolled input</h2>
        <UncontrolledRefDemo />
      </section>

      <section style={{ background: "#f4f4f5", padding: 12, borderRadius: 8 }}>
        <h3>Interview recap</h3>
        <ul>
          <li>DOM: <code>ref=&#123;inputRef&#125;</code> → <code>inputRef.current</code></li>
          <li>Mutable box: timers, prev value, avoid stale closure</li>
          <li>Changing <code>.current</code> ≠ re-render (useState does)</li>
          <li>UI from state; ref for things that skip render cycle</li>
        </ul>
      </section>
    </div>
  );
}
