# Campaign workflow architecture

## Intended journey

```text
INTERNAL CAMPAIGN WORK
Marketing team ── campaign plan and tracking ──> Workfront

CUSTOMER-FACING DEMO REQUEST — LOCAL POC
Visitor ── demo request ──> Landing-page prototype ──> Integration API
                                                        │
                                                        └──> Local mock Marketo adapter
                                                              (generated ID only)

FUTURE, NOT CONNECTED
AEM campaign page ──> Integration API ──> Real Marketo lead record

LOCAL FOUNDATION TODAY
Integration API ── GET /api/health ─────> JSON health response
Landing page ───── POST /api/demo-requests ──> local mock response
```

The local landing page and API run together. The API validates the visitor request, returns a generated mock demo lead ID, and discards the submitted fields without logging or persisting them. It does not call real Marketo. The future AEM-to-API-to-Marketo connection is not implemented. There is no AEM project generated in `aem-site/`.

## Keep the requests separate

- A **campaign request** is internal work created and tracked by the marketing team in Workfront.
- A **demo request** is submitted by a prospective customer on the landing page and is intended to become a Marketo lead. In this local POC it receives a mock response only.

They have different users, purposes, and data. This backend implements only the visitor demo-request endpoint. It has no Workfront campaign endpoint and a visitor request never creates Workfront campaign work.

## Security and integration boundaries

Browser code must never contain Adobe credentials. Any future integration credentials belong in server-side environment configuration and must not be committed. `.env.example` contains blank variable names only; the current server reads `PORT` from the process environment and does not load the example file.

Before creating the AEM project, confirm the target environment (for example, AEM as a Cloud Service versus a specific AEM 6.5 setup), supported SDK/toolchain, and project requirements. Then generate the project using Adobe's official [AEM Project Archetype](https://github.com/adobe/aem-project-archetype), following its current documentation.

## Implemented now

`integration-api/server.js` is a dependency-free local Node.js HTTP server. It serves the local prototype, preserves `GET /api/health`, and provides `POST /api/demo-requests`. The demo endpoint validates the form fields and calls `integration-api/local-mock-marketo-adapter.js`, which generates a mock ID without contacting Adobe or storing the visitor details.

## Current landing page

The landing-page-prototype/ directory contains the visual campaign page from the local Day 1 prototype. Its demo form validates in the browser and displays a confirmation only; it does not save data or call Marketo. The integration API and real AEM project are not yet connected to this page.

