(function () {
  const key = 'lymair-theme';
  const root = document.documentElement;
  const preference = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  let savedTheme = null;

  try {
    savedTheme = localStorage.getItem(key);
  } catch (error) {
    console.warn('LymAir: unable to read the saved theme.', error);
  }
  if (savedTheme !== 'dark' && savedTheme !== 'light') savedTheme = null;

  function applyTheme() {
    const dark = savedTheme ? savedTheme === 'dark' : Boolean(preference && preference.matches);
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    const button = document.querySelector('.lym-theme-toggle');
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      const label = root.lang === 'en' ? 'Dark theme' : 'Ночная тема';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    }
  }

  function initialize() {
    const button = document.querySelector('.lym-theme-toggle');
    if (!button) return;
    button.addEventListener('click', function () {
      savedTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(key, savedTheme);
      } catch (error) {
        console.warn('LymAir: unable to save the theme.', error);
      }
      applyTheme();
    });
    new MutationObserver(applyTheme).observe(root, { attributes: true, attributeFilter: ['lang'] });
    applyTheme();
  }

  applyTheme();
  if (preference) {
    const onSystemChange = function () { if (!savedTheme) applyTheme(); };
    if (preference.addEventListener) preference.addEventListener('change', onSystemChange);
    else if (preference.addListener) preference.addListener(onSystemChange);
  }
  window.addEventListener('storage', function (event) {
    if (event.key === key || event.key === null) {
      savedTheme = event.newValue === 'dark' || event.newValue === 'light' ? event.newValue : null;
      applyTheme();
    }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize);
  else initialize();
})();
