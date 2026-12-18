import { useGetToken } from 'libs/tokens';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
import { useMemo } from 'react';
import type { Token } from 'types';
import { getAddress } from 'viem';
import { useGetSpokeMarkets } from '../useGetSpokeMarkets';
import { useGetVaiMarketAddress } from '../useGetVaiMarketAddress';

export const useGetMarketTokens = () => {
  const vTokens = useGetVTokens();
  const spokeMarkets = useGetSpokeMarkets();
  const vai = useGetToken({ symbol: 'VAI' });
  const vaiMarketAddress = useGetVaiMarketAddress();

  return useMemo(() => {
    const tokenByMarketAddress = new Map<string, Token>([
      ...Array.from(spokeMarkets, ([marketAddress, { token }]): [string, Token] => [
        marketAddress,
        token,
      ]),
      ...vTokens.map((vToken): [string, Token] => [
        getAddress(vToken.address),
        vToken.underlyingToken,
      ]),
    ]);

    if (vai && vaiMarketAddress) {
      tokenByMarketAddress.set(vaiMarketAddress, vai);
    }

    return tokenByMarketAddress;
  }, [vTokens, spokeMarkets, vai, vaiMarketAddress]);
};
