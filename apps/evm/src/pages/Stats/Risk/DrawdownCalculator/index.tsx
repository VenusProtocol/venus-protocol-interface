import { useState } from 'react';

import { type ApiRiskDashboardScenario, useGetRiskDashboardDrawdownCurve } from 'clients/api';
import { ButtonGroup, Card, Cell, InfoIcon, Toggle } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { DrawdownControls } from 'containers/DrawdownControls';
import { DEFAULT_DRAWDOWN_PERCENTAGE } from 'containers/DrawdownControls/constants';
import useDebounceValue from 'hooks/useDebounceValue';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { UpdatedAtLabel } from '../../UpdatedAtLabel';
import { formatNullableCount, formatNullableUsdCents } from '../../formatNullableFigure';
import { CollateralAtRiskCurve } from '../CollateralAtRiskCurve';
import { AFFECTED_WALLETS_PAGE_PARAM_KEY } from '../constants';
import { convertDrawdownPercentageToRatio } from '../convertDrawdownPercentageToRatio';
import { RISK_DEFINITIONS, type RiskDefinition, getDrawdownFigures } from '../getDrawdownFigures';
import { useRiskWalletsPagination } from '../useRiskWalletsPagination';
import { AffectedWalletsTable } from './AffectedWalletsTable';
import { PoolDrawdownTable } from './PoolDrawdownTable';

export const DrawdownCalculator: React.FC = () => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<ApiRiskDashboardScenario>('all');
  const [drawdownPercentage, setDrawdownPercentage] = useState(DEFAULT_DRAWDOWN_PERCENTAGE);
  const [includeNearMiss, setIncludeNearMiss] = useState(false);
  const [definition, setDefinition] = useState<RiskDefinition>('venus');
  // Send one wallets request when the slider stops
  const debouncedDrawdownPercentage = useDebounceValue(drawdownPercentage);
  const { currentPage, setCurrentPage, resetToFirstPage } = useRiskWalletsPagination(
    AFFECTED_WALLETS_PAGE_PARAM_KEY,
  );

  const { data, isLoading, isError } = useGetRiskDashboardDrawdownCurve({ scenario });
  // points[N] is the point at N% drawdown
  const point = data?.points[drawdownPercentage];

  const figures = point && getDrawdownFigures(point, definition);
  const isCalibrated = definition === 'calibrated';
  const deprecatedBadDebtUsdCents = figures?.deprecatedBadDebtUsdCents;
  const hasDeprecatedBadDebt = !!deprecatedBadDebtUsdCents && Number(deprecatedBadDebtUsdCents) > 0;

  const cells = [
    {
      id: 'badDebt',
      label: isCalibrated
        ? t('statsPage.risk.calculator.badDebt')
        : t('statsPage.risk.calculator.estimatedBadDebt'),
      tooltip: hasDeprecatedBadDebt
        ? t('statsPage.risk.calculator.deprecatedBadDebtTooltip', {
            amount: formatCentsToReadableValue({ value: deprecatedBadDebtUsdCents }),
          })
        : undefined,
      value: formatNullableUsdCents(figures?.badDebtUsdCents),
    },
    {
      id: 'collateralAtRisk',
      label: t('statsPage.risk.collateralAtRisk'),
      tooltip: isCalibrated
        ? t('statsPage.risk.calculator.calibratedCollateralAtRiskTooltip')
        : t('statsPage.risk.calculator.collateralAtRiskTooltip'),
      value: formatNullableUsdCents(figures?.collateralAtRiskUsdCents),
    },
    {
      id: 'eligibleWallets',
      label: t('statsPage.risk.calculator.eligibleWallets'),
      value: formatNullableCount(figures?.eligibleWalletCount),
    },
    {
      id: 'atRiskWallets',
      label: t('statsPage.risk.calculator.atRiskWallets'),
      value: formatNullableCount(figures?.atRiskWalletCount),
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
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg">{t('statsPage.risk.calculator.title')}</h2>
          <p className="text-b1r text-secondary">{t('statsPage.risk.calculator.description')}</p>
          <UpdatedAtLabel asOf={data?.asOf} />
        </div>

        <div className="flex items-center gap-2">
          <InfoIcon tooltip={t('statsPage.risk.definitions.tooltip')} />
          <ButtonGroup
            buttonLabels={[
              t('statsPage.risk.definitions.venus'),
              t('statsPage.risk.definitions.calibrated'),
            ]}
            activeButtonIndex={RISK_DEFINITIONS.indexOf(definition)}
            onButtonClick={index => setDefinition(RISK_DEFINITIONS[index])}
            ariaLabel={t('statsPage.risk.definitions.label')}
            buttonSize="sm"
          />
        </div>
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
            definition={definition}
          />
        </ChartContent>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-b1s">{t('statsPage.risk.poolDrawdown.title')}</h3>
        <p className="text-b1r text-secondary">
          {t('statsPage.risk.poolDrawdown.description', { drawdownPercentage })}
        </p>

        <PoolDrawdownTable
          scenario={scenario}
          drawdownPercentage={drawdownPercentage}
          definition={definition}
        />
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
          definition={definition}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </Card>
  );
};
