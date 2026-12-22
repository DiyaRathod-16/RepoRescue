import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Plus,
  Search,
  Compass,
  LayoutGrid,
  Trophy,
  Bookmark,
  ChevronDown,
  ArrowUpDown,
  RefreshCw,
} from "lucide-react";

import Modal from "./Forms";
import { Card, Avatar, categories, match } from "./common";
import "./style.css";

async function api(path, body) {
  const res = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  if (!res.ok) throw Error((await res.json()).error || "Please try again.");
  if (!body) return res.json();
}
function App() {
  const [state, set] = useState(null),
    [modal, show] = useState(null),
    [busy, lock] = useState(false),
    [error, warn] = useState("");
  const [page, go] = useState("Discover"),
    [q, search] = useState(""),
    [cat, category] = useState(""),
    [sort, order] = useState("Newest");
  const [tab, pick] = useState("My projects"),
    [notice, notify] = useState("");
  function navigate(next) {
    go(next);
    search("");
    category("");
    order("Newest");
    pick("My projects");
    warn("");
  }
  function open(type, p) {
    warn("");
    show({ type, id: p?._id });
  }
  async function act(path, body, close = true) {
    lock(true);
    warn("");
    try {
      if (path) await api(path, body);
      const data = await api("state");
      set(data);
      if (close) show(null);
      if (path === "projects") navigate("Workspace");
      if (path === "register" || path === "session") navigate("Discover");
      if (path)
        notify(
          path.endsWith("/request")
            ? "Request sent to the owner"
            : path.endsWith("/save")
              ? body.save
                ? "Project saved"
                : "Bookmark removed"
              : path === "session"
                ? "Account updated"
                : "Changes saved",
        );
    } catch (e) {
      warn(e.message);
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    act();
  }, []);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => notify(""), 2400);
      return () => clearTimeout(t);
    }
  }, [notice]);
  if (!state)
    return (
      <main className="empty">
        {error || "Opening RepoRescue…"}
        {error && <button onClick={() => act()}>Retry</button>}
      </main>
    );
  const users = Object.fromEntries(state.profiles.map((u) => [u._id, u]));
  const me = users[state.uid];
  const ctx = { state, me, users, open, act, busy, error };
  const workspace = page === "Workspace",
    discover = page === "Discover";
  const counts = state.list.reduce(
    (n, p) =>
      n +
      (p.owner === state.uid
        ? p.requests.filter((r) => r.state === "pending").length
        : 0),
    0,
  );
  const rows = state.list.filter((p) => {
    if (discover) return p.progress < 100;
    if (page === "Revived") return p.progress === 100;
    if (page === "Saved") return state.saved.includes(p._id);
    if (tab === "Incoming")
      return (
        p.owner === state.uid && p.requests.some((r) => r.state === "pending")
      );
    if (tab === "Sent") return p.requests.some((r) => r.user === state.uid);
    return (
      p.owner === state.uid ||
      p.lead === state.uid ||
      p.members.includes(state.uid)
    );
  });
  const result = rows.filter(
    (p) =>
      (!cat || p.category === cat) &&
      [p.title, p.description, ...p.skills]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  if (sort === "Best match") result.sort((a, b) => match(b, me) - match(a, me));
  if (sort === "Most complete") result.sort((a, b) => b.progress - a.progress);
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="brand" onClick={() => navigate("Discover")}>
            <span className="ring" aria-hidden="true" />
            RepoRescue
          </button>
          <nav>
            {[
              ["Discover", Compass],
              ["Workspace", LayoutGrid],
              ["Saved", Bookmark],
              ["Revived", Trophy],
            ].map(([name, Icon]) => (
              <button
                key={name}
                className={page === name ? "selected" : ""}
                onClick={() =>
                  !me && ["Workspace", "Saved"].includes(name)
                    ? open("account")
                    : navigate(name)
                }
              >
                <Icon />
                {name}
                {name === "Workspace" && counts > 0 && <b>{counts}</b>}
              </button>
            ))}
          </nav>
          <div className="row">
            <button
              className="primary"
              onClick={() => open(me ? "publish" : "account")}
            >
              <Plus />
              List project
            </button>
            <button
              className="account"
              aria-label="Account and demo profiles"
              onClick={() => open("account")}
            >
              {me ? (
                <>
                  <Avatar person={me} />
                  <ChevronDown />
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {discover ? (
          <section className="hero">
            <div className="copy">
              <h1>
                Give good code
                <br />a second life.
              </h1>
              <p>Discover unfinished projects and help bring them back.</p>
            </div>
            <div className="toolbox" aria-hidden="true" />
          </section>
        ) : (
          <section className="heading">
            <h1>
              {page === "Revived"
                ? "Hall of revivals"
                : page === "Saved"
                  ? "Saved projects"
                  : "My workspace"}
            </h1>
            <p>
              {page === "Revived"
                ? "Completed projects and the developers who brought them back."
                : page === "Saved"
                  ? "Your bookmarked projects."
                  : "Manage your projects and adoption requests."}
            </p>
          </section>
        )}
        {workspace && (
          <div className="row tabs">
            {["My projects", "Incoming", "Sent"].map((t) => (
              <button
                key={t}
                className={tab === t ? "selected" : ""}
                onClick={() => {
                  pick(t);
                  search("");
                  category("");
                }}
              >
                {t}
                {t === "Incoming" ? " (" + counts + ")" : ""}
              </button>
            ))}
          </div>
        )}
        <div className="tools">
          <h2>
            {discover ? "Explore projects" : workspace ? tab : "Projects"}{" "}
            <em>{result.length}</em>
          </h2>
          <label className="search">
            <Search />
            <input
              aria-label="Search projects"
              type="search"
              placeholder="Search projects or skills…"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <select
            aria-label="Category"
            value={cat}
            onChange={(e) => category(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <label className="sort">
            <ArrowUpDown />
            <select
              aria-label="Sort"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              <option>Newest</option>
              {me && <option>Best match</option>}
              <option>Most complete</option>
            </select>
          </label>
          {workspace && (
            <button
              className="icon"
              aria-label="Refresh"
              onClick={() => act()}
              disabled={busy}
            >
              <RefreshCw />
            </button>
          )}
        </div>
        {error && !modal && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <section className="grid">
          {result.map((p) => (
            <div key={p._id}>
              {workspace && tab === "Sent" && (
                <p className="sent">
                  Request ·{" "}
                  {p.requests.filter((r) => r.user === state.uid).at(-1).state}
                </p>
              )}
              <Card ctx={ctx} p={p} />
            </div>
          ))}
        </section>
        {!result.length && (
          <div className="empty">
            {q || cat ? (
              <>
                <h3>No projects match these filters.</h3>
                <button
                  className="link"
                  onClick={() => {
                    search("");
                    category("");
                  }}
                >
                  Clear filters
                </button>
              </>
            ) : (
              <>
                <h3>Nothing here yet.</h3>
                <button className="link" onClick={() => navigate("Discover")}>
                  Explore projects
                </button>
              </>
            )}
          </div>
        )}
        <footer>
          RepoRescue{" "}
          {state.demo ? "· Local demo with fictional sample projects" : ""}
        </footer>
      </main>
      {modal && (
        <Modal
          key={modal.type}
          ctx={ctx}
          modal={modal}
          close={() => {
            if (!busy) {
              show(null);
              warn("");
            }
          }}
        />
      )}
      {notice && !modal && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
