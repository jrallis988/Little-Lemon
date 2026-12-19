(function () {
  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const header = document.querySelector(".site-header");

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeNav();
  });

  document.addEventListener("click", function (event) {
    if (!nav || !toggle || !header) return;
    if (!header.contains(event.target)) closeNav();
  });

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function bindSignup(formId, statusId, successId) {
    const form = document.getElementById(formId);
    if (!form) return;

    const status = document.getElementById(statusId);
    const success = successId ? document.getElementById(successId) : null;
    const input = form.querySelector('input[type="email"]');

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = (input.value || "").trim();

      if (!isValidEmail(email)) {
        if (status) {
          status.textContent = "Please enter a valid email address.";
          status.classList.add("is-error");
        }
        input.focus();
        return;
      }

      if (status) {
        status.textContent = "";
        status.classList.remove("is-error");
      }

      if (success) {
        form.hidden = true;
        success.hidden = false;
        return;
      }

      form.reset();
      if (status) {
        status.classList.remove("is-error");
        status.textContent = "You're on the list. The Tidy in Ten Checklist is on its way.";
      }
    });
  }

  bindSignup("hero-signup", "hero-status", "hero-success");
  bindSignup("footer-signup", "footer-status");
})();
