import { check, field } from "./validation.js";

// All changes to one project's requests, team and timeline are saved together.
export function transition(p, user, action, data) {
  const date = new Date();
  const owner = user === p.owner;
  const team = owner || p.lead === user || p.members.includes(user);
  check(p.progress < 100, "This project is already revived.", 409);
  if (action === "request") {
    check(!team, "You are already on this project.", 409);
    const kind = data.kind;
    check(kind === "adopt" || kind === "join", "Invalid request type.");
    check(kind !== "adopt" || !p.lead, "This project already has a lead.", 409);
    check(
      !p.requests.some((r) => r.state === "pending" && r.user === user),
      "You already have a pending request.",
      409,
    );
    p.requests.push({
      user,
      kind,
      message: field(data.message, "Message", 400),
      state: "pending",
      date,
    });
  } else if (action === "decision") {
    check(owner, "Only the project owner can review requests.", 403);
    const request = p.requests.find(
      (r) => r.user === data.user && r.state === "pending",
    );
    check(request, "This request is no longer pending.", 409);
    check(typeof data.approve === "boolean", "Choose approve or decline.");
    request.state = data.approve ? "approved" : "declined";
    if (data.approve && request.kind === "adopt") {
      check(!p.lead, "A lead has already been assigned.", 409);
      p.lead = request.user;
      for (const other of p.requests)
        if (other.kind === "adopt" && other.state === "pending")
          other.state = "closed";
    } else if (data.approve) p.members.push(request.user);
  } else if (action === "update") {
    check(team, "Join this project before posting progress.", 403);
    const progress = data.progress;
    check(
      Number.isInteger(progress) && progress >= p.progress && progress <= 100,
      "Progress must be a whole number from " + p.progress + " to 100.",
    );
    if (progress === 100) {
      check(
        owner || user === p.lead,
        "Only the owner or lead can complete the project.",
        403,
      );
      for (const r of p.requests) if (r.state === "pending") r.state = "closed";
    }
    p.progress = progress;
    p.updates.unshift({
      user,
      note: field(data.note, "Update", 500),
      progress,
      date,
    });
  } else check(false, "Unknown action.", 404);
  return p;
}
