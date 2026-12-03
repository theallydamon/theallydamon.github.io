/* Shared enquiry form for the creator and SMM pages. */
const CONTACT_ENDPOINT = "https://script.google.com/macros/s/AKfycbyHK0iLFi-CPVd0xA6vY0Kz7T_hVb4gDAhZ3D92K_8kSHAp43xIKTbl6aYPEuUZ6bAJ/exec";

function initContactForm(opts) {
  const form = document.getElementById(opts.formId);
  if (!form) return;
  const errorBox = document.getElementById(opts.errorId);
  const success = document.getElementById(opts.successId);

  const submitButton = form.querySelector('button[type="submit"]');
  let submitting = false;
  submitButton.disabled = false;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (submitting) return;
    if (errorBox) errorBox.hidden = true;
    if (success) success.hidden = true;

    /* Honeypot: hidden from people, bots tend to fill it in. If it has a
       value, treat the submission as spam and silently drop it. */
    if (form.elements.company_website && form.elements.company_website.value.trim() !== "") return;

    const name = form.elements.name.value.trim();
    const brand = form.elements.brand.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.campaign ? form.elements.campaign.value.trim() : "";

    if (!name || !brand || !email) {
      if (errorBox) { errorBox.textContent = "Please fill in your name, " + opts.brandLabel + " and email."; errorBox.hidden = false; }
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (errorBox) { errorBox.textContent = "That email doesn't look right, please check it."; errorBox.hidden = false; }
      return;
    }

    const data = { type: opts.type, name: name, brand: brand, email: email, campaign: message, company_website: "" };

    submitting = true;
    if (submitButton) submitButton.disabled = true;

    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        credentials: "omit",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Enquiry request failed");
      const result = await response.json();
      if (result.ok !== true) throw new Error("Enquiry was not saved");
      form.reset();
      if (success) success.hidden = false;
    } catch {
      if (errorBox) {
        errorBox.textContent = "Couldn’t submit your enquiry. Please try again.";
        errorBox.hidden = false;
      }
    } finally {
      submitting = false;
      if (submitButton) submitButton.disabled = false;
    }
  });
}

