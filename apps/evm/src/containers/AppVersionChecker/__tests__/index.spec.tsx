import type { Mock } from 'vitest';

import { useGetLatestAppVersion } from 'clients/api';
import { displayNotification } from 'libs/notifications';
import { renderComponent } from 'testUtils/render';

import AppVersionChecker from '..';

vi.mock('libs/notifications');
vi.mock('constants/version', () => ({
  version: '2026.11.30+0612.ad20',
}));

describe('AppVersionChecker', () => {
  it('displays a notification when a different version is live', () => {
    (useGetLatestAppVersion as Mock).mockImplementation(() => ({
      data: { version: '2026.11.30+0640.3461' },
    }));

    renderComponent(<AppVersionChecker />);

    expect(displayNotification).toHaveBeenCalledTimes(1);
  });

  it('does not display a notification when the live version is the current one', () => {
    (useGetLatestAppVersion as Mock).mockImplementation(() => ({
      data: { version: '2026.11.30+0612.ad20' },
    }));

    renderComponent(<AppVersionChecker />);

    expect(displayNotification).not.toHaveBeenCalled();
  });

  it('does not display a notification when the live version is unknown', () => {
    (useGetLatestAppVersion as Mock).mockImplementation(() => ({
      data: {},
    }));

    renderComponent(<AppVersionChecker />);

    expect(displayNotification).not.toHaveBeenCalled();
  });
});
