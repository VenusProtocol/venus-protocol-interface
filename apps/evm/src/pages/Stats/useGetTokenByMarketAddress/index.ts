import { useCallback } from 'react';
import { getAddress } from 'viem';
import { useGetMarketTokens } from '../useGetMarketTokens';

export const useGetTokenByMarketAddress = () => {
  const tokenByMarketAddress = useGetMarketTokens();

  return useCallback(
    (marketAddress: string) => tokenByMarketAddress.get(getAddress(marketAddress)),
    [tokenByMarketAddress],
  );
};
