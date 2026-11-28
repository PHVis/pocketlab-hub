// Pauses the looping gel animation on request, and while it is off screen.
(function () {
  var gel = document.getElementById('gel');
  var btn = document.getElementById('gel-toggle');
  if (!gel || !btn) return;
  var userPaused = false;
  function apply(visible) {
    gel.classList.toggle('is-paused', userPaused || !visible);
  }
  btn.addEventListener('click', function () {
    userPaused = !userPaused;
    btn.textContent = userPaused ? 'Play' : 'Pause';
    btn.setAttribute('aria-pressed', String(userPaused));
    apply(true);
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      apply(entries[0].isIntersecting);
    }).observe(gel);
  }
})();
