import type { ChainId } from 'types';
import { fetchRiskDashboard } from '../fetchRiskDashboard';

export interface GetLiquidationsDailyInput {
  chainId: ChainId;
  fromMs?: number;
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
}: GetLiquidationsDailyInput): Promise<GetLiquidationsDailyResponse> => {
  const payload = await fetchRiskDashboard<GetLiquidationsDailyResponse>({
    endpoint: '/liquidations/daily',
    chainId,
    params: { fromMs },
  });

  return {
    ...payload,
    series: payload.series.map(day => ({ ...day, day: day.day.slice(0, 10) })),
  };
};
