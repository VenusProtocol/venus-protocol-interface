import { fireEvent, screen, within } from '@testing-library/react';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { spokePools } from '__mocks__/models/spokePools';
import { useBreakpointUp } from 'hooks/responsive';
import { en } from 'libs/translations';
import { renderComponent } from 'testUtils/render';

import { Content } from '..';

const spokePool = spokePools[0];
const loanAsset = spokePool.assets.find(({ isBorrowable }) => isBorrowable)!;
const collateral = spokePool.assets.find(({ isBorrowable }) => !isBorrowable)!;

vi.mock('hooks/responsive', async () => {
  const actual = await vi.importActual<typeof import('hooks/responsive')>('hooks/responsive');

  return {
    ...actual,
    useBreakpointUp: vi.fn(() => false),
  };
});

const clickSupportedCollateralRow = () => {
  const card = screen.getByText(en.spokeMarket.supportedCollateral.title)
    .parentElement as HTMLElement;

  fireEvent.click(within(card).getAllByText(collateral.vToken.underlyingToken.symbol)[0]);
};

describe('SpokeMarket Content', () => {
  it('asks for the gated asset acknowledgement when the pool lists a gated asset', () => {
    const gatedPool = {
      ...spokePool,
      assets: spokePool.assets.map(asset =>
        asset.isBorrowable ? asset : { ...asset, isGated: true },
      ),
    };

    renderComponent(<Content spokePool={gatedPool} asset={loanAsset} />);

    expect(screen.getByText(en.gatedAssetAcknowledgementModal.title)).toBeInTheDocument();
  });

  it('does not ask for an acknowledgement when no asset is gated', () => {
    renderComponent(<Content spokePool={spokePool} asset={loanAsset} />);

    expect(screen.queryByText(en.gatedAssetAcknowledgementModal.title)).not.toBeInTheDocument();
  });

  it('scrolls the form into view when a collateral row is clicked on small screens', () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    renderComponent(<Content spokePool={spokePool} asset={loanAsset} />);
    clickSupportedCollateralRow();

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('does not scroll on large screens, where the form is sticky', () => {
    (useBreakpointUp as Mock).mockReturnValue(true);
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    renderComponent(<Content spokePool={spokePool} asset={loanAsset} />);
    clickSupportedCollateralRow();

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('opens the Supply form when a collateral is clicked after landing on Withdraw', () => {
    renderComponent(<Content spokePool={spokePool} asset={loanAsset} />, {
      accountAddress: fakeAccountAddress,
      routerInitialEntries: ['/?tab=collateral&subTab=withdraw'],
    });

    expect(screen.queryByText(en.spokeForm.supply.walletBalanceLabel)).not.toBeInTheDocument();

    clickSupportedCollateralRow();

    expect(screen.getByText(en.spokeForm.supply.walletBalanceLabel)).toBeInTheDocument();
  });

  it('opens the Supply form when the selected collateral is clicked after switching to Withdraw', () => {
    renderComponent(<Content spokePool={spokePool} asset={loanAsset} />, {
      accountAddress: fakeAccountAddress,
      routerInitialEntries: ['/?tab=collateral'],
    });

    clickSupportedCollateralRow();
    fireEvent.click(screen.getByRole('button', { name: en.spokeForm.withdraw.tabTitle }));
    expect(screen.queryByText(en.spokeForm.supply.walletBalanceLabel)).not.toBeInTheDocument();

    clickSupportedCollateralRow();

    expect(screen.getByText(en.spokeForm.supply.walletBalanceLabel)).toBeInTheDocument();
  });

  it('keeps the entered amount when the selected collateral is clicked again', () => {
    renderComponent(<Content spokePool={spokePool} asset={loanAsset} />, {
      accountAddress: fakeAccountAddress,
      routerInitialEntries: ['/?tab=collateral'],
    });

    clickSupportedCollateralRow();
    fireEvent.change(screen.getByPlaceholderText('0.00'), { target: { value: '1' } });
    clickSupportedCollateralRow();

    expect(screen.getByPlaceholderText('0.00')).toHaveValue(1);
  });
});
