import { parseUrl } from '../parseUrl';

export const getUrlWithoutQuery = (value?: string) => {
  const parsedUrl = parseUrl(value);

  if (!parsedUrl) {
    return value || undefined;
  }

  const { url, isWebUrl } = parsedUrl;
  return isWebUrl ? `${url.origin}${url.pathname}` : url.protocol;
};
