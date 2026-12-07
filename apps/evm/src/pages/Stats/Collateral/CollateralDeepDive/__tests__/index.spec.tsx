import { fireEvent, screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardCollateralAttribution, getRiskDashboardMarkets } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { truncateAddress } from 'utilities';
import { CollateralDeepDive } from '..';
import {
  BNB_MARKET_ADDRESS,
  BTCB_MARKET_ADDRESS,
  fakeAttribution,
} from '../../__testUtils__/fakeAttribution';

vi.mock('../../../useGetTokenByMarketAddress', () => ({
  useGetTokenByMarketAddress: () => () => undefined,
}));

const makeMarketsResponse = (totalSupplyUsdCents: string, collateralEnabledUsdCents: string) => ({
  chainId: '56',
  asOf: fakeAttribution.asOf,
  markets: [{ marketAddress: BTCB_MARKET_ADDRESS, totalSupplyUsdCents, collateralEnabledUsdCents }],
});

describe('CollateralDeepDive', () => {
  beforeEach(() => {
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue(fakeAttribution);
  });

  it('shows the first collateral market by default', async () => {
    (getRiskDashboardMarkets as Mock).mockResolvedValue(makeMarketsResponse('50000', '40000'));

    renderComponent(<CollateralDeepDive />);

    await waitFor(() => expect(screen.getByText('$500')).toBeInTheDocument());
    expect(screen.getByText('$400')).toBeInTheDocument();
    expect(screen.getByText('80%')).toBeInTheDocument();
    expect(screen.getByText('$70')).toBeInTheDocument();
    expect(screen.getByText('320')).toBeInTheDocument();
  });

  it('shows the oldest time of the attribution, market and risk figures', async () => {
    const riskBlockTimestamp = '2026-11-30T05:00:00.000Z';
    (getRiskDashboardMarkets as Mock).mockResolvedValue({
      ...makeMarketsResponse('50000', '40000'),
      riskAsOf: { blockNumber: '1', blockTimestamp: riskBlockTimestamp },
    });

    renderComponent(<CollateralDeepDive />);

    expect(
      await screen.findByText(t('statsPage.updatedAt', { date: new Date(riskBlockTimestamp) })),
    ).toBeInTheDocument();
  });

  it('hides the time when the attribution is unavailable', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockRejectedValue(new Error('fake error'));
    (getRiskDashboardMarkets as Mock).mockResolvedValue(makeMarketsResponse('50000', '40000'));

    renderComponent(<CollateralDeepDive />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.collateral.unavailable)).toBeInTheDocument(),
    );
    expect(screen.queryByText(/Updated/)).not.toBeInTheDocument();
  });

  it('shows the selected collateral market', async () => {
    (getRiskDashboardMarkets as Mock).mockResolvedValue(makeMarketsResponse('50000', '40000'));

    renderComponent(<CollateralDeepDive />);
    await waitFor(() => expect(screen.getByText('$500')).toBeInTheDocument());

    fireEvent.click(screen.getByText(truncateAddress(BTCB_MARKET_ADDRESS)));
    fireEvent.click(screen.getAllByText(truncateAddress(BNB_MARKET_ADDRESS)).at(-1) as HTMLElement);

    await waitFor(() => expect(screen.getByText('$30')).toBeInTheDocument());
    expect(screen.queryByText('$500')).not.toBeInTheDocument();
  });

  it("shows a dash for the used-as-collateral share when total deposited is '0'", async () => {
    (getRiskDashboardMarkets as Mock).mockResolvedValue(makeMarketsResponse('0', '0'));

    renderComponent(<CollateralDeepDive />);

    await waitFor(() => expect(screen.getByText(PLACEHOLDER_KEY)).toBeInTheDocument());
    expect(screen.queryByText('0%')).not.toBeInTheDocument();
  });

  it('still shows the attribution values when the markets request fails', async () => {
    (getRiskDashboardMarkets as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(<CollateralDeepDive />);

    await waitFor(() => expect(screen.getByText('$70')).toBeInTheDocument());
    expect(screen.getAllByText(PLACEHOLDER_KEY)).toHaveLength(3);
  });

  it('shows the unavailable state when the attribution request fails', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockRejectedValue(new Error('fake error'));
    (getRiskDashboardMarkets as Mock).mockResolvedValue(makeMarketsResponse('50000', '40000'));

    renderComponent(<CollateralDeepDive />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.collateral.unavailable)).toBeInTheDocument(),
    );
  });
});
