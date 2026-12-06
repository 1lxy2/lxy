/* 深浅色切换。默认浅色，选择记在 localStorage。 */
(function () {
  var root = document.documentElement;
  var btn = document.querySelector('[data-theme-toggle]');
  if (!btn) return;

  function current() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function sync() {
    var dark = current() === 'dark';
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    btn.setAttribute('aria-label', dark ? '切换到浅色' : '切换到深色');
    btn.setAttribute('title', dark ? '切换到浅色' : '切换到深色');
  }

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (e) {}
    sync();
  }

  sync();

  btn.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (document.startViewTransition && !reduce) {
      document.startViewTransition(function () { apply(next); });
    } else {
      apply(next);
    }
  });
})();
