import BigNumber from 'bignumber.js';
import type { ApiRiskDashboardMarket } from 'clients/api';
import { DEPRECATED_SYMBOL_ALIASES, MIN_ACTIVE_MARKET_SUPPLY_USD_CENTS } from '../constants';

export interface CountActiveMarketsInput {
  markets: Pick<ApiRiskDashboardMarket, 'marketAddress' | 'totalSupplyUsdCents'>[];
  getMarketLabel: (marketAddress: string) => string;
}

export const countActiveMarkets = ({ markets, getMarketLabel }: CountActiveMarketsInput) => {
  const supplyUsdCentsByLabel = new Map<string, BigNumber>();

  for (const market of markets) {
    const label = getMarketLabel(market.marketAddress);
    const aliasedLabel = DEPRECATED_SYMBOL_ALIASES[label] ?? label;
    const supplyUsdCents = supplyUsdCentsByLabel.get(aliasedLabel) ?? new BigNumber(0);
    supplyUsdCentsByLabel.set(aliasedLabel, supplyUsdCents.plus(market.totalSupplyUsdCents));
  }

  return [...supplyUsdCentsByLabel.values()].filter(supplyUsdCents =>
    supplyUsdCents.isGreaterThanOrEqualTo(MIN_ACTIVE_MARKET_SUPPLY_USD_CENTS),
  ).length;
};
