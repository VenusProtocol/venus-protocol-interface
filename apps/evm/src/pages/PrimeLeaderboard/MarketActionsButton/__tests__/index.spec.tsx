import { fireEvent, screen } from '@testing-library/react';

import type { Mock } from 'vitest';

import { assetData } from '__mocks__/models/asset';
import { useBreakpointUp, useHasHoverPointer } from 'hooks/responsive';
import { renderComponent } from 'testUtils/render';

import { MarketActionsButton } from '..';

vi.mock('containers/MarketFormModal', () => ({
  MarketFormModal: ({ initialActiveTabId }: { initialActiveTabId?: string }) => (
    <div data-testid="market-form-modal" data-initial-tab={initialActiveTabId} />
  ),
}));

vi.mock('hooks/responsive', async () => {
  const actual = await vi.importActual<typeof import('hooks/responsive')>('hooks/responsive');

  return {
    ...actual,
    useBreakpointUp: vi.fn(() => false),
    useHasHoverPointer: vi.fn(() => true),
  };
});

const asset = assetData[0];
const { symbol } = asset.vToken.underlyingToken;

describe('pages/PrimeLeaderboard/MarketActionsButton', () => {
  it.each([
    { side: undefined, label: `Supply ${symbol} to earn this Prime APY.`, tab: 'supply' },
    { side: 'supply' as const, label: `Supply ${symbol} to earn this Prime APY.`, tab: 'supply' },
    { side: 'borrow' as const, label: `Borrow ${symbol} to earn this Prime APY.`, tab: 'borrow' },
    {
      side: 'both' as const,
      label: `Supply or borrow ${symbol} to earn this Prime APY.`,
      tab: 'supply',
    },
  ])('opens the $tab tab for the $side side', async ({ side, label, tab }) => {
    renderComponent(
      <MarketActionsButton
        asset={asset}
        poolComptrollerAddress={asset.vToken.address}
        side={side}
      />,
    );

    fireEvent.click(screen.getByLabelText(label));

    expect(await screen.findByTestId('market-form-modal')).toHaveAttribute('data-initial-tab', tab);
  });

  it('opens the form instead of the tooltip on wide touch screens', async () => {
    (useBreakpointUp as Mock).mockReturnValue(true);
    (useHasHoverPointer as Mock).mockReturnValue(false);

    renderComponent(
      <MarketActionsButton asset={asset} poolComptrollerAddress={asset.vToken.address} />,
    );

    const label = `Supply ${symbol} to earn this Prime APY.`;
    fireEvent.click(screen.getByLabelText(label));

    expect(await screen.findByTestId('market-form-modal')).toBeInTheDocument();
    expect(screen.queryByText(label)).not.toBeInTheDocument();
  });
});
