import { useState } from 'react';

import { type ApiRiskDashboardScenario, useGetRiskDashboardDrawdownCurve } from 'clients/api';
import { Card, Cell, Toggle } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { ChartContent } from 'containers/ChartContent';
import { DrawdownControls } from 'containers/DrawdownControls';
import { DEFAULT_DRAWDOWN_PERCENTAGE } from 'containers/DrawdownControls/constants';
import useDebounceValue from 'hooks/useDebounceValue';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { formatInteger } from '../../formatInteger';
import { CollateralAtRiskCurve } from '../CollateralAtRiskCurve';
import { AFFECTED_WALLETS_PAGE_PARAM_KEY } from '../constants';
import { convertDrawdownPercentageToRatio } from '../convertDrawdownPercentageToRatio';
import { useRiskWalletsPagination } from '../useRiskWalletsPagination';
import { AffectedWalletsTable } from './AffectedWalletsTable';
import { PoolDrawdownTable } from './PoolDrawdownTable';

export const DrawdownCalculator: React.FC = () => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<ApiRiskDashboardScenario>('all');
  const [drawdownPercentage, setDrawdownPercentage] = useState(DEFAULT_DRAWDOWN_PERCENTAGE);
  const [includeNearMiss, setIncludeNearMiss] = useState(false);
  // Send one wallets request when the slider stops
  const debouncedDrawdownPercentage = useDebounceValue(drawdownPercentage);
  const { currentPage, setCurrentPage, resetToFirstPage } = useRiskWalletsPagination(
    AFFECTED_WALLETS_PAGE_PARAM_KEY,
  );

  const { data, isLoading, isError } = useGetRiskDashboardDrawdownCurve({ scenario });
  // points[N] is the point at N% drawdown
  const point = data?.points[drawdownPercentage];

  const cells = [
    {
      id: 'estimatedBadDebt',
      label: t('statsPage.risk.calculator.estimatedBadDebt'),
      value: point
        ? formatCentsToReadableValue({ value: point.estimatedBadDebtUsdCents })
        : PLACEHOLDER_KEY,
    },
    {
      id: 'collateralAtRisk',
      label: t('statsPage.risk.collateralAtRisk'),
      value: point
        ? formatCentsToReadableValue({ value: point.collateralAtRiskUsdCents })
        : PLACEHOLDER_KEY,
    },
    {
      id: 'eligibleWallets',
      label: t('statsPage.risk.calculator.eligibleWallets'),
      value: point ? formatInteger(String(point.eligibleWalletCount)) : PLACEHOLDER_KEY,
    },
    {
      id: 'atRiskWallets',
      label: t('statsPage.risk.calculator.atRiskWallets'),
      value: point ? formatInteger(String(point.atRiskWalletCount)) : PLACEHOLDER_KEY,
    },
  ];

  const handleScenarioChange = (newScenario: ApiRiskDashboardScenario) => {
    setScenario(newScenario);
    resetToFirstPage();
  };

  const handleDrawdownChange = (newDrawdownPercentage: number) => {
    setDrawdownPercentage(newDrawdownPercentage);
    resetToFirstPage();
  };

  const handleIncludeNearMissChange = (_event: React.ChangeEvent, checked: boolean) => {
    setIncludeNearMiss(checked);
    resetToFirstPage();
  };

  return (
    <Card className="p-4 sm:p-6 flex flex-col gap-6">
      <div>
        <h2 className="text-lg">{t('statsPage.risk.calculator.title')}</h2>
        <p className="text-b1r text-secondary">{t('statsPage.risk.calculator.description')}</p>
      </div>

      <DrawdownControls
        scenario={scenario}
        onScenarioChange={handleScenarioChange}
        drawdownPercentage={drawdownPercentage}
        onDrawdownPercentageChange={handleDrawdownChange}
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
        {cells.map(({ id, ...cell }) => (
          <Cell key={id} className="min-w-0 whitespace-normal" {...cell} />
        ))}
      </div>

      <div className="w-full h-80 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.risk.unavailable')}
          isEmpty={data?.points.length === 0}
          noDataMessage={t('statsPage.risk.noData')}
        >
          <CollateralAtRiskCurve
            points={data?.points ?? []}
            markerDrawdownPercentage={drawdownPercentage}
          />
        </ChartContent>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-b1s">{t('statsPage.risk.poolDrawdown.title')}</h3>
        <p className="text-b1r text-secondary">
          {t('statsPage.risk.poolDrawdown.description', { drawdownPercentage })}
        </p>

        <PoolDrawdownTable scenario={scenario} drawdownPercentage={drawdownPercentage} />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-b1s">{t('statsPage.risk.affectedWallets.title')}</h3>

          <Toggle
            value={includeNearMiss}
            onChange={handleIncludeNearMissChange}
            label={t('statsPage.risk.affectedWallets.includeNearMiss')}
            tooltip={t('statsPage.risk.affectedWallets.includeNearMissTooltip')}
          />
        </div>

        <p className="text-b1r text-secondary">
          {includeNearMiss
            ? t('statsPage.risk.affectedWallets.descriptionWithNearMiss', {
                drawdownPercentage: debouncedDrawdownPercentage,
              })
            : t('statsPage.risk.affectedWallets.description', {
                drawdownPercentage: debouncedDrawdownPercentage,
              })}
        </p>

        <AffectedWalletsTable
          scenario={scenario}
          drawdownRatio={convertDrawdownPercentageToRatio(debouncedDrawdownPercentage)}
          includeNearMiss={includeNearMiss}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </Card>
  );
};
