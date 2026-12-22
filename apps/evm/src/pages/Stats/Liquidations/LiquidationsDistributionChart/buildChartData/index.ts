import type { LiquidationsDistributionRow } from 'clients/api';
import { OTHERS_KEY } from '../../../HistoricalMarketChart/constants';
import { TOP_ASSET_COUNT } from '../../../constants';
import { convertCentsToDollars } from '../../../convertCentsToDollars';
import type { ChartDatum } from '../types';

export interface BuildChartDataInput {
  rows: LiquidationsDistributionRow[];
  getMarketLabel: (marketAddress: string) => string;
  othersLabel: string;
}

interface AssetTotal {
  marketAddress: string;
  symbol: string;
  valueUsdCents: number;
  count: number;
}

const toChartDatum = (assetTotal: AssetTotal): ChartDatum => {
  const valueUsdCents = String(assetTotal.valueUsdCents);

  return {
    marketAddress: assetTotal.marketAddress,
    symbol: assetTotal.symbol,
    valueDollars: convertCentsToDollars(valueUsdCents),
    count: String(assetTotal.count),
    valueUsdCents,
  };
};

const toAssetTotal = (row: LiquidationsDistributionRow, symbol: string): AssetTotal => ({
  marketAddress: row.marketAddress,
  symbol,
  valueUsdCents: Number(row.valueUsdCents),
  count: Number(row.count),
});

const addAssetTotals = (assetTotalA: AssetTotal, assetTotalB: AssetTotal): AssetTotal => ({
  ...assetTotalA,
  valueUsdCents: assetTotalA.valueUsdCents + assetTotalB.valueUsdCents,
  count: assetTotalA.count + assetTotalB.count,
});

// Markets with the same label share one bar
export const buildChartData = ({
  rows,
  getMarketLabel,
  othersLabel,
}: BuildChartDataInput): ChartDatum[] => {
  const totalBySymbol = new Map<string, AssetTotal>();

  [...rows]
    .sort((a, b) => Number(b.valueUsdCents) - Number(a.valueUsdCents))
    .forEach(row => {
      const symbol = getMarketLabel(row.marketAddress);
      const rowTotal = toAssetTotal(row, symbol);
      const symbolTotal = totalBySymbol.get(symbol);
      totalBySymbol.set(symbol, symbolTotal ? addAssetTotals(symbolTotal, rowTotal) : rowTotal);
    });

  const assetTotals = [...totalBySymbol.values()].sort((a, b) => b.valueUsdCents - a.valueUsdCents);
  const topAssetTotals = assetTotals.slice(0, TOP_ASSET_COUNT);
  const otherAssetTotals = assetTotals.slice(TOP_ASSET_COUNT);

  if (otherAssetTotals.length === 0) {
    return topAssetTotals.map(toChartDatum);
  }

  const othersTotal: AssetTotal = {
    ...otherAssetTotals.reduce(addAssetTotals),
    marketAddress: OTHERS_KEY,
    symbol: othersLabel,
  };

  return [...topAssetTotals, othersTotal].map(toChartDatum);
};
