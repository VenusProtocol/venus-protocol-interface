import BigNumber from 'bignumber.js';
import type { ApiRiskDashboardTopWallet, ApiRiskDashboardTopWalletPosition } from 'clients/api';
import { convertFactorFromSmartContract } from 'utilities';
import { getAddress } from 'viem';
import { getPositionSizeUsdCents } from '../getPositionSizeUsdCents';
import type { TopAccountRow } from '../types';

export const buildAccountRows = (wallets: ApiRiskDashboardTopWallet[]): TopAccountRow[] =>
  wallets.map(wallet => {
    const activePositions = wallet.positions.filter(position =>
      getPositionSizeUsdCents(position).isGreaterThan(0),
    );

    const largestPosition = activePositions.reduce<ApiRiskDashboardTopWalletPosition | undefined>(
      (largest, position) =>
        !largest ||
        getPositionSizeUsdCents(position).isGreaterThan(getPositionSizeUsdCents(largest))
          ? position
          : largest,
      undefined,
    );

    const hasDebt = new BigNumber(wallet.totalBorrowUsdCents).isGreaterThan(0);

    return {
      address: getAddress(wallet.address),
      supplyUsdCents: wallet.totalSupplyUsdCents,
      borrowUsdCents: wallet.totalBorrowUsdCents,
      netEquityUsdCents: new BigNumber(wallet.totalSupplyUsdCents)
        .minus(wallet.totalBorrowUsdCents)
        .toFixed(),
      healthFactor: hasDebt
        ? convertFactorFromSmartContract({ factor: new BigNumber(wallet.healthFactorMantissa) })
        : undefined,
      largestPositionMarketAddress: largestPosition && getAddress(largestPosition.marketAddress),
      marketCount: activePositions.length,
    };
  });
