import BigNumber from 'bignumber.js';
import type { ApiRiskDashboardTopWalletPosition } from 'clients/api';

export const getPositionSizeUsdCents = (position: ApiRiskDashboardTopWalletPosition) =>
  BigNumber.max(position.supplyUsdCents, position.borrowUsdCents);
