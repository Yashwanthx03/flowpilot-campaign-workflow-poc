"use strict";

const fs = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");
const localMockMarketoAdapter = require("./local-mock-marketo-adapter");
const localMockWorkfrontAdapter = require("./local-mock-workfront-adapter");

const port = Number(process.env.PORT || 3000);
const projectRoot = path.resolve(__dirname, "..");
const staticRoot = path.join(projectRoot, "landing-page-prototype");
const maxRequestBytes = 16 * 1024;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mockWorkfrontIdPattern = /^MOCK-WF-[0-9A-F]{8}-(?:[0-9A-F]{4}-){3}[0-9A-F]{12}$/;
const campaignRequestFields = [
  "campaignName",
  "productOffer",
  "targetAudience",
  "campaignGoal",
  "requestedLaunchDate",
  "brief"
];
const campaignFieldLimits = {
  campaignName: 120,
  productOffer: 160,
  targetAudience: 240,
  campaignGoal: 240,
  requestedLaunchDate: 10,
  brief: 2000
};
const staticFiles = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/app.js", "app.js"],
  ["/styles.css", "styles.css"],
  ["/campaign-dashboard", "campaign-dashboard.html"],
  ["/campaign-dashboard.html", "campaign-dashboard.html"],
  ["/campaign-dashboard.js", "campaign-dashboard.js"],
  ["/campaign-dashboard.css", "campaign-dashboard.css"]
]);
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8"
};

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

class HttpError extends Error {
  constructor(statusCode, code, message, fields) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.fields = fields;
  }
}

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  response.end(JSON.stringify(body));
}

function sendApiError(response, error) {
  const details = {
    code: error.code,
    message: error.message
  };

  if (error.fields) {
    details.fields = error.fields;
  }

  sendJson(response, error.statusCode, { error: details });
}

function readJsonBody(request) {
  const contentType = request.headers["content-type"] || "";
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    return Promise.reject(new HttpError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Send the request as JSON."
    ));
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let receivedBytes = 0;
    let tooLarge = false;

    request.on("data", (chunk) => {
      if (tooLarge) {
        return;
      }

      receivedBytes += chunk.length;
      if (receivedBytes > maxRequestBytes) {
        tooLarge = true;
        chunks.length = 0;
        return;
      }

      chunks.push(chunk);
    });

    request.on("end", () => {
      if (tooLarge) {
        reject(new HttpError(
          413,
          "REQUEST_TOO_LARGE",
          "The request is too large."
        ));
        return;
      }

      let payload;
      try {
        payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        reject(new HttpError(
          400,
          "INVALID_JSON",
          "The request body must contain valid JSON."
        ));
        return;
      }

      resolve(payload);
    });

    request.on("error", reject);
  });
}

function validateDemoRequest(payload) {
  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
    throw new HttpError(
      400,
      "VALIDATION_ERROR",
      "Provide the demo request fields as a JSON object."
    );
  }

  const fields = {};
  const demoRequest = {};
  const requiredFields = ["firstName", "lastName", "email", "company"];

  for (const field of requiredFields) {
    const value = payload[field];
    if (typeof value !== "string" || value.trim() === "") {
      fields[field] = "This field is required.";
    } else {
      demoRequest[field] = value.trim();
    }
  }

  if (demoRequest.email && !emailPattern.test(demoRequest.email)) {
    fields.email = "Enter a valid email address.";
  }

  if (Object.prototype.hasOwnProperty.call(payload, "campaignId")) {
    if (typeof payload.campaignId !== "string"
        || !mockWorkfrontIdPattern.test(payload.campaignId)) {
      fields.campaignId = "The campaign ID is invalid.";
    } else {
      demoRequest.campaignId = payload.campaignId;
    }
  }

  if (Object.keys(fields).length > 0) {
    throw new HttpError(
      400,
      "VALIDATION_ERROR",
      "Please check the required fields and email address.",
      fields
    );
  }

  return demoRequest;
}

function isValidDateOnly(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateCampaignRequest(payload) {
  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
    throw new HttpError(
      400,
      "VALIDATION_ERROR",
      "Provide the campaign request fields as a JSON object."
    );
  }

  const unexpectedFields = Object.keys(payload)
    .filter((field) => !campaignRequestFields.includes(field));
  if (unexpectedFields.length > 0) {
    throw new HttpError(
      400,
      "UNEXPECTED_FIELDS",
      "Only campaign request fields are accepted. Credentials and other fields are not accepted."
    );
  }

  const fields = {};
  const campaignRequest = {};

  for (const field of campaignRequestFields) {
    const value = payload[field];
    if (typeof value !== "string" || value.trim() === "") {
      fields[field] = "This field is required.";
      continue;
    }

    const trimmedValue = value.trim();
    if (trimmedValue.length > campaignFieldLimits[field]) {
      fields[field] = `Use ${campaignFieldLimits[field]} characters or fewer.`;
      continue;
    }

    campaignRequest[field] = trimmedValue;
  }

  if (campaignRequest.requestedLaunchDate
      && !isValidDateOnly(campaignRequest.requestedLaunchDate)) {
    fields.requestedLaunchDate = "Enter a real date in YYYY-MM-DD format.";
  }

  if (Object.keys(fields).length > 0) {
    throw new HttpError(
      400,
      "VALIDATION_ERROR",
      "Please correct the campaign request fields.",
      fields
    );
  }

  return campaignRequest;
}

