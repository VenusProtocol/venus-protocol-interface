import { useGetRiskDashboardCollateralAttribution } from 'clients/api';
import { Card } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import { UpdatedAtLabel } from '../../UpdatedAtLabel';
import { useGetTokenByMarketAddress } from '../../useGetTokenByMarketAddress';
import { NearLiquidationShareChart } from './NearLiquidationShareChart';
import { StablecoinDebtDonut } from './StablecoinDebtDonut';
import { buildStablecoinDebtRows } from './buildStablecoinDebtRows';

export const StablecoinDebtRisk: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardCollateralAttribution();
  const getTokenByMarketAddress = useGetTokenByMarketAddress();

  const rows = useMemo(
    () =>
      buildStablecoinDebtRows({
        collateralMarkets: data?.collateralMarkets ?? [],
        getTokenByMarketAddress,
      }),
    [data, getTokenByMarketAddress],
  );

  return (
    <Card className="p-4 sm:p-6">
      <div className="mb-4">
        <h2 className="text-lg">{t('statsPage.risk.stablecoinDebtRisk.title')}</h2>
        <p className="text-b1r text-secondary">
          {t('statsPage.risk.stablecoinDebtRisk.description')}
        </p>
        <UpdatedAtLabel asOf={data?.asOf} />
      </div>

      <div className="w-full min-h-64 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.risk.unavailable')}
          isEmpty={rows.length === 0}
          noDataMessage={t('statsPage.risk.stablecoinDebtRisk.noData')}
        >
          <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <h3 className="text-b1s mb-2">
                {t('statsPage.risk.stablecoinDebtRisk.nearLiquidationShareTitle')}
              </h3>
              <NearLiquidationShareChart rows={rows} />
            </div>

            <div>
              <h3 className="text-b1s mb-2">{t('statsPage.risk.stablecoinDebtRisk.donutTitle')}</h3>
              <StablecoinDebtDonut rows={rows} />
            </div>
          </div>
        </ChartContent>
      </div>
    </Card>
  );
};
