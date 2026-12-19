(function () {
  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const header = document.querySelector(".site-header");

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("nav-open");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("nav-open", open);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1100) closeNav();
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

    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true" && isValidEmail((input.value || "").trim())) {
        input.removeAttribute("aria-invalid");
        if (status) {
          status.textContent = "";
          status.classList.remove("is-error");
        }
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = (input.value || "").trim();

      if (!isValidEmail(email)) {
        input.setAttribute("aria-invalid", "true");
        if (status) {
          status.textContent = "Please enter a valid email address.";
          status.classList.add("is-error");
        }
        input.focus();
        return;
      }

      input.removeAttribute("aria-invalid");
      if (status) {
        status.textContent = "";
        status.classList.remove("is-error");
      }

      if (success) {
        form.hidden = true;
        success.hidden = false;
        success.focus();
        return;
      }

      form.reset();
      if (status) {
        status.classList.remove("is-error");
        status.textContent = "You're on the list. The Tidy in Ten Checklist is on its way.";
        status.setAttribute("tabindex", "-1");
        status.focus();
      }
    });
  }

  bindSignup("hero-signup", "hero-status", "hero-success");
  bindSignup("footer-signup", "footer-status");

  const track = document.getElementById("series-track");
  const prev = document.getElementById("series-prev");
  const next = document.getElementById("series-next");

  function scrollSeries(direction) {
    if (!track) return;
    const card = track.querySelector(".series-card");
    const amount = card ? card.getBoundingClientRect().width + 16 : 320;
    track.scrollBy({ left: direction * amount, behavior: "smooth" });
  }

  function updateSeriesButtons() {
    if (!track || !prev || !next) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 24;
    next.disabled = maxScroll <= 8 || track.scrollLeft >= maxScroll - 8;
  }

  if (prev) prev.addEventListener("click", function () { scrollSeries(-1); });
  if (next) next.addEventListener("click", function () { scrollSeries(1); });
  if (track) {
    track.addEventListener("scroll", updateSeriesButtons, { passive: true });
    track.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollSeries(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollSeries(-1);
      }
    });
    window.addEventListener("resize", updateSeriesButtons);
    updateSeriesButtons();
  }
})();
