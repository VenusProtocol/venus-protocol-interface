import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import { bnb, xvs } from '__mocks__/models/tokens';
import { useGetGasPrice } from 'clients/api';
import { renderHook } from 'testUtils/render';
import { useGetNativeTokenFeeReserve } from '..';

describe('useGetNativeTokenFeeReserve', () => {
  beforeEach(() => {
    (useGetGasPrice as Mock).mockReturnValue({
      data: { gasPriceMantissa: new BigNumber(1000000000) },
    });
  });

  it.each([
    { label: 'a direct transaction', fromToken: bnb, isUsingSwap: false, expected: '0.001' },
    { label: 'a swap', fromToken: bnb, isUsingSwap: true, expected: '0.004' },
    { label: 'a non-native token', fromToken: xvs, isUsingSwap: false, expected: '0' },
  ])('returns the fee reserve for $label', ({ fromToken, isUsingSwap, expected }) => {
    const { result } = renderHook(() => useGetNativeTokenFeeReserve({ fromToken, isUsingSwap }));

    expect(result.current.feeReserveTokens?.toFixed()).toBe(expected);
    expect(useGetGasPrice).toHaveBeenCalledWith({ enabled: !!fromToken.isNative });
  });

  it('returns no fee reserve for a native token until the gas price is known', () => {
    (useGetGasPrice as Mock).mockReturnValue({ data: undefined });

    const { result } = renderHook(() =>
      useGetNativeTokenFeeReserve({ fromToken: bnb, isUsingSwap: false }),
    );

    expect(result.current.feeReserveTokens).toBeUndefined();
  });
});
