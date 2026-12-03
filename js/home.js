/* Home: the three keywords follow the scroll position through the hero. */
(function () {
  "use strict";

  var hero = document.getElementById("hero");
  var list = document.getElementById("keywords");
  if (!hero || !list) return;

  var cover = hero.querySelector(".cover");
  var items = list.querySelectorAll("li");
  var current = -1;

  function update() {
    // 0 while the hero starts under the header, 1 when its pinned stretch is used up.
    var travel = hero.offsetHeight - cover.offsetHeight;
    var done = (parseFloat(getComputedStyle(cover).top) || 0) - hero.getBoundingClientRect().top;
    var progress = travel > 0 ? Math.min(Math.max(done / travel, 0), 1) : 0;
    var index = Math.min(Math.floor(progress * items.length), items.length - 1);
    if (index === current) return;
    current = index;
    for (var i = 0; i < items.length; i++) items[i].classList.toggle("is-active", i === index);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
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
