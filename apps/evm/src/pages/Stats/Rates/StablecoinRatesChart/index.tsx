import { useGetRiskDashboardStablecoinRates } from 'clients/api';
import { Card } from 'components';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import { ChartContent } from '../../ChartContent';
import { SupplyBorrowApyLineChart } from '../SupplyBorrowApyLineChart';
import { buildChartData } from './buildChartData';

export const StablecoinRatesChart: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardStablecoinRates();

  const chartData = useMemo(() => (data ? buildChartData(data.series) : []), [data]);

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg mb-4">{t('statsPage.rates.stablecoinRates.title')}</h2>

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
