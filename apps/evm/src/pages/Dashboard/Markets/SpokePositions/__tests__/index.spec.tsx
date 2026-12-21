import { fireEvent, screen, within } from '@testing-library/react';
import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { spokePools } from '__mocks__/models/spokePools';
import { fakeMerklCampaigns } from 'clients/api/queries/getPendingRewards/__testUtils__/fakeData';
import { HIDDEN_BALANCE_KEY } from 'constants/placeholders';
import { useIsSmDown } from 'hooks/responsive';
import { useStore as useHideDustStore } from 'hooks/useHideDust/store';
import { defaultUserChainSettings, useUserChainSettings } from 'hooks/useUserChainSettings';
import { en } from 'libs/translations';
import { renderComponent } from 'testUtils/render';
import { formatPercentageToReadableValue, formatTokensToReadableValue } from 'utilities';

import { SpokePositions } from '..';

vi.mock('components/ProtectionModeIndicator', () => ({
  ProtectionModeIndicator: ({
    tokenName,
    tooltipType,
  }: {
    tokenName: string;
    tooltipType: string;
  }) => <span>{`protected-${tokenName}-${tooltipType}`}</span>,
}));

vi.mock('hooks/responsive', async () => {
  const actual = await vi.importActual<typeof import('hooks/responsive')>('hooks/responsive');

  return {
    ...actual,
    useIsSmDown: vi.fn(() => false),
  };
});

const spokePool = spokePools[0];

