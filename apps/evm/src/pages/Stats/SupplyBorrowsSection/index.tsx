import { ButtonGroup } from 'components';
import { useTranslation } from 'libs/translations';
import { useState } from 'react';
import { CardHeader } from '../CardHeader';
import { HistoricalMarketChart } from '../HistoricalMarketChart';
import type { SupplyBorrowsView } from '../HistoricalMarketChart/types';
import { HistoryPeriodButtonGroup } from '../HistoryPeriodButtonGroup';
import { DEFAULT_HISTORY_PERIOD_DAYS } from '../HistoryPeriodButtonGroup/constants';
import { TopCountButtonGroup } from '../TopCountButtonGroup';
import { DEFAULT_TOP_COUNT } from '../TopCountButtonGroup/constants';

// t('statsPage.supplyBorrows.views.total')
// t('statsPage.supplyBorrows.views.byAsset')
const VIEWS = [
  { view: 'total', labelKey: 'statsPage.supplyBorrows.views.total' },
  { view: 'byAsset', labelKey: 'statsPage.supplyBorrows.views.byAsset' },
] as const;

export const SupplyBorrowsSection: React.FC = () => {
  const { t } = useTranslation();
  const [view, setView] = useState<SupplyBorrowsView>('total');
  const [marketCount, setMarketCount] = useState(DEFAULT_TOP_COUNT);
  const [days, setDays] = useState(DEFAULT_HISTORY_PERIOD_DAYS);

  return (
    <section className="flex flex-col gap-4">
      <CardHeader className="mb-0" title={t('statsPage.supplyBorrows.title')}>
        <div className="flex flex-wrap items-center gap-2">
          <TopCountButtonGroup count={marketCount} onCountChange={setMarketCount} />

          <ButtonGroup
            buttonSize="sm"
            buttonLabels={VIEWS.map(option => t(option.labelKey))}
            activeButtonIndex={VIEWS.findIndex(option => option.view === view)}
            onButtonClick={index => setView(VIEWS[index].view)}
          />

          <HistoryPeriodButtonGroup days={days} onDaysChange={setDays} />
        </div>
      </CardHeader>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <HistoricalMarketChart metric="supply" view={view} marketCount={marketCount} days={days} />
        <HistoricalMarketChart metric="borrows" view={view} marketCount={marketCount} days={days} />
      </div>
    </section>
  );
};
