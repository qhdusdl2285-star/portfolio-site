/* Home: the three keywords follow the scroll position through the hero. */
(function () {
  "use strict";

  var hero = document.getElementById("hero");
  var list = document.getElementById("keywords");
  if (!hero || !list) return;

  var cover = hero.querySelector(".cover");
  var items = list.querySelectorAll("li");
  var queued = false;
  var SPAN = 0.45; // all three words have had their turn after scrolling this share of the cover

  // Native scrolling is never intercepted: this only reads the position and styles the words.
  function update() {
    queued = false;
    var done = window.pageYOffset;
    var progress = Math.min(Math.max(done / (cover.offsetHeight * SPAN), 0), 1);
    var position = progress * (items.length - 1); // 0 = first word, items.length - 1 = last
    for (var i = 0; i < items.length; i++) {
      var lit = Math.max(0, 1 - Math.abs(position - i));
      items[i].style.setProperty("--lit", lit.toFixed(3));
      items[i].classList.toggle("is-active", Math.round(position) === i);
    }
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();

  var button = document.getElementById("to-works");
  var works = document.getElementById("works");
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (button && works) {
    button.addEventListener("click", function (e) {
      e.preventDefault();
      works.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    });
  }
})();
