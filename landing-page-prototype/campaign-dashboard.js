"use strict";

const campaignForm = document.querySelector("#campaign-request-form");
const formStatus = document.querySelector("#campaign-form-status");
const submitButton = campaignForm.querySelector('button[type="submit"]');
const initialButtonContent = submitButton.innerHTML;
const campaignList = document.querySelector("#campaign-request-list");
const listStatus = document.querySelector("#request-list-status");
const mockWorkfrontIdPattern = /^MOCK-WF-[0-9A-F]{8}-(?:[0-9A-F]{4}-){3}[0-9A-F]{12}$/;
const fieldLabels = {
  campaignName: "Campaign name",
  productOffer: "Product or offer",
  targetAudience: "Target audience",
  campaignGoal: "Campaign goal",
  requestedLaunchDate: "Requested launch date",
  brief: "Brief or key message"
};

function setFormStatus(message, state) {
  formStatus.textContent = message;
  formStatus.classList.toggle("is-error", state === "error");
  formStatus.classList.toggle("is-success", state === "success");
  formStatus.classList.toggle("is-loading", state === "loading");
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("The local API returned an unreadable response.");
  }

  if (!response.ok) {
    const apiError = result.error || {};
    const fieldDetails = Object.entries(apiError.fields || {})
      .map(([field, message]) => `${fieldLabels[field] || field}: ${message}`)
      .join(" ");
    const message = apiError.message || "The request could not be completed.";
    throw new Error(fieldDetails ? `${message} ${fieldDetails}` : message);
  }

  return result;
}

function formatLaunchDate(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeZone: "UTC"
  }).format(date);
}

function createDetail(label, value) {
  const container = document.createElement("div");
  container.className = "campaign-detail";

  const term = document.createElement("dt");
  term.textContent = label;
  const description = document.createElement("dd");
  description.textContent = value;

  container.append(term, description);
  return container;
}

function createCampaignCard(campaignRequest) {
  const card = document.createElement("article");
  card.className = "campaign-request-card";

  const header = document.createElement("div");
  header.className = "campaign-card-header";

  const titleGroup = document.createElement("div");
  titleGroup.className = "campaign-card-title";

  const title = document.createElement("h3");
  title.textContent = campaignRequest.campaignName;
  const mockId = document.createElement("p");
  mockId.className = "campaign-mock-id";
  mockId.textContent = campaignRequest.mockWorkfrontId;
  titleGroup.append(title, mockId);

  if (mockWorkfrontIdPattern.test(campaignRequest.mockWorkfrontId)) {
    const previewLink = document.createElement("a");
    const previewUrl = `/?campaignId=${encodeURIComponent(campaignRequest.mockWorkfrontId)}`;
    previewLink.className = "campaign-preview-link";
    previewLink.href = previewUrl;
    previewLink.target = "_blank";
    previewLink.rel = "noopener noreferrer";
    previewLink.textContent = "Preview page";
    titleGroup.append(previewLink);
  }

  const status = document.createElement("span");
  status.className = "campaign-status";
  status.textContent = campaignRequest.status;
  header.append(titleGroup, status);
  card.append(header);

  const details = document.createElement("dl");
  details.className = "campaign-details";
  details.append(
    createDetail("Product or offer", campaignRequest.productOffer),
    createDetail("Target audience", campaignRequest.targetAudience),
    createDetail("Campaign goal", campaignRequest.campaignGoal),
    createDetail("Requested launch", formatLaunchDate(campaignRequest.requestedLaunchDate)),
    createDetail("Brief or key message", campaignRequest.brief)
  );
  card.append(details);

  for (const event of campaignRequest.activity) {
    const activity = document.createElement("div");
    activity.className = "campaign-activity";

    const label = document.createElement("span");
    label.className = "campaign-activity-label";
    label.textContent = event.label;

    const message = document.createElement("p");
    message.textContent = event.message;

    const time = document.createElement("time");
    time.dateTime = event.timestamp;
    time.textContent = new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date(event.timestamp));

    activity.append(label, message, time);
    card.append(activity);
  }

  return card;
}

function renderCampaignRequests(requests) {
  campaignList.replaceChildren();

  if (requests.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "campaign-empty-state";
    emptyState.textContent = "No campaign requests yet. Submit the form to start the local workflow.";
    campaignList.append(emptyState);
    return;
  }

  for (const campaignRequest of requests) {
    campaignList.append(createCampaignCard(campaignRequest));
  }
}

async function loadCampaignRequests() {
  campaignList.setAttribute("aria-busy", "true");
  listStatus.classList.remove("is-error");
  listStatus.textContent = "Loading campaign requests...";

  try {
    const result = await requestJson("/api/campaign-requests", {
      headers: { Accept: "application/json" }
    });
    const requests = result.campaignRequests;
    renderCampaignRequests(requests);
    listStatus.textContent = requests.length === 1
      ? "1 request in this server session."
      : `${requests.length} requests in this server session.`;
  } catch (error) {
    campaignList.replaceChildren();
    listStatus.classList.add("is-error");
    listStatus.textContent = error instanceof TypeError
      ? "Could not reach the local backend. Make sure it is running and reload this page."
      : error instanceof Error
        ? error.message
        : "Campaign requests could not be loaded.";
  } finally {
    campaignList.setAttribute("aria-busy", "false");
  }
}

campaignForm.addEventListener("invalid", () => {
  setFormStatus("Complete all required fields and provide a valid launch date.", "error");
}, true);

campaignForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!campaignForm.reportValidity()) {
    return;
  }

  setFormStatus("Submitting to the local Workfront mock...", "loading");
  submitButton.disabled = true;
  submitButton.textContent = "Submitting request...";

  const formData = new FormData(campaignForm);
  const campaignRequest = {
    campaignName: String(formData.get("campaignName")).trim(),
    productOffer: String(formData.get("productOffer")).trim(),
    targetAudience: String(formData.get("targetAudience")).trim(),
    campaignGoal: String(formData.get("campaignGoal")).trim(),
    requestedLaunchDate: String(formData.get("requestedLaunchDate")).trim(),
    brief: String(formData.get("brief")).trim()
  };

  try {
    const result = await requestJson(campaignForm.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(campaignRequest)
    });
    setFormStatus(result.message, "success");
    campaignForm.reset();
    await loadCampaignRequests();
  } catch (error) {
    setFormStatus(error instanceof TypeError
      ? "Could not reach the local backend. Make sure it is running and try again."
      : error instanceof Error
        ? error.message
        : "The campaign request could not be submitted.", "error");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = initialButtonContent;
  }
});

loadCampaignRequests();
