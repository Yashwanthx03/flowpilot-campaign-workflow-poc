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
                  MOCK-WF ID + activity + safe preview URL
                  (in-memory until server restart)
                         │
                         └──> /?campaignId=<encoded-mock-id>
                                  │
                                  v
                           Existing local landing page

CUSTOMER-FACING DEMO REQUEST
Visitor ──> / landing page or campaign preview
                 │ POST /api/demo-requests
                 │ firstName, lastName, email, company
                 │ optional campaignId
                 v
          Integration API validates campaign ID
                 │
                 v
          Local mock Marketo adapter
          (synthetic lead ID + optional campaign ID only)
                 │
                 └──> Marketo mock activity on related campaign

FUTURE, NOT CONNECTED
AEM campaign page ──> Integration API ──> Real Marketo lead record
Marketing team ───────────────────────────> Real Workfront project

LOCAL FOUNDATION TODAY
Integration API ── GET /api/health ─────> JSON health response
```

The local landing page and API run together. A marketing team member submits the internal form on `/campaign-dashboard`; the API validates it, and the Workfront mock returns a fake ID, an activity entry, and a same-origin link to the existing page. The preview URL carries only the encoded mock campaign ID, not campaign copy or visitor data. The page displays that ID and includes it with the visitor's demo request. The API checks that the ID belongs to an active in-memory campaign request before the Marketo mock associates its generated lead ID with it and records a “Marketo mock” activity event. The Marketo mock retains only synthetic IDs; it never stores visitor names, email addresses, or company details. Without the query parameter, the same page continues to submit a general demo inquiry. Campaign requests, mock lead IDs, and activity live only in server memory and reset on restart. The future AEM-to-API-to-Adobe connections are not implemented. There is no AEM project generated in `aem-site/`.

## Keep the requests separate

- A **campaign request** is internal intake for the marketing team. This POC records it in the local Workfront mock; real planning and tracking in Workfront is a future integration.
- A **demo request** is submitted by a prospective customer on the landing page and is intended to become a Marketo lead. In this local POC it receives a mock response only. When submitted from a campaign preview, the mock lead ID is associated with that campaign ID; general inquiries omit the campaign ID.

They have different users, purposes, and data. They use distinct forms, endpoints, and adapters. A visitor request never creates Workfront campaign work.

## Security and integration boundaries

Browser code must never contain Adobe credentials. Any future integration credentials belong in server-side environment configuration and must not be committed. `.env.example` contains blank variable names only; the current server reads `PORT` from the process environment and does not load the example file.

Before creating the AEM project, confirm the target environment (for example, AEM as a Cloud Service versus a specific AEM 6.5 setup), supported SDK/toolchain, and project requirements. Then generate the project using Adobe's official [AEM Project Archetype](https://github.com/adobe/aem-project-archetype), following its current documentation.

## Implemented now

`integration-api/server.js` is a dependency-free local Node.js HTTP server. It serves the local prototype and dashboard, preserves `GET /api/health`, and exposes separate demo-request and campaign-request APIs. The visitor endpoint calls `integration-api/local-mock-marketo-adapter.js`, which records generated lead IDs and optional campaign IDs only. The internal campaign endpoints call `integration-api/local-mock-workfront-adapter.js`, which returns a `MOCK-WF-...` ID, a fixed-path preview URL, and activity records in memory without contacting Adobe.

## Current landing page

The public visitor form in `landing-page-prototype/` posts to `/api/demo-requests` and uses only the local Marketo mock. A campaign preview is the same page at `/?campaignId=<encoded-mock-id>`, not a generated AEM page or slug. The internal team dashboard is a separate page at `/campaign-dashboard` and uses `/api/campaign-requests`; creating a campaign does not create a visitor lead. Neither page is hosted in AEM.

