import BigNumber from 'bignumber.js';

import type { ChainId } from 'types';
import type { Address } from 'viem';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { ApiRiskDashboardAffectedWalletBucket } from '../getRiskDashboardAffectedWallets';
import type { ApiRiskDashboardAssetClass } from '../getRiskDashboardCollateralAttribution';
import type { ApiRiskDashboardDrawdownPoint } from '../getRiskDashboardDrawdownCurve';
import type { ApiRiskDashboardAsOf } from '../getRiskDashboardMarketAggregates';

export type ApiRiskDashboardPriceShockAssetClass = ApiRiskDashboardAssetClass | 'unclassified';

export interface ApiRiskDashboardPriceShock {
  assetClass: ApiRiskDashboardPriceShockAssetClass;
  priceChangeRatio: number;
}

export type ApiRiskDashboardPriceShockTotals = Pick<
  ApiRiskDashboardDrawdownPoint,
  | 'eligibleWalletCount'
  | 'atRiskWalletCount'
  | 'collateralAtRiskUsdCents'
  | 'eligibleCollateralUsdCents'
  | 'eligibleDebtUsdCents'
  | 'estimatedBadDebtUsdCents'
>;

export interface ApiRiskDashboardPriceShockWallet {
  address: Address;
  comptrollerAddress: Address;
  bucket: ApiRiskDashboardAffectedWalletBucket;
  collateralUsdCents: string;
  debtUsdCents: string;
  healthFactorMantissa: string;
  healthFactorAfterShocksMantissa: string;
  badDebtUsdCents: string;
}

export interface GetRiskDashboardPriceShockStressInput {
  chainId: ChainId;
  shocks: ApiRiskDashboardPriceShock[];
  includeNearMiss: boolean;
  page: number;
  limit: number;
}

export interface GetRiskDashboardPriceShockStressResponse {
  chainId: string;
  shocks: ApiRiskDashboardPriceShock[];
  asOf: ApiRiskDashboardAsOf | null;
  totals: ApiRiskDashboardPriceShockTotals | null;
  page: number;
  limit: number;
  total: number;
  wallets: ApiRiskDashboardPriceShockWallet[];
}

export const getRiskDashboardPriceShockStress = ({
  chainId,
  shocks,
  includeNearMiss,
  page,
  limit,
}: GetRiskDashboardPriceShockStressInput) =>
  fetchRiskDashboard<GetRiskDashboardPriceShockStressResponse>({
    endpoint: '/risk-dashboard/stress',
    chainId,
    params: {
      shocks: shocks
        // A plain decimal, because the API rejects the exponent form of small numbers
        .map(
          ({ assetClass, priceChangeRatio }) =>
            `${assetClass}:${new BigNumber(priceChangeRatio).toFixed()}`,
        )
        .join(','),
      includeNearMiss,
      page,
      limit,
    },
  });
