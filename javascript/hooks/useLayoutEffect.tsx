import { useEffect, useLayoutEffect, useRef, useState } from "react";

type HookKind = "layout" | "effect";

// --- Tooltip position: layout = no flash, effect = may flash at 0,0 first ---
function TooltipDemo() {
  const [show, setShow] = useState(false);
  const [hookKind, setHookKind] = useState<HookKind>("layout");
  const anchorRef = useRef<HTMLButtonElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  const useHook = hookKind === "layout" ? useLayoutEffect : useEffect;

  useHook(() => {
    const anchor = anchorRef.current;
    const tip = tipRef.current;
    if (!show || !anchor || !tip) return;

    const rect = anchor.getBoundingClientRect();
    setPos({
      top: rect.bottom + window.scrollY + 8,
      left: rect.left + window.scrollX + rect.width / 2 - tip.offsetWidth / 2,
    });
  }, [show, hookKind]);

  return (
    <section>
      <button ref={anchorRef} type="button" onClick={() => setShow((s) => !s)}>
        {show ? "Hide" : "Show"} tooltip
      </button>
      <br />
      <label style={{ marginRight: 12 }}>
        <input
          type="radio"
          checked={hookKind === "layout"}
          onChange={() => setHookKind("layout")}
        />
        useLayoutEffect
      </label>
      <label>
        <input
          type="radio"
          checked={hookKind === "effect"}
          onChange={() => setHookKind("effect")}
        />
        useEffect
      </label>
      {show && (
        <div
          ref={tipRef}
          style={{
            position: "absolute",
            top: pos.top,
            left: pos.left,
            background: "#18181b",
            color: "#fff",
            padding: "6px 10px",
            borderRadius: 6,
            fontSize: 13,
            zIndex: 10,
          }}
        >
          Positioned under button ({hookKind})
        </div>
      )}
      <p style={{ fontSize: 13, color: "#71717a" }}>
        With useEffect, tooltip may briefly appear top-left before jumping.
        useLayoutEffect sets position before paint.
      </p>
    </section>
  );
}

// --- Auto-focus modal ---
function FocusDemo() {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  return (
    <section>
      <button type="button" onClick={() => setOpen(true)}>
        Open modal
      </button>
      {open && (
        <div
          style={{
            marginTop: 12,
            padding: 16,
            border: "1px solid #e4e4e7",
            borderRadius: 8,
          }}
        >
          <p style={{ margin: "0 0 8px" }}>Input focused before paint</p>
          <input ref={inputRef} placeholder="Focused via useLayoutEffect" />
          <button
            type="button"
            style={{ marginLeft: 8 }}
            onClick={() => setOpen(false)}
          >
            Close
          </button>
        </div>
      )}
    </section>
  );
}

// --- Scroll chat to bottom before paint ---
function ChatScrollDemo() {
  const [messages, setMessages] = useState(["Hello!", "How are you?"]);
  const containerRef = useRef<HTMLDivElement>(null);
  const prevLen = useRef(messages.length);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (messages.length > prevLen.current) {
      el.scrollTop = el.scrollHeight;
    }
    prevLen.current = messages.length;
  }, [messages]);

  return (
    <section>
      <div
        ref={containerRef}
        style={{
          height: 100,
          overflow: "auto",
          border: "1px solid #e4e4e7",
          padding: 8,
          marginBottom: 8,
          fontSize: 14,
        }}
      >
        {messages.map((m, i) => (
          <p key={i} style={{ margin: "4px 0" }}>
            {m}
          </p>
        ))}
      </div>
      <button
        type="button"
        onClick={() =>
          setMessages((m) => [...m, `Message ${m.length + 1}`])
        }
      >
        Add message (scroll before paint)
      </button>
    </section>
  );
}

// --- Measure box width for bar chart ---
function MeasureWidthDemo() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    if (boxRef.current) {
      setWidth(boxRef.current.clientWidth);
    }
  }, []);

  const barWidth = width ? Math.min(width * 0.7, width) : 0;

  return (
    <section>
      <div
        ref={boxRef}
        style={{
          width: "100%",
          maxWidth: 320,
          padding: 12,
          background: "#f4f4f5",
          borderRadius: 8,
        }}
      >
        <div
          style={{
            height: 24,
            width: barWidth,
            background: "#3b82f6",
            borderRadius: 4,
            transition: "width 0.2s",
          }}
        />
      </div>
      <p style={{ fontSize: 13, marginTop: 8 }}>
        Bar width = {Math.round(barWidth)}px (measured with useLayoutEffect before paint)
      </p>
    </section>
  );
}

export default function UseLayoutEffectDemo() {
  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 560 }}>
      <h1>useLayoutEffect — Interview demos</h1>
      <p style={{ color: "#52525b", fontSize: 14 }}>
        Runs after DOM update, <strong>before browser paint</strong>. Same API as
        useEffect.
      </p>

      <section style={{ marginBottom: 24, position: "relative" }}>
        <h2>1. Tooltip position (vs useEffect)</h2>
        <TooltipDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>2. Auto-focus input</h2>
        <FocusDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>3. Chat scroll to bottom</h2>
        <ChatScrollDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>4. Measure DOM width</h2>
        <MeasureWidthDemo />
      </section>

      <section style={{ background: "#f4f4f5", padding: 12, borderRadius: 8 }}>
        <h3>Interview recap</h3>
        <ul>
          <li>
            <code>useLayoutEffect</code> → before paint | <code>useEffect</code> →
            after paint
          </li>
          <li>Use for: measure DOM, tooltips, scroll, focus</li>
          <li>Default to useEffect; layout only when flicker matters</li>
          <li>Blocks paint — keep work fast</li>
          <li>SSR: warning on server — use isomorphic pattern or useEffect</li>
        </ul>
      </section>
    </div>
  );
}
