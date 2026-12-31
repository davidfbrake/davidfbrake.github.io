
/* Honor the device preference unless the visitor explicitly chooses a theme. */
(function () {
  var key = 'dfb-portfolio-theme';
  var root = document.documentElement;
  var media = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var preference = null;
  try {
    var saved = window.localStorage.getItem(key);
    if (saved === 'light' || saved === 'dark') preference = saved;
  } catch (error) { /* Theme switching still works without storage. */ }
  function systemTheme() { return media && media.matches ? 'dark' : 'light'; }
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#2b1721' : '#39101f');
    var button = document.getElementById('theme-toggle');
    if (button) {
      var isDark = theme === 'dark';
      button.setAttribute('aria-pressed', String(isDark));
      button.querySelector('.theme-state').textContent = isDark ? 'On' : 'Off';
    }
  }
  applyTheme(preference || systemTheme());
  document.addEventListener('DOMContentLoaded', function () {
    var button = document.getElementById('theme-toggle');
    if (!button) return;
    applyTheme(preference || systemTheme());
    button.addEventListener('click', function () {
      preference = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(preference);
      try { window.localStorage.setItem(key, preference); } catch (error) { /* Keep preference for this page. */ }
    });
    button.hidden = false;
    if (media) {
      var followSystem = function () { if (!preference) applyTheme(systemTheme()); };
      if (typeof media.addEventListener === 'function') media.addEventListener('change', followSystem);
      else if (typeof media.addListener === 'function') media.addListener(followSystem);
    }
  });
}());
