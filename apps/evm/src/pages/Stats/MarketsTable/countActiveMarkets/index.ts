import BigNumber from 'bignumber.js';
import type { ApiRiskDashboardMarket } from 'clients/api';
import type { Token } from 'types';
import { DEPRECATED_SYMBOL_ALIASES, MIN_ACTIVE_MARKET_SUPPLY_USD_CENTS } from '../constants';

export interface CountActiveMarketsInput {
  markets: Pick<ApiRiskDashboardMarket, 'marketAddress' | 'totalSupplyUsdCents'>[];
  getTokenByMarketAddress: (marketAddress: string) => Token | undefined;
}

export const countActiveMarkets = ({
  markets,
  getTokenByMarketAddress,
}: CountActiveMarketsInput) => {
  const supplyUsdCentsBySymbol = new Map<string, BigNumber>();

  for (const market of markets) {
    const tokenSymbol =
      getTokenByMarketAddress(market.marketAddress)?.symbol ?? market.marketAddress;
    const symbol = DEPRECATED_SYMBOL_ALIASES[tokenSymbol] ?? tokenSymbol;
    const supplyUsdCents = supplyUsdCentsBySymbol.get(symbol) ?? new BigNumber(0);
    supplyUsdCentsBySymbol.set(symbol, supplyUsdCents.plus(market.totalSupplyUsdCents));
  }

  return [...supplyUsdCentsBySymbol.values()].filter(supplyUsdCents =>
    supplyUsdCents.isGreaterThanOrEqualTo(MIN_ACTIVE_MARKET_SUPPLY_USD_CENTS),
  ).length;
};
