(function () {
  "use strict";

  var REPO = "qhdusdl2285-star/portfolio-site";
  var API = "https://api.github.com/repos/" + REPO + "/contents/";
  var TOKEN_KEY = "gh_token";
  var DEFAULT_GRADIENT = "linear-gradient(135deg, #2f6bff, #6a3cff)";
  var CATS = [
    ["3d", "3D · 라이팅"],
    ["ui", "UI/UX"],
    ["engine", "게임 엔진"],
    ["level", "레벨 디자인"]
  ];

  var editLang = "ko";
  var state = null; // { contact: {...}, works: [...] } mirrors content.json

  function el(id) { return document.getElementById(id); }

  function node(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // ---------- Token (stored in this browser only) ----------
  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; }
  }

  function setToken(value) {
    try { localStorage.setItem(TOKEN_KEY, value); } catch (e) { /* storage unavailable */ }
  }

  function clearToken() {
    try { localStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ }
  }

  function refreshTokenBox() {
    el("token-box").hidden = !!getToken();
  }

  function status(message, isError) {
    var s = el("edit-status");
    s.textContent = message;
    s.style.color = isError ? "#ff8a8a" : "";
  }

  // ---------- GitHub API ----------
  function authHeaders(token) {
    return {
      "Authorization": "Bearer " + token,
      "Accept": "application/vnd.github+json"
    };
  }

  function utf8ToBase64(text) {
    return btoa(unescape(encodeURIComponent(text)));
  }

  function bytesToBase64(buffer) {
    var bytes = new Uint8Array(buffer);
    var binary = "";
    var CHUNK = 0x8000;
    for (var i = 0; i < bytes.length; i += CHUNK) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
    }
    return btoa(binary);
  }

  // Returns the current sha of a file, or null if it does not exist yet.
  function getSha(path, token) {
    return fetch(API + path, { headers: authHeaders(token), cache: "no-store" }).then(function (res) {
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("읽기 실패 " + res.status);
      return res.json().then(function (data) { return data.sha; });
    });
  }

  function putFile(path, base64, message, token) {
    return getSha(path, token).then(function (sha) {
      var body = { message: message, content: base64 };
      if (sha) body.sha = sha;
      return fetch(API + path, {
        method: "PUT",
        headers: Object.assign({ "Content-Type": "application/json" }, authHeaders(token)),
        body: JSON.stringify(body)
      }).then(function (res) {
        if (res.ok) return res.json();
        if (res.status === 401 || res.status === 403) throw new Error("토큰 권한이 없거나 만료되었습니다.");
        return res.text().then(function (t) { throw new Error("저장 실패 " + res.status + " " + t.slice(0, 120)); });
      });
    });
  }

  // ---------- Card helpers ----------
  function text(obj) {
    return obj ? (obj[editLang] || "") : "";
  }

  function setText(obj, value) {
    obj[editLang] = value;
  }

  function paint(media, item) {
    if (item.image) {
      media.style.backgroundImage = 'url("' + item.image + '")';
      media.style.removeProperty("--media");
    } else {
      media.style.backgroundImage = "";
      media.style.setProperty("--media", item.gradient || DEFAULT_GRADIENT);
    }
  }

  function toolButton(label, title, onClick) {
    var b = node("button", "edit-tool", label);
    b.type = "button";
    b.title = title;
    b.setAttribute("aria-label", title);
    b.addEventListener("click", onClick);
    return b;
  }

  // ---------- Rendering ----------
  function render() {
    var grid = el("edit-grid");
    grid.innerHTML = "";

    if (!state.works.length) {
      grid.appendChild(node("p", "edit-empty", "작품이 없습니다. '+ 작품 추가'를 눌러 주세요."));
      return;
    }

    state.works.forEach(function (item, index) {
      grid.appendChild(card(item, index));
    });
  }

  function card(item, index) {
    var art = node("article", "edit-card");

    // Thumbnail with move/delete tools on top.
    var thumb = node("div", "work-thumb");
    var media = node("div", "work-media");
    media.setAttribute("aria-hidden", "true");
    paint(media, item);
    thumb.appendChild(media);

    var tools = node("div", "edit-tools");
    tools.appendChild(toolButton("←", "앞으로", function () { move(index, -1); }));
    tools.appendChild(toolButton("→", "뒤로", function () { move(index, 1); }));
    tools.appendChild(toolButton("✕", "삭제", function () { removeAt(index); }));
    thumb.appendChild(tools);
    art.appendChild(thumb);

    // Title and description: click to edit in place.
    var title = node("p", "edit-title", text(item.title));
    title.contentEditable = "true";
    title.spellcheck = false;
    title.addEventListener("keydown", function (e) { if (e.key === "Enter") e.preventDefault(); });
    title.addEventListener("input", function () {
      item.title = item.title || {};
      setText(item.title, title.textContent.trim());
    });
    art.appendChild(title);

    var desc = node("p", "edit-desc", text(item.desc));
    desc.contentEditable = "true";
    desc.spellcheck = false;
    desc.addEventListener("input", function () {
      item.desc = item.desc || {};
      setText(item.desc, desc.textContent.trim());
    });
    art.appendChild(desc);

    // Category, image path, and photo upload.
    var meta = node("div", "edit-meta");

    var cat = node("select");
    CATS.forEach(function (pair) {
      var opt = node("option", null, pair[1]);
      opt.value = pair[0];
      if (item.cat === pair[0]) opt.selected = true;
      cat.appendChild(opt);
    });
    cat.addEventListener("change", function () { item.cat = cat.value; });
    meta.appendChild(cat);

    var path = node("input");
    path.type = "text";
    path.placeholder = "works/사진.jpg";
    path.value = item.image || "";
    path.addEventListener("change", function () {
      var v = path.value.trim();
      if (v) item.image = v; else delete item.image;
      paint(media, item);
    });
    meta.appendChild(path);

    var upload = node("label", "chip", "사진");
    var file = node("input");
    file.type = "file";
    file.accept = "image/*";
    file.hidden = true;
    file.addEventListener("change", function () {
      if (file.files && file.files[0]) uploadPhoto(index, file.files[0]);
      file.value = "";
    });
    upload.appendChild(file);
    meta.appendChild(upload);

    art.appendChild(meta);
    return art;
  }

  // ---------- Actions ----------
  function move(index, delta) {
    var target = index + delta;
    if (target < 0 || target >= state.works.length) return;
    var tmp = state.works[index];
    state.works[index] = state.works[target];
    state.works[target] = tmp;
    render();
  }

  function removeAt(index) {
    var item = state.works[index];
    var name = text(item.title) || "이 작품";
    if (!window.confirm("'" + name + "'을(를) 삭제할까요? 저장을 눌러야 반영됩니다.")) return;
    state.works.splice(index, 1);
    render();
  }

  function addWork() {
    state.works.push({
      cat: "ui",
      gradient: DEFAULT_GRADIENT,
      title: { ko: "새 작품", en: "New work", zh: "新作品" },
      desc: { ko: "", en: "", zh: "" }
    });
    render();
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  }

  function uploadPhoto(index, file) {
    var token = getToken();
    if (!token) { status("먼저 토큰을 입력하세요.", true); refreshTokenBox(); return; }

    var safe = file.name.replace(/[^A-Za-z0-9._-]/g, "-");
    var path = "works/" + Date.now() + "-" + safe;
    status("사진 업로드 중…");

    file.arrayBuffer()
      .then(function (buffer) {
        return putFile(path, bytesToBase64(buffer), "Upload " + path, token);
      })
      .then(function () {
        state.works[index].image = path;
        render();
        status("사진을 올렸습니다. 저장을 눌러야 사이트에 반영됩니다.");
      })
      .catch(function (err) { status(err.message, true); });
  }

  function save() {
    var token = getToken();
    if (!token) { status("먼저 토큰을 입력하세요.", true); refreshTokenBox(); return; }

    status("저장 중…");
    var json = JSON.stringify(state, null, 2) + "\n";

    putFile("content.json", utf8ToBase64(json), "Edit works (via /edit)", token)
      .then(function () {
        status("저장했습니다. 몇 분 안에 사이트에 반영됩니다.");
      })
      .catch(function (err) { status(err.message, true); });
  }

  // ---------- Setup ----------
  function loadContent() {
    return fetch("content.json", { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("content.json " + res.status);
        return res.json();
      })
      .then(function (data) {
        state = {
          contact: data.contact || {},
          works: Array.isArray(data.works) ? data.works : []
        };
        render();
        status("작품 " + state.works.length + "개를 불러왔습니다.");
      })
      .catch(function (err) { status("불러오기 실패: " + err.message, true); });
  }

  el("token-save").addEventListener("click", function () {
    var value = el("token-input").value.trim();
    if (!value) { status("토큰을 입력하세요.", true); return; }
    setToken(value);
    el("token-input").value = "";
    refreshTokenBox();
    status("토큰을 저장했습니다. 이 브라우저에서만 사용됩니다.");
  });

  el("clear-token").addEventListener("click", function () {
    clearToken();
    refreshTokenBox();
    status("이 브라우저의 토큰을 지웠습니다.");
  });

  el("add-work").addEventListener("click", addWork);
  el("save").addEventListener("click", save);

  document.querySelectorAll("[data-edit-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      editLang = btn.getAttribute("data-edit-lang");
      document.querySelectorAll("[data-edit-lang]").forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === btn));
      });
      if (state) render();
    });
  });

  refreshTokenBox();
  loadContent();
})();
