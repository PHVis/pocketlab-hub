// On touch screens there is no hover: play a card's zoom while it sits in the middle of the screen.
(function () {
  if (!window.matchMedia || !matchMedia('(hover: none)').matches || !('IntersectionObserver' in window)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle('is-playing', e.isIntersecting); });
  }, { rootMargin: '-30% 0px -30% 0px' });
  document.querySelectorAll('.card').forEach(function (c) { io.observe(c); });
})();
