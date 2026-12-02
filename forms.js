/* Shared contact form and email helpers for the creator and SMM pages.
   The Apps Script endpoint returns an opaque response to browsers, so a
   completed request can't confirm delivery. Network failures are reported. */
const CONTACT_ENDPOINT = "https://script.google.com/macros/s/AKfycbyHK0iLFi-CPVd0xA6vY0Kz7T_hVb4gDAhZ3D92K_8kSHAp43xIKTbl6aYPEuUZ6bAJ/exec";

function initContactForm(opts) {
  const form = document.getElementById(opts.formId);
  if (!form) return;
  const errorBox = document.getElementById(opts.errorId);
  const wrap = document.getElementById(opts.wrapId);
  const success = document.getElementById(opts.successId);

  const submitButton = form.querySelector('button[type="submit"]');
  let submitting = false;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (submitting) return;
    if (errorBox) errorBox.hidden = true;

    /* Honeypot: hidden from people, bots tend to fill it in. If it has a
       value, treat the submission as spam and silently drop it. */
    if (form.company_website && form.company_website.value.trim() !== "") return;

    const name = form.name.value.trim();
    const brand = form.brand.value.trim();
    const email = form.email.value.trim();
    const message = form.campaign ? form.campaign.value.trim() : "";

    if (!name || !brand || !email) {
      if (errorBox) { errorBox.textContent = "Please fill in your name, " + opts.brandLabel + " and email."; errorBox.hidden = false; }
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (errorBox) { errorBox.textContent = "That email doesn't look right, please check it."; errorBox.hidden = false; }
      return;
    }

    const data = { type: opts.type, name: name, brand: brand, email: email, campaign: message };

    submitting = true;
    if (submitButton) submitButton.disabled = true;

    try {
      await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(data)
      });
      if (wrap) wrap.hidden = true;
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

/* Rebuilds an email address (and its mailto link) only once a real browser
   runs this script, so the address never sits in the page's raw HTML for a
   scraper to lift. Visitors see and can click it completely normally. */
function revealEmail(id, user, domain, subject) {
  const el = document.getElementById(id);
  if (!el) return;
  const address = user + "@" + domain;
  el.textContent = address;
  el.setAttribute("href", "mailto:" + address + (subject ? ("?subject=" + encodeURIComponent(subject)) : ""));
}
