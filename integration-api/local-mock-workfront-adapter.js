"use strict";

const { randomUUID } = require("node:crypto");

const campaignRequests = [];

function copyCampaignRequest(campaignRequest) {
  return {
    ...campaignRequest,
    activity: campaignRequest.activity.map((event) => ({ ...event }))
  };
}

function createCampaignRequest(details) {
  const createdAt = new Date().toISOString();
  const mockWorkfrontId = `MOCK-WF-${randomUUID().toUpperCase()}`;
  const campaignRequest = {
    ...details,
    mockWorkfrontId,
    previewUrl: `/?campaignId=${encodeURIComponent(mockWorkfrontId)}`,
    status: "Requested",
    createdAt,
    activity: [{
      label: "Workfront mock",
      message: "Campaign request received by the local Workfront simulation.",
      timestamp: createdAt
    }]
  };

  campaignRequests.unshift(campaignRequest);
  return copyCampaignRequest(campaignRequest);
}

function listCampaignRequests() {
  return campaignRequests.map(copyCampaignRequest);
}

function hasCampaignRequest(mockWorkfrontId) {
  return campaignRequests.some((campaignRequest) =>
    campaignRequest.mockWorkfrontId === mockWorkfrontId);
}

function recordMarketoDemoRequest(mockWorkfrontId, demoLeadId) {
  const campaignRequest = campaignRequests.find((request) =>
    request.mockWorkfrontId === mockWorkfrontId);

  if (!campaignRequest) {
    return false;
  }

  const timestamp = new Date().toISOString();
  campaignRequest.activity.unshift({
    label: "Marketo mock",
    message: `Local mock lead ${demoLeadId} associated with this campaign. No real Marketo lead was created.`,
    timestamp
  });
  return true;
}

module.exports = {
  createCampaignRequest,
  listCampaignRequests,
  hasCampaignRequest,
  recordMarketoDemoRequest
};
