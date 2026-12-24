import { screen, waitFor, within } from '@testing-library/react';
import type { Mock } from 'vitest';

import { chains } from '@venusprotocol/chains';
import { spokePools } from '__mocks__/models/spokePools';
import { vUsdc, vXvs } from '__mocks__/models/vTokens';
import { getRiskDashboardEModePools, getRiskDashboardWallets, useGetSpokePools } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { getTableColumnCells, getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { ChainId } from 'types';
import { maxUint256 } from 'viem';
import { WalletsTable } from '..';
import { formatUsdCents } from '../formatUsdCents';

const searchedAddress = '0x7546966122e636a601a3ea4497d3509f160771d8';

const getTableColumnIconAlts = (columnLabel: string) =>
  getTableColumnCells(columnLabel).map(cell =>
    within(cell)
      .queryAllByRole('img')
      .map(img => img.getAttribute('alt')),
  );

const makeWallet = (address: string, vaiDebtUsdCents: string) => ({
  address,
  totalSupplyUsdCents: '100000',
  totalCollateralUsdCents: '100000',
  totalBorrowUsdCents: '50000',
  vaiDebtUsdCents,
  healthFactorMantissa: '1500000000000000000',
  badDebtUsdCents: '0',
  badDebtStartedAt: null,
  badDebtStartedAtIsFloor: false,
  positions: [],
});

describe('WalletsTable', () => {
  it.each([
    { label: 'all', riskStatus: undefined, orderBy: 'supply' },
    { label: 'at risk', riskStatus: 'at_risk' as const, orderBy: 'supply' },
    { label: 'eligible', riskStatus: 'eligible_for_liquidation' as const, orderBy: 'borrow' },
  ])('sorts the $label wallets by $orderBy by default', async ({ riskStatus, orderBy }) => {
    (getRiskDashboardWallets as Mock).mockResolvedValue({
      chainId: '56',
      asOf: null,
      page: 1,
      limit: 50,
      total: 0,
      wallets: [],
    });

    renderComponent(
      <WalletsTable
        riskStatus={riskStatus}
        accountAddresses={[]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    await waitFor(() =>
      expect(getRiskDashboardWallets).toHaveBeenCalledWith(
        expect.objectContaining({ orderBy, order: 'desc' }),
      ),
    );
  });

  it('shows a debt below 1 cent as less than 1 cent, and no debt as $0', async () => {
    (getRiskDashboardWallets as Mock).mockResolvedValue({
      chainId: '56',
      asOf: null,
      page: 1,
      limit: 50,
      total: 2,
      wallets: [
        {
          ...makeWallet('0x7546966122E636A601a3eA4497d3509F160771d8', '0'),
          totalBorrowUsdCents: '0',
          healthFactorMantissa: '0',
        },
        {
          ...makeWallet('0x2A6CB4C9d2fA4d4cB4f05f37a0d6C6D3E5F8a1b2', '0'),
          totalBorrowUsdCents: '0',
          healthFactorMantissa: maxUint256.toString(),
        },
      ],
    });

    renderComponent(
      <WalletsTable
        accountAddresses={[]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    await waitFor(() => expect(screen.getAllByText('< $0.01').length).toBeGreaterThan(0));
    expect(getTableColumnTexts(en.statsPage.walletsTable.columns.borrow)).toEqual([
      '< $0.01',
      '$0',
    ]);
  });

  it('uses the VAI debt mantissa to show VAI debt below 1 cent, and the USD cents when it is missing', async () => {
    (getRiskDashboardWallets as Mock).mockResolvedValue({
      chainId: '56',
      asOf: null,
      page: 1,
      limit: 50,
      total: 4,
      wallets: [
        {
          ...makeWallet('0x7546966122E636A601a3eA4497d3509F160771d8', '0'),
          vaiDebtMantissa: '213289547865432',
        },
        {
          ...makeWallet('0x2A6CB4C9d2fA4d4cB4f05f37a0d6C6D3E5F8a1b2', '0'),
          vaiDebtMantissa: '0',
        },
        {
          ...makeWallet('0x0870793286aaDa55D39CE7f82fb2766e8004cF43', '12345'),
          vaiDebtMantissa: null,
        },
        {
          ...makeWallet('0x1111111111111111111111111111111111111111', '0'),
          vaiDebtMantissa: null,
        },
      ],
    });

    renderComponent(
      <WalletsTable
        accountAddresses={[]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    await waitFor(() => expect(screen.getAllByRole('row').length).toBeGreaterThan(4));
    expect(getTableColumnTexts(en.statsPage.walletsTable.columns.vaiDebt)).toEqual([
      '< $0.01',
      PLACEHOLDER_KEY,
      '$123.45',
      PLACEHOLDER_KEY,
    ]);
    expect(getTableColumnIconAlts(en.statsPage.walletsTable.columns.borrowedAssets)).toEqual([
      ['VAI'],
      [],
      ['VAI'],
      [],
    ]);
  });

  it('links each wallet to its DeBank profile', async () => {
    (getRiskDashboardWallets as Mock).mockResolvedValue({
      chainId: '56',
      asOf: null,
      page: 1,
      limit: 50,
      total: 1,
      wallets: [makeWallet(searchedAddress, '0')],
    });

    renderComponent(
      <WalletsTable
        accountAddresses={[]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    await waitFor(() => expect(screen.getAllByRole('link').length).toBeGreaterThan(0));
    const walletLinks = getTableColumnCells(en.statsPage.walletsTable.columns.wallet).map(cell =>
      within(cell).getByRole('link').getAttribute('href'),
    );
    expect(walletLinks).toEqual([
      'https://debank.com/profile/0x7546966122E636A601a3eA4497d3509F160771d8',
    ]);
  });

  it('shows the supplied and borrowed assets of each wallet, with VAI when it has VAI debt', async () => {
    (getRiskDashboardWallets as Mock).mockResolvedValue({
      chainId: '56',
      asOf: null,
      page: 1,
      limit: 50,
      total: 3,
      wallets: [
        {
          ...makeWallet('0x7546966122E636A601a3eA4497d3509F160771d8', '12345'),
          positions: [
            {
              marketAddress: vXvs.address,
              supplyUsdCents: '100000',
              borrowUsdCents: '0',
              isCollateral: true,
            },
            {
              marketAddress: vUsdc.address,
              supplyUsdCents: '0',
              borrowUsdCents: '50000',
              isCollateral: false,
            },
          ],
        },
        {
          ...makeWallet('0x2A6CB4C9d2fA4d4cB4f05f37a0d6C6D3E5F8a1b2', '12345'),
          positions: [
            {
              marketAddress: vXvs.address,
              supplyUsdCents: '100000',
              borrowUsdCents: '0',
              isCollateral: true,
            },
          ],
        },
        makeWallet('0x0870793286aaDa55D39CE7f82fb2766e8004cF43', '0'),
      ],
    });

    renderComponent(
      <WalletsTable
        accountAddresses={[]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    await waitFor(() => expect(screen.getAllByRole('row').length).toBeGreaterThan(3));
    expect(getTableColumnIconAlts(en.statsPage.walletsTable.columns.suppliedAssets)).toEqual([
      ['XVS'],
      ['XVS'],
      [],
    ]);
    expect(getTableColumnIconAlts(en.statsPage.walletsTable.columns.borrowedAssets)).toEqual([
      ['USDC', 'VAI'],
      ['VAI'],
      [],
    ]);
    expect(getTableColumnTexts(en.statsPage.walletsTable.columns.borrowedAssets)).toEqual([
      '',
      '',
      PLACEHOLDER_KEY,
    ]);
  });

  it('sends the searched addresses and shows the eMode group, liquidity and shortfall', async () => {
    (getRiskDashboardEModePools as Mock).mockResolvedValue({
      chainId: '56',
      settings: [{ poolId: '1', label: 'Stablecoins' }],
    });
    (getRiskDashboardWallets as Mock).mockResolvedValue({
      chainId: '56',
      asOf: null,
      page: 1,
      limit: 50,
      total: 3,
      wallets: [
        {
          ...makeWallet('0x7546966122E636A601a3eA4497d3509F160771d8', '12345'),
          emodeGroupId: '1',
          liquidityUsdCents: '67890',
          shortfallUsdCents: null,
        },
        {
          ...makeWallet('0x2A6CB4C9d2fA4d4cB4f05f37a0d6C6D3E5F8a1b2', '12345'),
          emodeGroupId: '0',
          liquidityUsdCents: null,
          shortfallUsdCents: '0',
        },
        {
          ...makeWallet('0x0870793286aaDa55D39CE7f82fb2766e8004cF43', '12345'),
          emodeGroupId: '7',
        },
      ],
    });

    renderComponent(
      <WalletsTable
        accountAddresses={[searchedAddress]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    await waitFor(() => expect(screen.getAllByText('Stablecoins').length).toBeGreaterThan(0));
    expect(getRiskDashboardWallets).toHaveBeenCalledWith(
      expect.objectContaining({ accountAddresses: [searchedAddress] }),
    );
    expect(getTableColumnTexts(en.statsPage.walletsTable.columns.eModeGroup)).toEqual([
      'Stablecoins',
      PLACEHOLDER_KEY,
      '7',
    ]);
    expect(getTableColumnTexts(en.statsPage.walletsTable.columns.liquidity)).toEqual([
      formatUsdCents('67890'),
      PLACEHOLDER_KEY,
      PLACEHOLDER_KEY,
    ]);
    expect(getTableColumnTexts(en.statsPage.walletsTable.columns.shortfall)).toEqual([
      PLACEHOLDER_KEY,
      formatUsdCents('0'),
      PLACEHOLDER_KEY,
    ]);
  });

  it('shows one row per wallet per pool, with the pool name', async () => {
    (useGetSpokePools as Mock).mockReturnValue({ isLoading: false, data: { spokePools } });
    const wallet = makeWallet('0x7546966122E636A601a3eA4497d3509F160771d8', '0');
    (getRiskDashboardWallets as Mock).mockResolvedValue({
      chainId: '97',
      asOf: null,
      page: 1,
      limit: 50,
      total: 3,
      wallets: [
        {
          ...wallet,
          comptrollerAddress: chains[ChainId.BSC_TESTNET].corePoolComptrollerContractAddress,
        },
        { ...wallet, comptrollerAddress: spokePools[0].comptrollerAddress },
        wallet,
      ],
    });

    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    renderComponent(
      <WalletsTable
        accountAddresses={[]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    await waitFor(() =>
      expect(screen.getAllByText(en.statsPage.risk.pools.corePool).length).toBeGreaterThan(0),
    );
    expect(getTableColumnTexts(en.statsPage.walletsTable.columns.pool)).toEqual([
      en.statsPage.risk.pools.corePool,
      spokePools[0].name,
      PLACEHOLDER_KEY,
    ]);
    expect(screen.getByText(en.statsPage.walletsTable.oneRowPerWalletAndPool)).toBeInTheDocument();
    expect(consoleError.mock.calls.some(args => args.join(' ').includes('same key'))).toBe(false);
  });

  it('shows the unavailable state when the request fails', async () => {
    (getRiskDashboardWallets as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(
      <WalletsTable
        accountAddresses={[]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.walletsTable.unavailable)).toBeInTheDocument(),
    );
  });

  it('shows the time of the wallets snapshot', async () => {
    const blockTimestamp = '2026-11-30T07:30:00.000Z';
    (getRiskDashboardWallets as Mock).mockResolvedValue({
      chainId: '56',
      asOf: { blockNumber: '1', blockTimestamp },
      page: 1,
      limit: 50,
      total: 0,
      wallets: [],
    });

    renderComponent(
      <WalletsTable
        accountAddresses={[]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    expect(
      await screen.findByText(t('statsPage.updatedAt', { date: new Date(blockTimestamp) })),
    ).toBeInTheDocument();
  });
});