function isWithinDirectory(directory, filePath) {
  const relativePath = path.relative(directory, filePath);
  return relativePath === ""
    || (!path.isAbsolute(relativePath)
      && relativePath !== ".."
      && !relativePath.startsWith(`..${path.sep}`));
}

async function serveStaticFile(requestPath, response) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(requestPath);
  } catch {
    throw new HttpError(400, "INVALID_PATH", "The requested path is invalid.");
  }

  if (decodedPath.includes("\0") || decodedPath.split(/[\\/]+/).includes("..")) {
    throw new HttpError(403, "FORBIDDEN_PATH", "The requested path is not allowed.");
  }

  const relativeFile = staticFiles.get(decodedPath);
  if (!relativeFile) {
    throw new HttpError(404, "NOT_FOUND", "The requested page or asset was not found.");
  }

  const filePath = path.resolve(staticRoot, relativeFile);
  if (!isWithinDirectory(staticRoot, filePath)) {
    throw new HttpError(403, "FORBIDDEN_PATH", "The requested path is not allowed.");
  }

  let content;
  try {
    content = await fs.readFile(filePath);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") {
      throw new HttpError(404, "NOT_FOUND", "The requested page or asset was not found.");
    }
    throw error;
  }

  response.writeHead(200, {
    "content-type": contentTypes[path.extname(filePath).toLowerCase()],
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  });
  response.end(content);
}

async function handleRequest(request, response) {
  const requestUrl = new URL(request.url, "http://127.0.0.1");

  if (requestUrl.pathname === "/api/health") {
    if (request.method !== "GET") {
      response.setHeader("allow", "GET");
      sendJson(response, 405, {
        error: { code: "METHOD_NOT_ALLOWED", message: "Use GET for this endpoint." }
      });
      return;
    }

    sendJson(response, 200, {
      status: "ok",
      service: "flowpilot-integration-api"
    });
    return;
  }

  if (requestUrl.pathname === "/api/campaign-requests") {
    if (request.method === "GET") {
      sendJson(response, 200, {
        campaignRequests: localMockWorkfrontAdapter.listCampaignRequests()
      });
      return;
    }

    if (request.method === "POST") {
      const payload = await readJsonBody(request);
      const campaignRequest = validateCampaignRequest(payload);
      const createdRequest = localMockWorkfrontAdapter.createCampaignRequest(campaignRequest);

      sendJson(response, 201, {
        success: true,
        message: "Campaign request added to the local Workfront mock. No real Workfront project was created.",
        campaignRequest: createdRequest
      });
      return;
    }

    response.setHeader("allow", "GET, POST");
    sendJson(response, 405, {
      error: { code: "METHOD_NOT_ALLOWED", message: "Use GET or POST for this endpoint." }
    });
    return;
  }

  if (requestUrl.pathname === "/api/demo-requests") {
    if (request.method !== "POST") {
      response.setHeader("allow", "POST");
      sendJson(response, 405, {
        error: { code: "METHOD_NOT_ALLOWED", message: "Use POST for this endpoint." }
      });
      return;
    }

    const payload = await readJsonBody(request);
    const demoRequest = validateDemoRequest(payload);
    const campaignId = demoRequest.campaignId || null;

    if (campaignId && !localMockWorkfrontAdapter.hasCampaignRequest(campaignId)) {
      throw new HttpError(
        404,
        "CAMPAIGN_NOT_FOUND",
        "This campaign preview is no longer available. Open a current preview link from the dashboard."
      );
    }

    const mockLead = localMockMarketoAdapter.createLocalMockLead(campaignId);
    if (campaignId
        && !localMockWorkfrontAdapter.recordMarketoDemoRequest(campaignId, mockLead.demoLeadId)) {
      throw new Error("Could not record the local Marketo activity for this campaign.");
    }

    sendJson(response, 200, {
      success: true,
      message: campaignId
        ? `Demo request received by the local prototype and associated with campaign ${campaignId}. No real Marketo request was made.`
        : "Demo request received by the local prototype. No real Marketo request was made.",
      mockMarketo: {
        simulated: true,
        demoLeadId: mockLead.demoLeadId,
        campaignId: mockLead.campaignId
      }
    });
    return;
  }

  if (requestUrl.pathname.startsWith("/api/")) {
    sendJson(response, 404, {
      error: { code: "NOT_FOUND", message: "The API route was not found." }
    });
    return;
  }

  if (request.method !== "GET") {
    response.setHeader("allow", "GET");
    sendJson(response, 405, {
      error: { code: "METHOD_NOT_ALLOWED", message: "Use GET for page and asset requests." }
    });
    return;
  }

  await serveStaticFile(requestUrl.pathname, response);
}

const server = http.createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    if (response.headersSent) {
      response.destroy();
      return;
    }

    if (error instanceof HttpError) {
      sendApiError(response, error);
      return;
    }

    console.error("Request handling failed:", error);
    sendJson(response, 500, {
      error: { code: "INTERNAL_ERROR", message: "The server could not complete the request." }
    });
  });
});

server.on("error", (error) => {
  console.error("Could not start the local API server:", error.message);
  process.exitCode = 1;
});

server.listen(port, "127.0.0.1", () => {
  console.log(`FlowPilot Integration API listening at http://127.0.0.1:${port}`);
});
