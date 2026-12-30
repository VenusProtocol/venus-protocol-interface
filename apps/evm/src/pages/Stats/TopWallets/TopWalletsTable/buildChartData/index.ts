import type { ApiRiskDashboardTopWallet } from 'clients/api';
import { truncateAddress } from 'utilities';
import { convertCentsToDollars } from '../../../convertCentsToDollars';
import { BORROW_KEY_PREFIX, SUPPLY_KEY_PREFIX } from '../constants';
import type { ChartDatum } from '../types';

export interface BuildChartDataInput {
  wallets: ApiRiskDashboardTopWallet[];
  vaiMarketAddress?: string;
}

export const buildChartData = ({ wallets, vaiMarketAddress }: BuildChartDataInput) =>
  wallets.map(wallet => {
    const datum: ChartDatum = {
      address: wallet.address,
      shortAddress: truncateAddress(wallet.address),
      supplyTotal: 0,
      borrowTotal: 0,
    };

    for (const position of wallet.positions) {
      const supply = convertCentsToDollars(position.supplyUsdCents);
      const borrow = convertCentsToDollars(position.borrowUsdCents);

      if (supply > 0) {
        datum[`${SUPPLY_KEY_PREFIX}${position.marketAddress}`] = supply;
        datum.supplyTotal += supply;
      }
      if (borrow > 0) {
        datum[`${BORROW_KEY_PREFIX}${position.marketAddress}`] = -borrow;
        datum.borrowTotal += borrow;
      }
    }

    const vaiDebt = convertCentsToDollars(wallet.vaiDebtUsdCents ?? '0');
    datum.borrowTotal += vaiDebt;

    if (vaiDebt > 0 && vaiMarketAddress) {
      datum[`${BORROW_KEY_PREFIX}${vaiMarketAddress}`] = -vaiDebt;
    }

    return datum;
  });
