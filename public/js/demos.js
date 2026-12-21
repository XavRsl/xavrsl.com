// Plays each [data-demo] once when it scrolls into view.
// Without this script (or with reduced motion), demos show their final state.
// Also shows a busy label on the submit button of [data-busy] forms (Diagnostic flash).
(function () {
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.hasAttribute || !form.hasAttribute('data-busy')) return;
    var btn = form.querySelector('[data-busy-label]');
    if (!btn) return;
    btn.setAttribute('data-label', btn.innerHTML);
    btn.textContent = btn.getAttribute('data-busy-label');
    btn.disabled = true;
  });
  // Coming back with the browser's back button: restore the button
  window.addEventListener('pageshow', function () {
    document.querySelectorAll('[data-busy-label][data-label]').forEach(function (btn) {
      btn.innerHTML = btn.getAttribute('data-label');
      btn.removeAttribute('data-label');
      btn.disabled = false;
    });
  });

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
