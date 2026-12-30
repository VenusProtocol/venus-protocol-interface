import type { ChainId } from 'types';
import { fetchRiskDashboard } from '../fetchRiskDashboard';

export type LiquidationsInterval = '4h';

export interface GetLiquidationsDailyInput {
  chainId: ChainId;
  fromMs?: number;
  interval?: LiquidationsInterval;
}

export interface ApiLiquidationsDailyDay {
  day: string;
  count: string;
  debtRepaidUsdCents: string;
  collateralSeizedUsdCents: string;
  activeLiquidators: string;
}

export interface GetLiquidationsDailyResponse {
  chainId: string;
  series: ApiLiquidationsDailyDay[];
}

export const getLiquidationsDaily = async ({
  chainId,
  fromMs,
  interval,
}: GetLiquidationsDailyInput): Promise<GetLiquidationsDailyResponse> => {
  const payload = await fetchRiskDashboard<GetLiquidationsDailyResponse>({
    endpoint: '/liquidations/daily',
    chainId,
    params: { fromMs, ...(interval && { interval }) },
  });

  if (interval) {
    return payload;
  }

  return {
    ...payload,
    series: payload.series.map(day => ({ ...day, day: day.day.slice(0, 10) })),
  };
};
