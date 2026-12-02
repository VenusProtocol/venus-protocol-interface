import { compareVersions } from 'compare-versions';

import getAppVersion from '..';

describe('getAppVersion', () => {
  it('returns the UTC build date and time with the last 4 characters of the commit', () => {
    expect(
      getAppVersion({
        buildDate: new Date('2026-11-30T03:43:10Z'),
        commitSha: '3ea190b212a81c96c5209afc21ca8265c4bed2f6',
      }),
    ).toBe('2026.11.30+0343.d2f6');
  });

  it('pads hours and minutes but not month and day', () => {
    expect(
      getAppVersion({
        buildDate: new Date('2027-01-05T09:05:00Z'),
        commitSha: 'abcdef12',
      }),
    ).toBe('2027.1.5+0905.ef12');
  });

  it('returns a version that previous releases read as newer', () => {
    const version = getAppVersion({
      buildDate: new Date('2026-11-30T03:43:10Z'),
      commitSha: '3ea190b212a81c96c5209afc21ca8265c4bed2f6',
    });

    expect(compareVersions(version, '5.50.2')).toBe(1);
  });
});
