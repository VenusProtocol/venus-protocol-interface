import { useMemo } from 'react';

import { useGetSpokePools } from 'clients/api';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
import type { Token } from 'types';
import { getAddress } from 'viem';

export interface SpokeMarket {
  token: Token;
  poolName: string;
}

export const useGetSpokeMarkets = () => {
  const { data } = useGetSpokePools();
  const vTokens = useGetVTokens();

  return useMemo(() => {
    // A market that is also a vToken keeps its vToken data
    const vTokenAddresses = new Set<string>(vTokens.map(vToken => getAddress(vToken.address)));

    return new Map<string, SpokeMarket>(
      (data?.spokePools ?? []).flatMap(pool =>
        pool.assets
          .map((asset): [string, SpokeMarket] => [
            getAddress(asset.vToken.address),
            { token: asset.vToken.underlyingToken, poolName: pool.name },
          ])
          .filter(([marketAddress]) => !vTokenAddresses.has(marketAddress)),
      ),
    );
  }, [data, vTokens]);
};
