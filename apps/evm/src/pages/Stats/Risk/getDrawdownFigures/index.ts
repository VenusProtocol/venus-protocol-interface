import type { ApiRiskDashboardDrawdownPoint } from 'clients/api';
import { sumCollateralAtRiskUsdCents } from '../sumCollateralAtRiskUsdCents';

export type RiskDefinition = 'venus' | 'calibrated';

export const RISK_DEFINITIONS: RiskDefinition[] = ['venus', 'calibrated'];

export interface DrawdownFigures {
  eligibleWalletCount: number | null;
  atRiskWalletCount: number | null;
  // Always null with the calibrated definition, which has no eligible and near-miss split
  eligibleCollateralUsdCents: string | null;
  nearMissCollateralUsdCents: string | null;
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
        eligibleCollateralUsdCents: null,
        nearMissCollateralUsdCents: null,
        collateralAtRiskUsdCents: point.calibratedCollateralAtRiskUsdCents ?? null,
        eligibleDebtUsdCents: point.eligibleAboveOneDollarDebtUsdCents ?? null,
        badDebtUsdCents: point.badDebtAboveSupplyUsdCents ?? null,
        deprecatedBadDebtUsdCents: point.deprecatedBadDebtAboveSupplyUsdCents ?? null,
      }
    : {
        eligibleWalletCount: point.eligibleWalletCount,
        atRiskWalletCount: point.atRiskWalletCount,
        eligibleCollateralUsdCents: point.eligibleCollateralUsdCents ?? null,
        nearMissCollateralUsdCents: point.collateralAtRiskUsdCents,
        collateralAtRiskUsdCents: sumCollateralAtRiskUsdCents({
          eligibleCollateralUsdCents: point.eligibleCollateralUsdCents,
          nearMissCollateralUsdCents: point.collateralAtRiskUsdCents,
        }),
        eligibleDebtUsdCents: point.eligibleDebtUsdCents,
        badDebtUsdCents: point.estimatedBadDebtUsdCents,
        deprecatedBadDebtUsdCents: null,
      };
