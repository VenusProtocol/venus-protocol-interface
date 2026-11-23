import type { ApiRiskDashboardLiquidationsDistributionRow } from 'clients/api';
import { truncateAddress } from 'utilities';
import { convertCentsToDollars } from '../../../convertCentsToDollars';
import type { ChartDatum } from '../types';

export const buildChartData = (
  rows: ApiRiskDashboardLiquidationsDistributionRow[],
  symbolByMarket: Map<string, string>,
): ChartDatum[] =>
  [...rows]
    .sort((a, b) => Number(b.valueUsdCents) - Number(a.valueUsdCents))
    .map(row => ({
      marketAddress: row.marketAddress,
      symbol: symbolByMarket.get(row.marketAddress) ?? truncateAddress(row.marketAddress),
      valueDollars: convertCentsToDollars(row.valueUsdCents),
      count: row.count,
      valueUsdCents: row.valueUsdCents,
    }));
