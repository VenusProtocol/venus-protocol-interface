import { screen, waitFor, within } from '@testing-library/react';
import type { Mock } from 'vitest';

import { usdt, vai, xvs } from '__mocks__/models/tokens';
import {
  type ApiRiskDashboardCollateralDebtPair,
  type GetRiskDashboardCollateralAttributionResponse,
  getRiskDashboardCollateralAttribution,
} from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { truncateAddress } from 'utilities';
import { CollateralDebtPairsTable } from '..';
import { ROWS_PER_PAGE } from '../../PaginatedStatsTable/constants';
import { TOP_PAIRS_COUNT } from '../constants';

const XVS_MARKET_ADDRESS = '0x6d6F697e34145Bb95c54E77482d97cc261Dc237E';
const USDT_MARKET_ADDRESS = '0xb7526572FFE56AB9D7489838Bf2E18e3323b441A';
const VAI_CONTROLLER_ADDRESS = '0x004065D34C6b18cE4370ced1CeBDE94865DbFAFE';
const UNKNOWN_MARKET_ADDRESS = '0x1111111111111111111111111111111111111111';

vi.mock('../../useGetTokenByMarketAddress', () => ({
  useGetTokenByMarketAddress: () => (marketAddress: string) =>
    new Map([
      [XVS_MARKET_ADDRESS, xvs],
      [USDT_MARKET_ADDRESS, usdt],
      [VAI_CONTROLLER_ADDRESS, vai],
    ]).get(marketAddress),
}));

const makePair = (accountCount: number): ApiRiskDashboardCollateralDebtPair => ({
  collateralMarketAddress: XVS_MARKET_ADDRESS,
  debtMarketAddress: USDT_MARKET_ADDRESS,
  attributedDebtUsdCents: '100',
  attributedDebtNearLiquidationUsdCents: '0',
  accountCount,
  debtMarketAssetClass: 'stablecoin',
});

const makeResponse = (
  pairs: ApiRiskDashboardCollateralDebtPair[],
): GetRiskDashboardCollateralAttributionResponse => ({
  chainId: '56',
  asOf: { blockNumber: '136574548', blockTimestamp: '2026-11-30T07:30:00.000Z' },
  totalAttributedDebtUsdCents: '100',
  pairs,
  debtMarkets: [],
  collateralMarkets: [],
});

describe('CollateralDebtPairsTable', () => {
  it('shows the debt within a 10% drop of each pair', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue(
      makeResponse([
        { ...makePair(1), attributedDebtWithinTenPercentDropUsdCents: '12345' },
        { ...makePair(2), attributedDebtWithinTenPercentDropUsdCents: null },
      ]),
    );

    renderComponent(<CollateralDebtPairsTable />);

    await waitFor(() =>
      expect(
        getTableColumnTexts(en.statsPage.collateralDebtPairs.columns.withinTenPercentOfLiquidation),
      ).toEqual(['$123.45', PLACEHOLDER_KEY]),
    );
  });

  it('pages through the first pairs, in the API order', async () => {
    // Pair N has N accounts, so each pair shows a unique count
    const pairs = Array.from({ length: TOP_PAIRS_COUNT + 1 }, (_, index) => makePair(index + 1));
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue(makeResponse(pairs));

    renderComponent(<CollateralDebtPairsTable />);

    await waitFor(() => expect(screen.getByRole('table')).toBeInTheDocument());

    // The first row is the header
    const bodyRows = within(screen.getByRole('table')).getAllByRole('row').slice(1);
    expect(bodyRows).toHaveLength(ROWS_PER_PAGE);
    expect(within(bodyRows[0]).getByText('1')).toBeInTheDocument();
    expect(
      within(bodyRows[ROWS_PER_PAGE - 1]).getByText(String(ROWS_PER_PAGE)),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        t('pagination.itemsOf', {
          firstItemNumber: 1,
          currentPageLastIndex: ROWS_PER_PAGE,
          itemsCount: TOP_PAIRS_COUNT,
        }),
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(en.statsPage.collateralDebtPairs.note)).toBeInTheDocument();
  });

  it('shows VAI for the VAIController address and the address for unknown markets', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue(
      makeResponse([
        {
          ...makePair(7),
          collateralMarketAddress: UNKNOWN_MARKET_ADDRESS,
          debtMarketAddress: VAI_CONTROLLER_ADDRESS,
        },
      ]),
    );

    renderComponent(<CollateralDebtPairsTable />);

    await waitFor(() => expect(screen.getAllByText(vai.symbol).length).toBeGreaterThan(0));
    expect(screen.getAllByText(truncateAddress(UNKNOWN_MARKET_ADDRESS)).length).toBeGreaterThan(0);
  });

  it('shows the empty state when the API has no snapshot yet', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue({
      ...makeResponse([]),
      asOf: null,
      totalAttributedDebtUsdCents: '0',
    });

    renderComponent(<CollateralDebtPairsTable />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.collateralDebtPairs.noData)).toBeInTheDocument(),
    );
  });

  it('shows the unavailable state when the request fails', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(<CollateralDebtPairsTable />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.collateralDebtPairs.unavailable)).toBeInTheDocument(),
    );
  });

  it('shows the time of the attribution snapshot', async () => {
    const blockTimestamp = '2026-11-30T07:30:00.000Z';
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue(makeResponse([makePair(1)]));

    renderComponent(<CollateralDebtPairsTable />);

    expect(
      await screen.findByText(t('statsPage.updatedAt', { date: new Date(blockTimestamp) })),
    ).toBeInTheDocument();
  });
});
