import { useGetSpokePools } from 'clients/api';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
import { useCallback, useMemo } from 'react';
import { truncateAddress } from 'utilities';
import { getAddress } from 'viem';

export const useGetMarketLabel = () => {
  const vTokens = useGetVTokens();
  const { data } = useGetSpokePools();

  const labelByMarketAddress = useMemo(() => {
    const spokeLabelEntries = (data?.spokePools ?? []).flatMap(pool =>
      pool.assets.map(asset => [
        getAddress(asset.vToken.address),
        `${asset.vToken.underlyingToken.symbol} (${pool.name})`,
      ]),
    );
    const vTokenLabelEntries = vTokens.map(vToken => [
      getAddress(vToken.address),
      vToken.underlyingToken.symbol,
    ]);

    return new Map<string, string>([...spokeLabelEntries, ...vTokenLabelEntries] as [
      string,
      string,
    ][]);
  }, [vTokens, data]);

  return useCallback(
    (marketAddress: string) =>
      labelByMarketAddress.get(marketAddress) ?? truncateAddress(marketAddress),
    [labelByMarketAddress],
  );
};
