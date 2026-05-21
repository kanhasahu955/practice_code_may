import { useReducer } from "react";

// --- Types ---
type CounterState = { count: number };
type CounterAction =
  | { type: "increment" }
  | { type: "decrement" }
  | { type: "set"; payload: number }
  | { type: "reset" };

const counterInitial: CounterState = { count: 0 };

function counterReducer(
  state: CounterState,
  action: CounterAction
): CounterState {
  switch (action.type) {
    case "increment":
      return { count: state.count + 1 };
    case "decrement":
      return { count: state.count - 1 };
    case "set":
      return { count: action.payload };
    case "reset":
      return counterInitial;
    default:
      return state;
  }
}

function CounterDemo() {
  const [state, dispatch] = useReducer(counterReducer, counterInitial);

  return (
    <section>
      <p>Count: {state.count}</p>
      <button type="button" onClick={() => dispatch({ type: "increment" })}>
        +
      </button>
      <button
        type="button"
        onClick={() => dispatch({ type: "decrement" })}
        style={{ marginLeft: 8 }}
      >
        -
      </button>
      <button
        type="button"
        onClick={() => dispatch({ type: "set", payload: 10 })}
        style={{ marginLeft: 8 }}
      >
        Set 10
      </button>
      <button
        type="button"
        onClick={() => dispatch({ type: "reset" })}
        style={{ marginLeft: 8 }}
      >
        Reset
      </button>
    </section>
  );
}

// --- Todo + filter (related state) ---
type Todo = { id: number; text: string; done: boolean };
type Filter = "all" | "active" | "done";

type TodoState = { todos: Todo[]; filter: Filter };
type TodoAction =
  | { type: "ADD"; payload: string }
  | { type: "TOGGLE"; payload: number }
  | { type: "REMOVE"; payload: number }
  | { type: "SET_FILTER"; payload: Filter };

const todoInitial: TodoState = { todos: [], filter: "all" };

function todoReducer(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case "ADD":
      if (!action.payload.trim()) return state;
      return {
        ...state,
        todos: [
          ...state.todos,
          { id: Date.now(), text: action.payload.trim(), done: false },
        ],
      };
    case "TOGGLE":
      return {
        ...state,
        todos: state.todos.map((t) =>
          t.id === action.payload ? { ...t, done: !t.done } : t
        ),
      };
    case "REMOVE":
      return {
        ...state,
        todos: state.todos.filter((t) => t.id !== action.payload),
      };
    case "SET_FILTER":
      return { ...state, filter: action.payload };
    default:
      return state;
  }
}

function TodoDemo() {
  const [state, dispatch] = useReducer(todoReducer, todoInitial);

  const visible = state.todos.filter((t) => {
    if (state.filter === "active") return !t.done;
    if (state.filter === "done") return t.done;
    return true;
  });

  const handleAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("todo") as HTMLInputElement;
    dispatch({ type: "ADD", payload: input.value });
    input.value = "";
  };

  return (
    <section>
      <form onSubmit={handleAdd} style={{ marginBottom: 8 }}>
        <input name="todo" placeholder="New todo" style={{ padding: 8, marginRight: 8 }} />
        <button type="submit">Add</button>
      </form>
      <div style={{ marginBottom: 8 }}>
        {(["all", "active", "done"] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => dispatch({ type: "SET_FILTER", payload: f })}
            style={{
              marginRight: 8,
              fontWeight: state.filter === f ? "bold" : "normal",
            }}
          >
            {f}
          </button>
        ))}
      </div>
      <ul style={{ paddingLeft: 20, fontSize: 14 }}>
        {visible.map((t) => (
          <li key={t.id} style={{ marginBottom: 4 }}>
            <label>
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => dispatch({ type: "TOGGLE", payload: t.id })}
              />
              <span style={{ textDecoration: t.done ? "line-through" : "none" }}>
                {t.text}
              </span>
            </label>
            <button
              type="button"
              onClick={() => dispatch({ type: "REMOVE", payload: t.id })}
              style={{ marginLeft: 8, fontSize: 12 }}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <p style={{ fontSize: 13, color: "#71717a" }}>
        One reducer manages todos + filter (related state)
      </p>
    </section>
  );
}

