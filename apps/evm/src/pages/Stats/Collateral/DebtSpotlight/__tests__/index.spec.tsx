import { fireEvent, screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardCollateralAttribution } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { truncateAddress } from 'utilities';
import { DebtSpotlight } from '..';
import {
  USDT_MARKET_ADDRESS,
  VAI_CONTROLLER_ADDRESS,
  fakeAttribution,
} from '../../__testUtils__/fakeAttribution';

vi.mock('../../../useGetTokenByMarketAddress', () => ({
  useGetTokenByMarketAddress: () => () => undefined,
}));

describe('DebtSpotlight', () => {
  it('shows the first debt market by default', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue(fakeAttribution);

    renderComponent(<DebtSpotlight />);

    await waitFor(() => expect(screen.getByText('$90')).toBeInTheDocument());
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('450')).toBeInTheDocument();
  });

  it('shows VAI debt when VAI is selected', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue(fakeAttribution);

    renderComponent(<DebtSpotlight />);
    await waitFor(() => expect(screen.getByText('$90')).toBeInTheDocument());

    fireEvent.click(screen.getByText(truncateAddress(USDT_MARKET_ADDRESS)));
    fireEvent.click(
      screen.getAllByText(truncateAddress(VAI_CONTROLLER_ADDRESS)).at(-1) as HTMLElement,
    );

    await waitFor(() => expect(screen.getByText('$10')).toBeInTheDocument());
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText(PLACEHOLDER_KEY)).toBeInTheDocument();
  });

  it('shows the empty state when the API has no snapshot yet', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue({
      ...fakeAttribution,
      asOf: null,
      totalAttributedDebtUsdCents: '0',
      pairs: [],
      debtMarkets: [],
      collateralMarkets: [],
    });

    renderComponent(<DebtSpotlight />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.collateral.noData)).toBeInTheDocument(),
    );
  });

  it('shows the time of the attribution snapshot', async () => {
    const blockTimestamp = '2026-11-30T07:30:00.000Z';
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue(fakeAttribution);

    renderComponent(<DebtSpotlight />);

    expect(
      await screen.findByText(t('statsPage.updatedAt', { date: new Date(blockTimestamp) })),
    ).toBeInTheDocument();
  });
});
