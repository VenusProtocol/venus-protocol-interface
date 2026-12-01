import { useGetRiskDashboardDrawdownCurve } from 'clients/api';
import { Card } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { CollateralAtRiskCurve } from '../CollateralAtRiskCurve';

export const CollateralAtRiskSection: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardDrawdownCurve({ scenario: 'all' });

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg">{t('statsPage.risk.collateralAtRiskSection.title')}</h2>
      <p className="text-b1r text-secondary mb-4">
        {t('statsPage.risk.collateralAtRiskSection.description')}
      </p>

      <div className="w-full h-80 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.risk.unavailable')}
          isEmpty={data?.points.length === 0}
          noDataMessage={t('statsPage.risk.noData')}
        >
          <CollateralAtRiskCurve points={data?.points ?? []} />
        </ChartContent>
      </div>
    </Card>
  );
};
