import type { ApiRiskDashboardAttributedDebtMarket } from 'clients/api';
import type { Token } from 'types';
import { convertCentsToDollars } from '../../convertCentsToDollars';
import { formatMarketLabel } from '../../formatMarketLabel';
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
    label: formatMarketLabel({
      marketAddress: debtMarket.marketAddress,
      token: getTokenByMarketAddress(debtMarket.marketAddress),
    }),
    attributedDebtUsdCents: debtMarket.attributedDebtUsdCents,
    attributedDebtDollars: convertCentsToDollars(debtMarket.attributedDebtUsdCents),
  }));
