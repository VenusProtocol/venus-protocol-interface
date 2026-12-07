import type { ApiRiskDashboardAttributedCollateralMarket } from 'clients/api';
import { getAddress } from 'viem';
import { calculateRatio } from '../../../calculateRatio';
import { convertCentsToDollars } from '../../../convertCentsToDollars';
import type { StablecoinDebtRow } from '../types';

export interface BuildStablecoinDebtRowsInput {
  collateralMarkets: ApiRiskDashboardAttributedCollateralMarket[];
  getMarketLabel: (marketAddress: string) => string;
}

export const buildStablecoinDebtRows = ({
  collateralMarkets,
  getMarketLabel,
}: BuildStablecoinDebtRowsInput): StablecoinDebtRow[] =>
  collateralMarkets.flatMap(collateralMarket => {
    const { stablecoinDebtUsdCents, stablecoinDebtNearLiquidationUsdCents } = collateralMarket;

    if (
      stablecoinDebtUsdCents === undefined ||
      stablecoinDebtNearLiquidationUsdCents === undefined
    ) {
      return [];
    }

    const nearLiquidationShare = calculateRatio(
      stablecoinDebtNearLiquidationUsdCents,
      stablecoinDebtUsdCents,
    );

    if (nearLiquidationShare === null) {
      return [];
    }

    const marketAddress = getAddress(collateralMarket.marketAddress);

    return [
      {
        marketAddress,
        label: getMarketLabel(marketAddress),
        stablecoinDebtUsdCents,
        stablecoinDebtDollars: convertCentsToDollars(stablecoinDebtUsdCents),
        nearLiquidationUsdCents: stablecoinDebtNearLiquidationUsdCents,
        nearLiquidationShare,
        withinTenPercentDropUsdCents:
          collateralMarket.stablecoinDebtWithinTenPercentDropUsdCents ?? null,
      },
    ];
  });
