(function () {
  "use strict";

  var filterButtons = document.querySelectorAll(".filter-btn");
  var works = document.querySelectorAll(".work");
  var dialog = document.getElementById("case-dialog");
  var closeBtn = document.getElementById("case-close");
  var caseMedia = document.getElementById("case-media");
  var caseCat = document.getElementById("case-cat");
  var caseTitle = document.getElementById("case-title");
  var caseDesc = document.getElementById("case-desc");

  // Photo works: set the image from data-img in JS so the path resolves from this page.
  works.forEach(function (work) {
    var img = work.getAttribute("data-img");
    if (img) {
      work.querySelector(".work-media").style.backgroundImage = 'url("' + img + '")';
    }
  });

  // Hover concept panel: each card reveals its one-line concept, taken from data-desc.
  works.forEach(function (work) {
    var reveal = document.createElement("span");
    reveal.className = "work-reveal";
    reveal.textContent = work.getAttribute("data-desc") || "";
    work.appendChild(reveal);
  });

  // Category filter
  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");

      filterButtons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === btn));
      });

      works.forEach(function (work) {
        var match = filter === "all" || work.getAttribute("data-cat") === filter;
        work.hidden = !match;
      });
    });
  });

  // Case detail dialog
  works.forEach(function (work) {
    work.addEventListener("click", function () {
      if (!dialog || !dialog.showModal) return;

      var img = work.getAttribute("data-img");
      if (img) {
        caseMedia.setAttribute("style", "background: url('" + img + "') center / cover no-repeat;");
      } else {
        caseMedia.setAttribute("style", work.getAttribute("style") || "");
      }
      caseCat.textContent = work.getAttribute("data-label") || "";
      caseTitle.textContent = work.getAttribute("data-title") || "";
      caseDesc.textContent = work.getAttribute("data-desc") || "";
      dialog.showModal();
    });
  });

  if (closeBtn && dialog) {
    closeBtn.addEventListener("click", function () {
      dialog.close();
    });

    // Close when clicking the backdrop (outside the dialog box).
    dialog.addEventListener("click", function (e) {
      var rect = dialog.getBoundingClientRect();
      var inside =
        e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (!inside) dialog.close();
    });
  }
})();
