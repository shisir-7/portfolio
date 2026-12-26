(() => {
  const tip = document.getElementById('effects-tip');
  const close = document.getElementById('effects-tip-close');
  const preference = document.getElementById('effects-tip-dismiss');
  const toggle = document.getElementById('effects-toggle');
  if (!tip || !close || !preference) return;

  const storageKey = 'sa-hide-live-effects-tip';
  try {
    if (localStorage.getItem(storageKey) === 'true') return;
  } catch {
    // The message still works when storage is unavailable.
  }

  tip.hidden = false;
  close.addEventListener('click', () => {
    if (preference.checked) {
      try {
        localStorage.setItem(storageKey, 'true');
      } catch {
        // Dismiss for this visit even if storage is unavailable.
      }
    }
    const restoreFocus = tip.contains(document.activeElement);
    tip.hidden = true;
    if (restoreFocus) toggle?.focus();
  });
})();
