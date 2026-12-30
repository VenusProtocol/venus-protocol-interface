import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { chains } from '@venusprotocol/chains';
import { spokePools } from '__mocks__/models/spokePools';
import {
  getRiskDashboardEModePools,
  getRiskDashboardPoolDrawdownCurve,
  useGetSpokePools,
} from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import en from 'libs/translations/translations/en.json';
import { getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { ChainId } from 'types';
import { PoolDrawdownTable } from '..';

const corePoolComptrollerAddress = chains[ChainId.BSC_TESTNET].corePoolComptrollerContractAddress;

const makePoint = (collateralAtRiskUsdCents: string, eligibleWalletCount: number) => ({
  drawdownRatio: 0.3,
  eligibleWalletCount,
  atRiskWalletCount: 1,
  collateralAtRiskUsdCents,
  eligibleDebtUsdCents: '100',
  estimatedBadDebtUsdCents: '0',
});

// Index 0 is the 0% point, index 1 the 1% point
const makePool = (comptrollerAddress: string, emodePoolId: string, collateralAtRisk: string) => ({
  comptrollerAddress,
  emodePoolId,
  points: [makePoint('0', 0), makePoint(collateralAtRisk, 7)],
});

describe('PoolDrawdownTable', () => {
  it('shows each pool at the selected drawdown, with the largest collateral at risk first', async () => {
    (useGetSpokePools as Mock).mockReturnValue({ isLoading: false, data: { spokePools } });
    (getRiskDashboardEModePools as Mock).mockResolvedValue({
      chainId: '97',
      settings: [{ poolId: '1', label: 'Stablecoins' }],
    });
    (getRiskDashboardPoolDrawdownCurve as Mock).mockResolvedValue({
      chainId: '97',
      scenario: 'btc',
      asOf: null,
      pools: [
        makePool(corePoolComptrollerAddress, '0', '500000'),
        makePool(corePoolComptrollerAddress, '1', '300000'),
        makePool(spokePools[0].comptrollerAddress, '0', '900000'),
        // No eMode label for this pool
        makePool(corePoolComptrollerAddress, '9', '100000'),
      ],
    });

    renderComponent(<PoolDrawdownTable scenario="btc" drawdownPercentage={1} definition="venus" />);

    await waitFor(() =>
      expect(getTableColumnTexts(en.statsPage.risk.affectedWallets.columns.pool)).toEqual([
        spokePools[0].name,
        en.statsPage.risk.pools.corePool,
        'Venus Core · Stablecoins',
        'Venus Core · 9',
      ]),
    );
    expect(getTableColumnTexts(en.statsPage.risk.collateralAtRisk)).toEqual([
      '$9K',
      '$5K',
      '$3K',
      '$1K',
    ]);
    expect(getTableColumnTexts(en.statsPage.risk.calculator.eligibleWallets)).toEqual([
      '7',
      '7',
      '7',
      '7',
    ]);
    expect(getRiskDashboardPoolDrawdownCurve).toHaveBeenCalledWith({ scenario: 'btc' });
  });

  it('shows the calibrated figures with the calibrated definition', async () => {
    (getRiskDashboardPoolDrawdownCurve as Mock).mockResolvedValue({
      chainId: '97',
      scenario: 'all',
      asOf: null,
      pools: [
        {
          comptrollerAddress: corePoolComptrollerAddress,
          emodePoolId: '0',
          points: [
            {
              ...makePoint('500000', 7),
              eligibleCollateralUsdCents: '900000',
              eligibleAboveOneDollarCollateralUsdCents: '200000',
              calibratedCollateralAtRiskUsdCents: '400000',
              badDebtAboveSupplyUsdCents: '12345',
              calibratedAtRiskWalletCount: null,
            },
          ],
        },
      ],
    });

    renderComponent(
      <PoolDrawdownTable scenario="all" drawdownPercentage={0} definition="calibrated" />,
    );

    await waitFor(() =>
      expect(getTableColumnTexts(en.statsPage.risk.collateralAtRisk)).toEqual(['$4K']),
    );
    expect(getTableColumnTexts(en.statsPage.risk.calculator.badDebt)).toEqual(['$123.45']);
    expect(getTableColumnTexts(en.statsPage.risk.calculator.atRiskWallets)).toEqual([
      PLACEHOLDER_KEY,
    ]);
  });

  it('shows a placeholder for a pool with no calibrated collateral at risk', async () => {
    (getRiskDashboardPoolDrawdownCurve as Mock).mockResolvedValue({
      chainId: '97',
      scenario: 'all',
      asOf: null,
      pools: [
        {
          comptrollerAddress: corePoolComptrollerAddress,
          emodePoolId: '0',
          points: [{ ...makePoint('500000', 7), calibratedCollateralAtRiskUsdCents: '100000' }],
        },
        {
          comptrollerAddress: corePoolComptrollerAddress,
          emodePoolId: '1',
          points: [{ ...makePoint('300000', 7), calibratedCollateralAtRiskUsdCents: null }],
        },
      ],
    });

    renderComponent(
      <PoolDrawdownTable scenario="all" drawdownPercentage={0} definition="calibrated" />,
    );

    await waitFor(() =>
      expect(getTableColumnTexts(en.statsPage.risk.collateralAtRisk)).toEqual([
        '$1K',
        PLACEHOLDER_KEY,
      ]),
    );
  });

  it('adds the eligible collateral to the near-miss collateral of each pool', async () => {
    (getRiskDashboardPoolDrawdownCurve as Mock).mockResolvedValue({
      chainId: '97',
      scenario: 'all',
      asOf: null,
      pools: [
        {
          comptrollerAddress: corePoolComptrollerAddress,
          emodePoolId: '0',
          points: [{ ...makePoint('500000', 7), eligibleCollateralUsdCents: '100000' }],
        },
        {
          comptrollerAddress: corePoolComptrollerAddress,
          emodePoolId: '1',
          points: [{ ...makePoint('300000', 7), eligibleCollateralUsdCents: null }],
        },
      ],
    });

    renderComponent(<PoolDrawdownTable scenario="all" drawdownPercentage={0} definition="venus" />);

    await waitFor(() =>
      expect(getTableColumnTexts(en.statsPage.risk.collateralAtRisk)).toEqual(['$6K', '$3K']),
    );
  });

  it('leaves out a pool with no point at the selected drawdown', async () => {
    (getRiskDashboardPoolDrawdownCurve as Mock).mockResolvedValue({
      chainId: '97',
      scenario: 'all',
      asOf: null,
      pools: [
        { ...makePool(corePoolComptrollerAddress, '0', '500000'), points: [makePoint('0', 0)] },
        makePool(corePoolComptrollerAddress, '1', '300000'),
      ],
    });

    renderComponent(<PoolDrawdownTable scenario="all" drawdownPercentage={1} definition="venus" />);

    // The loading row has one cell only, so this waits for the data
    await waitFor(() =>
      expect(getTableColumnTexts(en.statsPage.risk.collateralAtRisk)).toEqual(['$3K']),
    );
  });

  it('shows the empty state when there are no pools', async () => {
    (getRiskDashboardPoolDrawdownCurve as Mock).mockResolvedValue({
      chainId: '97',
      scenario: 'all',
      asOf: null,
      pools: [],
    });

    renderComponent(
      <PoolDrawdownTable scenario="all" drawdownPercentage={30} definition="venus" />,
    );

    await waitFor(() => expect(screen.getByText(en.statsPage.risk.noData)).toBeInTheDocument());
  });

  it('shows the unavailable state when the request fails', async () => {
    (getRiskDashboardPoolDrawdownCurve as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(
      <PoolDrawdownTable scenario="all" drawdownPercentage={30} definition="venus" />,
    );

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.risk.poolDrawdown.unavailable)).toBeInTheDocument(),
    );
  });
});
