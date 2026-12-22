import express from "express";
import { MongoClient } from "mongodb";
import { randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { people, seed } from "./demo.js";
import { check, field, profile, project } from "./validation.js";
import { transition } from "./workflow.js";

const derive = promisify(scrypt);
const demo = process.env.DEMO !== "false";
const client = new MongoClient(
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  { serverSelectionTimeoutMS: 4000 },
);
const db = client.db(demo ? "repo_rescue_demo" : "repo_rescue");
const users = db.collection("users"),
  projects = db.collection("projects"),
  sessions = db.collection("sessions");
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));
app.use("/api", async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (req.method !== "GET")
    check(req.is("application/json"), "Send JSON.", 415);
  const token = req.headers.cookie?.match(/(?:^|;\s*)rescue=([\da-f-]+)/)?.[1];
  const session =
    token &&
    (await sessions.findOne({ _id: token, expires: { $gt: new Date() } }));
  req.uid = session?.user;
  req.token = token;
  req.body ??= {};
  if (!req.uid && !["/state", "/session", "/register"].includes(req.path))
    check(false, "Sign in first.", 401);
  next();
});
async function signIn(req, res, user) {
  if (req.token) await sessions.deleteOne({ _id: req.token });
  if (user) {
    const maxAge = 7 * 86400000;
    const id = randomUUID();
    await sessions.insertOne({
      _id: id,
      user,
      expires: new Date(Date.now() + maxAge),
    });
    res.cookie("rescue", id, { httpOnly: true, sameSite: "strict", maxAge });
  } else res.clearCookie("rescue");
  res.sendStatus(204);
}
function credentials(body) {
  const email = field(body.email, "Email", 180).toLowerCase();
  check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Enter a valid email.");
  check(
    typeof body.password === "string" &&
      body.password.length >= 8 &&
      body.password.length <= 128,
    "Use 8–128 characters for your password.",
  );
  return email;
}
app.post("/api/register", async (req, res) => {
  const email = credentials(req.body);
  const salt = randomUUID();
  const hash = (await derive(req.body.password, salt, 64)).toString("hex");
  const user = {
    _id: randomUUID(),
    email,
    salt,
    hash,
    saved: [],
    ...profile(req.body),
  };
  await users.insertOne(user);
  await signIn(req, res, user._id);
});
app.post("/api/session", async (req, res) => {
  if (req.body.logout === true) return signIn(req, res, null);
  if (demo && people.some((p) => p._id === req.body.demo))
    return signIn(req, res, req.body.demo);
  const email = credentials(req.body);
  const u = await users.findOne({ email });
  check(
    u &&
      timingSafeEqual(
        await derive(req.body.password, u.salt, 64),
        Buffer.from(u.hash, "hex"),
      ),
    "Invalid email or password.",
    401,
  );
  await signIn(req, res, u._id);
});
app.get("/api/state", async (req, res) => {
  const uid = req.uid;
  const profiles = await users
    .find({}, { projection: { name: 1, bio: 1, skills: 1, demo: 1 } })
    .toArray();
  const saved = uid
    ? (await users.findOne({ _id: uid }, { projection: { saved: 1 } })).saved
    : [];
  const list = await projects.find().sort({ date: -1 }).toArray();
  for (const p of list)
    if (p.owner !== uid) p.requests = p.requests.filter((r) => r.user === uid);
  res.json({ uid, profiles, saved, list, demo });
});
app.post("/api/profile", async (req, res) => {
  await users.updateOne({ _id: req.uid }, { $set: profile(req.body) });
  res.sendStatus(204);
});
app.post("/api/projects", async (req, res) => {
  const data = project(req.body);
  await projects.insertOne({
    ...data,
    _id: randomUUID(),
    owner: req.uid,
    date: new Date(),
    lead: null,
    members: [],
    requests: [],
    updates: [],
    icon: Math.floor(Math.random() * 8),
  });
  res.sendStatus(201);
});
app.post("/api/projects/:id/:action", async (req, res) => {
  const { id, action } = req.params;
  const p = await projects.findOne({ _id: id });
  check(p, "Project not found.", 404);
  if (action === "save") {
    check(typeof req.body.save === "boolean", "Specify bookmark state.");
    await users.updateOne(
      { _id: req.uid },
      { [req.body.save ? "$addToSet" : "$pull"]: { saved: id } },
    );
  } else {
    // Reject a stale write if two approvals read the same revision.
    const revision = p.revision ?? null;
    transition(p, req.uid, action, req.body);
    p.revision = (revision ?? 0) + 1;
    const result = await projects.replaceOne({ _id: id, revision }, p);
    check(
      result.matchedCount,
      "Project changed. Refresh and review it again.",
      409,
    );
  }
  res.sendStatus(204);
});
app.use("/api", (req, res) =>
  res.status(404).json({ error: "Unknown endpoint." }),
);
app.use(express.static("dist"));
app.use((err, req, res, next) => {
  if (err.code === 11000)
    return res
      .status(409)
      .json({ error: "That email or repository is already registered." });
  if (err.public) return res.status(err.status).json({ error: err.message });
  console.error(err.name);
  res
    .status(err.status || 500)
    .json({
      error: err.status
        ? "Invalid request."
        : "Unable to finish. Check MongoDB and try again.",
    });
});
try {
  await users.createIndex({ email: 1 }, { unique: true, sparse: true });
  await sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  await projects.createIndex(
    { repo: 1 },
    {
      unique: true,
      partialFilterExpression: { repo: { $gt: "" } },
      collation: { locale: "en", strength: 2 },
    },
  );
  if (demo) await seed(users, projects);
  const port = Number(process.env.PORT || 3000);
  app.listen(port, "127.0.0.1", () =>
    console.log("Open http://127.0.0.1:" + port),
  );
} catch (e) {
  console.error(
    "Startup failed. Check MongoDB and MONGODB_URI.",
    e.name,
    e.code,
  );
  await client.close();
  process.exitCode = 1;
}
