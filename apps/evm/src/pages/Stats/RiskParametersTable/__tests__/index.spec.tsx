import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import {
  riskDashboardSpokeMarket,
  riskDashboardXvsMarket,
} from '__mocks__/models/riskDashboardMarkets';
import { vXvs } from '__mocks__/models/vTokens';
import { getRiskDashboardMarkets } from 'clients/api';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { RiskParametersTable } from '..';

vi.mock('libs/tokens/hooks/useGetVTokens', () => ({
  useGetVTokens: () => [vXvs],
}));

describe('RiskParametersTable', () => {
  it('hides the spoke markets', async () => {
    (getRiskDashboardMarkets as Mock).mockResolvedValue({
      chainId: '97',
      asOf: null,
      markets: [riskDashboardXvsMarket, riskDashboardSpokeMarket],
    });

    renderComponent(<RiskParametersTable />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.riskParametersTable.title)).toBeInTheDocument(),
    );
    expect(screen.getAllByText(vXvs.underlyingToken.symbol).length).toBeGreaterThan(0);
    expect(screen.queryByText(riskDashboardSpokeMarket.marketAddress)).not.toBeInTheDocument();
  });

  it('shows the price with up to six decimals and $0 for a cap of 0', async () => {
    (getRiskDashboardMarkets as Mock).mockResolvedValue({
      chainId: '97',
      asOf: null,
      markets: [{ ...riskDashboardXvsMarket, priceMantissa: '20246000000000000' }],
    });

    renderComponent(<RiskParametersTable />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.riskParametersTable.title)).toBeInTheDocument(),
    );
    const { columns } = en.statsPage.riskParametersTable;
    expect(getTableColumnTexts(columns.price)).toEqual(['$0.020246']);
    expect(getTableColumnTexts(columns.supplyCap)).toEqual(['$12.5K']);
    expect(getTableColumnTexts(columns.borrowCap)).toEqual(['$0']);
  });

  it('shows the time of the market snapshot', async () => {
    const blockTimestamp = '2026-11-30T07:30:00.000Z';
    (getRiskDashboardMarkets as Mock).mockResolvedValue({
      chainId: '97',
      asOf: { blockNumber: '1', blockTimestamp },
      markets: [riskDashboardXvsMarket],
    });

    renderComponent(<RiskParametersTable />);

    expect(
      await screen.findByText(t('statsPage.updatedAt', { date: new Date(blockTimestamp) })),
    ).toBeInTheDocument();
  });
});
