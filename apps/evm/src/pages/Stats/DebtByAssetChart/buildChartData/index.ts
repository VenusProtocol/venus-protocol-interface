import type { ApiRiskDashboardAttributedDebtMarket } from 'clients/api';
import { OTHERS_KEY } from '../../HistoricalMarketChart/constants';
import { convertCentsToDollars } from '../../convertCentsToDollars';
import { groupTopRows } from '../../groupTopRows';
import type { DebtByAssetDatum } from '../types';

export interface BuildChartDataInput {
  markets: ApiRiskDashboardAttributedDebtMarket[];
  getMarketLabel: (marketAddress: string) => string;
  othersLabel: string;
  topCount?: number;
}

const toDatum = (marketAddress: string, label: string, attributedDebtUsdCents: string) => ({
  marketAddress,
  label,
  attributedDebtUsdCents,
  attributedDebtDollars: convertCentsToDollars(attributedDebtUsdCents),
});

// The API sorts the markets by attributed debt, largest first
export const buildChartData = ({
  markets,
  getMarketLabel,
  othersLabel,
  topCount,
}: BuildChartDataInput): DebtByAssetDatum[] => {
  const chartData = markets.map(market =>
    toDatum(
      market.marketAddress,
      getMarketLabel(market.marketAddress),
      market.attributedDebtUsdCents,
    ),
  );

  if (topCount === undefined) {
    return chartData;
  }

  return groupTopRows({
    sortedRows: chartData,
    topCount,
    mergeOtherRows: otherRows =>
      toDatum(
        OTHERS_KEY,
        othersLabel,
        String(otherRows.reduce((total, datum) => total + Number(datum.attributedDebtUsdCents), 0)),
      ),
  });
};
