import type { Mock } from 'vitest';

import { assetData } from '__mocks__/models/asset';
import { poolData } from '__mocks__/models/pools';
import { useGetPool } from 'clients/api';
import { useAnalytics } from 'libs/analytics';
import { renderComponent } from 'testUtils/render';

import { CoreFormModalTitle } from '..';

const captureAnalyticEventMock = vi.fn();

describe('CoreFormModalTitle', () => {
  beforeEach(() => {
    (useAnalytics as Mock).mockImplementation(() => ({
      captureAnalyticEvent: captureAnalyticEventMock,
    }));
  });

  it('sends the pool name once, even when the pool is still loading', () => {
    (useGetPool as Mock).mockImplementation(() => ({ isLoading: true, data: undefined }));

    const title = <CoreFormModalTitle asset={assetData[0]} side="supply" surface="lite" />;
    const { rerender } = renderComponent(title);

    (useGetPool as Mock).mockImplementation(() => ({
      isLoading: false,
      data: { pool: poolData[0] },
    }));
    rerender(<CoreFormModalTitle asset={assetData[0]} side="supply" surface="lite" />);

    expect(captureAnalyticEventMock).toHaveBeenCalledTimes(1);
    expect(captureAnalyticEventMock).toHaveBeenCalledWith(
      'pro_shortcut_viewed',
      expect.objectContaining({ poolName: 'Core Pool' }),
    );
  });
});
