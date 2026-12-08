# Integration API

A beginner-friendly local Node.js HTTP server with no external dependencies. It serves the landing-page prototype and provides:

- `GET /api/health` — confirms the local API is running.
- `POST /api/demo-requests` — validates the visitor demo-request fields and returns a generated demo lead ID from the local mock Marketo adapter.
- `GET /api/campaign-requests` — lists internal campaign requests held in server memory.
- `POST /api/campaign-requests` — validates an internal campaign request and returns a fake ID from the local mock Workfront adapter.

The visitor demo-request flow and the internal campaign-request flow are separate. The Marketo mock does not store or log visitor details and does not call real Marketo. The Workfront mock does not call Workfront or create a real project; campaign requests and their activity events are held in memory and reset when the server restarts. Unknown campaign request fields, including credential fields, are rejected. AEM is not connected.

## Run

From this directory, run:

```powershell
npm start
```

Open the public landing page at `http://127.0.0.1:3000/` or the internal campaign dashboard at `http://127.0.0.1:3000/campaign-dashboard`. The API listens on `127.0.0.1:3000` by default. To use another port in PowerShell:

```powershell
$env:PORT = "3100"
npm start
```

Then open `http://127.0.0.1:3100/`.
