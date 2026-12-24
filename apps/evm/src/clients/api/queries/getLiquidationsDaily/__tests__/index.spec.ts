import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { getLiquidationsDaily } from '..';

vi.mock('utilities/restService');

describe('getLiquidationsDaily', () => {
  it('calls the daily liquidations endpoint and keeps only the date of each day', async () => {
    (restService as Mock).mockResolvedValue({
      data: {
        chainId: '56',
        series: [
          {
            day: '2026-11-04T00:00:00.000Z',
            count: '1',
            debtRepaidUsdCents: '379',
            collateralSeizedUsdCents: '417',
            activeLiquidators: '1',
          },
        ],
      },
    });

    const response = await getLiquidationsDaily({ chainId: ChainId.BSC_MAINNET, fromMs: 1_000 });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/liquidations/daily',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, fromMs: 1_000 },
    });
    expect(response.series[0].day).toBe('2026-11-04');
  });

  it('requests the given interval and keeps the time of each period', async () => {
    (restService as Mock).mockResolvedValue({
      data: {
        chainId: '56',
        series: [
          {
            day: '2026-11-04T08:00:00.000Z',
            count: '1',
            debtRepaidUsdCents: '379',
            collateralSeizedUsdCents: '417',
            activeLiquidators: '1',
          },
        ],
      },
    });

    const response = await getLiquidationsDaily({
      chainId: ChainId.BSC_MAINNET,
      fromMs: 1_000,
      interval: '4h',
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/liquidations/daily',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, fromMs: 1_000, interval: '4h' },
    });
    expect(response.series[0].day).toBe('2026-11-04T08:00:00.000Z');
  });
});
