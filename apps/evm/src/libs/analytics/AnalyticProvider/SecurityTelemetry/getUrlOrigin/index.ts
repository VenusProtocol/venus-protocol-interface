import { parseUrl } from '../parseUrl';

// Keep origins only, URLs can carry API keys
export const getUrlOrigin = (value?: string) => {
  const parsedUrl = parseUrl(value);

  if (!parsedUrl) {
    return value || undefined;
  }

  return parsedUrl.isWebUrl ? parsedUrl.url.origin : parsedUrl.url.protocol;
};
