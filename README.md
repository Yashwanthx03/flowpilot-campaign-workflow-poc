# FlowPilot Campaign Workflow POC

A local foundation for a fictional marketing campaign workflow. The intended journey is for a marketing team to plan campaign work in Workfront, publish a customer-facing campaign page through AEM, and capture visitor demo requests in Marketo. The local API demonstrates a separate visitor demo-request path with a mock Marketo adapter; no Adobe service is connected.

**This repository does not connect to Adobe services.** Workfront, AEM, and real Marketo are not connected. The local backend accepts demo requests, validates them, and returns a generated ID from a mock Marketo adapter without storing or logging the submitted details. It does not send follow-up email or create Workfront campaign work.

## Architecture

- **Workfront** is the intended place for internal campaign planning and tracking.
- **AEM** is the intended host for the customer-facing campaign landing page.
- **Marketo** is the intended lead destination for a visitor's demo request.
- **Integration API** serves the local landing-page prototype, preserves `GET /api/health`, and accepts visitor demo requests at `POST /api/demo-requests`. The latter uses a local mock Marketo adapter only.

The internal Workfront campaign request and a visitor's product-demo request are different workflows. A visitor demo request must never be treated as an internal Workfront campaign request.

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

By default, the server listens on `http://127.0.0.1:3000`. Open that URL to use the landing-page prototype. The health endpoint is at `http://127.0.0.1:3000/api/health`; or run this in another PowerShell window:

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

The visitor form posts `firstName`, `lastName`, `email`, and `company` as JSON to `/api/demo-requests`. A successful local response includes a generated mock demo lead ID. Validation errors return JSON with a message and field-level details. No submitted personal details are persisted or logged.

## Environment variables and credentials

`.env.example` lists variable names reserved for local/future configuration. The server currently reads only `PORT`; it does not load `.env` files or use Adobe credentials. Never put credentials or tokens in browser code. Keep any future local `.env` file untracked.

## Current integration status

| Area | Current status |
| --- | --- |
| Workfront campaign planning | Planned; no API connection |
| Landing page prototype | Frontend-only demo in [landing-page-prototype/](landing-page-prototype/); not deployed to AEM |
| AEM campaign site | Not generated yet; see [aem-site/README.md](aem-site/README.md) |
| Marketo visitor demo leads | Local mock adapter returns a generated ID; no Adobe call or lead storage |
| Integration API | Local Node.js health and visitor demo-request endpoints |

The AEM project must be generated from Adobe's official AEM Project Archetype only after the target AEM environment and its requirements are confirmed. The internal Workfront campaign-planning flow remains separate and unimplemented.


