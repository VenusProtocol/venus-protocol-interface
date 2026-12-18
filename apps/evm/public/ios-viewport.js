(() => {
  try {
    const isIos =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.userAgent.indexOf('Macintosh') !== -1 && navigator.maxTouchPoints > 1);

    if (isIos) {
      document
        .querySelector('meta[name="viewport"]')
        .setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1');
    }
  } catch {}
})();
