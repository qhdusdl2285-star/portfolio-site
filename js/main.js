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

  // Contact email comes from content.json so it can be changed without editing HTML.
  var emailLinks = document.querySelectorAll("[data-email]");
  if (emailLinks.length) {
    fetch("content.json", { cache: "no-store" })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data || !data.contact || !data.contact.email) return;
        emailLinks.forEach(function (a) {
          a.href = "mailto:" + data.contact.email;
          a.textContent = data.contact.email;
        });
      })
      .catch(function () { /* keep the HTML fallback */ });
  }

  // Contact form: Web3Forms forwards each message to the owner's inbox.
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");

  if (form && status) {
    var button = form.querySelector('button[type="submit"]');

    // data-i18n keeps the message translated if the language changes afterwards.
    var showStatus = function (key) {
      status.setAttribute("data-i18n", key);
      status.textContent = window.BB_I18N ? window.BB_I18N.t(key) : "";
    };

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (button.disabled) return;

      var payload = {};
      new FormData(form).forEach(function (value, name) { payload[name] = value; });

      // Without a key nothing can be delivered: say so and keep what was typed.
      if (!payload.access_key) {
        showStatus("form_error");
        return;
      }

      button.disabled = true;
      showStatus("form_sending");

      var abort = window.AbortController ? new AbortController() : null;
      var timer = abort ? setTimeout(function () { abort.abort(); }, 15000) : null;

      fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload),
        signal: abort ? abort.signal : undefined
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (!data || !data.success) throw new Error("rejected");
          showStatus("form_sent");
          form.reset();
        })
        .catch(function () { showStatus("form_error"); })
        .then(function () {
          clearTimeout(timer);
          button.disabled = false;
        });
    });
  }
})();
