import type { GetRiskDashboardCollateralAttributionResponse } from 'clients/api';
import { areAddressesEqual } from 'utilities';
import type { BreakdownEntry } from '../types';

export interface CalculateDebtSpotlightInput {
  attribution: GetRiskDashboardCollateralAttributionResponse;
  debtMarketAddress: string;
}

export interface DebtSpotlightData {
  totalAttributedDebtUsdCents: string;
  collateralSourceCount: number;
  accountCount?: number | null;
  breakdownEntries: BreakdownEntry[];
}

export const calculateDebtSpotlight = ({
  attribution,
  debtMarketAddress,
}: CalculateDebtSpotlightInput): DebtSpotlightData | undefined => {
  const debtMarket = attribution.debtMarkets.find(market =>
    areAddressesEqual(market.marketAddress, debtMarketAddress),
  );

  if (!debtMarket) {
    return undefined;
  }

  const breakdownEntries = attribution.pairs
    .filter(pair => areAddressesEqual(pair.debtMarketAddress, debtMarketAddress))
    .map(pair => ({
      marketAddress: pair.collateralMarketAddress,
      attributedDebtUsdCents: pair.attributedDebtUsdCents,
    }));

  return {
    totalAttributedDebtUsdCents: debtMarket.attributedDebtUsdCents,
    collateralSourceCount: breakdownEntries.length,
    accountCount: debtMarket.accountCount,
    breakdownEntries,
  };
};
