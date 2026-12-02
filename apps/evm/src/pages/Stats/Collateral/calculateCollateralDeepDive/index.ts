import type {
  ApiRiskDashboardMarket,
  GetRiskDashboardCollateralAttributionResponse,
} from 'clients/api';
import { areAddressesEqual } from 'utilities';
import { calculateRatio } from '../../calculateRatio';
import type { BreakdownEntry } from '../types';

export interface CalculateCollateralDeepDiveInput {
  attribution: GetRiskDashboardCollateralAttributionResponse;
  markets: ApiRiskDashboardMarket[];
  collateralMarketAddress: string;
}

export interface CollateralDeepDiveData {
  totalDepositedUsdCents?: string;
  collateralEnabledUsdCents?: string;
  usedAsCollateralRatio: number | null;
  debtSupportedUsdCents: string;
  debtAssetCount: number;
  accountCount?: number | null;
  breakdownEntries: BreakdownEntry[];
}

export const calculateCollateralDeepDive = ({
  attribution,
  markets,
  collateralMarketAddress,
}: CalculateCollateralDeepDiveInput): CollateralDeepDiveData | undefined => {
  const collateralMarket = attribution.collateralMarkets.find(market =>
    areAddressesEqual(market.marketAddress, collateralMarketAddress),
  );

  if (!collateralMarket) {
    return undefined;
  }

  const market = markets.find(item =>
    areAddressesEqual(item.marketAddress, collateralMarketAddress),
  );

  const breakdownEntries = attribution.pairs
    .filter(pair => areAddressesEqual(pair.collateralMarketAddress, collateralMarketAddress))
    .map(pair => ({
      marketAddress: pair.debtMarketAddress,
      attributedDebtUsdCents: pair.attributedDebtUsdCents,
    }));

  return {
    totalDepositedUsdCents: market?.totalSupplyUsdCents,
    collateralEnabledUsdCents: market?.collateralEnabledUsdCents,
    usedAsCollateralRatio: market
      ? calculateRatio(market.collateralEnabledUsdCents, market.totalSupplyUsdCents)
      : null,
    debtSupportedUsdCents: collateralMarket.attributedDebtUsdCents,
    debtAssetCount: breakdownEntries.length,
    accountCount: collateralMarket.accountCount,
    breakdownEntries,
  };
};
