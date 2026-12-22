import { getInAppBrowser } from '..';

describe('getInAppBrowser', () => {
  it.each([
    ['Mozilla/5.0 (Linux; Android 14) Chrome/124.0 Mobile Safari/537.36 BNC/3.10.0', 'Binance'],
    ['Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 OKApp/(OKEx/6.120.0)', 'OKX'],
    ['Mozilla/5.0 (Linux; Android 13) Chrome/120.0 TokenPocket/2.1.0', 'TokenPocket'],
    ['Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 WebView MetaMaskMobile', 'MetaMask'],
    ['Mozilla/5.0 (Linux; Android 14) Chrome/124.0 BitKeep Android/8.20.0', 'Bitget'],
    ['Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 imToken/2.16.0', 'imToken'],
    ['Mozilla/5.0 (Linux; Android 14) Chrome/124.0 SafePal/4.6.0', 'SafePal'],
  ])('detects %s', (userAgent, expected) => {
    expect(getInAppBrowser(userAgent)).toBe(expected);
  });

  it('returns undefined for regular browsers', () => {
    expect(
      getInAppBrowser(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
      ),
    ).toBeUndefined();
  });
});
