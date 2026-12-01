import { useGetMarketHistory } from 'clients/api';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import type { VToken } from 'types';
import { filterSeriesByDays } from '../../../filterSeriesByDays';
import { SupplyBorrowApyLineChart } from '../../SupplyBorrowApyLineChart';

export interface AssetRatesLineChartProps {
  vToken: VToken;
  days: number;
}

export const AssetRatesLineChart: React.FC<AssetRatesLineChartProps> = ({ vToken, days }) => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetMarketHistory({ vToken, period: 'year' });

  const chartData = useMemo(
    () =>
      data
        ? filterSeriesByDays({ series: data.marketSnapshots, days }).map(snapshot => ({
            timestamp: snapshot.blockTimestamp,
            supplyApyPercentage: snapshot.supplyApyPercentage,
            borrowApyPercentage: snapshot.borrowApyPercentage,
          }))
        : [],
    [data, days],
  );

  return (
    <ChartContent
      isLoading={isLoading}
      isUnavailable={isError || !data}
      unavailableMessage={t('statsPage.rates.assetRates.unavailable')}
      isEmpty={chartData.length === 0}
      noDataMessage={t('statsPage.rates.assetRates.noData')}
    >
      <SupplyBorrowApyLineChart data={chartData} />
    </ChartContent>
  );
};
