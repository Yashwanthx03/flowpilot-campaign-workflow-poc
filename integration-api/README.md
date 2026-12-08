# Integration API

A beginner-friendly local Node.js HTTP server with no external dependencies. It serves the landing-page prototype and provides:

- `GET /api/health` — confirms the local API is running.
- `POST /api/demo-requests` — validates the visitor demo-request fields and returns a generated demo lead ID from the local mock Marketo adapter.

The demo-request endpoint does not store or log submitted personal details and does not call real Marketo. It does not create or modify Workfront campaign work. AEM is not connected.

## Run

From this directory, run:

```powershell
npm start
```

Open the landing page at `http://127.0.0.1:3000/`. The API listens on `127.0.0.1:3000` by default. To use another port in PowerShell:

```powershell
$env:PORT = "3100"
npm start
```

Then open `http://127.0.0.1:3100/`.
