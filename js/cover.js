(function () {
  "use strict";

  var canvas = document.getElementById("cover-canvas");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dots = [];
  var ripples = [];
  var pointer = { x: -9999, y: -9999, active: false };
  var SPACING = 28;
  var width = 0;
  var height = 0;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    dots = [];
    var cols = Math.ceil(width / SPACING) + 1;
    var rows = Math.ceil(height / SPACING) + 1;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var x = c * SPACING;
        var y = r * SPACING;
        dots.push({ x: x, y: y, ox: x, oy: y, vx: 0, vy: 0 });
      }
    }
  }

  // Position of the pointer inside the canvas, from its position in the window.
  function locatePointer() {
    var rect = canvas.getBoundingClientRect();
    pointer.x = pointer.clientX - rect.left;
    pointer.y = pointer.clientY - rect.top;
  }

  // Scrolling moves the canvas under a still mouse: keep the dot ring under the cursor.
  window.addEventListener("scroll", function () {
    if (!pointer.active) return;
    locatePointer();
    var cover = canvas.parentElement;
    cover.style.setProperty("--mx", pointer.x + "px");
    cover.style.setProperty("--my", pointer.y + "px");
  }, { passive: true });

  function setPointer(e) {
    pointer.clientX = e.clientX;
    pointer.clientY = e.clientY;
    locatePointer();
    pointer.active = true;
    // Move the CSS spotlight with the pointer.
    var cover = canvas.parentElement;
    if (cover) {
      cover.style.setProperty("--mx", pointer.x + "px");
      cover.style.setProperty("--my", pointer.y + "px");
    }
  }

  canvas.addEventListener("pointermove", setPointer);
  var hold = null; // { start: ms } while the pointer is pressed
  var HOLD_MS = 900;

  canvas.addEventListener("pointerdown", function (e) {
    setPointer(e);
    ripples.push({ x: pointer.x, y: pointer.y, r: 0, life: 1 });
    hold = { start: performance.now() };
  });
  function endHold() {
    hold = null;
  }
  canvas.addEventListener("pointerup", endHold);
  canvas.addEventListener("pointercancel", endHold);
  canvas.addEventListener("pointerleave", function () {
    pointer.active = false;
    endHold();
  });

  var accent = "#ff5a36";
  var accent2 = "#2f6bff";
  var ink = "#15151a";

  function readColors() {
    accent = cssVar("--accent", accent);
    accent2 = cssVar("--accent-2", accent2);
    ink = cssVar("--text", ink);
  }

  function step() {
    ctx.clearRect(0, 0, width, height);

    // Ripples expand and fade.
    for (var i = ripples.length - 1; i >= 0; i--) {
      var rp = ripples[i];
      rp.r += 6;
      rp.life -= 0.018;
      if (rp.life <= 0) { ripples.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = rp.life * 0.6;
      ctx.lineWidth = 2;
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Press-and-hold selection ring: fills around the pointer, then completes with a ripple.
    if (hold && pointer.active) {
      var progress = Math.min((performance.now() - hold.start) / HOLD_MS, 1);
      ctx.beginPath();
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 2;
      ctx.arc(pointer.x, pointer.y, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 1;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.arc(pointer.x, pointer.y, 26, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
      ctx.stroke();
      if (progress >= 1) {
        ripples.push({ x: pointer.x, y: pointer.y, r: 0, life: 1.2 });
        hold = null;
      }
    }

    // Dots are pushed away by the pointer and spring back home.
    for (var d = 0; d < dots.length; d++) {
      var dot = dots[d];
      if (pointer.active) {
        var dx = dot.ox - pointer.x;
        var dy = dot.oy - pointer.y;
        var dist = Math.sqrt(dx * dx + dy * dy) || 0.001;
        var radius = 140;
        if (dist < radius) {
          var force = (1 - dist / radius) * 1.6;
          dot.vx += (dx / dist) * force;
          dot.vy += (dy / dist) * force;
        }
      }
      dot.vx += (dot.ox - dot.x) * 0.02;
      dot.vy += (dot.oy - dot.y) * 0.02;
      dot.vx *= 0.86;
      dot.vy *= 0.86;
      dot.x += dot.vx;
      dot.y += dot.vy;

      var displacement = Math.abs(dot.x - dot.ox) + Math.abs(dot.y - dot.oy);
      var size = 1.2 + Math.min(displacement * 0.25, 3);
      var moved = displacement > 4;
      // Dots near the pointer are lit; far dots fade into the dark.
      var lit = pointer.active
        ? Math.max(0, 1 - Math.hypot(dot.ox - pointer.x, dot.oy - pointer.y) / 260)
        : 0;
      ctx.beginPath();
      ctx.fillStyle = moved ? accent : ink;
      ctx.globalAlpha = moved ? 0.95 : Math.min(0.08 + lit * 0.7, 0.85);
      ctx.arc(dot.x, dot.y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (onScreen) requestAnimationFrame(step);
    else running = false;
  }

  // Stop drawing while the cover is scrolled out of view, so the gallery below scrolls lightly.
  var onScreen = true;
  var running = true;
  if (window.IntersectionObserver && !reduceMotion) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[entries.length - 1].isIntersecting;
      if (onScreen && !running) {
        running = true;
        requestAnimationFrame(step);
      }
    }).observe(canvas);
  }

  function start() {
    readColors();
    resize();
    if (reduceMotion) {
      // Draw one static frame of the grid.
      step();
      return;
    }
    requestAnimationFrame(step);
  }

  window.addEventListener("resize", function () {
    resize();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(readColors);
  }

  start();
})();
