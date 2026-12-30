import type { LiquidationsInterval } from 'clients/api';
import { ButtonGroup } from 'components';
import { useUrlPagination } from 'hooks/useUrlPagination';
import { useTranslation } from 'libs/translations';
import { useState } from 'react';
import { StatsSections } from '../StatsSections';
import { LiquidationEventsTable } from './LiquidationEventsTable';
import { LIQUIDATION_EVENTS_PAGE_PARAM_KEY } from './LiquidationEventsTable/constants';
import { LiquidationsDailyChart } from './LiquidationsDailyChart';
import { LiquidationsDistributionChart } from './LiquidationsDistributionChart';
import { LiquidationsKpis } from './LiquidationsKpis';
import { LiquidatorsLeaderboard } from './LiquidatorsLeaderboard';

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

  const periodDays = PERIOD_OPTIONS[activeIndex].days;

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
      <LiquidationsKpis periodDays={periodDays} />
      <LiquidationsDailyChart
        periodDays={periodDays}
        interval={PERIOD_OPTIONS[activeIndex].interval}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <LiquidationsDistributionChart periodDays={periodDays} by="collateral" />
        <LiquidationsDistributionChart periodDays={periodDays} by="debt" />
      </div>
      <LiquidatorsLeaderboard periodDays={periodDays} />
      <LiquidationEventsTable
        periodDays={periodDays}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />
    </StatsSections>
  );
};
