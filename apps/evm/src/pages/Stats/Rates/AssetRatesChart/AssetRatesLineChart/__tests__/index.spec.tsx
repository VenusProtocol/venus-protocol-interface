import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { vXvs } from '__mocks__/models/vTokens';
import { getMarketHistory, useGetMarketHistory } from 'clients/api';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { AssetRatesLineChart } from '..';

describe('AssetRatesLineChart', () => {
  it('shows the chart when the period has rate history', async () => {
    (getMarketHistory as Mock).mockResolvedValue({
      marketSnapshots: [
        {
          blockNumber: 1,
          blockTimestamp: Date.UTC(2026, 10, 30),
          supplyApyPercentage: 4,
          borrowApyPercentage: 5.5,
          totalSupplyCents: 0,
          totalBorrowCents: 0,
        },
      ],
    });

    renderComponent(<AssetRatesLineChart vToken={vXvs} days={30} />);

    await waitFor(() =>
      expect((useGetMarketHistory as Mock).mock.results.at(-1)?.value.data).toBeDefined(),
    );
    expect(screen.queryByText(en.statsPage.rates.assetRates.noData)).not.toBeInTheDocument();
    expect(screen.queryByText(en.statsPage.rates.assetRates.unavailable)).not.toBeInTheDocument();
  });

  it('shows the empty state when the asset has no rate history', async () => {
    (getMarketHistory as Mock).mockResolvedValue({ marketSnapshots: [] });

    renderComponent(<AssetRatesLineChart vToken={vXvs} days={30} />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.rates.assetRates.noData)).toBeInTheDocument(),
    );
  });

  it('shows the unavailable state when the request fails', async () => {
    (getMarketHistory as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(<AssetRatesLineChart vToken={vXvs} days={30} />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.rates.assetRates.unavailable)).toBeInTheDocument(),
    );
  });
});
