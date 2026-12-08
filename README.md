# FlowPilot Campaign Workflow POC

A local foundation for a fictional marketing campaign workflow. The intended journey is for a marketing team to plan campaign work in Workfront, publish a customer-facing campaign page through AEM, and capture visitor demo requests in Marketo. A backend will securely connect the systems in a later phase.

**This repository does not connect to Adobe services.** Workfront, AEM, and Marketo are currently planned/mock integrations. The repository includes a frontend-only landing page prototype in `landing-page-prototype/`. The local backend only provides a health check; it does not accept demo requests or internal campaign requests.

## Architecture

- **Workfront** is the intended place for internal campaign planning and tracking.
- **AEM** is the intended host for the customer-facing campaign landing page.
- **Marketo** is the intended lead destination for a visitor's demo request.
- **Integration API** is the planned server-side boundary between systems. For now it exposes only `GET /api/health`.

The internal Workfront campaign request and a visitor's product-demo request are different workflows. A visitor demo request must never be treated as an internal Workfront campaign request.

See [docs/architecture.md](docs/architecture.md) for the diagram and [docs/demo-script.md](docs/demo-script.md) for a presentation walkthrough.

## Prerequisites

- Node.js 18 or newer
- npm (included with the Node.js installer)
- Git, if you want to commit and push changes

The API uses only Node.js built-in modules; it has no runtime dependencies.

## Run the local backend

From the repository root:

```powershell
cd integration-api
npm start
```

By default, the server listens on `http://127.0.0.1:3000`. To check its health, open `http://127.0.0.1:3000/api/health` in a browser, or run this in another PowerShell window:

```powershell
Invoke-RestMethod http://127.0.0.1:3000/api/health
```

The expected response is JSON similar to:

```json
{"status":"ok","service":"flowpilot-integration-api"}
```

Set a different port before starting the server if needed:

```powershell
$env:PORT = "3100"
npm start
```

Press Ctrl+C in the server window to stop it.

## Environment variables and credentials

`.env.example` lists variable names reserved for local/future configuration. The health-check server currently reads only `PORT`; it does not load `.env` files or use Adobe credentials. Do not put real secrets in source files or browser code. Keep any future local `.env` file untracked.

## Current integration status

| Area | Current status |
| --- | --- |
| Workfront campaign planning | Planned; no API connection |
| Landing page prototype | Frontend-only demo in [landing-page-prototype/](landing-page-prototype/); not deployed to AEM |
| AEM campaign site | Not generated yet; see [aem-site/README.md](aem-site/README.md) |
| Marketo visitor demo leads | Planned; no lead endpoint or storage |
| Integration API | Local Node.js health check only |

The AEM project must be generated from Adobe's official AEM Project Archetype only after the target AEM environment and its requirements are confirmed.


