import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { useGetToken } from 'libs/tokens';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
import { useCallback, useMemo } from 'react';
import type { Token } from 'types';
import { getAddress } from 'viem';

// The API uses the VAIController address as the market address of VAI debt
export const useGetTokenByMarketAddress = () => {
  const vTokens = useGetVTokens();
  const vai = useGetToken({ symbol: 'VAI' });
  const { address: vaiControllerAddress } = useGetContractAddress({ name: 'VaiController' });

  const tokenByMarketAddress = useMemo(() => {
    const map = new Map<string, Token>(
      vTokens.map(vToken => [getAddress(vToken.address), vToken.underlyingToken]),
    );

    if (vai && vaiControllerAddress) {
      map.set(getAddress(vaiControllerAddress), vai);
    }

    return map;
  }, [vTokens, vai, vaiControllerAddress]);

  return useCallback(
    (marketAddress: string) => tokenByMarketAddress.get(getAddress(marketAddress)),
    [tokenByMarketAddress],
  );
};
