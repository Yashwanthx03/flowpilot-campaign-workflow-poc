# FlowPilot Campaign Workflow POC

A local foundation for a fictional marketing campaign workflow. The intended journey is for a marketing team to plan campaign work in Workfront, publish a customer-facing campaign page through AEM, and capture visitor demo requests in Marketo. The local POC keeps the internal campaign-intake flow separate from the public visitor demo-request flow.

**This repository does not connect to Adobe services.** The internal campaign dashboard and visitor demo-request flow use separate local mock adapters. Workfront, AEM, and real Marketo are not connected. No real Workfront project or Marketo lead is created, visitor details are not stored or logged, and no follow-up email is sent. The Marketo mock stores only a generated demo lead ID and optional mock campaign ID in memory.

## Architecture

- **Workfront** is the intended place for internal campaign planning and tracking.
- **AEM** is the intended host for the customer-facing campaign landing page.
- **Marketo** is the intended lead destination for a visitor's demo request.
- **Integration API** serves the local landing-page prototype and provides separate APIs for visitor demo requests and internal campaign requests. Each uses its own local mock adapter.

The internal campaign request and a visitor's product-demo request are different workflows. A campaign request receives a fake Workfront ID and a local preview link to the existing landing page. That link carries only the mock campaign ID in its query string. A demo request submitted from that preview is associated with that campaign in the Marketo mock; a visitor demo request never creates Workfront campaign work. The public landing page also continues to accept general demo requests without a campaign ID.

See [docs/architecture.md](docs/architecture.md) for the diagram and [docs/demo-script.md](docs/demo-script.md) for a presentation walkthrough.

## Prerequisites

- Node.js 18 or newer
- npm (included with the Node.js installer)
- Git, if you want to commit and push changes

The API uses only Node.js built-in modules; it has no runtime dependencies.

## Run the local page and backend

From the repository root:

```powershell
cd integration-api
npm start
```

By default, the server listens on `http://127.0.0.1:3000`. Open `http://127.0.0.1:3000/` for the public landing page and `http://127.0.0.1:3000/campaign-dashboard` for the separate internal campaign-intake dashboard. The health endpoint is at `http://127.0.0.1:3000/api/health`; or run this in another PowerShell window:

```powershell
Invoke-RestMethod http://127.0.0.1:3000/api/health
```

The health endpoint returns JSON similar to:

```json
{"status":"ok","service":"flowpilot-integration-api"}
```

Set a different port before starting the server if needed:

```powershell
$env:PORT = "3100"
npm start
```

Press Ctrl+C in the server window to stop it.

### API routes

| Method and route | Purpose |
| --- | --- |
| `GET /api/health` | Confirms the local API is running. |
| `POST /api/demo-requests` | Validates `firstName`, `lastName`, `email`, and `company`, and optionally validates an active `campaignId`; returns an ID from the local Marketo mock. |
| `GET /api/campaign-requests` | Lists campaign requests held in memory by the local Workfront mock. |
| `POST /api/campaign-requests` | Validates and creates an internal campaign request in the local Workfront mock. |

Campaign requests use `campaignName`, `productOffer`, `targetAudience`, `campaignGoal`, `requestedLaunchDate` (`YYYY-MM-DD`), and `brief`. Unknown properties—including credentials—are rejected. Successful requests receive a `MOCK-WF-...` ID, a “Workfront mock” activity event, and a same-origin preview URL of the form `/?campaignId=<encoded-mock-id>`. The preview always serves the existing landing page at `/`; the campaign ID is validated and is never used as a filesystem path. Requests and activity are stored only in server memory and reset when the backend restarts. No Adobe credentials are accepted or used.

The visitor form posts the existing `firstName`, `lastName`, `email`, and `company` fields to `/api/demo-requests`. A campaign preview adds the validated `campaignId`; the server checks that it belongs to a current local Workfront mock request. The Marketo mock stores only its generated `demoLeadId` and optional `campaignId`, returns those values in its response, and adds a “Marketo mock” activity entry to the related campaign card. Names, email addresses, and company details are neither stored nor logged. Without a campaign ID, the form still works as a general demo inquiry. The mock does not contact Adobe or send follow-up email.

## Environment variables and credentials

`.env.example` lists variable names reserved for local/future configuration. The server currently reads only `PORT`; it does not load `.env` files or use Adobe credentials. Never put credentials or tokens in browser code. Keep any future local `.env` file untracked.

## Current integration status

| Area | Current status |
| --- | --- |
| Workfront campaign planning | Internal dashboard and in-memory mock only; no real Workfront API or project creation |
| Landing page prototype | Local page served by the API in [landing-page-prototype/](landing-page-prototype/); not deployed to AEM |
| AEM campaign site | Not generated yet; see [aem-site/README.md](aem-site/README.md) |
| Marketo visitor demo leads | Local mock adapter records only generated lead IDs and optional mock campaign IDs in memory; no personal data, Adobe call, or follow-up email |
| Integration API | Local Node.js health, visitor demo-request, and internal campaign-request endpoints |

The AEM project must be generated from Adobe's official AEM Project Archetype only after the target AEM environment and its requirements are confirmed. The Workfront-style internal intake is simulated locally and remains separate from the visitor demo-request flow.


