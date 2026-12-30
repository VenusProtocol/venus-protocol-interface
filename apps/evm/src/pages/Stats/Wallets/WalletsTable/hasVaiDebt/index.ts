import type { ApiRiskDashboardWallet } from 'clients/api';

// If the snapshot has no VAI debt mantissa, use the USD cents
export const hasVaiDebt = ({
  vaiDebtMantissa,
  vaiDebtUsdCents,
}: Pick<ApiRiskDashboardWallet, 'vaiDebtMantissa' | 'vaiDebtUsdCents'>) =>
  Number(vaiDebtMantissa ?? vaiDebtUsdCents) > 0;
