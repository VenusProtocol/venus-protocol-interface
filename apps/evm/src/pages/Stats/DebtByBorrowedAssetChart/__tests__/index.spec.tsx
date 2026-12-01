import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardCollateralAttribution } from 'clients/api';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { DebtByBorrowedAssetChart } from '..';

vi.mock('../../useGetTokenByMarketAddress', () => ({
  useGetTokenByMarketAddress: () => () => undefined,
}));

describe('DebtByBorrowedAssetChart', () => {
  it('shows the empty state when the API has no snapshot yet', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue({
      chainId: '56',
      asOf: null,
      totalAttributedDebtUsdCents: '0',
      pairs: [],
      debtMarkets: [],
      collateralMarkets: [],
    });

    renderComponent(<DebtByBorrowedAssetChart />);

    expect(screen.getByText(en.statsPage.debtByBorrowedAsset.title)).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText(en.statsPage.debtByBorrowedAsset.noData)).toBeInTheDocument(),
    );
  });

  it('shows the unavailable state when the request fails', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(<DebtByBorrowedAssetChart />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.debtByBorrowedAsset.unavailable)).toBeInTheDocument(),
    );
  });
});
