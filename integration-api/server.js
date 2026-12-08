"use strict";

const http = require("node:http");

const port = Number(process.env.PORT || 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

const server = http.createServer((request, response) => {
  if (request.method === "GET" && request.url === "/api/health") {
    const body = JSON.stringify({
      status: "ok",
      service: "flowpilot-integration-api"
    });

    response.writeHead(200, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    });
    response.end(body);
    return;
  }

  const body = JSON.stringify({ error: "Not found" });
  response.writeHead(404, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  response.end(body);
});

server.on("error", (error) => {
  console.error("Could not start the local API server:", error.message);
  process.exitCode = 1;
});

server.listen(port, "127.0.0.1", () => {
  console.log(`FlowPilot Integration API listening at http://127.0.0.1:${port}`);
});
