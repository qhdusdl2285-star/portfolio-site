(function () {
  "use strict";

  var works = Array.prototype.slice.call(document.querySelectorAll(".work"));
  var filterButtons = document.querySelectorAll(".filter-btn");
  var viewButtons = document.querySelectorAll("[data-view]");
  var bento = document.getElementById("bento");
  var cinema = document.getElementById("cinema");
  var cinemaMedia = document.getElementById("cinema-media");
  var cinemaVideo = document.getElementById("cinema-video");
  var filmPrev = document.getElementById("film-prev");
  var filmNext = document.getElementById("film-next");
  var filmPrevMedia = document.getElementById("film-prev-media");
  var filmNextMedia = document.getElementById("film-next-media");
  var cinemaCat = document.getElementById("cinema-cat");
  var cinemaTitle = document.getElementById("cinema-title");
  var cinemaCount = document.getElementById("cinema-count");
  var cinemaPrev = document.getElementById("cinema-prev");
  var cinemaForward = document.getElementById("cinema-forward");
  var dialog = document.getElementById("case-dialog");
  var closeBtn = document.getElementById("case-close");
  var caseMedia = document.getElementById("case-media");
  var caseCat = document.getElementById("case-cat");
  var caseTitle = document.getElementById("case-title");
  var caseDesc = document.getElementById("case-desc");

  var currentFilter = "all";
  var currentView = "grid";
  var visible = [];
  var cinemaIndex = 0;

  // Set photo and video sources in JS so paths resolve from this page.
  works.forEach(function (work) {
    var media = work.querySelector(".work-media");
    var img = work.getAttribute("data-img");
    var video = work.getAttribute("data-video");
    var thumb = work.querySelector(".work-thumb");

    if (img && media) {
      media.style.backgroundImage = 'url("' + img + '")';
      media.classList.add("photo");
    }

    if (video && thumb) {
      var el = document.createElement("video");
      el.className = "work-video";
      el.muted = true;
      el.loop = true;
      el.playsInline = true;
      el.preload = "none";
      el.src = video;
      thumb.appendChild(el);

      // Hover plays the video; leaving pauses it and returns to the still.
      work.addEventListener("pointerenter", function () {
        work.classList.add("is-playing");
        el.play().catch(function () {});
      });
      work.addEventListener("pointerleave", function () {
        el.pause();
        work.classList.remove("is-playing");
      });
    }
  });

  // Distance blur: the farther a card is from the hovered one, the softer it gets.
  var BLUR_PER_PX = 1 / 110; // blur added per pixel of distance between card centres
  var BLUR_MAX = 6;          // px

  function centreOf(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function applyBlur(hovered) {
    var c = centreOf(hovered);
    works.forEach(function (w) {
      if (w.hidden) return;
      if (w === hovered) {
        w.style.filter = "none";
        return;
      }
      var p = centreOf(w);
      var d = Math.hypot(p.x - c.x, p.y - c.y);
      var b = Math.min(d * BLUR_PER_PX, BLUR_MAX);
      w.style.filter = b > 0.2 ? "blur(" + b.toFixed(2) + "px)" : "none";
    });
  }

  function clearBlur() {
    works.forEach(function (w) { w.style.filter = ""; });
  }

  works.forEach(function (w) {
    w.addEventListener("pointerenter", function () { applyBlur(w); });
  });
  bento.addEventListener("pointerleave", clearBlur);

  function applyFilter() {
    works.forEach(function (work) {
      var match = currentFilter === "all" || work.getAttribute("data-cat") === currentFilter;
      work.hidden = !match;
    });
    visible = works.filter(function (work) { return !work.hidden; });
    if (cinemaIndex >= visible.length) cinemaIndex = 0;
    if (currentView === "cinema") renderCinema();
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      currentFilter = btn.getAttribute("data-filter");
      filterButtons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === btn));
      });
      applyFilter();
    });
  });

  // ---------- Cinema view (film strip) ----------
  function stopCinemaVideo() {
    cinemaVideo.pause();
    cinemaVideo.removeAttribute("src");
    cinemaVideo.hidden = true;
  }

  // Translated copy comes from js/i18n.js, keyed by each work's data-key.
  function tr(key) {
    return window.BB_I18N ? window.BB_I18N.t(key) : key;
  }

  function titleOf(work) { return tr(work.getAttribute("data-key") + "_title"); }
  function descOf(work) { return tr(work.getAttribute("data-key") + "_desc"); }
  function catOf(work) { return tr("cat_" + work.getAttribute("data-cat")); }

  // Paint a work's picture onto one film frame.
  function setFrame(frame, work) {
    var img = work.getAttribute("data-img");
    var media = work.querySelector(".work-media");
    frame.classList.toggle("photo", !!img);
    if (img) {
      frame.style.backgroundImage = 'url("' + img + '")';
      frame.style.removeProperty("--media");
    } else {
      frame.style.backgroundImage = "";
      frame.style.setProperty("--media", media ? media.style.getPropertyValue("--media") : "");
    }
  }

  function renderCinema() {
    if (!visible.length) return;
    var n = visible.length;
    var work = visible[cinemaIndex];
    var video = work.getAttribute("data-video");
    var prev = visible[(cinemaIndex - 1 + n) % n];
    var next = visible[(cinemaIndex + 1) % n];

    stopCinemaVideo();
    setFrame(cinemaMedia, work);
    setFrame(filmPrevMedia, prev);
    setFrame(filmNextMedia, next);

    // Side frames only make sense when there is more than one work.
    filmPrev.hidden = n < 2;
    filmNext.hidden = n < 2;

    if (video) {
      cinemaVideo.src = video;
      cinemaVideo.hidden = false;
      cinemaVideo.play().catch(function () {});
    }

    cinemaCat.textContent = catOf(work);
    cinemaTitle.textContent = titleOf(work);
    cinemaCount.textContent = (cinemaIndex + 1) + " / " + n;
  }

  function step(delta) {
    if (!visible.length) return;
    cinemaIndex = (cinemaIndex + delta + visible.length) % visible.length;
    renderCinema();
  }

  function setView(mode) {
    currentView = mode;
    viewButtons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-view") === mode));
    });

    var isCinema = mode === "cinema";
    bento.hidden = isCinema;
    cinema.hidden = !isCinema;
    document.body.classList.toggle("cinema-mode", isCinema);

    if (isCinema) {
      cinemaIndex = 0;
      renderCinema();
    } else {
      stopCinemaVideo();
    }
  }

  viewButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setView(btn.getAttribute("data-view"));
    });
  });

  cinemaPrev.addEventListener("click", function () { step(-1); });
  cinemaForward.addEventListener("click", function () { step(1); });

  document.addEventListener("keydown", function (e) {
    if (currentView !== "cinema" || (dialog && dialog.open)) return;
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  // ---------- Detail dialog (grid click) ----------
  works.forEach(function (work) {
    work.addEventListener("click", function () {
      if (!dialog || !dialog.showModal) return;
      var img = work.getAttribute("data-img");
      if (img) {
        caseMedia.setAttribute("style", "background: #0d0d11 url('" + img + "') center / contain no-repeat;");
      } else {
        var m = work.querySelector(".work-media");
        caseMedia.setAttribute("style", "background: " + (m ? m.style.getPropertyValue("--media") : "#0d0d11") + ";");
      }
      caseCat.textContent = catOf(work);
      caseTitle.textContent = titleOf(work);
      caseDesc.textContent = descOf(work);
      dialog.showModal();
    });
  });

  if (closeBtn && dialog) {
    closeBtn.addEventListener("click", function () {
      dialog.close();
    });

    dialog.addEventListener("click", function (e) {
      var rect = dialog.getBoundingClientRect();
      var inside =
        e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (!inside) dialog.close();
    });
  }

  // Re-render the cinema caption and frames when the language changes.
  document.addEventListener("langchange", function () {
    if (currentView === "cinema") renderCinema();
  });

  applyFilter();
})();
