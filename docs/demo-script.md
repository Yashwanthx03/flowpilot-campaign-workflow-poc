# Demo walkthrough

**Suggested length: 3–5 minutes**

1. **Set the context.** Introduce FlowPilot Campaign Workflow as a portfolio POC for a fictional campaign. Explain that the page and backend are local prototypes, not live Adobe integrations.
2. **Walk through the architecture.** Show `docs/architecture.md`. Emphasize that Workfront is for internal campaign planning and is separate from the visitor demo-request flow.
3. **Run the local experience.** From `integration-api/`, run `npm start` and open `http://127.0.0.1:3000/`. Submit the prototype form with sample details. Explain that the backend validates the visitor request and returns a generated ID from a local mock Marketo adapter.
4. **Show the health endpoint.** Open `http://127.0.0.1:3000/api/health` and point out that it confirms the local API process is responding.
5. **Clarify the boundaries.** The mock does not call or store data in Marketo, send follow-up email, or create Workfront campaign work. The page is not hosted in AEM, and no Adobe credentials are present in browser code.
6. **Describe the next step.** Confirm the target AEM environment, generate the AEM project from Adobe's official Project Archetype, and plan secure server-side Adobe connections separately.
