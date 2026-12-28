import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { assetData } from '__mocks__/models/asset';
import { eth, weth } from '__mocks__/models/tokens';
import { useGetBalanceOf, useGetPool } from 'clients/api';
import { renderHook } from 'testUtils/render';
import { useGetOperationFormTokenBalances } from '..';

vi.mock('clients/api', () => ({
  useGetBalanceOf: vi.fn(),
  useGetPool: vi.fn(),
}));

describe('useGetOperationFormTokenBalances', () => {
  beforeEach(() => {
    (useGetBalanceOf as Mock).mockReturnValue({ data: undefined });

    (useGetPool as Mock).mockReturnValue({
      data: {
        pool: {
          assets: [],
        },
      },
    });
  });

  it('filters out restricted assets and preserves gated asset metadata', () => {
    const allowedAsset = {
      ...assetData[0],
      disabledTokenActions: [],
      isRestricted: false,
      isGated: false,
    };
    const gatedAsset = {
      ...assetData[2],
      disabledTokenActions: [],
      isRestricted: false,
      isGated: true,
    };
    const restrictedAsset = {
      ...assetData[3],
      disabledTokenActions: [],
      isRestricted: true,
      isGated: false,
    };

    (useGetPool as Mock).mockReturnValue({
      data: {
        pool: {
          assets: [allowedAsset, gatedAsset, restrictedAsset],
        },
      },
    });

    const { result } = renderHook(() =>
      useGetOperationFormTokenBalances({
        poolComptrollerContractAddress: fakeAccountAddress,
        accountAddress: fakeAccountAddress,
        underlyingToken: allowedAsset.vToken.underlyingToken,
        isIntegratedSwapFeatureEnabled: true,
        canWrapNativeToken: false,
        action: 'supply',
      }),
    );

    expect(result.current.tokenBalances).toEqual([
      expect.objectContaining({
        token: allowedAsset.vToken.underlyingToken,
        isGated: false,
        balanceMantissa: expect.any(BigNumber),
      }),
      expect.objectContaining({
        token: gatedAsset.vToken.underlyingToken,
        isGated: true,
        balanceMantissa: expect.any(BigNumber),
      }),
    ]);
  });

  it.each([
    { action: 'repay' as const, isListed: true },
    { action: 'supply' as const, isListed: false },
  ])(
    'lists the restricted underlying token only when repaying ($action)',
    ({ action, isListed }) => {
      const restrictedAsset = { ...assetData[3], disabledTokenActions: [], isRestricted: true };
      const otherRestrictedAsset = {
        ...assetData[2],
        disabledTokenActions: [],
        isRestricted: true,
      };

      (useGetPool as Mock).mockReturnValue({
        data: { pool: { assets: [restrictedAsset, otherRestrictedAsset] } },
      });

      const { result } = renderHook(() =>
        useGetOperationFormTokenBalances({
          poolComptrollerContractAddress: fakeAccountAddress,
          accountAddress: fakeAccountAddress,
          underlyingToken: restrictedAsset.vToken.underlyingToken,
          isIntegratedSwapFeatureEnabled: true,
          canWrapNativeToken: false,
          action,
        }),
      );

      expect(result.current.tokenBalances.map(({ token }) => token)).toEqual(
        isListed ? [restrictedAsset.vToken.underlyingToken] : [],
      );
    },
  );

  describe('when the underlying token wraps the native token', () => {
    const wethAsset = {
      ...assetData[0],
      disabledTokenActions: [],
      isRestricted: false,
      isGated: false,
      vToken: { ...assetData[0].vToken, underlyingToken: weth },
    };

    const nativeAsset = {
      ...wethAsset,
      userWalletBalanceTokens: new BigNumber(3),
      vToken: { ...assetData[0].vToken, underlyingToken: eth },
    };

    const renderWethHook = ({
      canWrapNativeToken = true,
      accountAddress = fakeAccountAddress,
    }: { canWrapNativeToken?: boolean; accountAddress?: typeof fakeAccountAddress | null } = {}) =>
      renderHook(() =>
        useGetOperationFormTokenBalances({
          poolComptrollerContractAddress: fakeAccountAddress,
          accountAddress: accountAddress ?? undefined,
          underlyingToken: weth,
          isIntegratedSwapFeatureEnabled: false,
          canWrapNativeToken,
          action: 'supply',
        }),
      );

    beforeEach(() => {
      (useGetPool as Mock).mockReturnValue({ data: { pool: { assets: [wethAsset] } } });
      (useGetBalanceOf as Mock).mockReturnValue({
        data: { balanceMantissa: new BigNumber(2).shiftedBy(eth.decimals) },
      });
    });

    it('lists the native token with its wallet balance when the pool has no native market', () => {
      const { result } = renderWethHook();

      expect(result.current.tokenBalances).toHaveLength(2);
      expect(result.current.tokenBalances[1].token).toBe(eth);
      expect(result.current.tokenBalances[1].balanceMantissa?.toFixed()).toBe(
        '2000000000000000000',
      );
      expect(result.current.userWalletNativeTokenBalanceTokens?.toFixed()).toBe('2');
      expect(useGetBalanceOf).toHaveBeenCalledWith(
        { accountAddress: fakeAccountAddress, token: eth },
        expect.objectContaining({ enabled: true }),
      );
    });

    it('lists the native token without a balance when no wallet is connected', () => {
      const { result } = renderWethHook({ accountAddress: null });

      expect(result.current.tokenBalances[1]).toEqual({ token: eth, balanceMantissa: undefined });
      expect(result.current.userWalletNativeTokenBalanceTokens).toBeUndefined();
      expect(useGetBalanceOf).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ enabled: false }),
      );
    });

    it('uses the pool balance when the pool has a native market', () => {
      (useGetPool as Mock).mockReturnValue({
        data: { pool: { assets: [wethAsset, nativeAsset] } },
      });

      const { result } = renderWethHook();

      expect(result.current.tokenBalances.map(({ token }) => token)).toEqual([weth, eth]);
      expect(result.current.userWalletNativeTokenBalanceTokens?.toFixed()).toBe('3');
      expect(useGetBalanceOf).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ enabled: false }),
      );
    });

    it('does not list the native token when it cannot be wrapped', () => {
      const { result } = renderWethHook({ canWrapNativeToken: false });

      expect(result.current.tokenBalances.map(({ token }) => token)).toEqual([weth]);
    });
  });
});
