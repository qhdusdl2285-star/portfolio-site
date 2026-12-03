(function () {
  "use strict";

  var works = Array.prototype.slice.call(document.querySelectorAll(".work"));
  var filterButtons = document.querySelectorAll(".filter-btn");
  var viewButtons = document.querySelectorAll("[data-view]");
  var bento = document.getElementById("bento");
  var cinema = document.getElementById("cinema");
  var cinemaMedia = document.getElementById("cinema-media");
  var cinemaVideo = document.getElementById("cinema-video");
  var cinemaTitle = document.getElementById("cinema-title");
  var cinemaCat = document.getElementById("cinema-cat");
  var cinemaFill = document.getElementById("cinema-fill");
  var filmstrip = document.getElementById("filmstrip");
  var cinemaCount = document.getElementById("cinema-count");
  var cinemaPrev = document.getElementById("cinema-prev");
  var cinemaNext = document.getElementById("cinema-next");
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

  // Filmstrip: one thumbnail per visible work, under the screen in cinema view.
  function buildFilmstrip() {
    filmstrip.innerHTML = "";
    visible.forEach(function (work, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "film-frame";
      btn.setAttribute("role", "listitem");
      btn.setAttribute("aria-label", work.getAttribute("data-title") || "");
      var img = work.getAttribute("data-img");
      if (img) {
        btn.style.backgroundImage = 'url("' + img + '")';
      } else {
        var media = work.querySelector(".work-media");
        btn.style.backgroundImage = media ? media.style.getPropertyValue("--media") : "";
      }
      btn.addEventListener("click", function () {
        cinemaIndex = i;
        renderCinema();
      });
      filmstrip.appendChild(btn);
    });
  }

  function applyFilter() {
    works.forEach(function (work) {
      var match = currentFilter === "all" || work.getAttribute("data-cat") === currentFilter;
      work.hidden = !match;
    });
    visible = works.filter(function (work) { return !work.hidden; });
    if (cinemaIndex >= visible.length) cinemaIndex = 0;
    buildFilmstrip();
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

  // ---------- Cinema view ----------
  function stopCinemaVideo() {
    cinemaVideo.pause();
    cinemaVideo.removeAttribute("src");
    cinemaVideo.hidden = true;
  }

  function renderCinema() {
    if (!visible.length) return;
    var work = visible[cinemaIndex];
    var img = work.getAttribute("data-img");
    var video = work.getAttribute("data-video");
    var media = work.querySelector(".work-media");

    stopCinemaVideo();
    cinemaMedia.classList.toggle("photo", !!img);
    if (img) {
      cinemaMedia.style.backgroundImage = 'url("' + img + '")';
      cinemaMedia.style.removeProperty("--media");
    } else {
      cinemaMedia.style.backgroundImage = "";
      cinemaMedia.style.setProperty("--media", media ? media.style.getPropertyValue("--media") : "");
    }

    if (video) {
      cinemaVideo.src = video;
      cinemaVideo.hidden = false;
      cinemaVideo.play().catch(function () {});
    }

    cinemaCat.textContent = work.getAttribute("data-label") || "";
    cinemaTitle.textContent = work.getAttribute("data-title") || "";
    cinemaCount.textContent = (cinemaIndex + 1) + " / " + visible.length;
    cinemaFill.style.width = ((cinemaIndex + 1) / visible.length * 100) + "%";

    var frames = filmstrip.querySelectorAll(".film-frame");
    frames.forEach(function (frame, i) {
      frame.setAttribute("aria-current", String(i === cinemaIndex));
    });
    if (frames[cinemaIndex]) {
      frames[cinemaIndex].scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    }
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
  cinemaNext.addEventListener("click", function () { step(1); });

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

    dialog.addEventListener("click", function (e) {
      var rect = dialog.getBoundingClientRect();
      var inside =
        e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (!inside) dialog.close();
    });
  }

  applyFilter();
})();
