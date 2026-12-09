const form = document.querySelector("#demo-form");
const statusMessage = document.querySelector("#form-status");
const submitButton = form.querySelector('button[type="submit"]');
const initialButtonContent = submitButton.innerHTML;
const campaignPreviewNotice = document.querySelector("#campaign-preview-notice");
const mockWorkfrontIdPattern = /^MOCK-WF-[0-9A-F]{8}-(?:[0-9A-F]{4}-){3}[0-9A-F]{12}$/;
const campaignIds = new URLSearchParams(window.location.search).getAll("campaignId");
const hasCampaignContext = campaignIds.length > 0;
const campaignId = campaignIds.length === 1 && mockWorkfrontIdPattern.test(campaignIds[0])
  ? campaignIds[0]
  : null;
const invalidCampaignContext = hasCampaignContext && campaignId === null;

if (hasCampaignContext) {
  campaignPreviewNotice.hidden = false;
  if (invalidCampaignContext) {
    campaignPreviewNotice.classList.add("is-error");
    campaignPreviewNotice.textContent = "This campaign preview link is invalid. Open a current preview link from the campaign dashboard.";
  } else {
    campaignPreviewNotice.textContent = `Campaign preview · ${campaignId}`;
  }
}

form.addEventListener("invalid", () => {
  statusMessage.textContent = "Please complete all fields and enter a valid work email.";
  statusMessage.classList.remove("is-success");
  statusMessage.classList.add("is-error");
}, true);

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (invalidCampaignContext) {
    statusMessage.textContent = "This campaign preview link is invalid. Open a current preview link from the campaign dashboard.";
    statusMessage.classList.remove("is-success");
    statusMessage.classList.add("is-error");
    return;
  }

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  statusMessage.textContent = "";
  statusMessage.classList.remove("is-error", "is-success");
  submitButton.disabled = true;
  submitButton.textContent = "Sending request...";

  const formData = new FormData(form);
  const demoRequest = {
    firstName: String(formData.get("firstName")).trim(),
    lastName: String(formData.get("lastName")).trim(),
    email: String(formData.get("email")).trim(),
    company: String(formData.get("company")).trim()
  };
  if (campaignId) {
    demoRequest.campaignId = campaignId;
  }

  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(demoRequest)
    });

    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error("The local API returned an unreadable response. Please try again.");
    }

    if (!response.ok) {
      throw new Error(result.error?.message || "The demo request could not be accepted.");
    }

    statusMessage.classList.add("is-success");
    statusMessage.textContent = result.message;
    form.reset();
  } catch (error) {
    statusMessage.classList.add("is-error");
    statusMessage.textContent = error instanceof TypeError
      ? "Could not reach the local backend. Make sure it is running and try again."
      : error instanceof Error
        ? error.message
        : "The demo request could not be sent. Please try again.";
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = initialButtonContent;
  }
});
