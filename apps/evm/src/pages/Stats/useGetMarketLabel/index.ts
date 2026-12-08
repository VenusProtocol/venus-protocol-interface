import { useCallback } from 'react';
import { truncateAddress } from 'utilities';
import { getAddress, isAddress } from 'viem';
import { useGetSpokeMarkets } from '../useGetSpokeMarkets';
import { useGetTokenByMarketAddress } from '../useGetTokenByMarketAddress';

export const useGetMarketLookups = () => {
  const getTokenByMarketAddress = useGetTokenByMarketAddress();
  const spokeMarkets = useGetSpokeMarkets();

  const getMarketLabel = useCallback(
    (marketAddress: string) => {
      // Chart keys like "others" are not addresses
      if (!isAddress(marketAddress, { strict: false })) {
        return marketAddress;
      }

      const token = getTokenByMarketAddress(marketAddress);
      if (!token) {
        return truncateAddress(marketAddress);
      }

      const spokeMarket = spokeMarkets.get(getAddress(marketAddress));
      return spokeMarket ? `${token.symbol} (${spokeMarket.poolName})` : token.symbol;
    },
    [getTokenByMarketAddress, spokeMarkets],
  );

  return { getTokenByMarketAddress, getMarketLabel };
};

export const useGetMarketLabel = () => useGetMarketLookups().getMarketLabel;
