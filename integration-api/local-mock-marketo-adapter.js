"use strict";

const { randomUUID } = require("node:crypto");

const mockLeads = [];

function createLocalMockLead(campaignId = null) {
  const mockLead = {
    demoLeadId: `mock-demo-${randomUUID()}`,
    campaignId
  };
  mockLeads.push(mockLead);
  return { ...mockLead };
}

module.exports = { createLocalMockLead };
