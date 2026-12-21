import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import BigNumber from 'bignumber.js';

import fakeAccountAddress from '__mocks__/models/address';
import { poolData } from '__mocks__/models/pools';
import { useStore as useHideDustStore } from 'hooks/useHideDust/store';
import { en } from 'libs/translations';
import { renderComponent } from 'testUtils/render';

import { Positions } from '..';

describe('Positions', () => {
  it('displays content correctly', async () => {
    const { container } = renderComponent(<Positions pools={[poolData[0]]} />);

    await waitFor(() => expect(container.textContent).not.toEqual(''));
    expect(container.textContent).toMatchSnapshot();
  });

  it('opens the Core supply form instead of linking to the market page', async () => {
    const pool = poolData[0];
    const suppliedAsset = pool.assets.find(
      asset => asset.userSupplyBalanceTokens.isGreaterThan(0) || asset.isCollateralOfUser,
    );

    if (!suppliedAsset) {
      throw new Error('Missing supplied asset in fake pool');
    }

    const { container } = renderComponent(<Positions pools={[pool]} />, {
      accountAddress: fakeAccountAddress,
    });

    await waitFor(() => expect(container.textContent).not.toEqual(''));
    expect(container.querySelector('a[href*="/markets/"]')).toBeNull();

    const symbol = suppliedAsset.vToken.underlyingToken.symbol;
    fireEvent.click(screen.getAllByText(symbol)[0]);

    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());
    expect(screen.getByRole('dialog').textContent).toContain(`${symbol} / Venus Core`);
  });

  it('counts zero-balance collaterals as dust and hides them when Hide dust is on', async () => {
    useHideDustStore.setState({ settings: {} });

    const basePool = poolData[0];
    const zeroBalanceCollateral = basePool.assets.find(
      asset => asset.userSupplyBalanceTokens.isZero() && !asset.isCollateralOfUser,
    );

    if (!zeroBalanceCollateral) {
      throw new Error('Missing unsupplied asset in fake pool');
    }

    const pool = {
      ...basePool,
      assets: basePool.assets.map(asset =>
        asset === zeroBalanceCollateral
          ? { ...asset, isCollateralOfUser: true, userSupplyBalanceCents: new BigNumber(0) }
          : asset,
      ),
    };
    const symbol = zeroBalanceCollateral.vToken.underlyingToken.symbol;

    renderComponent(<Positions pools={[pool]} />, {
      accountAddress: fakeAccountAddress,
    });

    const hideDustLabel = await screen.findByText(en.account.marketBreakdown.hideDust.label);
    const symbolCount = screen.getAllByText(symbol).length;

    fireEvent.click(within(hideDustLabel.parentElement as HTMLElement).getByRole('checkbox'));

    expect(screen.queryAllByText(symbol).length).toBeLessThan(symbolCount);
  });
});
