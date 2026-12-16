import { ChainId } from '@venusprotocol/chains';

import fakeAccountAddress from '__mocks__/models/address';
import { renderHook } from 'testUtils/render';

import { useIsWrongChain } from '..';

describe('useIsWrongChain', () => {
  it('is false while no wallet is connected', () => {
    const { result } = renderHook(() => useIsWrongChain(), {
      chainId: ChainId.BSC_TESTNET,
      accountChainId: ChainId.ETHEREUM,
    });

    expect(result.current).toBe(false);
  });

  it('is true when the wallet is on another network', () => {
    const { result } = renderHook(() => useIsWrongChain(), {
      accountAddress: fakeAccountAddress,
      chainId: ChainId.BSC_TESTNET,
      accountChainId: ChainId.ETHEREUM,
    });

    expect(result.current).toBe(true);
  });

  it('is false when the wallet is on the page network', () => {
    const { result } = renderHook(() => useIsWrongChain(), {
      accountAddress: fakeAccountAddress,
      chainId: ChainId.BSC_TESTNET,
    });

    expect(result.current).toBe(false);
  });
});
