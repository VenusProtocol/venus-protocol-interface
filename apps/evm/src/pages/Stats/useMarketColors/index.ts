import { useGetRiskDashboardMarketSnapshots } from 'clients/api';
import { useImageAccentColors } from 'hooks/useImageAccentColors';
import { useMemo } from 'react';
import { getAddress, isAddress } from 'viem';
import { useGetMarketTokens } from '../useGetMarketTokens';
import { assignColorSlots } from './assignColorSlots';
import { formatHsl } from './formatHsl';
import { getHueFromHexColor } from './getHueFromHexColor';

export interface MarketColors {
  colorByMarket: Record<string, string>;
}

// Colours are set for the markets of one chart, so the markets of a chart stay far apart
export const useMarketColors = (chartMarketAddresses: string[]): MarketColors => {
  const tokenByMarketAddress = useGetMarketTokens();
  const { data: snapshots } = useGetRiskDashboardMarketSnapshots({ kind: 'day' });

  // Chart keys that are not market addresses, such as an others key, get no colour
  const checksumAddressByChartAddress = useMemo(
    () =>
      new Map(
        chartMarketAddresses
          .filter(marketAddress => isAddress(marketAddress, { strict: false }))
          .map(marketAddress => [marketAddress, getAddress(marketAddress)]),
      ),
    [chartMarketAddresses],
  );

  const marketAddresses = useMemo(
    () => [...new Set(checksumAddressByChartAddress.values())],
    [checksumAddressByChartAddress],
  );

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
    // Same markets, same order: the address breaks ties
    return [...marketAddresses].sort(
      (marketA, marketB) =>
        (supplyByMarket.get(marketB) ?? 0) - (supplyByMarket.get(marketA) ?? 0) ||
        (marketA < marketB ? -1 : 1),
    );
  }, [marketAddresses, snapshots]);

  const slotByMarket = useMemo(
    () => assignColorSlots(marketsBySizeDesc, preferredHueByMarket),
    [marketsBySizeDesc, preferredHueByMarket],
  );

  const colorByMarket = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const [chartMarketAddress, marketAddress] of checksumAddressByChartAddress) {
      const slot = slotByMarket[marketAddress];
      if (slot) {
        colors[chartMarketAddress] = formatHsl(slot);
      }
    }
    return colors;
  }, [checksumAddressByChartAddress, slotByMarket]);

  return { colorByMarket };
};
