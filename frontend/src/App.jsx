import { useState, useEffect, useRef, useCallback } from "react";

const BASE_URL = "https://notes-app-os28.onrender.com";

/* ─── TOKENS ─────────────────────────────────────────── */
const T = {
  ink: "#0d0c0a",
  paper: "#f7f4ef",
  card: "#ffffff",
  accent: "#c8480a",
  accentDim: "rgba(200,72,10,0.08)",
  accentMid: "rgba(200,72,10,0.18)",
  gold: "#b8952a",
  muted: "rgba(13,12,10,0.42)",
  border: "rgba(13,12,10,0.09)",
  borderMd: "rgba(13,12,10,0.16)",
  subtle: "rgba(13,12,10,0.04)",
};

/* ─── GLOBAL STYLES ────────────────────────────────────── */
const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Outfit:wght@300;400;500;600&family=JetBrains+Mono:wght@300;400&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { font-size: 16px; scroll-behavior: smooth; }
    body {
      font-family: 'Outfit', sans-serif;
      background: ${T.paper};
      color: ${T.ink};
      -webkit-font-smoothing: antialiased;
      min-height: 100vh;
    }
    ::selection { background: rgba(200,72,10,0.15); color: ${T.accent}; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: ${T.borderMd}; border-radius: 2px; }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeIn {
      from { opacity: 0; } to { opacity: 1; }
    }
    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.93) translateY(8px); }
      to   { opacity: 1; transform: scale(1) translateY(0); }
    }
    @keyframes slideRight {
      from { opacity: 0; transform: translateX(-18px); }
      to   { opacity: 1; transform: translateX(0); }
    }
    @keyframes slideLeft {
      from { opacity: 0; transform: translateX(18px); }
      to   { opacity: 1; transform: translateX(0); }
    }
    @keyframes noteIn {
      from { opacity: 0; transform: translateY(14px) scale(0.98); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    @keyframes toastIn {
      from { opacity: 0; transform: translateX(110%); }
      to   { opacity: 1; transform: translateX(0); }
    }
    @keyframes toastOut {
      from { opacity: 1; transform: translateX(0); }
      to   { opacity: 0; transform: translateX(110%); }
    }
    @keyframes pulseGlow {
      0%, 100% { box-shadow: 0 0 0 0 rgba(200,72,10,0); }
      50% { box-shadow: 0 0 0 6px rgba(200,72,10,0.12); }
    }
    @keyframes drawerOpen {
      from { opacity: 0; max-height: 0; transform: translateY(-8px); }
      to   { opacity: 1; max-height: 200px; transform: translateY(0); }
    }
    @keyframes shimmer {
      0% { background-position: -400px 0; }
      100% { background-position: 400px 0; }
    }

    .fade-up   { animation: fadeUp   0.45s cubic-bezier(0.4,0,0.2,1) both; }
    .fade-in   { animation: fadeIn   0.3s  cubic-bezier(0.4,0,0.2,1) both; }
    .scale-in  { animation: scaleIn  0.35s cubic-bezier(0.34,1.56,0.64,1) both; }
    .slide-r   { animation: slideRight 0.4s cubic-bezier(0.4,0,0.2,1) both; }
    .slide-l   { animation: slideLeft  0.4s cubic-bezier(0.4,0,0.2,1) both; }
    .note-in   { animation: noteIn  0.38s cubic-bezier(0.4,0,0.2,1) both; }

    .stagger-1 { animation-delay: 0.04s; }
    .stagger-2 { animation-delay: 0.08s; }
    .stagger-3 { animation-delay: 0.13s; }
    .stagger-4 { animation-delay: 0.18s; }
    .stagger-5 { animation-delay: 0.24s; }
    .stagger-6 { animation-delay: 0.30s; }

    input, textarea, button { font-family: 'Outfit', sans-serif; }

    .note-card {
      background: ${T.card};
      border: 1.5px solid ${T.border};
      border-radius: 14px;
      padding: 1.4rem 1.5rem;
      transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
      position: relative;
    }
    .note-card:hover {
      border-color: ${T.borderMd};
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(13,12,10,0.07);
    }
    .note-actions {
      opacity: 0;
      transition: opacity 0.18s;
    }
    .note-card:hover .note-actions {
      opacity: 1;
    }

    .btn-icon {
      width: 32px; height: 32px;
      border-radius: 8px;
      border: 1.5px solid ${T.border};
      background: transparent;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      color: ${T.muted};
      transition: all 0.18s;
      font-size: 15px;
    }
    .btn-icon:hover { background: ${T.subtle}; color: ${T.ink}; border-color: ${T.borderMd}; }
    .btn-icon.danger:hover { background: rgba(200,72,10,0.06); color: ${T.accent}; border-color: rgba(200,72,10,0.2); }

    .share-drawer {
      overflow: hidden;
      animation: drawerOpen 0.28s cubic-bezier(0.4,0,0.2,1) both;
    }

    .skeleton {
      background: linear-gradient(90deg, ${T.subtle} 25%, rgba(13,12,10,0.08) 50%, ${T.subtle} 75%);
      background-size: 400px 100%;
      animation: shimmer 1.4s infinite;
      border-radius: 6px;
    }

    .filter-chip {
      padding: 0.4rem 0.85rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 500;
      border: 1.5px solid ${T.border};
      background: transparent;
      cursor: pointer;
      color: ${T.muted};
      transition: all 0.18s;
      letter-spacing: 0.02em;
    }
    .filter-chip:hover { border-color: ${T.borderMd}; color: ${T.ink}; }
    .filter-chip.active { background: ${T.ink}; color: #fff; border-color: ${T.ink}; }
    .filter-chip.accent-active { background: ${T.accent}; color: #fff; border-color: ${T.accent}; }
  `}</style>
);

/* ─── TOAST ────────────────────────────────────────────── */
let _toastId = 0;
let _setToasts = null;
function toast(msg, type = "success") {
  if (!_setToasts) return;
  const id = ++_toastId;
  _setToasts((t) => [...t, { id, msg, type }]);
  setTimeout(
    () =>
      _setToasts((t) =>
        t.map((x) => (x.id === id ? { ...x, leaving: true } : x)),
      ),
    2700,
  );
  setTimeout(() => _setToasts((t) => t.filter((x) => x.id !== id)), 3100);
}

function Toasts() {
  const [toasts, setToasts] = useState([]);
  useEffect(() => {
    _setToasts = setToasts;
  }, []);
  return (
    <div
      style={{
        position: "fixed",
        bottom: "1.5rem",
        right: "1.5rem",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: "0.6rem",
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            padding: "0.75rem 1.1rem",
            borderRadius: "10px",
            fontSize: "0.83rem",
            fontWeight: 500,
            maxWidth: "300px",
            animation: t.leaving
              ? "toastOut 0.4s cubic-bezier(0.4,0,0.2,1) both"
              : "toastIn 0.35s cubic-bezier(0.34,1.56,0.64,1) both",
            background: t.type === "success" ? T.ink : "#fff",
            color: t.type === "success" ? "#fff" : T.accent,
            border:
              t.type === "error" ? `1.5px solid rgba(200,72,10,0.25)` : "none",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          }}
        >
          <span style={{ fontSize: "1rem" }}>
            {t.type === "success" ? "✓" : "⚠"}
          </span>
          {t.msg}
        </div>
      ))}
    </div>
  );
}

/* ─── SPINNER ──────────────────────────────────────────── */
function Spinner({ color = "#fff", size = 16 }) {
  return (
    <span
      style={{
        display: "inline-block",
        width: size,
        height: size,
        border: `2px solid rgba(255,255,255,0.25)`,
        borderTopColor: color,
        borderRadius: "50%",
        animation: "spin 0.6s linear infinite",
      }}
    />
  );
}

/* ─── AUTH SCREEN ──────────────────────────────────────── */
function AuthScreen({ onLogin }) {
  const [tab, setTab] = useState("login");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e) {
    e.preventDefault();
    if (!regEmail || !regPass) return toast("Fill in all fields", "error");
    setLoading(true);
    try {
      const r = await fetch(`${BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: regEmail, password: regPass }),
      });
      if (r.ok) {
        toast("Account created! Sign in now.");
        setTab("login");
        setLoginEmail(regEmail);
        setRegEmail("");
        setRegPass("");
      } else {
        const d = await r.json();
        toast(d.detail || "Registration failed", "error");
      }
    } catch {
      toast("Cannot connect to server", "error");
    }
    setLoading(false);
  }

  async function handleLogin(e) {
    e.preventDefault();
    if (!loginEmail || !loginPass) return toast("Fill in all fields", "error");
    setLoading(true);
    try {
      const form = new URLSearchParams({
        username: loginEmail,
        password: loginPass,
      });
      const r = await fetch(`${BASE_URL}/login`, {
        method: "POST",
        body: form,
      });
      if (r.ok) {
        const { access_token } = await r.json();
        onLogin(access_token, loginEmail);
      } else {
        toast("Invalid credentials", "error");
      }
    } catch {
      toast("Cannot connect to server", "error");
    }
    setLoading(false);
  }

  const inputStyle = {
    width: "100%",
    padding: "0.75rem 1rem",
    fontSize: "0.875rem",
    fontWeight: 400,
    background: "rgba(255,255,255,0.06)",
    border: "1.5px solid rgba(255,255,255,0.1)",
    borderRadius: "9px",
    color: "#fff",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: T.ink }}>
      {/* LEFT PANEL */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "3rem",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Grid texture */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `linear-gradient(rgba(255,255,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.025) 1px,transparent 1px)`,
            backgroundSize: "52px 52px",
            pointerEvents: "none",
          }}
        />
        {/* Glow */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 55% 55% at 25% 65%, rgba(200,72,10,0.2) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <div
          className="slide-r"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            position: "relative",
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              background: T.accent,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Cormorant Garamond',serif",
              fontSize: 20,
              fontWeight: 600,
              color: "#fff",
            }}
          >
            N
          </div>
          <span
            style={{
              fontFamily: "'Cormorant Garamond',serif",
              fontSize: 22,
              fontWeight: 500,
              color: "#fff",
              letterSpacing: "-0.01em",
            }}
          >
            notecraft
          </span>
        </div>

        <div className="fade-up stagger-2" style={{ position: "relative" }}>
          <h1
            style={{
              fontFamily: "'Cormorant Garamond',serif",
              fontSize: "clamp(2.8rem,4.5vw,4.2rem)",
              fontWeight: 400,
              fontStyle: "italic",
              color: "#fff",
              lineHeight: 1.1,
              letterSpacing: "-0.025em",
              marginBottom: "1.25rem",
            }}
          >
            Your thoughts,
            <br />
            <em style={{ color: T.accent, fontStyle: "normal" }}>
              beautifully
            </em>
            <br />
            organized.
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "rgba(255,255,255,0.38)",
              lineHeight: 1.75,
              maxWidth: 340,
              fontWeight: 300,
            }}
          >
            Write freely, share selectively, find anything instantly. A personal
            workspace that respects the way you think.
          </p>
        </div>

        <div
          className="fade-in stagger-4"
          style={{
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "0.68rem",
            color: "rgba(255,255,255,0.18)",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            position: "relative",
          }}
        >
          End-to-end · Encrypted · Fast
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div
        className="slide-l"
        style={{
          width: 460,
          background: "rgba(255,255,255,0.04)",
          backdropFilter: "blur(20px)",
          borderLeft: "1px solid rgba(255,255,255,0.07)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "3rem 3.5rem",
        }}
      >
        <div style={{ width: "100%" }}>
          {/* Tabs */}
          <div
            style={{
              display: "flex",
              gap: 0,
              background: "rgba(255,255,255,0.06)",
              borderRadius: 10,
              padding: 3,
              marginBottom: "2rem",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            {["login", "register"].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  flex: 1,
                  padding: "0.55rem",
                  fontFamily: "'Outfit',sans-serif",
                  fontSize: "0.8rem",
                  fontWeight: 500,
                  letterSpacing: "0.03em",
                  border: "none",
                  borderRadius: 7,
                  cursor: "pointer",
                  transition: "all 0.22s cubic-bezier(0.4,0,0.2,1)",
                  background: tab === t ? "#fff" : "transparent",
                  color: tab === t ? T.ink : "rgba(255,255,255,0.45)",
                }}
              >
                {t === "login" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          {/* LOGIN */}
          {tab === "login" && (
            <form className="fade-up" onSubmit={handleLogin}>
              <p
                style={{
                  fontFamily: "'Cormorant Garamond',serif",
                  fontSize: "1.6rem",
                  fontWeight: 500,
                  color: "#fff",
                  marginBottom: "1.5rem",
                  letterSpacing: "-0.01em",
                }}
              >
                Welcome back
              </p>
              {[
                {
                  label: "Email address",
                  value: loginEmail,
                  set: setLoginEmail,
                  type: "email",
                  ph: "you@example.com",
                },
                {
                  label: "Password",
                  value: loginPass,
                  set: setLoginPass,
                  type: "password",
                  ph: "Your password",
                },
              ].map(({ label, value, set, type, ph }) => (
                <div key={label} style={{ marginBottom: "1rem" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "rgba(255,255,255,0.35)",
                      marginBottom: "0.4rem",
                    }}
                  >
                    {label}
                  </label>
                  <input
                    type={type}
                    value={value}
                    placeholder={ph}
                    onChange={(e) => set(e.target.value)}
                    style={inputStyle}
                    onFocus={(e) => {
                      e.target.style.borderColor = T.accent;
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(200,72,10,0.12)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "rgba(255,255,255,0.1)";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>
              ))}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "0.85rem",
                  marginTop: "0.5rem",
                  background: T.accent,
                  color: "#fff",
                  border: "none",
                  borderRadius: 9,
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  cursor: loading ? "not-allowed" : "pointer",
                  letterSpacing: "0.04em",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  opacity: loading ? 0.8 : 1,
                }}
                onMouseEnter={(e) =>
                  !loading && (e.currentTarget.style.background = "#a83808")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = T.accent)
                }
              >
                {loading ? <Spinner /> : null}
                {loading ? "Signing in…" : "Sign in →"}
              </button>
            </form>
          )}

          {/* REGISTER */}
          {tab === "register" && (
            <form className="fade-up" onSubmit={handleRegister}>
              <p
                style={{
                  fontFamily: "'Cormorant Garamond',serif",
                  fontSize: "1.6rem",
                  fontWeight: 500,
                  color: "#fff",
                  marginBottom: "1.5rem",
                  letterSpacing: "-0.01em",
                }}
              >
                Get started free
              </p>
              {[
                {
                  label: "Email address",
                  value: regEmail,
                  set: setRegEmail,
                  type: "email",
                  ph: "you@example.com",
                },
                {
                  label: "Password",
                  value: regPass,
                  set: setRegPass,
                  type: "password",
                  ph: "Min. 8 characters",
                },
              ].map(({ label, value, set, type, ph }) => (
                <div key={label} style={{ marginBottom: "1rem" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "rgba(255,255,255,0.35)",
                      marginBottom: "0.4rem",
                    }}
                  >
                    {label}
                  </label>
                  <input
                    type={type}
                    value={value}
                    placeholder={ph}
                    onChange={(e) => set(e.target.value)}
                    style={inputStyle}
                    onFocus={(e) => {
                      e.target.style.borderColor = T.accent;
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(200,72,10,0.12)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "rgba(255,255,255,0.1)";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>
              ))}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "0.85rem",
                  marginTop: "0.5rem",
                  background: T.accent,
                  color: "#fff",
                  border: "none",
                  borderRadius: 9,
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  cursor: loading ? "not-allowed" : "pointer",
                  letterSpacing: "0.04em",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  opacity: loading ? 0.8 : 1,
                }}
                onMouseEnter={(e) =>
                  !loading && (e.currentTarget.style.background = "#a83808")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = T.accent)
                }
              >
                {loading ? <Spinner /> : null}
                {loading ? "Creating…" : "Create account →"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── NOTE CARD ────────────────────────────────────────── */
function NoteCard({ note, index, token, onDeleted, onShared }) {
  const [shareOpen, setShareOpen] = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [delConfirm, setDelConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(note.title);
  const [editContent, setEditContent] = useState(note.content);

  const delay = Math.min(index * 0.06, 0.4);

  async function doDelete() {
    setLoading(true);
    try {
      const r = await fetch(`${BASE_URL}/notes/${note.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (r.ok) {
        toast("Note deleted");
        onDeleted(note.id);
      } else toast("Delete failed", "error");
    } catch {
      toast("Network error", "error");
    }
    setLoading(false);
    setDelConfirm(false);
  }

  async function doShare(e) {
    e.preventDefault();
    if (!shareEmail) return;
    setLoading(true);
    try {
      const r = await fetch(`${BASE_URL}/notes/${note.id}/share`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ share_with_email: shareEmail }),
      });
      if (r.ok) {
        toast(`Shared with ${shareEmail}`);
        setShareEmail("");
        setShareOpen(false);
        onShared();
      } else {
        const d = await r.json();
        toast(d.detail || "Share failed", "error");
      }
    } catch {
      toast("Network error", "error");
    }
    setLoading(false);
  }

  async function doEdit(e) {
    e.preventDefault();
    if (!editTitle.trim()) return toast("Title required", "error");
    setLoading(true);
    try {
      const r = await fetch(`${BASE_URL}/notes/${note.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: editTitle, content: editContent }),
      });
      if (r.ok) {
        toast("Note updated");
        setEditOpen(false);
        onShared();
      } else toast("Update failed", "error");
    } catch {
      toast("Network error", "error");
    }
    setLoading(false);
  }

  const sharedChip = note.shared_users?.length > 0;

  return (
    <div className="note-card note-in" style={{ animationDelay: `${delay}s` }}>
      {/* Top row */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "0.75rem",
          marginBottom: "0.6rem",
        }}
      >
        <h3
          style={{
            fontFamily: "'Cormorant Garamond',serif",
            fontSize: "1.2rem",
            fontWeight: 600,
            color: T.ink,
            letterSpacing: "-0.01em",
            lineHeight: 1.25,
          }}
        >
          {note.title}
        </h3>
        <div
          className="note-actions"
          style={{ display: "flex", gap: "0.35rem", flexShrink: 0 }}
        >
          <button
            className="btn-icon"
            title="Edit"
            onClick={() => {
              setEditOpen((o) => !o);
              setShareOpen(false);
            }}
          >
            ✎
          </button>
          <button
            className="btn-icon"
            title="Share"
            onClick={() => {
              setShareOpen((o) => !o);
              setEditOpen(false);
            }}
          >
            ⤴
          </button>
          <button
            className="btn-icon danger"
            title="Delete"
            onClick={() => setDelConfirm(true)}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Content */}
      <p
        style={{
          fontSize: "0.85rem",
          color: T.muted,
          lineHeight: 1.7,
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          marginBottom: "0.9rem",
        }}
      >
        {note.content || <em>No content</em>}
      </p>

      {/* Meta */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          flexWrap: "wrap",
        }}
      >
        <span
          style={{
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "0.68rem",
            color: T.muted,
            letterSpacing: "0.03em",
          }}
        >
          #{note.id}
        </span>
        {sharedChip && (
          <span
            style={{
              fontSize: "0.68rem",
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              background: "rgba(200,72,10,0.08)",
              color: T.accent,
              padding: "2px 8px",
              borderRadius: 4,
            }}
          >
            Shared
          </span>
        )}
      </div>

      {/* EDIT DRAWER */}
      {editOpen && (
        <form
          className="share-drawer"
          onSubmit={doEdit}
          style={{
            marginTop: "1rem",
            paddingTop: "1rem",
            borderTop: `1px solid ${T.border}`,
          }}
        >
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            style={{
              width: "100%",
              padding: "0.6rem 0.85rem",
              fontSize: "0.875rem",
              background: T.subtle,
              border: `1.5px solid ${T.border}`,
              borderRadius: 8,
              color: T.ink,
              outline: "none",
              marginBottom: "0.6rem",
            }}
            onFocus={(e) => (e.target.style.borderColor = T.accent)}
            onBlur={(e) => (e.target.style.borderColor = T.border)}
          />
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={3}
            style={{
              width: "100%",
              padding: "0.6rem 0.85rem",
              fontSize: "0.875rem",
              background: T.subtle,
              border: `1.5px solid ${T.border}`,
              borderRadius: 8,
              color: T.ink,
              outline: "none",
              resize: "vertical",
              marginBottom: "0.6rem",
              lineHeight: 1.6,
            }}
            onFocus={(e) => (e.target.style.borderColor = T.accent)}
            onBlur={(e) => (e.target.style.borderColor = T.border)}
          />
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              justifyContent: "flex-end",
            }}
          >
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              style={{
                padding: "0.45rem 0.9rem",
                fontSize: "0.78rem",
                fontWeight: 500,
                background: "transparent",
                border: `1.5px solid ${T.border}`,
                borderRadius: 7,
                cursor: "pointer",
                color: T.muted,
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "0.45rem 0.9rem",
                fontSize: "0.78rem",
                fontWeight: 600,
                background: T.ink,
                color: "#fff",
                border: "none",
                borderRadius: 7,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {loading ? <Spinner size={12} /> : null} Save changes
            </button>
          </div>
        </form>
      )}

      {/* SHARE DRAWER */}
      {shareOpen && (
        <form
          className="share-drawer"
          onSubmit={doShare}
          style={{
            marginTop: "1rem",
            paddingTop: "1rem",
            borderTop: `1px solid ${T.border}`,
            display: "flex",
            gap: "0.6rem",
            alignItems: "center",
          }}
        >
          <input
            type="email"
            value={shareEmail}
            onChange={(e) => setShareEmail(e.target.value)}
            placeholder="colleague@example.com"
            style={{
              flex: 1,
              padding: "0.6rem 0.85rem",
              fontSize: "0.82rem",
              background: T.subtle,
              border: `1.5px solid ${T.border}`,
              borderRadius: 8,
              color: T.ink,
              outline: "none",
            }}
            onFocus={(e) => (e.target.style.borderColor = T.accent)}
            onBlur={(e) => (e.target.style.borderColor = T.border)}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "0.6rem 1rem",
              fontSize: "0.78rem",
              fontWeight: 600,
              background: T.accent,
              color: "#fff",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
              whiteSpace: "nowrap",
            }}
          >
            {loading ? <Spinner size={12} /> : "⤴"} Share
          </button>
          <button
            type="button"
            onClick={() => setShareOpen(false)}
            style={{
              padding: "0.6rem 0.7rem",
              fontSize: "0.78rem",
              background: "transparent",
              border: `1.5px solid ${T.border}`,
              borderRadius: 8,
              cursor: "pointer",
              color: T.muted,
            }}
          >
            ✕
          </button>
        </form>
      )}

      {/* DELETE CONFIRM */}
      {delConfirm && (
        <div
          className="share-drawer"
          style={{
            marginTop: "1rem",
            paddingTop: "1rem",
            borderTop: `1px solid ${T.border}`,
          }}
        >
          <p
            style={{
              fontSize: "0.82rem",
              color: T.muted,
              marginBottom: "0.75rem",
            }}
          >
            Delete this note permanently?
          </p>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              onClick={doDelete}
              disabled={loading}
              style={{
                padding: "0.45rem 1rem",
                fontSize: "0.78rem",
                fontWeight: 600,
                background: T.accent,
                color: "#fff",
                border: "none",
                borderRadius: 7,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {loading ? <Spinner size={12} /> : null} Yes, delete
            </button>
            <button
              onClick={() => setDelConfirm(false)}
              style={{
                padding: "0.45rem 0.9rem",
                fontSize: "0.78rem",
                background: "transparent",
                border: `1.5px solid ${T.border}`,
                borderRadius: 7,
                cursor: "pointer",
                color: T.muted,
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── CREATE NOTE PANEL ────────────────────────────────── */
function CreateNotePanel({ token, onCreated }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const titleRef = useRef(null);

  useEffect(() => {
    if (open) setTimeout(() => titleRef.current?.focus(), 60);
  }, [open]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return toast("Title is required", "error");
    setLoading(true);
    try {
      const r = await fetch(`${BASE_URL}/notes/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, content }),
      });
      if (r.ok) {
        toast("Note created!");
        setTitle("");
        setContent("");
        setOpen(false);
        onCreated();
      } else {
        const d = await r.json();
        toast(d.detail || "Failed", "error");
      }
    } catch {
      toast("Network error", "error");
    }
    setLoading(false);
  }

  return (
    <div
      style={{
        background: T.card,
        border: `1.5px solid ${T.border}`,
        borderRadius: 14,
        overflow: "hidden",
        marginBottom: "1.25rem",
        transition: "border-color 0.2s",
        ...(open ? { borderColor: T.borderMd } : {}),
      }}
    >
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          style={{
            width: "100%",
            padding: "1rem 1.25rem",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: T.muted,
            fontSize: "0.875rem",
            fontWeight: 400,
            transition: "background 0.18s",
            textAlign: "left",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = T.subtle)}
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "transparent")
          }
        >
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: 7,
              background: T.accentDim,
              color: T.accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.1rem",
              flexShrink: 0,
            }}
          >
            +
          </span>
          <span>Write a new note…</span>
        </button>
      ) : (
        <form
          className="fade-up"
          onSubmit={handleSubmit}
          style={{ padding: "1.25rem" }}
        >
          <input
            ref={titleRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            style={{
              width: "100%",
              padding: "0.7rem 0.9rem",
              fontSize: "1rem",
              fontFamily: "'Cormorant Garamond',serif",
              fontWeight: 600,
              background: T.subtle,
              border: `1.5px solid ${T.border}`,
              borderRadius: 9,
              color: T.ink,
              outline: "none",
              marginBottom: "0.7rem",
              letterSpacing: "-0.01em",
            }}
            onFocus={(e) => (e.target.style.borderColor = T.accent)}
            onBlur={(e) => (e.target.style.borderColor = T.border)}
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            rows={4}
            style={{
              width: "100%",
              padding: "0.7rem 0.9rem",
              fontSize: "0.875rem",
              background: T.subtle,
              border: `1.5px solid ${T.border}`,
              borderRadius: 9,
              color: T.ink,
              outline: "none",
              resize: "vertical",
              lineHeight: 1.7,
              marginBottom: "0.85rem",
            }}
            onFocus={(e) => (e.target.style.borderColor = T.accent)}
            onBlur={(e) => (e.target.style.borderColor = T.border)}
          />
          <div
            style={{
              display: "flex",
              gap: "0.6rem",
              justifyContent: "flex-end",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setTitle("");
                setContent("");
              }}
              style={{
                padding: "0.55rem 1rem",
                fontSize: "0.8rem",
                fontWeight: 500,
                background: "transparent",
                border: `1.5px solid ${T.border}`,
                borderRadius: 8,
                cursor: "pointer",
                color: T.muted,
              }}
            >
              Discard
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "0.55rem 1.25rem",
                fontSize: "0.8rem",
                fontWeight: 600,
                background: T.ink,
                color: "#fff",
                border: "none",
                borderRadius: 8,
                cursor: loading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: 7,
              }}
            >
              {loading ? <Spinner size={13} /> : null}
              {loading ? "Saving…" : "Save note"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/* ─── SKELETON LOADER ──────────────────────────────────── */
function SkeletonCard({ delay = 0 }) {
  return (
    <div
      style={{
        background: T.card,
        border: `1.5px solid ${T.border}`,
        borderRadius: 14,
        padding: "1.4rem 1.5rem",
        animationDelay: `${delay}s`,
      }}
      className="fade-in"
    >
      <div
        className="skeleton"
        style={{ height: 18, width: "55%", marginBottom: 12 }}
      />
      <div
        className="skeleton"
        style={{ height: 12, width: "90%", marginBottom: 7 }}
      />
      <div
        className="skeleton"
        style={{ height: 12, width: "75%", marginBottom: 7 }}
      />
      <div
        className="skeleton"
        style={{ height: 12, width: "60%", marginBottom: 14 }}
      />
      <div className="skeleton" style={{ height: 10, width: "20%" }} />
    </div>
  );
}

/* ─── DASHBOARD SCREEN ─────────────────────────────────── */
function DashboardScreen({ token, email, onLogout }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const searchTimer = useRef(null);

  const fetchNotes = useCallback(
    async (q = "") => {
      setLoading(true);
      try {
        const url = q
          ? `${BASE_URL}/notes/search/?q=${encodeURIComponent(q)}`
          : `${BASE_URL}/notes/`;
        const r = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (r.ok) setNotes(await r.json());
        else if (r.status === 401) {
          toast("Session expired", "error");
          onLogout();
        }
      } catch {
        toast("Network error", "error");
      }
      setLoading(false);
    },
    [token, onLogout],
  );

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  function handleSearch(val) {
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchNotes(val), 380);
  }

  const initials = email.slice(0, 2).toUpperCase();
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const filtered =
    filter === "all"
      ? notes
      : filter === "shared"
        ? notes.filter((n) => n.shared_users?.length > 0)
        : notes;
  const totalShared = notes.filter((n) => n.shared_users?.length > 0).length;

  return (
    <div
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      {/* NAV */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0.9rem 2.5rem",
          background: T.ink,
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
        className="fade-in"
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 30,
              height: 30,
              background: T.accent,
              borderRadius: 7,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Cormorant Garamond',serif",
              fontSize: 16,
              fontWeight: 600,
              color: "#fff",
            }}
          >
            N
          </div>
          <span
            style={{
              fontFamily: "'Cormorant Garamond',serif",
              fontSize: 18,
              fontWeight: 500,
              color: "#fff",
              letterSpacing: "-0.01em",
            }}
          >
            notecraft
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: "rgba(200,72,10,0.25)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.7rem",
                fontWeight: 600,
                color: T.accent,
              }}
            >
              {initials}
            </div>
            <span
              style={{
                fontSize: "0.8rem",
                color: "rgba(255,255,255,0.5)",
                fontWeight: 400,
                maxWidth: 180,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {email}
            </span>
          </div>
          <button
            onClick={onLogout}
            style={{
              padding: "0.45rem 0.9rem",
              fontSize: "0.75rem",
              fontWeight: 500,
              letterSpacing: "0.03em",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 6,
              color: "rgba(255,255,255,0.55)",
              cursor: "pointer",
              transition: "all 0.18s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.1)";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.05)";
              e.currentTarget.style.color = "rgba(255,255,255,0.55)";
            }}
          >
            Sign out
          </button>
        </div>
      </nav>

      {/* BODY */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "260px 1fr",
          gap: "2rem",
          maxWidth: 1160,
          width: "100%",
          margin: "0 auto",
          padding: "2.5rem",
        }}
      >
        {/* SIDEBAR */}
        <aside>
          {/* Stats */}
          <div
            className="fade-up stagger-1"
            style={{
              background: T.ink,
              borderRadius: 16,
              padding: "1.4rem",
              marginBottom: "1.25rem",
            }}
          >
            <p
              style={{
                fontSize: "0.62rem",
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.28)",
                marginBottom: "1.1rem",
              }}
            >
              Workspace
            </p>
            {[
              { label: "Total notes", val: notes.length },
              { label: "Shared notes", val: totalShared, accent: true },
            ].map(({ label, val, accent }) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0.55rem 0",
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <span
                  style={{
                    fontSize: "0.78rem",
                    color: "rgba(255,255,255,0.45)",
                  }}
                >
                  {label}
                </span>
                <span
                  style={{
                    fontFamily: "'Cormorant Garamond',serif",
                    fontSize: "1.6rem",
                    fontWeight: 600,
                    color: accent ? T.accent : "#fff",
                    lineHeight: 1,
                  }}
                >
                  {val}
                </span>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="fade-up stagger-2">
            <p
              style={{
                fontSize: "0.62rem",
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: T.muted,
                marginBottom: "0.65rem",
              }}
            >
              Filter
            </p>
            {[
              { key: "all", label: "All notes", count: notes.length },
              { key: "shared", label: "Shared", count: totalShared },
            ].map(({ key, label, count }) => (
              <button
                key={key}
                className={`filter-chip ${filter === key ? "active" : ""}`}
                onClick={() => setFilter(key)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  marginBottom: "0.4rem",
                  textAlign: "left",
                }}
              >
                <span>{label}</span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: "0.68rem",
                    opacity: 0.65,
                  }}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>
        </aside>

        {/* MAIN */}
        <main>
          <div
            className="fade-up"
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              marginBottom: "1.5rem",
            }}
          >
            <h1
              style={{
                fontFamily: "'Cormorant Garamond',serif",
                fontSize: "2.2rem",
                fontWeight: 400,
                fontStyle: "italic",
                letterSpacing: "-0.025em",
              }}
            >
              Your notes
            </h1>
            <span
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: "0.7rem",
                color: T.muted,
                fontWeight: 300,
              }}
            >
              {today}
            </span>
          </div>

          {/* Search */}
          <div
            className="fade-up stagger-1"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              background: T.card,
              border: `1.5px solid ${T.border}`,
              borderRadius: 10,
              padding: "0.65rem 1rem",
              marginBottom: "1.25rem",
              transition: "border-color 0.2s, box-shadow 0.2s",
            }}
            onFocusCapture={(e) => {
              e.currentTarget.style.borderColor = T.accent;
              e.currentTarget.style.boxShadow = `0 0 0 3px ${T.accentDim}`;
            }}
            onBlurCapture={(e) => {
              e.currentTarget.style.borderColor = T.border;
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <span style={{ color: T.muted, fontSize: "1rem", flexShrink: 0 }}>
              ⌕
            </span>
            <input
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search notes by title or content…"
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                background: "transparent",
                fontSize: "0.875rem",
                color: T.ink,
                fontFamily: "'Outfit',sans-serif",
              }}
            />
            {search && (
              <button
                onClick={() => handleSearch("")}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: T.muted,
                  fontSize: "0.9rem",
                  padding: "0 4px",
                }}
              >
                ✕
              </button>
            )}
          </div>

          {/* Create */}
          <div className="fade-up stagger-2">
            <CreateNotePanel token={token} onCreated={fetchNotes} />
          </div>

          {/* Notes grid */}
          {loading ? (
            <div style={{ display: "grid", gap: "0.85rem" }}>
              {[0, 1, 2].map((i) => (
                <SkeletonCard key={i} delay={i * 0.08} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="fade-in"
              style={{ textAlign: "center", padding: "4rem 1rem" }}
            >
              <div
                style={{
                  fontFamily: "'Cormorant Garamond',serif",
                  fontSize: "3rem",
                  fontStyle: "italic",
                  color: T.border,
                  marginBottom: "0.75rem",
                }}
              >
                ∅
              </div>
              <p
                style={{
                  fontSize: "0.875rem",
                  color: T.muted,
                  lineHeight: 1.7,
                }}
              >
                {search
                  ? `No notes match "${search}"`
                  : "No notes yet. Write your first one above."}
              </p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "0.85rem" }}>
              {filtered.map((note, i) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  index={i}
                  token={token}
                  onDeleted={(id) => {
                    setNotes((n) => n.filter((x) => x.id !== id));
                  }}
                  onShared={fetchNotes}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

/* ─── ROOT APP ─────────────────────────────────────────── */
export default function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem("nc_token") || null,
  );
  const [email, setEmail] = useState(
    () => localStorage.getItem("nc_email") || "",
  );

  function handleLogin(tok, em) {
    setToken(tok);
    setEmail(em);
    localStorage.setItem("nc_token", tok);
    localStorage.setItem("nc_email", em);
    toast(`Welcome back, ${em.split("@")[0]}!`);
  }

  function handleLogout() {
    setToken(null);
    setEmail("");
    localStorage.removeItem("nc_token");
    localStorage.removeItem("nc_email");
  }

  return (
    <>
      <GlobalStyle />
      {!token ? (
        <AuthScreen onLogin={handleLogin} />
      ) : (
        <DashboardScreen token={token} email={email} onLogout={handleLogout} />
      )}
      <Toasts />
    </>
  );
}
