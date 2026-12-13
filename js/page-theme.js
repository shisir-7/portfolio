(() => {
  const root = document.documentElement;
  let theme = 'light';
  try {
    theme = localStorage.getItem('sa-theme')
      || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  } catch {}
  root.setAttribute('data-theme', theme);

  const renderButton = (button, activeTheme) => {
    const next = activeTheme === 'dark' ? 'light' : 'dark';
    button.setAttribute('aria-label', `Switch to ${next} mode`);
    button.title = `Switch to ${next} mode`;
    button.innerHTML = activeTheme === 'dark'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72 1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>';
  };

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme-toggle');
    const meta = document.querySelector('meta[name="theme-color"]');
    const apply = (nextTheme) => {
      theme = nextTheme;
      root.setAttribute('data-theme', theme);
      if (meta) meta.setAttribute('content', theme === 'dark' ? '#11131e' : '#f7f8fc');
      if (button) renderButton(button, theme);
      try { localStorage.setItem('sa-theme', theme); } catch {}
    };
    if (button) {
      renderButton(button, theme);
      button.addEventListener('click', () => apply(theme === 'dark' ? 'light' : 'dark'));
    }
  });
})();
