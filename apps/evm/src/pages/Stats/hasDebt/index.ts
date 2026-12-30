import type { ApiRiskDashboardWallet } from 'clients/api';
import { maxUint256 } from 'viem';

// The API gives the highest health factor to a wallet with no debt
export const hasDebt = (wallet: Pick<ApiRiskDashboardWallet, 'healthFactorMantissa'>) =>
  wallet.healthFactorMantissa !== maxUint256.toString();
