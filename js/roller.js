(function () {
  "use strict";

  var track = document.getElementById("roller-track");
  if (!track) return;

  var items = track.querySelectorAll("li");
  var count = items.length - 1; // last item is a clone of the first, for a seamless loop
  var index = 0;
  var INTERVAL = 1800; // ms per word
  var TRANSITION = 900; // must match the CSS transition duration
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setActive(i) {
    var real = i % count;
    for (var k = 0; k < items.length; k++) {
      items[k].classList.toggle("is-active", k === real);
    }
  }

  function move(i) {
    track.style.setProperty("--i", i);
    setActive(i);
  }

  if (reduceMotion || count < 2) {
    setActive(0);
    return;
  }

  setActive(0);

  setInterval(function () {
    index++;
    move(index);

    if (index === count) {
      // Reached the cloned first word: after the slide, jump back to the real first word with no transition.
      setTimeout(function () {
        track.style.transition = "none";
        index = 0;
        move(0);
        // Force a reflow so the transition is applied again on the next move.
        void track.offsetHeight;
        track.style.transition = "";
      }, TRANSITION);
    }
  }, INTERVAL);
})();
