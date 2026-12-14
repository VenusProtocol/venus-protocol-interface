const IN_APP_BROWSERS: { name: string; pattern: RegExp }[] = [
  { name: 'Binance', pattern: /BNC\/|Binance/i },
  { name: 'OKX', pattern: /OKApp/i },
  { name: 'TokenPocket', pattern: /TokenPocket/i },
  { name: 'MetaMask', pattern: /MetaMaskMobile/i },
  { name: 'Bitget', pattern: /Bitget|BitKeep/i },
  { name: 'imToken', pattern: /imToken/i },
  { name: 'SafePal', pattern: /SafePal/i },
];

export const getInAppBrowser = (userAgent: string) =>
  IN_APP_BROWSERS.find(({ pattern }) => pattern.test(userAgent))?.name;
