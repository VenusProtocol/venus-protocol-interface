export const parseUrl = (value?: string) => {
  if (!value) {
    return undefined;
  }

  try {
    const url = new URL(value);
    return { url, isWebUrl: /^(https?|wss?):$/.test(url.protocol) };
  } catch {
    return undefined;
  }
};
