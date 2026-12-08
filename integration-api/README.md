# Integration API

A beginner-friendly local Node.js HTTP server. It uses only built-in Node.js modules and currently exposes one endpoint:

- `GET /api/health` — returns a small JSON response confirming the local server is running.

It does not accept demo requests or internal Workfront campaign requests, and it does not connect to Workfront, AEM, Marketo, or any Adobe service.

## Run

```powershell
npm start
```

The server listens on `http://127.0.0.1:3000` by default. To use another port in PowerShell:

```powershell
$env:PORT = "3100"
npm start
```
