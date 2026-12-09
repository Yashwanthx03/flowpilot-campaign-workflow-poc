# AEM implementation preparation

This folder is reserved for a future AEM campaign-site project. It currently contains documentation only: no AEM project structure has been generated, and the local landing page is not running in AEM.

The model and component names below are implementation guidance, not existing AEM page properties, components, dialogs, or resource types. Confirm the target AEM environment before creating the project. Generate it from Adobe's official [AEM Project Archetype](https://github.com/adobe/aem-project-archetype), following the documentation and archetype version appropriate for that environment. Do not copy a guessed AEM project structure into this folder.

## Current local prototype

The customer-facing reference page is `../landing-page-prototype/index.html`, styled by `styles.css` and enhanced by `app.js`. It is a standalone local prototype, not an AEM site. Its sections and current form behavior are the source for the proposed content model below; the page itself is not changed by this document.

The demo form sends a JSON request to the local backend at `POST /api/demo-requests` with the required properties:

```json
{
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "company": "string"
}
```

When the visitor opens a campaign preview, the page also includes an optional `campaignId` property containing the URL-encoded mock Workfront ID, for example `"campaignId": "MOCK-WF-12345678-ABCD-EF01-2345-6789ABCDEF01"`. This is campaign context, not a visitor-entered field; it is validated against current local campaign requests. Without it, the same form remains a general inquiry. No campaign name or personal details are placed in the preview URL.

The local backend uses a mock Marketo adapter. It stores only the generated mock lead ID and optional campaign ID in memory; it does not retain names, email addresses, or company details, call Adobe Marketo, send email, or contact a sales team. A future AEM form should submit to an approved backend endpoint, not directly to Marketo and never with Adobe credentials in browser code.

## Proposed page content model

Page-level metadata belongs in AEM page properties. Campaign copy belongs in authored components on the page. Section IDs and the form's API contract are implementation details, not visitor-editable content.

| Model area | Proposed fields | Notes |
| --- | --- | --- |
| Page metadata | `title`, `description`, `language` | Maps to the page's title, description, and language properties. Use the confirmed project's SEO/page-property conventions. |
| Header | `brandName`; `navigationItems[]` (`label`, `anchorTarget`); `demoCtaLabel`, `demoCtaTarget` | Navigation targets correspond to page section anchors. Header may be shared through the site template. |
| Hero | `eyebrow`, `heading`, `emphasis`, `description`, `primaryCtaLabel`, `primaryCtaTarget`, `secondaryCtaLabel`, `secondaryCtaTarget`, `supportNote` | Keep the core message concise. The product-board visual is a static illustration, not live product data. |
| Benefits | `eyebrow`, `heading`, `intro`, `benefits[]` (`title`, `description`, optional decorative `icon`) | Three entries: organize projects, clarify ownership, and track deadlines. |
| How it works | `eyebrow`, `heading`, `intro`, `steps[]` (`title`, `description`) | Three ordered steps: organize a project, assign work, and track progress. Displayed step numbers can be derived from order. |
| Demo request | `eyebrow`, `heading`, `description`, `formHeading`, `formIntro`, `fields[]`, `submitLabel`, `localServiceNotice`, `successMessage`, `errorMessages` | Fixed visitor field contract and optional campaign context are described below. Keep response messaging honest about the configured service. |
| Closing call to action | `eyebrow`, `heading`, `ctaLabel`, `ctaTarget` | Current target returns to the demo form. |
| Footer | `brandName`, `productNotice`, `backToTopLabel` | Keep the fictional-product/POC notice visible. |

### Demo form field model

These are the current form's field names, labels, browser input semantics, and backend payload keys. Preserve the payload keys if the AEM form is wired to the existing backend contract.

| Payload key / HTML `name` | Visitor label | Input type | Required | Autocomplete |
| --- | --- | --- | --- | --- |
| `firstName` | First name | Text | Yes | `given-name` |
| `lastName` | Last name | Text | Yes | `family-name` |
| `email` | Work email | Email | Yes | `email` |
| `company` | Company | Text | Yes | `organization` |

The current page performs browser required-field and email-format validation. Its status region announces success or failure accessibly. The endpoint, HTTP method, payload keys, validation rules, and status behavior should be treated as integration/implementation configuration, not freely editable campaign copy. The current local service notice says no real Marketo request or follow-up email is made.

The optional `campaignId` is non-authenticating context from a campaign preview URL, not a form field authors can add or edit. It must remain URL-encoded, match the mock Workfront ID format, and be validated by the backend against an active campaign record. The local adapter stores only mock lead and campaign IDs and adds a “Marketo mock” activity event to the associated campaign. A request without `campaignId` is still accepted as a general inquiry.

## Proposed AEM component mapping

These are logical component roles only. No component code, dialogs, templates, policies, or AEM resource types have been created.

| Current page area | Proposed AEM structure | Content and implementation notes |
| --- | --- | --- |
| Header and navigation | Shared page-template structure with a reusable header/navigation component | Configure the wordmark, section links, and demo CTA. Use the confirmed project's navigation capabilities where suitable. |
| Hero | Reusable campaign hero component | Author eyebrow, heading/emphasis, supporting copy, CTAs, and note. Keep the product-board illustration as a local, static component/asset; do not imply it is a live application. |
| Benefits | Benefits section container with reusable benefit-card items | Author section heading and the three benefit entries as a repeatable, ordered list. Icons are optional and decorative. |
| How it works | Steps section with reusable step items | Author the intro and ordered steps; numbers may be generated from item order. |
| Demo request | Dedicated demo-request form component | Render the four fixed fields with associated labels, required semantics, email input type, validation feedback, and an accessible status region. Configure the service endpoint on the server or through approved environment-specific configuration; do not expose credentials in authored content or client code. |
| Closing call to action | Reusable CTA section/component | Author the closing heading and CTA target, normally the demo form anchor. |
| Footer | Shared page-template structure or approved reusable footer | Include the FlowPilot wordmark and fictional-product/POC notice. |

Use the confirmed project's editable template and component policies to control which components authors can place and which sections are shared. Prefer suitable components supplied by the generated project/AEM Core Components; use custom components only for campaign-specific composition or behavior that those do not provide. Exact implementation choices depend on the target AEM version and project conventions.

## Access and tooling needed for a real implementation

Before generating or deploying an AEM project, confirm and obtain:

- The target type and version: AEM as a Cloud Service or a specific supported AEM 6.5 environment, plus author/publish environment URLs.
- Authorized AEM developer and content-author access, required permissions, and the approved deployment path. For Cloud Service, confirm the Cloud Manager program, environments, and pipeline/repository access; for other environments, confirm the supported deployment process.
- The archetype version and options approved for that environment, using Adobe's official AEM Project Archetype documentation.
- A local Java JDK and Maven version compatible with the selected archetype/AEM SDK, Git access, and any additional tools required by that version's official setup instructions.
- The appropriate AEM SDK/local runtime if local authoring and validation are required for the selected environment.
- Approved content, brand assets, accessibility requirements, and page-authoring workflow.

If the demo form is later connected to a real service, separately confirm the backend deployment, API contract, security/CORS/CSRF requirements, and approved Adobe integration access. Any Adobe credentials must remain server-side in an approved secrets store; they must never be embedded in the AEM page or browser JavaScript.

## Not implemented

- No AEM project has been generated or deployed, and no AEM environment or credentials are available.
- The local landing page, backend, and mock Marketo behavior remain separate from AEM.
- No real Marketo, Workfront, or other Adobe integration is configured by this content model.
