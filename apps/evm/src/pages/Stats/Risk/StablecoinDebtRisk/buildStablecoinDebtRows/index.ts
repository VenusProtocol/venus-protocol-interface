import type { ApiRiskDashboardAttributedCollateralMarket } from 'clients/api';
import type { Token } from 'types';
import { getAddress } from 'viem';
import { calculateRatio } from '../../../calculateRatio';
import { convertCentsToDollars } from '../../../convertCentsToDollars';
import { formatMarketLabel } from '../../../formatMarketLabel';
import type { StablecoinDebtRow } from '../types';

export interface BuildStablecoinDebtRowsInput {
  collateralMarkets: ApiRiskDashboardAttributedCollateralMarket[];
  getTokenByMarketAddress: (marketAddress: string) => Token | undefined;
}

export const buildStablecoinDebtRows = ({
  collateralMarkets,
  getTokenByMarketAddress,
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
        label: formatMarketLabel({ marketAddress, token: getTokenByMarketAddress(marketAddress) }),
        stablecoinDebtUsdCents,
        stablecoinDebtDollars: convertCentsToDollars(stablecoinDebtUsdCents),
        nearLiquidationUsdCents: stablecoinDebtNearLiquidationUsdCents,
        nearLiquidationShare,
        withinTenPercentDropUsdCents:
          collateralMarket.stablecoinDebtWithinTenPercentDropUsdCents ?? null,
      },
    ];
  });
