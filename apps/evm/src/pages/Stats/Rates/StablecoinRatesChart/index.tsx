import { useGetRiskDashboardStablecoinRates } from 'clients/api';
import { Card } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import { SupplyBorrowApyLineChart } from '../SupplyBorrowApyLineChart';
import { SupplyBorrowApyLegend } from '../SupplyBorrowApyLineChart/SupplyBorrowApyLegend';
import { buildChartData } from './buildChartData';

export const StablecoinRatesChart: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardStablecoinRates();

  const chartData = useMemo(() => (data ? buildChartData(data.series) : []), [data]);

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg">{t('statsPage.rates.stablecoinRates.title')}</h2>
      <p className="text-b1r text-secondary mb-2">{t('statsPage.rates.corePoolStablecoinsOnly')}</p>
      <SupplyBorrowApyLegend className="mb-4" />

      <div className="w-full h-100 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.rates.stablecoinRates.unavailable')}
          isEmpty={chartData.length === 0}
          noDataMessage={t('statsPage.rates.stablecoinRates.noData')}
        >
          <SupplyBorrowApyLineChart data={chartData} />
        </ChartContent>
      </div>
    </Card>
  );
};
