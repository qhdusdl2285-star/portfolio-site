(function () {
  "use strict";

  var root = document.documentElement;

  // Mobile menu toggle
  var toggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");

  if (toggle && navLinks) {
    toggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Elements that share the same light and press feedback on every page.
  var LIGHT_SELECTOR = ".btn, .chip, .work, .card, .contact-form button";
  document.querySelectorAll(LIGHT_SELECTOR).forEach(function (el) {
    el.classList.add("light");
  });

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Page-wide spotlight (the same light used on the cover).
  if (!reduceMotion) {
    document.addEventListener("pointermove", function (e) {
      root.style.setProperty("--gx", e.clientX + "px");
      root.style.setProperty("--gy", e.clientY + "px");

      // Position the sheen inside whichever light element the pointer is over.
      var el = e.target && e.target.closest ? e.target.closest(".light") : null;
      if (el) {
        var rect = el.getBoundingClientRect();
        el.style.setProperty("--lx", (e.clientX - rect.left) + "px");
        el.style.setProperty("--ly", (e.clientY - rect.top) + "px");
      }
    });
  }

  // Press feedback: a soft ripple at the pointer on every light element.
  document.addEventListener("pointerdown", function (e) {
    var el = e.target && e.target.closest ? e.target.closest(".light") : null;
    if (!el || reduceMotion) return;

    var rect = el.getBoundingClientRect();
    var ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = (e.clientX - rect.left) + "px";
    ripple.style.top = (e.clientY - rect.top) + "px";
    el.appendChild(ripple);
    ripple.addEventListener("animationend", function () {
      ripple.remove();
    });
  });

  // Contact form: no backend yet, so it only shows a confirmation message.
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");

  if (form && status) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      status.textContent = window.BB_I18N ? window.BB_I18N.t("form_sent") : "";
      form.reset();
    });
  }
})();
