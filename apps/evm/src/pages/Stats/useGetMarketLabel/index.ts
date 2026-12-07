import { useCallback } from 'react';
import { truncateAddress } from 'utilities';
import { getAddress, isAddress } from 'viem';
import { DELISTED_MARKET_SYMBOLS } from '../constants';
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
        return DELISTED_MARKET_SYMBOLS[getAddress(marketAddress)] ?? truncateAddress(marketAddress);
      }

      const spokeMarket = spokeMarkets.get(getAddress(marketAddress));
      return spokeMarket ? `${token.symbol} (${spokeMarket.poolName})` : token.symbol;
    },
    [getTokenByMarketAddress, spokeMarkets],
  );

  return { getTokenByMarketAddress, getMarketLabel };
};

export const useGetMarketLabel = () => useGetMarketLookups().getMarketLabel;
