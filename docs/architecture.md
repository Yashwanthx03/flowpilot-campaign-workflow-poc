# Campaign workflow architecture

## Intended journey

```text
INTERNAL CAMPAIGN WORK
Marketing team ──> /campaign-dashboard
                         │ POST /api/campaign-requests
                         v
                  Integration API
                         │
                         v
                  Local mock Workfront adapter
                  MOCK-WF ID + activity entry
                  (in-memory until server restart)

CUSTOMER-FACING DEMO REQUEST — SEPARATE FLOW
Visitor ──> / landing page
                 │ POST /api/demo-requests
                 v
          Integration API ──> Local mock Marketo adapter
                              (generated ID only; no storage)

FUTURE, NOT CONNECTED
AEM campaign page ──> Integration API ──> Real Marketo lead record
Marketing team ───────────────────────────> Real Workfront project

LOCAL FOUNDATION TODAY
Integration API ── GET /api/health ─────> JSON health response
```

The local landing page and API run together. A visitor demo request uses the Marketo mock and never creates internal campaign work. Separately, a marketing team member submits the internal form on `/campaign-dashboard`; the API validates it, and the Workfront mock returns a fake ID and an activity entry. Campaign requests live only in server memory and reset on restart. The future AEM-to-API-to-Adobe connections are not implemented. There is no AEM project generated in `aem-site/`.

## Keep the requests separate

- A **campaign request** is internal intake for the marketing team. This POC records it in the local Workfront mock; real planning and tracking in Workfront is a future integration.
- A **demo request** is submitted by a prospective customer on the landing page and is intended to become a Marketo lead. In this local POC it receives a mock response only.

They have different users, purposes, and data. They use distinct forms, endpoints, and adapters. A visitor request never creates Workfront campaign work.

## Security and integration boundaries

Browser code must never contain Adobe credentials. Any future integration credentials belong in server-side environment configuration and must not be committed. `.env.example` contains blank variable names only; the current server reads `PORT` from the process environment and does not load the example file.

Before creating the AEM project, confirm the target environment (for example, AEM as a Cloud Service versus a specific AEM 6.5 setup), supported SDK/toolchain, and project requirements. Then generate the project using Adobe's official [AEM Project Archetype](https://github.com/adobe/aem-project-archetype), following its current documentation.

## Implemented now

`integration-api/server.js` is a dependency-free local Node.js HTTP server. It serves the local prototype and dashboard, preserves `GET /api/health`, and exposes separate demo-request and campaign-request APIs. The visitor endpoint calls `integration-api/local-mock-marketo-adapter.js`. The internal campaign endpoints call `integration-api/local-mock-workfront-adapter.js`, which returns a `MOCK-WF-...` ID and activity record in memory without contacting Adobe.

## Current landing page

The public visitor form in `landing-page-prototype/` posts to `/api/demo-requests` and uses only the local Marketo mock. The internal team dashboard is a separate page at `/campaign-dashboard` and uses `/api/campaign-requests`; it does not create a visitor lead. Neither page is hosted in AEM.

