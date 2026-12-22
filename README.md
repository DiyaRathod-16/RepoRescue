# RepoRescue

**Give good code a second life.** RepoRescue helps developers find unfinished projects, understand what blocked progress and agree on who will take the next step.

A maintainer can list a repository, describe the unfinished work and specify the skills needed. Other developers can volunteer to lead the revival or join as contributors. The owner reviews each request and the team records progress until the project enters the Hall of Revivals.

![RepoRescue discovery page with skill tags, bookmarks and completion bars](docs/discovery.png)

[View the mobile layout](docs/mobile.png) · [Try the demo](#try-the-demo) · [Verification](#verification)

## Run locally

Use Node.js 24, npm and a running MongoDB Community Server. Run these commands from the directory containing `package.json`.

```sh
git clone https://github.com/DiyaRathod-16/RepoRescue.git
cd RepoRescue
npm ci
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). The dev script builds the React client with Vite and starts Express. After changing the source, stop the server with Ctrl+C and repeat `npm run dev`. Use `npm start` to restart an existing build.

The defaults work without an environment file. To change them, copy `.env.example` to `.env` and keep that file private.

| Variable | Default | Purpose |
| --- | --- | --- |
| MONGODB_URI | mongodb://127.0.0.1:27017 | MongoDB connection |
| PORT | 3000 | Local HTTP port |
| DEMO | true | Enables fictional profiles and sample projects in repo_rescue_demo |

Set `DEMO=false` and restart to use the separate `repo_rescue` database with regular registration and no demo switching. If startup reports MongoServerSelectionError, check that the database server is running and reachable at the configured address.

## Try the demo

1. Select **Sign in** and choose **Maya Chen**. Search for **Waveform**. Maya matches three of its four required skills, giving a 75% match. Matching ignores case and rounds to the nearest whole percent.
2. Open Waveform and choose **Adopt as revival lead**. Describe how you would finish audio export and send the request.
3. Switch to **Alex Rivera** through the profile menu. Under **Workspace → Incoming**, open Waveform and approve Maya.
4. Return to Maya's workspace, post an update at 85%, then add a final note at 100%. Find the project under **Revived** and review its history.

Changes persist across sessions. If Waveform has already been adopted, use another open project and switch to its listed owner. You can also bookmark projects, filter by category, sort by skill match or join a team as a contributor.

## Architecture

The React 19 client calls an Express 5 API on Node.js. Express serves the compiled client and communicates with MongoDB through the native Node.js driver. After each successful action the browser fetches an updated snapshot.

| Path | Responsibility |
| --- | --- |
| client/main.jsx | Navigation, filters, API calls and state |
| client/Forms.jsx | Accounts, listings, approvals and progress forms |
| client/common.jsx | Shared cards, skill matching and status display |
| client/style.css and client/art | Responsive layout, local font and illustrations |
| server/index.js | HTTP routes, sessions, database indexes and writes |
| server/workflow.js | Role checks and project transitions |
| server/validation.js | Input validation and skill normalization |
| server/demo.js | Fictional profiles and sample projects |
| docs/ | Desktop and mobile screenshots |

MongoDB stores profiles and bookmarks in **users**, expiring login records in **sessions**, and team membership, requests and progress history in **projects**. Registered passwords are hashed with scrypt and a random salt. An HTTP-only cookie identifies the session.

**Why only one lead?** A project can have several contributors but one person coordinates revival. Approving a lead closes competing adoption requests. Each workflow write checks the project's previous revision. If another update wins first, the stale write returns HTTP 409. Contributors can report progress, while only the owner or lead can mark a project complete.

## API reference

Send JSON for POST requests. Replace `:id` with the project ID.

| Method | Endpoint | Action |
| --- | --- | --- |
| GET | /api/state | Read profiles, projects and viewer-specific data |
| POST | /api/register | Create an account and session |
| POST | /api/session | Sign in, switch demo profiles or log out |
| POST | /api/profile | Update name, bio and skills |
| POST | /api/projects | Publish a project |
| POST | /api/projects/:id/save | Add or remove a bookmark |
| POST | /api/projects/:id/request | Request adoption or collaboration |
| POST | /api/projects/:id/decision | Approve or decline as owner |
| POST | /api/projects/:id/update | Post a note and completion percentage |

## Verification

A local build completed and the discovery page was checked in Chromium at six widths from 320 to 1380 pixels. A separate API smoke check ran against a temporary MongoDB instance using fictional data.

| Check | Observed result |
| --- | --- |
| Register, log out and sign back in | HTTP 204 for each action |
| Create a project | HTTP 201 and the project appeared in a subsequent read |
| Request adoption twice | First request returned 204 and the duplicate returned 409 |
| Attempt approval as the applicant | HTTP 403 |
| Approve as owner and complete as lead | Both returned 204. GET /api/state confirmed the lead and 100% progress |

These were targeted checks during development. The repository does not include a complete automated regression suite. To repeat the main workflow, follow the demo above, inspect requests in the browser Network panel and reload to confirm persistence.

## AI-assisted development

CodeZero in VS Code assisted with planning. The following table separates its suggestions from the checks performed outside the extension.

| CodeZero activity | Contribution | Independent check and outcome |
| --- | --- | --- |
| Repository discovery | Identified that the initial session lacked repository context | The local working directory and package name were verified in the terminal. The project path was supplied to CodeZero. |
| Unit test planning | Identified workflow and validation modules as test targets | The source was reviewed for role checks and duplicate requests. Both rejection paths were subsequently exercised through the API. |
| Integration test planning | Proposed a temporary MongoDB database and API checks | A separate run used an isolated MongoDB instance and verified stored project data through the API. |

A provider error interrupted CodeZero's automated execution. OpenAI Codex assisted with implementation, UI design, the separate verification checks and this README.

## Known limitations

- Demo profiles are shared for local evaluation. Use fictional data.
- The app validates GitHub URL format. Repository existence, permissions and ownership transfers remain outside the app.
- The client loads the full project list. Updates from other tabs require a refresh.
- Public deployment would require additional hardening and dependency review.

**Author** · [Diya Rathod](https://github.com/DiyaRathod-16)
