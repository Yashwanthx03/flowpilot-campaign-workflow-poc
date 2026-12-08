# Campaign workflow architecture

## Intended journey

```text
INTERNAL CAMPAIGN WORK
Marketing team ── campaign plan and tracking ──> Workfront

CUSTOMER-FACING DEMO REQUEST
Visitor ── demo request ──> AEM campaign page
                              ⋮
                       Integration API ──> Marketo lead record
                       (planned connection)

LOCAL FOUNDATION TODAY
Integration API ── GET /api/health ──> JSON health response
```

The dotted connection is a future design, not an implemented integration. Today the backend does not accept, forward, or store visitor demo requests. There is no AEM project or landing page generated in `aem-site/`.

## Keep the requests separate

- A **campaign request** is internal work created and tracked by the marketing team in Workfront.
- A **demo request** is submitted by a prospective customer on the campaign page and is intended to become a Marketo lead.

They have different users, purposes, and data. A future backend may support distinct endpoints and workflows for each; this foundation implements neither request workflow.

## Security and integration boundaries

Browser code must never contain Adobe credentials. Any future integration credentials belong in server-side environment configuration and must not be committed. `.env.example` contains blank variable names only; the current server reads `PORT` from the process environment and does not load the example file.

Before creating the AEM project, confirm the target environment (for example, AEM as a Cloud Service versus a specific AEM 6.5 setup), supported SDK/toolchain, and project requirements. Then generate the project using Adobe's official [AEM Project Archetype](https://github.com/adobe/aem-project-archetype), following its current documentation.

## Implemented now

`integration-api/server.js` is a dependency-free local Node.js HTTP server with one route: `GET /api/health`. It is a startup/availability check, not an Adobe integration or a demo-lead API.

## Current landing page

The landing-page-prototype/ directory contains the visual campaign page from the local Day 1 prototype. Its demo form validates in the browser and displays a confirmation only; it does not save data or call Marketo. The integration API and real AEM project are not yet connected to this page.

