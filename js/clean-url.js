(() => {
  const url = new URL(window.location.href);
  if (!url.searchParams.getAll('utm_source').includes('chatgpt.com')) return;

  url.searchParams.delete('utm_source');
  window.history.replaceState(
    window.history.state,
    '',
    `${url.pathname}${url.search}${url.hash}`
  );
})();
