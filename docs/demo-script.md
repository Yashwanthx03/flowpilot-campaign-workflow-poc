# Demo walkthrough

**Suggested length: 3–5 minutes**

1. **Set the context.** Introduce FlowPilot Campaign Workflow as a portfolio POC for a fictional campaign. Explain that this phase establishes a local backend foundation, not live Adobe integrations.
2. **Walk through the architecture.** Show `docs/architecture.md`. Emphasize that Workfront is for internal campaign planning, while a visitor's product-demo request is a separate customer-facing flow intended for Marketo.
3. **Run the local API.** From `integration-api/`, run `npm start`, then open `http://127.0.0.1:3000/api/health`. Point out that the JSON confirms only that the local API process is responding.
4. **Clarify the boundaries.** State that no visitor lead is accepted or stored, no request is sent to Workfront, and no AEM project has been generated. No Adobe credentials are present in browser code or this repository.
5. **Describe the next step.** Confirm the target AEM environment, generate the AEM project from Adobe's official Project Archetype, and agree on separate internal-campaign and visitor-demo API workflows before implementing integrations.
