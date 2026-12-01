import { useMemo, useState } from 'react';

import { type ApiRiskDashboardScenario, useGetLiquidityHubStress } from 'clients/api';
import { Card } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { DrawdownControls } from 'containers/DrawdownControls';
import { DEFAULT_DRAWDOWN_PERCENTAGE } from 'containers/DrawdownControls/constants';
import { useTranslation } from 'libs/translations';
import type { LiquidityHub } from 'types';
import { StressContent } from './StressContent';
import { buildStressRows } from './buildStressRows';

export interface HubStressProps {
  liquidityHub: LiquidityHub;
}

export const HubStress: React.FC<HubStressProps> = ({ liquidityHub }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<ApiRiskDashboardScenario>('all');
  const [drawdownPercentage, setDrawdownPercentage] = useState(DEFAULT_DRAWDOWN_PERCENTAGE);

  const { data, isLoading } = useGetLiquidityHubStress({
    hubAddress: liquidityHub.vhToken.address,
    scenario,
  });

  const rows = useMemo(
    () => buildStressRows({ resources: data?.resources ?? [], liquidityHub }),
    [data, liquidityHub],
  );

  return (
    <Card className="p-4 sm:p-6 flex flex-col gap-6">
      <div>
        <h2 className="text-lg">{t('liquidityHub.stress.title')}</h2>
        <p className="text-b1r text-secondary">{t('liquidityHub.stress.description')}</p>
      </div>

      <DrawdownControls
        scenario={scenario}
        onScenarioChange={setScenario}
        drawdownPercentage={drawdownPercentage}
        onDrawdownPercentageChange={setDrawdownPercentage}
      />

      <div className="flex justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={!data}
          unavailableMessage={t('liquidityHub.stress.unavailable')}
          isEmpty={!data?.riskAsOf}
          noDataMessage={t('liquidityHub.stress.noData')}
        >
          <StressContent rows={rows} drawdownPercentage={drawdownPercentage} />
        </ChartContent>
      </div>
    </Card>
  );
};
