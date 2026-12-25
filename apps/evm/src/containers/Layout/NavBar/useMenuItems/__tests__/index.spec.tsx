import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { liquidityHubs } from '__mocks__/models/liquidityHubs';
import { useGetLiquidityHubs } from 'clients/api';
import { VENUS_FLUX_URL } from 'constants/production';
import { routes } from 'constants/routing';
import { useIsFeatureEnabled } from 'hooks/useIsFeatureEnabled';
import { useAnalytics } from 'libs/analytics';
import { en } from 'libs/translations';
import { renderHook } from 'testUtils/render';
import { useMenuItems } from '..';
import type { SubMenu } from '../../types';

const mockCaptureAnalyticEvent = vi.fn();

const makeLiquidityHub = (supplyApyPercentage: number, isPaused = false) => ({
  ...liquidityHubs[0],
  supplyApyPercentage: new BigNumber(supplyApyPercentage),
  supplyTokenDistributions: [],
  isPaused,
});

const mockLiquidityHubs = (data?: ReturnType<typeof makeLiquidityHub>[]) =>
  (useGetLiquidityHubs as Mock).mockImplementation(() => ({
    data: data && { liquidityHubs: data },
    isLoading: !data,
  }));

const findSubMenu = (menu: ReturnType<typeof useMenuItems>, label: string) =>
  menu.find(item => 'items' in item && item.label === label) as SubMenu;

describe('useMenuItems', () => {
  beforeEach(() => {
    mockCaptureAnalyticEvent.mockClear();
    (useAnalytics as Mock).mockReturnValue({
      captureAnalyticEvent: mockCaptureAnalyticEvent,
    });
    (useIsFeatureEnabled as Mock).mockImplementation(({ name }) => name === 'liquidityHub');
    mockLiquidityHubs([]);
  });

  it('tracks clicks on the topbar Earn dropdown Liquidity Hub item', () => {
    const { result } = renderHook(() => useMenuItems());
    const earnMenuItem = findSubMenu(result.current, en.layout.menu.earn.label);
    const liquidityHubItem = earnMenuItem.items.find(item => item.label === 'Liquidity Hub');

    liquidityHubItem?.onClick?.();

    expect(mockCaptureAnalyticEvent).toHaveBeenCalledWith('hub_navigation', {
      variant: 'topbar_earn_dropdown',
    });
  });

  it('tags Earn and the Liquidity Hub item with the highest APY of the unpaused hubs', () => {
    mockLiquidityHubs([makeLiquidityHub(2.1), makeLiquidityHub(3.64), makeLiquidityHub(9, true)]);

    const { result } = renderHook(() => useMenuItems());
    const earnMenu = findSubMenu(result.current, en.layout.menu.earn.label);
    const liquidityHubItem = earnMenu.items.find(
      item => item.label === en.layouts.menu.markets.liquidityHub.label,
    );

    expect(earnMenu.tagLabel).toBe('3.64%');
    expect(liquidityHubItem?.tagLabel).toBe('3.64%');
  });

  it.each([
    ['loading', undefined],
    ['empty', []],
    ['zero APY', [makeLiquidityHub(0)]],
  ])('hides the APY tag when the hubs are %s', (_, data) => {
    mockLiquidityHubs(data);

    const { result } = renderHook(() => useMenuItems());
    const earnMenu = findSubMenu(result.current, en.layout.menu.earn.label);

    expect(earnMenu.tagLabel).toBeUndefined();
    expect(earnMenu.items.every(item => item.tagLabel === undefined)).toBe(true);
  });

  it('keeps Borrow to Venus Core and Venus Spoke without tags', () => {
    (useIsFeatureEnabled as Mock).mockImplementation(
      ({ name }) => name === 'spoke' || name === 'liquidityHub',
    );

    const { result } = renderHook(() => useMenuItems());
    const borrowMenu = findSubMenu(result.current, en.layout.menu.borrow.label);

    expect(borrowMenu.tagLabel).toBeUndefined();
    expect(borrowMenu.items.map(item => [item.label, item.tagLabel])).toEqual([
      [en.layouts.menu.markets.venusCore.label, undefined],
      [en.layouts.menu.markets.venusSpoke.label, undefined],
    ]);
  });

  it('still tags Smart DCA as new', () => {
    (useIsFeatureEnabled as Mock).mockImplementation(({ name }) => name === 'smartDca');

    const { result } = renderHook(() => useMenuItems());
    const smartDcaItem = result.current.find(item => item.label === en.layout.menu.smartDca.label);

    expect(smartDcaItem?.tagLabel).toBe(en.layout.menu.new);
  });

  it('lists Flux as an external link in Others, right after Trade', () => {
    (useIsFeatureEnabled as Mock).mockImplementation(
      ({ name }) => name === 'liquidityHub' || name === 'trade',
    );
    const { result } = renderHook(() => useMenuItems());
    const othersMenu = findSubMenu(result.current, en.layout.menu.others.label);
    const othersLabels = othersMenu.items.map(item => item.label);

    expect(result.current.map(item => item.label)).not.toContain(en.layout.menu.flux.label);
    expect(othersLabels.slice(-2)).toEqual([
      en.layout.menu.others.trade.label,
      en.layout.menu.flux.label,
    ]);
    expect(othersMenu.items.at(-1)).toMatchObject({ href: VENUS_FLUX_URL });
  });

  it.each([
    { isEnabled: true, isListed: true },
    { isEnabled: false, isListed: false },
  ])(
    'lists the Port page for a connected wallet only when importing positions is enabled: $isEnabled',
    ({ isEnabled, isListed }) => {
      (useIsFeatureEnabled as Mock).mockImplementation(
        ({ name }) => name === 'importPositions' && isEnabled,
      );

      const { result } = renderHook(() => useMenuItems(), { accountAddress: fakeAccountAddress });
      const othersMenu = findSubMenu(result.current, en.layout.menu.others.label);

      expect(othersMenu.items.some(item => 'to' in item && item.to === routes.port.path)).toBe(
        isListed,
      );
    },
  );
});
