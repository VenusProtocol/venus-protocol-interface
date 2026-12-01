import { DAYS_PER_YEAR } from 'constants/time';

// t('statsPage.historyPeriod.30d')
// t('statsPage.historyPeriod.90d')
// t('statsPage.historyPeriod.1y')
export const HISTORY_PERIODS = [
  { days: 30, labelKey: 'statsPage.historyPeriod.30d' },
  { days: 90, labelKey: 'statsPage.historyPeriod.90d' },
  { days: DAYS_PER_YEAR, labelKey: 'statsPage.historyPeriod.1y' },
] as const;

export const DEFAULT_HISTORY_PERIOD_DAYS = DAYS_PER_YEAR;
