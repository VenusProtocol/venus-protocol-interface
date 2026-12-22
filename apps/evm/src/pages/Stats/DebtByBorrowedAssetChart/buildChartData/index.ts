import type { ApiRiskDashboardAttributedDebtMarket } from 'clients/api';
import type { Token } from 'types';
import { truncateAddress } from 'utilities';
import { convertCentsToDollars } from '../../convertCentsToDollars';
import type { DebtByBorrowedAssetDatum } from '../types';

export interface BuildChartDataInput {
  debtMarkets: ApiRiskDashboardAttributedDebtMarket[];
  getTokenByMarketAddress: (marketAddress: string) => Token | undefined;
}

export const buildChartData = ({
  debtMarkets,
  getTokenByMarketAddress,
}: BuildChartDataInput): DebtByBorrowedAssetDatum[] =>
  debtMarkets.map(debtMarket => ({
    marketAddress: debtMarket.marketAddress,
    label:
      getTokenByMarketAddress(debtMarket.marketAddress)?.symbol ??
      truncateAddress(debtMarket.marketAddress),
    attributedDebtUsdCents: debtMarket.attributedDebtUsdCents,
    attributedDebtDollars: convertCentsToDollars(debtMarket.attributedDebtUsdCents),
  }));
