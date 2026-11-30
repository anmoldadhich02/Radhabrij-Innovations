(() => {
  const key = 'radhabrij-site-theme';
  const root = document.documentElement;
  function apply(value) {
    const light = value === 'light';
    root.dataset.siteTheme = light ? 'light' : 'dark';
    const toggle = document.querySelector('.site-theme-toggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(light));
      toggle.title = light ? 'Switch to dark theme' : 'Switch to light theme';
    }
  }
  try { apply(localStorage.getItem(key)); } catch { apply('dark'); }
  document.addEventListener('DOMContentLoaded', () => {
    apply(root.dataset.siteTheme);
    document.querySelector('.site-theme-toggle').addEventListener('click', () => {
      apply(root.dataset.siteTheme === 'light' ? 'dark' : 'light');
      try { localStorage.setItem(key, root.dataset.siteTheme); } catch { /* In-memory preference still works. */ }
    });
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
})();
