// Plays each [data-demo] once when it scrolls into view.
// Without this script (or with reduced motion), demos show their final state.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  var root = document.documentElement;
  root.classList.add('js');

  function start() {
    var demos = document.querySelectorAll('[data-demo]');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-on');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    demos.forEach(function (el) { io.observe(el); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
