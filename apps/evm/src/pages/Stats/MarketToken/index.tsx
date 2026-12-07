import { useCallback } from 'react';

import { TokenIcon } from 'components';
import type { Token } from 'types';
import { useGetMarketLookups } from '../useGetMarketLabel';

export interface MarketTokenProps {
  label: string;
  token?: Token;
}

export const MarketToken: React.FC<MarketTokenProps> = ({ label, token }) => {
  if (!token) {
    return <span>{label}</span>;
  }

  return (
    <div className="flex min-w-0 items-center gap-x-2">
      <TokenIcon token={token} className="shrink-0" />
      <span className="truncate font-semibold">{label}</span>
    </div>
  );
};

// Reads the token and the label lookups one time for all the cells
export const useRenderMarketToken = () => {
  const { getTokenByMarketAddress, getMarketLabel } = useGetMarketLookups();

  return useCallback(
    (marketAddress: string) => (
      <MarketToken
        label={getMarketLabel(marketAddress)}
        token={getTokenByMarketAddress(marketAddress)}
      />
    ),
    [getMarketLabel, getTokenByMarketAddress],
  );
};
