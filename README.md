# FlowPilot Campaign Workflow POC

FlowPilot is a fictional project-planning product used to demonstrate a simple marketing campaign workflow. The public demo is hosted on Render and uses local-style mock adapters for Workfront and Marketo. It is not hosted in AEM and does not connect to Adobe services.

## Live demo

- [FlowPilot landing page](https://flowpilot-campaign-workflow-poc.onrender.com/)
- [Internal campaign intake dashboard](https://flowpilot-campaign-workflow-poc.onrender.com/campaign-dashboard)

The public demo is unauthenticated. Use fictional sample data only; do not enter personal or confidential information.

## Project and demo flow

1. A marketing team member submits a campaign brief in the campaign intake dashboard.
2. The Workfront mock assigns a fake `MOCK-WF-...` ID and provides a preview link to the existing landing page. The ID is carried in the preview URL; campaign details and visitor information are not.
3. A visitor opens the preview and submits the demo form. The request includes the campaign ID when the page was opened from a preview; the public landing page also accepts general inquiries without one.
4. The Marketo mock returns a generated lead ID and, when present, associates that mock lead ID with the campaign ID. The campaign card shows a “Marketo mock” activity entry.

This flow simulates campaign intake and lead association only. It does not create a real Workfront project, AEM page, or Marketo lead, and it does not send email or contact a sales team.

## Technologies

- Node.js REST API using Node.js built-in modules
- HTML, CSS, and browser JavaScript for the landing page and campaign dashboard
- npm scripts for starting the API

## Run locally

Prerequisite: Node.js 18 or newer, with npm.

From the repository root, install the API package (there are currently no external runtime dependencies) and start the server:

```powershell
npm install --prefix integration-api
npm start --prefix integration-api
```

By default, the server listens on port `3000` and binds to `0.0.0.0`. Open:

- `http://127.0.0.1:3000/` for the landing page
- `http://127.0.0.1:3000/campaign-dashboard` for campaign intake
- `http://127.0.0.1:3000/api/health` for the health response

To use a different local port in PowerShell:

```powershell
$env:PORT = "3100"
npm start --prefix integration-api
```

Stop the server with Ctrl+C.

## Render deployment

The deployed demo uses these Render settings:

| Setting | Value |
| --- | --- |
| Repository branch | `main` |
| Root directory | Blank (repository root) |
| Build command | `npm install --prefix integration-api` |
| Start command | `npm start --prefix integration-api` |

Render supplies the `PORT` environment variable; the API binds to `0.0.0.0` so the hosted service can receive traffic.

## Integrations and hosting

| System | POC status |
| --- | --- |
| Workfront | Mock adapter only. Campaign requests and activity are held in server memory; no Workfront API is called and no real project is created. |
| AEM | Not connected. The current landing page is a static HTML/CSS/JavaScript prototype served by the Node.js API. The page is hosted on Render, not AEM. |
| Marketo | Mock adapter only. It records generated mock lead IDs and optional campaign IDs in server memory; no Marketo API is called and no real lead or follow-up email is created. |

No Adobe credentials are configured or used. See [aem-site/README.md](aem-site/README.md) for the proposed future AEM content model; no AEM project or deployment exists in this repository.

## API routes

Routes below are implemented by `integration-api/server.js`.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Returns the local API health status. |
| `GET` | `/api/campaign-requests` | Lists campaign requests held by the Workfront mock. |
| `POST` | `/api/campaign-requests` | Validates and creates an internal campaign request through the Workfront mock; returns the fake ID and preview URL. |
| `POST` | `/api/demo-requests` | Validates the visitor fields `firstName`, `lastName`, `email`, and `company`, plus an optional active `campaignId`, then returns the Marketo mock lead ID and campaign ID (if supplied). |

## Limitations

- Campaign requests, mock lead IDs, and activity are stored in memory and reset when the server restarts or the hosted service restarts.
- The public demo and campaign dashboard are unauthenticated. Do not enter real personal data, credentials, or confidential campaign information; use fictional sample data only.
- Workfront, AEM, and Marketo are not connected to Adobe services. Render hosting does not make the prototype an AEM site.

For the architecture diagram, see [docs/architecture.md](docs/architecture.md). For a step-by-step presentation walkthrough, see [docs/demo-script.md](docs/demo-script.md).
