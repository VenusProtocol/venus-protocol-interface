import { useState } from 'react';

import { useGetRiskDashboardDrawdownCurve } from 'clients/api';
import { ButtonGroup, Card, Cell, Slider } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import useDebounceValue from 'hooks/useDebounceValue';
import { useUrlPagination } from 'hooks/useUrlPagination';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { ChartContent } from '../../ChartContent';
import { formatInteger } from '../../formatInteger';
import { CollateralAtRiskCurve } from '../CollateralAtRiskCurve';
import {
  AFFECTED_WALLETS_PAGE_PARAM_KEY,
  DEFAULT_DRAWDOWN_PERCENTAGE,
  MAX_DRAWDOWN_PERCENTAGE,
  SCENARIOS,
} from '../constants';
import { convertDrawdownPercentageToRatio } from '../convertDrawdownPercentageToRatio';
import { AffectedWalletsTable } from './AffectedWalletsTable';

export const DrawdownCalculator: React.FC = () => {
  const { t } = useTranslation();
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [drawdownPercentage, setDrawdownPercentage] = useState(DEFAULT_DRAWDOWN_PERCENTAGE);
  // Send one wallets request when the slider stops
  const debouncedDrawdownPercentage = useDebounceValue(drawdownPercentage);
  const { currentPage, setCurrentPage } = useUrlPagination({
    paramKey: AFFECTED_WALLETS_PAGE_PARAM_KEY,
  });

  const scenario = SCENARIOS[scenarioIndex];
  const { data, isLoading, isError } = useGetRiskDashboardDrawdownCurve({ scenario });
  // points[N] is the point at N% drawdown
  const point = data?.points[drawdownPercentage];

  const scenarioLabels = {
    all: t('statsPage.risk.scenarios.all'),
    bnb: t('statsPage.risk.scenarios.bnb'),
    btc: t('statsPage.risk.scenarios.btc'),
    eth: t('statsPage.risk.scenarios.eth'),
    stablecoin: t('statsPage.risk.scenarios.stablecoin'),
  };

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

  // Each page change adds a browser history entry
  const resetToFirstPage = () => {
    if (currentPage !== 0) {
      setCurrentPage(0);
    }
  };

  const handleScenarioChange = (newScenarioIndex: number) => {
    setScenarioIndex(newScenarioIndex);
    resetToFirstPage();
  };

  const handleDrawdownChange = (newDrawdownPercentage: number) => {
    setDrawdownPercentage(newDrawdownPercentage);
    resetToFirstPage();
  };

  return (
    <Card className="p-4 sm:p-6 flex flex-col gap-6">
      <div>
        <h2 className="text-lg">{t('statsPage.risk.calculator.title')}</h2>
        <p className="text-b1r text-secondary">{t('statsPage.risk.calculator.description')}</p>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-8">
        <div className="flex flex-col gap-2">
          <span className="text-b2r text-secondary">
            {t('statsPage.risk.calculator.assetClass')}
          </span>
          <ButtonGroup
            buttonLabels={SCENARIOS.map(scenarioKey => scenarioLabels[scenarioKey])}
            activeButtonIndex={scenarioIndex}
            onButtonClick={handleScenarioChange}
            ariaLabel={t('statsPage.risk.calculator.assetClass')}
          />
        </div>

        <div className="flex flex-1 flex-col gap-3">
          <div className="flex justify-between text-b2r text-secondary">
            <span>{t('statsPage.risk.drawdown')}</span>
            <span className="text-b1s text-primary">{drawdownPercentage}%</span>
          </div>
          <Slider
            value={drawdownPercentage}
            onChange={handleDrawdownChange}
            max={MAX_DRAWDOWN_PERCENTAGE}
            step={1}
            valueIndicatorLabel={`${drawdownPercentage}%`}
          />
        </div>
      </div>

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
        <h3 className="text-b1s">{t('statsPage.risk.affectedWallets.title')}</h3>
        <p className="text-b1r text-secondary">
          {t('statsPage.risk.affectedWallets.description', {
            drawdownPercentage: debouncedDrawdownPercentage,
          })}
        </p>

        <AffectedWalletsTable
          scenario={scenario}
          drawdownRatio={convertDrawdownPercentageToRatio(debouncedDrawdownPercentage)}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </Card>
  );
};
