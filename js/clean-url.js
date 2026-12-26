(() => {
  const url = new URL(window.location.href);
  const sources = url.searchParams.getAll('utm_source');
  // Remove domain-form referral labels from shared URLs.
  if (!sources.some(source => /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(source))) return;

  url.searchParams.delete('utm_source');
  window.history.replaceState(
    window.history.state,
    '',
    `${url.pathname}${url.search}${url.hash}`
  );
})();
