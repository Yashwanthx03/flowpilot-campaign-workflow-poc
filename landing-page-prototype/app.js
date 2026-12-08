const form = document.querySelector("#demo-form");
const statusMessage = document.querySelector("#form-status");
const submitButton = form.querySelector('button[type="submit"]');
const initialButtonContent = submitButton.innerHTML;

form.addEventListener("invalid", () => {
  statusMessage.textContent = "Please complete all fields and enter a valid work email.";
  statusMessage.classList.remove("is-success");
  statusMessage.classList.add("is-error");
}, true);

form.addEventListener("submit", async (event) => {
  event.preventDefault();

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
