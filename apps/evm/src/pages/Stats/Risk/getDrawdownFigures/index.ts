import type { ApiRiskDashboardDrawdownPoint } from 'clients/api';

export type RiskDefinition = 'venus' | 'calibrated';

export const RISK_DEFINITIONS: RiskDefinition[] = ['venus', 'calibrated'];

export interface DrawdownFigures {
  eligibleWalletCount: number | null;
  atRiskWalletCount: number | null;
  collateralAtRiskUsdCents: string | null;
  eligibleDebtUsdCents: string | null;
  badDebtUsdCents: string | null;
  deprecatedBadDebtUsdCents: string | null;
}

export const getDrawdownFigures = (
  point: ApiRiskDashboardDrawdownPoint,
  definition: RiskDefinition,
): DrawdownFigures =>
  definition === 'calibrated'
    ? {
        eligibleWalletCount: point.eligibleAboveOneDollarWalletCount ?? null,
        atRiskWalletCount: point.calibratedAtRiskWalletCount ?? null,
        collateralAtRiskUsdCents: point.calibratedCollateralAtRiskUsdCents ?? null,
        eligibleDebtUsdCents: point.eligibleAboveOneDollarDebtUsdCents ?? null,
        badDebtUsdCents: point.badDebtAboveSupplyUsdCents ?? null,
        deprecatedBadDebtUsdCents: point.deprecatedBadDebtAboveSupplyUsdCents ?? null,
      }
    : {
        eligibleWalletCount: point.eligibleWalletCount,
        atRiskWalletCount: point.atRiskWalletCount,
        collateralAtRiskUsdCents: point.collateralAtRiskUsdCents,
        eligibleDebtUsdCents: point.eligibleDebtUsdCents,
        badDebtUsdCents: point.estimatedBadDebtUsdCents,
        deprecatedBadDebtUsdCents: null,
      };
