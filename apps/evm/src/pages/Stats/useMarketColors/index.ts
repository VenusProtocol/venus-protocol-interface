import { useGetRiskDashboardMarketSnapshots } from 'clients/api';
import { useImageAccentColors } from 'hooks/useImageAccentColors';
import { useMemo } from 'react';
import { getAddress } from 'viem';
import { useGetMarketTokens } from '../useGetMarketTokens';
import { assignHues } from './assignHues';
import { formatHsl } from './formatHsl';
import { getHueFromHexColor } from './getHueFromHexColor';

export interface MarketColors {
  colorByMarket: Record<string, string>;
}

export const useMarketColors = (): MarketColors => {
  const tokenByMarketAddress = useGetMarketTokens();
  const { data: snapshots } = useGetRiskDashboardMarketSnapshots({ kind: 'day' });

  const marketAddresses = useMemo(() => [...tokenByMarketAddress.keys()], [tokenByMarketAddress]);

  const iconByMarket = useMemo(() => {
    const map: Record<string, string> = {};
    for (const [marketAddress, token] of tokenByMarketAddress) {
      if (token.iconSrc) {
        map[marketAddress] = token.iconSrc;
      }
    }
    return map;
  }, [tokenByMarketAddress]);

  const iconPaths = useMemo(() => Object.values(iconByMarket), [iconByMarket]);
  const colorsByIcon = useImageAccentColors(iconPaths);

  const preferredHueByMarket = useMemo(() => {
    const hues: Record<string, number> = {};
    for (const market of marketAddresses) {
      const iconSrc = iconByMarket[market];
      if (!iconSrc) {
        continue;
      }
      const iconColor = colorsByIcon[iconSrc];
      if (!iconColor) {
        continue;
      }
      const hue = getHueFromHexColor(iconColor);
      if (hue !== null) {
        hues[market] = hue;
      }
    }
    return hues;
  }, [marketAddresses, iconByMarket, colorsByIcon]);

  const marketsBySizeDesc = useMemo(() => {
    const supplyByMarket = new Map<string, number>();
    const latestSlot = snapshots?.series.at(-1);
    if (latestSlot) {
      for (const point of latestSlot.byMarket) {
        supplyByMarket.set(getAddress(point.marketAddress), Number(point.supplyUsdCents));
      }
    }
    return [...marketAddresses].sort(
      (marketA, marketB) => (supplyByMarket.get(marketB) ?? 0) - (supplyByMarket.get(marketA) ?? 0),
    );
  }, [marketAddresses, snapshots]);

  const hueByMarket = useMemo(
    () => assignHues(marketsBySizeDesc, preferredHueByMarket),
    [marketsBySizeDesc, preferredHueByMarket],
  );

  const colorByMarket = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const market of marketAddresses) {
      const hue = hueByMarket[market];
      if (hue !== undefined) {
        colors[market] = formatHsl(hue);
      }
    }
    return colors;
  }, [marketAddresses, hueByMarket]);

  return { colorByMarket };
};
