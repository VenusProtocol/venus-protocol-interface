(() => {
  let preference = 'system';

  try {
    const storedTheme = JSON.parse(localStorage.getItem('venus-theme') || 'null');
    const storedPreference = storedTheme?.state?.theme;

    if (
      storedPreference === 'dark' ||
      storedPreference === 'light' ||
      storedPreference === 'system'
    ) {
      preference = storedPreference;
    }
  } catch {}

  const isDark =
    preference === 'dark' ||
    (preference === 'system' &&
      !!window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
})();
