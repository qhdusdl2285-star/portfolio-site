(function () {
  "use strict";

  // Works come from content.json, so the grid can be edited without touching code.
  var DATA_URL = "content.json";

  var bento = document.getElementById("bento");
  var filterButtons = document.querySelectorAll(".filter-btn");
  var viewButtons = document.querySelectorAll("[data-view]");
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

  var works = [];          // all .work elements, in order
  var currentFilter = "all";
  var currentView = "grid";
  var visible = [];        // works that pass the current filter
  var cinemaIndex = 0;

  // ---------- Text helpers ----------
  function tr(key) {
    return window.BB_I18N ? window.BB_I18N.t(key) : key;
  }

  function currentLang() {
    return window.BB_I18N ? window.BB_I18N.lang : "ko";
  }

  // Pick the text for the current language, falling back to Korean.
  function pick(obj) {
    if (!obj) return "";
    return obj[currentLang()] || obj.ko || "";
  }

  function titleOf(work) { return pick(work._item.title); }
  function descOf(work) { return pick(work._item.desc); }
  function catOf(work) { return tr("cat_" + work._item.cat); }

  // ---------- Media helpers ----------
  // Paint a work's picture (image or gradient) onto any element with the .work-media look.
  function paint(el, item) {
    if (item.image) {
      el.style.backgroundImage = 'url("' + item.image + '")';
      el.style.removeProperty("--media");
    } else {
      el.style.backgroundImage = "";
      el.style.setProperty("--media", item.gradient || "none");
    }
  }

  // ---------- Build the grid from data ----------
  function buildWorks(items) {
    bento.innerHTML = "";

    works = items.map(function (item) {
      var btn = document.createElement("button");
      btn.className = "work light";
      btn.type = "button";
      btn.setAttribute("data-cat", item.cat);
      btn._item = item;

      var thumb = document.createElement("span");
      thumb.className = "work-thumb";
      var media = document.createElement("span");
      media.className = "work-media";
      media.setAttribute("aria-hidden", "true");
      paint(media, item);
      thumb.appendChild(media);

      var caption = document.createElement("span");
      caption.className = "work-caption";

      btn.appendChild(thumb);
      btn.appendChild(caption);
      bento.appendChild(btn);

      if (item.video) {
        var el = document.createElement("video");
        el.className = "work-video";
        el.muted = true;
        el.loop = true;
        el.playsInline = true;
        el.preload = "none";
        el.src = item.video;
        thumb.appendChild(el);

        // Hover plays the video; leaving pauses it and returns to the still.
        btn.addEventListener("pointerenter", function () {
          btn.classList.add("is-playing");
          el.play().catch(function () {});
        });
        btn.addEventListener("pointerleave", function () {
          el.pause();
          btn.classList.remove("is-playing");
        });
      }

      // Distance blur: the farther a card is from the hovered one, the softer it gets.
      btn.addEventListener("pointerenter", function () { applyBlur(btn); });
      btn.addEventListener("click", function () { openDetail(btn); });

      return btn;
    });

    refreshTexts();
    updateCounts();
    applyFilter();
  }

  // Captions and category labels follow the selected language.
  function refreshTexts() {
    works.forEach(function (work) {
      work.querySelector(".work-caption").textContent = titleOf(work);
    });
  }

  function updateCounts() {
    filterButtons.forEach(function (btn) {
      var key = btn.getAttribute("data-filter");
      var count = key === "all"
        ? works.length
        : works.filter(function (w) { return w.getAttribute("data-cat") === key; }).length;
      var sup = btn.querySelector(".filter-count");
      if (sup) sup.textContent = String(count);
    });
  }

  // ---------- Distance blur ----------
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

  bento.addEventListener("pointerleave", clearBlur);

  // ---------- Filters ----------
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

  function renderCinema() {
    if (!visible.length) return;
    var n = visible.length;
    var work = visible[cinemaIndex];
    var item = work._item;
    var prev = visible[(cinemaIndex - 1 + n) % n];
    var next = visible[(cinemaIndex + 1) % n];

    stopCinemaVideo();
    paint(cinemaMedia, item);
    paint(filmPrevMedia, prev._item);
    paint(filmNextMedia, next._item);

    // Side frames only make sense when there is more than one work.
    filmPrev.hidden = n < 2;
    filmNext.hidden = n < 2;

    if (item.video) {
      cinemaVideo.src = item.video;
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
  function openDetail(work) {
    if (!dialog || !dialog.showModal) return;
    var item = work._item;
    if (item.image) {
      caseMedia.setAttribute("style", "background: #0d0d11 url('" + item.image + "') center / contain no-repeat;");
    } else {
      caseMedia.setAttribute("style", "background: " + (item.gradient || "#0d0d11") + ";");
    }
    caseCat.textContent = catOf(work);
    caseTitle.textContent = titleOf(work);
    caseDesc.textContent = descOf(work);
    dialog.showModal();
  }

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

  // Re-render texts when the language changes.
  document.addEventListener("langchange", function () {
    refreshTexts();
    if (currentView === "cinema") renderCinema();
  });

  // ---------- Load ----------
  fetch(DATA_URL, { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("content.json " + res.status);
      return res.json();
    })
    .then(function (data) {
      buildWorks(data.works || []);
    })
    .catch(function (err) {
      console.error(err);
      bento.textContent = "작품 목록을 불러오지 못했습니다.";
    });
})();
