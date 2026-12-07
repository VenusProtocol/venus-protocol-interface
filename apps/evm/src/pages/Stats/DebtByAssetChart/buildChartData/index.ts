import type { ApiRiskDashboardAttributedDebtMarket } from 'clients/api';
import { OTHERS_KEY } from '../../HistoricalMarketChart/constants';
import { convertCentsToDollars } from '../../convertCentsToDollars';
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

  if (topCount === undefined || chartData.length <= topCount) {
    return chartData;
  }

  const othersDebtUsdCents = chartData
    .slice(topCount)
    .reduce((total, datum) => total + Number(datum.attributedDebtUsdCents), 0);

  return [
    ...chartData.slice(0, topCount),
    toDatum(OTHERS_KEY, othersLabel, String(othersDebtUsdCents)),
  ];
};
