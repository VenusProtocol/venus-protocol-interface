import type { LiquidationsInterval } from 'clients/api';
import { ButtonGroup } from 'components';
import { useUrlPagination } from 'hooks/useUrlPagination';
import { useTranslation } from 'libs/translations';
import { useMemo, useState } from 'react';
import { StatsSections } from '../StatsSections';
import { LiquidationEventsTable } from './LiquidationEventsTable';
import { LIQUIDATION_EVENTS_PAGE_PARAM_KEY } from './LiquidationEventsTable/constants';
import { LiquidationsDailyChart } from './LiquidationsDailyChart';
import { LiquidationsDistributionChart } from './LiquidationsDistributionChart';
import { LiquidationsKpis } from './LiquidationsKpis';
import { LiquidatorsLeaderboard } from './LiquidatorsLeaderboard';
import { getPeriodStartMs } from './getPeriodStartMs';

// t('statsPage.liquidations.period.24h')
// t('statsPage.liquidations.period.7d')
// t('statsPage.liquidations.period.30d')
// t('statsPage.liquidations.period.all')
const PERIOD_OPTIONS: {
  days?: number;
  interval?: LiquidationsInterval;
  labelKey: string;
}[] = [
  { days: 1, interval: '4h', labelKey: 'statsPage.liquidations.period.24h' },
  { days: 7, labelKey: 'statsPage.liquidations.period.7d' },
  { days: 30, labelKey: 'statsPage.liquidations.period.30d' },
  { labelKey: 'statsPage.liquidations.period.all' },
];
const DEFAULT_PERIOD_INDEX = PERIOD_OPTIONS.findIndex(option => option.days === 30);

export const Liquidations: React.FC = () => {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(DEFAULT_PERIOD_INDEX);
  const { currentPage, setCurrentPage } = useUrlPagination({
    paramKey: LIQUIDATION_EVENTS_PAGE_PARAM_KEY,
  });

  const fromMs = useMemo(
    () => getPeriodStartMs({ days: PERIOD_OPTIONS[activeIndex].days, nowMs: Date.now() }),
    [activeIndex],
  );

  const handlePeriodChange = (newIndex: number) => {
    setActiveIndex(newIndex);

    if (currentPage !== 0) {
      setCurrentPage(0);
    }
  };

  return (
    <StatsSections>
      <ButtonGroup
        buttonLabels={PERIOD_OPTIONS.map(option => t(option.labelKey))}
        activeButtonIndex={activeIndex}
        onButtonClick={handlePeriodChange}
        buttonSize="sm"
      />
      <LiquidationsKpis fromMs={fromMs} />
      <LiquidationsDailyChart fromMs={fromMs} interval={PERIOD_OPTIONS[activeIndex].interval} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <LiquidationsDistributionChart fromMs={fromMs} by="collateral" />
        <LiquidationsDistributionChart fromMs={fromMs} by="debt" />
      </div>
      <LiquidatorsLeaderboard fromMs={fromMs} />
      <LiquidationEventsTable
        fromMs={fromMs}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />
    </StatsSections>
  );
};
