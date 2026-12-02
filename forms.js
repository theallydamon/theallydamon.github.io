// Assemble the agency's address when a visitor opens an email draft.
function agencyEmailDraft(subject, body = "") {
  const recipient = ["tarryn", "contractors.org.za"].join("@");
  return "mailto:" + recipient + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}

function initAgencyEnquiry({ formId, errorId, statusId, subject, brandLabel }) {
  for (const link of document.querySelectorAll("[data-agency-email]")) {
    link.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      window.location.href = agencyEmailDraft(subject);
    });
  }

  const form = document.getElementById(formId);
  const error = document.getElementById(errorId);
  const status = document.getElementById(statusId);
  const submit = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    error.hidden = true;
    status.hidden = true;
    const details = new FormData(form);
    if (details.get("company_website").trim()) return;

    const name = details.get("name").trim();
    const brand = details.get("brand").trim();
    const email = details.get("email").trim();
    const brief = details.get("campaign").trim();
    if (!name || !brand || !form.elements.email.validity.valid) {
      error.textContent = "Enter your name, " + brandLabel + " and a valid email address.";
      error.hidden = false;
      return;
    }

    const body = ["Name: " + name, "Brand or business: " + brand, "Reply email: " + email, "", brief].join("\r\n");
    window.location.href = agencyEmailDraft(subject, body);
    status.hidden = false;
  });

  submit.disabled = false;
}
