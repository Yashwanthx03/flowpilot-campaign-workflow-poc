# Integration API

A beginner-friendly local Node.js HTTP server with no external dependencies. It serves the landing-page prototype and provides:

- `GET /api/health` — confirms the local API is running.
- `POST /api/demo-requests` — validates the visitor demo-request fields and an optional campaign ID, then returns a generated demo lead ID from the local mock Marketo adapter.
- `GET /api/campaign-requests` — lists internal campaign requests held in server memory.
- `POST /api/campaign-requests` — validates an internal campaign request and returns a fake ID from the local mock Workfront adapter.

The visitor demo-request flow and the internal campaign-request flow are separate. A campaign request receives a fixed-path preview link to the existing landing page, containing only its URL-encoded `MOCK-WF-...` ID. The demo form passes that ID to the API, which verifies it belongs to a current local campaign request. The Marketo mock retains only generated lead IDs and optional campaign IDs in memory; it never stores or logs visitor names, email addresses, or company details and does not call real Marketo. An associated request adds a “Marketo mock” activity event to the campaign. Submissions without a campaign ID continue to work as general inquiries. The Workfront mock does not call Workfront or create a real project; campaign requests and activity are held in memory and reset when the server restarts. Unknown campaign request fields, including credential fields, are rejected. AEM is not connected.

## Run

From this directory, run:

```powershell
npm start
```

Open the public landing page at `http://127.0.0.1:3000/` or the internal campaign dashboard at `http://127.0.0.1:3000/campaign-dashboard`. After submitting a campaign request, click its **Preview page** link to open the existing landing page with that campaign's mock ID. The API listens on `127.0.0.1:3000` by default. To use another port in PowerShell:

```powershell
$env:PORT = "3100"
npm start
```

Then open `http://127.0.0.1:3100/`.
