import { getUrlOrigin, getUrlWithoutQuery } from '..';

describe('getUrlOrigin', () => {
  it('returns the origin of web URLs', () => {
    expect(getUrlOrigin('https://rpc.example.com/v1/secret-key?x=1')).toBe(
      'https://rpc.example.com',
    );
    expect(getUrlOrigin('wss://relay.example.org/socket')).toBe('wss://relay.example.org');
  });

  it('returns the scheme of non-web URLs', () => {
    expect(getUrlOrigin('chrome-extension://abcdef/inpage.js')).toBe('chrome-extension:');
  });

  it('returns keywords and empty values as they are', () => {
    expect(getUrlOrigin('inline')).toBe('inline');
    expect(getUrlOrigin('eval')).toBe('eval');
    expect(getUrlOrigin('')).toBeUndefined();
    expect(getUrlOrigin(undefined)).toBeUndefined();
  });
});

describe('getUrlWithoutQuery', () => {
  it('drops the query and hash of web URLs', () => {
    expect(getUrlWithoutQuery('https://venus.io/assets/index.js?v=1#top')).toBe(
      'https://venus.io/assets/index.js',
    );
  });

  it('returns the scheme of non-web URLs', () => {
    expect(getUrlWithoutQuery('moz-extension://abcdef/content.js')).toBe('moz-extension:');
  });
});
