import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

// --- Theme context (custom hook pattern) ---
type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  const value = useMemo(
    () => ({
      theme,
      toggle: () => setTheme((t) => (t === "light" ? "dark" : "light")),
    }),
    [theme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}

// Deep child — no theme props passed down
function DeepThemedCard() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      style={{
        padding: 12,
        marginTop: 8,
        borderRadius: 8,
        background: isDark ? "#27272a" : "#fff",
        color: isDark ? "#fafafa" : "#18181b",
        border: `1px solid ${isDark ? "#3f3f46" : "#e4e4e7"}`,
      }}
    >
      DeepThemedCard reads theme via useContext (no prop drilling)
    </div>
  );
}

function Toolbar() {
  return (
    <div style={{ marginTop: 8 }}>
      <p style={{ margin: "0 0 8px", fontSize: 14, color: "#71717a" }}>
        Toolbar → DeepThemedCard (middle layers omitted)
      </p>
      <DeepThemedCard />
    </div>
  );
}

function ThemeControls() {
  const { theme, toggle } = useTheme();

  return (
    <button type="button" onClick={toggle} style={{ marginTop: 12 }}>
      Toggle theme (current: {theme})
    </button>
  );
}

// --- User context (second context — split concerns) ---
type User = { name: string; role: string };

const UserContext = createContext<User | null>(null);

function UserProvider({ children }: { children: ReactNode }) {
  const user = useMemo<User>(
    () => ({ name: "Ashok", role: "Developer" }),
    []
  );

  return (
    <UserContext.Provider value={user}>{children}</UserContext.Provider>
  );
}

function useUser() {
  const user = useContext(UserContext);
  if (!user) {
    throw new Error("useUser must be used within UserProvider");
  }
  return user;
}

function UserBadge() {
  const { name, role } = useUser();
  return (
    <p style={{ margin: 0 }}>
      User: <strong>{name}</strong> ({role})
    </p>
  );
}

// --- Prop drilling vs context (visual comparison) ---
function PropDrillAvatar({ user }: { user: User }) {
  return <span>Avatar: {user.name}</span>;
}

function PropDrillSidebar({ user }: { user: User }) {
  return <PropDrillAvatar user={user} />;
}

function PropDrillLayout({ user }: { user: User }) {
  return <PropDrillSidebar user={user} />;
}

function WithoutContextDemo() {
  const user: User = { name: "Ashok", role: "Developer" };
  return (
    <div style={{ fontSize: 14, color: "#52525b" }}>
      <p>Prop drilling: App → Layout → Sidebar → Avatar</p>
      <PropDrillLayout user={user} />
    </div>
  );
}

// --- Default context value (no Provider) ---
const LocaleContext = createContext("en");

function OrphanLocale() {
  const locale = useContext(LocaleContext);
  return <p>No Provider above — default locale: {locale}</p>;
}

// --- Main demo ---
export default function UseContextDemo() {
  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 560 }}>
      <h1>useContext — Interview demos</h1>

      <section style={{ marginBottom: 24 }}>
        <h2>1. Theme + User (nested providers)</h2>
        <ThemeProvider>
          <UserProvider>
            <UserBadge />
            <Toolbar />
            <ThemeControls />
          </UserProvider>
        </ThemeProvider>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>2. Prop drilling vs context</h2>
        <WithoutContextDemo />
        <p style={{ fontSize: 14, color: "#52525b" }}>
          Above: <code>user</code> passed through every layer. Theme/User demos use{" "}
          <code>useContext</code> instead.
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>3. Default value (no Provider)</h2>
        <OrphanLocale />
      </section>

      <section style={{ background: "#f4f4f5", padding: 12, borderRadius: 8 }}>
        <h3>Interview recap</h3>
        <ul>
          <li>
            <code>createContext</code> + <code>Provider</code> +{" "}
            <code>useContext</code>
          </li>
          <li>Solves prop drilling for global-ish data</li>
          <li>Custom hooks (<code>useTheme</code>) + null guard</li>
          <li>Memoize provider <code>value</code> to limit re-renders</li>
          <li>Split contexts — don&apos;t one giant AppContext</li>
        </ul>
      </section>
    </div>
  );
}
