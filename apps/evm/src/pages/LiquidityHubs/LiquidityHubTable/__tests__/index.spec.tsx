import { fireEvent, screen } from '@testing-library/react';
import { liquidityHubs } from '__mocks__/models/liquidityHubs';
import { poolData } from '__mocks__/models/pools';
import BigNumber from 'bignumber.js';
import { useGetPool } from 'clients/api';
import { defaultUserChainSettings, useUserChainSettings } from 'hooks/useUserChainSettings';
import { useAnalytics } from 'libs/analytics';
import { renderComponent } from 'testUtils/render';
import type { Mock } from 'vitest';
import { LiquidityHubTable } from '..';

const liquidityHub = liquidityHubs[0];
const mockCaptureAnalyticEvent = vi.fn();

describe('LiquidityHubTable', () => {
  beforeEach(() => {
    mockCaptureAnalyticEvent.mockClear();
    (useAnalytics as Mock).mockReturnValue({
      captureAnalyticEvent: mockCaptureAnalyticEvent,
    });
    (useUserChainSettings as Mock).mockReturnValue([defaultUserChainSettings, vi.fn()]);
  });

  it('tracks clicks on hub rows', () => {
    renderComponent(<LiquidityHubTable data={[liquidityHub]} />);

    const symbolDom = screen.getAllByText(liquidityHub.vhToken.underlyingToken.symbol)[0];

    if (!symbolDom) {
      throw new Error('Expected Liquidity Hub symbol to be rendered');
    }

    const row = symbolDom.closest('tr, a');

    if (!row) {
      throw new Error('Expected Liquidity Hub row to be rendered');
    }

    fireEvent.click(row);

    expect(mockCaptureAnalyticEvent).toHaveBeenCalledWith('hub_selected', {
      assetSymbol: liquidityHub.vhToken.underlyingToken.symbol,
      variant: 'liquidity_hubs_table',
    });
  });

  it.each([
    { label: 'keeps', userSupplyBalanceCents: new BigNumber(20_100), isShown: true },
    { label: 'hides', userSupplyBalanceCents: new BigNumber(0), isShown: false },
  ])(
    '$label a hub with "My assets only" depending on the Core supply of its asset',
    ({ userSupplyBalanceCents, isShown }) => {
      const { underlyingToken } = liquidityHub.vhToken;

      (useUserChainSettings as Mock).mockReturnValue([
        { ...defaultUserChainSettings, showUserLiquidityHubAssetsOnly: true },
        vi.fn(),
      ]);
      (useGetPool as Mock).mockImplementation(() => ({
        isLoading: false,
        data: {
          pool: {
            ...poolData[0],
            assets: [
              {
                ...poolData[0].assets[0],
                vToken: { ...poolData[0].assets[0].vToken, underlyingToken },
                userSupplyBalanceCents,
              },
            ],
          },
        },
      }));

      renderComponent(
        <LiquidityHubTable
          data={[
            {
              ...liquidityHub,
              userSupplyBalanceCents: new BigNumber(0),
              userWalletBalanceCents: new BigNumber(0),
            },
          ]}
        />,
      );

      expect(screen.queryAllByText(underlyingToken.symbol).length > 0).toBe(isShown);
    },
  );
});
