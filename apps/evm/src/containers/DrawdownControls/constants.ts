import type { ApiRiskDashboardScenario } from 'clients/api';

export const SCENARIOS: ApiRiskDashboardScenario[] = ['all', 'bnb', 'btc', 'eth', 'stablecoin'];

export const DEFAULT_DRAWDOWN_PERCENTAGE = 30;
export const MAX_DRAWDOWN_PERCENTAGE = 80;

export const DRAWDOWN_TICKS = Array.from(
  { length: MAX_DRAWDOWN_PERCENTAGE / 10 + 1 },
  (_, index) => index * 10,
);
