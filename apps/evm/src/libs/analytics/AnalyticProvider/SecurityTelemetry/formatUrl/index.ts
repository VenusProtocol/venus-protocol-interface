const parseUrl = (value?: string) => {
  if (!value) {
    return undefined;
  }

  try {
    return new URL(value);
  } catch {
    return undefined;
  }
};

const isWebUrl = (url: URL) => /^(https?|wss?):$/.test(url.protocol);

// Keep origins only, URLs can carry API keys
export const getUrlOrigin = (value?: string) => {
  const url = parseUrl(value);

  if (!url) {
    return value || undefined;
  }

  return isWebUrl(url) ? url.origin : url.protocol;
};

export const getUrlWithoutQuery = (value?: string) => {
  const url = parseUrl(value);

  if (!url) {
    return value || undefined;
  }

  return isWebUrl(url) ? `${url.origin}${url.pathname}` : url.protocol;
};
