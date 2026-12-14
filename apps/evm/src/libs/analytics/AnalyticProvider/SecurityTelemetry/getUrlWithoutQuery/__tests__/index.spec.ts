import { getUrlWithoutQuery } from '..';

describe('getUrlWithoutQuery', () => {
  it('drops the query and hash of web URLs', () => {
    expect(getUrlWithoutQuery('https://venus.io/assets/index.js?v=1#top')).toBe(
      'https://venus.io/assets/index.js',
    );
  });

  it('returns the scheme of non-web URLs', () => {
    expect(getUrlWithoutQuery('moz-extension://abcdef/content.js')).toBe('moz-extension:');
  });

  it('returns keywords and empty values as they are', () => {
    expect(getUrlWithoutQuery('inline')).toBe('inline');
    expect(getUrlWithoutQuery(undefined)).toBeUndefined();
  });
});
