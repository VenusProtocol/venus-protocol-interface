import type { ApiRiskDashboardWallet } from 'clients/api';
import { formatCentsToReadableValue } from 'utilities';
import { hasDebt } from '../hasDebt';

// The API rounds debt to whole cents, so a debt below 1 cent reads 0
const SUB_CENT_USD_CENTS = 0.5;

export const formatBorrowUsdCents = (
  wallet: Pick<ApiRiskDashboardWallet, 'totalBorrowUsdCents' | 'healthFactorMantissa'>,
) =>
  formatCentsToReadableValue({
    value:
      wallet.totalBorrowUsdCents === '0' && hasDebt(wallet)
        ? SUB_CENT_USD_CENTS
        : wallet.totalBorrowUsdCents,
  });
