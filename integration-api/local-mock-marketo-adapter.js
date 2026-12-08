"use strict";

const { randomUUID } = require("node:crypto");

function createLocalMockLead() {
  return {
    demoLeadId: `mock-demo-${randomUUID()}`
  };
}

module.exports = { createLocalMockLead };