describe('SpokePositions', () => {
  it('opens the collateral modal without the top tabs from a supplied row', () => {
    renderComponent(<SpokePositions spokePool={spokePool} />, {
      accountAddress: fakeAccountAddress,
    });

    fireEvent.click(screen.getAllByText('USDC')[0]);

    expect(
      screen.getByText(en.spokeForm.collateralModalTitle.replace('{{poolName}}', spokePool.name)),
    ).toBeInTheDocument();
    expect(screen.queryByText(en.spokeForm.loanTabTitle)).not.toBeInTheDocument();
    expect(screen.getAllByText(en.spokeForm.supply.tabTitle).length).toBeGreaterThan(0);
    expect(screen.getByText(en.spokeForm.withdraw.tabTitle)).toBeInTheDocument();
  });

  it('opens the borrow modal with both sides from a borrowed row', () => {
    renderComponent(<SpokePositions spokePool={spokePool} />, {
      accountAddress: fakeAccountAddress,
    });

    fireEvent.click(screen.getAllByText('USDT')[0]);

    expect(screen.getByText(en.spokeForm.loanTabTitle)).toBeInTheDocument();
    expect(screen.getByText(en.spokeForm.collateralTabTitle)).toBeInTheDocument();
  });

  it('still lists a debt on a market that is not on the loan side', () => {
    const misclassifiedPool = {
      ...spokePool,
      assets: spokePool.assets.map(asset =>
        asset.vToken.underlyingToken.symbol === 'USDT' ? { ...asset, isBorrowable: false } : asset,
      ),
    };

    renderComponent(<SpokePositions spokePool={misclassifiedPool} />, {
      accountAddress: fakeAccountAddress,
    });

    expect(screen.getAllByText('USDT').length).toBeGreaterThan(0);
  });

  it('shows the health factor and account health with a borrow', () => {
    renderComponent(<SpokePositions spokePool={spokePool} />, {
      accountAddress: fakeAccountAddress,
    });

    expect(screen.getAllByText(en.account.spoke.summary.healthFactor).length).toBeGreaterThan(0);
    expect(screen.getAllByText(en.accountHealth.liquidationThreshold).length).toBeGreaterThan(0);
  });

  it('hides the health factor and account health without a borrow', () => {
    const supplyOnlyPool = {
      ...spokePool,
      userBorrowBalanceCents: new BigNumber(0),
      assets: spokePool.assets.map(asset => ({
        ...asset,
        userBorrowBalanceCents: new BigNumber(0),
        userBorrowBalanceTokens: new BigNumber(0),
      })),
    };

    renderComponent(<SpokePositions spokePool={supplyOnlyPool} />, {
      accountAddress: fakeAccountAddress,
    });

    expect(screen.queryByText(en.account.spoke.summary.healthFactor)).not.toBeInTheDocument();
    expect(screen.queryByText(en.accountHealth.liquidationThreshold)).not.toBeInTheDocument();
    expect(screen.queryByText(en.accountHealth.liquidationThresholdShort)).not.toBeInTheDocument();
  });

  it('marks protected supplied and borrowed assets', () => {
    const protectedPool = {
      ...spokePool,
      assets: spokePool.assets.map(asset => ({ ...asset, isProtectionModeEnabled: true })),
    };

    renderComponent(<SpokePositions spokePool={protectedPool} />, {
      accountAddress: fakeAccountAddress,
    });

    expect(screen.getAllByText('protected-USDC-supply').length).toBeGreaterThan(0);
    expect(screen.getAllByText('protected-USDT-borrow').length).toBeGreaterThan(0);
  });

  it('lays the summary out in a grid below xl, like Core', () => {
    const { container } = renderComponent(<SpokePositions spokePool={spokePool} />, {
      accountAddress: fakeAccountAddress,
    });

    expect(container.querySelector('.sm\\:grid-cols-3, .sm\\:grid-cols-2')).toHaveClass(
      'bg-transparent',
    );
  });

  it('switches between supplied and borrowed assets below the sm breakpoint', () => {
    (useIsSmDown as Mock).mockReturnValue(true);

    renderComponent(<SpokePositions spokePool={spokePool} />, {
      accountAddress: fakeAccountAddress,
    });

    expect(screen.getByText(en.account.marketBreakdown.tables.tabletTitle)).toBeInTheDocument();
    expect(screen.getAllByText('USDC').length).toBeGreaterThan(0);
    expect(screen.queryByText('USDT')).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: en.account.marketBreakdown.tables.tabletBorrowTabTitle }),
    );

    expect(screen.getAllByText('USDT').length).toBeGreaterThan(0);
    expect(screen.queryByText('USDC')).not.toBeInTheDocument();
  });

  it('shows the summary borrow APY in green', () => {
    renderComponent(<SpokePositions spokePool={spokePool} />, {
      accountAddress: fakeAccountAddress,
    });

    const borrowApyCell = screen
      .getAllByText(en.account.spoke.summary.borrowApy)[0]
      .closest('.text-success, .text-danger');

    expect(borrowApyCell).toHaveClass('text-success');
  });

  it('nets active Merkl borrow rewards out of the summary borrow APY', () => {
    const [merklCampaign] = Object.values(fakeMerklCampaigns)[0];
    const rewardedPool = {
      ...spokePool,
      assets: spokePool.assets.map(asset => ({
        ...asset,
        borrowTokenDistributions: [
          {
            ...merklCampaign,
            isActive: true,
            apyPercentage: asset.borrowApyPercentage.plus(2),
          },
        ],
      })),
    };

    renderComponent(<SpokePositions spokePool={rewardedPool} />, {
      accountAddress: fakeAccountAddress,
    });

    const borrowApyCell = screen
      .getAllByText(en.account.spoke.summary.borrowApy)[0]
      .closest('.text-success, .text-danger');

    expect(borrowApyCell).toHaveTextContent(formatPercentageToReadableValue(new BigNumber(-2)));
    expect(borrowApyCell).toHaveClass('text-success');
  });

  it('hides the supplied and borrowed balances in hide mode', () => {
    (useUserChainSettings as Mock).mockReturnValue([
      { ...defaultUserChainSettings, doNotShowUserBalances: true },
      vi.fn(),
    ]);

    const [suppliedAsset] = spokePool.assets.filter(asset =>
      asset.userSupplyBalanceTokens.isGreaterThan(0),
    );
    const [borrowedAsset] = spokePool.assets.filter(asset =>
      asset.userBorrowBalanceTokens.isGreaterThan(0),
    );

    renderComponent(<SpokePositions spokePool={spokePool} />, {
      accountAddress: fakeAccountAddress,
    });

    expect(
      screen.queryByText(
        formatTokensToReadableValue({
          value: suppliedAsset.userSupplyBalanceTokens,
          token: suppliedAsset.vToken.underlyingToken,
          addSymbol: false,
        }),
      ),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(
        formatTokensToReadableValue({
          value: borrowedAsset.userBorrowBalanceTokens,
          token: borrowedAsset.vToken.underlyingToken,
          addSymbol: false,
        }),
      ),
    ).not.toBeInTheDocument();
    expect(screen.getAllByText(HIDDEN_BALANCE_KEY).length).toBeGreaterThanOrEqual(3);
  });

  describe('hide dust', () => {
    const hideDustLabel = en.account.marketBreakdown.hideDust.label;

    const getHideDustSwitch = () =>
      within(screen.getByText(hideDustLabel).parentElement as HTMLElement).getByRole('checkbox');

    const withSuppliedDust = ({ isUsdcDust = false }: { isUsdcDust?: boolean } = {}) => ({
      ...spokePool,
      assets: spokePool.assets.map(asset => {
        const { symbol } = asset.vToken.underlyingToken;

        if (symbol === 'USDT') {
          return {
            ...asset,
            userSupplyBalanceTokens: new BigNumber('0.001'),
            userSupplyBalanceCents: new BigNumber('0.1'),
          };
        }

        return symbol === 'USDC' && isUsdcDust
          ? { ...asset, userSupplyBalanceCents: new BigNumber('0.5') }
          : asset;
      }),
    });

    beforeEach(() => {
      useHideDustStore.setState({ settings: {} });
    });

    it('shows no toggle when no position is worth less than $0.01', () => {
      renderComponent(<SpokePositions spokePool={spokePool} />, {
        accountAddress: fakeAccountAddress,
      });

      expect(screen.queryByText(hideDustLabel)).not.toBeInTheDocument();
    });

    it('hides supplied rows worth less than $0.01 and keeps the toggle while on', () => {
      const pool = withSuppliedDust();
      const usdt = pool.assets.find(asset => asset.vToken.underlyingToken.symbol === 'USDT');

      if (!usdt) {
        throw new Error('Missing USDT in fake spoke pool');
      }

      const dustBalance = formatTokensToReadableValue({
        value: usdt.userSupplyBalanceTokens,
        token: usdt.vToken.underlyingToken,
        addSymbol: false,
      });

      renderComponent(<SpokePositions spokePool={pool} />, {
        accountAddress: fakeAccountAddress,
      });

      expect(screen.getAllByText(hideDustLabel)).toHaveLength(1);
      expect(screen.getAllByText(dustBalance).length).toBeGreaterThan(0);

      fireEvent.click(getHideDustSwitch());

      expect(screen.queryByText(dustBalance)).not.toBeInTheDocument();
      expect(screen.getAllByText('USDC').length).toBeGreaterThan(0);
      expect(getHideDustSwitch()).toBeChecked();
    });

    it('shows the all hidden message when every supplied asset is dust', () => {
      renderComponent(<SpokePositions spokePool={withSuppliedDust({ isUsdcDust: true })} />, {
        accountAddress: fakeAccountAddress,
      });

      fireEvent.click(getHideDustSwitch());

      expect(
        screen.getByText(en.account.marketBreakdown.hideDust.allHidden.title),
      ).toBeInTheDocument();
      expect(screen.queryByText('USDC')).not.toBeInTheDocument();
      expect(screen.getByText(hideDustLabel)).toBeInTheDocument();
    });

    it('remembers the setting per wallet address', () => {
      const { unmount } = renderComponent(<SpokePositions spokePool={withSuppliedDust()} />, {
        accountAddress: fakeAccountAddress,
      });

      fireEvent.click(getHideDustSwitch());
      unmount();

      const { unmount: unmountOtherAddress } = renderComponent(
        <SpokePositions spokePool={withSuppliedDust()} />,
        { accountAddress: '0x0000000000000000000000000000000000000001' },
      );

      expect(getHideDustSwitch()).not.toBeChecked();
      unmountOtherAddress();

      renderComponent(<SpokePositions spokePool={withSuppliedDust()} />, {
        accountAddress: fakeAccountAddress,
      });

      expect(getHideDustSwitch()).toBeChecked();
    });

    it('shows the toggle of the open side below the sm breakpoint', () => {
      (useIsSmDown as Mock).mockReturnValue(true);

      renderComponent(<SpokePositions spokePool={withSuppliedDust()} />, {
        accountAddress: fakeAccountAddress,
      });

      expect(screen.getByText(hideDustLabel)).toBeInTheDocument();

      fireEvent.click(screen.getByText(en.account.marketBreakdown.tables.tabletBorrowTabTitle));

      expect(screen.queryByText(hideDustLabel)).not.toBeInTheDocument();

      (useIsSmDown as Mock).mockReturnValue(false);
    });
  });
});
