# Demo walkthrough

**Suggested length: 3–5 minutes**

1. **Set the context.** Introduce FlowPilot Campaign Workflow as a portfolio POC for a fictional campaign. Explain that the pages and backend are local prototypes, not live Adobe integrations.
2. **Show the public visitor flow.** Open `http://127.0.0.1:3000/`, submit a sample demo request, and explain that it uses the separate local Marketo mock—not the internal campaign workflow.
3. **Show internal campaign intake.** Open `http://127.0.0.1:3000/campaign-dashboard`, submit a sample campaign request, and point out the `MOCK-WF-...` ID, requested status, audience, launch date, and “Workfront mock” activity entry.
4. **Explain persistence and boundaries.** Campaign requests are in memory and reset when the server restarts. The mock does not contact Workfront or create a real project. Marketo, AEM, and Workfront are not connected to Adobe services.
5. **Show the health endpoint.** Open `http://127.0.0.1:3000/api/health` to show the local API availability response.
6. **Describe the next step.** Confirm the target AEM environment, generate the AEM project from Adobe's official Project Archetype, and plan secure server-side Adobe connections separately.
