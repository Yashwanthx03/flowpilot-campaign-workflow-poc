const form = document.querySelector("#demo-form");
const statusMessage = document.querySelector("#form-status");

form.addEventListener("invalid", () => {
  statusMessage.textContent = "Please complete all fields and enter a valid work email.";
  statusMessage.classList.remove("is-success");
  statusMessage.classList.add("is-error");
}, true);

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  statusMessage.classList.remove("is-error");
  statusMessage.classList.add("is-success");
  statusMessage.textContent = "Your demo request was received by this local prototype. No details were sent or saved.";
  form.reset();
});
