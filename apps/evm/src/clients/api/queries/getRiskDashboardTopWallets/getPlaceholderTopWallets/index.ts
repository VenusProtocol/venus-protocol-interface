import type { ChainId } from 'types';
import type { GetRiskDashboardTopWalletsResponse, RiskDashboardTopWalletsKind } from '..';

export interface GetPlaceholderTopWalletsInput {
  previousData?: GetRiskDashboardTopWalletsResponse;
  previousInput?: { chainId: ChainId; kind: RiskDashboardTopWalletsKind };
  chainId: ChainId;
  kind: RiskDashboardTopWalletsKind;
}

export const getPlaceholderTopWallets = ({
  previousData,
  previousInput,
  chainId,
  kind,
}: GetPlaceholderTopWalletsInput) =>
  previousInput?.chainId === chainId && previousInput.kind === kind ? previousData : undefined;
