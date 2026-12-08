import type { ApiRiskDashboardTransactionsVolumeDay } from 'clients/api';
import { convertCentsToDollars } from '../../convertCentsToDollars';
import type { ChartDatum } from '../types';

export const buildChartData = (series: ApiRiskDashboardTransactionsVolumeDay[]): ChartDatum[] =>
  series.map(day => ({
    day: day.day,
    mint: convertCentsToDollars(day.mintUsdCents),
    redeem: convertCentsToDollars(day.redeemUsdCents),
    borrow: convertCentsToDollars(day.borrowUsdCents),
    repay: convertCentsToDollars(day.repayUsdCents),
    liquidate: convertCentsToDollars(day.liquidateUsdCents),
    total: convertCentsToDollars(day.totalUsdCents),
  }));
