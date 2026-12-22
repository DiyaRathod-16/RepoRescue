import React, { useState } from "react";
import { ArrowRight, ExternalLink, X } from "lucide-react";
import {
  Avatar,
  Mark,
  Progress,
  Tags,
  match,
  status,
  categories,
} from "./common";

function Field({
  label,
  name,
  type = "text",
  value = "",
  max = 100,
  optional = false,
  min,
}) {
  const props = {
    name,
    defaultValue: value,
    required: !optional,
    maxLength: max,
  };
  return (
    <label>
      {label}
      {type === "area" ? (
        <textarea {...props} rows={3} />
      ) : (
        <input
          {...props}
          type={type}
          min={min}
          max={type === "number" ? max : undefined}
        />
      )}
    </label>
  );
}
function Form({ ctx, path, children, submit, extra = {}, close = true }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget));
        if (data.skills)
          data.skills = data.skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        if ("progress" in data) data.progress = Number(data.progress);
        ctx.act(path, { ...data, ...extra }, close);
      }}
    >
      {children}
      <button className="primary" disabled={ctx.busy}>
        {ctx.busy ? "Saving…" : submit}
        <ArrowRight />
      </button>
    </form>
  );
}
function ProfileFields({ me }) {
  return (
    <>
      <Field label="Display name" name="name" value={me?.name} max={45} />
      <Field
        label="Bio (optional)"
        type="area"
        name="bio"
        value={me?.bio}
        max={220}
        optional
      />
      <Field
        label="Skills (comma-separated, up to 10)"
        name="skills"
        value={me?.skills.join(", ")}
        max={320}
      />
    </>
  );
}
function Account({ ctx }) {
  const { state, me, act, busy } = ctx;
  const [register, set] = useState(false);
  return (
    <>
      {me ? (
        <>
          <h2>My profile</h2>
          <Form ctx={ctx} path="profile" submit="Save profile">
            <ProfileFields me={me} />
          </Form>
          <button
            className="link"
            disabled={busy}
            onClick={() => act("session", { logout: true })}
          >
            Sign out
          </button>
        </>
      ) : (
        <>
          <h2>{register ? "Create an account" : "Sign in"}</h2>
          <Form
            key={register}
            ctx={ctx}
            path={register ? "register" : "session"}
            submit={register ? "Create account" : "Sign in"}
          >
            {register && <ProfileFields />}
            <Field label="Email" type="email" name="email" max={180} />
            <Field
              label="Password (8–128 characters)"
              type="password"
              name="password"
              max={128}
            />
          </Form>
          <button className="link" onClick={() => set(!register)}>
            {register ? "Sign in instead" : "Create an account"}
          </button>
        </>
      )}
      {state.demo && (
        <>
          <hr />
          <h3>Try a demo profile</h3>
          <p>
            Switch roles to explore requests and approvals. Demo profiles are
            shared locally.
          </p>
          {state.profiles
            .filter((u) => u.demo)
            .map((u) => (
              <button
                className="person"
                key={u._id}
                disabled={busy || me?._id === u._id}
                onClick={() => act("session", { demo: u._id })}
              >
                <Avatar person={u} />
                {u.name} {me?._id === u._id ? "· Current" : ""}
                <ArrowRight />
              </button>
            ))}
        </>
      )}
    </>
  );
}
function Publish({ ctx }) {
  return (
    <>
      <h2>List a project</h2>
      <p>
        Share a repository you maintain and describe what someone can help
        finish.
      </p>
      <Form ctx={ctx} path="projects" submit="Publish project">
        <Field label="Project name" name="title" max={60} />
        <Field label="GitHub repository URL" type="url" name="repo" max={200} />
        <label>
          Category
          <select name="category">
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <Field
          label="What does it do?"
          name="description"
          type="area"
          max={450}
        />
        <Field
          label="Where did you get stuck?"
          name="blocker"
          type="area"
          max={300}
        />
        <Field
          label="Skills needed (comma-separated)"
          name="skills"
          max={320}
        />
        <Field
          label="Completion (%)"
          name="progress"
          type="number"
          value={0}
          min={0}
          max={99}
        />
      </Form>
    </>
  );
}
function Detail({ p, ctx }) {
  const { me, users, open, act, busy } = ctx;
  const id = me?._id,
    owner = p.owner === id,
    lead = p.lead === id,
    team = owner || lead || p.members.includes(id);
  const path = "projects/" + p._id + "/";
  const pending = p.requests.filter((r) => r.state === "pending");
  const last = p.requests.filter((r) => r.user === id).at(-1);
  function person(uid) {
    const u = users[uid];
    return (
      <details key={uid}>
        <summary>
          {u.name} ·{" "}
          {uid === p.owner
            ? "Owner"
            : uid === p.lead
              ? "Revival lead"
              : "Contributor"}
        </summary>
        <p>{u.bio}</p>
        <Tags skills={u.skills} />
      </details>
    );
  }
  return (
    <>
      <div className="row">
        <Mark p={p} />
        <div>
          <h2>{p.title}</h2>
          <small>
            {status(p)} · {p.category}
          </small>
        </div>
      </div>
      <p>{p.description}</p>
      <Tags skills={p.skills} />
      {me && (
        <p>
          <b>{match(p, me)}% skill match</b> based on your listed skills.
        </p>
      )}
      <Progress p={p} />
      {p.repo ? (
        <a href={p.repo} target="_blank" rel="noreferrer">
          View repository <ExternalLink />
        </a>
      ) : (
        <small>Fictional demo project</small>
      )}
      <h3>{p.progress === 100 ? "Original challenge" : "What needs work"}</h3>
      <p>{p.blocker}</p>
      <h3>Project team</h3>
      {[p.owner, p.lead, ...p.members].filter(Boolean).map(person)}
      {p.progress < 100 && (
        <>
          {!me ? (
            <button className="primary" onClick={() => open("account")}>
              Sign in to participate
            </button>
          ) : (
            !team && (
              <>
                {last && (
                  <p>
                    Your latest request is <b>{last.state}</b>.
                  </p>
                )}
                {last?.state !== "pending" && (
                  <Form ctx={ctx} path={path + "request"} submit="Send request">
                    <label>
                      How would you like to help?
                      <select name="kind">
                        {!p.lead && (
                          <option value="adopt">Adopt as revival lead</option>
                        )}
                        <option value="join">Join as a contributor</option>
                      </select>
                    </label>
                    <Field
                      label="Your plan"
                      name="message"
                      type="area"
                      max={400}
                    />
                    <small>
                      Approval grants an in-app role only. Repository access
                      stays with the owner.
                    </small>
                  </Form>
                )}
              </>
            )
          )}
          {owner && (
            <>
              <hr />
              <h3>Incoming requests ({pending.length})</h3>
              {pending.map((r) => (
                <div key={r.user} className="box">
                  <b>
                    {users[r.user].name} ·{" "}
                    {r.kind === "join" ? "Collaborate" : "Adopt"}
                  </b>
                  <p>{users[r.user].bio}</p>
                  <Tags skills={users[r.user].skills} />
                  <p>{r.message}</p>
                  <div className="row">
                    {[true, false].map((approve) => (
                      <button
                        key={String(approve)}
                        className={approve ? "primary" : "outline"}
                        disabled={busy}
                        onClick={() =>
                          act(
                            path + "decision",
                            { approve, user: r.user },
                            false,
                          )
                        }
                      >
                        {approve ? "Approve" : "Decline"}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
          {team && (
            <>
              <hr />
              <h3>Log progress</h3>
              <Form ctx={ctx} path={path + "update"} submit="Post update">
                <Field
                  label="What changed?"
                  name="note"
                  max={500}
                  type="area"
                />
                <Field
                  label="Completion (%)"
                  name="progress"
                  type="number"
                  value={p.progress}
                  min={p.progress}
                  max={owner || lead ? 100 : 99}
                />
                <small>
                  The owner or lead can post 100% to close requests and move
                  this project to Revived.
                </small>
              </Form>
            </>
          )}
        </>
      )}
      {p.updates.length > 0 && (
        <>
          <h3>Revival history</h3>
          {p.updates.map((u, i) => (
            <div className="box" key={i}>
              <b>
                {u.progress}% · {users[u.user].name}
              </b>
              <small>{new Date(u.date).toLocaleDateString()}</small>
              <p>{u.note}</p>
            </div>
          ))}
        </>
      )}
    </>
  );
}
export default function Modal({ ctx, modal, close }) {
  const ref = React.useRef();
  React.useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-label="Project and account actions"
    >
      <button className="icon exit" aria-label="Close" onClick={close}>
        <X />
      </button>
      {modal.type === "account" ? (
        <Account ctx={ctx} />
      ) : modal.type === "publish" ? (
        <Publish ctx={ctx} />
      ) : (
        <Detail p={ctx.state.list.find((p) => p._id === modal.id)} ctx={ctx} />
      )}
      {ctx.error && (
        <div className="error" role="alert">
          {ctx.error}
        </div>
      )}
    </dialog>
  );
}
