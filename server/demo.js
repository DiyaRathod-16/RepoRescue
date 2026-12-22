export const people = [
  [
    "Maya Chen",
    "Frontend developer who loves accessible tools.",
    ["React", "TypeScript", "Node.js", "CSS"],
  ],
  [
    "Alex Rivera",
    "Building small tools for creative teams.",
    ["Python", "React", "MongoDB"],
  ],
  [
    "Sam Patel",
    "Design engineer and open source contributor.",
    ["Vue", "CSS", "JavaScript"],
  ],
].map(([name, bio, skills], i) => ({
  _id: "demo" + i,
  name,
  bio,
  skills,
  saved: [],
  demo: true,
}));

const examples = [
  [
    "Waveform",
    "Developer tools",
    "A browser-based audio editor for trimming clips, mixing tracks and exporting podcasts.",
    "React,TypeScript,Node.js,Web Audio",
    "The waveform renders, but exporting mixed tracks still needs work.",
    65,
  ],
  [
    "Leaflet Notes",
    "Productivity",
    "A distraction-free Markdown notebook with linked pages and offline support.",
    "React,TypeScript,CSS,IndexedDB",
    "Finish syncing edits made while offline.",
    45,
  ],
  [
    "Orbit UI",
    "Design",
    "An accessible component library for building dashboards with keyboard navigation.",
    "React,TypeScript,CSS",
    "The menu works. The date picker needs keyboard support.",
    80,
  ],
  [
    "Patchwork",
    "Community",
    "Match local volunteers with small weekend projects in their neighbourhood.",
    "Vue,Node.js,MongoDB",
    "Add volunteer availability filters.",
    30,
  ],
  [
    "QueryKit",
    "Developer tools",
    "Explore CSV files with simple queries and share reusable reports.",
    "Python,React,SQL",
    "Improve error messages for malformed rows.",
    55,
  ],
  [
    "Daybreak",
    "Productivity",
    "A shared focus timer for remote study groups with custom break intervals.",
    "JavaScript,CSS,Node.js",
    "Add a sound toggle and finish small-screen layouts.",
    70,
  ],
  [
    "Trailhead",
    "Education",
    "A visual study planner that turns course topics into weekly learning paths.",
    "React,MongoDB",
    "Finish the drag and drop planner.",
    60,
  ],
  [
    "Huebox",
    "Design",
    "Build and export accessible colour palettes for your next web project.",
    "CSS,React",
    "Complete the export options.",
    100,
  ],
];
export async function seed(users, projects) {
  for (const person of people)
    await users.updateOne(
      { _id: person._id },
      { $setOnInsert: person },
      { upsert: true },
    );
  for (const [
    i,
    [title, category, description, skills, blocker, progress],
  ] of examples.entries()) {
    const date = new Date(Date.now() - (i + 1) * 86400000);
    const owner = i === 6 ? "demo0" : i % 2 ? "demo2" : "demo1";
    const lead = i === 7 ? "demo2" : null;
    const requests =
      i === 6
        ? [
            {
              user: "demo1",
              kind: "adopt",
              message: "I can finish the planner and add keyboard controls.",
              state: "pending",
              date,
            },
          ]
        : [];
    const updates =
      i === 7
        ? [
            {
              user: lead,
              note: "Added CSS and JSON exports and documented both formats.",
              progress,
              date,
            },
          ]
        : [];
    await projects.updateOne(
      { _id: "sample" + i },
      {
        $setOnInsert: {
          owner,
          title,
          category,
          description,
          skills: skills.split(","),
          blocker,
          progress,
          date,
          repo: "",
          lead,
          requests,
          updates,
          members: [],
          icon: i,
          sample: true,
        },
      },
      { upsert: true },
    );
  }
}
