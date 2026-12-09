# Demo walkthrough

**Suggested length: 4–6 minutes**

1. **Set the context.** Introduce FlowPilot Campaign Workflow as a portfolio POC for a fictional product. Explain that the landing page and API are local prototypes and that Workfront, AEM, and Marketo are not connected to Adobe.
2. **Create an internal campaign request.** Open `http://127.0.0.1:3000/campaign-dashboard`. Enter sample campaign details, such as “FlowPilot demo campaign,” product “FlowPilot,” audience “Project teams,” goal “Invite visitors to request a product demo,” a requested launch date, and a short key message. Submit the form.
3. **Show the Workfront mock result.** Point out the generated `MOCK-WF-...` ID, status, audience, launch date, and “Workfront mock” activity. Click **Preview page** on that request.
4. **Show campaign context on the public page.** The link opens the existing local landing page at `/` with only the encoded mock campaign ID in its query string. The page labels itself as a campaign preview. No campaign name, visitor details, or secrets are placed in the URL, and no AEM page or slug is generated.
5. **Submit a visitor demo request.** Use clearly fictional sample details in the form. The page sends the usual first name, last name, email, and company fields plus the preview's `campaignId` to `POST /api/demo-requests`. The local Marketo mock returns a generated demo lead ID and the campaign ID association; the campaign dashboard receives a “Marketo mock” activity entry for that association.
6. **Show a general inquiry.** Open `http://127.0.0.1:3000/` without a `campaignId` query parameter and submit another sample request. It is accepted as a general inquiry with no campaign association.
7. **Explain persistence and boundaries.** The Workfront mock requests, Marketo mock IDs, and activity are in memory and reset when the server restarts. Names, email addresses, and company details are not stored or logged. No real Workfront project or Marketo lead is created, and no email is sent.
8. **Show the health endpoint.** Open `http://127.0.0.1:3000/api/health` to show the local API availability response.
9. **Describe the next step.** Confirm the target AEM environment, generate the project from Adobe's official Project Archetype, and plan secure server-side Adobe connections separately.
