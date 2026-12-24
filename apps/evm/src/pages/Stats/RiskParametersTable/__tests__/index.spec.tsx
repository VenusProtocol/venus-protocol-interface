import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import {
  riskDashboardSpokeMarket,
  riskDashboardXvsMarket,
} from '__mocks__/models/riskDashboardMarkets';
import { vXvs } from '__mocks__/models/vTokens';
import { getRiskDashboardMarkets, useGetSpokePools } from 'clients/api';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { RiskParametersTable } from '..';

vi.mock('libs/tokens/hooks/useGetVTokens', () => ({
  useGetVTokens: () => [vXvs],
}));

describe('RiskParametersTable', () => {
  it('shows a spoke market with its token and pool name', async () => {
    (useGetSpokePools as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        spokePools: [
          {
            name: 'Spoke Pool',
            assets: [
              {
                vToken: {
                  address: riskDashboardSpokeMarket.marketAddress,
                  underlyingToken: vXvs.underlyingToken,
                },
              },
            ],
          },
        ],
      },
    }));
    (getRiskDashboardMarkets as Mock).mockResolvedValue({
      chainId: '97',
      asOf: null,
      markets: [riskDashboardXvsMarket, riskDashboardSpokeMarket],
    });

    renderComponent(<RiskParametersTable />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.riskParametersTable.title)).toBeInTheDocument(),
    );
    const { columns } = en.statsPage.riskParametersTable;
    expect(getTableColumnTexts(columns.asset)).toEqual(['XVS', 'XVS (Spoke Pool)']);
  });

  it('shows a price under $1 with up to six decimals and $0 for a cap of 0', async () => {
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

  it('shows a price of $1 or more with two decimals', async () => {
    (getRiskDashboardMarkets as Mock).mockResolvedValue({
      chainId: '97',
      asOf: null,
      markets: [{ ...riskDashboardXvsMarket, priceMantissa: '45629911248000000000000' }],
    });

    renderComponent(<RiskParametersTable />);

    await waitFor(() =>
      expect(getTableColumnTexts(en.statsPage.riskParametersTable.columns.price)).toEqual([
        '$45,629.91',
      ]),
    );
  });
});
