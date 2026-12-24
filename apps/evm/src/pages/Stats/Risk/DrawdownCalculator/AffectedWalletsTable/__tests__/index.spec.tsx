import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { chains } from '@venusprotocol/chains';
import { spokePools } from '__mocks__/models/spokePools';
import { getRiskDashboardAffectedWallets, useGetSpokePools } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import en from 'libs/translations/translations/en.json';
import { getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { ChainId } from 'types';
import { truncateAddress } from 'utilities';
import { AffectedWalletsTable } from '..';

const unknownComptrollerAddress = '0x1111111111111111111111111111111111111111';

const props = {
  scenario: 'all' as const,
  drawdownRatio: 0.3,
  includeNearMiss: false,
  definition: 'venus' as const,
  currentPage: 0,
  onPageChange: vi.fn(),
};

describe('AffectedWalletsTable', () => {
  it('shows the wallet values at the drawdown', async () => {
    (getRiskDashboardAffectedWallets as Mock).mockResolvedValue({
      chainId: '56',
      scenario: 'all',
      drawdownRatio: 0.3,
      asOf: { blockNumber: '135219287', blockTimestamp: '2026-11-23T00:00:00.000Z' },
      page: 1,
      limit: 50,
      total: 1,
      wallets: [
        {
          address: '0x7546966122E636A601a3eA4497d3509F160771d8',
          comptrollerAddress: '0xfD36E2c2a6789Db23113685031d7F16329158384',
          collateralUsdCents: '1019405101',
          debtUsdCents: '839870952',
          healthFactorMantissa: '1372000000000000000',
          healthFactorAtDrawdownMantissa: '964000000000000000',
          criticalDrawdownRatio: 0.2734,
          badDebtUsdCents: '0',
          positionKind: 'uncorrelated',
        },
      ],
    });

    renderComponent(<AffectedWalletsTable {...props} />);

    await waitFor(() => expect(screen.getAllByText('$10.19M').length).toBeGreaterThan(0));
    expect(screen.getAllByText('1.37').length).toBeGreaterThan(0);
    expect(screen.getAllByText('0.96').length).toBeGreaterThan(0);
    expect(screen.getAllByText('27.34%').length).toBeGreaterThan(0);
    expect(screen.queryByText(PLACEHOLDER_KEY)).not.toBeInTheDocument();
    expect(getTableColumnTexts(en.statsPage.risk.affectedWallets.columns.positionKind)).toEqual([
      en.statsPage.risk.affectedWallets.positionKinds.uncorrelated,
    ]);
    expect(
      screen.queryByText(en.statsPage.risk.affectedWallets.columns.eligibleAboveOneDollar),
    ).not.toBeInTheDocument();
  });

  it('shows amounts below 1 cent as less than 1 cent', async () => {
    (getRiskDashboardAffectedWallets as Mock).mockResolvedValue({
      chainId: '56',
      scenario: 'all',
      drawdownRatio: 0.5,
      asOf: { blockNumber: '135219287', blockTimestamp: '2026-11-23T00:00:00.000Z' },
      page: 1,
      limit: 50,
      total: 1,
      wallets: [
        {
          address: '0x1B5A3baB937a60b8BCf499fdB976e13Bd60757d4',
          comptrollerAddress: '0xfD36E2c2a6789Db23113685031d7F16329158384',
          collateralUsdCents: '0',
          debtUsdCents: '0',
          healthFactorMantissa: '1043745237754729842',
          healthFactorAtDrawdownMantissa: '521872618877364921',
          criticalDrawdownRatio: 0.0419,
          badDebtUsdCents: '0',
          positionKind: 'uncorrelated',
        },
      ],
    });

    renderComponent(<AffectedWalletsTable {...props} />);

    await waitFor(() => expect(screen.getAllByText('1.04').length).toBeGreaterThan(0));
    expect(getTableColumnTexts(en.statsPage.risk.affectedWallets.columns.collateral)).toEqual([
      '< $0.01',
    ]);
    expect(getTableColumnTexts(en.statsPage.risk.affectedWallets.columns.debt)).toEqual([
      '< $0.01',
    ]);
  });

  it('shows no collateral when the health factor is 0', async () => {
    (getRiskDashboardAffectedWallets as Mock).mockResolvedValue({
      chainId: '56',
      scenario: 'all',
      drawdownRatio: 0.5,
      asOf: { blockNumber: '135219287', blockTimestamp: '2026-11-23T00:00:00.000Z' },
      page: 1,
      limit: 50,
      total: 1,
      wallets: [
        {
          address: '0x1B5A3baB937a60b8BCf499fdB976e13Bd60757d4',
          comptrollerAddress: '0xfD36E2c2a6789Db23113685031d7F16329158384',
          collateralUsdCents: '0',
          debtUsdCents: '383',
          healthFactorMantissa: '0',
          healthFactorAtDrawdownMantissa: '0',
          criticalDrawdownRatio: 0,
          badDebtUsdCents: '383',
          positionKind: 'uncorrelated',
        },
      ],
    });

    renderComponent(<AffectedWalletsTable {...props} />);

    await waitFor(() => expect(screen.getAllByText('$3.83').length).toBeGreaterThan(0));
    expect(getTableColumnTexts(en.statsPage.risk.affectedWallets.columns.collateral)).toEqual([
      '$0',
    ]);
  });

  it('shows one row per pool and a placeholder when the critical drawdown is unknown', async () => {
    const wallet = {
      address: '0x7546966122E636A601a3eA4497d3509F160771d8',
      collateralUsdCents: '1019405101',
      debtUsdCents: '839870952',
      healthFactorMantissa: '1372000000000000000',
      healthFactorAtDrawdownMantissa: '964000000000000000',
      badDebtUsdCents: '0',
      positionKind: 'uncorrelated',
    };
    (getRiskDashboardAffectedWallets as Mock).mockResolvedValue({
      chainId: '56',
      scenario: 'all',
      drawdownRatio: 0.3,
      asOf: { blockNumber: '135219287', blockTimestamp: '2026-11-23T00:00:00.000Z' },
      page: 1,
      limit: 50,
      total: 2,
      wallets: [
        {
          ...wallet,
          comptrollerAddress: '0xfD36E2c2a6789Db23113685031d7F16329158384',
          criticalDrawdownRatio: 0.2734,
        },
        {
          ...wallet,
          comptrollerAddress: '0xA73D31939c936d07fA0FD15b3d86C0fe2a72c282',
          criticalDrawdownRatio: null,
        },
      ],
    });

    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    renderComponent(<AffectedWalletsTable {...props} />);

    await waitFor(() => expect(screen.getAllByText('27.34%').length).toBeGreaterThan(0));
    expect(screen.getAllByText(PLACEHOLDER_KEY)).toHaveLength(screen.getAllByText('27.34%').length);
    expect(screen.queryByText('0%')).not.toBeInTheDocument();
    expect(consoleError.mock.calls.some(args => args.join(' ').includes('same key'))).toBe(false);

    consoleError.mockRestore();
  });

  it('shows the pool of each wallet and, with near misses, its bucket', async () => {
    (useGetSpokePools as Mock).mockReturnValue({ isLoading: false, data: { spokePools } });
    const wallet = {
      address: '0x7546966122E636A601a3eA4497d3509F160771d8',
      collateralUsdCents: '1019405101',
      debtUsdCents: '839870952',
      healthFactorMantissa: '1372000000000000000',
      healthFactorAtDrawdownMantissa: '1100000000000000000',
      criticalDrawdownRatio: null,
      badDebtUsdCents: '0',
    };
    (getRiskDashboardAffectedWallets as Mock).mockResolvedValue({
      chainId: '97',
      scenario: 'all',
      drawdownRatio: 0.3,
      asOf: null,
      page: 1,
      limit: 50,
      total: 2,
      wallets: [
        {
          ...wallet,
          comptrollerAddress: chains[ChainId.BSC_TESTNET].corePoolComptrollerContractAddress,
          bucket: 'eligible',
        },
        { ...wallet, comptrollerAddress: spokePools[0].comptrollerAddress, bucket: 'near_miss' },
        { ...wallet, comptrollerAddress: unknownComptrollerAddress, bucket: 'near_miss' },
        { ...wallet, address: '0x2A6CB4C9d2fA4d4cB4f05f37a0d6C6D3E5F8a1b2' },
      ],
    });

    renderComponent(<AffectedWalletsTable {...props} includeNearMiss />);

    await waitFor(() =>
      expect(screen.getAllByText(en.statsPage.risk.pools.corePool).length).toBeGreaterThan(0),
    );
    expect(getTableColumnTexts(en.statsPage.risk.affectedWallets.columns.pool)).toEqual([
      en.statsPage.risk.pools.corePool,
      spokePools[0].name,
      truncateAddress(unknownComptrollerAddress),
      PLACEHOLDER_KEY,
    ]);
    expect(getTableColumnTexts(en.statsPage.risk.affectedWallets.columns.bucket)).toEqual([
      en.statsPage.risk.affectedWallets.buckets.eligible,
      en.statsPage.risk.affectedWallets.buckets.nearMiss,
      en.statsPage.risk.affectedWallets.buckets.nearMiss,
      PLACEHOLDER_KEY,
    ]);
  });

  it('hides the bucket column without near misses', async () => {
    (getRiskDashboardAffectedWallets as Mock).mockResolvedValue({
      chainId: '97',
      scenario: 'all',
      drawdownRatio: 0.3,
      asOf: null,
      page: 1,
      limit: 50,
      total: 1,
      wallets: [
        {
          address: '0x7546966122E636A601a3eA4497d3509F160771d8',
          comptrollerAddress: chains[ChainId.BSC_TESTNET].corePoolComptrollerContractAddress,
          bucket: 'eligible',
          collateralUsdCents: '1019405101',
          debtUsdCents: '839870952',
          healthFactorMantissa: '1372000000000000000',
          healthFactorAtDrawdownMantissa: '964000000000000000',
          criticalDrawdownRatio: 0.2734,
          badDebtUsdCents: '0',
        },
      ],
    });

    renderComponent(<AffectedWalletsTable {...props} />);

    await waitFor(() => expect(screen.getAllByText('27.34%').length).toBeGreaterThan(0));
    expect(
      screen.queryByText(en.statsPage.risk.affectedWallets.columns.bucket),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(en.statsPage.risk.affectedWallets.buckets.eligible),
    ).not.toBeInTheDocument();
  });

  it('shows the near-miss empty state', async () => {
    (getRiskDashboardAffectedWallets as Mock).mockResolvedValue({
      chainId: '97',
      scenario: 'all',
      drawdownRatio: 0.3,
      asOf: null,
      page: 1,
      limit: 50,
      total: 0,
      wallets: [],
    });

    renderComponent(<AffectedWalletsTable {...props} includeNearMiss />);

    await waitFor(() =>
      expect(
        screen.getByText(en.statsPage.risk.affectedWallets.noDataWithNearMiss),
      ).toBeInTheDocument(),
    );
  });

  it('shows the position kind, and the calibrated columns with the calibrated definition', async () => {
    (getRiskDashboardAffectedWallets as Mock).mockResolvedValue({
      chainId: '97',
      scenario: 'all',
      drawdownRatio: 0.3,
      asOf: null,
      page: 1,
      limit: 50,
      total: 2,
      wallets: [
        {
          address: '0x7546966122E636A601a3eA4497d3509F160771d8',
          comptrollerAddress: chains[ChainId.BSC_TESTNET].corePoolComptrollerContractAddress,
          collateralUsdCents: '1019405101',
          debtUsdCents: '839870952',
          healthFactorMantissa: '1372000000000000000',
          healthFactorAtDrawdownMantissa: '964000000000000000',
          criticalDrawdownRatio: 0.2734,
          badDebtUsdCents: '500',
          positionKind: 'correlated',
          badDebtAboveSupplyUsdCents: '12345',
          isEligibleAboveOneDollar: false,
        },
        {
          address: '0x2A6CB4C9d2fA4d4cB4f05f37a0d6C6D3E5F8a1b2',
          comptrollerAddress: chains[ChainId.BSC_TESTNET].corePoolComptrollerContractAddress,
          collateralUsdCents: '1019405101',
          debtUsdCents: '839870952',
          healthFactorMantissa: '1372000000000000000',
          healthFactorAtDrawdownMantissa: '964000000000000000',
          criticalDrawdownRatio: 0.2734,
          badDebtUsdCents: '500',
          positionKind: null,
          badDebtAboveSupplyUsdCents: null,
          isEligibleAboveOneDollar: null,
        },
      ],
    });

    renderComponent(<AffectedWalletsTable {...props} definition="calibrated" />);

    const { columns, positionKinds } = en.statsPage.risk.affectedWallets;
    await waitFor(() =>
      expect(getTableColumnTexts(columns.positionKind)).toEqual([
        positionKinds.correlated,
        PLACEHOLDER_KEY,
      ]),
    );
    expect(getTableColumnTexts(columns.eligibleAboveOneDollar)).toEqual([
      en.statsPage.risk.affectedWallets.no,
      PLACEHOLDER_KEY,
    ]);
    expect(getTableColumnTexts(columns.badDebt)).toEqual(['$123.45', PLACEHOLDER_KEY]);
  });

  it('shows the unavailable state when the request fails', async () => {
    (getRiskDashboardAffectedWallets as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(<AffectedWalletsTable {...props} />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.risk.affectedWallets.unavailable)).toBeInTheDocument(),
    );
  });
});
