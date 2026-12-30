import type { ChainId } from 'types';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { ApiRiskDashboardAssetClass } from '../getRiskDashboardCollateralAttribution';
import type { ApiRiskDashboardAsOf } from '../getRiskDashboardMarketAggregates';

export type ApiRiskDashboardScenario = 'all' | ApiRiskDashboardAssetClass;

export interface ApiRiskDashboardDrawdownPoint {
  drawdownRatio: number;
  eligibleWalletCount: number;
  atRiskWalletCount: number;
  // Collateral of wallets with a health factor between 1.0 and 1.2
  collateralAtRiskUsdCents: string;
  // Null on old slots
  eligibleCollateralUsdCents?: string | null;
  eligibleDebtUsdCents: string;
  estimatedBadDebtUsdCents: string;
  // Calibrated figures; null on slots without the calibrated inputs
  calibratedAtRiskWalletCount?: number | null;
  calibratedCollateralAtRiskUsdCents?: string | null;
  eligibleAboveOneDollarWalletCount?: number | null;
  eligibleAboveOneDollarCollateralUsdCents?: string | null;
  eligibleAboveOneDollarDebtUsdCents?: string | null;
  badDebtAboveSupplyUsdCents?: string | null;
  deprecatedBadDebtAboveSupplyUsdCents?: string | null;
}

export interface GetRiskDashboardDrawdownCurveInput {
  chainId: ChainId;
  scenario: ApiRiskDashboardScenario;
}

export interface GetRiskDashboardDrawdownCurveResponse {
  chainId: string;
  scenario: ApiRiskDashboardScenario;
  asOf: ApiRiskDashboardAsOf | null;
  points: ApiRiskDashboardDrawdownPoint[];
}

export const getRiskDashboardDrawdownCurve = ({
  chainId,
  scenario,
}: GetRiskDashboardDrawdownCurveInput) =>
  fetchRiskDashboard<GetRiskDashboardDrawdownCurveResponse>({
    endpoint: '/risk-dashboard/drawdown-curve',
    chainId,
    params: { scenario },
  });
