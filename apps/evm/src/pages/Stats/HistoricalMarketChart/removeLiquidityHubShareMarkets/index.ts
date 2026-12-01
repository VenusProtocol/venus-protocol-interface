import type { ApiRiskDashboardMarketSnapshotSlot } from 'clients/api';

// The slot totals do not include the Liquidity Hub share markets
export const removeLiquidityHubShareMarkets = (series: ApiRiskDashboardMarketSnapshotSlot[]) =>
  series.map(slot => ({
    ...slot,
    byMarket: slot.byMarket.filter(point => !point.isLiquidityHubShareMarket),
  }));
