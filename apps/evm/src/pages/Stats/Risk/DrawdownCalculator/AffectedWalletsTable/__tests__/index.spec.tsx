import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardAffectedWallets } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { AffectedWalletsTable } from '..';

const props = {
  scenario: 'all' as const,
  drawdownRatio: 0.3,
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
        },
      ],
    });

    renderComponent(<AffectedWalletsTable {...props} />);

    await waitFor(() => expect(screen.getAllByText('$10.19M').length).toBeGreaterThan(0));
    expect(screen.getAllByText('1.37').length).toBeGreaterThan(0);
    expect(screen.getAllByText('0.96').length).toBeGreaterThan(0);
    expect(screen.getAllByText('27.34%').length).toBeGreaterThan(0);
    expect(screen.queryByText(PLACEHOLDER_KEY)).not.toBeInTheDocument();
  });

  it('shows one row per pool and a placeholder when the critical drawdown is unknown', async () => {
    const wallet = {
      address: '0x7546966122E636A601a3eA4497d3509F160771d8',
      collateralUsdCents: '1019405101',
      debtUsdCents: '839870952',
      healthFactorMantissa: '1372000000000000000',
      healthFactorAtDrawdownMantissa: '964000000000000000',
      badDebtUsdCents: '0',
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

  it('shows the unavailable state when the request fails', async () => {
    (getRiskDashboardAffectedWallets as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(<AffectedWalletsTable {...props} />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.risk.affectedWallets.unavailable)).toBeInTheDocument(),
    );
  });
});
