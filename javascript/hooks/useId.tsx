import { useId, useState } from "react";

// Reusable field — each instance gets its own useId()
function TextField({
  label,
  type = "text",
}: {
  label: string;
  type?: string;
}) {
  const id = useId();

  return (
    <div style={{ marginBottom: 12 }}>
      <label htmlFor={id} style={{ display: "block", marginBottom: 4 }}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        name={label.toLowerCase().replace(/\s/g, "-")}
        style={{ padding: 8, width: "100%", maxWidth: 280 }}
      />
      <small style={{ color: "#71717a" }}>id = {id}</small>
    </div>
  );
}

function FieldWithError() {
  const inputId = useId();
  const errorId = useId();
  const [value, setValue] = useState("");
  const error = value.length > 0 && value.length < 3 ? "Min 3 characters" : "";

  return (
    <div style={{ marginBottom: 12 }}>
      <label htmlFor={inputId}>Username</label>
      <input
        id={inputId}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        style={{ display: "block", marginTop: 4, padding: 8, width: "100%", maxWidth: 280 }}
      />
      {error && (
        <p id={errorId} role="alert" style={{ color: "#dc2626", marginTop: 4 }}>
          {error}
        </p>
      )}
      <small style={{ color: "#71717a", display: "block" }}>
        input id = {inputId} | error id = {errorId}
      </small>
    </div>
  );
}

function DuplicateFieldsDemo() {
  return (
    <section>
      <p>Two Email fields on one page — each has a different useId():</p>
      <TextField label="Email" type="email" />
      <TextField label="Email" type="email" />
    </section>
  );
}

function SingleUseIdDemo() {
  const id = useId();

  return (
    <section>
      <p>One useId() per component:</p>
      <label htmlFor={id}>Full name</label>
      <input id={id} type="text" style={{ display: "block", marginTop: 4, padding: 8 }} />
      <p>
        <small>Generated id: <code>{id}</code></small>
      </p>
    </section>
  );
}

export default function UseIdDemo() {
  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 520 }}>
      <h1>useId — Interview demos</h1>

      <section style={{ marginBottom: 24 }}>
        <h2>1. label + input (htmlFor / id)</h2>
        <SingleUseIdDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>2. Same component twice (no id collision)</h2>
        <DuplicateFieldsDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>3. aria-describedby + error message</h2>
        <FieldWithError />
      </section>

      <section style={{ background: "#f4f4f5", padding: 12, borderRadius: 8 }}>
        <h3>Interview recap</h3>
        <ul>
          <li>Unique, <strong>stable</strong> id per component instance</li>
          <li>SSR / hydration safe (unlike <code>Math.random()</code>)</li>
          <li>Use for a11y: <code>htmlFor</code>, <code>aria-describedby</code></li>
          <li><strong>Not</strong> for React <code>key</code> in lists</li>
        </ul>
      </section>
    </div>
  );
}
