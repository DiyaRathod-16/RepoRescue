import React from "react";
import {
  AudioLines,
  Leaf,
  Layers,
  Blocks,
  Database,
  Sunrise,
  Map,
  Haze,
  Bookmark,
  BookmarkCheck,
  Sparkles,
} from "lucide-react";
export const categories = [
  "Developer tools",
  "Productivity",
  "Design",
  "Community",
  "Education",
  "Other",
];
export function match(p, me) {
  const mine = me?.skills.map((x) => x.toLowerCase()) || [];
  return Math.round(
    (100 * p.skills.filter((s) => mine.includes(s.toLowerCase())).length) /
      p.skills.length,
  );
}
export function status(p) {
  return p.progress === 100
    ? "Revived"
    : p.lead
      ? "In revival"
      : "Open to adopt";
}
export function Mark({ p }) {
  const Icon = [AudioLines, Leaf, Layers, Blocks, Database, Sunrise, Map, Haze][
    p.icon
  ];
  return (
    <div className={"mark c" + p.icon}>
      <Icon size={26} />
    </div>
  );
}
export function Avatar({ person }) {
  return (
    <span className="avatar">
      {person.name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}
export function Tags({ skills, limit = 10 }) {
  return (
    <div className="tags">
      {skills.slice(0, limit).map((s) => (
        <span key={s}>{s}</span>
      ))}
      {skills.length > limit && <span>+{skills.length - limit}</span>}
    </div>
  );
}
export function Progress({ p }) {
  return (
    <div className="progress">
      <div className="between">
        <b>{p.progress}% complete</b>
      </div>
      <div className="track">
        <div style={{ width: p.progress + "%" }} />
      </div>
    </div>
  );
}
export function Card({ p, ctx }) {
  const { me, open, state, act, busy } = ctx;
  const saved = state.saved.includes(p._id);
  const Save = saved ? BookmarkCheck : Bookmark;
  return (
    <article>
      <div className="row">
        <Mark p={p} />
        <div className="grow">
          <button className="title" onClick={() => open("detail", p)}>
            {p.title}
          </button>
          <small>{p.category}</small>
        </div>
        <button
          className={"icon " + (saved ? "active" : "")}
          aria-label={(saved ? "Unsave " : "Save ") + p.title}
          disabled={busy}
          onClick={() =>
            me
              ? act("projects/" + p._id + "/save", { save: !saved }, false)
              : open("account")
          }
        >
          <Save />
        </button>
      </div>
      <p className="summary">{p.description}</p>
      <Tags skills={p.skills} limit={3} />

      <div className="between metadata">
        <Progress p={p} />
        {me && me._id !== p.owner ? (
          <span className="badge">
            <Sparkles />
            {match(p, me)}% match
          </span>
        ) : (
          <span className="badge">{status(p)}</span>
        )}
      </div>
      <button className="primary view" onClick={() => open("detail", p)}>
        View project
      </button>
    </article>
  );
}
