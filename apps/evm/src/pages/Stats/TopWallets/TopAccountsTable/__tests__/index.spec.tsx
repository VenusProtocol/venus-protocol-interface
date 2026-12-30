import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { spokePools } from '__mocks__/models/spokePools';
import {
  getRiskDashboardTopWallets,
  useGetRiskDashboardTopWallets,
  useGetSpokePools,
} from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import en from 'libs/translations/translations/en.json';
import { getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { TopAccountsTable } from '..';

const KNOWN_V_TOKEN_ADDRESS = '0xb7526572FFE56AB9D7489838Bf2E18e3323b441A';
const UNKNOWN_MARKET_ADDRESS = '0x00000000000000000000000000000000000000bb';

const supplier = {
  address: '0x00000000000000000000000000000000000000aa',
  totalSupplyUsdCents: '150000',
  totalBorrowUsdCents: '0',
  healthFactorMantissa:
    '115792089237316195423570985008687907853269984665640564039457584007913129639935',
  positions: [
    {
      marketAddress: UNKNOWN_MARKET_ADDRESS,
      supplyUsdCents: '150000',
      borrowUsdCents: '0',
      isCollateral: true,
    },
  ],
};

const borrower = {
  address: '0x00000000000000000000000000000000000000cc',
  totalSupplyUsdCents: '300000',
  totalBorrowUsdCents: '100000',
  healthFactorMantissa: '1750000000000000000',
  positions: [
    {
      marketAddress: KNOWN_V_TOKEN_ADDRESS.toLowerCase(),
      supplyUsdCents: '300000',
      borrowUsdCents: '0',
      isCollateral: true,
    },
  ],
};

const mockTopWallets = (wallets: unknown[]) =>
  (getRiskDashboardTopWallets as Mock).mockResolvedValue({
    chainId: '97',
    kind: 'suppliers',
    asOf: null,
    wallets,
  });

const waitForTopWallets = () =>
  waitFor(() =>
    expect((useGetRiskDashboardTopWallets as Mock).mock.results.at(-1)?.value.data).toBeDefined(),
  );

describe('TopAccountsTable', () => {
  it('shows the net equity, health factor and largest position of each wallet', async () => {
    mockTopWallets([supplier, borrower]);

    renderComponent(<TopAccountsTable kind="suppliers" limit={10} />);

    await waitForTopWallets();
    expect(screen.getAllByText(en.statsPage.topAccounts.columns.netEquity).length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText('$1.5K').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('$2K').length).toBeGreaterThan(0);
    expect(screen.getAllByText('1.75').length).toBeGreaterThan(0);
    expect(screen.getAllByText('USDT').length).toBeGreaterThan(0);
    expect(getTableColumnTexts(en.statsPage.topAccounts.columns.healthFactor)).toEqual([
      PLACEHOLDER_KEY,
      '1.75',
    ]);
    expect(getTableColumnTexts(en.statsPage.topAccounts.columns.largestPosition)).toEqual([
      PLACEHOLDER_KEY,
      'USDT',
    ]);
    expect(getRiskDashboardTopWallets).toHaveBeenCalledWith({ kind: 'suppliers', limit: 10 });
  });

  it('shows a debt below 1 cent as less than 1 cent', async () => {
    mockTopWallets([
      { ...borrower, totalBorrowUsdCents: '0', healthFactorMantissa: '981563366605741554024' },
    ]);

    renderComponent(<TopAccountsTable kind="suppliers" limit={10} />);

    await waitForTopWallets();
    expect(getTableColumnTexts(en.statsPage.topAccounts.columns.debt)).toEqual(['< $0.01']);
  });

  it('renders nothing when there is no wallet', async () => {
    mockTopWallets([]);

    renderComponent(<TopAccountsTable kind="suppliers" limit={10} />);

    await waitForTopWallets();
    expect(screen.queryByText(en.statsPage.topAccounts.columns.netEquity)).not.toBeInTheDocument();
  });

  it('shows the largest position of a spoke pool wallet, one row per pool', async () => {
    (useGetSpokePools as Mock).mockReturnValue({ isLoading: false, data: { spokePools } });
    const spokeAsset = spokePools[0].assets[0];
    const spokeBorrower = {
      ...borrower,
      comptrollerAddress: spokePools[0].comptrollerAddress,
      positions: [
        {
          marketAddress: spokeAsset.vToken.address.toLowerCase(),
          supplyUsdCents: '300000',
          borrowUsdCents: '0',
          isCollateral: true,
        },
      ],
    };
    mockTopWallets([borrower, spokeBorrower]);

    renderComponent(<TopAccountsTable kind="borrowers" limit={10} />);

    await waitForTopWallets();
    expect(screen.getAllByText(spokeAsset.vToken.underlyingToken.symbol).length).toBeGreaterThan(0);
    expect(screen.getAllByText('$2K').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(spokePools[0].name).length).toBeGreaterThan(0);
  });
});
