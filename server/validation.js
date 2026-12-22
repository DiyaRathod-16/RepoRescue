export function check(condition, message, status = 400) {
  if (!condition)
    throw Object.assign(new Error(message), { status, public: true });
}
export function field(value, label, max, min = 1) {
  check(
    typeof value === "string" &&
      value.trim().length >= min &&
      value.trim().length <= max,
    label + " must contain " + min + "–" + max + " characters.",
  );
  return value.trim();
}
function tags(values) {
  check(
    Array.isArray(values) && values.length > 0 && values.length <= 10,
    "Choose 1–10 skills.",
  );
  return [
    ...new Map(
      values.map((v) => {
        const tag = field(v, "Skill", 30);
        return [tag.toLowerCase(), tag];
      }),
    ).values(),
  ];
}
export function profile(body) {
  return {
    name: field(body.name, "Name", 45),
    bio: field(body.bio, "Bio", 220, 0),
    skills: tags(body.skills),
  };
}
export function project(body) {
  const repo = field(body.repo, "Repository URL", 200);
  check(
    /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(repo) &&
      !repo.includes("/..") &&
      !repo.includes("/./"),
    "Enter a GitHub repository URL with owner and project.",
  );
  check(
    [
      "Developer tools",
      "Productivity",
      "Design",
      "Community",
      "Education",
      "Other",
    ].includes(body.category),
    "Select a category.",
  );
  check(
    Number.isInteger(body.progress) &&
      body.progress >= 0 &&
      body.progress < 100,
    "Initial progress must be 0–99%.",
  );
  return {
    title: field(body.title, "Project name", 60),
    category: body.category,
    repo: repo.replace(/\/$/, "").replace(/\.git$/i, ""),
    description: field(body.description, "Description", 450),
    skills: tags(body.skills),
    blocker: field(body.blocker, "Next steps", 300),
    progress: body.progress,
  };
}
