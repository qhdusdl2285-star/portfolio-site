/* Works gallery used by index.html and gallery.html. Renders into the [data-works] element
   and fills it from content.json. Load with defer, after js/i18n.js. */
(function () {
  "use strict";

  var root = document.querySelector("[data-works]");
  if (!root) return;

  // i18n.js translates the data-i18n elements once the document is ready.
  root.innerHTML = `
  <div class="controls">
    <div class="filters" id="filters" role="group" aria-label="분야 필터"></div>
    <div class="view-group" role="group" aria-label="보기 방식">
      <button class="view" type="button" data-view="grid" aria-pressed="true" data-i18n="view_grid">그리드</button>
      <button class="view" type="button" data-view="cinema" aria-pressed="false" data-i18n="view_cinema">시네마</button>
    </div>
  </div>

    <section class="grid-wrap" id="grid-wrap" aria-label="그리드 보기">
      <div id="grid"></div>
    </section>

    <section class="cine" id="cine" aria-label="시네마틱 보기">
      <div class="stage" id="stage">
        <div class="panel side left" id="side-left">
          <div class="layer sharp"><div class="pano"><div class="img" data-pano></div></div></div>
          <div class="layer soft"><div class="pano"><div class="img" data-pano></div></div><div class="soft-shade"></div></div>
        </div>

        <div class="panel center" id="screen">
          <div class="layer sharp"><div class="pano"><div class="img" data-pano></div></div></div>
          <button class="play" type="button" id="play-btn" aria-label="작품 상세 보기">▶</button>
        </div>

        <div class="panel side right" id="side-right">
          <div class="layer sharp"><div class="pano"><div class="img" data-pano></div></div></div>
          <div class="layer soft"><div class="pano"><div class="img" data-pano></div></div><div class="soft-shade"></div></div>
        </div>
      </div>

      <div class="cine-bar">
        <div class="cine-info">
          <span id="counter">1 / 1</span>
          <span class="cur-title" id="cur-title"></span>
        </div>
        <div class="cine-nav" id="cine-nav">
          <button class="arrow" type="button" id="prev" aria-label="이전 작품">←</button>
          <button class="arrow" type="button" id="next" aria-label="다음 작품">→</button>
        </div>
      </div>
    </section>

  <dialog class="viewer" id="detail" aria-labelledby="detail-title">
    <button class="viewer-close" type="button" id="detail-close" aria-label="닫기">✕</button>
    <div class="viewer-scroll" id="detail-scroll">
      <article class="viewer-sheet" id="detail-sheet" tabindex="-1">
        <header class="viewer-head">
          <div class="viewer-cat" id="detail-cat"></div>
          <h2 id="detail-title"></h2>
          <p class="viewer-sub" id="detail-sub"></p>
        </header>
        <div id="detail-shots"></div>
        <footer class="viewer-foot">
          <section id="detail-tools-block">
            <h3 data-i18n="tools_label">사용 툴</h3>
            <ul class="tool-list" id="detail-tools"></ul>
          </section>
          <section>
            <h3 data-i18n="notes_label">작업 노트</h3>
            <p class="viewer-notes" id="detail-notes"></p>
          </section>
        </footer>
      </article>
    </div>
  </dialog>
  `;

  // Works come from content.json; edit that file to add or change works.
  var DATA_URL = "content.json";
  var CATS = ["ui", "engine", "level", "3d"];
  var FALLBACK = "#16161c"; // dark background for frames without a usable photo
  var ITEMS = []; // raw entries from content.json
  var WORKS = []; // the same entries with text in the current language

  function tr(key) { return window.BB_I18N.t(key); }

  // Pick the text for the current language, falling back to Korean.
  // A plain string is used as it is in every language.
  function pick(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[window.BB_I18N.lang] || obj.ko || "";
  }

  function localize() {
    WORKS = ITEMS.map(function (p) {
      return {
        cat: p.cat,
        title: pick(p.title),
        desc: pick(p.desc),
        subtitle: pick(p.subtitle),
        description: pick(p.description),
        tools: p.tools || [],
        details: (p.details || []).map(function (d) {
          return { type: d.type, src: d.src, poster: d.poster, caption: pick(d.caption) };
        }),
        // Photo covers the frame; the dark colour underneath shows if the file is missing.
        bg: p.image
          ? 'url("' + p.image + '") center / cover no-repeat, ' + FALLBACK
          : p.gradient || FALLBACK
      };
    });
  }

  var COLS = 5;
  // Blur by grid distance d (in cards): neighbours stay nearly sharp, 2+ cards away gets strong blur.
  var NEAR_BLUR = 1.5;   // d < 1.5  (directly adjacent, incl. diagonal)
  var FAR_BLUR_MIN = 6;  // d >= 2
  var FAR_BLUR_MAX = 8;  // cap
  var HOVER_FR = 1.8;    // hovered column's share inside its row

  var filter = "all";
  var view = "grid";
  var visible = [];
  var idx = 0;

  var grid = document.getElementById("grid");
  var filtersEl = document.getElementById("filters");

  function bgOf(item) { return item.bg || "#111"; }

  // ---------- Filters ----------
  function buildFilters() {
    var keys = ["all"].concat(CATS);
    filtersEl.innerHTML = "";
    keys.forEach(function (key) {
      var count = key === "all" ? WORKS.length : WORKS.filter(function (w) { return w.cat === key; }).length;
      var btn = document.createElement("button");
      btn.className = "filter";
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(key === filter));
      btn.textContent = tr(key === "all" ? "filter_all" : "filter_" + key);
      var sup = document.createElement("sup");
      sup.textContent = count;
      btn.appendChild(sup);
      btn.addEventListener("click", function () {
        filter = key;
        idx = 0;
        refresh();
      });
      filtersEl.appendChild(btn);
    });
  }

  function syncFilterButtons() {
    var keys = ["all"].concat(CATS);
    Array.prototype.forEach.call(filtersEl.children, function (btn, i) {
      btn.setAttribute("aria-pressed", String(keys[i] === filter));
    });
  }

  // ---------- Grid (rows of COLS cards so the hover push stays inside a row) ----------
  function buildGrid() {
    grid.innerHTML = "";
    visible = WORKS.filter(function (w) { return filter === "all" || w.cat === filter; });

    for (var start = 0, r = 0; start < visible.length; start += COLS, r++) {
      var row = document.createElement("div");
      row.className = "row";
      visible.slice(start, start + COLS).forEach(function (item, c) {
        var listIndex = start + c;
        var card = document.createElement("button");
        card.className = "tile";
        card.type = "button";
        card.dataset.r = r;
        card.dataset.c = c;
        card.dataset.i = listIndex;

        var thumb = document.createElement("div");
        thumb.className = "thumb";
        var media = document.createElement("div");
        media.className = "media";
        media.style.background = bgOf(item);
        thumb.appendChild(media);

        var cap = document.createElement("div");
        cap.className = "cap";
        cap.textContent = item.title;

        card.appendChild(thumb);
        card.appendChild(cap);
        card.addEventListener("click", function () {
          openDetail(listIndex);
        });
        row.appendChild(card);
      });
      grid.appendChild(row);
    }
  }

  // Blur and fade cards by how far they are from the hovered one (in grid steps).
  function applyBlur(hovered) {
    var r0 = +hovered.dataset.r;
    var c0 = +hovered.dataset.c;
    grid.querySelectorAll(".tile").forEach(function (card) {
      var d = Math.hypot(+card.dataset.r - r0, +card.dataset.c - c0);
      if (d === 0) {
        card.style.filter = "none";
        card.style.opacity = "1";
        return;
      }
      var b = d < 1.5
        ? NEAR_BLUR
        : Math.min(FAR_BLUR_MIN + (d - 2) * 1, FAR_BLUR_MAX);
      var o = Math.max(0.4, 1 - d * 0.15);
      card.style.filter = "blur(" + b.toFixed(2) + "px)";
      card.style.opacity = o.toFixed(2);
    });
  }

  function clearBlur() {
    grid.querySelectorAll(".tile").forEach(function (card) {
      card.style.filter = "";
      card.style.opacity = "";
    });
  }

  // Hovered card's column in its row gets a larger share; the others in that row shrink.
  function setRowHover(card) {
    var row = card.parentElement;
    var hoveredCol = +card.dataset.c;
    var cols = [];
    for (var i = 0; i < COLS; i++) {
      cols.push("minmax(0, " + (i === hoveredCol ? HOVER_FR : 1) + "fr)");
    }
    row.style.gridTemplateColumns = cols.join(" ");
  }

  function clearRowHover() {
    grid.querySelectorAll(".row").forEach(function (row) {
      row.style.gridTemplateColumns = "";
    });
  }

  // Full reset: every card back to size, position, sharpness and full opacity.
  function resetAll() {
    clearBlur();
    clearRowHover();
  }

  // Hovering a card: reset the other rows (so no stale expansion stays), then apply this card's effect.
  grid.addEventListener("pointerover", function (e) {
    var card = e.target.closest ? e.target.closest(".tile") : null;
    if (!card) return;
    grid.querySelectorAll(".row").forEach(function (row) {
      if (row !== card.parentElement) row.style.gridTemplateColumns = "";
    });
    applyBlur(card);
    setRowHover(card);
  });

  // Leaving a card to anything outside the grid, or leaving the grid itself, resets everything.
  grid.querySelectorAll(".tile").forEach(function (card) {
    card.addEventListener("pointerleave", function (e) {
      var next = e.relatedTarget;
      if (!next || !next.closest || !next.closest(".tile")) resetAll();
    });
  });

  grid.addEventListener("pointerleave", resetAll);

  // Safety net: if the pointer is anywhere outside the grid, nothing stays hovered.
  document.addEventListener("pointermove", function (e) {
    if (!e.target.closest || !e.target.closest("#grid")) resetAll();
  });

  // ---------- Cinematic ----------
  // Every [data-pano] element shows the same picture, sliced by its panel's position.
  var panoImgs = document.querySelectorAll("[data-pano]");

  // Cross-fade a picture layer to a new background: fade out, swap, fade in.
  function crossFade(el, bg) {
    clearTimeout(el._fadeTimer);
    el.style.opacity = "0";
    el._fadeTimer = setTimeout(function () {
      el.style.background = bg;
      el.style.opacity = "1";
    }, 260);
  }

  function renderCinema() {
    var n = visible.length;
    if (!n) return;
    idx = ((idx % n) + n) % n;

    var item = visible[idx];

    panoImgs.forEach(function (el) { crossFade(el, bgOf(item)); });

    document.getElementById("counter").textContent = (idx + 1) + " / " + n;
    document.getElementById("cur-title").textContent = item.title;
    document.getElementById("side-left").hidden = n < 2;
    document.getElementById("side-right").hidden = n < 2;
    document.getElementById("cine-nav").hidden = n < 2;
  }

  function step(delta) {
    idx += delta;
    renderCinema();
  }

  document.getElementById("prev").addEventListener("click", function () { step(-1); });
  document.getElementById("next").addEventListener("click", function () { step(1); });
  document.getElementById("side-left").addEventListener("click", function () { step(-1); });
  document.getElementById("side-right").addEventListener("click", function () { step(1); });
  document.getElementById("play-btn").addEventListener("click", function () { openDetail(idx); });

  document.addEventListener("keydown", function (e) {
    if (view !== "cinema" || dialog.open) return;
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  // ---------- Project viewer ----------
  var dialog = document.getElementById("detail");
  var scroller = document.getElementById("detail-scroll");
  var sheet = document.getElementById("detail-sheet");
  var shots = document.getElementById("detail-shots");
  var closeTimer = 0;

  function byId(id) { return document.getElementById(id); }

  // One extra cut or breakdown step: an image, or a video when type is "video".
  function buildShot(d, number) {
    var fig = document.createElement("figure");
    fig.className = "shot";
    var media;
    if (d.type === "video") {
      media = document.createElement("video");
      media.controls = true;
      media.playsInline = true;
      media.preload = "metadata";
      if (d.poster) media.poster = d.poster;
      media.setAttribute("aria-label", d.caption);
    } else {
      media = document.createElement("img");
      media.loading = "lazy";
      media.decoding = "async";
      media.alt = d.caption;
    }
    media.addEventListener("error", function () {
      var box = document.createElement("div");
      box.className = "missing";
      box.textContent = tr("media_missing");
      media.replaceWith(box);
    });
    media.src = d.src;
    fig.appendChild(media);

    var cap = document.createElement("figcaption");
    var label = (number < 10 ? "0" : "") + number;
    cap.textContent = d.caption ? label + " / " + d.caption : label;
    fig.appendChild(cap);
    return fig;
  }

  function openDetail(i) {
    var item = visible[i];
    if (!item) return;
    byId("detail-cat").textContent = tr("filter_" + item.cat);
    byId("detail-title").textContent = item.title;
    byId("detail-sub").textContent = item.subtitle || item.desc;
    byId("detail-notes").textContent = item.description || item.desc;

    shots.innerHTML = "";
    item.details.forEach(function (d, n) { shots.appendChild(buildShot(d, n + 1)); });
    if (!item.details.length) {
      var empty = document.createElement("p");
      empty.className = "viewer-empty";
      empty.textContent = tr("details_empty");
      shots.appendChild(empty);
    }

    var tools = byId("detail-tools");
    tools.innerHTML = "";
    item.tools.forEach(function (name) {
      var li = document.createElement("li");
      li.textContent = name;
      tools.appendChild(li);
    });
    // Keep the column so the notes stay aligned, but hide an empty tool heading.
    byId("detail-tools-block").style.visibility = item.tools.length ? "" : "hidden";

    document.documentElement.classList.add("modal-open");
    dialog.showModal();
    scroller.scrollTop = 0;
    sheet.focus({ preventScroll: true });
  }

  function closeDetail() {
    if (!dialog.open || closeTimer) return;
    dialog.classList.add("is-closing");
    closeTimer = setTimeout(function () { dialog.close(); }, 250);
  }

  dialog.addEventListener("close", function () {
    clearTimeout(closeTimer);
    closeTimer = 0;
    dialog.classList.remove("is-closing");
    document.documentElement.classList.remove("modal-open");
    shots.innerHTML = ""; // also stops any playing video
  });

  byId("detail-close").addEventListener("click", closeDetail);
  // ESC fires "cancel": close with the same fade.
  dialog.addEventListener("cancel", function (e) {
    e.preventDefault();
    closeDetail();
  });
  // A click on the dark area around the sheet closes the viewer.
  scroller.addEventListener("click", function (e) {
    if (e.target === scroller) closeDetail();
  });

  // ---------- View switch ----------
  function setView(mode) {
    view = mode;
    root.classList.toggle("is-cinema", mode === "cinema");
    document.querySelectorAll(".view").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.dataset.view === mode));
    });
    if (mode === "cinema") {
      resetAll();
      renderCinema();
    }
  }

  document.querySelectorAll(".view").forEach(function (btn) {
    btn.addEventListener("click", function () { setView(btn.dataset.view); });
  });

  function refresh() {
    syncFilterButtons();
    buildGrid();
    if (view === "cinema") renderCinema();
  }

  function rebuild() {
    localize();
    buildFilters();
    buildGrid();
    if (view === "cinema") renderCinema();
    if (dialog.open) dialog.close();
  }

  // Re-render texts when the language changes.
  document.addEventListener("langchange", rebuild);

  setView("grid");
  fetch(DATA_URL, { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("content.json " + res.status);
      return res.json();
    })
    .then(function (data) {
      ITEMS = data.works || [];
      rebuild();
    })
    .catch(function (err) {
      console.error(err);
      grid.innerHTML = "";
      var p = document.createElement("p");
      p.className = "notice";
      p.textContent = tr("load_failed");
      grid.appendChild(p);
    });
})();