// --- Lazy init ---
type LazyState = { count: number; label: string };

function lazyInit(start: number): LazyState {
  return { count: start, label: `Started at ${start}` };
}

function lazyReducer(state: LazyState, action: CounterAction): LazyState {
  if (action.type === "increment") {
    return { ...state, count: state.count + 1 };
  }
  if (action.type === "reset") {
    return lazyInit(5);
  }
  return state;
}

function LazyInitDemo() {
  const [state, dispatch] = useReducer(lazyReducer, 5, lazyInit);

  return (
    <section>
      <p>
        {state.label} — count: {state.count}
      </p>
      <button type="button" onClick={() => dispatch({ type: "increment" })}>
        +
      </button>
      <button
        type="button"
        onClick={() => dispatch({ type: "reset" })}
        style={{ marginLeft: 8 }}
      >
        Reset to lazy init(5)
      </button>
      <p style={{ fontSize: 13, color: "#71717a" }}>
        useReducer(reducer, 5, lazyInit) — init runs once
      </p>
    </section>
  );
}

function BoundedCounterDemo() {
  const [state, dispatch] = useReducer(
    (
      s: { count: number; step: number; min: number; max: number },
      action: { type: string; field?: string; value?: number }
    ) => {
      switch (action.type) {
        case "inc":
          return { ...s, count: Math.min(s.max, s.count + s.step) };
        case "dec":
          return { ...s, count: Math.max(s.min, s.count - s.step) };
        case "setField":
          return { ...s, [action.field!]: action.value! };
        default:
          return s;
      }
    },
    { count: 0, step: 1, min: 0, max: 100 }
  );

  return (
    <div style={{ fontSize: 14 }}>
      <p>
        useReducer: count={state.count} (step {state.step}, min {state.min}, max{" "}
        {state.max})
      </p>
      <button type="button" onClick={() => dispatch({ type: "inc" })}>
        +
      </button>
      <button type="button" onClick={() => dispatch({ type: "dec" })} style={{ marginLeft: 8 }}>
        -
      </button>
      <label style={{ marginLeft: 12 }}>
        step{" "}
        <input
          type="number"
          value={state.step}
          onChange={(e) =>
            dispatch({
              type: "setField",
              field: "step",
              value: Number(e.target.value),
            })
          }
          style={{ width: 48 }}
        />
      </label>
    </div>
  );
}

export default function UseReducerDemo() {
  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 560 }}>
      <h1>useReducer — Interview demos</h1>
      <p style={{ color: "#52525b", fontSize: 14 }}>
        <code>dispatch(action)</code> → pure <code>reducer(state, action)</code> → new
        state
      </p>

      <section style={{ marginBottom: 24 }}>
        <h2>1. Counter (basic actions)</h2>
        <CounterDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>2. Todos + filter (related state)</h2>
        <TodoDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>3. Lazy initialization</h2>
        <LazyInitDemo />
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>4. Bounded counter (vs many useState)</h2>
        <BoundedCounterDemo />
        <p style={{ fontSize: 13, color: "#71717a", marginTop: 8 }}>
          One state object, one dispatch — clearer when fields update together
        </p>
      </section>

      <section style={{ background: "#f4f4f5", padding: 12, borderRadius: 8 }}>
        <h3>Interview recap</h3>
        <ul>
          <li>Pure reducer — no fetch, no mutate state</li>
          <li>
            <code>[state, dispatch] = useReducer(reducer, init, initFn?)</code>
          </li>
          <li>use when: 3+ related fields, complex transitions, testable updates</li>
          <li>Context + useReducer = feature-level state (mini-Redux)</li>
          <li>dispatch identity is stable</li>
        </ul>
      </section>
    </div>
  );
}
