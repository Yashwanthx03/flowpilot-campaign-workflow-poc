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
  const campaignRequest = {
    ...details,
    mockWorkfrontId: `MOCK-WF-${randomUUID().toUpperCase()}`,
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

module.exports = {
  createCampaignRequest,
  listCampaignRequests
};
